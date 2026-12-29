// Regenrohre: an jedem Haus eines, hinauf schneller als an der Wand, hinunter ohne harte Landung.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;const key13=(a,b,c)=>b;" + BLICK };
const BUEHNE = { text: `
 let laut=[];const buehne=()=>{events=k=>laut.push(k);saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null;return m};
 const vor=(q,ab=1.35,neben=0)=>{const w=q.w,[x,z]=placeWall(w,w.u+neben,ab),g=townSurface(x,z,q.h.Y+1.3);P={...blank(),x,s:-z,y:g.y,wallT:0,ground:true,safe:[x,g.y,-z],surface:g.type,face:w.ang+PI};bag.hp=100;yaw=-w.ang;return w};
 const oben=(q,mehr={})=>{const [x,z]=placeWall(q.w,q.w.u,-.4);P={...blank(),x,s:-z,y:roofY(q.h,x),wallT:0,ground:true,safe:[x,9,-z],surface:'Dach',face:q.w.ang,...mehr};bag.hp=100;return P};
 const greif=q=>{const w=vor(q);for(let k=0;k<90&&P.mode!=='pipe';k++)exploreStep({x:-w.nx,jump:k===6,hold:true});return w};` };

test('Regenrohre: jedes Haus hat eines, jedes fuehrt aufs Dach und zurueck, schneller als die Wand und ohne Schaden', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne();assert.equal(m.homes.filter(h=>!h.pipes17?.length).length,0,'Haus ohne Rohr');assert(m.homes.filter(h=>h.edge).every(h=>h.pipes17.length===2),'Randhaeuser haben zwei');
  const rohr=[],wand=[],runter=[];
  for(const q of pipes17){
   const auf=neben=>{const w=vor(q,1.35,neben);let k=0,am=false;for(;k<1200&&!(P.surface==='Dach'&&P.ground);k++){exploreStep({x:-w.nx,jump:k===6,hold:true});am||=P.mode==='pipe'}return [k*H,am]};
   const [ta,am]=auf(0);assert(am&&ta<3,'Rohr an Haus '+q.h.id+' fuehrt nicht aufs Dach');rohr.push(ta);
   const [tb,bm]=auf(-Math.sign(q.w.u)*2.6);if(!bm&&tb<9)wand.push(tb);
   oben(q);let k=0;for(;k<900&&!(P.ground&&P.y<q.low+1);k++)exploreStep({low:true});assert(k<900,'kommt an Haus '+q.h.id+' nicht hinunter');assert.equal(bag.hp,100,'Schaden an Haus '+q.h.id);runter.push(k*H)
  }
  const mitte=a=>+a.sort((x,y)=>x-y)[a.length>>1].toFixed(2);assert(mitte(rohr)<.75*mitte(wand),'nicht schneller als die Wand');assert(mitte(runter)<1.6);
  return {rohre:pipes17.length,hinauf:mitte(rohr),wand:mitte(wand),hinunter:mitte(runter)}
 }, VOR)));
});

test('Regenrohre: loslassen haelt still, zurueck geht hinab, Sprung stoesst ab, im Zeitlauf bleibt alles beim Alten', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),q=pipes17.find(q=>q.h.id===143);let w=greif(q);assert.equal(P.mode,'pipe');assert(P.pipe.q===q);
 for(let k=0;k<30;k++)exploreStep({x:-w.nx});for(let k=0;k<30;k++)exploreStep({});const y=P.y;for(let k=0;k<240;k++)exploreStep({});assert(P.mode==='pipe'&&abs(P.y-y)<.02,'rutscht von selbst');assert.equal(loud10(P),0,'laut im Stillstand');
 for(let k=0;k<20;k++)exploreStep({x:w.nx});assert(P.y<y-.2,'zurueck geht nicht hinab');
 // Ein gehaltener Stick behaelt seine Richtung, bis er losgelassen wird. Erst dann zeigt der Blick zur Wand.
 w=vor(q);yaw=-w.ang+1.2;for(let k=0;k<60&&P.mode!=='pipe';k++)exploreStep({x:-w.nx,jump:k===6,hold:true});for(let k=0;k<20;k++)exploreStep({x:-w.nx});assert(abs(yaw+w.ang-1.2)<1e-9,'dreht unter dem Daumen');exploreStep({});assert(abs(yaw+w.ang)<1e-9,'schaut nicht zur Wand');
 for(const side of [0,1,-1]){w=greif(q);for(let k=0;k<50;k++)exploreStep({x:-w.nx});const x=P.x,s=P.s;exploreStep({jump:true,z:side});assert.equal(P.mode,'');for(let k=0;k<25;k++)exploreStep({z:side,hold:true});assert((P.x-x)*w.nx>.4,'stoesst sich nicht ab');if(side)assert((P.s-s)*side>.8,'springt nicht zur Seite '+side);assert.equal(P.mode,'')}
 // Der zweite Tipp gleich nach dem Griff gilt noch dem Griff.
 greif(q);exploreStep({jump:true});assert.equal(P.mode,'pipe');
 vor(q);P.race={};w=q.w;for(let k=0;k<90;k++)exploreStep({x:-w.nx,jump:k===6,hold:true});assert.notEqual(P.mode,'pipe','Rohr im Zeitlauf')
}, VOR));

