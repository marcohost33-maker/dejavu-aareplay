// Hausschatten als Versteck und die Suche nach einer Verfolgung. Der Umriss wird gegen Strahlen zur Sonne geprueft, nicht gegen sich selbst.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK };
const BUEHNE = { text: `
 const buehne=()=>{events=()=>{};saveInk=()=>{};say=()=>{};finish10=()=>{};align10=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);bench10.y=m.ground(-118,70.5);return m};
 const stell=(m,x,z)=>{P={...blank(),x,s:-z,wallT:0,ground:true};P.y=townSurface(x,z,m.ground(x,z)+1).y;P.safe=[P.x,P.y,P.s];return P};
 const nacht=()=>{night={post:'dach',step:1,got:0,ticks:0,caught:0,guards:[patrol10('Security',-130,73,-121,73,10.8,.86),patrol10('Polizei',-105.8,63,-105.8,73,12,.89)],vaults:0,peak:0,soft:0,grace:0,check:null,calls:0,broken:0,hush14:0};return night};
 const zufall=q=>()=>(q=(q*16807)%2147483647)/2147483647;` };

test('Schatten: der Umriss stimmt mit Strahlen zur Sonne ueberein, das Bild nutzt dieselbe Sonne, eine Abfrage kostet Mikrosekunden', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE, 'light'], () => {
  const m=buehne(),s=V(...sun17).normalize(),z01=zufall(7);let gleich=0,n=0,dunkel=0;
  for(let k=0;k<2600;k++){
   const x=-185+z01()*95,z=30+z01()*140,g=townSurface(x,z,z01()<.4?100:m.ground(x,z)+1);if(!g||blockTown(x,z,g.y,1.8))continue;n++;
   let v=false;for(let l=.3;l<40;l+=.12){const X=x+s.x*l,Z=z+s.z*l,Y=g.y+shade17.high+s.y*l;if((town.near(X,Z).some(h=>h.solid)||hypot(X-wall15.x,Z-wall15.z)<7)&&blockTown(X,Z,Y,.02,0,true)){v=true;break}}
   const d=dark17(x,z,g.y);if(d)dunkel++;if(d===v)gleich++}
  assert(n>1500&&gleich/n>.985,'Umriss '+gleich+' von '+n);assert(dunkel/n>.1&&dunkel/n<.35,'Anteil Schatten '+dunkel/n);
  assert(sunKey13.distanceTo(s)<1e-9,'Licht und Versteck haben verschiedene Sonnen');
  const t0=performance.now();for(let k=0;k<4000;k++)dark17(-120+k%9,95,-1);const us=(performance.now()-t0)/4;assert(us<120,'zu langsam '+us);
  return {n,gleich:+(gleich/n).toFixed(4),dunkel:+(dunkel/n).toFixed(3),us:+us.toFixed(1)}
 }, VOR)));
});

test('Schatten: verkuerzt die Sicht auf gut die Haelfte, nur ohne Rennen und ohne Lampe, und flackert an der Kante nicht', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne();let ort=null;for(let x=-150;x<-100&&!ort;x+=1)for(let z=60;z<160;z+=1)if(dark17(x,z,m.ground(x,z))&&walk9(x,z)&&!town.near(x,z).some(h=>h.solid&&abs(x-h.x)<h.w/2+2&&abs(z-h.z)<h.d/2+2)){ort=[x,z];break}
 const [x,z]=ort;stell(m,x,z);assert(!cover17(P));dusk17(P);dusk17(P);assert(!P.dark17,'ein kurzer Schritt zaehlt schon');dusk17(P);assert(P.dark17&&cover17(P));
 P.vx=8.9;assert(!cover17(P),'wer rennt, faellt auf');P.vx=5.35;assert(cover17(P),'Joggen deckt noch');P.vx=0;
 town.lampPosts=[[x+3,z]];assert(!dark17(x,z,P.y),'unter der Lampe ist Licht');town.lampPosts=[];
 // Derselbe Abstand, einmal hell, einmal dunkel. Freie Sicht ist hier nicht die Frage, darum steht nichts dazwischen.
 clearSight10=()=>true;const g=patrol10('Security',x,z,x,z,10.8,.86),sieht=(d,dark,low=false)=>{Object.assign(g,{x:x-d,z,angle:PI/2,level:0,watch:0,seen:false});P.dark17=dark;P.low=low;sense10(g,P,.05);return g.seen};
 const weite=(dark,low)=>{let d=1;while(d<16&&sieht(d,dark,low))d+=.05;return d},hell=weite(false),dunkel=weite(true);
 assert(abs(dunkel/hell-shade17.near)<.05,'Sicht '+dunkel+' statt '+hell);assert(weite(true,true)<weite(false,true),'geduckt hilft der Schatten nicht');
 for(const dark of [false,true]){P.dark17=dark;P.low=false;g.seen=false;assert(abs(sight17(g,false,cover17(P))-weite(dark))<.35,'Radar und Sinn sind verschieden')}
 // Aus der Naehe hilft er nicht.
 assert(sieht(2,true),'neben der Wache unsichtbar')
}, VOR));

