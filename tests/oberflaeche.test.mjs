// Oberflaeche und Steuerung ab R13: Licht, Menue, Anzeige, Karte, folgende Kamera, wandernder Stick, goldene Dosen.
//   node --test tests/oberflaeche.test.mjs      (DVA_BROWSER=firefox|webkit)
import { readFileSync } from 'node:fs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { BROWSER, oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(() => browser?.close());
async function mit(optionen, pruefung) {
  const spiel = await oeffne(browser, optionen);
  try { await pruefung(spiel.seite, spiel); assert.deepEqual(spiel.probleme, []); } finally { await spiel.schliesse(); }
}
const stadt = async (seite, ort = 3) => { await seite.evaluate(o => { enterTown(o); P.show = 0; bild(2); }, ort); };

test('Licht: Schatten der Stadt und der Figur, Leuchten, ohne Fehler der Grafikschnittstelle', async t => {
  await mit({ breite: 480, hoehe: 270 }, async seite => {
    if (!await seite.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) {
      assert.notEqual(process.env.DVA_WEBGL, 'pflicht', BROWSER + ' bietet kein WebGL 2 an');
      return t.skip(BROWSER + ' bietet kein WebGL 2 an');
    }
    const r = await seite.evaluate(() => {
      graphics = 'gpu'; prefQuality = '1'; chooseRenderer(); const gl = gpu.getContext(), W = () => gl.drawingBufferWidth, H2 = () => gl.drawingBufferHeight;
      const lies = () => { draw(0); const a = new Uint8Array(W() * H2() * 4); gl.readPixels(0, 0, W(), H2(), gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const anders = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 14) n++; return n / (a.length / 4); };
      // Haelt einen Wert des Lichts auf null fest und vergleicht das Bild.
      const ohne = name => { const u = light13[name], alt = u.value; Object.defineProperty(u, 'value', { get: () => 0, set() {}, configurable: true }); const b = lies(); delete u.value; u.value = alt; return b; };
      calm = true; effects = '1'; const aus = {};
      // Sportplatz: Boden ueber dem Nullpunkt. Mit falscher Kameraposition im Schattierer bliebe er ohne Schatten.
      enterTown(7); P.show = 0; pitch = .6; yaw = 0; bild(2); aus.figur = anders(lies(), ohne('uSelfOn'));
      enterTown(8); P.show = 0; yaw += 1.2; pitch = .5; bild(2); aus.stadt = anders(lies(), ohne('uShadeOn'));
      const mitLicht = lies(); effects = '0'; const flach = lies(); aus.licht = anders(mitLicht, flach); aus.aus = level13();
      enterTown(1); P.show = 0; effects = '1'; bild(2); const matt = lies(); effects = '2'; aus.leuchten = anders(matt, lies());
      effects = 'auto'; mobile = true; const telefon = level13(); mobile = false; aus.stufen = [telefon, level13()];
      // Die Stadtkarte wird im Stand nicht neu gezeichnet, nach vierzehn Metern und nach dem Wiedereinschalten schon.
      let n = 0; const alt = depth13; const karte = shades13.city; depth13 = (z, k) => { if (z === shades13.city) n++; return alt(z, k); };
      draw(0); draw(0); const stand = n; P.x += 14; draw(0); const weiter = n; effects = '0'; draw(0); effects = '1'; draw(0); aus.karten = [stand, weiter, n]; aus.wieder = light13.uShadeOn.value; aus.gleich = karte === shades13.city;
      aus.fehler = gl.getError(); return aus;
    });
    t.diagnostic(JSON.stringify(r));
    assert.ok(r.figur > .02, 'Schatten der Figur ' + r.figur); assert.ok(r.stadt > .08, 'Schatten der Stadt ' + r.stadt);
    assert.ok(r.licht > .4, 'Licht aendert das Bild ' + r.licht); assert.ok(r.leuchten > .05, 'Leuchten ' + r.leuchten);
    assert.equal(r.aus, 0); assert.deepEqual(r.stufen, [1, 2]); assert.deepEqual(r.karten, [0, 1, 2]); assert.equal(r.wieder, 1, 'Schatten nach Aus und Ein am selben Ort'); assert.equal(r.gleich, true); assert.equal(r.fehler, 0);
  });
});

