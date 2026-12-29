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

test('Stiftneigung: aufrecht wie bisher, flach breit, beide Angaben gleich, Unsinn zaehlt nicht', t => {
 t.diagnostic(JSON.stringify(rechne(['hero', 'atelier', 'stencils', 'sketch'], () => {
  const grad=PI/180,pen=(pressure,mehr,before)=>press14({pointerType:'pen',pressure,...mehr},6,before,8);
  // Aus zwei Neigungen wird derselbe Winkel, den neue Browser selbst nennen. Gegenprobe ueber einen gedrehten Stift im Raum.
  for(let hoehe=12;hoehe<=90;hoehe+=6)for(let seite=0;seite<360;seite+=15){
   const h=hoehe*grad,s=seite*grad,x=cos(h)*cos(s),y=cos(h)*sin(s),z=sin(h),tiltX=Math.atan2(x,z)/grad,tiltY=Math.atan2(y,z)/grad;
   assert(abs(lean15({tiltX,tiltY})-h)<1e-9,'Winkel '+[hoehe,seite]);assert(abs(lean15({altitudeAngle:h,tiltX:0,tiltY:0})-h)<1e-12)
  }
  // Wer schreibt wie gewohnt, merkt nichts: ab 42 Grad zaehlt nur der Druck. Ohne Angabe ebenso.
  feel14.pen=1;for(let p=.05;p<=1;p+=.05)for(const m of [{},{altitudeAngle:PI/2},{altitudeAngle:43*grad},{tiltX:0,tiltY:0},{tiltX:30,tiltY:-30},{altitudeAngle:NaN,tiltX:NaN},{altitudeAngle:0},{altitudeAngle:.05}])assert.equal(pen(p,m),Math.round(30+110*p),JSON.stringify(m));
  // Je flacher, desto breiter, ohne Spruenge, mehr Druck nie schmaler, immer im alten Format.
  const reihe=p=>Array.from({length:80},(_,i)=>pen(p,{altitudeAngle:(90-i)*grad}));
  for(const p of [.02,.2,.5,.8,1]){const r=reihe(p);r.forEach((v,i)=>{assert(Number.isInteger(v)&&v>=28&&v<=145,'Bereich '+v);if(i)assert(v>=r[i-1]&&v-r[i-1]<=8,'Sprung '+[p,i,r[i-1],v])})}
  for(const a of [20,25,30,35,40]){let alt=0;for(let p=.02;p<=1;p+=.02){const v=pen(p,{altitudeAngle:a*grad});assert(v>=alt,'mehr Druck, weniger Strich');alt=v}}
  assert(pen(.1,{altitudeAngle:20*grad})>110&&pen(.1,{altitudeAngle:20*grad})<pen(.9,{altitudeAngle:20*grad}));
  // Ausgeschaltet zaehlt nur der Druck, Finger und Maus kennen keine Neigung.
  feel14.tilt=false;assert.equal(pen(.1,{altitudeAngle:.35}),41);feel14.tilt=true;assert.equal(press14({pointerType:'touch',pressure:.5,altitudeAngle:.3},6,100,8),100);
  return {leicht:reihe(.1).filter((_,i)=>i%10===0),halb:reihe(.5).filter((_,i)=>i%10===0)}
 })));
});
