// Spielstaende, Speicherfehler, zwei Tabs und Eingaben im echten Browser.
//   node --test tests/haertung.test.mjs     (playwright noetig, siehe tests/spiel.mjs)
import { readFileSync } from 'node:fs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(() => browser?.close());
const altstand = readFileSync(new URL('./daten/spielstand_r10.json', import.meta.url), 'utf8');
const stand = aendere => { const s = JSON.parse(altstand); aendere?.(s); return s; };
const BUCH = 'dv.aareplay.r4.book', ATELIER = 'dv.aareplay.r5.art.', TOUR = 'dv.aareplay.tour9';
const strich = { tool: 'pen', color: '#29edff', w: 19, v: [100, 100, 100, 200, 180, 100], layer: 0 };
const skizze = (mehr = {}) => ({ format: 'DV-Skizze', version: 2, name: '', order: [0, 1, 2, 3], hide: 0, lock: 0, current: 0, lines: [strich], ...mehr });

async function mit(optionen, pruefung) {
  const spiel = await oeffne(browser, optionen);
  try { await pruefung(spiel.seite, spiel); assert.deepEqual(spiel.probleme, []); } finally { await spiel.schliesse(); }
}
const inDieStadt = (seite, ort = 3) => seite.evaluate(o => { enterTown(o); bild(2); }, ort);
async function sichere(seite) {
  await seite.evaluate(() => backup9());
  const holt = seite.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  await seite.getByRole('button', { name: 'Datei sichern' }).click();
  const datei = await holt;
  return { text: await seite.textContent('#work9'), stand: datei && JSON.parse(readFileSync(await datei.path(), 'utf8')) };
}
async function oeffneDatei(seite, inhalt, feld = '#file9') {
  await seite.setInputFiles(feld, { name: 'stand.json', mimeType: 'application/json', buffer: Buffer.from(inhalt) });
}
const speicher = seite => seite.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));

test('Spielstand aus R10 laesst sich laden und gleich wieder sichern', async () => {
  await mit({}, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => backup9());
    await oeffneDatei(seite, altstand);
    await seite.locator('#restore9').waitFor();
    assert.match(await seite.textContent('#work9'), /1 \/ 4 Tore · 0 \/ 12 goldene Dosen · 0 \/ 15 Sterne · Tags 1 · Skizzen 1 · 9\/12 Farbe/);
    await Promise.all([seite.waitForNavigation(), seite.click('#restore9')]);
    await seite.waitForFunction(() => typeof world === 'object' && !!world);
    await inDieStadt(seite);
    const { stand: neu } = await sichere(seite), alt = stand();
    assert.deepEqual(neu.mission, alt.mission); assert.deepEqual(neu.art, alt.art); assert.deepEqual(neu.times, alt.times);
    assert.deepEqual(neu.city.marks.map(m => m.key), alt.city.marks.map(m => m.key)); assert.equal(neu.city.bag.paint, 9);
  });
});

test('Vorlage ohne Namen verhindert die Sicherung nicht', async () => {
  await mit({ speicher: { [ATELIER + 'template']: JSON.stringify(skizze()) } }, async seite => {
    await inDieStadt(seite);
    const { text, stand } = await sichere(seite);
    assert.match(text, /Download angefordert/); assert.equal(stand.art.template?.lines.length, 1);
  });
});

