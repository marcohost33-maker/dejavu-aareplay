// Die Aare: hineinfallen kostet nichts, die Stroemung traegt, und von ueberall fuehrt ein Weg wieder hinaus.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK };

test('Schwimmen: von jeder Stelle ans naechste Ufer, ohne Schaden und ohne festzusitzen', t => {
 t.diagnostic(JSON.stringify(rechne(MIT, () => {
  events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);let n=0,lang=0,hoch=0,insel=0;
  for(let z=-330;z<=340;z+=17)for(const u of [-.92,-.55,.05,.6,.94]){const x=m.flow(z)+u*m.half(z);if(!wet16(x,z)||blockTown(x,z,-.3,1.35,.3))continue;n++;
   P={...blank(),x,s:-z,y:3,vy:-9,ground:false,wallT:0,safe:[x,3,-z]};bag.hp=100;const p=P;let t=0;
   for(;t<120*45&&P===p;t++){
    // Zum naeheren Ufer des eigenen Arms, die Insel zaehlt auch.
    const Z=-p.s,f=m.flow(Z),w=m.islandWidth(Z),ziele=[f-m.half(Z)-1,f+m.half(Z)+1];if(w>2)ziele.push(m.islandCenter(Z));
    const s=ziele.sort((a,b)=>abs(a-p.x)-abs(b-p.x))[0]-p.x;exploreStep(p.mode==='swim'?{x:Math.sign(s),sprint:true}:{});
    if(p.mode==='swim')assert(wet16(p.x,-p.s),'schwimmt an Land');if(p.ground&&!p.mode)break
   }
   assert(P===p&&p.ground&&!p.mode,'sitzt fest bei '+[x,z].map(Math.round)+' jetzt '+[p.x,-p.s,p.y].map(v=>v.toFixed(1)));
   assert.equal(bag.hp,100);assert(!blockTown(p.x,-p.s,p.y,1.9),'im Hindernis');lang=max(lang,t*H);hoch=max(hoch,p.y);if(m.inIsland(p.x,-p.s))insel++
  }
  assert(n>120&&insel>3,n+' Stellen, '+insel+' Insel');return {stellen:n,laengster:+lang.toFixed(1),insel}
 }, VOR)));
});

test('Schwimmen: unter den Bruecken klemmt niemand fest, egal ob nach links oder rechts', t => {
 t.diagnostic(JSON.stringify(rechne(MIT, () => {
  events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);let n=0;const fest=[];
  for(const b of m.spans13)for(let x=b.a;x<=b.b;x+=2.3)for(const dz of [-2.6,0,1.3])for(const r of [-1,1]){const z=b.z+dz;if(!wet16(x,z)||blockTown(x,z,-.3,1.35,.3))continue;n++;
   P={...blank(),x,s:-z,y:-.3,ground:false,wallT:0,safe:[x,3,-z]};dive16(P);P.age=1;const p=P;let t=0,alt=[p.x,p.s];
   // Wer in acht Sekunden keinen halben Meter weit kommt, sitzt fest.
   for(;t<120*40;t++){exploreStep({x:r,sprint:true});if(p.ground&&!p.mode)break;if(t%960===959){if(hypot(p.x-alt[0],p.s-alt[1])<.5){fest.push([x,z,r,p.x,-p.s].map(v=>v.toFixed(1)).join(' '));break}alt=[p.x,p.s]}}
  }
  assert(n>150,n+' Stellen');assert.deepEqual(fest,[]);return {stellen:n}
 }, VOR)));
});

test('Schwimmen: die Aare traegt flussab, unter jeder Bruecke hindurch, Schwimmzuege sind schneller und lauter', () => rechne(MIT, () => {
 events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
 const rein=(x,z)=>{P={...blank(),x,s:-z,y:-.3,ground:false,wallT:0,safe:[x,0,-z]};dive16(P);P.age=1;return P},treib=(p,sek,i)=>{for(let k=0;k<sek*120;k++)exploreStep(i)};
 let p=rein(m.flow(-250)+20,-250);treib(p,6,{});const los=-p.s+250;assert(los>5&&los<14,'getrieben '+los);assert(abs(p.y-(river16.top-river16.sink))<.12,'Tiefe '+p.y);assert.equal(p.mode,'swim');
 // Mitten durch unter allen Bruecken: niemand stoesst an, niemand wird aufs Deck gehoben.
 let durch=0;for(const b of m.spans13)for(const u of [-.6,-.3,-.1,.15,.3,.6]){const x=m.flow(b.z-14)+u*m.half(b.z-14);if(!wet16(x,b.z-14)||!wet16(x,b.z)||!wet16(x,b.z+14)||blockTown(x,b.z-14,-.3,1.35,.3))continue;p=rein(x,b.z-14);for(let k=0;k<120*20&&-p.s<b.z+12;k++){exploreStep({z:-1,sprint:true});assert.equal(p.mode,'swim');assert(p.y<.6)}assert(-p.s>=b.z+12,'haengt unter der Bruecke bei '+b.z);durch++}
 assert(durch>=4,'Bruecken '+durch);
 // Mitten in etwas Festem gelandet, hier zwischen den Pfaehlen der Halle: es geht in jede Richtung wieder hinaus.
 assert(blockTown(-4.2,40,-.3,1.35,.3));p=rein(-4.2,40);treib(p,8,{z:-1,sprint:true});assert(!blockTown(p.x,-p.s,p.y,1.35,.3)&&-p.s>43,'eingeklemmt bei '+-p.s);
 p=rein(m.flow(-250)+20,-250);treib(p,2,{x:.5});const ruhig=hypot(p.own.x,p.own.z),leise=loud16(p);treib(p,3,{x:1,sprint:true});assert(hypot(p.own.x,p.own.z)>ruhig+.8);assert(loud16(p)>leise+1);
 // Vom Ufer herein, vom Ufer hinaus, und im Zeitlauf gilt die alte Regel.
 globalThis.endRace=()=>{};P={...blank(),x:m.flow(-250)+20,s:250,y:3,vy:-9,ground:false,wallT:0,race:true,safe:[m.flow(-250)-m.half(-250)-6,m.ground(m.flow(-250)-m.half(-250)-6,-250),250]};bag.hp=100;for(let k=0;k<240;k++)exploreStep({});assert.notEqual(P.mode,'swim');assert(bag.hp<100,'Zeitlauf kostet weiterhin')
}, VOR));