test('Regenrohre: vom Dach nur mit einem frischen Tipp auf Tief, nicht im Sprint, nicht beim Schleichen', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),q=pipes17.find(q=>q.h.id===143),steigt=(i,mehr)=>{oben(q,mehr);for(let k=0;k<8;k++)exploreStep(i(k));return !!P.over17||P.mode==='pipe'};
 assert(headPipe17(oben(q)),'kein Hinweis am Rohr');assert.match(ways17(P),/Regenrohr hinunter/);
 assert(steigt(()=>({low:true})));assert(!steigt(()=>({low:true}),{wasLow10:true}),'schon gehalten');assert(!steigt(()=>({low:true,softLow:true})),'Leise laufen');assert(!steigt(()=>({low:true}),{vx:8.9}),'im Sprint');assert(!steigt(()=>({low:true}),{race:{}}),'im Zeitlauf');
 // Der Weg ueber die Kante springt nicht.
 oben(q);let d=0;for(let k=0;k<200&&P.mode!=='pipe';k++){const a=[P.x,P.y,P.s];exploreStep({low:true});d=max(d,hypot(P.x-a[0],P.y-a[1],P.s-a[2]))}assert(P.mode==='pipe'&&d<.12,'springt um '+d);
 // Rutschen hoert man weiter als Klettern, aber nicht so weit wie einen Sprung vom Dach.
 for(let k=0;k<60;k++)exploreStep({low:true});assert(P.mode==='pipe'&&loud10(P)>4&&loud10(P)<5.9)
}, VOR));

test('Regenrohre: Haende liegen am Rohr, Fuesse stemmen dagegen, nichts steckt in der Wand', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne(),h=writer();let wo,hand=0,fuss=0,wand=9,n=0;
  for(const id of [143,17,30]){const q=pipes17.find(q=>q.h.id===id),w=greif(q),miss=()=>{
    h.root.position.set(P.x,P.y,-P.s);h.root.rotation.set(0,P.face,0);h.pose('pipe',P.phase,1,1/60);pipePose17(h,P);h.root.updateMatrixWorld(true);if(P.mode!=='pipe'||P.age<.35)return;n++;
    for(const a of ['L','R']){
     const p=h.root.getObjectByName('S_HAND_'+a).localToWorld(V(0,-.032,0)),aus=(p.x-(q.h.x+w.nx*q.h.w/2))*w.nx;{const e=hypot(aus-axisD17(q,p.y),p.z-placeWall(w,w.u,0)[1]);if(e>hand){hand=e;wo=[a,P.y-headY17(q),p.y-q.eave,aus,axisD17(q,p.y),p.z-placeWall(w,w.u,0)[1],P.pipe.v]}}
     const f=h.root.getObjectByName('S_FOOT_'+a).localToWorld(V(0,0,0)),o=(f.x-(q.h.x+w.nx*q.h.w/2))*w.nx;if(P.y<headY17(q)-.8)fuss=max(fuss,hypot(o-axisD17(q,f.y),f.z-placeWall(w,w.u,0)[1]));wand=min(wand,aus,o)}
   };
   for(let k=0;k<400&&P.mode==='pipe';k++){exploreStep({x:-w.nx});if(k%2===0)miss()}
   oben(q);for(let k=0;k<300&&!(P.ground&&P.y<q.low+1);k++){exploreStep({low:true});if(k%2===0)miss()}
  }
  assert(n>100,'zu wenige Bilder '+n);assert(hand<.36,'Hand '+hand.toFixed(2)+' m vom Rohr '+wo);assert(fuss<.42,'Fuss '+fuss.toFixed(2)+' m vom Rohr');assert(wand>.01,'steckt in der Wand '+wand.toFixed(2));
  return {n,hand:+hand.toFixed(3),fuss:+fuss.toFixed(3),wand:+wand.toFixed(3)}
 }, VOR)));
});