test('Vierundzwanzig dichte Tags halten den Stadtstart nicht auf und gehen nicht verloren', { timeout: 170_000 }, async () => {
  await mit({}, async seite => {
    await inDieStadt(seite);
    const erg = await seite.evaluate(() => {
      const linien = Array.from({ length: 5 }, (_, l) => ({ tool: 'mist', color: inks[l], w: 44, layer: l % 2, v: Array.from({ length: 768 * 3 }, (_, i) => [i % 2 ? 500 : 12, 10 + i % 300, 145][i % 3]) }));
      linien.push({ tool: 'rub', color: inks[0], w: 40, layer: 1, v: [20, 160, 100, 490, 160, 100] });
      const tags = Array.from({ length: 24 }, (_, i) => ({ p: [P.x + i % 5 - 2, P.y, -P.s + i % 4 - 2], n: [0, 1, 0], r: [1, 0, 0], floor: true, w: 1, lines: linien })), roh = JSON.stringify(tags);
      const art = CanvasRenderingContext2D.prototype, echt = art.fill;
      let fuellungen = 0; art.fill = function (...q) { fuellungen++; return echt.apply(this, q); };
      const aus = { gueltig: tags.every(validPlacement9) };
      localStorage.setItem(book5 + 'Aare', roh); artSession.clear(); readyWorlds.clear();
      openLayer(); aus.sofort = fuellungen; aus.tags = tattoos.length; aus.offen = inkQueue.length;
      const weg = tattoos.at(-1); removeLast(); // Entfernen, bevor er gezeichnet ist
      aus.bilder = 0; while (inkQueue.length && aus.bilder < 5) { bild(1); aus.bilder++; }
      aus.danach = fuellungen; while (inkQueue.length) drawQueue(200);
      art.fill = echt; aus.fuellungen = fuellungen; aus.weg = !weg.o.parent; aus.sichtbar = tattoos.filter(t => t.o.visible).length;
      const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d', { willReadFrequently: true }); paintLines(g, linien);
      const punkte = b => new Uint32Array(b.getContext('2d').getImageData(0, 0, 512, 320).data.buffer), soll = punkte(c);
      aus.farbig = soll.filter(p => p).length; aus.anders = tattoos.filter(t => punkte(t.o.material.map.image).some((p, i) => p !== soll[i])).length;
      aus.gespeichert = localStorage.getItem(book5 + 'Aare') === JSON.stringify(tags.slice(0, 23));
      return aus;
    });
    assert.equal(erg.gueltig, true); assert.equal(erg.tags, 24);
    assert(erg.sofort * 2 < erg.fuellungen, `${erg.sofort} von ${erg.fuellungen} Fuellungen in einem Stueck`);
    assert(erg.offen > 0 && erg.danach > erg.sofort, 'jedes Bild zeichnet weiter'); assert.equal(erg.weg, true); assert.equal(erg.sichtbar, 23);
    assert(erg.farbig > 20000); assert.equal(erg.anders, 0, 'Bild gleich wie in einem Stueck gezeichnet'); assert.equal(erg.gespeichert, true);
  });
});

test('Dicht beschriebene Fassadentags halten den Stadtstart nicht auf', { timeout: 170_000 }, async () => {
  const v = Array.from({ length: 1024 }, (_, i) => Math.round(i % 2 ? 160 + 100 * Math.sin(i * .11) : 256 + 200 * Math.cos(i * .07)));
  const marks = Array.from({ length: 6 }, (_, i) => ({ key: 'w0_0_' + i, x: -118 + i, y: 1, z: 80, angle: 0, shape: 'Freihand', floor: false, w: 1.47, h: 1, lines: Array.from({ length: 64 }, () => ({ v })) }));
  await mit({}, async seite => {
    const erg = await seite.evaluate(marks => {
      for (const m of marks) { m.color = palette[0]; for (const l of m.lines) l.c = palette[1]; }
      const buch = { marks }, art = CanvasRenderingContext2D.prototype, echt = art.stroke;
      let striche = 0; art.stroke = function (...q) { striche++; return echt.apply(this, q); };
      localStorage.setItem(book, JSON.stringify(buch)); striche = 0; enterTown(3);
      const freihand = () => [...town.apply].filter(([k]) => k.startsWith('w0_0_')).map(([, m]) => m);
      const aus = { tags: freihand().length, sofort: striche, offen: inkQueue.length, bilder: 0 };
      while (inkQueue.length && aus.bilder < 5) { bild(1); aus.bilder++; }
      aus.danach = striche; while (inkQueue.length) drawQueue(200);
      art.stroke = echt; aus.sichtbar = freihand().filter(m => m.visible).length;
      const c = document.createElement('canvas'); c.width = 512; c.height = 320; paintTag(c.getContext('2d', { willReadFrequently: true }), marks[0]); // wie im Spiel
      const punkte = b => new Uint32Array(b.getContext('2d').getImageData(0, 0, 512, 320).data.buffer), soll = punkte(c);
      aus.farbig = soll.filter(p => p).length; aus.anders = freihand().filter(m => punkte(m.material.map.image).some((p, i) => p !== soll[i])).length;
      return aus;
    }, marks);
    assert.equal(erg.tags, 6); assert(erg.sofort < 6 * 128 && erg.offen > 0, `${erg.sofort} Striche in einem Stueck`);
    assert(erg.danach > erg.sofort, 'jedes Bild zeichnet weiter'); assert.equal(erg.sichtbar, 6); assert(erg.farbig > 5000); assert.equal(erg.anders, 0);
  });
});

