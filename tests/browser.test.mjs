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
    assert.match(await seite.textContent('#edition13'), new RegExp(fassung(readFileSync(DATEI, 'utf8')).replace('.', '\\.') + '$'));
    assert.equal(await seite.isVisible('#play'), true); assert.equal(await seite.isVisible('#fail'), false);
  });
});

test('Menue nur mit der Tastatur: Pfeile, Eingabe, Escape, Fokus kehrt zurueck', async () => {
  await mit({}, async seite => {
    await seite.focus('#play');
    for (let i = 0; i < 6; i++) await seite.keyboard.press('ArrowDown');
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
    for (const n of ['badge', 'courier', 'watch', 'practice']) { await druecke(13); assert.equal(await fokus(seite), n); }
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

test('Skizzenpost: Nacht starten, Nia treffen, Pause, verlassen', async () => {
  await mit({}, async seite => {
    await seite.click('#courier'); await seite.getByRole('button', { name: 'Nacht 1 starten' }).click();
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

test('Auftraege: waehlen, Wache ruft per Funk, Dosen einsammeln, Sterne bleiben nach dem Neuladen', async () => {
  await mit({}, async (seite, { kontext }) => {
    assert.equal(await seite.textContent('#nightNote14'), 'Fünf Nächte');
    await seite.click('#courier'); assert.equal(await seite.locator('#posts14 input').count(), 5);
    assert.equal(await seite.evaluate(() => document.activeElement.value), 'post', 'Tastatur beginnt bei der Auswahl');
    await seite.keyboard.press('ArrowRight'); assert.equal(await seite.isChecked('[value=farben]'), true); assert.match(await seite.textContent('#brief10'), /Gässchen/); assert.match(await seite.textContent('#aim14'), /Unter\s1:30/);
    // Umschalt+Tab bleibt im Fenster, und wer mit einem anderen Auftrag wiederkommt, steht auf diesem.
    await seite.keyboard.press('Shift+Tab'); assert.equal(await seite.evaluate(() => document.activeElement.closest('#sheet button')?.textContent), 'Zurück', 'Umschalt+Tab verlaesst das Fenster'); await seite.keyboard.press('Tab');
    assert.equal(await seite.evaluate(() => document.activeElement.value), 'farben'); assert.equal(await seite.evaluate(() => { briefing10('dach'); return document.activeElement.value; }), 'dach', 'Fokus nicht auf dem gewaehlten Auftrag');
    await seite.keyboard.press('ArrowLeft'); assert.equal(await seite.isChecked('[value=farben]'), true);
    await seite.getByRole('button', { name: 'Nacht 2 starten' }).click();
    assert.deepEqual(await seite.evaluate(() => { bild(2); return [mode, night.post, night.step, bag.hp, $('goal10').textContent.startsWith('1/3 · Leo')]; }), ['game', 'farben', 0, 160, true]);
    // Eine Wache sieht die Figur: Anzeige, Hinweis, Funkzeichen und Radar sagen es, die Gerufene kommt.
    const ruf = await seite.evaluate(() => {
      const g = night.guards[0], b = night.guards[1]; Object.assign(g, { x: -126.2, z: 78, angle: 0, at: 1, wait: 0 }); Object.assign(b, { x: -126, z: 99, angle: PI, wait: 9 });
      P = { ...blank(), x: -126.2, s: -85, wallT: 0, ground: true, safe: P.safe }; P.y = town.map.ground(P.x, 85); const s = [];
      for (let n = 0; n < 240 && !night.calls; n++) { exploreStep({}); tick10(); if (n % 6 === 0) { hud10(); if (g.call) s.push([$('job10').dataset.kind, $('notice10').textContent, $('hintText13')?.textContent ?? $('hint').textContent, nightSet.crew[2].radio.visible, nightSet.crew[2].alert.visible]); } }
      hud10(); return { s: s[1], rufe: night.calls, order: !!b.order, folge: $('notice10').textContent, ansage: P.notice, stern: nightSet.crew[3].radio.visible };
    });
    assert.equal(ruf.s[0], 'call'); assert.match(ruf.s[1], /Security ruft Hilfe/); assert.match(ruf.s[2], /Raus aus der Sicht/); assert.deepEqual(ruf.s.slice(3), [true, false]);
    assert.deepEqual([ruf.rufe, ruf.order, ruf.stern], [1, true, true]); assert.match(ruf.ansage, /Security hat Polizei gerufen/);
    await seite.keyboard.press('Escape'); assert.equal(await seite.textContent('#heading'), 'Farbrunde · Pause'); assert.equal(await seite.locator('#posts14').count(), 0, 'unterwegs wird nicht gewechselt');
    await seite.evaluate(() => { bag.hp = 4; }); await seite.getByRole('button', { name: 'Neustart' }).click(); assert.deepEqual(await seite.evaluate(() => [mode, night.post, night.ticks < 30, night.calls, bag.hp]), ['game', 'farben', true, 0, 100]);
    const ablauf = await seite.evaluate(() => {
      const hin = q => { const g = base14(q); P = { ...blank(), x: q.x, s: -q.z, y: g.y, wallT: 0, ground: true, surface: g.type, safe: P.safe }; night.grace = 9; exploreStep({}); tick10(); bild(); }, liste = [], sicht = () => [...nightSet.things].filter(([, g]) => g.visible).length;
      const p = post14(); hin(p.steps[0].spots[0]); liste.push([night.step, sicht()]);
      for (const i of [2, 0, 1]) { hin(p.steps[1].spots[i]); liste.push([night.step, sicht()]); }
      night.ticks = 80 / H; hin(p.steps[2].spots[0]); return [liste, mode, night, $('heading').textContent, document.querySelector('.stars14').textContent];
    });
    assert.deepEqual(ablauf, [[[1, 3], [1, 2], [1, 1], [2, 0]], 'finish', null, 'Alle Farben bei Nia', '★★★']);
    await seite.getByRole('button', { name: 'Nacht 1: Skizzenpost' }).click(); assert.equal(await seite.isChecked('[value=post]'), true, 'die ausgelassene erste Nacht kommt nach');
    assert.equal(await seite.locator('#posts14 label:nth-child(2) i').textContent(), '★★★');
    // Die gelben Kaesten bleiben auf den Daechern stehen, auch nach dem Einwurf.
    assert.deepEqual(await seite.evaluate(() => { start10('dach'); bild(2); const a = [...nightSet.things].filter(([, g]) => g.visible).length; night.step = 3; bild(2); const b = [...nightSet.things].filter(([, g]) => g.visible).length; leave10(); change('home'); return [a, b]; }), [4, 4]);
    const zweite = await oeffne(browser, { kontext }); assert.equal(await zweite.seite.textContent('#nightNote14'), '3 von 15 Sternen'); assert.deepEqual(zweite.probleme, []); await zweite.schliesse();
  });
});

test('Geschichte: gesperrte Naechte, Wandbild waechst, Felder spruehen, letzter Blick auf die Wand', async () => {
  await mit({}, async seite => {
    await seite.click('#courier');
    const wahl = key => seite.evaluate(k => { const e = $('posts14').querySelector('[value=' + k + ']'); e.click(); const go = $('sheet').querySelector('.major'); return [e.closest('label').querySelector('i').textContent, go.disabled, go.textContent, $('talk15').textContent.includes('Öffnet nach Nacht'), $('brief10').hidden]; }, key);
    assert.deepEqual(await wahl('licht'), ['Noch zu', true, 'Noch zu', true, true]);
    assert.match(await seite.textContent('#talk15'), /Nacht 1 · Skizzenpost, Nacht 2 · Farbrunde, Nacht 3 · Dachpost/);
    assert.deepEqual(await wahl('dach'), ['☆☆☆', false, 'Nacht 3 starten', false, false]);
    // Das Bild im Fenster und die Wand in der Stadt zeigen denselben Stand.
    const farben = () => seite.evaluate(() => { const c = $('wall15').querySelector('canvas') ?? $('wall15'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 404) s.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return s.size; });
    const leer = await farben();
    await seite.evaluate(() => { for (const k of ['post', 'farben', 'dach', 'licht']) nights14[k] = [9000, 3]; localStorage.setItem(nightKey14, JSON.stringify(nights14)); change('home'); });
    await seite.click('#courier'); assert.equal(await seite.isChecked('[value=morgen]'), true, 'beginnt bei der ersten offenen Nacht'); const voll = await farben(); assert(voll > leer * 1.5, 'Wandbild waechst nicht: ' + [leer, voll]);
    await seite.getByRole('button', { name: 'Nacht 5 starten' }).click();
    const felder = await seite.evaluate(() => {
      const hin = q => { const g = base14(q); P = { ...blank(), x: q.x, s: -q.z, y: g.y, wallT: 0, ground: true, surface: g.type, safe: P.safe }; };
      const p = post14(); night.grace = 99; hin(p.steps[0].spots[0]); exploreStep({}); tick10(); const aus = [night.step];
      hin(p.steps[1].spots[0]); for (let i = 0; i < 180; i++) { exploreStep({}); tick10(); } bild(2); aus.push(working15(P), /%/.test($('goal10').textContent), mural15.key);
      for (let f = 0; f < 3; f++) { hin(p.steps[1].spots[f]); for (let i = 0; i < 500 && !(night.got >> f & 1) && night.step === 1; i++) { exploreStep({}); tick10(); } if (f === 0) { const k = mural15.key; aus.push(k); } }
      aus.push(night.step, mural15.key); hin(p.steps[2].spots[0]); exploreStep({}); tick10(); aus.push(night.step); hin(p.steps[3].spots[0]); for (let i = 0; i < 4; i++) { exploreStep({}); tick10(); } bild(2);
      aus.push(night.view > 0, $('hud').classList.contains('view15'), getComputedStyle($('touch')).visibility === 'hidden' || getComputedStyle($('touch')).display === 'none' || getComputedStyle($('touch')).opacity === '0'); return aus;
    });
    assert.deepEqual(felder, [1, true, true, '15.0', '15.1', 2, '15.7', 3, true, true, true], 'die Wand waechst mit jedem Feld');
    // Waehrend des Blicks tut keine Taste etwas. Danach kommt der Schluss von selbst.
    const ort = await seite.evaluate(() => [P.x, P.s]); await seite.keyboard.down('w'); assert.equal(await seite.evaluate(() => { for (let k = 0; k < 400 && mode === 'game'; k++) bild(1, 1000 / 30); return mode; }), 'finish'); await seite.keyboard.up('w');
    assert(await seite.evaluate(([x, s]) => Math.hypot(P.x - x, P.s - s), ort) < .3, 'laeuft waehrend des Blicks');
    assert.equal(await seite.evaluate(() => $('hud').classList.contains('view15')), false); assert.equal(await seite.locator('.choices .major').textContent(), 'Freilauf');
    assert.deepEqual(await seite.evaluate(() => { const b = done15(); return [b.mask, count15()]; }), [31, 5]);
    // Wer die Nacht verlaesst oder neu beginnt, laesst nichts Halbes an der Wand zurueck.
    const danach = await seite.evaluate(() => { delete nights14.morgen; localStorage.setItem(nightKey14, JSON.stringify(nights14)); const aus = [], male = () => { start10('morgen'); night.grace = 99; night.step = 1; const q = post14().steps[1].spots[1], g = base14(q); P = { ...blank(), x: q.x, s: -q.z, y: g.y, wallT: 0, ground: true, surface: g.type, safe: P.safe }; for (let i = 0; i < 500 && !night.got; i++) { exploreStep({}); tick10(); } aus.push(mural15.key); };
      male(); leave10(); aus.push(mural15.key); male(); start10('morgen'); aus.push(mural15.key); change('home'); return aus; });
    assert.deepEqual(danach, ['15.2', '15.0', '15.2', '15.0']);
  });
});

test('Die Stadt entsteht im Menue: in kleinen Schritten, unsichtbar, ohne den Spielstand zu lesen, und dieselbe wie am Stueck', async () => {
  await mit({}, async (seite, { kontext }) => {
    // Im Hintergrund fertig, waehrend das Menue offen bleibt.
    await seite.waitForFunction(() => ahead14?.town, null, { timeout: 60_000 });
    const vor = await seite.evaluate(() => [mode, town, scene.getObjectByName('Aare').visible, ahead14.n, steps14, ahead14.town.root.getObjectByName('Rohre')?.children.length > 3]); assert.ok(vor[5], 'Rohre nicht vorab gebaut');
    assert.deepEqual(vor.slice(0, 3), ['home', null, false]); assert.ok(Math.abs(vor[3] / vor[4] - 1) < .02, 'Schrittzahl fuer die Anzeige stimmt nicht: ' + vor[3]);
    // Ein anderes Fenster hat inzwischen gespielt. Gelesen wird erst beim Betreten.
    const abdruck = () => { let h = 0, n = 0; const f = new Float32Array(1), u = new Uint32Array(f.buffer); town.root.traverse(o => { if (!o.isMesh || o.name === 'Fleck') return; n++; for (const k of ['position', 'color', 'foot']) { const a = o.geometry.attributes[k]?.array; if (a) for (let i = 0; i < a.length; i += 5) { f[0] = a[i]; h = Math.imul(h ^ u[0], 16777619) >>> 0; } } }); return [n, h]; };
    const a = await seite.evaluate(`(() => { localStorage.setItem(flowKey, '{"cans":3,"best":70,"spot":null}'); const t = performance.now(); enterTown(3); const ms = performance.now() - t; bild(1); return [count13(), ahead14, scene.children.filter(o => o.name === 'Aare').length, town.root.visible, (${abdruck})(), ms]; })()`);
    assert.deepEqual(a.slice(0, 4), [2, null, 1, true]);
    // Sofort hinein: alles am Stueck, gleiche Stadt.
    const zweite = await oeffne(browser, { kontext }); const b = await zweite.seite.evaluate(`(() => { ahead14 = null; scene.getObjectByName('Aare')?.removeFromParent(); const t = performance.now(); enterTown(3); const ms = performance.now() - t; bild(1); return [(${abdruck})(), ms, scene.children.filter(o => o.name === 'Aare').length]; })()`);
    assert.deepEqual(b[0], a[4], 'vorab gebaut ist nicht dieselbe Stadt'); assert.equal(b[2], 1); assert.ok(a[5] < b[1] / 4, 'Betreten dauert ' + a[5] + ' statt ' + b[1]); assert.deepEqual(zweite.probleme, []); await zweite.schliesse();
  });
});

test('Wer sofort spielen will, sieht den Fortschritt; im Spiel wird nicht gebaut; ein Fehler im Aufbau sperrt nichts', async () => {
  await mit({}, async (seite, { kontext }) => {
    const texte = await seite.evaluate(async () => {
      drop14(); const s = new Set(), m = new MutationObserver(() => s.add($('playName13').textContent)); m.observe($('playName13'), { childList: true, characterData: true, subtree: true });
      $('play').click(); const gesperrt = $('play').disabled; for (let n = 0; n < 2000 && mode !== 'game'; n++) await new Promise(r => setTimeout(r, 10)); m.disconnect(); return { gesperrt, frei: !$('play').disabled, mode, free, zahlen: [...s].map(t => +(/(\d+) %/.exec(t) || [])[1]).filter(Number.isFinite) };
    });
    assert.deepEqual([texte.gesperrt, texte.frei, texte.mode, texte.free], [true, true, 'game', true]); assert.ok(texte.zahlen.length >= 4 && texte.zahlen.every((v, i, l) => !i || v > l[i - 1]) && texte.zahlen.at(-1) > 60, 'Fortschritt ' + texte.zahlen);
    // Wer nach dem Klick etwas anderes oeffnet, hat sich umentschieden: der Aufbau ruht im Lauf, und zurueck im Menue bleibt es beim Menue.
    const dritte = await oeffne(browser, { kontext });
    const u = await dritte.seite.evaluate(async () => {
      const warte = ms => new Promise(r => setTimeout(r, ms)), aus = []; for (let n = 0; n < 300 && !(ahead14?.n > 5); n++) await warte(5);
      // Der Aufbau bleibt unfertig, egal wie schnell der Rechner ist.
      const echt = slice14; let frei = false; slice14 = ms => frei ? echt(ms) : (ahead14.n++, false);
      for (const weg of ['watch', 'help']) {
        $('play').click(); await warte(60); const zaehlt = / %$/.test($('playName13').textContent); $(weg).click(); const da = mode; await warte(80); const n = ahead14.n; await warte(200); const ruht = ahead14.n === n;
        change('home'); await warte(120); aus.push([zaehlt, da !== 'home', weg === 'watch' ? ruht : true, mode, !$('play').disabled, / %$/.test($('playName13').textContent)]);
      }
      frei = true; slice14(Infinity); await warte(150); aus.push(mode); $('play').click(); for (let n = 0; n < 300 && mode !== 'game'; n++) await warte(10); aus.push(mode); return aus;
    });
    assert.deepEqual(u, [[true, true, true, 'home', true, false], [true, true, true, 'home', true, false], 'home', 'game']); assert.deepEqual(dritte.probleme, []); await dritte.schliesse();
    const zweite = await oeffne(browser, { kontext });
    const r = await zweite.seite.evaluate(async () => {
      const warte = ms => new Promise(r => setTimeout(r, ms)); for (let n = 0; n < 300 && !(ahead14?.n > 20); n++) await warte(10); begin(); await warte(30); const a = [mode, ahead14.n]; await warte(900); const b = ahead14.n; change('home');
      // Ein Schritt scheitert: der Rest verschwindet, beim Betreten entsteht die Stadt neu.
      const echt = banksSteps14; let mal = 0; drop14(); banksSteps14 = function* (s) { if (!mal++) { group(s, 'Aare'); throw Error('Probe'); } return yield* echt(s); }; let fehler = ''; $('play').click(); for (let n = 0; n < 2000 && mode !== 'game'; n++) await warte(10); banksSteps14 = echt;
      return { a, b, mode, mal, frei: !$('play').disabled, staedte: scene.children.filter(o => o.name === 'Aare').length };
    });
    assert.equal(r.a[0], 'game'); assert.equal(r.b, r.a[1], 'baut waehrend des Spiels'); assert.deepEqual([r.mode, r.mal, r.frei, r.staedte], ['game', 2, true, 1]); assert.deepEqual(zweite.probleme, []); await zweite.schliesse();
  });
});

test('Atelier: Stift ansetzen und nachdruecken, Kennlinie waehlen, lebendige Linie, Vorlage nehmen und zuruecknehmen', async () => {
  await mit({}, async (seite, { kontext }) => {
    const r = await seite.evaluate(async () => {
      enterTown(1); bild(2); openSketch(); const c = $('sketch'), warte = ms => new Promise(r => setTimeout(r, ms));
      c.setPointerCapture = () => {}; const box = c.getBoundingClientRect(), ereignis = (art, x, y, pressure, pointerType) => c.dispatchEvent(new PointerEvent(art, { pointerId: 7, isPrimary: true, bubbles: true, button: art === 'pointermove' ? -1 : 0, buttons: art === 'pointerup' ? 0 : 1, clientX: box.left + x / 512 * box.width, clientY: box.top + y / 320 * box.height, pressure, pointerType }));
      const letzte = () => artBoard.lines.at(-1).v, aus = { hinweis: $('artNote').textContent, anfang: $('feel14').textContent };
      // Antippen, liegen lassen, zudruecken, loslassen: ein kraeftiger Punkt.
      ereignis('pointerdown', 100, 100, .02, 'pen'); for (const d of [.2, .5, .9, .6]) ereignis('pointermove', 100, 100, d, 'pen'); ereignis('pointerup', 100, 100, 0, 'pen'); aus.punkt = letzte().slice(); aus.stift = $('feel14').textContent;
      // Leicht gezogen und abgehoben: kein Klecks am Ende.
      const zug = () => { ereignis('pointerdown', 40, 200, .3, 'pen'); for (let i = 1; i < 12; i++) ereignis('pointermove', 40 + i * 9, 200, .3, 'pen'); ereignis('pointerup', 160, 200, 0, 'pen'); return letzte().filter((_, i) => i % 3 === 2); };
      aus.normal = zug(); $('feel14').click(); aus.festText = $('feel14').textContent; aus.fest = zug(); $('feel14').click(); aus.weich = zug();
      // Finger: erst gleichmaessig, dann lebendig.
      const finger = async () => { ereignis('pointerdown', 40, 260, .5, 'touch'); for (let i = 1; i < 14; i++) { await warte(i < 7 ? 40 : 3); ereignis('pointermove', 40 + (i < 7 ? i * 3 : 21 + (i - 7) * 45), 260, .5, 'touch'); } ereignis('pointerup', 310, 260, 0, 'touch'); return letzte().filter((_, i) => i % 3 === 2); };
      aus.gleich = await finger(); aus.fingerText = $('feel14').textContent; $('feel14').click(); aus.lebendig = await finger(); aus.gemerkt = JSON.parse(localStorage.getItem(prefsKey)); aus.vor = artBoard.lines.length;
      // Das Fenster verliert mitten im Strich den Fokus: der Stift behaelt seine Breite. Der Radierer bleibt mit dem Finger gleich breit.
      ereignis('pointerdown', 40, 230, .7, 'pen'); for (let i = 1; i < 24; i++) ereignis('pointermove', 40 + i * 9, 230, .7, 'pen'); artBoard.finishStroke(); aus.blur = letzte().filter((_, i) => i % 3 === 2);
      artBoard.tool = 'rub'; aus.radierer = await finger(); artBoard.tool = 'pen'; aus.vor = artBoard.lines.length;
      $('projects').click(); $('more14').click(); await warte(400); const kacheln = [...$('stencils14').children]; aus.kacheln = kacheln.map(b => [b.textContent, b.querySelector('canvas').getContext('2d').getImageData(0, 0, 256, 160).data.some(x => x)]);
      kacheln[3].click(); aus.name = artBoard.name; aus.striche = artBoard.lines.length; aus.gueltig = !!parseProject(readArt('draft')); $('undo').click(); aus.nach = artBoard.lines.length; return aus;
    });
    assert.match(r.hinweis, /Vorlage/); assert.equal(r.anfang, 'Linie: gleich'); assert.deepEqual(r.punkt, [100, 100, 129], 'Punkt waechst nicht mit dem Druck'); assert.equal(r.stift, 'Druck: normal');
    assert.ok(r.normal.every(v => v === 63), 'Klecks beim Abheben: ' + r.normal); assert.equal(r.festText, 'Druck: fest'); assert.ok(r.fest.every(v => v === 44) && r.weich.every(v => v === 87), r.fest + ' / ' + r.weich);
    assert.ok(r.gleich.every(v => v === 100)); assert.equal(r.fingerText, 'Linie: gleich'); assert.ok(Math.max(...r.lebendig.slice(0, 7)) > 95 && r.lebendig.at(-1) < 50 && Math.min(...r.lebendig) >= 28, 'lebendig ' + r.lebendig);
    assert.ok(new Set(r.blur).size === 1 && r.blur[0] > 100, 'Stift nach dem Unterbrechen ' + r.blur); assert.ok(r.radierer.every(v => v === 100), 'Radierer ' + r.radierer);
    assert.deepEqual([r.gemerkt.penFeel14, r.gemerkt.handFeel14], [0, 1]);
    assert.equal(r.kacheln.length, 8); assert.ok(r.kacheln.every(k => k[0] && k[1]), JSON.stringify(r.kacheln)); assert.deepEqual([r.name, r.striche, r.gueltig, r.nach], ['Krone', 38, true, r.vor]);
    const zweite = await oeffne(browser, { kontext }); assert.deepEqual(await zweite.seite.evaluate(() => [feel14.pen, feel14.hand]), [0, 1]); await zweite.schliesse();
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

test('Skizze nur mit der Tastatur: ansetzen, ziehen, absetzen, verschieben und in die Stadt setzen', async () => {
  await mit({}, async seite => {
    await seite.evaluate(() => { enterTown(3); bild(2); }); await seite.keyboard.press('t');
    const druecke = async (taste, n = 1) => { while (n-- > 0) await seite.keyboard.press(taste); };
    const bis = async wahl => { for (let i = 0; i < 60; i++) { if (await seite.evaluate(w => document.activeElement.matches(w), wahl)) return; await druecke('Tab'); } assert.fail(wahl + ' mit Tab nicht erreichbar'); };
    await druecke('Tab'); await bis('#sketch');
    assert.notEqual(await seite.evaluate(() => getComputedStyle($('sketch').parentElement).outlineStyle), 'none', 'sichtbarer Fokus');
    const linien = () => seite.evaluate(() => artBoard.lines.map(l => l.v.slice()));
    await druecke('ArrowLeft', 6); assert.equal((await linien()).length, 0, 'ohne Ansetzen entsteht kein Strich');
    await druecke('Space'); await druecke('ArrowRight', 9); await druecke('ArrowDown', 5); await druecke('Space'); await druecke('ArrowRight', 4);
    let [strich] = await linien(); assert.ok(strich, 'Leertaste und Pfeile ziehen einen Strich');
    assert.equal(strich.length, 45, '15 Punkte'); assert.ok(Math.abs(strich.at(-3) - strich[0] - 72) <= 1 && Math.abs(strich.at(-2) - strich[1] - 40) <= 1, 'folgt den Pfeilen');
    await druecke('Space'); await seite.keyboard.down('ArrowUp'); await druecke('ArrowRight', 3); await seite.keyboard.up('ArrowUp');
    const schraeg = (await linien())[1]; assert.deepEqual([schraeg.at(-3) - schraeg[0], schraeg.at(-2) - schraeg[1]].map(v => Math.round(v / 8)), [3, -4], 'zwei Pfeile zugleich ziehen schraeg');
    await druecke('Shift+ArrowUp', 3); await druecke('Tab');
    assert.deepEqual([(await linien()).length, await seite.evaluate(() => artBoard.busy)], [2, false], 'Verlassen des Blatts setzt den Stift ab');
    await druecke('Control+z'); assert.equal((await linien()).length, 1);
    await seite.focus('#sel7'); await druecke('Enter'); await seite.focus('#sketch'); await druecke('ArrowLeft', 7); await druecke('ArrowDown', 4); await druecke('Space'); await druecke('ArrowUp', 2); await druecke('Space');
    let [neu] = await linien(); assert.ok(neu.every((v, i) => Math.abs(v - strich[i] + (i % 3 === 1 ? 16 : 0)) <= 1), 'Auswahl um 16 nach oben');
    await seite.focus('#more7'); await druecke('Enter'); await seite.focus('#sketch'); await druecke('ArrowRight', 60);
    assert.ok(await seite.evaluate(() => { let b = $('sketch').parentElement.getBoundingClientRect(), r = $('sketch').getBoundingClientRect(); return r.right < b.right + b.width * .2; }), 'der Ausschnitt folgt dem Kreuz');
    await bis('#sheet .major'); await druecke('Enter'); await seite.focus('#under'); await druecke('Enter'); await bis('#signNow'); await druecke('Enter');
    assert.equal(await seite.evaluate(() => { for (let i = 0; i < 40 && writing; i++) bild(6); return tattoos.length; }), 1);
    // Die Maus uebernimmt, auch wenn der Stift der Tastatur noch unten ist. Dessen Strich bleibt.
    await seite.evaluate(() => { change('game'); bild(2); }); await seite.keyboard.press('t'); await seite.focus('#sketch'); await druecke('Space'); await druecke('ArrowRight', 5);
    const b = await seite.locator('#sketch').boundingBox(), vorher = (await linien()).length;
    await seite.mouse.move(b.x + b.width * .3, b.y + b.height * .3); await seite.mouse.down(); await seite.mouse.move(b.x + b.width * .6, b.y + b.height * .5, { steps: 6 }); await seite.mouse.up();
    const danach = await linien(); assert.equal(danach.length, Math.max(1, vorher) + 1, 'beide Striche sind da: ' + vorher + ' -> ' + danach.length); assert.equal(await seite.evaluate(() => artBoard.busy), false);
  });
});

test('Nach dem Setzen eines Tags bleibt die Figur stehen, und die Kamera zeigt das Bild', async () => {
  await mit({}, async seite => {
    const r = await seite.evaluate(() => {
      enterTown(3); bild(3); const alt = renderer.render, aus = []; renderer.render = () => {}; calm = false;
      for (const h of town.map.homes.filter(h => !h.hero && !h.yard && !h.edge)) {
        const x = h.x - 1, z = h.z + h.d / 2 + .69 + [.3, .36, .42][aus.length % 3], s = townSurface(x, z, h.Y + 1); if (!s || s.house || blockTown(x, z, s.y, 1.93)) continue;
        P = { ...blank(), x, s: -z, y: s.y, surface: s.type, face: PI, wallT: 0, safe: [x, s.y, -z] }; yaw = 0; pitch = .223; change('game'); bild(6);
        openSketch('pen'); if (mode !== 'sketch') continue;
        artBoard.lines = [{ tool: 'pen', color: inks[0], w: 12, v: [60, 60, 100, 460, 260, 100], layer: 0 }]; artBoard.w = 1.65; artBoard.spot = findPlace(); showPreview();
        if ($('signNow').disabled || !artBoard.spot || artBoard.spot.floor) { change('game'); continue; }
        $('signNow').click(); if (mode !== 'game' || !writing) { change('game'); continue; }
        const weg = writing.approach ? Math.hypot(writing.approach.tx - writing.approach.x, writing.approach.tz - writing.approach.z) : 0; for (let n = 0; writing && n < 400; n++) bild(1);
        let sprung = 0; for (let i = 0; i < 4; i++) { sprung = Math.max(sprung, Math.hypot(actor.root.position.x - P.x, actor.root.position.z + P.s)); bild(1); }
        aus.push({ weg, sprung, kamera: !!P.reveal7 }); if (aus.length >= 3) break;
      }
      renderer.render = alt; return aus;
    });
    assert.equal(r.length, 3); assert.ok(r.some(a => a.weg > .2 && a.weg < .5), 'kurzer Anlauf ' + JSON.stringify(r));
    for (const a of r) assert.ok(a.sprung < .01 && a.kamera, JSON.stringify(a));
  });
});

test('Ton: Schritte so laut wie das Gehoer der Wachen, Stille in der Pause, Lautstaerke bleibt gemerkt', async t => {
  await mit({}, async (seite, { kontext }) => {
    // Offline gerechnet, damit kein Lautsprecher noetig ist. Bei Laut darf nichts uebersteuern.
    const pegel = await seite.evaluate(async () => {
      const miss = async (klang, laut = 1) => {
        const alt = volume; volume = laut; const ctx = new OfflineAudioContext(1, 22050, 44100); klang(rig12(ctx)); volume = alt;
        const d = (await ctx.startRendering()).getChannelData(0); let q = 0, spitze = 0; for (const v of d) { q += v * v; spitze = Math.max(spitze, Math.abs(v)); } return { q: Math.sqrt(q / d.length), spitze };
      };
      const gang = async (g, laut) => miss(b => tread12(b, .02, g, level12(loud10({ ...blank(), low: laut === 'leise', v: { leise: 2, gehen: 4, sprint: 8.9 }[laut], ground: true }))));
      const aus = { still: await miss(() => {}), boden: {} };
      for (const g of Object.keys(grounds12)) aus.boden[g] = [await gang(g, 'leise'), await gang(g, 'gehen'), await gang(g, 'sprint')];
      aus.voll = await miss(b => { for (const l in b.loops) b.loops[l].g.gain.value = .1; for (let i = 0; i < 6; i++) tread12(b, .02, 'Dach', .5); }, 1.6);
      return aus;
    });
    assert.ok(pegel.still.q < 1e-6);
    for (const [g, [leise, gehen, sprint]] of Object.entries(pegel.boden)) assert.ok(leise.q > 1e-5 && gehen.q > leise.q * 1.5 && sprint.q > gehen.q * 1.5, `${g}: ${leise.q} ${gehen.q} ${sprint.q}`);
    assert.ok(pegel.voll.spitze < 1 && pegel.voll.spitze > .1, 'Spitze ' + pegel.voll.spitze);
    t.diagnostic(JSON.stringify(Object.fromEntries(Object.entries(pegel.boden).map(([g, l]) => [g, l.map(x => +x.q.toFixed(4))]))));
    // Im Spiel: Schritte beim Laufen, keine im Stand, Fluss und Stadt verstummen mit der Pause.
    await seite.click('#play'); await seite.waitForFunction(() => mode === 'game' && free && audioCtx);
    const schritte = () => seite.evaluate(() => { const alt = tread12; let n = 0; tread12 = () => { n++; }; heard12.at = -9; Object.defineProperty(audioCtx, 'currentTime', { get: () => clock, configurable: true }); bild(60); delete audioCtx.currentTime; tread12 = alt; return n; });
    assert.equal(await schritte(), 0, 'im Stand'); await seite.keyboard.down('w'); const n = await schritte(); await seite.keyboard.up('w'); assert.ok(n >= 2 && n <= 4, n + ' Schritte in einer Sekunde Gehen');
    const stufen = () => seite.evaluate(() => Object.fromEntries(Object.entries(rig.loops).map(([k, l]) => [k, l.level])));
    assert.ok((await stufen()).city > 0);
    await seite.keyboard.press('Escape'); assert.deepEqual(await stufen(), { river: 0, city: 0, air: 0, can: 0 });
    await seite.waitForFunction(() => audioCtx.state !== 'running');
    await seite.evaluate(() => help(true)); await seite.getByRole('button', { name: 'Ton & Spiel' }).click(); await seite.selectOption('#loud', '0.5'); assert.equal(await seite.evaluate(() => volume), .5);
    const neu = await oeffne(browser, { kontext }); assert.equal(await neu.seite.evaluate(() => volume), .5, 'nach dem Neuladen'); assert.deepEqual(neu.probleme, []);
  });
  // Unsinn im gemerkten Wert aendert nichts, ohne Ton laeuft alles gleich.
  await mit({ speicher: { 'dv.aareplay.settings.8': '{"volume":"constructor","sound":false}' } }, async seite => {
    await seite.click('#play'); await seite.waitForFunction(() => mode === 'game' && free);
    assert.deepEqual(await seite.evaluate(() => { bild(30); return [volume, sound, rig, mode]; }), [1, false, null, 'game']);
  });
});

test('Musik: anfangs aus, wechselt mit dem Lauf, holt nichts nach, tritt bei Warnungen zurueck und aendert das Spiel nicht', async t => {
  await mit({}, async (seite, { kontext }) => {
    // Lautheit nach BS.1770 (K-Gewichtung, 400 ms), dazu ein Hochpass wie ein Telefonlautsprecher.
    // Ein unhoerbares Grundrauschen haelt den Begrenzer wach, wie im Spiel die Stadt. Firefox laesst ihn sonst schlafen und misst seinen Anlauf mit.
    const l = await seite.evaluate(async () => {
      enterTown(3); bild(2); const SR = 24000, alt = [audioCtx, rig];
      const laut = async (klang, dauer = 1) => {
        const c = new OfflineAudioContext(1, SR * (dauer + .8), SR); Object.defineProperty(c, 'currentTime', { get: () => .7 }); audioCtx = c; rig = null; rigNow().loops.city.g.gain.value = 1e-5; klang(rig); const roh = await c.startRendering(); [audioCtx, rig] = alt;
        const o = new OfflineAudioContext(1, roh.length, SR); let n = o.createBufferSource(); n.buffer = roh; n.start(); for (const [type, f, gain] of [['highshelf', 1500, 4], ['highpass', 38, 0], ['highpass', 450, 0], ['highpass', 450, 0]]) { const w = o.createBiquadFilter(); w.type = type; w.frequency.value = f; w.gain.value = gain; n.connect(w); n = w; } n.connect(o.destination);
        const d = (await o.startRendering()).getChannelData(0), W = SR * .4 | 0; let best = 0; for (let a = SR * .55 | 0; a + W <= d.length; a += SR * .05 | 0) { let e = 0; for (let i = a; i < a + W; i++) e += d[i] * d[i]; best = Math.max(best, e / W); } return +(10 * Math.log10(best + 1e-12) - .69).toFixed(1);
      };
      const spiele = (mood, heat) => laut(b => { const m = b.band = band14(b); m.bus.gain.value = beat14.level; for (let k = 0; k < 2; k++) for (const x of sheet14(k + 8, mood, heat)) play14(b, m, x, .7 + (k * 16 + x[1]) * sixteenth14); }, 5.6);
      const aus = { fluss: await laut(b => { b.loops.river.g.gain.value = .045 * Math.exp(-20 / 21); }), sprint: await laut(b => tread12(b, .72, 'Weg', level12(8.2))), gehen: await laut(b => tread12(b, .72, 'Weg', level12(5.9))), wache: await laut(b => tread12(b, .72, 'Weg', .34 * (1 - 5 / 16) ** 2)), signal: {}, tag: [], nacht: [await spiele('night', 0), await spiele('night', 2)] };
      for (const k of ['jump', 'dodge', 'slide', 'reset', 'flow', 'star', 'cp']) aus.signal[k] = await laut(() => cue14(k)); for (const h of [0, 1, 2, 3]) aus.tag.push(await spiele('day', h)); return aus;
    });
    t.diagnostic(JSON.stringify(l));
    for (const [k, v] of Object.entries(l.signal)) assert.ok(v > l.fluss + 2 && v < l.sprint + 6, k + ' ' + v); assert.ok(l.signal.star > l.gehen, 'Belohnung leiser als ein Schritt');
    assert.ok(l.tag.every(v => v < l.sprint - 3), 'Musik zu laut ' + l.tag); assert.ok(l.nacht.every(v => v < l.wache), 'Musik verdeckt Wachen ' + l.nacht);
    // Im Spiel, mit gestellter Uhr: Zeitpunkte liegen nie in der Vergangenheit, nach drei Sekunden Stillstand kein Schwall.
    const r = await seite.evaluate(async () => {
      change('game'); unlock(); let jetzt = 10; Object.defineProperty(audioCtx, 'currentTime', { get: () => jetzt, configurable: true }); const noten = [], alt = play14; play14 = (b, m, n, t) => { noten.push([n[0], t, jetzt]); }; const aus = {};
      const lauf = s => { noten.length = 0; for (let i = 0; i < s * 30; i++) { jetzt += 1 / 30; foley12(); } return [...new Set(noten.map(n => n[0]))].sort().join(' '); };
      aus.ohne = [lauf(4), !!rig.band]; music = true; const p = P; P = { ...p, v: 0, vx: 0, ground: true, flow: { n: 0 } }; aus.stehen = lauf(6); P = { ...P, v: 4 }; lauf(3); aus.gehen = lauf(3); P = { ...P, v: 9 }; lauf(3); aus.laufen = lauf(3); P = { ...P, flow: { n: 4 } }; lauf(3); aus.flow = lauf(12); P = { ...P, v: 0, flow: { n: 0 } }; aus.nochVoll = lauf(3); lauf(18); aus.ruhig = lauf(4);
      P = { ...P, v: 9 }; lauf(6); const vor = noten.length; lauf(1); const normal = noten.length; noten.length = 0; jetzt += 3; foley12(); aus.stau = [noten.length, normal, noten.every(n => n[1] >= n[2] - .011)]; lauf(4); aus.frueh = noten.every(n => n[1] >= n[2] - .011 && n[1] < n[2] + .36);
      const g = rig.band.duck.gain, ziele = [], echt = g.setTargetAtTime; g.setTargetAtTime = (v, t) => { ziele.push(v); return g; }; duck14(rig); aus.weicht = ziele; g.setTargetAtTime = echt; P = p;
      const gb = rig.band.bus.gain; gb.setTargetAtTime = v => { aus.pause = v; return gb; }; pause(); aus.an = rig.band.on; change('game'); noten.length = 0; foley12(); aus.wieder = [aus.pause, rig.band.on]; play14 = alt; delete gb.setTargetAtTime; delete audioCtx.currentTime; pause(); return aus;
    });
    assert.deepEqual(r.ohne, ['', false], 'ohne Auswahl entsteht nichts'); assert.equal(r.stehen, 'bell pad'); assert.equal(r.gehen, 'bass bell hat pad'); assert.equal(r.laufen, 'bass bell hat kick pad snare'); assert.equal(r.flow, 'bass bell hat kick lead pad snare');
    assert.match(r.nochVoll, /kick/); assert.equal(r.ruhig, 'bell pad'); assert.ok(r.stau[0] <= r.stau[1] && r.stau[2], 'Schwall ' + r.stau); assert.ok(r.frueh); assert.deepEqual(r.weicht, [.32, 1]); assert.deepEqual([r.an, r.wieder], [false, [.11, true]]);
    // Schalter: gemerkt, und der Lauf der Figur ist mit und ohne Musik derselbe.
    await seite.evaluate(() => { music = false; help(true); }); await seite.getByRole('button', { name: 'Ton & Spiel' }).click(); await seite.locator('#tune14').check(); assert.equal(await seite.evaluate(() => JSON.parse(localStorage.getItem(prefsKey)).music), true);
    const weg = an => seite.evaluate(an => { music = an; enterTown(3); change('game'); let s = ''; pressed.clear(); keys.add('KeyW'); keys.add('ShiftLeft'); bild(90); s = [P.x, P.y, P.s, P.phase].join(); clear(); return s; }, an); assert.equal(await weg(true), await weg(false));
    const neu = await oeffne(browser, { kontext }); assert.equal(await neu.seite.evaluate(() => music), true); await neu.schliesse();
  });
});

test('Ton kommt nach einem Anruf mit der naechsten Eingabe wieder, ein haengender Kanal wird ersetzt', async () => {
  // Nachgestellt: Safari meldet dann "interrupted", die Seite bleibt sichtbar und bekommt kein blur. Der Zustand kommt ganz
  // aus dem Test, weil Firefox auf einem Rechner ohne Tonausgabe nie "running" erreicht.
  const vorher = () => {
    const Echt = window.AudioContext; window.kanaele = []; window.sitzung = {};
    Object.defineProperty(navigator, 'audioSession', { value: window.sitzung, configurable: true });
    window.AudioContext = class extends Echt {
      constructor() { super(); this.lage = 'suspended'; this.stumm = this.haengt = false; kanaele.push(this); }
      get state() { return this.stumm ? 'interrupted' : this.lage; }
      async resume() { if (!this.haengt) { this.stumm = false; this.lage = 'running'; } }
      async suspend() { this.lage = 'suspended'; }
    };
  };
  await mit({ vorher }, async seite => {
    await seite.click('#play'); await seite.waitForFunction(() => mode === 'game' && free && audioCtx?.state === 'running');
    assert.deepEqual(await seite.evaluate(() => [kanaele.length, sitzung.type]), [1, 'ambient'], 'mischt sich mit fremder Musik');
    assert.equal(await seite.evaluate(() => { audioCtx.stumm = true; let n = 0; const alt = audioCtx.createOscillator; audioCtx.createOscillator = function () { n++; return alt.call(this); }; for (let i = 0; i < 20; i++) events('jump'); bild(3); audioCtx.createOscillator = alt; return n; }), 0, 'waehrend des Anrufs staut sich nichts');
    await seite.keyboard.press('KeyR');
    assert.deepEqual(await seite.evaluate(() => [audioCtx.state, kanaele.length, mode]), ['running', 1, 'game']);
    await seite.evaluate(() => { audioCtx.stumm = audioCtx.haengt = true; }); await seite.keyboard.press('KeyR');
    assert.deepEqual(await seite.evaluate(() => [audioCtx.state, kanaele.length]), ['interrupted', 1], 'erst abwarten');
    await seite.evaluate(() => { silent12 -= 3100; }); await seite.keyboard.press('KeyR'); await seite.waitForFunction(() => audioCtx.state === 'running');
    const neu = await seite.evaluate(() => { bild(5); return [kanaele.length, kanaele[0].stumm, rig.ctx === audioCtx, mode]; });
    assert.deepEqual(neu, [2, true, true, 'game']);
    // Gelandet ohne Ton: beim Einschalten kommt kein spaeter Aufprall. Neue Grafikart: die Aufloesung faengt voll an.
    assert.deepEqual(await seite.evaluate(() => { sound = false; events('land'); bild(2); sound = true; const spaet = landed; dyn = .625; patience = 64; fresh12(); return [spaet, dyn, patience]; }), [false, 1, 4]);
    // In der Pause bleibt es still, auch bei Eingaben.
    await seite.evaluate(() => pause()); await seite.waitForFunction(() => audioCtx.state === 'suspended'); await seite.keyboard.press('KeyR');
    assert.equal(await seite.evaluate(() => audioCtx.state), 'suspended');
  });
});

test('Im Spiel: Zwischenbilder auf schnellen Schirmen, Regler auf langsamen, Fuesse auf dem Dach', async () => {
  await mit({}, async seite => {
    const r = await seite.evaluate(() => {
      // paint13 laeuft je Bild einmal. Der Zeichner selbst laeuft mit Schatten und Leuchten mehrmals.
      const alt = paint13, orte = []; paint13 = () => { if (free) orte.push([actor.root.position.x, actor.root.position.z]); };
      enterTown(8, true); const y = townSurface(-104, 11, 5).y; P = { ...blank(), x: -104, y, s: -11, wallT: 0, safe: [-104, y, -11] }; yaw = Math.PI / 2; keys.add('KeyW'); keys.add('ShiftLeft'); bild(288, 1000 / 144); keys.clear();
      const d = orte.slice(-100).map((p, i, l) => i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0).slice(1);
      // Ein Geraet, dem Licht und volle Aufloesung zu viel sind. Die Automatik muss unter die Grenze kommen und dort bleiben.
      prefQuality = effects = 'auto'; fresh12(); const ziel = limit13() * 1000, dauer = () => Math.max(16.7, 5 + dyn * dyn * [1.1, 1.8, 2.6][level13()] * ziel); let lang = 0;
      for (let i = 0; i < 1500; i++) { const ms = dauer(); if (i > 900 && ms > ziel) lang++; bild(1, ms); } const klein = [dauer() / ziel, dyn, lang]; prefQuality = '1'; fresh12(); fitBuffer();
      const h = town.map.homes.find(h => !h.hero && !h.yard), x = h.x + h.w * .27, z = h.z + h.d * .3;
      P = { ...blank(), x, y: roofY(h, x), s: -z, wallT: 0, safe: P.safe, face: Math.PI / 2, surface: 'Dach' }; bild(60);
      const fuss = ['R', 'L'].map(n => { const f = actor.root.getObjectByName('S_FOOT_' + n).localToWorld(V(0, -.143, .077)); return f.y - townSurface(f.x, f.z, f.y + .5).y; });
      paint13 = alt; bild(1); return { schwankung: Math.max(...d) - Math.min(...d), mittel: d.reduce((a, b) => a + b) / d.length, klein, fuss, dach: P.surface };
    });
    assert.ok(r.mittel > .05 && r.schwankung < .003, JSON.stringify(r)); assert.ok(r.klein[0] < 1 && r.klein[1] < 1 && r.klein[2] < 60, 'Regler ' + r.klein); assert.equal(r.dach, 'Dach');
    for (const f of r.fuss) assert.ok(Math.abs(f) < .025, 'Sohle ' + f + ' m vom Dach');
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
      Menue: () => change('home'), Optionen: () => help(false), Steuerung: () => $('prefNav').children[1].click(), Ton: () => $('prefNav').children[2].click(), Hilfe: () => $('prefNav').children[3].click(),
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
