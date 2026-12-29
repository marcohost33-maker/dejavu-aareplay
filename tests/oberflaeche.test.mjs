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
// Wie viel der Figur zu sehen ist, wenn das Haus hinter ihr wegfaellt. Weg, Terrasse und Sportplatz ragen in die Haeuser hinein und duerfen sie nicht verdecken.
const DECKUNG = `(() => {
  const w = document.createElement('canvas'); w.width = 320; w.height = 180; const g = w.getContext('2d', { willReadFrequently: true }), erg = [], alle = new Set(town.map.homes); for (let x = -390; x < 390; x += 8) for (let z = -370; z < 370; z += 8) for (const h of town.near(x, z)) if (h.solid) alle.add(h);
  const nimm = () => { hide13(); renderer.render(scene, camera); g.drawImage(renderer.domElement, 0, 0, 320, 180); return g.getImageData(0, 0, 320, 180).data; };
  const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) n++; return n; };
  for (const h of alle) if ([125, 136, 144, 148, 149].includes(h.id)) for (const neigung of [.22, .45]) {
    P = { ...blank(), x: h.x, s: -(h.z + h.d / 2 + .5), wallT: 0 }; const s = townSurface(P.x, -P.s, h.Y + 2.5); if (!s || s.type === 'Dach') continue; P.y = s.y; P.ground = true; P.surface = s.type;
    yaw = Math.atan2(0, -1); pitch = neigung; P.face = 0; town.len = 4.28; town.cut = town.hide = null; draw(1 / 60); const weg = !!town.hide;
    const mit = nimm(); actor.root.visible = false; const ohne = nimm(); town.root.visible = false; const leer = nimm(); actor.root.visible = true; const nur = nimm(); town.root.visible = true;
    erg.push([h.id, neigung, weg, +(diff(mit, ohne) / Math.max(1, diff(nur, leer))).toFixed(2)]);
  }
  return erg;
})()`;
for (const art of ['gpu', 'cpu']) test('Faellt ein Haus aus dem Bild, verdeckt auch der Boden davor die Figur nicht: ' + art, async t => {
  await mit({ breite: 320, hoehe: 180 }, async seite => {
    if (await seite.evaluate(a => { graphics = a; effects = '0'; prefQuality = '1'; calm = true; chooseRenderer(); enterTown(10); return a === 'gpu' && !!renderer.isCPU; }, art)) return t.skip(BROWSER + ' bietet kein WebGL an');
    const r = await seite.evaluate(DECKUNG); t.diagnostic(JSON.stringify(r)); assert.ok(r.filter(v => v[2]).length >= 8, 'das Haus ist weg, ausser wo die Kamera durch die offene Tuer schaut'); assert.deepEqual(r.filter(v => v[3] < .85), [], 'Figur verdeckt');
  });
});

test('Die weichen Schatten der Haeuser liegen auf dem Boden, auch am Hang', async t => {
  await mit({ breite: 320, hoehe: 180 }, async seite => {
    const r = await seite.evaluate(() => {
      paint13 = () => {}; enterTown(3); const v = new THREE.Vector3(), m = new THREE.Vector3(); let n = 0, hoch = 0, tief = 9;
      town.root.updateMatrixWorld(true); town.root.traverse(o => { if (o.name !== 'Fleck') return; n++; const p = o.geometry.attributes.position, k = o.geometry.index;
        for (let i = 0; i < k.count; i += 3) { m.set(0, 0, 0); for (let j = 0; j < 3; j++) m.add(v.fromBufferAttribute(p, k.getX(i + j)).applyMatrix4(o.matrixWorld)); m.multiplyScalar(1 / 3); const h = town.map.homes.find(h => Math.hypot(h.x + 1.15 - o.position.x, h.z - .8 - o.position.z) < .1); if (Math.abs(m.x - h.x) < h.w / 2 && Math.abs(m.z - h.z) < h.d / 2) continue; const d = m.y - town.map.ground(m.x, m.z); hoch = Math.max(hoch, d); tief = Math.min(tief, d); } });
      return { n, haeuser: town.map.homes.length, hoch, tief };
    });
    t.diagnostic(JSON.stringify(r)); assert.equal(r.n, r.haeuser); assert.ok(r.hoch < .3, 'schwebt ' + r.hoch); assert.ok(r.tief > -.1, 'steckt ' + r.tief);
  });
});

test('Sprayen mit dem Ruecken zum Tor: die Kamera schwenkt ohne Sprung', async t => {
  await mit({ breite: 320, hoehe: 180 }, async seite => {
    const r = await seite.evaluate(() => {
      paint13 = () => {}; enterTown(10); const a = sitePos(0); P = { ...blank(), x: a.x + a.n * .9, s: -a.z, wallT: 0, face: a.angle }; P.y = townSurface(P.x, a.z, 200).y; P.ground = true; yaw = turn13(-a.angle + PI); pitch = .2; bild(90);
      const vorher = !!town.hide; openPaint(); document.querySelector('#sheet .major').click(); let alt = camera.position.clone(), sprung = 0, nah = 9, danach = 0, fertig = false;
      for (let i = 0; i < 1500 && danach < 200; i++) { bild(); sprung = Math.max(sprung, camera.position.distanceTo(alt)); alt = camera.position.clone(); nah = Math.min(nah, town.len); if (P.mode === 'ink') fertig = true; else if (fertig) danach++; // erst zweieinhalb Sekunden Blick auf das Bild, dann der Schwenk zurueck
      }
      return { vorher, fertig, danach, sprung, nah };
    });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.vorher && r.fertig && r.danach === 200, JSON.stringify(r)); assert.ok(r.sprung < 1, 'Sprung ' + r.sprung); assert.ok(r.nah > 2, 'Kamera kommt bis ' + r.nah);
  });
});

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

