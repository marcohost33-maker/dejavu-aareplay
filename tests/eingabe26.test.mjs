// Zufaellige, aber wiederholbare Bedienung mit Tastatur, Fingern und Controller. Nach dem Loslassen darf nichts aktiv bleiben,
// auch nicht nach Fokusverlust, Pause, Hilfe, vertauschten Seiten oder einem verschluckten Loslassen.
//   DVA_SAAT=17 node --test tests/eingabe26.test.mjs   eine andere Folge
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(async () => { await browser?.close(); });
const SAAT = Number(process.env.DVA_SAAT || 26);

/** Laeuft im Spiel. fehler: baut einen haengenden Druck ein, den die Pruefung finden muss. */
const bediene = ({ saat, runden, ort, fehler }) => {
  let s = saat >>> 0; const zufall = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const wahl = l => l[zufall() * l.length | 0];
  draw = () => {}; paint13 = () => {}; sound = music = buzz = false; mobile = true; allowDrag = true;
  // Kuenstliche Zeiger kennt der Browser nicht. Darum steht hier nach, wer einen Finger festhaelt und seine Ereignisse bekommt.
  const halter = new Map();
  Element.prototype.setPointerCapture = function (i) { halter.set(i, this); }; Element.prototype.hasPointerCapture = function (i) { return halter.get(i) === this; };
  Element.prototype.releasePointerCapture = function (i) { halter.delete(i); this.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: i, pointerType: 'touch' })); };
  const pad = { connected: true, mapping: 'standard', index: 0, id: 'Test', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; let steckt = true;
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => (steckt ? [pad] : []) });
  if (fehler === 'taste') { const weg = keys.delete; keys.delete = c => (c === 'KeyD' ? false : weg.call(keys, c)); }
  if (fehler === 'finger') { const weg = fingers.delete; let n = 0; fingers.delete = c => (++n % 5 === 0 ? false : weg.call(fingers, c)); }
  if (fehler === 'fokus') clear = () => {};
  ort ? enterTown(ort) : begin(); P.show = 0; bild(3);
  const tasten = Object.keys(mapped), knoepfe = ['leap', 'use', 'dash', 'down', 'do18', 'grip18', 'duck18'], taste = (art, code) => window.dispatchEvent(new KeyboardEvent(art, { code, key: code, bubbles: true, cancelable: true }));
  const zeiger = (el, art, id, x = 0, y = 0) => { const b = el.getBoundingClientRect(); (halter.get(id) ?? el).dispatchEvent(new PointerEvent(art, { pointerId: id, pointerType: 'touch', button: art === 'pointerdown' ? 0 : -1, bubbles: true, cancelable: true, clientX: b.x + b.width * (.5 + x), clientY: b.y + b.height * (.5 + y) })); };
  const unten = new Set(), finger = new Map(); let id = 100, folge = []; const gesehen = {}, funde = [], bilder = { stand: 0, geprueft: 0, schritte: 0 };
  const lass = i => { const el = finger.get(i); finger.delete(i); zeiger(el, wahl(['pointerup', 'pointercancel', 'lostpointercapture']), i); halter.delete(i); };
  const ruhe = () => { for (const b of pad.buttons) b.pressed = false; pad.axes = [0, 0, 0, 0]; };
  const weiter = () => { if (mode !== 'game') change('game'); };
  const tun = {
    runter: () => { const c = wahl(tasten); unten.add(c); taste('keydown', c); return c; },
    hoch: () => { const c = wahl([...unten]); if (!c) return; unten.delete(c); taste('keyup', c); return c; },
    finger: () => { if (finger.size > 4) return; const n = wahl(knoepfe); finger.set(++id, $(n)); zeiger($(n), 'pointerdown', id); return n; },
    stick: () => { const n = wahl(['stick', 'viewStick', 'screen']); if ([...finger.values()].includes($(n))) return; finger.set(++id, $(n)); zeiger($(n), 'pointerdown', id, zufall() - .5, zufall() - .5); return n; },
    ziehen: () => { const i = wahl([...finger.keys()]); if (i) zeiger(finger.get(i), 'pointermove', i, zufall() * 2 - 1, zufall() * 2 - 1); return i; },
    heben: () => { const i = wahl([...finger.keys()]); if (i) lass(i); return i; },
    pad: () => { const n = wahl([0, 1, 2, 4, 6, 7, 10, 12, 14]); pad.buttons[n].pressed = !pad.buttons[n].pressed; return n; },
    achse: () => { const n = zufall() * 4 | 0; pad.axes[n] = wahl([0, 0, .6, -1, 1]); return n; },
    stecker: () => { steckt = !steckt; return steckt; },
    // Der Fokus geht weg, und die Tasten werden in einem anderen Fenster losgelassen: hier kommt kein keyup an.
    fokus: () => { window.dispatchEvent(new Event('blur')); if (zufall() < .7) unten.clear(); },
    versteckt: () => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); unten.clear(); bild(2); delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); },
    meta: () => { window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Meta', code: 'MetaLeft' })); unten.clear(); },
    pause: () => { if (mode === 'game') { taste('keydown', 'Escape'); taste('keyup', 'Escape'); } else weiter(); },
    hilfe: () => { if (mode === 'game') pause(); help(true); },
    belegung: () => { const n = wahl(['mirror', 'viewPad', 'allowDrag']); if (n === 'mirror') mirror = !mirror; else if (n === 'viewPad') viewPad = !viewPad; else allowDrag = !allowDrag; visualSetup(); return n; },
    drehen: () => window.dispatchEvent(new Event(wahl(['resize', 'orientationchange']))),
    weiter,
  };
  const topf = Object.entries({ runter: 9, hoch: 6, finger: 6, stick: 4, ziehen: 6, heben: 6, pad: 6, achse: 4, stecker: 1, fokus: 1, versteckt: 1, meta: 1, pause: 1, hilfe: 1, belegung: 1, drehen: 1, weiter: 3 }).flatMap(([n, z]) => Array(z).fill(n));
  const alt = sample; sample = p => { const h = alt(p); for (const k of ['jump', 'hold', 'low', 'sprint', 'act', 'dodge', 'do', 'doHold', 'grip', 'gripHold']) if (h[k]) gesehen[k] = (gesehen[k] || 0) + 1; if (h.x || h.z) gesehen.weg = (gesehen.weg || 0) + 1; return h; };
  const aktiv = () => {
    const h = heldInput || {}, l = [];
    for (const k of ['jump', 'hold', 'low', 'sprint', 'act', 'dodge', 'do', 'doHold', 'grip', 'gripHold']) if (h[k]) l.push('Eingabe ' + k);
    if (Math.hypot(h.x || 0, h.z || 0) > 1e-9) l.push('Eingabe laufen');
    if (keys.size) l.push('Tasten ' + [...keys]); if (pressed.size) l.push('Druck ' + [...pressed]); if (fingers.size) l.push('Finger ' + [...fingers.values()]);
    if (owner !== null || viewOwner !== null || drag) l.push('Stick oder Blick gehalten'); if (stick.x || stick.z || viewStick.x || viewStick.z) l.push('Stick ausgelenkt');
    if (P.toss18) l.push('Wurf offen'); if ($('touch').querySelector('.on,.held')) l.push('Taste leuchtet');
    return l;
  };
  for (let r = 0; r < runden; r++) {
    folge = []; weiter();
    for (let k = 0; k < 36; k++) { const n = wahl(topf), was = tun[n](); folge.push(n + (was === undefined ? '' : ' ' + was)); for (let i = 1 + zufall() * 4 | 0; i--;) bild(1); bilder.schritte++; }
    // Alles loslassen. Leise ist ein Schalter und kein Druck, er wird darum nur zurueckgestellt.
    for (const c of [...unten]) { unten.delete(c); taste('keyup', c); } for (const i of [...finger.keys()]) lass(i); ruhe(); steckt = true; weiter(); if (sneakLock) $('quiet').click();
    bild(3); if (mode !== 'game') { bilder.stand++; continue; }
    let l = aktiv(); if (!l.length) { bild(40); l = mode === 'game' ? aktiv() : []; if (!l.length && P.ground && !P.mode && Math.hypot(P.vx, P.v) > .5) l.push('Figur laeuft weiter'); }
    bilder.geprueft++;
    if (l.length) { funde.push(`Runde ${r}: ${l.join(', ')} nach ${folge.slice(-8).join(' > ')}`); if (fehler || funde.length > 4) break; }
  }
  return { funde, gesehen, bilder };
};

