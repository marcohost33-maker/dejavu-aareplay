// Spielablauf, Menue, Bildschirmgroessen und Barrierefreiheit im echten Browser.
//   npm install --no-save --no-package-lock playwright@1.63.0 axe-core@4.12.1
//   node --test tests/browser.test.mjs      (DVA_BROWSER=firefox|webkit)
// Software-Darstellung, kein Beleg fuer echte Geraete.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { WURZEL, fassung } from '../tools/pruefen.mjs';
import { pathToFileURL } from 'node:url';
import { BROWSER, DATEI, oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(() => browser?.close());
async function mit(optionen, pruefung) {
  const spiel = await oeffne(browser, optionen);
  try { await pruefung(spiel.seite, spiel); assert.deepEqual(spiel.probleme, []); } finally { await spiel.schliesse(); }
}
const fokus = seite => seite.evaluate(() => document.activeElement.id);
const stelle = seite => seite.evaluate(() => ({ mode, x: P.x, y: P.y, z: -P.s, ticks: P.ticks, boden: P.ground }));

test('Start: Menue, Fassung und Bild ohne Fehler und ohne Netz', async () => {
  await mit({ takt: false }, async seite => {
    await seite.waitForFunction(() => clock > 0);
    assert.match(await seite.textContent('#badge'), new RegExp(fassung(readFileSync(DATEI, 'utf8')).replace('.', '\\.') + '$'));
    assert.equal(await seite.isVisible('#play'), true); assert.equal(await seite.isVisible('#fail'), false);
  });
});

test('Menue nur mit der Tastatur: Pfeile, Eingabe, Escape, Fokus kehrt zurueck', async () => {
  await mit({}, async seite => {
    await seite.focus('#play');
    for (let i = 0; i < 4; i++) await seite.keyboard.press('ArrowDown');
    assert.equal(await fokus(seite), 'help');
    assert.equal(await seite.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid', 'sichtbarer Fokus');
    await seite.keyboard.press('Enter');
    assert.equal(await seite.evaluate(() => mode), 'help');
    for (let i = 0; i < 25; i++) { await seite.keyboard.press('Tab'); assert.equal(await seite.evaluate(() => $('sheet').contains(document.activeElement)), true, 'Fokus bleibt im Fenster'); }
    await seite.keyboard.press('Escape');
    assert.equal(await fokus(seite), 'help');
    await seite.focus('#info'); await seite.keyboard.press('Enter');
    const text = await seite.textContent('#sheet');
    for (const t of ['© 2026 Coworker Research / Coworkerz. Alle Rechte vorbehalten.', 'https://github.com/marcohost33-maker/dejavu-aareplay', 'Copyright © 2010-2023 three.js authors', 'The Barlow Project Authors', 'SIL OPEN FONT LICENSE Version 1.1']) assert.ok(text.includes(t), t);
    await seite.keyboard.press('Escape'); assert.equal(await fokus(seite), 'info');
  });
});

test('Menue mit dem Gamepad', async () => {
  const vorher = () => {
    window.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    navigator.getGamepads = () => [window.pad]; document.hasFocus = () => true;
  };
  await mit({ vorher }, async seite => {
    await seite.focus('#play');
    const druecke = n => seite.evaluate(n => { pad.buttons[n].pressed = true; bild(); pad.buttons[n].pressed = false; bild(); }, n);
    await seite.evaluate(() => bild(2));
    await druecke(13); assert.equal(await fokus(seite), 'practice');
    await druecke(0); assert.equal(await seite.evaluate(() => mode), 'training');
    await druecke(1); assert.equal(await seite.evaluate(() => mode), 'home');
  });
});

test('Stadt: laufen, springen, Pause haelt die Zeit an, Fensterwechsel pausiert', async () => {
  await mit({}, async seite => {
    await seite.click('#play'); await seite.waitForFunction(() => mode === 'game' && free);
    const a = await stelle(seite);
    await seite.keyboard.down('w'); await seite.evaluate(() => bild(30)); await seite.keyboard.up('w');
    const b = await stelle(seite); assert.ok(Math.hypot(b.x - a.x, b.z - a.z) > 1, 'laeuft');
    await seite.evaluate(() => bild(20));
    const c = await stelle(seite); await seite.keyboard.down('Space'); await seite.evaluate(() => bild(10));
    const d = await stelle(seite); await seite.keyboard.up('Space'); assert.ok(d.y > c.y + .4 && !d.boden, 'springt');
    await seite.evaluate(() => bild(60)); assert.equal((await stelle(seite)).boden, true, 'landet');
    await seite.keyboard.press('Escape');
    const zeit = () => seite.evaluate(() => { let t = P.time; bild(30); return [mode, P.time - t]; });
    assert.deepEqual(await zeit(), ['pause', 0]);
    await seite.getByRole('button', { name: 'Weiter', exact: true }).click(); assert.equal((await stelle(seite)).mode, 'game');
    await seite.keyboard.down('w');
    await seite.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    assert.deepEqual(await zeit(), ['pause', 0]); assert.equal(await seite.evaluate(() => keys.size), 0, 'Eingaben neutral');
  });
});

test('Nachtpost: Auftrag starten, Nia treffen, Pause, verlassen', async () => {
  await mit({}, async seite => {
    await seite.click('#courier'); await seite.getByRole('button', { name: 'Auftrag starten' }).click();
    assert.deepEqual(await seite.evaluate(() => { bild(2); return [mode, night.step, $('job10').hidden, $('goal10').textContent !== '']; }), ['game', 0, false, true]);
    const schritt = await seite.evaluate(() => {
      for (let j = 0; j < 900 && night.step === 0; j++) { const o = jobs10[0], dx = o.x - P.x, dz = -o.z - P.s, d = Math.hypot(dx, dz) || 1; exploreStep({ x: dx / d, z: dz / d }); tick10(); }
      bild(); return night.step;
    });
    assert.equal(schritt, 1, 'Nia gibt den Auftrag frei');
    await seite.keyboard.press('Escape'); assert.equal(await seite.evaluate(() => mode), 'mission');
    await seite.getByRole('button', { name: 'Auftrag verlassen' }).click();
    assert.deepEqual(await seite.evaluate(() => { bild(2); return [mode, night]; }), ['game', null]);
  });
});

test('Skizze: zeichnen, zuruecknehmen, an die Flaeche setzen, neu laden', async () => {
  await mit({}, async (seite, { kontext }) => {
    await seite.evaluate(() => { enterTown(3); bild(2); }); await seite.keyboard.press('t');
    const f = await seite.locator('#sketch').boundingBox();
    const strich = async v => { await seite.mouse.move(f.x + f.width * .2, f.y + f.height * v); await seite.mouse.down(); await seite.mouse.move(f.x + f.width * .8, f.y + f.height * (v + .2), { steps: 8 }); await seite.mouse.up(); };
    await strich(.2); await strich(.5);
    const zahl = () => seite.evaluate(() => artBoard.lines.length);
    assert.equal(await zahl(), 2); await seite.keyboard.press('Control+z'); assert.equal(await zahl(), 1);
    await seite.click('#sheet .major'); await seite.click('#under'); await seite.click('#signNow');
    assert.equal(await seite.evaluate(() => { for (let i = 0; i < 40 && writing; i++) bild(6); return tattoos.length; }), 1);
    const neu = await oeffne(browser, { kontext });
    assert.equal(await neu.seite.evaluate(() => { enterTown(3); return tattoos.length; }), 1, 'Tag nach dem Neuladen');
    assert.deepEqual(neu.probleme, []);
  });
});

const groessen = [['quer', 844, 390], ['hoch', 390, 844], ['klein quer', 568, 320], ['klein hoch', 320, 568], ['Tablet', 768, 1024], ['Rechner', 1366, 768]];
for (const [name, breite, hoehe] of groessen) test(`Bildschirm ${name} ${breite}x${hoehe}: alles im Bild und gross genug`, async () => {
  await mit({ breite, hoehe, touch: breite < 1000 }, async seite => {
    const messe = wahl => seite.evaluate(wahl => [...document.querySelectorAll(wahl)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').flatMap(e => {
      const r = e.getBoundingClientRect(), n = e.id || e.textContent.slice(0, 20);
      return [...(r.width < 24 || r.height < 24 ? [`${n} nur ${Math.round(r.width)}x${Math.round(r.height)}`] : []),
        ...(r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 ? [`${n} ausserhalb`] : [])];
    }), wahl);
    assert.deepEqual(await messe('#home button'), [], 'Menue');
    await seite.evaluate(() => info()); assert.deepEqual(await messe('#sheet button'), [], 'Info');
    await seite.evaluate(() => document.querySelectorAll('#sheet p').forEach(p => { p.style.letterSpacing = '.12em'; })); assert.deepEqual(await messe('#sheet button'), [], 'Info mit breiterer Systemschrift');
    await seite.evaluate(() => { change('home'); mobile = innerWidth < 1000; enterTown(3); bild(2); });
    assert.deepEqual(await messe('#hud button, #hud .disc'), [], 'Spiel');
    if (breite < 1000) assert.deepEqual(await seite.evaluate(() => ['leap', 'use', 'pen', 'dash', 'down', 'quiet'].filter(i => $(i).getBoundingClientRect().height < (innerHeight < 356 ? 42 : 44))), [], 'Spieltasten');
    await seite.evaluate(() => pause()); assert.equal((await messe('#sheet button')).some(t => / nur /.test(t)), false, 'Pause');
    assert.equal(await seite.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'kein Querscrollen');
  });
});

test('Barrierefreiheit: axe in allen Ansichten', async () => {
  const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  await mit({ breite: 1280, hoehe: 720 }, async seite => {
    await seite.evaluate(axe);
    const ansichten = {
      Menue: () => change('home'), Optionen: () => help(false), Steuerung: () => $('prefNav').children[1].click(), Spielhilfe: () => $('prefNav').children[2].click(),
      Info: () => info(), Training: () => training(), Studio: () => change('studio'), Nachtpost: () => briefing10(),
      Stadt: () => { enterTown(3); bild(2); }, Touch: () => { mobile = true; change('game'); bild(2); }, Pause: () => pause(), Karte: () => { change('game'); townMap(); }, Tour: () => openTour(),
      Spielstand: () => backup9(), Skizze: () => { change('game'); openSketch('pen'); }, Projekte: () => projectShelf(),
      Farbe: () => { enterTown(10); bild(2); openPaint(); }, Ziel: () => { change('home'); begin(); finish(); },
    };
    const schlecht = [];
    for (const [name, zeige] of Object.entries(ansichten)) {
      await seite.evaluate(zeige);
      const funde = await seite.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => `${v.id}: ${v.nodes.slice(0, 4).map(n => n.target.join(' ') + ' ' + (n.any[0]?.message ?? '')).join(' | ')}`)));
      schlecht.push(...funde.map(f => name + ' - ' + f));
    }
    assert.deepEqual(schlecht, []);
  });
});