test('Ein ungueltiger Tag wird ausgelassen und gemeldet, der Rest gesichert', async () => {
  const gut = stand().art.Aare[0];
  await mit({ speicher: { [ATELIER + 'Aare']: JSON.stringify([gut, { ...gut, w: 7 }]) } }, async seite => {
    await inDieStadt(seite);
    const { text, stand } = await sichere(seite);
    assert.match(text, /1 ungültige Einträge ausgelassen/); assert.equal(stand.art.Aare.length, 1);
  });
});

test('Unlesbares Stadtbuch und ungueltige Tags bleiben als Rohtext erhalten', async () => {
  const gut = stand().art.Aare[0], tags = JSON.stringify([gut, { ...gut, w: 7 }]);
  await mit({ speicher: { [BUCH]: '{"marks":[kaputt', [ATELIER + 'Aare']: tags } }, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => { bild(2); window.dispatchEvent(new Event('blur')); });
    const [buch, art, neu] = await seite.evaluate(([b, a]) => [localStorage.getItem(b + '.sicherung'), localStorage.getItem(a + '.sicherung'), localStorage.getItem(b)], [BUCH, ATELIER + 'Aare']);
    assert.equal(buch, '{"marks":[kaputt'); assert.equal(art, tags); assert.ok(JSON.parse(neu).marks, 'neuer Stand geschrieben');
    await seite.evaluate(() => backup9());
    const holt = seite.waitForEvent('download');
    await seite.getByRole('button', { name: 'Unlesbaren Altstand sichern' }).click();
    assert.equal(JSON.parse(readFileSync(await (await holt).path(), 'utf8'))[BUCH + '.sicherung'], '{"marks":[kaputt');
  });
});

test('Gelingt die Rohtextkopie nicht, bleibt der alte Stand unangetastet', async () => {
  const vorher = () => { const setze = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k.endsWith('.sicherung')) throw new DOMException('voll', 'QuotaExceededError'); setze.call(this, k, v); }; };
  await mit({ speicher: { [BUCH]: '{"marks":[kaputt' }, vorher }, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => { visit('Steg'); saveInk(); window.dispatchEvent(new Event('blur')); });
    assert.equal(await seite.evaluate(b => localStorage.getItem(b), BUCH), '{"marks":[kaputt');
    assert.match(await seite.evaluate(() => { change('game'); bild(); return $('state').textContent; }), /Nur Sitzung/);
  });
});

test('Zwei Tabs: der veraltete schreibt nicht mehr und sagt es', async () => {
  await mit({}, async (alt, { kontext, probleme }) => {
    await inDieStadt(alt);
    const zweiter = await oeffne(browser, { kontext });
    await inDieStadt(zweiter.seite);
    await zweiter.seite.evaluate(() => { bag.paint = 7; saveInk(); });
    await alt.waitForTimeout(300);
    const lies = () => alt.evaluate(b => localStorage.getItem(b), BUCH), neu = await lies();
    const text = await alt.evaluate(() => { bag.paint = 2; saveInk(); storeTour(); change('game'); bild(); return $('state').textContent + $('flash').textContent; });
    assert.equal(await lies(), neu); assert.equal(JSON.parse(neu).bag.paint, 7);
    assert.match(text, /Nur Sitzung.*speichert nicht mehr/);
    assert.deepEqual([...probleme, ...zweiter.probleme], []);
  });
});

test('Scheitert auch das Zurueckschreiben, wird der Rest trotzdem zurueckgesetzt und gemeldet', async () => {
  await mit({ speicher: { 'dv.aareplay.r3.time': '50', 'dv.aareplay.r8.trial.0': '9000', 'dv.aareplay.r8.trial.1': '9000' } }, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => { saveInk(); backup9(); });
    const alt = JSON.parse(await speicher(seite));
    await oeffneDatei(seite, altstand);
    await seite.locator('#restore9').waitFor();
    await seite.evaluate(() => {
      const setze = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (k.endsWith('art.slot0') || k.endsWith('r3.time') && v === '50') throw new DOMException('voll', 'QuotaExceededError'); setze.call(this, k, v); };
      $('restore9').click(); Storage.prototype.setItem = setze;
    });
    assert.match(await seite.textContent('#work9'), /nur teilweise zurück/);
    const neu = Object.fromEntries(JSON.parse(await speicher(seite)));
    for (const [k, v] of alt) if (!k.endsWith('r3.time')) assert.equal(neu[k], v, k);
  });
});