test('Erste Schritte: Haken auch nach dem Sprayen und Klettern, Taste leuchtet, Gamepad heisst Gamepad, im Nachtlauf Ruhe', async () => {
  await mit({}, async seite => {
    const tu = f => seite.evaluate(f), zeile = () => tu(() => $('hint').hidden ? '' : $('hint').textContent);
    await tu(() => { paint13 = () => {}; enterTown(8); learn13.mask = 3; P.show = 0; bild(100); }); assert.equal(await tu(() => $('hud').dataset.learn), 'sprung');
    assert.match(await tu(() => { mobile = true; visualSetup(); const a = getComputedStyle($('leap')).boxShadow; $('hud').dataset.learn = 'spray'; $('use').classList.add('ready13'); const b = getComputedStyle($('use')).boxShadow; $('hud').dataset.learn = 'sprung'; return a + b; }), /255, 225, 77.*255, 225, 77.*255, 225, 77/, 'Sprungtaste und Spraytaste leuchten'); await tu(() => { mobile = false; visualSetup(); });
    // Klettern und Sprayen haben eigene Zeilen. Der Haken wartet, bis sie weg sind.
    await tu(() => { learn13.mask = 31; P.mode = 'climb'; learnTick13(.02); for (let i = 0; i < 200; i++) learnTick13(.02); }); assert.equal(await tu(() => [learnLine13(), P.mode = '', learnLine13()].filter(Boolean).join()), '✓  Klettern');
    // Ein Regenrohr hinauf ist auch Klettern, hinunter nicht.
    assert.deepEqual(await tu(() => [-2, 5].map(v => { learn13.mask = 31; P.mode = 'pipe'; P.pipe = { v }; learnTick13(.02); const m = learn13.mask; P.mode = ''; P.pipe = null; return m; })), [31, await tu(() => { learn13.mask = 31; P.mode = 'climb'; learnTick13(.02); P.mode = ''; return learn13.mask; })]);
    // Mit dem Gamepad.
    await tu(() => { learn13.mask = 0; learn13.ok = 0; learn13.x = P.x; learn13.s = P.s; window.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }; navigator.getGamepads = () => [window.pad]; document.hasFocus = () => true; padInput(.02); padInput(.02); window.pad.axes[2] = .9; padInput(.02); window.pad.axes[2] = 0; padInput(.02); bild(2); });
    assert.equal(await zeile(), 'Linker Stick: laufen'); assert.equal(await tu(() => { learn13.mask = 3 | 4; P.time = 20; bild(2); return $('hint').innerHTML; }), '<kbd>A</kbd>: halten für mehr Höhe');
    await seite.keyboard.press('ArrowUp'); await tu(() => bild(2)); assert.match(await zeile(), /^Leertaste/, 'zurueck an der Tastatur');
    // Der Stick pulsiert nur in der Stadt.
    await tu(() => { learn13.mask = 0; bild(2); }); assert.equal(await tu(() => $('hud').dataset.learn), 'lauf'); await tu(() => { change('home'); begin(); }); assert.equal(await tu(() => $('hud').dataset.learn), '');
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
    await seite.evaluate(() => { help(); $('probeGo13').click(); });
    assert.deepEqual(await seite.evaluate(() => { $('check15').children[0].click(); return [probe13.busy, $('probeNow13').textContent, $('probeText13').hidden]; }), [false, 'Hier gibt es noch nichts zu messen.', true], 'ohne Stadt gibt es nichts zu messen');
    await seite.evaluate(() => { back(); back(); prefQuality = effects = 'auto'; fresh12(); enterTown(3); bild(3); dyn = .75; rung13 = 1; fitBuffer(); pause(); help(true); });
    const nachher = () => seite.evaluate(() => [rung13, dyn, gpu?.domElement?.width ?? renderer.domElement.width, renderer.info.autoReset]);
    let vorher = await nachher(); await seite.click('#probeGo13'); await seite.waitForFunction(() => mode === 'probe' && !probe13.busy && /Empfehlung/.test($('probeText13')?.textContent ?? ''), null, { timeout: 60000 });
    const text = await seite.textContent('#probeText13'); t.diagnostic(text.replace(/\n/g, ' | '));
    assert.match(text, /Gerätetest/); assert.match(text, /ms je Bild, höchstens/); assert.match(text, /Engpass: (Bildpunkte|Stadt und Aufrufe|beides etwa gleich) · \d+,\d statt \d+,\d ms mit halber Auflösung/); assert.match(text, /Stadt: \d+,\d s Aufbau, längster Schritt [1-9]\d* ms · \d+ Texturen/); assert.doesNotMatch(text, /undefined|NaN|Infinity/);
    assert.deepEqual(await nachher(), vorher, 'Stufe und Groesse wie zuvor');
    // Mit Grafikkarte zaehlen alle Durchgaenge: Schatten zeichnen die Stadt und die Figur noch einmal, das Leuchten ein paar Flaechen.
    const karte = await seite.evaluate(() => { if (!document.createElement('canvas').getContext('webgl2')) return false; graphics = 'gpu'; prefQuality = '1'; chooseRenderer(); dyn = .75; fitBuffer(); mode = 'game'; bild(2); pause(); help(true); check15.pic = null; $('probeGo13').click(); return true; });
    if (!karte) { assert.notEqual(process.env.DVA_WEBGL, 'pflicht', BROWSER + ' bietet kein WebGL 2 an'); return t.skip(BROWSER + ' bietet kein WebGL 2 an'); }
    await seite.waitForFunction(() => mode === 'probe' && !probe13.busy && check15.pic, null, { timeout: 60000 }); vorher = await nachher();
    const [ohne, schatten, leuchten] = await seite.evaluate(() => check15.pic.load); t.diagnostic(JSON.stringify([ohne, schatten, leuchten])); assert(await seite.evaluate(() => check15.pic.textures > 5 && renderer.info.autoReset)); assert(ohne[0] > 20000 && schatten[0] > ohne[0] * 1.1 && leuchten[0] > schatten[0] && leuchten[1] > schatten[1], 'gezaehlt: ' + [ohne, schatten, leuchten]);
    // Messen, abbrechen, gleich nochmals: der erste Lauf darf nichts verstellen.
    const laeufe = await seite.evaluate(async () => { const echt = measure13, alle = []; measure13 = tell => { const l = echt(tell); alle.push(l); return l; }; $('sheet').querySelectorAll('.choices button')[1].click(); await new Promise(f => setTimeout(f, 60)); back(); help(true); $('probeGo13').click(); measure13 = echt; return (await Promise.all(alle)).map(Boolean); });
    assert.deepEqual(laeufe, [false, true], 'nur der zweite Lauf liefert ein Ergebnis');
    await seite.waitForFunction(() => mode === 'probe' && !probe13.busy && /Empfehlung/.test($('probeText13')?.textContent ?? ''), null, { timeout: 60000 }); await seite.waitForTimeout(500);
    assert.deepEqual(await nachher(), vorher, 'auch nach zwei Laeufen kurz nacheinander');
    // Waehrend der Messung den Reiter wechseln und zurueck: Der abgeloeste Lauf sagt nichts mehr und laesst die Zaehler, wie sie waren.
    const wechsel = await seite.evaluate(async () => { const t = $('check15').children, gesagt = []; new MutationObserver(() => gesagt.push($('probeNow13').textContent)).observe($('probeNow13'), { childList: true, characterData: true, subtree: true }); $('sheet').querySelectorAll('.choices button')[1].click(); while (!probe13.busy) await new Promise(f => setTimeout(f, 5)); t[1].click(); t[0].click(); await new Promise(f => setTimeout(f, 100)); while (!check15.pic) await new Promise(f => setTimeout(f, 20)); return [gesagt.includes('Messung abgebrochen.'), renderer.info.autoReset]; });
    assert.deepEqual(wechsel, [false, true]); assert.deepEqual(await nachher(), vorher, 'nach dem Reiterwechsel');
    assert.equal(await seite.evaluate(() => probe13.busy), false); await seite.keyboard.press('Escape'); await seite.waitForFunction(() => mode === 'help');
    // Sehr langsame Bilder zaehlen mit ihrer echten Dauer, nicht mit der begrenzten des Spiels.
    assert.deepEqual(await seite.evaluate(() => { back(); back(); bild(1); const t = run15.time, n = run15.ms[125]; bild(8, 250); return [Math.round(10 * (run15.time - t)), run15.ms[125] - n]; }), [20, 8]);
  });
});