test('Kommt der Grafikkontext zurueck, sind auch die Schatten wieder da', async t => {
  await mit({ breite: 480, hoehe: 270 }, async seite => {
    if (!await seite.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) {
      assert.notEqual(process.env.DVA_WEBGL, 'pflicht', BROWSER + ' bietet kein WebGL 2 an');
      return t.skip(BROWSER + ' bietet kein WebGL 2 an');
    }
    // Vergleicht die Tiefenkarte der Stadt vor dem Verlust und danach am selben Ort.
    await seite.evaluate(() => {
      graphics = 'gpu'; prefQuality = '1'; chooseRenderer(); calm = true; effects = '1'; enterTown(8); P.show = 0; yaw += 1.2; pitch = .5; bild(2);
      window.schatten = () => { const gl = gpu.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, lies = () => { draw(0); const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
        const a = lies(), u = light13.uShadeOn, alt = u.value; Object.defineProperty(u, 'value', { get: () => 0, set() {}, configurable: true }); const b = lies(); delete u.value; u.value = alt;
        let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 14) n++; return n / (w * h); };
    });
    const vorher = await seite.evaluate(() => schatten());
    await seite.evaluate(() => { window.verlust = gpu.getContext().getExtension('WEBGL_lose_context'); verlust.loseContext(); });
    await seite.waitForFunction(() => renderer.isCPU); await seite.evaluate(() => verlust.restoreContext()); await seite.waitForFunction(() => !renderer.isCPU);
    const nachher = await seite.evaluate(() => { change('game'); bild(1); return schatten(); });
    t.diagnostic(JSON.stringify({ vorher, nachher })); assert.ok(vorher > .08); assert.ok(Math.abs(nachher - vorher) < .02, `Schatten ${vorher} und danach ${nachher}`);
  });
});

test('Nur WebGL 1: die Stadt bleibt sichtbar, einfach ohne Licht', async t => {
  const vorher = () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (art, ...a) { return art === 'webgl2' ? null : g.call(this, art, ...a); }; };
  await mit({ breite: 480, hoehe: 270, vorher }, async seite => {
    if (!await seite.evaluate(() => !!document.createElement('canvas').getContext('webgl'))) {
      assert.notEqual(process.env.DVA_WEBGL, 'pflicht', BROWSER + ' bietet kein WebGL an');
      return t.skip(BROWSER + ' bietet kein WebGL an');
    }
    const r = await seite.evaluate(() => {
      graphics = 'gpu'; prefQuality = '1'; chooseRenderer(); enterTown(3); P.show = 0; pitch = .5; bild(2); const gl = gpu.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      const lies = () => { draw(0); const a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const a = lies(); town.root.traverse(m => { if (m.isMesh && /^r13/.test(m.material.customProgramCacheKey())) m.layers.set(9); }); const b = lies(); // ohne Haeuser, Boden und Wasser, der Himmel bleibt
      let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 14) n++;
      return { cpu: !!renderer.isCPU, zwei: renderer.capabilities.isWebGL2, stufe: level13(), stadt: n / (w * h), fehler: gl.getError() };
    });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.stadt > .5, 'Anteil der Stadt am Bild ' + r.stadt); assert.deepEqual([r.cpu, r.zwei, r.stufe, r.fehler], [false, false, 0, 0]);
    await seite.evaluate(() => town.root.traverse(m => m.layers.enable(0))); const w = await seite.evaluate(HAUSWEG); t.diagnostic(JSON.stringify(w)); assert.ok(w.weg && w.anders > .5 && w.gleich < .02, 'Haus im Weg ohne WebGL 2 ' + JSON.stringify(w));
  });
});

