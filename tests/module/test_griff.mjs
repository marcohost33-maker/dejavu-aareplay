// Klettern und Halten auf einer eigenen Taste: Sie greift, was vor der Figur liegt, haelt fest und steigt nur, solange sie gedrueckt ist.
import test from 'node:test'; import assert from 'node:assert/strict';
import { rechne, STADT, BLICK } from './laden.mjs';
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'grip', 'swim', 'jobs', 'chase'];
const vorspann = "let mode='game',writing=null,mobile=false;" + BLICK + `
 function stadt(){events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null}
 function stell(x,z,y,mehr={}){P={...blank(),x,s:-z,y,wallT:0,ground:true,safe:[x,y,z],...mehr};bag.hp=100}
 function lauf(n,i={}){for(let k=0;k<n;k++)exploreStep(i)}`;

test('Griff: Tippen greift an jeder Hauswand und haelt, Halten steigt bis aufs Dach', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = { n: 0, tippen: 0, haelt: 0, oben: 0, markise: 0, zeit: [], fehl: [] };
    for (const h of town.map.homes) if (!h.yard && h.id % 3 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = h.x + a * (h.w / 2 + .75) + (b ? h.w * .23 : 0), z = h.z + b * (h.d / 2 + .75) + (a ? h.d * .2 : 0), g = townSurface(x, z, h.Y + 1.3); if (!g || g.house || blockTown(x, z, g.y, 1.9, .25)) continue;
      const setz = () => stell(x, z, g.y, { face: Math.atan2(-a, -b) }); setz(); const w = wallAt(x, z, g.y); if (w && covered17(w, P)) { aus.markise += !hands18(P); continue; } aus.n++;
      exploreStep({ grip: true }); if (P.mode) { aus.tippen++; lauf(420); const y = P.y; lauf(60); if (P.mode && Math.abs(P.y - y) < .02) aus.haelt++; }
      setz(); let k = 0; for (; k < 720 && !(P.ground && !P.mode && P.y > g.y + 2); k++) exploreStep({ grip: k === 0, gripHold: true });
      if (k < 720) { aus.oben++; aus.zeit.push(k / 120); } else aus.fehl.push([h.id, a, b, P.mode]);
    }
    // Unter jeder Markise, die vor einer Wand haengt, verspricht die Taste nichts.
    aus.unter = [0, 0]; for (const c of cloths17) { const x = c.wall + c.n * .6, y = townSurface(x, c.z, c.Y + 1.3)?.y; if (y == null) continue; stell(x, c.z, y, { face: Math.atan2(-c.n, 0) }); const w = wallAt(x, c.z, y); if (!w) continue; aus.unter[0]++; if (hands18(P)?.way === 'wand') aus.unter[1]++; }
    aus.zeit.sort((a, b) => a - b); aus.median = aus.zeit[aus.zeit.length >> 1]; delete aus.zeit; return aus;
  }, { vorspann });
  assert.ok(r.n > 150, JSON.stringify(r)); assert.deepEqual([r.tippen, r.haelt, r.oben], [r.n, r.n, r.n], JSON.stringify(r)); assert.ok(r.median < 3, 'Median ' + r.median); assert.ok(r.unter[0] >= 10 && r.unter[1] === 0, 'unter Markisen ' + r.unter);
});