test('Schatten: auf dem Radar liegen dieselben Umrisse, der Pfeil und die Zeile sagen es', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne();for(const [x,z] of [[-120,95],[-131,96],[-108,60],[-140,130]]){const Y=m.ground(x,z)+shade17.high,list=shadows17(x,z,Y,46);assert(list.length&&list.every(s=>s.length>2&&s.flat().every(Number.isFinite)));
  for(let k=0;k<60;k++){const X=x+(k%8-4)*5,Z=z+((k>>3)-4)*5;assert.equal(list.some(s=>inside17(s,X,Z)),shadows17(X,Z,Y).some(s=>inside17(s,X,Z)),'Radar und Abfrage verschieden bei '+[X,Z])}}
}, VOR));

test('Suche: jede Wache nimmt eine eigene Hausecke, kommt an, schaut nach und geht zurueck auf ihre Runde', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne(),z01=zufall(11),abstand=[],dauer=[];let laeufe=0,an=0,ecken=0;
  for(const [x,z] of [[-126,72.5],[-126,96],[-128,130],[-107,100],[-137,110]])for(let k=0;k<8;k++){
   const X=x+(z01()-.5)*3,Z=z+(z01()-.5)*3;if(!walk9(X,Z))continue;stell(m,X,Z);const [g,h]=nacht().guards,a=z01()*TAU;let ok=false;
   for(let v=0;v<40&&!ok;v++){const e=z01()*TAU,r=3+4*z01();g.x=X+r*sin(e);g.z=Z+r*cos(e);h.x=X+16*sin(e+2);h.z=Z+16*cos(e+2);ok=walk9(g.x,g.z)&&walk9(h.x,h.z)}if(!ok)continue;
   // Hier beginnt fuer beide die Runde, dorthin gehoeren sie zurueck.
   for(const q of [g,h])Object.assign(q,{ax:q.x,az:q.z,bx:q.x,bz:q.z});
   Object.assign(g,{hunt:true,level:.5,lastX:X,lastZ:Z,path:[],far:900,budget:999,watch:2,gap17:4.5,run17:[sin(a),cos(a)]});send14(h,X,Z);night.hunt={t:9,gap:4.6};
   // Die Figur ist weg. Niemand darf davon wissen.
   P.x=-190;P.s=160;P.y=m.ground(-190,-160);const n=split17(night);night.hunt=null;assert.equal(n,2);laeufe++;
   const ziel=[g,h].map(q=>[q.order.x,q.order.z]);assert(ziel.every(([a,b])=>hypot(a-X,b-Z)<=seek17.to+.1),'sucht zu weit weg');
   const d=hypot(ziel[0][0]-ziel[1][0],ziel[0][1]-ziel[1][1]);abstand.push(d);if(d>=6)ecken++;
   const da=[99,99];let t=0;for(;t<120*60&&(g.path||h.path||g.watch||h.watch);t++){night.ticks++;if(night.ticks%6===0){for(const q of night.guards)sense10(q,P,.05);radio14(night,.05)}[g,h].forEach((q,i)=>da[i]=min(da[i],hypot(q.x-ziel[i][0],q.z-ziel[i][1])))}
   for(const e of da)if(e<1.3)an++;
   assert([g,h].every(q=>!q.path&&!q.order&&hypot(q.x-q.ax,q.z-q.az)<1),'nicht zurueck auf der Runde nach '+(t*H).toFixed(0)+' s: '+JSON.stringify([g,h].map(q=>[!!q.path,!!q.order,q.state,q.watch,q.x,q.z,q.ax,q.az,q.bx,q.bz])));dauer.push(t*H)
  }
  abstand.sort((a,b)=>a-b);dauer.sort((a,b)=>a-b);assert(laeufe>25,'zu wenige Laeufe '+laeufe);
  assert(ecken/laeufe>.9,'suchen am selben Ort: '+ecken+' von '+laeufe);assert(an/laeufe/2>.85,'kommen nicht an: '+an+' von '+2*laeufe);
  return {laeufe,ecken,an,abstand:+abstand[abstand.length>>1].toFixed(1),dauer:+dauer[dauer.length>>1].toFixed(1)}
 }, VOR)));
});

test('Schatten: mit Energy im Bauch ist Joggen immer noch kein Rennen', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne();stell(m,-120,95);P.dark17=true;P.vx=5.35*1.24;bag.boost=0;assert(!cover17(P));bag.boost=5;assert(cover17(P),'Joggen mit Energy');P.vx=8.9;assert(!cover17(P),'Rennen')
}, VOR));

test('Suche: am Wasser und am Stadtrand, wo es keine Hausecke gibt, gehen sie trotzdem an verschiedene Orte, und nur dann heisst es getrennt', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne();let n=0,eins=0,ohne=0;
  for(let x=-194;x<-84;x+=5)for(let z=-118;z<184;z+=7){
   if(!walk9(x,z)||corners17(x,z).length)continue;ohne++;stell(m,x,z);const [g,h]=nacht().guards;Object.assign(g,{x:x+4,z,hunt:true,level:.5,lastX:x,lastZ:z,path:[],gap17:4.5,run17:[0,1]});Object.assign(h,{x:x-14,z,hunt:true,level:.5,lastX:x,lastZ:z,path:[],gap17:5});night.hunt={t:9,gap:4.6};
   const orte=split17(night),d=hypot(g.order.x-h.order.x,g.order.z-h.order.z);n++;assert.equal(orte>1,d>.1,'der Satz stimmt nicht');if(d<6)eins++;else for(const q of [g,h])assert(walk9(q.order.x,q.order.z),'Ort nicht begehbar')
  }
  assert(n>40,'zu wenige Orte '+n);assert(eins/n<.05,'am selben Ort: '+eins+' von '+n);return {ohne,eins}
 }, VOR)));
});