// Mit dem Ruecken zur Wand steht die Kamera im Haus. Es faellt aus dem Bild, Himmel und Boden bleiben.
const HAUSWEG = `(() => {
  const h = town.map.homes.find(h => !h.hero && !h.yard && !h.edge && h.id > 20), x = h.x + h.w / 2 + .6, z = h.z, s = townSurface(x, z, h.Y + 2);
  P = { ...blank(), x, s: -z, y: s.y, wallT: 0, safe: [x, s.y, -z], surface: s.type }; pitch = .2; yaw = Math.atan2(1, 0); const alt = paint13; paint13 = () => {}; bild(40); paint13 = alt; actor.root.visible = true;
  const lies = () => { paint13(); const c = renderer.domElement, k = document.createElement('canvas'); k.width = 96; k.height = 54; const g = k.getContext('2d'); g.drawImage(c, 0, 0, 96, 54); return g.getImageData(0, 0, 96, 54).data; };
  const weg = town.hide === h, frei = lies(); town.hide = null; const zu = lies(); town.hide = h; const wieder = lies(), mitte = (a, b) => { let n = 0; for (let y = 14; y < 44; y++) for (let x = 38; x < 58; x++) { const i = 4 * (y * 96 + x); if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) n++; } return n / 600; };
  return { weg, laenge: town.len, figur: actor.root.visible, anders: mitte(frei, zu), gleich: mitte(frei, wieder) };
})()`;
for (const art of ['gpu', 'cpu']) test('Mit dem Ruecken zur Wand gibt das Haus den Blick frei: ' + art, async t => {
  await mit({ breite: 480, hoehe: 270 }, async seite => {
    if (await seite.evaluate(a => { graphics = a; effects = '1'; prefQuality = '1'; chooseRenderer(); enterTown(3); return a === 'gpu' && !!renderer.isCPU; }, art)) return t.skip(BROWSER + ' bietet kein WebGL an');
    const r = await seite.evaluate(HAUSWEG); t.diagnostic(JSON.stringify(r));
    assert.ok(r.weg && r.figur && r.laenge > 4, JSON.stringify(r)); assert.ok(r.anders > .5, 'Wand verdeckt sonst: ' + r.anders); assert.ok(r.gleich < .02, 'stabil: ' + r.gleich);
  });
});

test('Erste Schritte: eins nach dem andern, weg sobald gekonnt, gemerkt, abschaltbar', async () => {
  await mit({}, async (seite, { kontext }) => {
    await seite.evaluate(() => { paint13 = () => {}; }); await seite.click('#play'); await seite.waitForFunction(() => mode === 'game' && free);
    const zeile = () => seite.evaluate(() => $('hint').hidden ? '' : $('hint').textContent), tu = f => seite.evaluate(f);
    await tu(() => bild(100)); assert.equal(await zeile(), 'WASD laufen'); assert.equal(await tu(() => $('hud').dataset.learn), 'lauf');
    await tu(() => { keys.add('KeyW'); bild(50); keys.clear(); bild(2); }); assert.match(await zeile(), /^✓\s+Laufen$/); await tu(() => bild(90)); assert.equal(await zeile(), 'Maus ziehen: umsehen');
    await tu(() => { for (let i = 0; i < 12; i++) { yaw += .06; bild(2); } bild(90); }); assert.equal(await tu(() => learn13.mask), 3); assert.match(await zeile(), /Originalgraffiti/, 'jetzt spricht der Ort');
    // Fern vom Tor kommt das Springen dran. Wer es kann, liest nichts davon.
    await tu(() => { enterTown(8); P.show = 0; bild(100); }); assert.match(await zeile(), /^Leertaste/);
    await tu(() => { pressed.add('jump'); keys.add('Space'); bild(20); keys.clear(); bild(120); }); assert.match(await zeile(), /^Shift/);
    // Niemand muss: nach drei Runden zu 14 Sekunden gibt die Zeile auf, dazwischen ruht sie.
    const ruhe = await tu(() => { let still = 0; for (let i = 0; i < 40 && !(learn13.mask & 16); i++) { bild(180); if ($('hint').hidden) still++; } return [learn13.mask & 16, still]; }); assert.equal(ruhe[0], 16); assert.ok(ruhe[1] >= 12, 'Pausen ' + ruhe[1]);
    // Im Rennen und beim Zeichnen schweigt sie. Der Stand bleibt nach dem Neuladen.
    assert.equal(await tu(() => { P.race = { }; const a = learnLine13(); P.race = null; return a; }), '');
    const zweite = await oeffne(browser, { kontext }); assert.equal(await zweite.seite.evaluate(() => learn13.mask), await tu(() => learn13.mask));
    await zweite.seite.evaluate(k => { localStorage.setItem(k, '{"steps13":999}'); learn13.mask = -1; getPrefs(); }, await tu(() => prefsKey)); assert.equal(await zweite.seite.evaluate(() => learn13.mask), -1, 'Unsinn zaehlt nicht'); await zweite.schliesse();
    // Wieder einschalten faengt vorne an, ausschalten laesst sie ruhen.
    await tu(() => pause()); await seite.evaluate(() => help(true)); await seite.getByRole('button', { name: 'Hilfe' }).click(); const da = await seite.locator('#learnBox13').isVisible(); if (!da) await seite.getByRole('button', { name: 'Ton & Spiel' }).click();
    await seite.locator('#learnBox13').uncheck(); assert.equal(await tu(() => learn13.mask === allSteps13), true); await seite.locator('#learnBox13').check(); assert.equal(await tu(() => learn13.mask), 0);
  });
});