test('Geraetetest: Finger, Controller und Ton pruefen, auch ohne Stadt, das Ergebnis sammelt sich', async t => {
  await mit({ breite: 568, hoehe: 320, touch: true }, async seite => {
    await seite.evaluate(() => { help(); $('probeGo13').click(); });
    assert.equal(await seite.evaluate(() => document.activeElement.textContent), 'Berühren', 'beginnt, wo es etwas zu pruefen gibt');
    // Ein langsames Geraet mit zehn Bildern je Sekunde: Die Anzeige darf trotzdem nicht nachhinken.
    await seite.evaluate(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 100); });
    // Drei Finger, ziehen, loslassen. In Chromium als echte Beruehrung, die anderen bieten dafuer keinen Weg.
    const feld = await seite.locator('#pad15').boundingBox(), punkte = k => [0, 1, 2].map(i => ({ x: feld.x + feld.width * (.2 + .25 * i) + 4 * k, y: feld.y + feld.height * .4 + k, id: i }));
    if (BROWSER === 'chromium') {
      const cdp = await seite.context().newCDPSession(seite), finger = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
      await finger('touchStart', punkte(0)); for (let k = 1; k < 12; k++) await finger('touchMove', punkte(k)); await finger('touchEnd', []);
    } else await seite.evaluate(folge => { for (const [art, liste] of folge) for (const p of liste) $('pad15').dispatchEvent(new PointerEvent(art, { pointerId: 20 + p.id, pointerType: 'touch', clientX: p.x, clientY: p.y, bubbles: true, cancelable: true })); }, [['pointerdown', punkte(0)], ...Array.from({ length: 11 }, (_, k) => ['pointermove', punkte(k + 1)]), ['pointerup', punkte(11)]]);
    await seite.waitForFunction(() => /Finger: 3 gleichzeitig/.test($('probeText13').textContent)); assert.match(await seite.textContent('#probeNow13'), /3 gleichzeitig\. Das genügt/);
    assert.equal(await seite.evaluate(() => fingers.size), 0, 'das Spiel dahinter merkt nichts'); assert.equal(await seite.evaluate(() => $('sheet').scrollTop), 0, 'das Fenster rollt mit');
    // Bleibt beim Wechseln ein Finger liegen, zaehlt er danach nicht weiter.
    assert.equal(await seite.evaluate(() => { const e = id => $('pad15').dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, pointerType: 'pen', pressure: .5, bubbles: true, cancelable: true })); e(50); $('check15').children[0].click(); $('check15').children[1].click(); e(51); const n = check15.touch.pen.most; delete check15.touch.pen; return n; }), 1, 'liegen gebliebener Finger');
    // Controller: Tasten werden gezaehlt, B schliesst nichts, Start geht zurueck.
    await seite.evaluate(() => { const g = window.pad = { id: 'Pruefpad', mapping: 'standard', connected: true, axes: [.03, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [g]; document.hasFocus = () => true; $('check15').children[2].click(); bild(3); });
    await seite.waitForFunction(() => check15.pad?.rest > .02); assert.equal(await seite.evaluate(() => { pad.buttons[1].pressed = pad.buttons[0].pressed = true; pad.axes = [1, 0, 0, 0]; bild(5); return mode; }), 'probe', 'B schliesst den Test'); await seite.waitForFunction(() => check15.pad.down.size === 2); const seit = await seite.evaluate(async () => { const a = performance.now(); while (!/^2 von/.test($('live15').textContent)) await new Promise(f => setTimeout(f, 10)); return performance.now() - a; }); assert(seit < 1000, 'Anzeige hinkt nach: ' + seit);
    await seite.evaluate(() => { pad.buttons[1].pressed = pad.buttons[0].pressed = false; pad.axes = [0, 0, 0, 0]; bild(5); }); await seite.waitForFunction(() => /2 von 17 Tasten/.test($('probeText13').textContent));
    assert.match(await seite.textContent('#probeText13'), /Controller: Pruefpad · Belegung erkannt · 2 von 17 Tasten gedrückt · Stick bis 1,00, in Ruhe 0,03/);
    // Ton: erst spielen, dann abhaken.
    await seite.locator('#check15 button').nth(3).click(); assert.equal(await seite.locator('#ear15 input:disabled').count(), 6); for (const i of [0, 2, 4]) await seite.locator('#ear15 button').nth(i).click(); assert.equal(await seite.locator('#ear15 input:disabled').count(), 3); await seite.locator('#ear15 input').nth(2).check();
    const text = await seite.textContent('#probeText13'); t.diagnostic(text.replace(/\n/g, ' | ')); assert.match(text, /gehört: Mitte 800 Hz · nicht gehört: Tief 120 Hz, Schritte/); assert.match(text, /Finger: 3/); assert.doesNotMatch(text, /undefined|NaN|Infinity/);
    assert.equal(await seite.locator('#check15 .done15').count(), 3); assert.equal(await seite.evaluate(() => { const s = $('sheet'); return s.scrollWidth > s.clientWidth + 1; }), false, 'ragt seitlich hinaus');
    const knopf = await seite.locator('#sheet .choices .major').boundingBox(); assert(knopf.y + knopf.height <= 320, 'Kopieren liegt ausserhalb');
    await seite.evaluate(() => { pad.buttons[9].pressed = true; bild(2); }); await seite.waitForFunction(() => mode === 'help'); await seite.evaluate(() => { pad.connected = false; }); await seite.keyboard.press('Escape'); assert.equal(await seite.evaluate(() => mode), 'home', 'fuehrt nicht zurueck ins Menue');
  });
});

