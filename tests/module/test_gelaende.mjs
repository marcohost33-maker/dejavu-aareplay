// Gelaende: Niemand faellt durch den Boden, unter den Brueckenrampen geht man auf der Wiese, und jede Bewegung hat ihre Haltung.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { rechne, STADT, BLICK } from './laden.mjs';
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'swim', 'jobs', 'chase'], vorspann = { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK };

test('Gelaende: an Bruecken, Inselrand, Vorplatz und Ufer faellt niemand durch den Boden und niemand springt aufs Deck', () => {
  const r = rechne(MODULE, () => {
    events=()=>{};saveInk=()=>{};say=()=>{};{const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m)}
    let q = 11; const z = () => (q = (q * 1664525 + 1013904223) % 4294967296) / 4294967296, m = town.map, nass = (x, Z) => abs(x - m.flow(Z)) < m.half(Z) && !m.inIsland(x, Z), aus = {};
    const orte = {
      bruecke: () => { const b = m.spans13[z() < .5 ? 0 : 1]; return [m.flow(b.z) + (z() < .5 ? -1 : 1) * (m.half(b.z) + z() * 16 - 2), b.z + (z() - .5) * 14]; },
      insel: () => { for (;;) { const Z = z() * 260 - 60, X = m.flow(Z) + (z() - .5) * 30; if (m.inIsland(X, Z) !== m.inIsland(X + 1.5, Z)) return [X, Z]; } },
      vorplatz: () => { const h = m.homes.filter(h => h.hero || h.yard)[z() < .5 ? 0 : 1]; return [h.x + (z() - .5) * 14, h.z + 7 + z() * 9]; },
      ufer: () => { const Z = z() * 600 - 300; return [m.flow(Z) + (z() < .5 ? -1 : 1) * (m.half(Z) + z() * 4 - 2), Z]; } };
    for (const [n, f] of Object.entries(orte)) {
      const a = aus[n] = { n: 0, durch: 0, hoch: 0, wo: '' };
      while (a.n < 260) {
        const [x, Z] = f(), s = townSurface(x, Z, m.ground(x, Z) + .5); if (s?.house || s && blockTown(x, Z, s.y, 1.9)) continue; a.n++;
        const y = s ? s.y : 1.5; P = { ...blank(), x, s: -Z, y, wallT: 0, ground: !!s, safe: [x, y, -Z], surface: s?.type || '' }; bag.hp = 100; let w = z() * TAU;
        for (let k = 0; k < 260; k++) {
          if (k % 40 === 0) w += (z() - .5) * 2.4; const o = P, oy = P.y, om = P.mode; exploreStep({ x: cos(w), z: sin(w), sprint: k % 80 < 50, jump: k % 70 === 35, hold: k % 70 > 30 }); if (P !== o) break;
          if (!P.mode && !P.ground && !nass(P.x, -P.s) && P.y < (m.inIsland(P.x, -P.s) ? 2.1 : m.ground(P.x, -P.s)) - .5) { a.durch++; a.wo ||= [P.x, P.y, -P.s].map(v => v.toFixed(1)).join(' '); break; }
          if (!P.mode && !om && P.ground && P.y - oy > .6) { a.hoch++; a.wo ||= [P.x, oy, -P.s].map(v => v.toFixed(1)).join(' '); }
        }
      }
    }
    return aus;
  }, vorspann);
  for (const [n, a] of Object.entries(r)) assert.deepEqual([a.durch, a.hoch], [0, 0], n + ' bei ' + a.wo);
});

test('Gelaende: unter der Rampe ist Platz bis zur Kopfhoehe, die Pfeiler stehen im Weg, oben geht man wie immer', () => {
  const r = rechne(MODULE, () => {
    events=()=>{};saveInk=()=>{};say=()=>{};{const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m)}
    const m = town.map, b = m.spans13[0], X = -56, g = m.ground(X, b.z), geh = (x, Z, y, i, n) => { P = { ...blank(), x, s: -Z, y, wallT: 0, ground: true, safe: [x, y, -Z], surface: 'Weg' }; for (let k = 0; k < n; k++) exploreStep(i); return [P.x, P.y, -P.s, P.surface]; };
    const unter = geh(X, b.z + 5, m.ground(X, b.z + 5), { z: 1 }, 260), oben = geh(b.a + 1, b.z, m.deck13(b, b.a + 1, b.z), { x: 1, sprint: true }, 300), Z = b.z - .6, niedrig = geh(X, Z, m.ground(X, Z), { x: -1 }, 400), pf = b.a + 6;
    return { deck: m.deck13(b, X, b.z) - g, unter, oben, kopf: m.deck13(b, niedrig[0], Z) - niedrig[1], niedrig, pfeiler: [blockTown(b.a + 18, b.z + 1.94, river16.top - 1, 1.35), blockTown(b.a + 18, b.z, river16.top - 1, 1.35), blockTown(pf, b.z + 1.94, m.deck13(b, pf, b.z + 1.94), 1.89)] };
  }, vorspann);
  assert.ok(r.deck > 2.3, 'Rampe an der Teststelle zu niedrig: ' + r.deck); assert.ok(r.unter[2] < 50 && r.unter[1] < 1.2 && r.unter[3] === 'Weg', 'unten durch: ' + r.unter);
  assert.equal(r.oben[3], 'Steg'); assert.ok(r.oben[1] > 2.5, 'oben: ' + r.oben); assert.ok(r.kopf > 2.1 && r.kopf < 2.6 && r.niedrig[3] === 'Weg', 'Kopf: ' + r.kopf + ' ' + r.niedrig); assert.deepEqual(r.pfeiler, [true, false, false]);
});