test('Wer schon gespielt hat, bekommt die Ersten Schritte nicht', async () => {
  await mit({}, async (seite, { kontext }) => {
    await seite.evaluate(() => { enterTown(3); visits.add('Insel'); saveInk(); localStorage.removeItem(prefsKey); }); const zweite = await oeffne(browser, { kontext });
    assert.equal(await zweite.seite.evaluate(() => learn13.mask === allSteps13), true); await zweite.schliesse();
  });
});

test('Geraetetest: misst, empfiehlt, laesst sich kopieren und hinterlaesst nichts', async t => {
  await mit({ breite: 480, hoehe: 270 }, async seite => {
    assert.equal(await seite.evaluate(() => { help(); return $('probeGo13').disabled; }), true, 'ohne Stadt gibt es nichts zu messen');
    await seite.evaluate(() => { back(); prefQuality = effects = 'auto'; fresh12(); enterTown(3); bild(3); dyn = .75; rung13 = 1; fitBuffer(); pause(); help(true); });
    const vorher = await seite.evaluate(() => [rung13, dyn, gpu?.domElement?.width ?? renderer.domElement.width]);
    await seite.click('#probeGo13'); await seite.waitForFunction(() => mode === 'probe' && !probe13.busy && /Empfehlung/.test($('probeText13')?.textContent ?? ''), null, { timeout: 60000 });
    const text = await seite.textContent('#probeText13'); t.diagnostic(text.replace(/\n/g, ' | '));
    assert.match(text, /Gerätetest/); assert.match(text, /ms je Bild/); assert.doesNotMatch(text, /undefined|NaN|Infinity/);
    assert.deepEqual(await seite.evaluate(() => [rung13, dyn, gpu?.domElement?.width ?? renderer.domElement.width]), vorher, 'Stufe und Groesse wie zuvor');
    assert.equal(await seite.evaluate(() => probe13.busy), false); await seite.keyboard.press('Escape'); await seite.waitForFunction(() => mode === 'help');
  });
});

test('Beim Spielen wird kein Bild mehr nachgeladen', async t => {
  const vorher = () => { window.hoch = 0; for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) for (const n of ['texImage2D', 'texSubImage2D']) { const o = K?.prototype[n]; if (o) K.prototype[n] = function (...a) { if (a.at(-1)?.width) window.hoch++; return o.apply(this, a); }; } };
  await mit({ breite: 320, hoehe: 180, vorher }, async seite => {
    if (await seite.evaluate(() => { graphics = 'gpu'; chooseRenderer(); return !!renderer.isCPU; })) return t.skip(BROWSER + ' bietet kein WebGL an');
    await seite.waitForFunction(() => pieces.every(p => p.tex?.image?.complete)); await seite.evaluate(() => warm13());
    const r = await seite.evaluate(() => { effects = '1'; prefQuality = '1'; fresh12(); const v = hoch; enterTown(3); bild(2); const start = hoch; for (const o of [0, 6]) { enterTown(o); for (let i = 0; i < 4; i++) { yaw += 1.57; bild(1); } } return { aufbau: start - v, spiel: hoch - start }; });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.aufbau > 8, 'beim Aufbau ' + r.aufbau); assert.equal(r.spiel, 0);
  });
});

test('Menue zeigt den Stand und setzt am letzten Ort fort', async () => {
  const buch = readFileSync(new URL('../quelle/ink.js', import.meta.url), 'utf8').match(/const book='([^']+)'/)[1];
  await mit({}, async (seite, { kontext }) => {
    assert.equal(await seite.textContent('#playName13'), 'Stadt erkunden');
    await seite.click('#play'); await seite.waitForFunction(() => mode === 'game' && free);
    const ort = await seite.evaluate(() => { enterTown(4); bild(4); deeds.cans = 3; visits.add('Insel'); saveInk(); const hier = [P.x, -P.s]; pause(); change('home'); return hier; });
    assert.equal(await seite.textContent('#playName13'), 'Weiterspielen');
    const zweite = await oeffne(browser, { kontext }), s = zweite.seite;
    assert.equal(await s.textContent('#playName13'), 'Weiterspielen'); assert.equal(await s.textContent('#stand13'), '0 / 4 Tore  ·  2 / 12 goldene Dosen');
    await s.click('#play'); await s.waitForFunction(() => mode === 'game' && free);
    const neu = await s.evaluate(() => [P.x, -P.s, count13()]);
    assert.ok(Math.hypot(neu[0] - ort[0], neu[1] - ort[1]) < .1, JSON.stringify([ort, neu])); assert.equal(neu[2], 2);
    // Ein kaputtes Buch stoert das Menue nicht.
    await s.evaluate(k => { town = null; localStorage.setItem(k, '{"marks":7,"visits":3}'); localStorage.setItem(flowKey, '['); menu13(); }, buch);
    assert.equal(await s.textContent('#playName13'), 'Stadt erkunden'); assert.deepEqual(zweite.probleme, []); await zweite.schliesse();
  });
});