test('Griff: auf Kisten, Staemme, Mauern und Baenke in einem Zug, aber nie durch etwas darueber', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = { n: 0, oben: 0, ruck: 0, art: {}, fehl: [] };
    for (const t of town.map.tops) for (const s of [-1, 1]) {
      const d = t.b + .45, x = t.x - t.s * d * s, z = t.z + t.c * d * s, g = townSurface(x, z, town.map.ground(x, z) + .5); if (!g || blockTown(x, z, g.y, 1.9, .2) || t.y - g.y < .34 || t.y - g.y > 2.15) continue;
      stell(x, z, g.y, { face: Math.atan2(t.s * s, -t.c * s) }); const l = hands18(P); if (l?.way !== 'kante') { aus.fehl.push(t.kind); continue; }
      aus.n++; aus.art[t.kind] = 1; exploreStep({ grip: true }); if (P.mode !== 'mantle') continue; let alt = [P.x, P.y, P.s];
      for (let k = 0; k < 120; k++) { exploreStep({}); if (Math.hypot(P.x - alt[0], P.y - alt[1], P.s - alt[2]) > .12) aus.ruck++; alt = [P.x, P.y, P.s]; }
      if (P.ground && !P.mode && Math.abs(P.y - l.l.y) < .05 && !blockTown(P.x, -P.s, P.y, 1.89, .1)) aus.oben++;
    }
    // Eine Stufe und eine Boeschung gehoeren zum Gehen, was hoeher liegt als die Haende, bleibt oben.
    const frei = []; for (const [x, z] of [[-129.6, 86.9], [-60, 140], [-88, 72]]) { const g = townSurface(x, z, town.map.ground(x, z) + 1); stell(x, z, g.y, { face: .4 }); frei.push(ledge18(P, .39, .92)); }
    return { ...aus, frei };
  }, { vorspann });
  assert.ok(r.n >= 100, JSON.stringify(r)); assert.equal(r.oben, r.n); assert.equal(r.ruck, 0); assert.deepEqual(Object.keys(r.art).sort(), ['bank', 'holz', 'kiste', 'mauer', 'stamm', 'stroh']);
  assert.ok(r.fehl.every(k => k === 'stroh') && r.fehl.length <= 12, 'nur unter hohem Stroh bleibt kein Platz: ' + r.fehl); assert.deepEqual(r.frei, [null, null, null]);
});

test('Griff: Stange und Drahtseil im Sprung, aus der Aare ans Ufer, im Lauf nur nach vorn, Tief hat Vorrang', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = {};
    aus.stange = bars17.slice(2).map(b => { const u = b.len / 2, x = b.x0 + b.ax * u, z = b.z0 + b.az * u; stell(x, z, townSurface(x, z, b.y - 1).y); exploreStep({ grip: true, gripHold: true }); for (let k = 0; k < 90 && P.mode !== 'bar'; k++) exploreStep({ gripHold: true }); return P.mode; });
    aus.seil = cables16.map(w => { const X = w.a[0] - w.dx * .7, Z = w.a[2] - w.dz * .7, g = townSurface(X, Z, w.a[1] + 1); if (!g) return 'kein Boden'; stell(X, Z, g.y, { face: Math.atan2(w.dx, w.dz) }); exploreStep({ grip: true, gripHold: true }); for (let k = 0; k < 90 && P.mode !== 'wire'; k++) exploreStep({ gripHold: true }); return P.mode || hands18(P)?.way || 'nichts'; });
    // Rund um den Schwimmer ist das Ufer in Reichweite: Tippen genuegt, Halten sucht es selbst.
    aus.ufer = []; for (let z = -300; z < 300; z += 61) for (const s of [-1, 1]) { let x = town.map.flow(z); if (!wet16(x, z)) continue; while (wet16(x + s * 1.1, z)) x += s * .1; stell(x, z, river16.top - .4, { ground: false, vy: -1 }); lauf(60); if (P.mode !== 'swim') continue; const nah = nearBank18(P); for (let k = 0; k < 120 && P.mode === 'swim'; k++) exploreStep({ gripHold: true }); aus.ufer.push(nah && P.mode === 'shore'); }
    // An einer Wand entlang: gehalten greift die Taste nicht zur Seite, ein Tippen schon.
    const h = town.map.homes.find(h => h.id === 20), x = h.x + h.w / 2 + .6, z = h.z + 2, y = townSurface(x, z, h.Y + 1.3).y, setz = f => stell(x, z, y, { face: f });
    setz(PI); lauf(8, { z: 1, gripHold: true }); aus.entlang = P.mode; setz(PI); exploreStep({ z: 1, grip: true }); aus.tippen = P.mode;
    setz(-PI / 2); exploreStep({ grip: true, low: true }); aus.tief = P.mode; setz(-PI / 2); P.grab18 = 0; exploreStep({}); aus.nichts = P.mode;
    // Ein wenig zu frueh gedrueckt zaehlt noch.
    stell(x + 1.35, z, y, { face: -PI / 2 }); exploreStep({ x: -1, grip: true }); aus.frueh = [P.mode]; lauf(30, { x: -1 }); aus.frueh.push(P.mode);
    // Im Zeitlauf nur, was mit Sprung auch ginge: keine Kisten, kein Rohr.
    const k = town.map.tops.find(t => t.kind === 'kiste'), kx = k.x - k.s * (k.b + .45), kz = k.z + k.c * (k.b + .45), kg = townSurface(kx, kz, town.map.ground(kx, kz) + .5); stell(kx, kz, kg.y, { face: Math.atan2(k.s, -k.c), race: { id: 0, ticks: 0, splits: [] } }); aus.rennen = hands18(P)?.way || '';
    const q = pipes17.find(q => q.h.id === 143), [px, pz] = placeWall(q.w, q.w.u, .7), pg = townSurface(px, pz, q.h.Y + 1.3); stell(px, pz, pg.y, { face: Math.atan2(-q.w.nx, -q.w.nz) }); aus.rohr = hands18(P)?.way; P.race = { id: 0, ticks: 0, splits: [] }; aus.rohrRennen = hands18(P)?.way; return aus;
  }, { vorspann });
  assert.deepEqual(r.stange, ['bar', 'bar', 'bar', 'bar']); assert.deepEqual(r.seil, ['wire', 'wire', 'wire', 'wire']); assert.ok(r.ufer.length >= 8 && r.ufer.every(Boolean), 'Ufer ' + r.ufer);
  assert.equal(r.entlang, ''); assert.equal(r.tippen, 'climb'); assert.equal(r.tief, ''); assert.equal(r.nichts, ''); assert.deepEqual(r.frueh, ['', 'climb']);
  assert.equal(r.rennen, ''); assert.equal(r.rohr, 'rohr'); assert.equal(r.rohrRennen, 'wand');
});