test('Regenrohre: ziehen am Blick verdreht den Stick nicht, am Rohr so wenig wie beim Klettern und Hangeln', () => rechne([...MIT, BUEHNE], () => {
 // Stick nach vorn oder zur Seite, gelesen wie im Spiel: gedreht um den Blick.
 const m=buehne(),stick=(x,z)=>({x:x*cos(yaw)+z*sin(yaw),z:z*cos(yaw)-x*sin(yaw)}),q=pipes17.find(q=>q.h.id===143);
 for(const zug of [-.05,.05]){
  const w=greif(q);exploreStep({});let y=P.y;for(let k=0;k<50;k++){yaw+=zug;const alt=P.y;exploreStep(stick(0,1));assert(P.y>=alt-1e-9,'faehrt hinunter')}assert(P.y>y+1.5,'steht still '+(P.y-y));
  // Wer den Stick seit dem Griff haelt, behaelt seine Richtung, auch wenn der andere Daumen zieht.
  vor(q);yaw=-w.ang+.6;let k=0;for(;k<90&&P.mode!=='pipe';k++)exploreStep({...stick(0,1),jump:k===6,hold:true});assert.equal(P.mode,'pipe');y=P.y;for(k=0;k<50;k++){yaw+=zug;exploreStep(stick(0,1))}assert(P.y>y+1,'gehaltener Stick '+(P.y-y))
 }
 // Hangeln: rechts bleibt rechts.
 let haus=0;for(const h of m.homes.filter(h=>!h.edge).slice(0,40)){
  const w={h,nx:1,nz:0,u:0,l:h.d/2,ang:PI/2},[x,z]=placeWall(w,0,1.35),g=townSurface(x,z,h.Y+1.3);if(!g||g.house||blockTown(x,z,g.y,1.89))continue;P={...blank(),x,s:-z,y:g.y,wallT:0,ground:true,safe:[x,g.y,-z],surface:g.type,face:w.ang+PI};yaw=-w.ang;
  for(let k=0;k<400&&P.mode!=='hang';k++)exploreStep({...stick(0,1),jump:k===6,hold:true});if(P.mode!=='hang')continue;exploreStep({});
  const r=[cos(yaw),sin(yaw)];let von=[P.x,-P.s];for(let k=0;k<60;k++){yaw+=.05;exploreStep(stick(1,0))}assert.equal(P.mode,'hang');assert((P.x-von[0])*r[0]+(-P.s-von[1])*r[1]>1,'hangelt nicht nach rechts');haus++
 }
 assert(haus>5,'zu wenige Haeuser '+haus)
}, VOR));

test('Regenrohre: wer rutscht, bremst auf den letzten zwei Metern und kommt so leise an wie nach einem Schritt', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne();for(const id of [143,17,30]){
  const q=pipes17.find(q=>q.h.id===id);oben(q);laut=[];let v=0,top=0,k=0;for(;k<900&&!(P.ground&&P.y<q.low+1);k++){if(P.mode==='pipe'){v=P.pipe.v;top=min(top,v)}exploreStep({low:true})}
  assert(top< -6,'rutscht nicht '+top);assert(v> -3,'kommt mit '+v+' an');assert(!laut.includes('land'),'klingt wie ein Sprung');exploreStep({});assert(loud10(P)<=2,'Wachen hoeren die Ankunft '+loud10(P))}
}, VOR));