test('Reduzierte Bewegung des Systems schaltet die ruhige Kamera ein', async () => {
  for (const wert of ['reduce', 'no-preference']) await mit({ optionen: { reducedMotion: wert } }, async seite => assert.equal(await seite.evaluate(() => calm), wert === 'reduce'));
});

test('Vollbildknopf nur, wenn der Browser es kann', async () => {
  await mit({ vorher: () => Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false }) }, async seite => assert.equal(await seite.isVisible('#voll'), false));
  if (BROWSER !== 'chromium') return;
  await mit({}, async seite => {
    await seite.click('#voll'); await seite.waitForFunction(() => !!document.fullscreenElement && $('voll').textContent === 'Vollbild beenden');
    await seite.click('#voll'); await seite.waitForFunction(() => !document.fullscreenElement && $('voll').textContent === 'Vollbild');
  });
});

// DVA_WEBGL=pflicht: fehlendes WebGL ist ein Fehler. Sonst prueft der Lauf unbemerkt nur die Prozessorgrafik.
test('Verlorener Grafikkontext: Pause, Hinweis und weiter mit CPU-Grafik', async t => {
  await mit({}, async seite => {
    if (!await seite.evaluate(() => !!document.createElement('canvas').getContext('webgl'))) {
      assert.notEqual(process.env.DVA_WEBGL, 'pflicht', BROWSER + ' bietet kein WebGL an');
      return t.skip(BROWSER + ' bietet kein WebGL an');
    }
    await seite.evaluate(() => { graphics = 'gpu'; chooseRenderer(); enterTown(3); bild(2); });
    assert.equal(await seite.evaluate(() => !!renderer.isCPU), false, 'WebGL laeuft');
    await seite.evaluate(() => gpu.getContext().getExtension('WEBGL_lose_context').loseContext());
    await seite.waitForFunction(() => renderer.isCPU && mode === 'pause');
    assert.match(await seite.evaluate(() => { change('game'); bild(2); return $('flash').textContent; }), /CPU-Grafik aktiv/);
  });
});

test('Ohne JavaScript erscheint ein Hinweis', async () => {
  const kontext = await browser.newContext({ javaScriptEnabled: false }), seite = await kontext.newPage();
  await seite.goto(pathToFileURL(DATEI).href);
  await seite.locator('#ohneskript').waitFor(); assert.match(await seite.innerText('#ohneskript'), /JavaScript/i);
  await kontext.close();
});
