import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

const SPEICHER = `let mode='game',writing=null,draw;const laden=new Map(),localStorage={getItem:k=>laden.get(k)??null,setItem(k,v){if(voll14)throw Error('voll');laden.set(k,String(v))},removeItem(k){laden.delete(k)}};let voll14=false;`;
const MIT = { vorspann: SPEICHER + BLICK };
const alle = [...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase'];

test('Funkruf: braucht Sicht und Zeit, bricht ab, nennt nur den letzten Ort, macht niemanden schneller sicher', t => {
 t.diagnostic(JSON.stringify(rechne([...alle, 'beat'], () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);bench10.y=map.ground(-118,70.5);const dt=.05;
  const neu=()=>{night={post:'post',step:1,got:0,ticks:0,caught:0,guards:officers10(),hush14:0,calls:0,broken:0};night.guards[0].x=-127;night.guards[0].wait=9;P={...blank(),x:-118.2,s:-73,wallT:0,ground:true};P.y=map.ground(P.x,73);P.v=P.vx=0;return night};
  const denk=()=>{for(const g of night.guards)sense10(g,P,dt);radio14(night,dt)};
  const weg={x:-60,s:-160},hin=q=>{P.x=q.x;P.s=q.s};
  // Bleibt die Figur in Sicht, geht der Ruf durch. Die Wache wird genau so schnell sicher wie ohne Funk.
  let n=neu(),pegel=[],start=null,durch=null,zwei=n.guards[1],fremd=[];
  for(let k=0;k<60&&!durch;k++){denk();pegel.push(n.guards[0].level);if(n.guards[0].call&&start===null){start=k;assert(n.guards[0].seen&&n.guards[0].level>=.25);fremd=[n.guards[0].x,n.guards[0].z]}if(n.calls)durch=k}
  assert(start!==null&&durch,'kein Ruf');const dauer=(durch-start)*dt;assert(dauer>=.7&&dauer<1,'Vorlauf '+dauer);
  assert(zwei.order&&zwei.order.x===-118.2&&zwei.order.z===73,'falscher Ort');
  neu();const ohne=[];for(let k=0;k<pegel.length;k++){for(const g of night.guards)sense10(g,P,dt);ohne.push(night.guards[0].level)}
  // Ohne Funk geht die Wache auf die Figur zu und wird dadurch hoechstens schneller sicher, nie langsamer.
  pegel.forEach((v,k)=>assert(v<=ohne[k]+1e-9&&v>ohne[k]-.05,'Funk aendert die Sicherheit: '+v+' statt '+ohne[k]));
  // Die Gerufene kennt nur den genannten Ort. Wo die Figur inzwischen ist, aendert nichts, solange niemand sie bemerkt.
  const spuren=[];
  for(const ort of [weg,{x:-190,s:100}]){
   n=neu();for(let k=0;k<60&&!n.calls;k++)denk();hin(ort);let spur='',nah=1e9,hoch=0,ruhig=null;let sucht=0;
   for(let k=0;k<20*60;k++){denk();const g=n.guards[1];spur+=g.x.toFixed(4)+g.z.toFixed(4);nah=min(nah,hypot(g.x+118.2,g.z-73));hoch=max(hoch,g.level);assert(!g.call,'Gerufene ruft weiter');if(g.state==='search'){sucht++;assert.equal(heat14(P),2,'Musik merkt die Suche nicht')}if(!g.order&&!g.path&&!g.watch&&ruhig===null)ruhig=k*dt}
   assert.equal(n.calls,1);assert.equal(hoch,0,'Gerufene ist sicher, ohne etwas gesehen zu haben');assert(nah<3,'kommt nicht nachsehen: '+nah);assert(ruhig&&ruhig<40,'geht nicht zurueck: '+ruhig);assert(sucht>20);assert.equal(heat14(P),0,'Musik bleibt aufgeregt');
   const g=n.guards[1];assert(abs(g.x+105.8)<.05&&g.z>=62.9&&g.z<=73.1,'nicht auf der Runde: '+[g.x,g.z]);spuren.push(spur);fremd=[nah,ruhig]
  }
  assert.equal(spuren[0],spuren[1],'Gerufene weiss, wo die Figur wirklich ist');
  // Rechtzeitig weg: der Ruf bricht ab, niemand kommt, danach ist Pause.
  n=neu();let sek=0;for(let k=0;k<60&&!n.guards[0].call;k++)denk();for(let k=0;k<8;k++)denk();assert(n.guards[0].call&&!n.calls);hin(weg);
  for(let k=0;k<20*20;k++){denk();assert(!n.guards[1].order,'kommt trotz Abbruch')}assert.equal(n.broken,1);assert.equal(n.calls,0);
  // Nie zwei Rufe kurz hintereinander, auch wenn die Figur dauernd in Sicht ist.
  n=neu();const zeiten=[];for(let k=0;k<20*60;k++){const c=n.calls;for(const g of n.guards){sense10(g,P,dt);g.level=min(g.level,.9)}radio14(n,dt);if(n.calls>c){zeiten.push(+(k*dt).toFixed(2));n.guards[1]=officers10()[1]}}
  assert(zeiten.length>=3,'zu wenig Rufe fuer die Messung');
  for(let k=1;k<zeiten.length;k++)assert(zeiten[k]-zeiten[k-1]>=16,'Rufe zu dicht');
  // Aus einem Haus oder zu weit weg hoert die andere nichts.
  n=neu();n.guards[1].x=-60;n.guards[1].z=150;for(let k=0;k<40;k++)denk();assert(!n.guards[0].call&&!n.calls,'ruft ohne Empfaenger');
  return {vorlauf:+dauer.toFixed(2),naheAmOrt:+fremd[0].toFixed(2),zurueckNach:fremd[1],rufe:zeiten}
 }, MIT)));
});