test('Kamera folgt nach einer Sekunde, haelt beim Umsehen und beim Laufen zur Kamera still', async () => {
  await mit({}, async seite => {
    const r = await seite.evaluate(() => {
      paint13 = () => {}; // hier zaehlt nur die Rechnung, nicht das Bild
      const los = (taste, f = 170) => { enterTown(3); P.show = 0; const m = [232, -262], g = townSurface(...m, 9); P = { ...blank(), x: m[0], s: -m[1], y: g.y, wallT: 0, safe: [m[0], g.y, -m[1]], surface: g.type }; yaw = 0; pitch = .22; follow13.idle = 0; keys.add(taste); bild(20); const frueh = yaw; bild(f); keys.clear(); return [frueh, yaw]; };
      const aus = {}; aus.seite = los('KeyD'); aus.vor = los('KeyW', 80); aus.zurueck = los('KeyS', 120);
      followCam = false; aus.ohne = los('KeyD'); followCam = true;
      enterTown(3); keys.add('KeyD'); bild(20); let sprung = 0; for (let i = 0; i < 120; i++) { yaw += .0005; const vor = yaw; bild(1); sprung = Math.max(sprung, Math.abs(turn13(yaw - vor))); } keys.clear(); aus.umsehen = sprung;
      calm = true; aus.ruhig = los('KeyD'); return aus;
    });
    assert.equal(r.seite[0], 0, 'erst nach einer Pause'); assert.ok(r.seite[1] > .5, 'folgt ' + r.seite[1]); assert.ok(Math.abs(r.vor[1]) < .07); assert.equal(r.zurueck[1], 0, 'zur Kamera gelaufen');
    assert.equal(r.ohne[1], 0, 'abgeschaltet'); assert.equal(r.umsehen, 0, 'wer sich umsieht, behaelt den Blick'); assert.ok(r.ruhig[1] > .1 && r.ruhig[1] < r.seite[1] * .75, 'ruhige Kamera ' + r.ruhig[1]);
  });
});

test('Giebelsprung gelingt nach Anleitung auch mit folgender Kamera', async () => {
  await mit({ breite: 480, hoehe: 270 }, async seite => {
    const r = await seite.evaluate(() => {
      paint13 = () => {};
      const lauf = folgt => {
        followCam = folgt; startRace(1); bild(1); const h = town.map.homes[35]; let n = 0;
        keys.add('KeyW'); while (n++ < 900 && !(P.ground && P.surface === 'Dach')) { if (!P.mode && P.ground && n > 30 && n % 30 === 0) pressed.add('jump'); keys.add('Space'); bild(1); } keys.clear(); bild(60);
        keys.add('KeyA'); keys.add('ShiftLeft'); n = 0; let ab = false; while (n++ < 400 && P.race && mode === 'game') { if (!ab && P.x < h.x - h.w / 2 + .2) { pressed.add('jump'); keys.add('Space'); ab = true; } bild(1); }
        keys.clear(); return [ab, mode, yaw];
      };
      return [lauf(false), lauf(true)];
    });
    assert.deepEqual(r[0], [true, 'finish', 0], 'ohne folgende Kamera'); assert.deepEqual(r[1], [true, 'finish', 0], 'mit folgender Kamera');
  });
});