test('Griff: am Rohr und an der Kante haelt Loslassen fest, Druecken steigt, die Tasten nennen, was sie tun', () => {
  const r = rechne(MODULE, () => {
    stadt(); const aus = {}, q = pipes17.find(q => q.h.id === 143), [x, z] = placeWall(q.w, q.w.u, .7), y = townSurface(x, z, q.h.Y + 1.3).y; stell(x, z, y, { face: Math.atan2(-q.w.nx, -q.w.nz) }); aus.namen = [names18(P)];
    exploreStep({ grip: true }); lauf(60); const a = P.y; aus.rohr = [P.mode]; lauf(60); aus.still = Math.abs(P.y - a) < .02; aus.namen.push(names18(P)); lauf(40, { gripHold: true }); aus.steigt = P.y - a;
    const h = town.map.homes.find(h => h.id === 20), X = h.x + h.w / 2 + .6, Z = h.z + 2; stell(X, Z, townSurface(X, Z, h.Y + 1.3).y, { face: -PI / 2 }); exploreStep({ grip: true }); aus.namen.push(names18(P)); lauf(480); aus.kante = P.mode; aus.namen.push(names18(P)); exploreStep({ grip: true }); lauf(150); aus.dach = P.ground && P.surface;
    stell(X + 5, Z, townSurface(X + 5, Z, h.Y + 2).y); P.v = 6; aus.namen.push(names18(P)); P.v = 4.6; aus.namen.push(names18(P)); P.v = 2; aus.namen.push(names18(P)); return aus;
  }, { vorspann });
  assert.deepEqual(r.rohr, ['pipe']); assert.equal(r.still, true); assert.ok(r.steigt > .5, 'steigt ' + r.steigt); assert.equal(r.kante, 'hang'); assert.equal(r.dach, 'Dach');
  assert.deepEqual(r.namen.map(n => n.up + '/' + n.down), ['Klettern/Bücken', 'Hoch/Runter', 'Klettern/Los', 'Hoch/Los', 'Klettern/Rutschen', 'Klettern/Rutschen', 'Klettern/Bücken']);
});