test('Auftraege: jeder ist zu Ende spielbar, fehlerfrei und mit allen Sternen, Kontrollpunkte sind sicher', t => {
 t.diagnostic(JSON.stringify(rechne(alle, () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);bench10.y=map.ground(-118,70.5);visits.add('Dächer');visits.add('Dachsprung');draw=()=>{};
  let ende=null,p;finish10=()=>{ende=night.ticks};
  const lebt=()=>!ende&&night.ticks<120*200;
  const go=(i={},n=1)=>{while(n-->0&&lebt()){yaw=0;exploreStep(i);tick10()}};
  const da=c=>lebt()&&night.caught===c;
  function fuss(X,Z,nah=.35){
   let s=street9({x:P.x,z:-P.s},{x:X,z:Z}),r;do r=s.next();while(!r.done);assert(r.value,'kein Weg '+[P.x,-P.s,X,Z]);const c=night.caught;
   for(const q of r.value.slice(1))for(let n=0;da(c)&&n<4000;n++){const dx=q.x-P.x,dz=-q.z-P.s,d=hypot(dx,dz);if(d<nah)break;go({x:dx/d,z:dz/d})}
   return night.caught===c
  }
  function runter(to){
   if(P.surface!=='Dach')return true;const h=townSurface(P.x,-P.s,P.y+.3)?.house;assert(h,'Dach ohne Haus');
   const s=Math.sign(to.x-h.x)||1,c=night.caught;
   for(let n=0;da(c)&&(P.y>map.ground(P.x,-P.s)+.3||!P.ground)&&n<2500;n++)go(P.ground?{x:s}:{low:P.vy<-3&&P.y-map.ground(P.x,-P.s)<2.4,x:s*.4});
   go({},30);return night.caught===c
  }
  function dach(q){
   const h=map.homes.find(h=>abs(q.x-h.x)<h.w/2&&abs(q.z-h.z)<h.d/2),c=night.caught;
   if(P.surface!=='Dach'||townSurface(P.x,-P.s,P.y+.3)?.house!==h){
    if(!runter(q))return false;
    const [x,z,dx,dz]=[[h.x-h.w/2-1.1,q.z,1,0],[h.x+h.w/2+1.1,q.z,-1,0],[q.x,h.z-h.d/2-1.1,0,-1],[q.x,h.z+h.d/2+1.1,0,1]].filter(([x,z])=>walk9(x,z,.3)).sort((a,b)=>hypot(a[0]-P.x,a[1]+P.s)-hypot(b[0]-P.x,b[1]+P.s))[0];
    if(!fuss(x,z))return false;
    go({},20);go({x:dx,z:dz},3);go({x:dx,z:dz,jump:true,hold:true});for(let n=0;da(c)&&n<1500&&!(P.ground&&P.surface==='Dach'&&!P.mode);n++)go({x:dx,z:dz,hold:true})
   }
   const st=night.step,g=night.got;
   for(let n=0;da(c)&&night.step===st&&night.got===g&&n<1500;n++){const dx=q.x-P.x,dz=-q.z-P.s,d=hypot(dx,dz)||1;go(d>.3?{x:dx/d,z:dz/d}:{})}
   assert(!da(c)||night.step!==st||night.got!==g,'nicht aufs Ziel '+q.name);return night.caught===c
  }
  function beginn(warte){
   ende=null;bag.hp=100;const st=p.start||{x:stop9(0).x,z:stop9(0).z-2.8},g=base14(st);P={...blank(),x:st.x,s:-st.z,y:g.y,wallT:0};
   night={post:p.key,step:0,got:0,ticks:0,caught:0,guards:p.guards(),vaults:0,peak:0,soft:0,grace:0,check:null,calls:0,broken:0,hush14:0};go({},warte)
  }
  /** Vor einem Feld stehen bleiben, bis es fertig ist. */
  function feld(q){const c=night.caught,st=night.step,g=night.got;if(!runter(q)||!fuss(q.x,q.z,.35))return false;for(let n=0;da(c)&&night.step===st&&night.got===g&&n<1500;n++)go();assert(!da(c)||night.step!==st||night.got!==g,'Feld wird nicht fertig '+q.name);return night.caught===c}
  const spiel=()=>{for(let n=0;!ende&&lebt()&&n<60;n++){const q=next14(),halt=p.steps[night.step].hold;if(!(halt?feld(q):q.roof?dach(q):runter(q)&&fuss(q.x,q.z,1.2))&&!ende)go({},(night.caught*271)%1300)}};
  const bericht={};
  for(const [key,warte] of [['post',600],['farben',2200],['dach',1800],['licht',0],['morgen',0]]){
   p=posts14.find(p=>p.key===key);beginn(warte);spiel();assert(ende,key+' nicht geschafft');
   assert.equal(stars14(p,ende,night.caught+(night.spotted||0)),7,key+' '+[ende*H,night.caught,night.spotted]);assert(ende*H>p.goal*.2,key+' Zeitziel sagt nichts');bericht[key]=+(ende*H).toFixed(1);
   // Ertappt an jedem Fundort: zurueck genau dort, auf dem Dach oder im Zimmer und nicht im Haus darunter, und erst einmal ausser Sicht.
   for(const q of [p.check,...p.steps.filter(s=>s.thing).flatMap(s=>s.spots)]){
    beginn(0);night.check=q===p.check?null:q;night.guards[0].level=1;caught10();
    const s=townSurface(q.x,q.z,P.y+.05);assert(s&&abs(s.y-P.y)<.01&&(!q.roof||s.type==='Dach')&&!blockTown(P.x,-P.s,P.y,1.9),(q.name||key)+': Rueckkehr in die Wand');assert.equal(P.surface==='Dach',!!q.roof);
    go({},120*8);assert(!night.guards.some(g=>g.level>0)&&night.caught===1,(q.name||key)+': gleich wieder gesehen')
   }
  }
  // Die drei Dosen gehen in jeder Reihenfolge, jede zaehlt einmal, erst dann geht es weiter.
  p=posts14[1];for(const folge of [[0,1,2],[2,1,0],[1,2,0]]){
   beginn(0);night.guards=[];night.step=1;folge.forEach((i,n)=>{const q=p.steps[1].spots[i];P={...blank(),x:q.x,s:-q.z,y:base14(q).y,wallT:0,ground:true,surface:base14(q).type};assert.equal(night.step,1);advance14(night);const got=night.got;if(n<2){advance14(night);assert.equal(night.got,got);assert.equal(open14().length,2-n)}});
   assert.equal(night.step,2);assert.equal(night.got,0)
  }
  // Wer neben einer eingesammelten Dose stehen bleibt, liest die Meldung einmal und nicht in jedem Schritt.
  {let n=0;const alt=say;say=()=>{n++};beginn(0);night.guards=[];night.step=1;n=0;const q=p.steps[1].spots[1];P={...blank(),x:q.x,s:-q.z,y:base14(q).y,wallT:0,ground:true,surface:base14(q).type};for(let k=0;k<30;k++)advance14(night);say=alt;assert.equal(n,1,'Meldungen')}
  // Unter dem Dach und im Stockwerk darueber zaehlt nicht.
  beginn(0);night.guards=[];night.step=1;const q=p.steps[1].spots[0];P={...blank(),x:q.x,s:-q.z,y:map.ground(q.x,q.z),wallT:0,ground:true,surface:'Weg'};advance14(night);assert.equal(night.got,0);
  return bericht
 }, MIT)));
});

