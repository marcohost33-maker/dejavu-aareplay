// Aktionstaste: Ziele waehlen, werfen, Laerm machen, klingeln, Licht loeschen, hinsetzen.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { rechne, STADT, BLICK } from './laden.mjs';
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'grip', 'swim', 'jobs', 'chase', 'toss', 'folk', 'deal'];
// Vierundzwanzig Laternen am Ufer wie im Spiel, der Halter darf fehlen.
const vorspann = "let mode='game',writing=null,mobile=false,calm=false,clock=0;const key13=n=>n;const worte=[],toene=[];function did13(){}" + BLICK + `
 function stadt(){events=k=>toene.push(k);saveInk=()=>{};say=t=>worte.push(t);const m=aareSource(()=>{}),l=[];for(let i=0;i<48;i++){const z=-290+i*12.4;l.push([m.flow(z)-m.half(z)-5,z,null])}
  town={map:m,lampPosts:l};townIndex(m);night=null;cans13=golden13.map(([name,x,z],i)=>({name,x,z,i,y:townSurface(x,z)?.y??0}));resetCans18();aim18=offer18=null;worte.length=toene.length=0;bag.hp=100;bag.paint=5}
 const boden=(x,z,h=1.2)=>townSurface(x,z,town.map.ground(x,z)+h)?.y??town.map.ground(x,z);
 function stell(x,z,mehr={}){P={...blank(),x,s:-z,y:boden(x,z),wallT:0,ground:true,safe:[x,0,z],...mehr}}
 function lauf(n,i={}){for(let k=0;k<n;k++)exploreStep(i)}`;

test('Werfen: die Vorschau trifft, die Weite folgt dem Blick, knapp neben dem Kuebel hilft das Spiel, weit daneben nicht', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = { n: 0, ab: 0, weit: [], kuebel: [] };
    for (let k = 0; k < 60; k++) {
      const h = town.map.homes[k * 2], x = h.x + h.w / 2 + 3, z = h.z + (k % 5) * 2; if (blockTown(x, z, boden(x, z), 1.9)) continue; stell(x, z); yaw = k * .7; pitch = .1 + (k % 6) * .1;
      const v = aimAt18(P), c = toss18go(P); let q = ''; for (let i = 0; i < 400 && !q; i++) q = fly18(c); aus.n++; aus.ab = Math.max(aus.ab, Math.hypot(c.x - v.x, c.y - v.y, c.z - v.z)); if (q !== v.h) aus.ab = 99;
    }
    resetCans18(); const X = 222, Z = -240; for (const p of [.09, .4, .9]) { stell(X, Z); yaw = 0; pitch = p; const c = throw18(P); let q = ''; const bins = bins18; bins18 = []; for (let i = 0; i < 400 && !q; i++) q = fly18(c); bins18 = bins; aus.weit.push(Math.hypot(c.x - X, c.z - Z)); }
    // Vor jedem Kuebel acht Meter weit, mit wachsendem Fehler im Blick. Von Norden stehen Laterne und Bank in der Flugbahn.
    for (const f of [0, .05, .3]) { let gut = 0, n = 0; for (const b of bins18) for (const w of [0, 1.57, 4.71]) { const x = b.x + 8 * Math.sin(w), z = b.z + 8 * Math.cos(w); if (wet16(x, z) || blockTown(x, z, boden(x, z), 1.9)) continue; stell(x, z); yaw = Math.atan2(b.x - x, z - b.z) + f; let best = 9, q = ''; for (let p = .1; p < .9; p += .02) { pitch = p; const c = throw18(P); q = ''; for (let i = 0; i < 400 && !q; i++) q = fly18(c); if (q === 'kuebel') { best = p; break; } } n++; gut += best < 9; } aus.kuebel.push(gut / n); }
    return aus;
  }, { vorspann });
  assert.ok(r.n > 30 && r.ab < 1e-9, JSON.stringify(r)); assert.ok(r.weit[0] > 14 && r.weit[0] < 22 && r.weit[1] < r.weit[0] - 3 && r.weit[2] > 3 && r.weit[2] < 6.5, 'Weiten ' + r.weit);
  assert.ok(r.kuebel[0] > .9 && r.kuebel[1] > .9, 'Treffer ' + r.kuebel); assert.equal(r.kuebel[2], 0, 'ein klarer Fehlwurf bleibt einer');
});