const boese = {
  'zu gross': () => JSON.stringify(stand()).padEnd(6_100_000),
  'kein JSON': () => '{"format":',
  'tief verschachtelt': () => '['.repeat(200_000) + ']'.repeat(200_000),
  'falsche Fassung': () => JSON.stringify(stand(s => { s.version = 2; })),
  'Text statt Zahl': () => JSON.stringify(stand(s => { s.city.bag.paint = '9'; })),
  'NaN als null': () => JSON.stringify(stand(s => { s.city.marks[0].x = NaN; s.times[0] = NaN; })),
  'riesige Zahl': () => altstand.replace('"times":[', '"times":[1e999,').replace(/(1e999,)[^,]+,/, '$1'),
  'Tour ohne gespruehtes Tor': () => JSON.stringify(stand(s => { s.mission.mask = 15; })),
  'HTML als Farbe': () => JSON.stringify(stand(s => { s.city.marks[0].color = '<img src=x onerror=window.boese=1>'; })),
  'Prototyp als Entwurf': () => altstand.replace('"drafts":{}', '"drafts":{"__proto__":{"0":{"pic":0,"dir":1,"progress":0.5}},"x":1}'),
  'Ebene 9': () => JSON.stringify(stand(s => { s.art.slot0.order = [0, 1, 2, 9]; })),
};
test('Fehlerhafte und boesartige Spielstaende aendern nichts', async t => {
  await mit({}, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => { saveInk(); backup9(); });
    const vorher = await speicher(seite);
    for (const [name, baue] of Object.entries(boese)) await t.test(name, async () => {
      await seite.evaluate(() => { $('work9').textContent = ''; });
      await oeffneDatei(seite, baue());
      await seite.waitForFunction(() => $('work9').textContent !== '');
      assert.match(await seite.textContent('#work9'), /Ungültige oder zu grosse Datei/);
      assert.equal(await seite.locator('#restore9').isVisible(), false);
      assert.equal(await speicher(seite), vorher);
      assert.equal(await seite.evaluate(() => typeof boese + typeof {}.pic + Object.keys(Object.prototype).length), 'undefinedundefined0');
    });
  });
});

test('HTML in Skizzennamen bleibt Text, ungueltige Skizzen aendern das Blatt nicht', async () => {
  const name = '<img src=x onerror=boese=1>';
  await mit({ speicher: { [ATELIER + 'slot0']: JSON.stringify(skizze({ name })) } }, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => { openSketch('pen'); projectShelf(); });
    assert.match(await seite.textContent('#libraryArt'), /<img src=x onerror=boese=1>/);
    await oeffneDatei(seite, JSON.stringify(skizze({ name })), '#fileArt');
    await seite.waitForFunction(() => $('artNote')?.textContent.includes('<img'));
    await seite.evaluate(() => projectShelf());
    const blatt = () => seite.evaluate(() => JSON.stringify([artBoard.lines, artBoard.name])), vorher = await blatt();
    for (const schlecht of [skizze({ name: 'x'.repeat(33) }), skizze({ name: 'a', lines: [{ ...strich, v: [1e9, 0, 100] }] }), skizze({ name: 'a', lines: Array(73).fill(strich) }), skizze({ name: 5 }), []]) {
      await seite.evaluate(() => { $('projectInfo').textContent = ''; });
      await oeffneDatei(seite, JSON.stringify(schlecht), '#fileArt');
      await seite.waitForFunction(() => $('projectInfo').textContent.startsWith('Ungültige'));
      assert.equal(await blatt(), vorher);
    }
    assert.deepEqual(await seite.evaluate(() => [typeof boese, document.querySelectorAll('#sheet img').length]), ['undefined', 0]);
  });
});

