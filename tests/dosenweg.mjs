// Laeufer fuer die goldenen Dosen: Er kennt nur, was der Kompass zeigt (Pfeil und Textzeile), und die Eingaben der Figur.
// luftlinie: laeuft stur auf die Dose zu, so wie der Kompass bis R22 zeigte. Laeuft im Browser, darum ohne Einfuhren.
export function dosenLauf({ luftlinie = false, takte = 26000, ziel = 12 } = {}) {
  const legs = [], ms = [], p = P, start = P.ticks;
  let metres = 0, runter = false;
  const step = i => {
    const x = P.x, s = P.s; exploreStep(i);
    if (P !== p) throw Error('Versetzt ' + [x, -s, P.x, -P.s]);
    if (mode !== 'game') throw Error('Fenster ' + mode);
    metres += hypot(P.x - x, P.s - s);
  };
  const read = () => {
    const a = performance.now(); if (!compass13()) throw Error('Kompass aus'); ms.push(performance.now() - a);
    return { a: yaw + parseFloat($('needle9').style.transform.slice(7)), note: $('navNote9').textContent, von: P.surface };
  };
  const ende = (ok, more) => { ms.sort((a, b) => a - b); if (!ms.length) ms.push(0); return { ok, dosen: count13(), legs, metres: Math.round(metres), sekunden: Math.round((P.ticks - start) / 120), leben: bag.hp, p95: +ms[Math.floor(ms.length * .95)].toFixed(2), max: +ms.at(-1).toFixed(2), ...more }; };
  // Wer nicht weiterkommt, meldet das als Ergebnis mit Grund. Eine Ausnahme saehe aus wie ein Fehler im Test.
  try { while (count13() < ziel) {
    const had = deeds.cans, from = metres, t0 = P.ticks; let wait = 0, best = 1e9, since = t0;
    while (deeds.cans === had) {
      const c = read(), can = pick23.c || gold23({ x: P.x, z: -P.s, y: P.y }), dx = can.x - P.x, dz = -(can.z + P.s), d = hypot(dx, dz), wo = { ziel: can.name, at: [P.x, P.y, -P.s].map(v => +v.toFixed(2)), flaeche: P.surface, art: P.mode, note: c.note };
      if (P.ticks - t0 > takte) return ende(false, wo);
      if (luftlinie) {
        if (d < best - 1) { best = d; since = P.ticks; }
        if (P.ticks - since > 1200) return ende(false, wo);
        for (let k = 0; k < 4; k++) step({ x: dx / d, z: dz / d }); continue;
      }
      if (!P.mode && P.ground && P.surface !== 'Dach') runter = false;
      if (P.mode === 'pipe' && runter) { step({ low: true }); continue; }
      if (P.mode) { step(P.mode === 'swim' ? { x: sin(c.a), z: cos(c.a), gripHold: true } : { gripHold: true }); continue; }
      if (/Rohr hinunter/.test(c.note)) { runter = true; step({}); step({ low: true }); continue; }
      if (c.note === 'Suche …') { if (++wait > 900) throw Error('Suche endet nicht'); step({}); continue; }
      const u = { x: sin(c.a), z: cos(c.a) };
      if (/hinauf|heraus/.test(c.note) || P.surface === 'Absatz' && can.y > P.y + .3 && d < 4) { step({ x: u.x * .7, z: u.z * .7, jump: P.ground && P.ticks % 12 === 0, hold: true }); continue; }
      if (/Regenrohr/.test(c.note)) { step({ x: u.x * .5, z: u.z * .5, grip: P.ticks % 30 === 0, gripHold: true }); continue; }
      if (/hinüber/.test(c.note) && P.surface === 'Dach') {
        // Anlauf bis zur Dachkante, dann springen und halten.
        const kante = P.ground && !townSurface(P.x + u.x * .3, -P.s - u.z * .3, P.y + .3)?.house;
        step({ ...u, sprint: true, jump: kante, hold: true, gripHold: !P.ground || kante }); continue;
      }
      if (/weich landen/.test(c.note)) { for (let k = 0; k < 160; k++) { step({ x: u.x, z: u.z, low: !P.ground && P.vy < 0 && P.y - (townSurface(P.x, -P.s, P.y)?.y ?? P.y) < 1 }); if (P.ground && k > 20 && P.surface !== c.von) break; } continue; }
      if (/Geländer|hinüber/.test(c.note)) { const w = /Gel/.test(c.note) ? .3 : 1, i = { x: u.x * w, z: u.z * w, hold: true }; step({ ...i, jump: P.ground }); for (let k = 0; k < 90 && !P.ground && !P.mode; k++) step(i); continue; }
      for (let k = 0; k < 3; k++) step(d < 1.2 ? { x: u.x * .5, z: u.z * .5 } : u);
    }
    legs.push([cans13.find(c => (deeds.cans ^ had) & 1 << c.i).name, Math.round(metres - from), P.ticks - t0]);
  } } catch (f) { return ende(false, { fehler: f.message }); }
  return ende(true);
}