test('Dosen: halten zielt, loslassen wirft, am Tag geht keine verloren, nachts schon, liegende lassen sich aufheben', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = {}, b = bins18[0], f = b.x < town.map.flow(b.z) ? -1 : 1; stell(b.x + f * 7, b.z); yaw = f > 0 ? -PI / 2 : PI / 2;
    for (pitch = .1; pitch < .9 && aimAt18(P).h !== 'kuebel'; pitch += .01); exploreStep({ do: true, doHold: true }); lauf(30, { doHold: true }); aus.zielt = [!!P.toss18, stock18, cans18.length];
    lauf(1); aus.geworfen = [!!P.toss18, stock18, cans18.length]; lauf(160); aus.treffer = [stock18, cans18.length, bag.paint, visits.has('Volltreffer'), toene.includes('bin')];
    // Sprung und Tief brechen das Zielen ab, ohne zu werfen.
    aus.abbruch = [{ jump: true }, { low: true }].map(i => { stell(b.x + f * 7, b.z); exploreStep({ do: true, doHold: true }); lauf(5, { doHold: true }); exploreStep({ doHold: true, ...i }); lauf(3, { doHold: true }); lauf(5); return stock18; });
    // Auf die Wiese werfen, hingehen, aufheben.
    stell(b.x + f * 16, b.z); yaw = f > 0 ? PI / 2 : -PI / 2; pitch = .75; exploreStep({ do: true }); lauf(300); const c = cans18[0]; aus.liegt = !!c?.rest; stell(c.x + .5, c.z); P.face = -PI / 2; lauf(7); aus.nimm = deed18(aim18)?.name; exploreStep({ do: true }); aus.zurueck = [stock18, cans18.length];
    // In die Aare: am Tag ist die Dose wieder da, nachts fehlt sie.
    const wurf = () => { const z = 100, x = town.map.flow(z) - town.map.half(z) - 1; stell(x, z); yaw = PI / 2; pitch = .3; exploreStep({}); P.toss18 = { t: 1 }; exploreStep({}); lauf(200); return stock18; };
    aus.tag = wurf(); night = { guards: [], view: false }; aus.nacht = wurf(); night = null; resetCans18(); aus.neu = stock18;
    // Ohne Dose geschieht nichts als ein Hinweis, im Zeitlauf gar nichts.
    stock18 = 0; stell(b.x + f * 16, b.z); worte.length = 0; exploreStep({ do: true, doHold: true }); aus.leer = [!!P.toss18, worte.length]; stock18 = 3; stell(b.x + f * 16, b.z, { race: { id: 0, ticks: 0, splits: [] } }); exploreStep({ do: true, doHold: true }); lauf(9); aus.rennen = [!!P.toss18, stock18]; return aus;
  }, { vorspann });
  assert.deepEqual(r.zielt, [true, 3, 0]); assert.deepEqual(r.geworfen, [false, 2, 1]); assert.deepEqual(r.treffer, [3, 0, 6, true, true]); assert.deepEqual(r.abbruch, [3, 3]);
  assert.equal(r.liegt, true); assert.equal(r.nimm, 'Nehmen'); assert.deepEqual(r.zurueck, [3, 0]); assert.deepEqual([r.tag, r.nacht, r.neu], [3, 2, 3]); assert.deepEqual(r.leer, [false, 1]); assert.deepEqual(r.rennen, [false, 3]);
});