test('Fremde Felder an Stadtbildern werden nicht uebernommen', async () => {
  const bild = { key: 'g-69_54', x: -69, y: 1, z: 54, angle: 0, w: 1.65, h: 1.04, floor: true, gx: 0, gz: 0, shape: 'Blitz', color: '#ff258a', lines: [{ c: '#ff258a', v: [10, 10, 40, 40], fremd: 1 }], fremd: { a: 1 } };
  await mit({ speicher: { [BUCH]: JSON.stringify({ marks: [bild], visits: [], drafts: {}, cool: [], bag: { paint: 12, hp: 100, boost: 0 } }) } }, async seite => {
    await inDieStadt(seite);
    assert.deepEqual(await seite.evaluate(() => JSON.parse(JSON.stringify(marks))), [{ ...bild, fremd: undefined, lines: [{ c: '#ff258a', v: [10, 10, 40, 40] }] }].map(b => JSON.parse(JSON.stringify(b))));
  });
});

test('Gesperrter Speicher haelt das Spiel nicht an', async () => {
  const vorher = () => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('gesperrt', 'SecurityError'); } });
  await mit({ vorher }, async seite => {
    await inDieStadt(seite);
    const text = await seite.evaluate(() => { saveInk(); openSketch('pen'); storeDraft(); closeSketch(); backup9(); townPause(); change('game'); bild(3); return $('state').textContent; });
    assert.match(text, /Nur Sitzung/);
    await seite.evaluate(() => { change('home'); begin(); bild(3); });
  });
});

test('Tourfortschritt ohne Speicher bleibt als Nur Sitzung sichtbar', async () => {
  const vorher = () => { const setze = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'dv.aareplay.tour9') throw new DOMException('voll', 'QuotaExceededError'); setze.call(this, k, v); }; };
  await mit({ vorher }, async seite => {
    await inDieStadt(seite);
    assert.match(await seite.evaluate(() => { goal9(1); saveInk(); bild(); return $('state').textContent; }), /Nur Sitzung/);
  });
});

test('Nicht gespeicherte Bestzeit der Dachstrecke wird benannt', async () => {
  await mit({}, async seite => {
    const text = await seite.evaluate(() => { begin(); P.time = 50; Storage.prototype.setItem = () => { throw new DOMException('voll', 'QuotaExceededError'); }; finish(); return $('sheet').textContent; });
    assert.match(text, /Nur Sitzung/);
  });
});

test('Automatisches Schleichen bricht den Tag nicht ab, bewusstes Tief schon', async () => {
  await mit({}, async seite => {
    await inDieStadt(seite);
    await seite.evaluate(() => { openSketch('pen'); artBoard.lines = example7().lines; showPreview(); $('under').click(); });
    await seite.click('#signNow');
    const schreibt = await seite.evaluate(() => { sneakLock = true; bild(4); return !!writing; });
    assert.equal(schreibt, true, 'Schleichen');
    await seite.keyboard.down('c');
    assert.equal(await seite.evaluate(() => { bild(4); return !!writing; }), false, 'Tief');
  });
});

test('Strg ist keine Spieltaste, C bleibt Tief', async () => {
  await mit({}, async seite => {
    await inDieStadt(seite);
    const tief = taste => seite.keyboard.down(taste).then(() => seite.evaluate(() => { bild(3); return P.low; }));
    assert.equal(await tief('Control'), false); await seite.keyboard.up('Control');
    assert.equal(await tief('c'), true); await seite.keyboard.up('c');
  });
});

test('Loslassen der Meta-Taste laesst keine Laufrichtung haengen', async () => {
  await mit({}, async seite => {
    await inDieStadt(seite);
    assert.equal(await seite.evaluate(() => {
      const sende = (art, code, key, metaKey) => window.dispatchEvent(new KeyboardEvent(art, { code, key, metaKey, bubbles: true }));
      sende('keydown', 'KeyW', 'w', false); sende('keydown', 'MetaLeft', 'Meta', true); sende('keyup', 'MetaLeft', 'Meta', false);
      return keys.size;
    }), 0);
  });
});

test('Fenster ohne Flaeche haelt das Menuebild nicht an', async () => {
  await mit({}, async seite => {
    await seite.evaluate(() => {
      for (const n of ['innerWidth', 'innerHeight']) Object.defineProperty(window, n, { value: 0, configurable: true });
      window.dispatchEvent(new Event('resize'));
    });
  });
});