test('Halbe Drehung: goldene Dosen ueberstehen Menue, Neuladen und Sicherung', async () => {
  await mit({}, async (seite, { kontext }) => {
    const r = await seite.evaluate(() => {
      enterTown(1); bild(2); deeds.cans = 7; deeds.best = 500; yaw = Math.PI; keepSpot13(); const v = JSON.parse(localStorage.getItem(flowKey)); let datei = 'ok'; try { checkSave9(snapshot9().save); } catch (e) { datei = e.message; }
      yaw = -Math.PI; keepSpot13(); change('home'); return [v.spot[3], datei];
    });
    assert.deepEqual(r, [3.142, 'ok']);
    const zweite = await oeffne(browser, { kontext }); assert.equal(await zweite.seite.textContent('#stand13'), '0 / 4 Tore  ·  3 / 12 goldene Dosen');
    assert.deepEqual(await zweite.seite.evaluate(() => { enterCity13(); return [deeds.cans, deeds.best, P.notice.startsWith('Weiter')]; }), [7, 500, true]);
    // Eine Warnung zum alten Stand geht vor "Weiter geht's".
    assert.match(await zweite.seite.evaluate(() => { rescueNote = 'Alter Stand unlesbar'; change('home'); enterCity13(); return P.notice; }), /^Alter Stand unlesbar/);
    assert.deepEqual(zweite.probleme, []); await zweite.schliesse();
  });
});

const schirme = [[320, 568, 1], [360, 640, 1], [390, 844, 1], [568, 320, 1], [667, 375, 1], [844, 390, 1], [911, 420, 1], [768, 1024, 1], [800, 400, 0], [1366, 768, 0], [1920, 1080, 0]];
for (const lage of ['frei', 'tour', 'nacht']) test(`Anzeige ueberlappt sich in keiner Groesse: ${lage}`, async () => {
  await mit({ breite: 320, hoehe: 568, touch: true }, async seite => {
    await seite.evaluate(() => { paint13 = () => {}; }); const funde = [];
    for (const [breite, hoehe, finger] of schirme) {
      await seite.setViewportSize({ width: breite, height: hoehe });
      for (const gross of [false, true]) for (const meldung of [false, true]) {
        const f = await seite.evaluate(([lage, finger, gross, meldung]) => {
          mobile = !!finger; bigUi = gross; showRate13 = true; leave10(); endRace(); tour.active = false; change('home'); if (lage === 'nacht') start10(); else { enterTown(10); if (lage === 'tour') goal9(1); }
          bild(3); bag.boost = 9; townSaved = false; for (const n of ['Weiche Landung', 'Weitsprung', 'Dachsprung']) link13(P, n, 400); P.flow.hp = bag.hp;
          if (meldung) say('Goldene Dose  ·  10 von 12  ·  Holzstoss auf der Insel', 9); else P.show = 0; bild(1); if (!meldung) { hint13(lage === 'frei' ? steps13.map(s => s[2]()).sort((a, b) => b.length - a.length)[0] : mobile ? 'Zur Wand + Sprung  ·  Spray' : 'Zur Wand + Sprung  ·  E zum Sprayen'); $('hint').hidden = false; }
          const teile = ['district', 'vitals13', 'state', 'way9', 'job10', 'stats', 'flow13', 'hint', 'flash'].map(i => $(i)).concat(...document.querySelectorAll('#touch button, #touch .disc')).filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
          const v = teile.map(e => { const b = e.getBoundingClientRect(); return { n: e.id, x: b.x, y: b.y, r: b.right, b: b.bottom, taste: !!e.closest('#touch'), rund: !!e.closest('#touch') && getComputedStyle(e).borderRadius.startsWith('50%') }; }), aus = [];
          v.forEach((a, i) => { if (a.x < -1 || a.y < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1) aus.push(a.n + ' ausserhalb');
            for (const c of v.slice(i + 1)) { if (a.taste && c.taste) continue; const w = Math.min(a.r, c.r) - Math.max(a.x, c.x), h = Math.min(a.b, c.b) - Math.max(a.y, c.y); if (w <= 2 || h <= 2) continue;
              const k = a.rund ? a : c.rund ? c : null, q = k === a ? c : a; if (k) { const X = (k.x + k.r) / 2, Y = (k.y + k.b) / 2; if (Math.hypot(Math.max(q.x - X, 0, X - q.r), Math.max(q.y - Y, 0, Y - q.b)) > (k.r - k.x) / 2 - 2) continue; }
              aus.push(`${a.n} auf ${c.n} ${Math.round(w)}x${Math.round(h)}`); } });
          return aus;
        }, [lage, finger, gross, meldung]);
        funde.push(...f.map(x => `${breite}x${hoehe}${gross ? ' gross' : ''}${meldung ? ' Meldung' : ''}: ${x}`));
      }
    }
    assert.deepEqual(funde, []);
  });
});

