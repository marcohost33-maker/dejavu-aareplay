// Goldene Dosen und Flow: Ein Bot holt jede Dose nur mit Spieleingaben, die Kette zaehlt nur verschiedene Manoever.
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rechne, STADT, BLICK } from './laden.mjs';

const QUELLE = new URL('../../quelle/', import.meta.url);
const VORSPANN = BLICK + `
let night=null,clock=0,calm=false;const laden=new Map(),localStorage={getItem:k=>laden.get(k)??null,setItem(k,v){laden.set(k,String(v))},removeItem(k){laden.delete(k)}};`;
// Spieleingaben wie von Hand: Richtung, Sprungtaste, Sprint. Nichts wird versetzt.
const BOT = { text: `
function stadt(){
 const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
 cans13=golden13.map(([name,x,z,u=60],i)=>({i,name,x,z,y:townSurface(x,z,u).y}));return m
}
function setze(x,z,u=60){const s=townSurface(x,z,u);P={...blank(),x,s:-z,y:s.y,wallT:0,safe:[x,s.y,-z],surface:s.type};bag.hp=100}
const weg=(x,z)=>Math.hypot(x-P.x,z+P.s);
/** Laeuft auf den Punkt zu. ab: Abstand zum Ziel, bei dem gesprungen wird. */
function zu(x,z,{ab=[],sprint=false,nah=.25,takte=2400}={}){
 const plan=[...ab];
 for(let t=0;t<takte&&weg(x,z)>nah;t++){
  const e=weg(x,z),k=Math.min(1,e/(sprint?1.2:.7)+.1),jump=P.ground&&!P.mode&&plan.length>0&&e<=plan[0];if(jump)plan.shift();
  exploreStep({x:(x-P.x)/e*k,z:-(z+P.s)/e*k,jump,hold:jump||P.vy>0,sprint})
 }
 for(let t=0;t<240&&!P.ground;t++)exploreStep({x:(x-P.x)*.4,z:-(z+P.s)*.4});
 return weg(x,z)
}
/** Rennt gegen die Vorderseite, springt an die Wand und zieht sich hoch. */
function aufsDach(h,x=h.x){
 const z=h.z+h.d/2+4.5;setze(x,z,h.Y+2);
 for(let t=0;t<1500&&!(P.ground&&P.surface==='Dach');t++)exploreStep({z:1,jump:t===70||t>70&&t%60===0&&!P.mode&&P.ground,hold:true});
 return P.surface==='Dach'
}
const hat=i=>!!(deeds.cans&1<<i);` };

test('Jede goldene Dose ist mit Spieleingaben erreichbar', () => {
  rechne([...STADT, 'flow', BOT], () => {
    const m = stadt(), ort = i => golden13[i], ziel = i => [ort(i)[1], ort(i)[2]];
    const wege = [
      () => { assert(aufsDach(m.homes[35]), 'Dach 35'); zu(...ziel(0)); },
      () => { assert(aufsDach(m.homes[9]), 'Dach 9'); zu(...ziel(1)); },
      () => { assert(aufsDach(m.homes[137], m.homes[137].x), 'Dach 137'); zu(...ziel(2)); },
      () => { setze(-88.6, 140.8, 1); zu(-85.73, 137.97, { ab: [2.6] }); zu(...ziel(3), { ab: [1.5] }); },
      () => { setze(-4.6, -73.5, 4); zu(...ziel(4), { ab: [2.4] }); },
      () => { setze(20, -30); zu(...ziel(5)); },
      () => { setze(30, 100); zu(...ziel(6)); },
      () => { setze(69, 176); zu(69, 173.38, { ab: [1.9], nah: .12 }); },
      () => { setze(-52, 54.5); zu(...ziel(8), { ab: [5.6] }); },
      () => { setze(-143.72, -76); zu(-143.72, -84); zu(...ziel(9)); },
      () => { setze(-191.4, 251, 1); zu(...ziel(10), { ab: [2.4] }); },
      () => { setze(256, -262); zu(...ziel(11)); },
    ];
    const fehlt = [];
    wege.forEach((geh, i) => { try { geh(); } catch (e) { fehlt.push(i + ' ' + e.message); } if (!hat(i)) fehlt.push(`${i} ${ort(i)[0]}: ${P.x.toFixed(2)} ${P.y.toFixed(2)} ${(-P.s).toFixed(2)} ${P.surface} ${P.mode}`); });
    assert.deepEqual(fehlt, []); assert.equal(count13(), 12);
    // Unter dem Dach oder unter dem Vordach gibt es die Dose darueber nicht.
    for (const i of [0, 2]) { deeds.cans = 0; P = { ...blank(), x: ort(i)[1], s: -ort(i)[2], y: town.map.ground(ort(i)[1], ort(i)[2]) }; takeGold13(P); assert.equal(deeds.cans, 0, ort(i)[0] + ' von unten'); }
    deeds.cans = 4095;
    assert.equal(JSON.parse(laden.get(flowKey)).cans, 4095, 'gespeichert');
  }, { vorspann: VORSPANN });
});