test('Gelaende: jeder Zustand der Figur hat eine Haltung zum Zeichnen', () => {
  const quelle = new URL('../../quelle/', import.meta.url), alle = readdirSync(quelle).filter(n => /^(course|roam|swim|wire|vault|climb|ink)\.js$/.test(n)).map(n => readFileSync(new URL(n, quelle), 'utf8')).join('\n');
  const namen = [...alle.matchAll(/(?<![.\w])(?:move|action)\('(\w+)'/g)].map(t => t[1]).filter(n => n !== 'ink'), clips = rechne(['hero'], () => Object.keys(clips));
  assert.ok(new Set(namen).size > 12, 'zu wenige gefunden: ' + namen); assert.deepEqual([...new Set(namen)].filter(n => !clips.includes(n)), []);
});

test('Gelaende: kein kurzer Tipp auf Sprung und kein Rutscher am Rand klemmt an einem Hindernis fest', t => {
  const r = rechne(MODULE, () => {
    events=()=>{};saveInk=()=>{};say=()=>{};{const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m)}
    const m = town.map, gruppen = {}, aus = { n: 0, fest: [] };
    for (const o of m.tops) { const h = o.y - m.ground(o.x, o.z); if (o.kind === 'ast' || o.crate16 !== undefined || h < .5 || h > 1.75) continue; const l = gruppen[o.kind] ??= []; if (l.length < 3) l.push(o); }
    gruppen.insel = crates16.map(c => ({ ...c, y: c.top, c: 1, s: 0 }));
    // Kommt die Figur aus eigener Kraft wieder weg, laufend oder springend?
    const frei = () => { const s = { ...P }; for (let q = 0; q < 8; q++) { P = { ...s }; for (let k = 0; k < 130; k++) { exploreStep({ x: cos(q * PI / 4), z: sin(q * PI / 4), jump: k % 50 === 10, hold: true }); if (P.mode || hypot(P.x - s.x, P.s - s.s) > .6) return true; } } return false; };
    const pruefe = wo => { aus.n++; if (!P.mode && P.ground && blockTown(P.x, -P.s, P.y, 1.4) && !frei()) aus.fest.push(wo); };
    for (const [art, l] of Object.entries(gruppen)) for (const o of l) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const halb = o.r || (dx ? (abs(o.c) > .7 ? o.a : o.b) : (abs(o.c) > .7 ? o.b : o.a));
      for (const ab of [.7, 1.3]) for (const n of [1, 4, 6, 7, 8, 9, 11, 13, 16]) {
        const x = o.x - dx * (halb + ab + .6), z = o.z - dz * (halb + ab + .6), g = townSurface(x, z, o.y + .1); if (!g || blockTown(x, z, g.y, 1.9)) continue;
        P = { ...blank(), x, s: -z, y: g.y, wallT: 0, ground: true, safe: [x, g.y, -z], surface: g.type }; const p = P; let j = -1;
        for (let k = 0; k < 200 && P === p; k++) { if (j < 0 && (o.x - P.x) * dx + (o.z + P.s) * dz - halb < ab) j = k; exploreStep({ x: dx, z: -dz, jump: k === j, hold: j >= 0 && k < j + n }); }
        if (P === p) pruefe(art + ' Tipp ' + n);
      }
      // Knapp neben der Oberkante hinunter: da ist die Figur im gesperrten Rand, aber nicht im Hindernis.
      const x = o.x - dx * (halb + .1), z = o.z - dz * (halb + .1), g = townSurface(x, z, o.y - .3); if (!g || g.y > o.y - .4 || blockTown(x, z, o.y + .2, 1.89, 0)) continue;
      P = { ...blank(), x, s: -z, y: o.y + .2, wallT: 0, ground: false, safe: [x, g.y, -z] }; const p = P; for (let k = 0; k < 120 && P === p; k++) exploreStep({}); if (P === p) pruefe(art + ' Rand');
    }
    return aus;
  }, vorspann);
  t.diagnostic(r.n + ' Versuche'); assert.ok(r.n > 900, 'nur ' + r.n); assert.deepEqual(r.fest, []);
});

test('Gelaende: am steilen Westhang sinkt niemand in den Boden, egal wie man springt', t => {
  const r = rechne(MODULE, () => {
    events=()=>{};saveInk=()=>{};say=()=>{};{const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m)}
    let n = 0, tief = 0, wo = null;
    for (let z = -340; z <= 340; z += 24) for (const [dx, dz] of [[1, 0], [-1, 0], [.7, .7], [-.7, -.7]]) {
      const x = dx > 0 ? -370 : -300, g = townSurface(x, z, 60); if (!g || blockTown(x, z, g.y, 1.9)) continue;
      P = { ...blank(), x, s: -z, y: g.y, wallT: 0, ground: true, safe: [x, g.y, -z], surface: g.type }; const p = P; n++;
      for (let k = 0; k < 800 && P === p; k++) { bag.hp = 100; exploreStep({ x: dx, z: -dz, sprint: true, jump: k % 70 === 30, hold: k % 140 < 70 }); const q = townSurface(P.x, -P.s, P.y + 40); if (!P.mode && q?.type === 'Weg' && P.y - q.y < tief) { tief = P.y - q.y; wo = [P.x, -P.s, P.y]; } }
    }
    return { n, tief, wo };
  }, vorspann);
  t.diagnostic(JSON.stringify(r)); assert.ok(r.n > 80, 'nur ' + r.n); assert.ok(r.tief > -.1, 'im Boden: ' + JSON.stringify(r));
});
