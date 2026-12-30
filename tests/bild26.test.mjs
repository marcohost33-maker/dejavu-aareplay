// Nach jeder neuen Groesse ist das naechste sichtbare Bild gezeichnet: im Spiel, hinter jedem Fenster und nach der Rueckkehr
// aus dem Hintergrund. Hinter einem Fenster genau einmal, ohne dass Zeit, Figur oder Haltung weitergehen.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(async () => { await browser?.close(); });

const GROSS = { width: 400, height: 260 }, HOCH = { width: 260, height: 400 };

/** Farben des Spielbilds, Zahl der gezeichneten Bilder und alles, was in der Pause stehen bleiben muss. */
const hilfen = () => {
  globalThis.gemalt = 0; const alt = paint13; paint13 = () => { gemalt++; alt(); };
  globalThis.punkte = () => {
    const c = renderer.domElement, k = document.createElement('canvas'); k.width = c.width; k.height = c.height;
    const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); return g.getImageData(0, 0, k.width, k.height).data;
  };
  globalThis.farben = () => { const d = punkte(), s = new Set(); for (let i = 0; i < d.length; i += 28) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size; };
  globalThis.stand = () => {
    const glieder = []; actor.root.traverse(o => glieder.push(...o.position.toArray(), ...o.quaternion.toArray()));
    return JSON.stringify([clock, yaw, pitch, glieder, { ...P, reveal7: null }]);
  };
};
async function spiel(art) {
  const a = await oeffne(browser, { breite: GROSS.width, hoehe: GROSS.height });
  await a.seite.evaluate(art => { graphics = art; chooseRenderer(); effects = '0'; fresh12(); }, art); await a.seite.evaluate(hilfen);
  // Ein Browser ohne WebGL zeichnet mit dem Prozessor. Dann waere der GPU-Weg nicht geprueft.
  assert.equal(await a.seite.evaluate(() => !!renderer.isCPU), art === 'cpu', 'Zeichenweg ' + art);
  return a;
}
async function groesse(seite, g) {
  await seite.setViewportSize(g);
  await seite.waitForFunction(g => innerWidth === g.width && innerHeight === g.height && abs(camera.aspect - g.width / g.height) < 1e-9, g);
}
const FENSTER = {
  Pause: () => { enterTown(10); P.show = 0; bild(20); pause(); },
  'Pause im Sprung': () => { enterTown(10); P.show = 0; bild(20); keys.add('KeyW'); pressed.add('jump'); keys.add('Space'); bild(12); if (P.ground) throw Error('kein Sprung'); pause(); },
  Stadtkarte: () => { enterTown(10); bild(5); townMap(); },
  'Hilfe aus dem Spiel': () => { enterTown(10); bild(5); pause(); help(true); },
  Spielstand: () => { enterTown(10); bild(5); pause(); backup9(); },
  'Pause im Nachtlauf': () => { begin(); bild(30); pause(); },
  Ziel: () => { begin(); bild(10); finish(); },
  'Training nach dem Ziel': () => { begin(); bild(10); finish(); training(); },
  'Hilfe aus dem Menü': () => { change('home'); bild(3); help(false); },
  Hauptmenü: () => { change('home'); bild(3); },
};
for (const art of ['gpu', 'cpu']) test('Neue Fenstergroesse: jedes Fenster behaelt sein Bild, genau einmal gezeichnet (' + art + ')', { timeout: 200_000 }, async t => {
  const a = await spiel(art), { seite } = a, schlecht = [];
  try {
    for (const [name, oeffnen] of Object.entries(FENSTER)) {
      await groesse(seite, GROSS); await seite.evaluate(oeffnen);
      const vor = await seite.evaluate(() => { bild(2); return { stand: stand(), n: gemalt, mode }; });
      await groesse(seite, HOCH);
      const nach = await seite.evaluate(() => { const n = gemalt; bild(1); const f = farben(), erst = gemalt - n; bild(9); return { farben: f, erst, n: gemalt - n, stand: stand(), mode, breite: renderer.domElement.width }; });
      t.diagnostic(`${name}: ${nach.farben} Farben, ${nach.n} Bilder in 10 Takten`);
      if (nach.farben < 20 || nach.erst !== 1) schlecht.push(`${name}: ${nach.farben} Farben, ${nach.erst} Bilder im ersten Takt`);
      if (nach.mode !== vor.mode) schlecht.push(`${name}: Fenster gewechselt`);
      if (nach.mode !== 'home') {
        if (nach.n !== 1) schlecht.push(`${name}: ${nach.n} Bilder statt eines`);
        // Die Menuefigur richtet sich nach der neuen Form, alles aus dem Spiel bleibt stehen.
        if (!name.includes('Menü') && nach.stand !== vor.stand) schlecht.push(`${name}: Zeit, Figur oder Haltung ging weiter`);
      }
    }
    assert.deepEqual(schlecht, []); assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});

test('Optionen und Rueckkehr: Aufloesung, Zeichner und Drehen im Hintergrund lassen das Bild stehen', { timeout: 120_000 }, async () => {
  const a = await spiel('gpu'), { seite } = a;
  try {
    const eins = () => seite.evaluate(() => { const n = gemalt; bild(1); const f = farben(); bild(4); return [f > 20, gemalt - n]; });
    await seite.evaluate(() => { enterTown(10); P.show = 0; bild(10); pause(); help(true); bild(2); });
    await seite.evaluate(() => { $('quality').value = '0.75'; $('quality').onchange({ target: $('quality') }); $('quality').value = '2'; $('quality').onchange({ target: $('quality') }); });
    assert.deepEqual(await eins(), [true, 1], 'neue Aufloesung in den Optionen');
    for (const art of ['cpu', 'gpu']) {
      await seite.evaluate(art => { $('backend').value = art; $('backend').onchange({ target: $('backend') }); }, art);
      assert.deepEqual(await eins(), [true, 1], 'Zeichner ' + art);
    }
    // Im Hintergrund wird nicht gezeichnet, bei der Rueckkehr genau einmal, auch ohne neue Groesse.
    for (const g of [HOCH, null]) {
      await seite.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      if (g) await groesse(seite, g);
      assert.equal(await seite.evaluate(() => { const n = gemalt; bild(5); return gemalt - n; }), 0, 'im Hintergrund wird gezeichnet');
      await seite.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      assert.deepEqual(await eins(), [true, 1], 'Rueckkehr ' + (g ? 'mit' : 'ohne') + ' neue Groesse');
    }
    assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});

test('Im Spiel: neue Groesse trifft auf ein ausgelassenes Bild und wird trotzdem gezeichnet', { timeout: 120_000 }, async () => {
  const a = await spiel('gpu'), { seite } = a;
  try {
    await seite.evaluate(() => { enterTown(10); P.show = 0; bild(10); pace13.skip = 5; });
    await groesse(seite, HOCH);
    assert.deepEqual(await seite.evaluate(() => { const n = gemalt; bild(1); return [farben() > 20, gemalt - n]; }), [true, 1], 'waehrend der Messung des Schirms');
    await seite.evaluate(() => { fresh12(); rate13 = '30'; bild(3, 34); });
    await groesse(seite, GROSS);
    assert.deepEqual(await seite.evaluate(() => { const n = gemalt; bild(1, 8); const f = farben() > 20, erst = gemalt - n; bild(1, 8); return [f, erst, gemalt - n]; }), [true, 1, 1], 'mit 30 Bildern je Sekunde');
  } finally { await a.schliesse(); }
});

test('Hin und zurueck gedreht zeigt die Pause dasselbe Bild wie zuvor, mit Licht und Leuchten', { timeout: 120_000 }, async () => {
  const a = await spiel('gpu'), { seite } = a;
  try {
    if (!await seite.evaluate(() => canLight13())) return;
    await seite.evaluate(() => { effects = '2'; fresh12(); enterTown(10); P.show = 0; bild(60); const vorher = punkte(); globalThis.davor = vorher; pause(); });
    await groesse(seite, HOCH); await seite.evaluate(() => bild(2)); await groesse(seite, GROSS);
    const r = await seite.evaluate(() => { bild(1); const b = punkte(); let summe = 0; for (let i = 0; i < b.length; i++) summe += Math.abs(b[i] - davor[i]); return { gleich: b.length === davor.length, mittel: summe / b.length, farben: farben() }; });
    assert(r.gleich && r.farben > 20 && r.mittel < .5, JSON.stringify(r));
  } finally { await a.schliesse(); }
});