test('Laerm: wer ihn hoert, schaut nach, wer jagt oder funkt, bleibt dabei, hinter dem Haus hoert man weniger weit', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = {}, neu = () => { night = { guards: officers10(), view: false }; return night.guards; }; let [a, b] = neu(); const ort = d => { const x = a.x + d, z = a.z; return [x, z]; };
    aus.nah = who18(noise18(...ort(9), 15)); aus.auftrag = [!!a.order?.light, Math.hypot(a.order.x - a.x, a.order.z - a.z)]; aus.nochmal = who18(noise18(...ort(7), 15)); aus.folgt = Math.hypot(a.order.x - a.x, a.order.z - a.z);
    [a, b] = neu(); aus.fern = noise18(a.x - 40, a.z, 15).length; aus.ruhig = !a.order && !b.order;
    aus.beschaeftigt = ['call', 'hunt', 'seen'].map(k => { [a, b] = neu(); a[k] = b[k] = { t: 0 }; return noise18(...ort(9), 15).length; }); [a, b] = neu(); a.order = { x: 0, z: 0 }; b.order = { x: 0, z: 0 }; aus.funk = noise18(...ort(9), 15).length;
    // Derselbe Abstand, einmal frei und einmal mit einem Haus dazwischen.
    const h = town.map.homes.find(h => h.d > 8 && h.d < 11 && !h.hero && !h.yard), probe = (gx, gz, x, z) => { night = { guards: [{ ...a, order: null, watch: 0, x: gx, z: gz }], view: false }; return !!noise18(x, z, 15).length; }, d = h.d / 2 + 1.5, weit = 2 * d; aus.haus = [weit, probe(h.x, h.z - d, h.x, h.z + d)]; aus.frei = probe(h.x + h.w / 2 + 2, h.z - d, h.x + h.w / 2 + 2, h.z + d);
    neu().forEach(g => Object.assign(g, { watch: 0, x: 222, z: -240 })); aus.beide = who18(noise18(224, -240, 15)); neu(); night.view = true; aus.schluss = noise18(...ort(9), 15).length; night = null; aus.tag = noise18(0, 0, 99).length; return aus;
  }, { vorspann });
  assert.equal(r.nah, 'Security schaut nach'); assert.equal(r.auftrag[0], true); assert.ok(Math.abs(r.auftrag[1] - 9) < .01); assert.equal(r.nochmal, 'Security schaut nach'); assert.ok(Math.abs(r.folgt - 7) < .01, 'das neueste Geraeusch zaehlt');
  assert.equal(r.fern, 0); assert.equal(r.ruhig, true); assert.deepEqual(r.beschaeftigt, [0, 0, 0]); assert.equal(r.funk, 0); assert.ok(r.haus[0] > 10.5 && r.haus[0] < 15, 'Abstand ' + r.haus[0]); assert.equal(r.haus[1], false); assert.equal(r.frei, true); assert.equal(r.schluss, 0); assert.equal(r.tag, 0); assert.equal(r.beide, 'Zwei Streifen schauen nach');
});

test('Ziel: Blick entscheidet, das gewaehlte bleibt, Menschen gehen vor, nachts stehen keine da, an 143 Tueren kann man klingeln', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = {}, doors = deals18.filter(q => q.kind === 'tuer'); aus.tueren = doors.length; let gut = 0; for (const q of doors) { stell(q.x + .15, q.z + .7, { y: q.y, face: PI }); if (choose18(P) === q && !blockTown(P.x, -P.s, P.y, 1.89, .1)) gut++; } aus.klingeln = gut;
    // Zwei gleich weite Ziele links und rechts: der Blick waehlt, und ein kleiner Schwenk aendert nichts.
    const alt = deals18, q = (x, kind = 'lampe', i = 0) => ({ kind, i, x, z: 190, y: boden(40, 190), r: 1.6, top: 2, name: 'Nia' }), L = q(39), R = q(41); deals18 = [L, R]; stell(40, 190, { face: PI / 2 }); aus.rechts = choose18(P) === R; P.face = -PI / 2; aus.links = choose18(P) === L; aim18 = L; P.face = .1; aus.bleibt = choose18(P) === L; aim18 = null; aus.ohne = choose18(P) === R;
    aim18 = null; const M = q(39, 'mensch'), T = q(41); deals18 = [M, T]; P.face = 0; aus.mensch = choose18(P) === M; night = { guards: [] }; aus.nacht = choose18(P) === T; night = null; deals18 = [T, M]; aus.mensch &&= choose18(P) === M; night = { guards: [] }; aus.wand = [blockTown(39, 190, boden(39, 190), 1.8)]; night = null; T.y += 2; M.y += 2; aus.oben = choose18(P); deals18 = alt;
    // Kein Ziel in der Luft, im Zeitlauf oder an der Wand.
    const d = doors[20]; aus.nie = [{ ground: false }, { race: {} }, { mode: 'climb' }].map(m => { stell(d.x, d.z + .7, { y: d.y, face: PI, ...m }); return choose18(P); });
    // Menschen sind am Tag fest, nachts nicht da und nie im Weg der Kamera.
    const n = people18[0], fest = c => blockTown(n.x + .1, n.z, n.y + .5, 1.2, .23, c); aus.koerper = [fest(), fest(true), blockTown(n.x, n.z, n.y + 1.9, .5, .2)]; night = { guards: [] }; aus.koerper.push(fest()); night = null; return aus;
  }, { vorspann });
  assert.ok(r.tueren >= 140 && r.klingeln === r.tueren, r.klingeln + ' von ' + r.tueren); assert.deepEqual([r.rechts, r.links, r.bleibt, r.ohne, r.mensch, r.nacht, r.oben], [true, true, true, true, true, true, null]); assert.deepEqual(r.nie, [null, null, null]); assert.deepEqual(r.koerper, [true, false, false, false]);
});