test('Touch: der Stick kommt zum Daumen, die andere Seite dreht den Blick, auch gespiegelt', async () => {
  await mit({ breite: 844, hoehe: 390, touch: true }, async seite => {
    await seite.evaluate(() => { mobile = true; savePrefs(); }); await stadt(seite);
    const tipp = (art, x, y, id) => seite.evaluate(([art, x, y, id]) => {
      const ziel = art === 'pointerdown' ? document.elementFromPoint(x, y) : id === owner ? $('stick') : canvas3;
      ziel.dispatchEvent(new PointerEvent(art, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true })); bild(1);
    }, [art, x, y, id]);
    // Kuenstliche Beruehrungen lassen sich nicht einfangen, deshalb nimmt der Test diese eine Sperre weg.
    await seite.evaluate(() => { Element.prototype.setPointerCapture = () => {}; Element.prototype.hasPointerCapture = () => false; });
    for (const spiegel of [false, true]) {
      await seite.evaluate(m => { mirror = m; visualSetup(); bild(1); }, spiegel); const X = x => spiegel ? 844 - x : x;
      assert.equal(await seite.evaluate(() => getComputedStyle($('viewStick')).display), 'none', 'Blickstick nur auf Wunsch');
      await tipp('pointerdown', X(270), 220, 7);
      const mitte = await seite.evaluate(() => { const b = $('stick').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, owner, stick.x || 0, stick.z || 0]; });
      assert.ok(Math.abs(mitte[0] - X(270)) < 1.5 && Math.abs(mitte[1] - 220) < 1.5, 'Stick unter dem Daumen ' + mitte); assert.deepEqual(mitte.slice(2), [7, 0, 0]);
      await tipp('pointermove', X(270), 150, 7); assert.ok(await seite.evaluate(() => stick.z > .9 && gait === 'fast'), 'voller Ausschlag sprintet');
      // Gleichzeitig mit dem zweiten Finger umsehen.
      const vor = await seite.evaluate(() => yaw); await tipp('pointerdown', X(560), 200, 8); await tipp('pointermove', X(560) + 60, 200, 8); await tipp('pointerup', X(560) + 60, 200, 8);
      assert.ok(await seite.evaluate(v => Math.abs(turn13(yaw - v)) > .3, vor), 'Blick gedreht');
      await tipp('pointerup', X(270), 150, 7); assert.deepEqual(await seite.evaluate(() => [owner, stick.x || 0, stick.z || 0, $('stick').style.transform]), [null, 0, 0, '']);
    }
    await seite.evaluate(() => { mirror = false; allowDrag = false; visualSetup(); }); assert.notEqual(await seite.evaluate(() => getComputedStyle($('viewStick')).display), 'none', 'ohne Ziehen bleibt der Blickstick');
  });
});

test('Karte: scharf, antippbar, zeigt fehlende Dosen; Kompass fuehrt zur naechsten', async () => {
  await mit({ breite: 1280, hoehe: 720, optionen: { deviceScaleFactor: 2 } }, async seite => {
    await stadt(seite); assert.match(await seite.textContent('#navName9'), /^Goldene Dose +\d+ m$/);
    await seite.click('#way9'); const blick = await seite.evaluate(() => { bild(1); const c = nextGold13(P.x, -P.s); return Math.abs(turn13(Math.atan2(c.x - P.x, -P.s - c.z) - yaw)); }); assert.ok(blick < .01, 'Tipp auf den Kompass richtet den Blick aus');
    await seite.keyboard.press('m');
    const r = await seite.evaluate(() => { const c = $('plan'), b = c.getBoundingClientRect(); return { dicht: c.width / b.width, kreuz: [districts[7][1], districts[7][2]], box: [b.x, b.y, b.width, b.height] }; });
    assert.ok(r.dicht >= 1.9, 'Bildpunkte je Punkt ' + r.dicht);
    const k = Math.min(r.box[2] / 720, r.box[3] / 680) * .89; await seite.mouse.click(r.box[0] + r.box[2] / 2 + r.kreuz[0] * k, r.box[1] + r.box[3] / 2 + r.kreuz[1] * k);
    assert.deepEqual(await seite.evaluate(() => [mode, Math.round(P.x), Math.round(-P.s)]), ['game', 256, -262]);
    const dose = await seite.evaluate(() => { bild(1); const vor = count13(); P.x = 222.4; P.s = 262; bag.paint = 1; bild(3); return [vor, count13(), bag.paint, $('flash').textContent, JSON.parse(localStorage.getItem(flowKey)).cans]; });
    assert.deepEqual(dose, [0, 1, 12, 'Goldene Dose  ·  1 von 12  ·  Elfmeterpunkt', 2048]);
  });
});

