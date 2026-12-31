// Dachparkour im Browser: Menue, Starts, Taste neben dem Sprung auf dem Telefon, Controller, Rueckwege und enge Fenster.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(async () => { await browser?.close(); });
const still = () => { paint13 = () => {}; draw = () => {}; sound = music = buzz = false; };

test('Vom Menue zum Start: die Stadt entsteht auf dem Knopf, Abbrechen gilt, Tastatur und Zurueck fuehren wieder hin', { timeout: 120_000 }, async t => {
  const a = await oeffne(browser), s = a.seite;
  try {
    await s.evaluate(still); assert.match(await s.textContent('#practice'), /Dachparkour/);
    // Noch keine Stadt: starten und gleich wieder gehen. Danach darf niemand in die Stadt geworfen werden.
    // Der Aufbau geht bis zum Abbruch in kleinen Schritten, damit er auch auf einem schnellen Rechner noch laeuft. Geprueft wird erst, wenn die
    // Stadt steht und der Start aufgegeben oder eingetreten ist: auf einem langsamen Rechner kaeme der falsche Eintritt sonst erst nach der Pruefung.
    await s.evaluate(() => {
      const eile = hurry14, stueck = slice14, a = window.ab27 = { ende: '', n: 0 }; let erst = true; drop14(); town = null;
      hurry14 = (show, rein, raus, wo) => { if (!erst) return eile(show, rein, raus, wo); erst = false; eile(show, () => { a.ende = 'rein'; rein(); }, () => { a.ende = 'raus'; raus(); }, wo); };
      slice14 = () => { stueck(1); return false; };
      $('practice').click(); $('go27wall').click(); a.text = $('go27wall').textContent; a.zu = [...$('starts27').querySelectorAll('button')].every(b => b.disabled);
      a.weg = () => { a.n = ahead14.n; a.fertig = !!(town || ahead14.town); slice14 = stueck; [...$('sheet').querySelectorAll('.choices button')][0].click(); a.seit = performance.now(); a.danach = mode; idle14(); };
    });
    await s.waitForFunction(() => !ab27.ende && / [1-9]\d? %/.test($('go27wall').textContent), null, { timeout: 60_000 }); await s.evaluate(() => ab27.weg());
    await s.waitForFunction(() => ab27.ende && (town || ahead14?.town), null, { timeout: 60_000 });
    const ab = await s.evaluate(() => ({ ...ab27, ms: Math.round(performance.now() - ab27.seit), alle: steps14, jetzt: [mode, free] })); t.diagnostic(`Abbruch nach ${ab.n} von ${ab.alle} Schritten, Stadt fertig nach weiteren ${ab.ms} ms`);
    assert.match(ab.text, /Stadt wird aufgebaut … 0 %/); assert.equal(ab.zu, true); assert.ok(ab.n > 0 && ab.n < ab.alle && !ab.fertig, 'der Aufbau lief beim Abbruch nicht mehr'); assert.equal(ab.danach, 'home');
    assert.deepEqual(ab.jetzt, ['home', false], 'nach dem Abbruch in die Stadt geworfen');
    await s.focus('#practice'); await s.keyboard.press('Enter'); assert.equal(await s.evaluate(() => document.activeElement.id), 'go27wall'); await s.keyboard.press('Enter');
    await s.waitForFunction(() => mode === 'game' && free, null, { timeout: 60_000 });
    assert.deepEqual(await s.evaluate(() => { townHud(); return [P.route27.id, $('hint').hidden, $('hint').textContent]; }), ['wall', false, 'V halten  ·  hinauf']);
    // Pause: dasselbe Blatt ohne klassisches Training, Escape geht einen Schritt zurueck und verlaesst die Stadt nicht.
    const p = await s.evaluate(() => { pause(); const b = [...$('sheet').querySelectorAll('.choices button')].find(b => b.textContent === 'Dachparkour'); b.click(); return [mode, !!$('classic27'), $('sheet').querySelector('.choices').textContent]; });
    assert.deepEqual(p, ['training', false, 'Zurück']); await s.keyboard.press('Escape'); assert.deepEqual(await s.evaluate(() => [mode, free]), ['pause', true]);
    for (const id of ['roof', 'square', 'gap']) assert.deepEqual(await s.evaluate(id => { park27(true); $('go27' + id).click(); exploreStep({}); townHud(); return [mode, P.route27.id, P.ground, $('hint').textContent.length > 5]; }, id), ['game', id, true, true]);
    // Klassisches Training: Zurueck und Escape fuehren ins Blatt, dann ins Menue. Ein Lauf darin beginnt wie bisher.
    await s.evaluate(() => { change('home'); $('practice').click(); $('classic27').click(); }); assert.ok(await s.evaluate(() => !!$('fastLine'))); await s.keyboard.press('Escape'); assert.ok(await s.evaluate(() => mode === 'training' && !!$('starts27')));
    await s.keyboard.press('Escape'); assert.equal(await s.evaluate(() => mode), 'home');
    assert.deepEqual(await s.evaluate(() => { $('practice').click(); $('classic27').click(); $('start2').click(); return [mode, free, practice, P.cp]; }), ['game', false, true, 2]);
    assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});

test('Taste neben dem Sprung: Salto im freien Spiel, Schritt in Zeitlauf und Nacht, umstellbar und gespeichert', { timeout: 120_000 }, async () => {
  const a = await oeffne(browser, { breite: 390, hoehe: 844, touch: true }), s = a.seite;
  try {
    const r = await s.evaluate(`(${still})();` + (() => {
      mobile = true; enterTown(0); change('game'); place27('square'); const halter = new Map();
      Element.prototype.setPointerCapture = function (i) { halter.set(i, this); }; Element.prototype.hasPointerCapture = function (i) { return halter.get(i) === this; }; Element.prototype.releasePointerCapture = function (i) { halter.delete(i); };
      const zeiger = (art, id) => $('dash').dispatchEvent(new PointerEvent(art, { pointerId: id, pointerType: 'touch', button: art === 'pointerdown' ? 0 : -1, bubbles: true, cancelable: true }));
      const druck = (id, ende = 'pointerup') => { zeiger('pointerdown', id); const i = sample(padInput(1 / 60)); zeiger(ende, id); return [i.salto, i.dodge]; };
      const name = () => { dealHud18(); return $('dash').textContent; }, aus = {};
      clear(); aus.frei = [name(), druck(1)]; clear();
      // Der Finger wird dem Spiel weggenommen, bevor ein Bild gerechnet ist: kein Salto.
      zeiger('pointerdown', 2); zeiger('pointercancel', 2); const i = sample(padInput(1 / 60)); aus.abbruch = [!!i.salto, fingers.size]; clear();
      startRace(0); aus.lauf = [name(), druck(3)]; endRace(); clear(); enterTown(0); night = { guards: [] }; dealHud18(); aus.nacht = [$('dash').textContent, druck(4)]; night = null; clear();
      park27(true); $('key27').click(); townPause(); change('game'); aus.schritt = [name(), druck(5), JSON.parse(localStorage.getItem(prefsKey)).dash27]; clear();
      help(true); aus.schalter = $('dash27box').checked; $('dash27box').click(); aus.zurueck = [dash27, JSON.parse(localStorage.getItem(prefsKey)).dash27]; $('dash27box').click(); return aus;
    }).toString().replace(/^/, '(') + ')()');
    assert.deepEqual(r.frei, ['Salto', [true, false]]); assert.deepEqual(r.abbruch, [false, 0]); assert.deepEqual(r.lauf, ['Schritt', [false, true]]); assert.deepEqual(r.nacht, ['Schritt', [false, true]]);
    assert.deepEqual(r.schritt, ['Schritt', [false, true], 'schritt']); assert.equal(r.schalter, false); assert.deepEqual(r.zurueck, ['salto', 'salto']);
    await s.reload(); await s.waitForFunction(() => typeof world === 'object' && !!world); assert.equal(await s.evaluate(() => dash27), 'schritt', 'bleibt nach dem Neuladen');
    assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});

test('Controller: linker Stick und Taste B der Tastatur drehen einen Salto, im Zeitlauf nicht', { timeout: 120_000 }, async () => {
  const a = await oeffne(browser);
  try {
    const r = await a.seite.evaluate(`(${still})();` + (() => {
      const pad = { id: 'Test', index: 0, mapping: 'standard', connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; Object.defineProperty(navigator, 'getGamepads', { value: () => [pad] });
      enterTown(0); place27('square'); const aus = [], lauf = n => { for (let k = 0; k < n; k++) exploreStep(sample(padInput(1 / 60))); }, taste = art => window.dispatchEvent(new KeyboardEvent(art, { code: 'KeyB', key: 'b', bubbles: true }));
      const druecke = an => { pad.buttons[10].pressed = an; };
      lauf(3); druecke(true); lauf(1); aus.push(P.mode); druecke(false); lauf(200); aus.push([P.mode, P.ground, bag.hp]);
      taste('keydown'); lauf(1); taste('keyup'); pressed.clear(); aus.push(P.mode); lauf(200);
      startRace(1); lauf(3); druecke(true); lauf(1); aus.push(P.mode); druecke(false); taste('keydown'); lauf(1); taste('keyup'); aus.push(P.mode); return aus;
    }).toString().replace(/^/, '(') + ')()');
    assert.deepEqual(r, ['salto', ['', true, 160], 'salto', '', '']); assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});

test('Uebungszeile: eine laufende Spraytour loescht sie nicht, ohne Uebung schweigt die Zeile auf der Tour, nachts warnt der Balken vor dem letzten Sturz', { timeout: 120_000 }, async () => {
  const a = await oeffne(browser), s = a.seite;
  try {
    // Die Tour kommt aus dem Speicher, wie nach einem Neustart.
    await s.evaluate(() => { goal9(0); }); await s.reload(); await s.waitForFunction(() => typeof world === 'object' && !!world); await s.evaluate(still);
    const r = await s.evaluate(() => {
      enterTown(0); const zeile = () => { exploreStep({}); townHud(); return [tour.active, $('hint').hidden, $('hint').textContent]; }, aus = {};
      for (const [id] of starts27) { place27(id); aus[id] = [...zeile(), routeHint27(P)]; }
      place27('square'); P.route27 = null; aus.ohne = zeile();
      const balken = hp => { bag.hp = hp; townHud(); return $('vitals13').dataset.kind; }; night = { guards: [] }; aus.nacht = [56, 55].map(balken); night = null; return aus;
    });
    assert.deepEqual(r.square, [true, false, 'B drücken  ·  im Stand oder im Lauf', 'B drücken  ·  im Stand oder im Lauf']);
    for (const id of ['wall', 'roof', 'gap']) { assert.deepEqual(r[id].slice(0, 2), [true, false], id); assert.ok(r[id][3].length > 5, id); assert.equal(r[id][2], r[id][3], id); }
    assert.deepEqual(r.ohne, [true, true, '']); assert.deepEqual(r.nacht, ['', 'low']);
    assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});

for (const art of ['normal', 'weit', 'gross']) test('Blaetter Dachparkour und Training: Zurueck haftet am Rand, nichts rollt seitlich, Ziele ab 44 px, axe ohne Befund: ' + art, { timeout: 120_000 }, async () => {
  // gross: jede Schrift 30 % groesser. zoom taugt dafuer nicht, es vergroessert auch die Hoehe des Fensters.
  const a = await oeffne(browser, { breite: 320, hoehe: 568, touch: true }), s = a.seite, funde = [];
  try {
    await s.evaluate(readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8'));
    await s.evaluate(art => { paint13 = () => {}; mobile = true; sound = music = false; const c = new CSSStyleSheet(); c.replaceSync(art === 'weit' ? '*{letter-spacing:.12em!important}'  : ''); document.adoptedStyleSheets = [c]; enterTown(0); }, art);
    for (const [width, height] of [[320, 568], [568, 320], [390, 844], [1280, 720]]) {
      await s.setViewportSize({ width, height }); await s.waitForFunction(w => innerWidth === w, width);
      for (const blatt of ['menue', 'pause', 'klassisch']) {
        const r = await s.evaluate(([blatt, gross]) => {
          if (blatt === 'pause') { if (!free) enterTown(0); park27(true); } else { change('home'); blatt === 'menue' ? park27() : training(); }
          const f = $('sheet'), aus = []; f.style.fontSize = ''; if (gross) { const alle = [f, ...f.querySelectorAll('*')], px = alle.map(e => parseFloat(getComputedStyle(e).fontSize)); alle.forEach((e, i) => { e.style.fontSize = px[i] * 1.3 + 'px'; }); } for (const oben of [0, 1e5]) { f.scrollTop = oben; const b = f.querySelector('.choices button'), q = b.getBoundingClientRect(), treffer = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); if (q.top < 0 || q.bottom > innerHeight || treffer !== b) aus.push('Zurueck nicht im Bild bei ' + oben); }
          if (f.scrollWidth > f.clientWidth + 1) aus.push('rollt seitlich ' + (f.scrollWidth - f.clientWidth)); const hoch = innerHeight > 420 ? 44 : 38;
          for (const b of f.querySelectorAll('button,label')) { const q = b.getBoundingClientRect(); if (q.height < hoch - .5) aus.push('niedrig ' + b.textContent.slice(0, 20) + q.height); if (b.scrollWidth > b.clientWidth + 1) aus.push('ragt aus ' + b.textContent.slice(0, 20)); }
          return aus;
        }, [blatt, art === 'gross']);
        const axe = await s.evaluate(() => axe.run($('overlay'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => v.id + ' ' + v.nodes.map(n => n.target))));
        funde.push(...[...r, ...axe].map(x => `${width}x${height} ${blatt}: ${x}`));
      }
    }
    assert.deepEqual(funde, []); assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
});