test('Klingel, Laterne, Bank: je Nacht einmal, ohne Licht ist es dunkel, wer sitzt, erholt sich und steht wieder frei', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = {}, d = deals18.filter(q => q.kind === 'tuer')[20]; ring18(d); aus.wort = worte.at(-1); ring18(d); aus.zweimal = worte.at(-1); lauf(1); const w = d.wait; stell(222, -240); lauf(120); aus.pause = w - d.wait;
    // Wer oben auf dem Dach etwas liegen hat, sagt es.
    const c = golden13.map(g => [deals18.filter(q => q.kind === 'tuer').find(q => Math.hypot(q.x - g[1], q.z - g[2]) < 11), g]).find(([q]) => q && nextGold13(q.x, q.z).y - q.y > 3)?.[0]; if (c) { c.wait = 0; ring18(c); aus.dach = worte.at(-1); }
    night = { guards: officers10(), view: false }; aus.vorher = !!deed18(d); d.wait = 0; ring18(d); aus.nacht = worte.at(-1); aus.nachher = [deed18(d)?.done];
    // Gleich nochmals gedrueckt: Es bleibt still, und es fliegt auch keine Dose.
    stell(d.x + .1, d.z + .6, { face: PI }); lauf(12); const vor = toene.length; exploreStep({ do: true }); lauf(9); aus.still = [worte.at(-1), stock18, toene.length - vor]; lauf(600); aus.nachher.push(deed18(d));
    // Eine Laterne, die ausgeht, faellt auf, aber nur einmal.
    const L = deals18.find(q => q.kind === 'lampe' && q.i === 12); night = { guards: [{ ...officers10()[0], x: L.x - 9, z: L.z, order: null, watch: 0 }], view: false }; stell(L.x - .8, L.z, { face: PI / 2 }); lauf(6); aus.licht0 = [aim18 === L && deed18(L).text];
    for (let k = 0; k < 3; k++) { act18(P, L); aus.licht0.push(!!night.guards[0].order, deed18(L).text); Object.assign(night.guards[0], { order: null, watch: 0 }); } allLamps18(); night = null;
    // Laterne: vorher hell, dann dunkel, eine zweite daneben macht wieder hell, auf dem Dach gilt nichts davon.
    const l = lamps18[20], x = l[0] + 2, z = l[1], y = boden(x, z); aus.licht = [dark17(x, z, y)]; switch18(20, true); aus.licht.push(dark17(x, z, y), dark17(x + 6, z, y), dark17(x, z, y + 5)); lamps18.push([x + 3, z, null]); aus.licht.push(dark17(x, z, y)); lamps18.pop(); aus.name = deed18(deals18.find(q => q.kind === 'lampe' && q.i === 20)).name; allLamps18(); aus.licht.push(dark17(x, z, y));
    // Jede Bank: hinsetzen, erholen, aufstehen.
    aus.bank = []; for (const q of deals18.filter(q => q.kind === 'bank')) { const s = q.seat; stell(s.ox, s.oz ?? s.z, { face: s.face + PI }); bag.hp = 140; P.ticks = 5; lauf(1); if (aim18?.kind !== 'bank') { aus.bank.push('kein Ziel ' + q.i + aim18?.kind); continue; } exploreStep({ do: true }); lauf(60); const sitzt = P.mode; lauf(200); const hp = bag.hp; exploreStep({ x: 1 }); lauf(20);
      const fest = blockTown(P.x, -P.s, P.y, 1.89, .1), stand = P.ground && !P.mode && Math.abs(P.y - boden(P.x, -P.s)) < .08 && P.y < s.y - .3; if (sitzt !== 'sit' || hp !== 160 || fest || !stand) aus.bank.push([q.i, sitzt, hp, fest, stand, P.y, boden(P.x, -P.s)].join('/')); }
    aus.baenke = deals18.filter(q => q.kind === 'bank').length; aus.kuebel = bins18.every(b => blockTown(b.x, b.z, b.y, 1.8)); return aus;
  }, { vorspann });
  assert.match(r.wort, /^Nr\. \d+ {2}· {2}\S/); assert.match(r.zweimal, /schon wieder|Hauswart/i); assert.ok(Math.abs(r.pause - 1) < .02, 'Pause ' + r.pause); if (r.dach) assert.match(r.dach, /Goldenes/);
  assert.equal(r.vorher, true); assert.match(r.nacht, /Ding, dong/); assert.deepEqual(r.nachher, [true, null]); assert.deepEqual(r.still, ['Hier hast du schon geklingelt', 3, 0]); assert.deepEqual(r.licht0, ['Licht aus lockt Streifen her', true, 'Laterne einschalten', false, 'Laterne aus gibt Schatten', false, 'Laterne einschalten']); assert.deepEqual(r.licht, [false, true, false, false, false, false]); assert.equal(r.name, 'Licht an');
  assert.deepEqual(r.bank, []); assert.ok(r.baenke >= 24, 'Plaetze ' + r.baenke); assert.equal(r.kuebel, true);
});

