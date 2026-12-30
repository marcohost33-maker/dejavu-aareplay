// Regeln rund um Aktion und Inselschwung: je Fehler, der einmal da war, ein eigener Fall.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { oeffne, starte } from './spiel.mjs';

let browser;
before(async () => { browser = await starte(); });
after(() => browser?.close());

async function stadt(optionen, pruefe) {
  const a = await oeffne(browser, optionen);
  try {
    await a.seite.evaluate(() => { enterTown(10); learn13.mask = allSteps13; });
    await pruefe(a.seite);
    assert.deepEqual(a.probleme, []);
  } finally { await a.schliesse(); }
}
/** Gefuehrte Runde bis an die Stange. */
const anStange = () => {
  for (let i = 0; i < 780; i++) { const e = drive21(P.race, { jump: cue21(P.race) && P.race.phase !== 8 }); exploreStep(e); raceStep(e); }
  return P.mode;
};

test('Ein zweiter Finger auf Aktion uebernimmt den ersten Wurf nicht', () => stadt({ touch: true, breite: 568, hoehe: 320 }, async seite => {
  const erg = await seite.evaluate(() => {
    mobile = true; enterTown(7); learn13.mask = allSteps13;
    P = { ...blank(), x: 222, s: 240, y: townSurface(222, -240).y, wallT: 0, safe: [222, 0, -240], ground: true };
    Element.prototype.setPointerCapture = () => {};
    const sende = (typ, id) => { $('do18').dispatchEvent(new PointerEvent(typ, { pointerId: id, pointerType: 'touch', button: 0, bubbles: true, cancelable: true })); for (let i = 0; i < 4; i++) exploreStep(sample({})); };
    sende('pointerdown', 4); sende('pointerdown', 5); sende('pointercancel', 5);
    const zielt = !!P.toss18; sende('pointerup', 4);
    return { zielt, vorrat: stock18, fliegend: cans18.length };
  });
  assert.deepEqual(erg, { zielt: true, vorrat: 2, fliegend: 1 });
}));

test('Eine fliegende Dose ruht waehrend des Inselschwungs', () => stadt({}, async seite => {
  await seite.evaluate(() => {
    startRace(2, 'guide');
    const q = bins18[0]; bag.paint = 4; stock18 = 2;
    cans18 = [{ x: q.x, z: q.z, y: q.y + .6, vy: -1, vx: 0, vz: 0, hits: 0, rest: false, age: 0 }];
  });
  assert.equal(await seite.evaluate(anStange), 'bar');
  assert.deepEqual(await seite.evaluate(() => [stock18, bag.paint, cans18.length, !!P.bin18]), [2, 4, 1, false]);
}));

test('Andere Spielart waehlen loest die Figur von der Stange', () => stadt({}, async seite => {
  await seite.evaluate(() => startRace(2, 'guide'));
  assert.equal(await seite.evaluate(anStange), 'bar');
  const erg = await seite.evaluate(() => {
    pause();
    [...$('sheet').querySelectorAll('.choices button')].find(b => b.textContent.includes('Andere Spielart')).click();
    back();
    return [P.mode, !!P.race, P.ground, mode];
  });
  assert.deepEqual(erg, ['', false, true, 'game']);
}));

test('Nach dem Schwung zaehlt nur die erste Landung', () => stadt({}, async seite => {
  const lande = zuerst => seite.evaluate(zuerst => {
    startRace(2); const r = P.race; Object.assign(r, { ticks: 2, splits: [1, 2], swing: true });
    const lande = (x, z) => { const s = townSurface(x, z, 50); Object.assign(P, { ground: true, x, s: -z, y: s.y, surface: s.type }); raceStep({}); return s.house?.id; };
    const daecher = zuerst ? [lande(-117.86, 87.07)] : [];
    if (P.race) daecher.push(lande(-117.78, 100.21));
    return { daecher, stationen: r.splits.length };
  }, zuerst);
  assert.deepEqual(await lande(false), { daecher: [144], stationen: 3 }, 'richtige Landung zaehlt');
  assert.deepEqual(await lande(true), { daecher: [143], stationen: 2 }, 'Rueckkehr aufs alte Dach verbraucht den Schwung');
}));
