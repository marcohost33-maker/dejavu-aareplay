import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

const lauf = pruefung => t => { t.diagnostic(JSON.stringify(rechne([...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase', 'glide'], pruefung, { vorspann: "let mode='game',writing=null;" + BLICK }))); };

test('Zwischenbilder: gleichmaessig bei 60 bis 240 Hz, nie voraus, Rechnung unveraendert', lauf(() => {
 const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);
 const start=()=>{let y=townSurface(-104,11,5).y;P={...blank(),x:-104,s:-11,y,wallT:0,safe:[-104,y,-11]}};
 const bericht={};let soll;
 for(const hz of [60,75,90,120,144,165,240]){
  start();let acc=0,orte=[],roh=[],ticks=0;
  for(let i=0;i<hz*2;i++){
   acc+=1/hz;while(acc+1e-10>=H){mark12();exploreStep({x:1,sprint:true});acc-=H;ticks++}
   let vorher=JSON.stringify(P);roh.push(P.x);
   between12(acc,()=>{orte.push(P.x);assert(P.x<=JSON.parse(vorher).x+1e-9,'Bild eilt der Rechnung voraus');exact12(()=>assert.equal(P.x,JSON.parse(vorher).x))});
   assert.equal(JSON.stringify(P),vorher,'Zeichnen veraendert den Lauf')
  }
  const streuung=a=>{let d=a.slice(-hz+1).map((x,i,l)=>i?x-l[i-1]:0).slice(1);return max(...d)-min(...d)};
  assert(streuung(orte)<1e-6,hz+' Hz: Schrittweite schwankt um '+streuung(orte));
  if(hz===144)assert(streuung(roh)>.05,'Gegenprobe: ohne Zwischenbilder ruckelt es');
  let ende=P.x/ticks;soll??=P.x;assert(abs(P.x-soll)<.08);bericht[hz]=+streuung(roh).toFixed(3)
 }
 return bericht
}));

test('Zwischenbilder: kein Hineingleiten nach Rueckkehr, Sprung ueber die Karte oder halber Drehung', lauf(() => {
 P={...blank(),x:3,s:4,y:1};between12(0,()=>assert.equal(P.x,3));
 mark12();P={...blank(),x:40,s:4,y:1};between12(0,()=>assert.equal(P.x,40,'neue Figur'));
 mark12();P.x=52;between12(0,()=>assert.equal(P.x,52,'weiter Sprung'));
 mark12();P.x+=.1;P.face=-3.1;glide.at[3]=3.1;
 between12(H/2,()=>{assert(abs(P.x-52.05)<1e-9);assert(abs(abs(P.face)-PI)<.01,'kuerzester Weg um die Drehung')});
 assert.equal(P.face,-3.1);
 mark12();assert.throws(()=>between12(H/2,()=>{throw Error('Bild')}));assert.equal(P.x,52.1);assert.equal(glide.exact,null);
 return 'ok'
}));

test('Zwischenbilder: Wachen gehen gleichmaessig statt in 20 Spruengen je Sekunde', lauf(() => {
 const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);bench10.y=map.ground(-118,70.5);
 P={...blank(),x:-60,s:-160,y:map.ground(-60,160),wallT:0,safe:[-60,0,-160]};
 night={step:0,ticks:0,caught:0,guards:officers10(),vaults:0,peak:0,soft:0,grace:0};
 for(let i=0;i<120;i++)tick10();
 let acc=0,bild=[],roh=[];
 for(let i=0;i<60;i++){
  acc+=1/60;while(acc+1e-10>=H){mark12();exploreStep({});tick10();acc-=H}
  between12(acc,()=>{let g=night.guards[0],q=guard12(g,night.ticks);bild.push(q.x);roh.push(g.x)})
 }
 const spanne=a=>{let d=a.slice(1).map((x,i)=>abs(x-a[i]));return max(...d)-min(...d)};
 assert(abs(roh.at(-1)-roh[0])>1,'die Wache geht');
 assert(spanne(roh)>.05&&spanne(bild)<1e-6,'roh '+spanne(roh)+', Bild '+spanne(bild));
 return {roh:spanne(roh),bild:spanne(bild)}
}));