test('Laerm: wer unterwegs nochmals etwas hoert, findet trotzdem auf seine Runde zurueck, in jeder Nacht', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = { n: 0, weg: [] }, leer = { x: 300, y: 40, s: 0, vx: 0, v: 0, ground: true, low: true }, geh = (g, sek) => { for (let k = 0; k < sek * 20; k++) sense10(g, leer, 6 * H); };
    let saat = 5; const z = () => (saat = saat * 16807 % 2147483647) / 2147483647;
    for (const post of posts14) for (const nr of [0, 1]) for (let v = 0; v < 12; v++) {
      night = { guards: post.guards(), view: false }; const g = night.guards = [night.guards[nr]].flat(), w = g[0]; geh(w, z() * 30);
      for (let m = 0; m < 5; m++) { let x, y, k = 0; do { const a = z() * 6.28, d = 6 + z() * 8.5; x = w.x + d * Math.sin(a); y = w.z + d * Math.cos(a); } while (!walk9(x, y, .3) && k++ < 40); noise18(x, y, 15); geh(w, 3 + z() * 5); }
      let k = 0; for (; k < 100 && w.path; k++) geh(w, 2); const p = [w.x, w.z]; let weg = 0; for (let k = 0; k < 20; k++) { geh(w, 1); weg = Math.max(weg, Math.hypot(w.x - p[0], w.z - p[1])); } aus.n++; if (w.path || weg < 1) aus.weg.push([post.key, nr, v, weg]);
    }
    night = null; return aus;
  }, { vorspann });
  assert.equal(r.n, 120); assert.deepEqual(r.weg, []);
});

