import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

const MIT = { vorspann: `let mode='game',writing=null,draw,mobile=false,calm=false,repaint=false;const localStorage={getItem:()=>null,setItem(){},removeItem(){}};` + BLICK };
const alle = [...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase', 'dawn'];
const STADTPLAN = `const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);bench10.y=map.ground(-118,70.5);let gesagt=[];say=t=>gesagt.push(t);draw=()=>{};
 const stell=(x,z)=>{const g=townSurface(x,z,map.ground(x,z)+1.2);P={...blank(),x,s:-z,y:g.y,wallT:0,surface:g.type,ground:true};return P};
 const nacht=(key,step=0)=>{const p=posts14.find(p=>p.key===key);return night={post:key,step,got:0,ticks:0,caught:0,guards:p.guards(),vaults:0,peak:0,soft:0,grace:0,check:null,calls:0,broken:0,hush14:0}};
 const lauf=(n,i={})=>{while(n-->0&&night){yaw=0;exploreStep(i);tick10()}};finish10=()=>{fertig=night.ticks;night=null};let fertig=0;`;
const pruefe = f => rechne(alle, `()=>{${STADTPLAN};return (${f})()}`, MIT);

test('Geschichte: fuenf Naechte, die ersten drei frei, danach oeffnet eine die naechste', () => pruefe(() => {
 assert.deepEqual(posts14.map(p=>p.key),['post','farben','dach','licht','morgen']);
 const offen=()=>posts14.filter(open15).map(p=>p.key).join();
 assert.equal(offen(),'post,farben,dach');
 for(const k of ['dach','post'])nights14[k]=[99,1];assert.equal(offen(),'post,farben,dach','zwei von dreien genuegen nicht');
 nights14.farben=[99,1];assert.equal(offen(),'post,farben,dach,licht');nights14.licht=[99,1];assert.equal(offen(),'post,farben,dach,licht,morgen');
 // Was eine Nacht braucht, gibt es, und es kommt vorher. Jede hat Worte von beiden und einen Schluss.
 for(const [i,p] of posts14.entries()){for(const k of p.needs||[])assert(posts14.findIndex(q=>q.key===k)<i&&posts14.some(q=>q.key===k),p.key+' braucht '+k);assert.deepEqual(p.talk.map(t=>t[0]).sort(),['Leo','Nia']);assert.equal(p.end.length,2)}
}));

test('Lichterkette: das Licht holt die naechste freie Streife an den Ort und nur dorthin', () => pruefe(() => {
 const licht=posts14.find(p=>p.key==='licht').steps[1],hecke=licht.spots.findIndex(q=>q.name==='Hecke'),q=licht.spots[hecke];
 // Genau die naehere kommt, sieht nach und geht wieder.
 let n=nacht('licht',1);n.guards[0].x=-120;n.guards[0].z=100;n.guards[1].x=-160;n.guards[1].z=99;stell(q.x,q.z);advance14(n);
 assert.equal(n.got,1<<hecke);assert(n.guards[0].order&&!n.guards[1].order,'falsche Streife');assert.deepEqual([n.guards[0].order.x,n.guards[0].order.z],[q.lure.x,q.lure.z]);
 // Wer steht, wo er ist, leuchtet nicht noch einmal.
 const vorher=gesagt.length;advance14(n);assert.equal(gesagt.length,vorher);
 stell(-60,160);let nah=99,zurueck=null;for(let k=0;k<60*20;k++){for(const g of n.guards)sense10(g,P,.05);radio14(n,.05);nah=min(nah,hypot(n.guards[0].x-q.lure.x,n.guards[0].z-q.lure.z));if(zurueck===null&&!n.guards[0].order&&!n.guards[0].path&&!n.guards[0].watch)zurueck=k*.05}
 assert(nah<3,'kommt nicht: '+nah);assert(zurueck&&zurueck<45,'geht nicht zurueck: '+zurueck);assert.equal(n.calls,0,'ein Licht ist kein Funkruf');
 // Ist die Streife noch zu einem Licht unterwegs, kehrt sie fuer das naechste um. Wo niemand kommt, steht das auch nicht da.
 n=nacht('licht',1);n.guards=[n.guards[0]];n.guards[0].x=-120;n.guards[0].z=100;stell(q.x,q.z);advance14(n);assert.match(gesagt.at(-1),/Licht an · Streife kommt · Noch 3/);
 const strasse=licht.spots.find(s=>s.name==='Strasse');stell(strasse.x,strasse.z);advance14(n);assert.deepEqual([n.guards[0].order.x,n.guards[0].order.z],[strasse.lure.x,strasse.lure.z],'kehrt nicht um');assert.match(gesagt.at(-1),/Streife kommt · Noch 2/);
 n=nacht('licht',1);n.guards.forEach(g=>g.watch=9);stell(q.x,q.z);advance14(n);assert.equal(gesagt.at(-1),'Licht an · Noch 3');
 // Wer gerade etwas verfolgt, ruft oder auf einen Funkruf hin unterwegs ist, laesst sich nicht ablenken.
 n=nacht('licht',1);n.guards[0].watch=1;n.guards[1].call={t:0};stell(q.x,q.z);advance14(n);assert(!n.guards[0].order&&!n.guards[1].order,'beschaeftigte Streife abgelenkt');
 // Alle vier Lichter fuehren zu Nia, in jeder Reihenfolge.
 n=nacht('licht',1);n.guards=[];for(const i of [3,1,0,2]){const s=licht.spots[i],g=townSurface(s.x,s.z,s.roof?100:map.ground(s.x,s.z)+1.2);P={...blank(),x:s.x,s:-s.z,y:g.y,wallT:0,surface:g.type,ground:true};assert.equal(n.step,1);advance14(n)}assert.equal(n.step,2)
}));

test('Morgenbild: Spruehen nur im Stehen, laut, und was gemalt ist, bleibt', () => pruefe(() => {
 const felder=posts14.find(p=>p.key==='morgen').steps[1],q=felder.spots[1];
 let n=nacht('morgen',1);n.guards=[];stell(q.x,q.z);P.face=0;lauf(120);
 assert(working15(P)&&n.fill[1]>.2&&n.fill[1]<.45,'nach einer Sekunde '+n.fill[1]);assert.equal(loud10(P),6.8);assert(abs(angle10(P.face-(wall15.turn+PI)))<.05,'schaut nicht zur Wand');
 const halb=n.fill[1];lauf(12,{x:1});assert(!working15(P),'sprueht im Gehen');const beim=n.fill[1];assert(beim>=halb&&beim<halb+.03);lauf(90,{x:1});lauf(60);
 assert(hypot(P.x-q.x,P.s+q.z)>1.5&&n.fill[1]===beim&&!working15(P),'malt weiter, obwohl niemand davor steht');assert(loud10(P)<1,'bleibt laut');
 // Zurueck und fertig: zusammen genau die verlangte Zeit.
 stell(q.x,q.z);let k=0;while(!(n.got&2)&&k++<900)lauf(1);assert(abs(k*H-(1-beim)*felder.hold)<.35,'Rest dauert '+k*H);assert.equal(n.got,2);assert(!working15(P)&&loud10(P)<1,'nach dem Feld noch laut');
 // Ein erwischter Lauf verliert kein Feld und keinen halben Strich.
 stell(felder.spots[2].x,felder.spots[2].z);lauf(130);const teil=n.fill[2];assert(teil>.2);n.guards=posts14.find(p=>p.key==='morgen').guards();n.guards[0].level=1;caught10();assert.equal(n.got,2);assert.equal(n.fill[2],teil);
 // Eine Streife hinter der Figur hoert das Spruehen, ohne sie zu sehen. Ohne Spruehen hoert sie nichts.
 for(const laut of [true,false]){n=nacht('morgen',1);stell(q.x,q.z);const g=n.guards[0];n.guards=[g];const [x,z]=beside15(0,5.6);g.x=x;g.z=z;g.angle=wall15.turn;if(!laut)n.got=2;let gehoert=false;for(let k=0;k<40;k++){lauf(1);gehoert||=g.heard}assert.equal(gehoert,laut)}
}));

test('Letzter Blick: laeuft zu Ende, auch wenn jemand wegläuft, und keine Streife stoert', () => pruefe(() => {
 const q=posts14.find(p=>p.key==='morgen').steps[3].spots[0],n=nacht('morgen',3),g=townSurface(q.x,q.z,100);P={...blank(),x:q.x,s:-q.z,y:g.y,wallT:0,surface:'Dach',ground:true};
 n.guards.forEach(w=>{w.x=q.x+3;w.z=q.z+9;w.angle=PI;w.level=.5});n.guards[0].call={t:.1,gap:0,to:1};lauf(20);assert(n.view>0);const [x,z]=[P.x,P.s];P.x-=6;P.y=map.ground(P.x,-P.s);let k=0;while(night&&k++<900){const g=n.guards[0];g.x=P.x+2;g.z=-P.s;g.angle=-PI/2;lauf(1)}
 assert(fertig&&fertig*H>3.2&&fertig*H<4,'Dauer '+fertig*H);assert.equal(n.caught,0);assert.equal(n.broken+n.calls,0,'ein Funkruf stoert');assert(!gesagt.some(t=>/Funk/.test(t)),gesagt.join())
}));

test('Freie Wand: fest, erreichbar, nicht im Weg', () => pruefe(() => {
 const w=wall15,auf=(u,d,y=.2)=>{const [x,z]=beside15(u,d);return blockTown(x,z,map.ground(x,z)+y,1.9)};
 for(let u=-w.half;u<=w.half;u+=.3)assert(auf(u,0),'Loch bei '+u);
 for(const u of [-6.6,-3.5,0,3.5,6.6])for(const d of [1,1.5,4,-1.6])assert(!auf(u,d),'versperrt '+[u,d]);
 // Niemand laeuft hindurch, auch nicht im Sprint und schraeg.
 for(const u of [-4,0,4])for(const dreh of [-.6,0,.6]){const [x,z]=beside15(u,3.2);night=null;stell(x,z);const r=w.turn+PI+dreh;for(let k=0;k<240;k++){yaw=0;exploreStep({x:sin(r),z:-cos(r)});const d=(P.x-w.x)*sin(w.turn)+(-P.s-w.z)*cos(w.turn),l=(P.x-w.x)*cos(w.turn)-(-P.s-w.z)*sin(w.turn);assert(abs(l)>w.half+.1||d>.2||P.y>w.y+w.tall-.3,'durch die Wand bei '+[u,dreh,d])}}
 // Kein Haus, kein Baum, keine Streife und kein Fundort steht in der Wand.
 const frei=(x,z)=>{const d=(x-w.x)*sin(w.turn)+(z-w.z)*cos(w.turn),l=(x-w.x)*cos(w.turn)-(z-w.z)*sin(w.turn);return abs(l)>w.half+.8||abs(d)>.8};
 for(const t of map.trees)assert(frei(t.x,t.z),'Baum');for(const h of map.homes)for(let a=0;a<=1;a+=.1)for(let b=0;b<=1;b+=.1)assert(frei(h.x+(a-.5)*h.w,h.z+(b-.5)*h.d),'Haus '+h.id);
 for(const p of posts14){for(const s of p.steps)for(const q of s.spots)assert(frei(q.x,q.z),p.key+' '+q.name);
  for(const g of p.guards()){const t=g.tour||[{x:g.ax,z:g.az},{x:g.bx,z:g.bz}];for(let i=0;i<t.length-(g.loop?0:1);i++)for(let k=0;k<=60;k++){const a=t[i],b=t[(i+1)%t.length];assert(frei(mix(a.x,b.x,k/60),mix(a.z,b.z,k/60)),p.key+': Streife laeuft durch die Wand')}}}
}));

test('Wandbild: jede Reihenfolge und jede Groesse laesst sich malen, jede Nacht aendert es', () => pruefe(() => {
 // Ein Zeichenblatt, das mitschreibt statt zu malen.
 const blatt=()=>{const s={tief:0,zahl:0,spur:0};const g=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{s.zahl++;if(k==='save')s.tief++;if(k==='restore'){s.tief--;assert(s.tief>=0,'restore ohne save')}for(const v of a)if(typeof v==='number'){assert(Number.isFinite(v),k+' mit '+v);s.spur=(s.spur*31+Math.round(v*8))%1e9}else if(typeof v==='string')s.spur=(s.spur*31+v.length)%1e9;return k==='createLinearGradient'||k==='createRadialGradient'?{addColorStop(){}}:undefined},set:(o,k,v)=>{o[k]=v;if(typeof v==='string')for(const c of v)s.spur=(s.spur*31+c.charCodeAt(0))%1e9;return true}});return [g,s]};
 const male=(mask,fields,b=2048,h=512)=>{const [g,s]=blatt();drawMural15(g,{mask,fields},b,h);assert.equal(s.tief,0,'save und restore gehen nicht auf');assert(s.zahl>900);return s.spur};
 // Jeder Stand laesst sich malen. Verschieden sein muessen die, die im Spiel vorkommen.
 const spuren=new Map();for(let m=0;m<32;m++){const s=male(m,m&16?7:0);if(m>7&&m!==15&&m!==31)continue;assert(!spuren.has(s),'gleiches Bild fuer '+m+' und '+spuren.get(s));spuren.set(s,m)}
 const feld=new Set();for(let f=0;f<8;f++)feld.add(male(15,f));assert.equal(feld.size,8);assert.equal(male(5,0),male(5,0),'zweimal gemalt, zweimal anders');male(31,7,900,300);
 // Der Stand folgt aus den Sternen und dem laufenden Auftrag.
 assert.deepEqual(done15(),{mask:0,fields:0});nights14.dach=[9,1];assert.deepEqual(done15(),{mask:4,fields:0});assert.equal(count15(),1);
 const n=nacht('morgen',1);n.got=5;assert.deepEqual(done15(),{mask:4,fields:5});n.step=2;n.got=0;assert.equal(done15().fields,7);night=null;assert.equal(done15().fields,0,'abgebrochen, also noch nicht gemalt');nights14.morgen=[9,1];assert.deepEqual(done15(),{mask:20,fields:7})
}));