test('Anzeige: Balken und Kette in der Stadt, nichts davon im Nachtlauf, Nachtpost mit Hintergrund', async () => {
  await mit({}, async seite => {
    await stadt(seite); const breit = id => seite.evaluate(i => $(i).getBoundingClientRect().width, id), voll = await breit('life13');
    await seite.evaluate(() => { bag.hp = 50; bag.paint = 6; bild(1); link13(P, 'Rutschen', 15); link13(P, 'Hochzug', 40); bild(1); });
    assert.ok(Math.abs(await breit('life13') / voll - .5) < .03); assert.equal(await seite.textContent('#lifeNum13'), '50'); assert.equal(await seite.textContent('#paintNum13'), '6');
    assert.equal(await seite.isVisible('#flow13'), true); assert.deepEqual(await seite.evaluate(() => [$('flowNum13').textContent, $('flowName13').textContent]), ['×2', 'Hochzug']);
    await seite.evaluate(() => { change('home'); begin(); bild(2); }); assert.deepEqual([await seite.isVisible('#vitals13'), await seite.isVisible('#flow13'), await seite.isVisible('#way9')], [false, false, false]);
    assert.deepEqual(await seite.evaluate(() => [$('state').hidden, $('hud').className.includes('gold13'), $('use').classList.contains('ready13')]), [false, false, false], 'nichts aus der Stadt bleibt stehen'); assert.equal(await seite.isVisible('#state'), true);
    assert.match(await seite.evaluate(() => $('hint').innerHTML), /<kbd>WASD<\/kbd>/);
    await seite.evaluate(() => { change('home'); briefing10(); }); assert.equal(await seite.isVisible('#panorama'), true, 'Nachtpost aus dem Menue');
  });
});

test('Optionen: neue Schalter wirken und bleiben, Unsinn im Speicher aendert nichts', async () => {
  await mit({}, async (seite, { kontext }) => {
    await seite.click('#help'); await seite.selectOption('#effects13', '1'); await seite.locator('#big13').check();
    await seite.getByRole('button', { name: 'Steuerung' }).click(); await seite.locator('#follow13box').uncheck(); await seite.locator('#viewPad13').check();
    assert.deepEqual(await seite.evaluate(() => [effects, bigUi, followCam, viewPad, document.documentElement.classList.contains('gross13')]), ['1', true, false, true, true]);
    const zweite = await oeffne(browser, { kontext }); assert.deepEqual(await zweite.seite.evaluate(() => [effects, bigUi, followCam, viewPad]), ['1', true, false, true]);
    assert.deepEqual(await zweite.seite.evaluate(() => { localStorage.setItem(prefsKey, '{"effects":9,"followCam":"nein","bigUi":1}'); effects = 'auto'; getPrefs(); return [effects, followCam, bigUi]; }), ['auto', true, false]);
    assert.deepEqual(zweite.probleme, []); await zweite.schliesse();
  });
});

test('Sicherungsdatei traegt die goldenen Dosen, aeltere Dateien laden weiterhin', async () => {
  await mit({}, async seite => {
    await stadt(seite);
    const r = await seite.evaluate(() => {
      deeds.cans = 7; deeds.best = 250; deeds.spot = [8, 2.1, 60, 1]; const { save } = snapshot9(), hin = checkSave9(JSON.parse(JSON.stringify(save))); const alt = JSON.parse(JSON.stringify(save)); delete alt.deeds; const her = checkSave9(alt);
      const boese = [{ cans: -1, best: 0, spot: null }, { cans: 1, best: 0, spot: [1] }, 'x'].map(deeds => { try { checkSave9({ ...save, deeds }); return 'angenommen'; } catch { return 'abgelehnt'; } });
      return { hin: JSON.parse(hin.out.get(flowKey)), info: hin.info, her: her.out.get(flowKey), ziel: targets12.has(flowKey), boese };
    });
    assert.deepEqual(r.hin, { cans: 7, best: 250, spot: null }, 'die Position bleibt ausgenommen'); assert.match(r.info, /3 \/ 12 goldene Dosen/); assert.equal(r.her, null); assert.equal(r.ziel, true); assert.deepEqual(r.boese, ['abgelehnt', 'abgelehnt', 'abgelehnt']);
  });
});