test('Aktion: wer auf jemandem landet, kommt weg, wer greift oder sitzt, zielt nicht mehr', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = { fest: [], drin: [] };
    for (const q of people18) for (let k = 0; k < 9; k++) { const a = k * .7, d = k * .03; stell(q.x + d * Math.sin(a), q.z + d * Math.cos(a), { y: q.y + 3, ground: false, vy: -2 }); lauf(150); const x = P.x, s = P.s; if (Math.hypot(P.x - q.x, -P.s - q.z) < .24) aus.drin.push(q.id + k); let weg = 0; for (const [X, Z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { P.x = x; P.s = s; P.vx = P.v = 0; lauf(60, { x: X, z: Z }); weg = Math.max(weg, Math.hypot(P.x - x, P.s - s)); } if (weg < 1) aus.fest.push(q.id + k); }
    // Dasselbe auf jedem Kamin und jeder Laterne.
    const falle = (n, x, z, y) => { bag.hp = 100; P = { ...blank(), x, s: -z, y, vy: -3, ground: false, wallT: 0, safe: [x, y, -z] }; lauf(240); if (P.ground && blockTown(P.x, -P.s, P.y, 1.4, 0)) aus.fest.push(n); };
    aus.kamine = 0; for (const h of town.map.homes) if (!h.annex && !h.yard) for (const [a, b] of [[0, 0], [.3, 0], [-.4, -.3]]) { aus.kamine++; falle('Kamin ' + h.id, h.x + h.w * .24 + a, h.z - h.d * .205 + b, h.edgeY + h.rise + 2.5); } for (const [x, z] of lamps18) if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !blockTown(x + a, z + b, boden(x, z), 1.89))) falle('Laterne', x + .05, z, town.map.ground(x, z) + 6);
    const h = town.map.homes.find(h => h.id === 20), x = h.x + h.w / 2 + .6, z = h.z + 2; stell(x, z, { face: -PI / 2 }); yaw = -PI / 2; exploreStep({ do: true, doHold: true }); lauf(3, { doHold: true }); aus.zielt = !!P.toss18; exploreStep({ grip: true, gripHold: true, doHold: true }); lauf(400, { gripHold: true }); aus.oben = [P.mode, P.surface, !!P.toss18, stock18];
    const b = deals18.find(q => q.kind === 'bank'), s = b.seat; stell(s.ox, s.oz ?? s.z, { face: s.face + PI }); P.flow = undefined; bag.hp = 100; lauf(1); link13(P, 'Hochzug', 40); lauf(12); const uhr = P.flow.t, gesehen = visits.size; exploreStep({ do: true }); lauf(1); aus.sitzt = [P.mode, !aim18, word18(), names18(P).up, !!P.hand18, visits.size - gesehen]; lauf(120); aus.uhr = uhr - P.flow.t;
    // Volle Taschen bekommen nichts dazu, und die erste Meldung nennt die Entdeckung.
    aus.wort = [5, 12].map(n => { bag.paint = n; cans18 = [{ x: bins18[0].x, z: bins18[0].z, y: bins18[0].y + 1, vx: 0, vy: -3, vz: 0, hits: 0, age: 0 }]; stock18 = 2; stell(222, -240); lauf(30); return [worte.at(-1), bag.paint]; }); return aus;
  }, { vorspann });
  assert.deepEqual(r.drin, []); assert.deepEqual(r.fest, []); assert.ok(r.kamine > 400); assert.equal(r.zielt, true); assert.deepEqual(r.oben, ['', 'Dach', false, 3]);
  assert.deepEqual(r.sitzt, ['sit', true, 'Pause  ·  Loslaufen steht auf', 'Weiter', false, 0]); assert.ok(r.uhr > .9, 'Flow laeuft weiter ab ' + r.uhr);
  assert.match(r.wort[0][0], /^Entdeckt .+Volltreffer.+\+1 Farbe$/); assert.equal(r.wort[0][1], 6); assert.deepEqual(r.wort[1], ['Volltreffer!', 12]);
});

test('Entdeckungen: jeder Name im Quelltext steht in der Liste und hat einen Tipp, sonst gaelte der Spielstand als beschaedigt', () => {
  const ordner = new URL('../../quelle/', import.meta.url), text = readdirSync(ordner).filter(n => n.endsWith('.js') && !n.startsWith('three')).map(n => readFileSync(new URL(n, ordner), 'utf8')).join('\n');
  const namen = [...text.matchAll(/\bvisit\('([^']+)'\)/g)].map(m => m[1]); assert.ok(namen.length >= 12, 'gefunden ' + namen.length);
  const r = rechne(MODULE, () => ({ liste: found16, tipps: Object.keys(tips18) }), { vorspann }); assert.deepEqual(namen.filter(n => !r.liste.includes(n)), []); assert.deepEqual(r.liste.filter(n => !r.tipps.includes(n)), []);
});
