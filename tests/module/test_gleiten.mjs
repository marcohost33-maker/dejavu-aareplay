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

test('Weiche Hoehen: ein Ruck wird zum Weg, die Rechnung bleibt, Reisen bleiben Schnitte', lauf(() => {
 const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);
 const bericht={};
 // Ein Takt hebt die Figur um dy oder schiebt sie um dx. Kein gezeichneter Schritt darf das auf einmal zeigen.
 for(const [name,dx,dy] of [['Bank',0,-.69],['Rampe',0,.47],['Kante',.3,.26]]){
  P={...blank(),x:0,s:0,y:0,wallT:0};soft23.p=null;let orte=[];
  for(let i=0;i<60;i++){
   for(let k=0;k<2;k++){mark12();if(i===10&&!k){P.x+=dx;P.y+=dy}const echt=[P.x,P.y,P.s];jolt23();assert.deepEqual([P.x,P.y,P.s],echt,'Rechnung veraendert')}
   const echt=JSON.stringify(P);between12(0,()=>orte.push([P.x,P.y]),1/60);assert.equal(JSON.stringify(P),echt,'Zeichnen veraendert den Lauf')
  }
  const schritt=max(...orte.map((o,i)=>i?hypot(o[0]-orte[i-1][0],o[1]-orte[i-1][1]):0)),ruck=hypot(dx,dy);
  assert(schritt<ruck*.24,name+': Ruck von '+schritt);assert(schritt>ruck*.1,name+': zu traege');
  assert.deepEqual(orte.at(-1),[dx,dy],name+': Ziel verfehlt');bericht[name]=+schritt.toFixed(3)
 }
 // Gewoehnlicher Lauf, freier Fall und Treppenstufe gelten nicht als Ruck.
 P={...blank(),x:0,s:0,y:9,vy:-16,wallT:0};soft23.p=null;mark12();P.y-=16*H;P.x+=9*H;jolt23();assert.equal(soft23.p,null,'Fall als Ruck');
 mark12();P.vy=0;P.y+=.1;jolt23();assert.equal(soft23.p,null,'Stufe als Ruck');
 // Weiter als einen Meter: ein Schnitt, ebenso eine neue Figur.
 mark12();P.x+=40;jolt23();between12(0,()=>assert.equal(P.x,40+9*H,'Reise gleitet'),1/60);
 mark12();P.y+=.6;jolt23();assert.equal(soft23.p,P);P={...blank(),x:3,s:4,y:1};mark12();between12(0,()=>assert.equal(P.y,1,'neue Figur erbt den Ruck'),1/60);
 // Der Blick beim Buecken: hinunter und wieder hinauf in weichen Schritten, eine neue Figur sofort richtig.
 P={...blank()};eyes23(P,0);let h=eyes23(P,1/60),weit=0;assert(abs(h-1.12)<1e-9);
 for(const low of [true,false]){P.low=low;for(let i=0;i<60;i++){const n=eyes23(P,1/60);weit=max(weit,abs(n-h));h=n}assert(abs(h-(low?.82:1.12))<.001)}
 assert(weit<.065&&weit>.03,'Blickhoehe springt um '+weit);assert.equal(eyes23({low:true},1/60),.82);bericht.blick=+weit.toFixed(3);
 return bericht
}));