test('Sterne: bleiben je Auftrag die besten, auch neben einem anderen Fenster, und kaputte Staende werden aufgehoben', () => rechne(alle, () => {
 const [post,farben]=posts14,sek=s=>Math.round(s/H);
 assert.equal(stars14(post,sek(45),0),7);assert.equal(stars14(post,sek(45)+1,0),3);assert.equal(stars14(post,sek(10),2),5);assert.equal(row14(5),'★☆★');
 readNights14();assert.equal(count14(),0);
 assert(keep14(post,sek(60),3));assert(keep14(post,sek(40),5));assert.deepEqual(nights14.post,[sek(40),7]);
 assert(keep14(post,sek(90),1));assert.deepEqual(nights14.post,[sek(40),7],'schlechterer Lauf nimmt nichts weg');
 // Ein anderes Fenster war schneller.
 laden.set(nightKey14,JSON.stringify({post:[sek(30),7],farben:[sek(80),5]}));keep14(farben,sek(85),3);
 assert.deepEqual(JSON.parse(laden.get(nightKey14)),{post:[sek(30),7],farben:[sek(80),7]});assert.equal(count14(),6);
 voll14=true;assert.equal(keep14(post,sek(20),7),false);assert.deepEqual(nights14.post,[sek(20),7]);
 // Es gilt auch nach dem naechsten Lesen noch, und sobald wieder Platz ist, wird es mitgespeichert.
 readNights14();assert.deepEqual(nights14.post,[sek(20),7],'gilt noch in dieser Sitzung');assert.equal(keep14(post,sek(50),1),false);readNights14();assert.deepEqual(nights14.post,[sek(20),7],'schlechterer Lauf ohne Speicher');voll14=false;
 assert(keep14(farben,sek(70),1));assert.deepEqual(JSON.parse(laden.get(nightKey14)),{post:[sek(20),7],farben:[sek(70),7]});assert.equal(Object.keys(loose14).length,0,'Merkzettel bleibt liegen');
 for(const boese of ['[','null','[]','7','{"post":[1]}','{"post":[0,1]}','{"post":[5,8]}','{"post":[5,2]}','{"post":[5.5,1]}','{"nix":[5,1]}','{"__proto__":[5,1]}','{"post":[99999999999,1]}','{"post":["5",1]}']){
  kept.clear();locked.clear();laden.clear();laden.set(nightKey14,boese);readNights14();assert.equal(count14(),0,boese);assert.equal(laden.get(nightKey14+rescueMark),boese,'aufgehoben '+boese)
 }
 assert(nightsOk14({post:[5,1],dach:[7,7]}));assert(targets12.has(nightKey14))
}, MIT));
