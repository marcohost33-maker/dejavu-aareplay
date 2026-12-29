import test from 'node:test';
import { rechne } from './laden.mjs';

test('Stiftdruck und Linie: normal wie bisher, weich und fest geordnet, Werte bleiben im alten Format, Vorlagen gueltig', t => {
 t.diagnostic(JSON.stringify(rechne(['hero', 'atelier', 'stencils', 'sketch'], () => {
  const pen=(pressure,before,gap=6)=>press14({pointerType:'pen',pressure},gap,before,8);
  // "Normal" ist genau die bisherige Kennlinie.
  feel14.pen=1;for(let p=.01;p<=1;p+=.01)assert(pen(p)===Math.round(30+110*p),'normal '+p);
  // Weich macht bei gleichem Druck breiter, fest schmaler; die Enden bleiben; jede Kennlinie steigt nur.
  const q=[0,1,2].map(k=>{feel14.pen=k;return Array.from({length:101},(_,i)=>penPress14(i/100))});
  for(let i=0;i<=100;i++){assert(q[0][i]>=q[1][i]&&q[1][i]>=q[2][i],'Reihenfolge '+i);if(i)assert(q.every(a=>a[i]>=a[i-1]),'faellt '+i)}
  assert(q.every(a=>a[0]===30&&a[100]===140));assert(q[0][30]>q[1][30]+15&&q[2][30]<q[1][30]-12);
  // Stufen: ueber den ganzen Bereich kein Sprung groesser als drei Prozent der Breite (weich: am leichten Ende steiler).
  assert(Math.max(...q[1].map((v,i)=>i?v-q[1][i-1]:0))<=2);
  // Loslassen meldet Druck 0: der letzte Punkt behaelt seine Breite und wird nicht zum Klecks.
  feel14.pen=1;assert(pen(0,41)===41);assert(pen(0)===100);
  // Finger und Maus: gleich = 100; lebendig = langsam dick, schnell duenn, ohne Spruenge.
  const hand=(gap,ms,before,type='touch')=>press14({pointerType:type,pressure:.5},gap,before,ms);
  feel14.hand=0;assert(hand(40,8,100)===100);feel14.hand=1;
  let slow=100,fast=100;const steps=[];for(let i=0;i<40;i++){slow=hand(2,30,slow);const f=hand(26,8,fast);steps.push(Math.abs(f-fast));fast=f}
  assert(slow>120&&fast<65,slow+' '+fast);assert(Math.max(...steps)<=12);assert(hand(3,8,100,'keys')===100,'Tastatur bleibt gleichmaessig');
  // Zwei Ereignisse mit derselben Zeit duerfen nicht durch 0 teilen.
  assert([0,-3,NaN].every(ms=>Number.isInteger(hand(5,ms||0,90))));
  // Auslaufen: nur die letzten Punkte, nie unter 28, kurze Linien bleiben heil.
  const v=Array.from({length:60},(_,i)=>i%3===2?100:i);lift14(v);assert(v[59]===42&&v[2]===100&&v[59]<v[56]&&v[56]<v[53]);const p=[1,2,100];lift14(p);assert(p[2]===100);const d=Array.from({length:60},(_,i)=>i%3===2?30:i);lift14(d);assert(d.every((x,i)=>i%3!==2||x>=28));
  // Jede Vorlage besteht dieselbe Pruefung wie eine fremde Datei, nutzt Ebenen und laesst Platz zum Weiterzeichnen.
  const names=stencils14.map(s=>s.name);assert(names.length===8&&new Set(names).size===8);
  const last=stencils14.map(({name,make})=>{
   const a=make(),b=make(),k=parseProject(a);assert(k,'ungueltig: '+name);assert(JSON.stringify(a)===JSON.stringify(b)&&a.lines!==b.lines,'nicht wiederholbar: '+name);
   assert(new Set(k.lines.map(l=>l.layer)).size===4,'Ebenen '+name);const n=k.lines.reduce((s,l)=>s+l.v.length,0);assert(k.lines.length<=60&&n<=6144,'zu voll '+name);
   const all=bounds7({v:k.lines.flatMap(l=>l.v)});assert(all.r-all.x>330&&all.b-all.y>180,'zu klein '+name);return [name,k.lines.length,n]
  });
  return {weich:q[0][30],normal:q[1][30],fest:q[2][30],langsam:slow,schnell:fast,vorlagen:last};
 })));
});