test('Flow: nur Abwechslung zaehlt, die Frist laeuft am Boden, Lohn kommt in Stufen', () => {
  rechne([...STADT, 'flow', BOT], () => {
    stadt(); setze(8, 60); bag = { paint: 4, hp: 50, boost: 0 }; deeds.cans = 0; exploreStep();
    const f = P.flow;
    link13(P, 'Wandkick', 50); link13(P, 'Wandkick', 50); assert.equal(f.n, 1, 'dasselbe Manoever zaehlt einmal');
    link13(P, 'Rutschen', 15); assert.deepEqual([f.n, f.points, bag.paint], [2, 80, 4]); link13(P, 'Wandkick', 50); assert.equal(f.n, 2, 'zwei Tasten im Wechsel fuettern die Kette nicht');
    link13(P, 'Hochzug', 40); assert.deepEqual([f.n, f.points, bag.paint], [3, 200, 6]);
    link13(P, 'Balance', 25); link13(P, 'Flanke', 30); assert.deepEqual([f.n, bag.hp], [5, 70]);
    link13(P, 'Hangeln', 20); link13(P, 'Wandlauf', 40); assert.deepEqual([f.n, bag.boost], [7, 6]);
    const punkte = f.points; P.ground = false; P.vy = 0; P.y += 30; f.ground = false; const t = f.t; exploreStep({}); exploreStep({}); assert.equal(f.t, t, 'in der Luft steht die Frist');
    setze(8, 60); P.flow = f; f.ground = true; f.hp = bag.hp;
    let takte = 0; while (f.n && takte < 2000) { exploreStep(); takte++; }
    assert(Math.abs(takte - 4.5 * 120) < 4, 'Frist ' + takte / 120); assert.equal(deeds.best, punkte); assert.equal(f.sum, punkte); assert.equal(f.record, true);
    // Ein Treffer beendet die Kette sofort, im Zeitlauf gibt es keine.
    link13(P, 'Hochzug', 40); link13(P, 'Flanke', 30); bag.hp -= 17; exploreStep(); assert.equal(f.n, 0);
    // Wird die Figur versetzt, zaehlt die Kette trotzdem.
    free = true; deeds.best = 0; link13(P, 'Hochzug', 40); link13(P, 'Dachsprung', 80); const lohn = P.flow.points; assert.equal(lohn, 200); returnSafe(); assert.equal(deeds.best, lohn, 'sicherer Ort'); free = false; P.flow = f;
    // Der Faktor ist gedeckelt, der Rekord auch, und derselbe Hoechstwert ist kein neuer Rekord.
    for (let i = 0; i < 400; i++) link13(P, 'M' + i % 4, 80); assert.equal(f.points, 99999); f.hp = bag.hp + 1; f.ground = true; P.ground = true; exploreStep(); assert.deepEqual([deeds.best, f.record], [99999, true]);
    for (let i = 0; i < 400; i++) link13(P, 'M' + i % 4, 80); f.hp = bag.hp + 1; exploreStep(); assert.equal(f.record, false);
    P.race = { id: 0, ticks: 0, splits: [] }; P.k = 'kick'; exploreStep(); assert.equal(f.n, 0); delete P.race;
  }, { vorspann: VORSPANN });
});