test('Beim Spielen wird kein Bild mehr nachgeladen', async t => {
  const vorher = () => { window.hoch = 0; for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) for (const n of ['texImage2D', 'texSubImage2D']) { const o = K?.prototype[n]; if (o) K.prototype[n] = function (...a) { if (a.at(-1)?.width) window.hoch++; return o.apply(this, a); }; } };
  await mit({ breite: 320, hoehe: 180, vorher }, async seite => {
    if (await seite.evaluate(() => { graphics = 'gpu'; chooseRenderer(); return !!renderer.isCPU; })) return t.skip(BROWSER + ' bietet kein WebGL an');
    await seite.waitForFunction(() => pieces.every(p => p.tex?.image?.complete)); await seite.evaluate(() => warm13());
    const r = await seite.evaluate(() => { effects = '1'; prefQuality = '1'; fresh12(); const v = hoch; enterTown(3); bild(2); const start = hoch; for (const o of [0, 6]) { enterTown(o); for (let i = 0; i < 4; i++) { yaw += 1.57; bild(1); } } let netze = 0; town.root.traverse(o => { if (o.isMesh) netze++; }); return { aufbau: start - v, spiel: hoch - start, netze }; });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.aufbau > 8, 'beim Aufbau ' + r.aufbau); assert.ok(r.netze < 2300, 'zu viele einzelne Netze: ' + r.netze); assert.equal(r.spiel, 0);
  });
  // Die Stadt stand im Menue schon, als jemand die Darstellung wechselte: dann holt das Betreten die Bilder nach.
  await mit({ breite: 320, hoehe: 180, vorher }, async seite => {
    await seite.evaluate(() => { graphics = 'cpu'; chooseRenderer(); }); await seite.waitForFunction(() => pieces.every(p => p.tex?.image?.complete));
    const r = await seite.evaluate(() => { slice14(Infinity); graphics = 'gpu'; effects = '1'; prefQuality = '1'; chooseRenderer(); fresh12(); warm13(); enterTown(3); bild(2); const start = hoch; for (const o of [0, 6]) { enterTown(o); for (let i = 0; i < 4; i++) { yaw += 1.57; bild(1); } } return { cpu: !!renderer.isCPU, spiel: hoch - start }; });
    assert.deepEqual(r, { cpu: false, spiel: 0 });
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

const schirme = [[320, 568, 1], [360, 640, 1], [390, 844, 1], [568, 320, 1], [667, 375, 1], [844, 390, 1], [911, 420, 1], [768, 1024, 1], [800, 400, 0], [1366, 768, 0], [1920, 1080, 0], [280, 653, 1], [568, 320, 1, 1], [360, 640, 1, 1]];
for (const lage of ['frei', 'tour', 'nacht']) test(`Anzeige ueberlappt sich in keiner Groesse: ${lage}`, async () => {
  await mit({ breite: 320, hoehe: 568, touch: true }, async seite => {
    await seite.evaluate(() => { paint13 = () => {}; }); const funde = [];
    for (const [breite, hoehe, finger, links] of schirme) {
      await seite.setViewportSize({ width: breite, height: hoehe });
      for (const gross of [false, true]) for (const meldung of [false, true]) {
        const f = await seite.evaluate(([lage, finger, gross, meldung, links]) => {
          mobile = !!finger; mirror = !!links; bigUi = gross; showRate13 = true; leave10(); endRace(); tour.active = false; change('home'); if (lage === 'nacht') start10(); else { enterTown(10); if (lage === 'tour') goal9(1); }
          bild(3); bag.boost = 9; townSaved = false; for (const n of ['Weiche Landung', 'Weitsprung', 'Dachsprung']) link13(P, n, 400); P.flow.hp = bag.hp;
          if (meldung) say('Goldene Dose  ·  10 von 12  ·  Holzstoss auf der Insel', 9); else P.show = 0; bild(1); if (!meldung) { hint13(lage === 'frei' ? steps13.map(s => s[2]()).sort((a, b) => b.length - a.length)[0] : mobile ? 'Zur Wand + Sprung  ·  Spray' : 'Zur Wand + Sprung  ·  E zum Sprayen'); $('hint').hidden = false; }
          const teile = ['district', 'vitals13', 'state', 'way9', 'job10', 'stats', 'flow13', 'hint', 'flash'].map(i => $(i)).concat(...document.querySelectorAll('#touch button, #touch .disc')).filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
          const v = teile.map(e => { const b = e.getBoundingClientRect(); return { n: e.id, x: b.x, y: b.y, r: b.right, b: b.bottom, taste: !!e.closest('#touch'), rund: !!e.closest('#touch') && getComputedStyle(e).borderRadius.startsWith('50%') }; }), aus = [];
          v.forEach((a, i) => { if (a.x < -1 || a.y < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1) aus.push(a.n + ' ausserhalb');
            for (const c of v.slice(i + 1)) { if (a.taste && c.taste) continue; const w = Math.min(a.r, c.r) - Math.max(a.x, c.x), h = Math.min(a.b, c.b) - Math.max(a.y, c.y); if (w <= 2 || h <= 2) continue;
              const k = a.rund ? a : c.rund ? c : null, q = k === a ? c : a; if (k) { const X = (k.x + k.r) / 2, Y = (k.y + k.b) / 2; if (Math.hypot(Math.max(q.x - X, 0, X - q.r), Math.max(q.y - Y, 0, Y - q.b)) > (k.r - k.x) / 2 - 2) continue; }
              aus.push(`${a.n} auf ${c.n} ${Math.round(w)}x${Math.round(h)}`); } });
          return aus;
        }, [lage, finger, gross, meldung, links]);
        funde.push(...f.map(x => `${breite}x${hoehe}${links ? ' gespiegelt' : ''}${gross ? ' gross' : ''}${meldung ? ' Meldung' : ''}: ${x}`));
      }
    }
    assert.deepEqual(funde, []);
  });
});

test('Touch: der Stick kommt zum Daumen, die andere Seite dreht den Blick, auch gespiegelt', async () => {
  await mit({ breite: 844, hoehe: 390, touch: true }, async seite => {
    await seite.evaluate(() => { mobile = true; viewPad = false; savePrefs(); }); await stadt(seite);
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

test('Zwei Sticks: von Anfang an da, gleich gross und gleich hoch, nichts ueberdeckt sich, beide gleichzeitig', async t => {
  await mit({ breite: 390, hoehe: 844, touch: true }, async seite => {
    await seite.evaluate(() => { mobile = true; savePrefs(); }); await stadt(seite); assert.equal(await seite.evaluate(() => viewPad), true, 'Standard');
    for (const spiegel of [false, true]) for (const [width, height] of [[280, 653], [320, 568], [360, 640], [390, 844], [568, 320], [844, 390], [1024, 768]]) {
      await seite.setViewportSize({ width, height });
      const r = await seite.evaluate(m => {
        mirror = m; visualSetup(); bild(1);
        const l = ['stick', 'viewStick', 'leap', 'use', 'pen', 'dash', 'quiet', 'down'].map(e => { const b = $(e).getBoundingClientRect(); return { e, b, x: b.x + b.width / 2, y: b.y + b.height / 2, r: Math.min(b.width, b.height) / 2 }; }), eng = [];
        l.forEach((a, i) => { if (a.b.x < 0 || a.b.y < 0 || a.b.right > innerWidth || a.b.bottom > innerHeight) eng.push(a.e + ' ausserhalb'); for (const c of l.slice(0, i)) if (Math.hypot(a.x - c.x, a.y - c.y) < a.r + c.r && !(a.e === 'down' && c.e === 'quiet')) eng.push(a.e + ' auf ' + c.e); });
        return { eng, dy: Math.abs(l[0].y - l[1].y), dr: Math.abs(l[0].r - l[1].r), klein: Math.min(...l.map(a => a.r * 2)), seite: Math.sign(l[1].x - l[0].x) };
      }, spiegel), wo = width + 'x' + height + (spiegel ? ' gespiegelt' : '');
      assert.deepEqual(r.eng, [], wo); assert.ok(r.dy < 1 && r.dr < 1, wo + ' ungleich ' + JSON.stringify(r)); assert.ok(r.klein >= 43.5, wo + ' kleinste Taste ' + r.klein); assert.equal(r.seite, spiegel ? -1 : 1, wo);
    }
    await seite.setViewportSize({ width: 844, height: 390 });
    const r = await seite.evaluate(() => {
      Element.prototype.setPointerCapture = () => {}; Element.prototype.hasPointerCapture = () => false; mirror = false; visualSetup(); bild(1); const aus = {}, mitte = e => { const b = $(e).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      const tipp = (e, art, id, x, y) => e.dispatchEvent(new PointerEvent(art, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true }));
      const [a, b] = mitte('stick'), [c, d] = mitte('viewStick'), y0 = yaw, x0 = P.x, s0 = P.s;
      tipp($('stick'), 'pointerdown', 3, a, b); tipp($('stick'), 'pointermove', 3, a, b - 60); tipp($('viewStick'), 'pointerdown', 4, c, d); tipp($('viewStick'), 'pointermove', 4, c + 40, d);
      bild(30); aus.lauf = Math.hypot(P.x - x0, P.s - s0); aus.blick = Math.abs(turn13(yaw - y0));
      tipp($('viewStick'), 'pointerup', 4, c + 40, d); tipp($('stick'), 'pointerup', 3, a, b - 60); bild(40); const y1 = yaw; bild(5); aus.ruhe = Math.abs(turn13(yaw - y1));
      // Der Daumen rutscht von der Sprungtaste: erst nach sechzehn Punkten dreht er den Blick, ein zweiter gedrueckter Knopf stoert nicht.
      const [e, f] = mitte('leap'), [g, h] = mitte('dash'), y2 = yaw;
      tipp($('leap'), 'pointerdown', 5, e, f); tipp($('leap'), 'pointermove', 5, e + 10, f); aus.tippen = Math.abs(turn13(yaw - y2)); tipp($('dash'), 'pointerdown', 6, g, h);
      tipp($('leap'), 'pointermove', 5, e + 20, f); tipp($('leap'), 'pointermove', 5, e + 70, f); aus.rutschen = Math.abs(turn13(yaw - y2)); tipp($('leap'), 'pointerup', 5, e + 70, f); tipp($('dash'), 'pointerup', 6, g, h); aus.frei = drag === null;
      // Ein Stift, der nach dem Tippen nur darueber schwebt, dreht nichts und nimmt dem Finger das Bild nicht weg.
      tipp($('leap'), 'pointerdown', 9, e, f); tipp($('leap'), 'pointerup', 9, e, f); const y3 = yaw; tipp($('leap'), 'pointermove', 9, e + 30, f); tipp($('leap'), 'pointermove', 9, e + 60, f); aus.schweben = [drag, Math.abs(turn13(yaw - y3))];
      // Wer den Blickstick in einer aelteren Fassung nie eingeschaltet hatte, bekommt ihn jetzt. Wer ihn hier abschaltet, behaelt das.
      const lies = v => { localStorage.setItem(prefsKey, JSON.stringify(v)); viewPad = true; getPrefs(); return viewPad; }; aus.alt = [lies({ viewPad: false }), lies({ twoSticks16: false }), lies({ twoSticks16: true })]; return aus;
    });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.lauf > 1, 'gelaufen ' + r.lauf); assert.ok(r.blick > .2, 'gedreht ' + r.blick); assert.ok(r.ruhe < .01); assert.equal(r.tippen, 0); assert.ok(r.rutschen > .2, 'gerutscht ' + r.rutschen); assert.equal(r.frei, true); assert.deepEqual(r.schweben, [null, 0], 'schwebender Stift'); assert.deepEqual(r.alt, [true, false, true]);
  });
});

test('Aare und Drahtseil zeichnen in jeder Grafik ohne Fehler, die Verfolgung passt auf das kleinste Telefon', async t => {
  await mit({ breite: 320, hoehe: 568, touch: true }, async seite => {
    await seite.evaluate(() => { mobile = true; savePrefs(); }); await stadt(seite, 1);
    for (const art of ['cpu', 'gpu']) {
      const r = await seite.evaluate(art => { try {
        graphics = art; prefQuality = '1'; chooseRenderer(); const aus = { art: renderer.isCPU ? 'cpu' : 'gpu' }, f = town.map.flow(-250);
        P = { ...blank(), x: f + 20, s: 250, y: 3, vy: -9, ground: false, wallT: 0, safe: [f - 60, 3, 250] }; bild(40); aus.wasser = P.mode; aus.ringe = water16.rings.filter(q => q.r.visible).length; for (let i = 0; i < 40; i++) exploreStep({ x: 1, sprint: true }); bild(10);
        const w = cables16[0], X = w.a[0] - w.dx * .5, Z = w.a[2] - w.dz * .5, g = townSurface(X, Z, w.a[1] + 1); P = { ...blank(), x: X, s: -Z, y: g.y, wallT: 0, ground: true, safe: [X, g.y, -Z], surface: g.type, face: Math.atan2(w.dx, w.dz) }; exploreStep({ jump: true }); bild(40); aus.seil = P.mode; aus.rolle = wireArt16.trolley.position.distanceTo(new THREE.Vector3(P.x, P.y + glide16.drop + glide16.grip, -P.s)); return aus; } catch (e) { return { fehler: e.message }; }
      }, art);
      t.diagnostic(JSON.stringify(r)); assert.equal(r.fehler, undefined); assert.equal(r.wasser, 'swim'); assert.ok(r.ringe > 0); assert.equal(r.seil, 'wire'); assert.ok(r.rolle < .1, 'Rolle ' + r.rolle);
    }
    const r = await seite.evaluate(() => {
      start10('post'); bild(2); P = { ...blank(), x: -122, s: -73, wallT: 0, ground: true, safe: P.safe, y: town.map.ground(-122, 73) }; const g = night.guards[0]; g.x = -128; g.angle = Math.PI / 2; g.wait = 9;
      for (let k = 0; k < 400 && !night.hunt; k++) { exploreStep({}); tick10(); } draw(0); const passt = e => $(e).scrollWidth <= $(e).clientWidth + 1, b = $('job10').getBoundingClientRect(), z = $('notice10').getBoundingClientRect();
      const aus = { text: $('notice10').textContent, hinweis: $('hint').textContent, art: $('job10').dataset.kind, passt: passt('notice10') && z.right <= b.right, gesehen: night.spotted }; for (let k = 0; k < 900 && !night.caught; k++) { exploreStep({}); tick10(); } draw(0); return { ...aus, gefasst: night.caught, jagd: night.hunt };
    });
    assert.match(r.text, /jagt dich/); assert.match(r.hinweis, /Weg hier!/); assert.deepEqual([r.art, r.passt, r.gesehen, r.gefasst, r.jagd], ['call', true, 1, 1, null]);
  });
});

test('Hauptmenue: der Balken ist erst voll, wenn wirklich alles gefunden ist', async () => {
  await mit({ breite: 844, hoehe: 390 }, async seite => {
    const r = await seite.evaluate(() => { enterTown(3); bild(1); const lies = () => { change('home'); const b = $('meter13').getBoundingClientRect(), p = $('meter13').parentElement.getBoundingClientRect(), v = b.width / p.width; enterTown(3); return v; };
      deeds.cans = 4095; for (let i = 0; i < 4; i++) marks.push({ ...sitePos(i), pic: 0 }); found16.slice(0, 6).forEach(v => visits.add(v)); const fast = lies(); found16.forEach(v => visits.add(v)); return { fast, voll: lies(), n: found16.length }; });
    assert.equal(r.n, 11); assert.ok(r.fast < .96 && r.voll > r.fast + .05 && r.voll < 1.01, JSON.stringify(r));
  });
});

test('Kamera: beim Eintauchen bleibt sie ueber Wasser, am Seil gehoert der Blick dem Spieler, ruhig heisst ruhig', async t => {
  await mit({ breite: 420, hoehe: 260 }, async seite => {
    const r = await seite.evaluate(() => {
      prefQuality = '1'; enterTown(3); bild(2); renderer.render = () => {}; const aus = { nah: 9, weg: 0, tief: 9 }, Z = -250, f = town.map.flow(Z);
      for (const [y, vy, vx] of [[1, 8.4, 7], [4.2, 2, 5], [9, 0, 8]]) { P = { ...blank(), x: f - 6, s: -Z, y, vy, vx, wallT: 0, safe: [f - 60, 3, -Z] }; yaw = 1.2; pitch = .223; town.len = 4.38; for (let k = 0; k < 110; k++) { bild(1); aus.nah = Math.min(aus.nah, camera.position.distanceTo(new THREE.Vector3(P.x, P.y + 1.2, -P.s))); aus.tief = Math.min(aus.tief, camera.position.y - river16.top); aus.weg += !actor.root.visible; } if (P.mode !== 'swim') throw Error('nicht im Wasser'); }
      const w = cables16[0], soll = Math.atan2(w.dx, -w.dz), fahrt = (y, stick) => { const X = w.a[0] - w.dx * .5, Q = w.a[2] - w.dz * .5, g = townSurface(X, Q, w.a[1] + 1); P = { ...blank(), x: X, s: -Q, y: g.y, wallT: 0, ground: true, safe: [X, g.y, -Q], surface: g.type, face: Math.atan2(w.dx, w.dz) }; yaw = y; pressed.add('jump'); for (let k = 0; k < 90 && P.mode !== 'wire'; k++) bild(1); let alt = yaw, dreh = 0, schnell = 0; if (stick) { viewOwner = 77; viewStick.x = 1; } for (let k = 0; k < 60; k++) { bild(1); const d = turn13(yaw - alt); dreh += d; schnell = Math.max(schnell, Math.abs(d) * 60); alt = yaw; } viewOwner = null; viewStick.x = 0; const y1 = yaw; bild(20); return { dreh, schnell, nach: Math.abs(turn13(yaw - y1)), rest: Math.abs(turn13(yaw - soll)) }; };
      aus.stick = fahrt(soll, true); aus.von = fahrt(soll - 2.2, false); calm = true; aus.ruhig = fahrt(soll - 2.2, false); calm = false; return aus;
    });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.nah > 2.5, 'Kamera im Kopf: ' + r.nah); assert.ok(r.tief > .1, 'unter Wasser: ' + r.tief); assert.equal(r.weg, 0, 'Figur ausgeblendet');
    assert.ok(Math.abs(r.stick.dreh) > 2.4, 'Kamera arbeitet gegen den Stick: ' + r.stick.dreh); assert.ok(r.stick.nach < .01, 'dreht nach dem Loslassen zurueck'); assert.ok(r.von.rest < .3 && r.von.schnell < 4.6, 'folgt dem Seil nicht: ' + JSON.stringify(r.von)); assert.ok(r.ruhig.schnell < 1.3, 'ruhige Kamera: ' + r.ruhig.schnell);
  });
});

test('Schatten: Radar, Pfeil und Zeile zeigen ihn, der Auftrag erklaert ihn, wer rennt verliert ihn', async t => {
  await mit({ breite: 844, hoehe: 390, touch: true }, async seite => {
    const r = await seite.evaluate(() => {
      start10('farben'); briefing10(); const brief = $('sheet').textContent; change('game');
      const hin = (x, z, v = 0) => { const g = townSurface(x, z, town.map.ground(x, z) + 1); P = { ...blank(), x, s: -z, y: g.y, wallT: 0, ground: true, safe: [x, g.y, -z], surface: g.type }; for (const q of night.guards) Object.assign(q, { x: -60, z: -60, level: 0, seen: false }); for (let k = 0; k < 4; k++) dusk17(P); P.vx = v; hud10(); radar10(); return [$('notice10').textContent, $('job10').dataset.dark, getComputedStyle($('scope10')).borderTopColor]; };
      const farbe = (x, z) => { const c = $('scope10'), k = c.width / 256, d = c.getContext('2d').getImageData(Math.round(x * k), Math.round(z * k), 1, 1).data; return d[0] + d[1] + d[2]; };
      const dunkel = hin(-120.5, 95), innen = farbe(150, 128), hell = hin(-131, 96), aussen = farbe(128, 150), rennt = hin(-120.5, 95, 8.9);
      // Auf dem Weg ueber die Traufe steht nicht, was hinauffuehrt. Um eine Laterne ist das Radar hell, auch im Schatten.
      P.mode = 'pull'; P.over17 = {}; const traufe = guidance11(); P.mode = ''; P.over17 = null; hin(-120.5, 95); const lampen = town.lampPosts; yaw = 0; town.lampPosts = [[-120.5 + 22 / 4, 95]]; radar10(); const lampe = farbe(150, 128); town.lampPosts = lampen; return { traufe, lampe, brief, dunkel, hell, rennt, innen, aussen };
    });
    t.diagnostic(JSON.stringify({ ...r, brief: r.brief.length })); assert.match(r.brief, /Schatten der H\u00e4user/);
    assert.match(r.dunkel[0], /^Im Schatten/); assert.equal(r.dunkel[1], '1'); assert.doesNotMatch(r.hell[0], /Schatten/); assert.equal(r.hell[1], ''); assert.notEqual(r.dunkel[2], r.hell[2]); assert.doesNotMatch(r.rennt[0], /Schatten/);
    assert.equal(r.traufe, 'Über die Traufe ans Rohr'); assert.ok(r.lampe > 140, 'Radar dunkel an der Laterne ' + r.lampe); assert.ok(r.innen < 80 && r.aussen > 140, 'Radar zeigt den Schatten nicht dunkler: ' + r.innen + ' / ' + r.aussen);
  });
});

test('Rohr, Stange, Markise: Hinweis am Ort, Zeichen auf der Karte, Hilfe unter Optionen', async t => {
  await mit({ breite: 390, hoehe: 844, touch: true }, async seite => {
    const r = await seite.evaluate(() => {
      enterTown(1); learn13.mask = -1; learn13.ok = 9; bild(2); const aus = {}, q = pipes17.find(q => q.h.id === 143), setz = (x, z, y, mehr = {}) => { P = { ...blank(), x, s: -z, y, wallT: 0, ground: true, safe: [x, y, -z], surface: 'Weg', time: 60, ticks: 7200, ...mehr }; bild(4); const h = $('hint').getBoundingClientRect(); return [$('hint').textContent, h.left >= 0 && h.right <= innerWidth && h.width > 0]; };
      const [x, z] = placeWall(q.w, q.w.u, 1.2); yaw = -q.w.ang; aus.rohr = setz(x, z, townSurface(x, z, q.h.Y + 1.3).y);
      const [a, c] = placeWall(q.w, q.w.u, -.5); aus.kopf = setz(a, c, roofY(q.h, a), { surface: 'Dach' });
      const b = bars17[3]; yaw = PI / 2; aus.stange = setz(b.x0 - 3, (b.z0 + b.z1) / 2, town.map.ground(b.x0 - 3, (b.z0 + b.z1) / 2));
      aus.hilfe = (() => { help(); const s = $('sheet').textContent; change('game'); return /Regenrohr/.test(s) && /Schwungstangen/.test(s) && /Markisen/.test(s); })();
      P.x = -300; townMap(); const g = $('plan').getContext('2d'), k = $('plan').width / 720, punkt = (X, Z) => [...g.getImageData(Math.round((360 + .89 * X) * k), Math.round((340 + .89 * Z) * k), 1, 1).data].slice(0, 3); aus.karte = [punkt((bars17[4].x0 + bars17[4].x1) / 2, (bars17[4].z0 + bars17[4].z1) / 2), punkt(cloths17[10].x, cloths17[10].z)]; aus.legende = $('legend13').textContent; back(); return aus;
    });
    t.diagnostic(JSON.stringify(r)); assert.deepEqual(r.rohr, ['Zum Regenrohr + Sprung', true]); assert.deepEqual(r.kopf, ['Tief: am Regenrohr hinunter', true]); assert.deepEqual(r.stange, ['Zur Stange springen', true]);
    assert.equal(r.hilfe, true); assert.match(r.legende, /Stange.*Markise/); assert.deepEqual(r.karte, [[255, 154, 208], [127, 240, 224]]);
  });
});

test('Kamera: schwenkt zur Wand und zum Dach statt zu springen, und wer den Stick haelt, klettert weiter', async t => {
  await mit({ breite: 420, hoehe: 260 }, async seite => {
    const r = await seite.evaluate(() => {
      prefQuality = '1'; enterTown(1); bild(2); renderer.render = () => {}; const q = pipes17.find(q => q.h.id === 143), w = q.w, aus = {}, blick = () => { const d = new THREE.Vector3(); camera.getWorldDirection(d); return Math.atan2(d.x, -d.z); };
      const lauf = (n, i) => { let alt = blick(), m = 0; for (let k = 0; k < n; k++) { exploreStep(i(k)); if (k % 2) { draw(1 / 60); const a = blick(); m = Math.max(m, Math.abs(turn13(a - alt))); alt = a; } } return m; };
      const [x, z] = placeWall(w, w.u, 1.35), g = townSurface(x, z, q.h.Y + 1.3); P = { ...blank(), x, s: -z, y: g.y, wallT: 0, ground: true, safe: [x, g.y, -z], surface: g.type, face: w.ang + PI }; yaw = -w.ang + 1.4; draw(0);
      aus.hinauf = lauf(120, k => ({ x: -w.nx, jump: k === 4, hold: true })); aus.hoch = P.y - g.y; for (let k = 0; k < 100; k++) exploreStep({ x: -w.nx });
      const [a, c] = placeWall(w, w.u, -.4); P = { ...blank(), x: a, s: -c, y: roofY(q.h, a), wallT: 0, ground: true, safe: [a, 9, -c], surface: 'Dach', face: w.ang }; yaw = Math.atan2(w.nx, 0); for (let k = 0; k < 30; k++) draw(1 / 60); aus.hinunter = lauf(80, () => ({ low: true })); aus.modus = P.mode; return aus;
    });
    t.diagnostic(JSON.stringify(r)); assert.ok(r.hoch > 2.5, 'kommt nicht hoch ' + r.hoch); assert.equal(r.modus, 'pipe'); assert.ok(r.hinauf < .3 && r.hinunter < .5, 'springt: ' + JSON.stringify(r));
  });
});

test('Zufallsspieler: jedes Bild entsteht ohne Fehler, durch alle Zustaende hindurch', async t => {
  await mit({ breite: 420, hoehe: 260 }, async seite => {
    const r = await seite.evaluate(() => {
      let q = 21; const z = () => (q = (q * 1664525 + 1013904223) % 4294967296) / 4294967296, fehler = {}, zust = {}, tasten = { KeyW: .75, KeyA: .18, KeyS: .15, KeyD: .18, ShiftLeft: .6, KeyC: .15 };
      prefQuality = '1'; effects = '0'; enterTown(1); bild(2); renderer.render = () => {}; // Hier zaehlt die Rechnung vor dem Zeichnen.
      for (let lauf = 0; lauf < 63; lauf++) {
        const art = lauf % 7, w = cables16[lauf % cables16.length], Z = z() * 300 - 150; keys.clear(); if (night && art !== 3) leave10?.();
        if (art === 0) { const X = w.a[0] - w.dx * .7, V = w.a[2] - w.dz * .7, g = townSurface(X, V, w.a[1] + 1); P = { ...blank(), x: X, s: -V, y: g.y, wallT: 0, ground: true, safe: [X, g.y, -V], surface: g.type }; yaw = Math.atan2(w.dx, -w.dz); }
        else if (art === 1) P = { ...blank(), x: town.map.flow(Z) + (z() < .5 ? -1 : 1) * (town.map.half(Z) - 4), s: -Z, y: 5, vy: -5, wallT: 0, safe: P.safe };
        else if (art === 2) enterTown(Math.floor(z() * 8) + 1);
        else if (art === 3) start10('post');
        else if (art === 4) { const q = pipes17[Math.floor(z() * pipes17.length)], [X, V] = placeWall(q.w, q.w.u, 1.2), g = townSurface(X, V, q.h.Y + 1.3); P = { ...blank(), x: X, s: -V, y: g.y, wallT: 0, ground: true, safe: [X, g.y, -V], surface: g.type }; yaw = -q.w.ang; }
        else if (art === 5) { const b = bars17[lauf % 6], X = (b.x0 + b.x1) / 2 - b.az * 1.3, V = (b.z0 + b.z1) / 2 + b.ax * 1.3; P = { ...blank(), x: X, s: -V, y: b.y - 1.6, vx: b.az * 6, v: b.ax * 6, ground: false, wallT: 0, safe: [X, 9, -V], face: Math.atan2(b.az, -b.ax) }; yaw = Math.atan2(b.az, b.ax); }
        else if (lauf % 2) { const c = cloths17[lauf % cloths17.length]; P = { ...blank(), x: c.x, s: -c.z, y: c.h.Y + 7, ground: false, wallT: 0, safe: [c.x + c.n * 3, c.h.Y, -c.z] }; }
        else { const o = town.map.tops.find(o => o.cap10), y = townSurface(o.x - 3, o.z, o.y + .3).y; P = { ...blank(), x: o.x - 1.4, s: -o.z, y, wallT: 0, safe: [o.x - 3, y, -o.z], ground: true, vx: 8.9 }; exploreStep({ x: 1, sprint: true, jump: true }); }
        for (let a = 0; a < 26; a++) {
          for (const [k, p] of Object.entries(tasten)) z() < p ? keys.add(k) : keys.delete(k); if (z() < .3) yaw += (z() - .5) * 2; if (z() < .5) { pressed.add('jump'); keys.add('Space'); } else keys.delete('Space');
          if (P.mode === 'swim' && a > 6) { keys.clear(); keys.add('KeyW'); keys.add('ShiftLeft'); yaw = P.x > town.map.flow(-P.s) ? PI / 2 : -PI / 2; } // Einmal soll der Ausstieg drankommen.
          for (let i = 0; i < 12; i++) { const vor = P.mode; try { bild(1); } catch (e) { const id = `${e.message} (${vor || 'frei'} > ${P.mode || 'frei'}, ${P.k})`; fehler[id] = (fehler[id] || 0) + 1; } const id = P.mode || (P.ground ? 'boden' : 'luft'); zust[id] = (zust[id] || 0) + 1; if (![P.x, P.y, P.s, P.vy].every(Number.isFinite)) fehler['keine Zahl nach ' + vor] = 1; }
          if (mode !== 'game') { change('game'); }
        }
      }
      return { fehler, zust };
    });
    t.diagnostic(JSON.stringify(r.zust)); assert.deepEqual(r.fehler, {}); for (const n of ['swim', 'shore', 'wire', 'vault', 'climb', 'pull', 'pipe', 'bar', 'boden', 'luft']) assert.ok(r.zust[n] > 0, 'nie erreicht: ' + n);
  });
});

test('Spielstand: der Browser wird erst auf Tipp um Schutz gebeten, der Text sagt, woran man ist', async () => {
  const faelle = [[{ da: true, sagt: true }, /noch aufräumen/, true, /dauerhaft/], [{ da: true, sagt: false }, /noch aufräumen/, true, /sagt es nicht zu/], [{ da: true, schon: true }, /dauerhaft/, false], [{ da: false }, /kennt keinen Schutz/, false]];
  await mit({}, async seite => {
    for (const [lage, vorher, knopf, nachher] of faelle) {
      const r = await seite.evaluate(async lage => {
        window.gebeten = 0; Object.defineProperty(navigator, 'storage', { configurable: true, value: lage.da ? { persisted: async () => !!lage.schon, persist: async () => { window.gebeten++; return lage.sagt; } } : undefined });
        help(); backup9(); await new Promise(f => setTimeout(f, 30)); const aus = [$('keep16').textContent, !$('ask16').hidden, gebeten]; if (aus[1]) { $('ask16').click(); await new Promise(f => setTimeout(f, 30)); } return [...aus, $('keep16').textContent, $('ask16').hidden, gebeten];
      }, lage);
      assert.match(r[0], vorher); assert.equal(r[1], knopf); assert.equal(r[2], 0, 'ungefragt gebeten'); if (nachher) { assert.match(r[3], nachher); assert.deepEqual(r.slice(4), [true, 1]); }
    }
  });
  await mit({ optionen: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1' } }, async seite => {
    assert.match(await seite.evaluate(async () => { Object.defineProperty(navigator, 'storage', { configurable: true, value: { persisted: async () => false, persist: async () => false } }); help(); backup9(); await new Promise(f => setTimeout(f, 30)); return $('keep16').textContent; }), /sieben Tagen ohne Besuch.*Home-Bildschirm/);
  });
});

test('Karte: scharf, antippbar, zeigt fehlende Dosen; Kompass fuehrt zur naechsten', async () => {
  await mit({ breite: 1280, hoehe: 720, optionen: { deviceScaleFactor: 2 } }, async seite => {
    await stadt(seite); assert.match(await seite.textContent('#navName9'), /^Goldene Dose +\d+ m$/);
    await seite.click('#way9'); const blick = await seite.evaluate(() => { bild(1); const c = nextGold13(P.x, -P.s); return Math.abs(turn13(Math.atan2(c.x - P.x, -P.s - c.z) - yaw)); }); assert.ok(blick < .01, 'Tipp auf den Kompass richtet den Blick aus');
    await seite.keyboard.press('m');
    const r = await seite.evaluate(() => { const c = $('plan'), b = c.getBoundingClientRect(); return { dicht: c.width / b.width, kreuz: [districts[7][1], districts[7][2]], box: [b.x, b.y, b.width, b.height] }; });
    assert.ok(r.dicht >= 1.9, 'Bildpunkte je Punkt ' + r.dicht);
    const k = Math.min(r.box[2] / 720, r.box[3] / 680) * .89, X = r.box[0] + r.box[2] / 2 + r.kreuz[0] * k, Y = r.box[1] + r.box[3] / 2 + r.kreuz[1] * k;
    // Knapp ausserhalb des Trefferkreises, auf der Seite zum Kartenrand: kein Sprung. Sonst stimmt das Randmass in dieser Richtung nicht.
    const rand = Math.max(20 * k, 24 * .89) + 5; for (const [dx, dy] of [[rand, 0], [0, -rand]]) { await seite.mouse.click(X + dx, Y + dy); assert.equal(await seite.evaluate(() => mode), 'map', 'springt daneben'); }
    await seite.mouse.click(X, Y);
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
    await seite.getByRole('button', { name: 'Steuerung' }).click(); await seite.locator('#follow13box').uncheck(); await seite.locator('#viewPad13').uncheck();
    assert.deepEqual(await seite.evaluate(() => [effects, bigUi, followCam, viewPad, document.documentElement.classList.contains('gross13')]), ['1', true, false, false, true]);
    const zweite = await oeffne(browser, { kontext }); assert.deepEqual(await zweite.seite.evaluate(() => [effects, bigUi, followCam, viewPad]), ['1', true, false, false]);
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

test('Sicherungsdatei traegt die Sterne der Nachtauftraege, aeltere Dateien laden weiterhin', async () => {
  await mit({}, async seite => {
    await stadt(seite);
    const r = await seite.evaluate(() => {
      localStorage.setItem(nightKey14, '{"post":[5000,7],"dach":[9000,1]}'); const { save } = snapshot9(), hin = checkSave9(JSON.parse(JSON.stringify(save))), alt = JSON.parse(JSON.stringify(save)); delete alt.nights; const her = checkSave9(alt);
      const boese = [{ post: [1, 9] }, { fremd: [1, 1] }, [], 'x'].map(nights => { try { checkSave9({ ...save, nights }); return 'angenommen'; } catch { return 'abgelehnt'; } });
      return { hin: hin.out.get(nightKey14), info: hin.info, her: her.out.get(nightKey14), infoAlt: her.info, leer: checkSave9({ ...save, nights: {} }).out.get(nightKey14), boese };
    });
    // Speicher voll: Die Sterne gelten weiter und kommen in die Datei. Ist wieder Platz, werden sie mit dem naechsten Auftrag gespeichert.
    const voll = await seite.evaluate(() => {
      localStorage.removeItem(nightKey14); const echt = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === nightKey14) throw new DOMException('voll', 'QuotaExceededError'); return echt.call(this, k, v); };
      start10('farben'); night.ticks = 4000; finish10(); const rang = $('sheet').querySelector('.rank10').textContent; [...$('sheet').querySelectorAll('.choices button')].find(b => b.textContent === 'Alle Nächte').click();
      const karte = $('posts14').querySelector('[value=farben]').closest('label').querySelector('i').textContent; change('home'); const menue = $('nightNote14').textContent; enterTown(3); const datei = snapshot9().save.nights;
      start10('farben'); night.ticks = 9000; night.caught = 1; finish10(); const danach = JSON.stringify(snapshot9().save.nights); Storage.prototype.setItem = echt;
      start10('post'); night.ticks = 5000; finish10(); const gespeichert = localStorage.getItem(nightKey14);
      // Entdeckt, aber abgehaengt: Der Stern fuer nie entdeckt fehlt, und so steht es auch da.
      start10('dach'); night.ticks = 4000; night.spotted = 1; night.shaken = 1; finish10(); const jagd = [nights14.dach?.[1], $('sheet').querySelector('.rank10').textContent, $('sheet').textContent.includes('1 × · abgehängt 1 ×')];
      return { rang, karte, menue, datei, danach, gespeichert, jagd };
    });
    assert.deepEqual(voll.jagd, [5, 'Abgehängt', true]); assert.match(voll.rang, /gilt nur jetzt/); assert.equal(voll.karte, '★★★'); assert.equal(voll.menue, '3 von 15 Sternen'); assert.deepEqual(voll.datei, { farben: [4000, 7] }); assert.equal(voll.danach, '{"farben":[4000,7]}');
    assert.deepEqual(JSON.parse(voll.gespeichert), { farben: [4000, 7], post: [5000, 7] });
    assert.deepEqual(JSON.parse(r.hin), { post: [5000, 7], dach: [9000, 1] }); assert.match(r.info, /4 \/ 15 Sterne/); assert.equal(r.her, null); assert.match(r.infoAlt, /0 \/ 15 Sterne/, 'dass die Sterne gehen, steht nicht da'); assert.equal(r.leer, null); assert.deepEqual(r.boese, ['abgelehnt', 'abgelehnt', 'abgelehnt', 'abgelehnt']);
  });
});