for (const [name, ort, runden] of [['Stadt', 10, 60], ['Nachtlauf', 0, 24]]) test('Nach dem Loslassen bleibt keine Aktion aktiv: ' + name, { timeout: 60_000 }, async t => {
  const a = await oeffne(browser, { breite: 844, hoehe: 390, touch: true });
  try {
    const r = await a.seite.evaluate(bediene, { saat: SAAT, runden, ort }); t.diagnostic(JSON.stringify({ ...r.bilder, ...r.gesehen }));
    assert.deepEqual(r.funde, [], `Saat ${SAAT}`); assert.deepEqual(a.probleme, []);
    // Ohne wirkliche Eingaben waere das Ergebnis wertlos.
    assert(r.bilder.geprueft >= runden * .9, 'zu wenig gepruefte Runden: ' + JSON.stringify(r.bilder));
    for (const k of ['jump', 'hold', 'low', 'sprint', 'act', 'dodge', 'do', 'doHold', 'grip', 'gripHold', 'weg']) assert(r.gesehen[k] > 3, `${k} kam kaum vor: ${r.gesehen[k]}`);
  } finally { await a.schliesse(); }
});

test('Gegenprobe: ein eingebauter haengender Druck wird gefunden', { timeout: 60_000 }, async t => {
  for (const [fehler, muster] of [['taste', /Tasten KeyD/], ['finger', /Finger /], ['fokus', /Tasten |Stick /]]) {
    const a = await oeffne(browser, { breite: 844, hoehe: 390, touch: true });
    try { const r = await a.seite.evaluate(bediene, { saat: SAAT, runden: 40, ort: 10, fehler }); t.diagnostic(fehler + ': ' + r.funde[0]); assert(r.funde.some(f => muster.test(f)), fehler + ' blieb unentdeckt: ' + r.funde); } finally { await a.schliesse(); }
  }
});