test('Flow entsteht aus echten Manoevern: Rutschen, Weitsprung, Hochzug, Dachsprung', () => {
  rechne([...STADT, 'flow', BOT], () => {
    const m = stadt(), namen = [], echt = link13; deeds.cans = 4095; bag = { paint: 12, hp: 100, boost: 0 };
    link13 = (p, name, wert) => { namen.push(name); echt(p, name, wert); };
    setze(12, 61); for (let t = 0; t < 60; t++) exploreStep({ x: 1, sprint: true }); exploreStep({ x: 1, sprint: true, low: true }); for (let t = 0; t < 90; t++) exploreStep({ x: 1, sprint: true });
    exploreStep({ x: 1, sprint: true, jump: true, hold: true }); let t = 0; while (t++ < 200 && (t < 5 || !P.ground)) exploreStep({ x: 1, sprint: true, hold: true }); exploreStep({});
    assert.deepEqual(namen, ['Rutschen', 'Weitsprung']); assert.equal(P.flow.n, 2);
    namen.length = 0; assert(aufsDach(m.homes[35])); exploreStep({}); exploreStep({}); assert.deepEqual(namen, ['Hochzug']);
    for (t = 0; t < 60; t++) exploreStep({ x: -1, sprint: true }); exploreStep({ jump: true, x: -1, sprint: true, hold: true }); t = 0; while (t++ < 210 && (t < 5 || !P.ground)) exploreStep({ x: -1, sprint: true, hold: true }); exploreStep({});
    assert.deepEqual(namen, ['Hochzug', 'Dachsprung']);
  }, { vorspann: VORSPANN });
});

test('Hangeln und Loslassen ist kein Weitsprung', () => {
  rechne([...STADT, 'flow', BOT], () => {
    const m = stadt(), h = m.homes[35], namen = [], echt = link13; bag = { paint: 12, hp: 100, boost: 0 }; link13 = (p, name, wert) => { namen.push(name); echt(p, name, wert); };
    setze(h.x - 4, h.z + h.d / 2 + 1.2, h.Y + 2); for (let t = 0; t < 20; t++) exploreStep({}); exploreStep({ z: 1, jump: true, hold: true }); let t = 0; while (P.mode !== 'hang' && t++ < 500) exploreStep({ z: 1, hold: true });
    const x = P.x; for (t = 0; t < 300; t++) exploreStep({ x: 1 }); assert(P.x - x > 5, 'gehangelt ' + (P.x - x)); exploreStep({ low: true }); t = 0; while (!P.ground && t++ < 600) exploreStep({}); exploreStep({}); exploreStep({});
    assert(P.ground); assert.deepEqual(namen, ['Hangeln']);
  }, { vorspann: VORSPANN });
});

test('Kein Quelltext braucht einen Rueckblick im Suchmuster, aeltere Safari lehnen sonst das ganze Skript ab', () => {
  for (const n of readdirSync(QUELLE).filter(n => n.endsWith('.js') && n !== 'three.min.js')) assert.doesNotMatch(readFileSync(new URL(n, QUELLE), 'utf8'), /\(\?<[!=]/, n);
});

test('Taten: gueltige Staende kommen zurueck, kaputte bleiben als Rohtext erhalten', () => {
  rechne([...STADT, 'flow', BOT], () => {
    const m = stadt();
    laden.set(flowKey, JSON.stringify({ cans: 5, best: 320, spot: [8, 2.1, 60, 1] })); readDeeds13(); assert.equal(count13(), 2); free = true; setze(20, 40);
    assert.equal(resume13(), true); assert.deepEqual([P.x, -P.s, yaw], [8, 60, 1]);
    deeds.spot = [-116, 0, 144, 0]; assert.equal(resume13(), false, 'im Haus geht es nicht weiter');
    // Genau nach hinten: gerundet 3.142. Ein kaputter Ort kostet nur den Ort.
    yaw = Math.PI; keepSpot13(); assert.equal(deeds.spot[3], 3.142); deeds.cans = 5; storeDeeds13(); readDeeds13(); assert.deepEqual([deeds.cans, deeds.spot?.[3]], [5, 3.142]);
    for (const ort of ['[1,2,3]', '[1,2,3,9]', '7']) { laden.set(flowKey, `{"cans":9,"best":30,"spot":${ort}}`); readDeeds13(); assert.deepEqual(deeds, { cans: 9, best: 30, spot: null }, ort); }
    for (const boese of ['{"cans":4096,"best":0,"spot":null}', '{"cans":1,"best":-1,"spot":null}', '{"cans":1}', '[', 'null']) {
      deeds = { cans: 0, best: 0, spot: null }; kept.clear(); locked.clear(); laden.clear(); laden.set(flowKey, boese); readDeeds13();
      assert.deepEqual(deeds, { cans: 0, best: 0, spot: null }, boese); assert.equal(laden.get(flowKey + rescueMark), boese);
    }
  }, { vorspann: VORSPANN });
});
