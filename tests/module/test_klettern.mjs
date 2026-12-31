import test from 'node:test';
import assert from 'node:assert/strict';
import { rechne, STADT, BLICK } from './laden.mjs';

// Ein ganzer Aufstieg je Fassade, Schritt fuer Schritt wie im Spiel, nur ohne Bild. bilder: Schritte je gezeichnetem Bild.
// klassisch: das Tempo der Zeitlaeufe und Naechte, sonst das schnellere des freien Spiels.
const lauf = (bilder, klassisch) => rechne(STADT, () => {
 visits.add('Dächer');
 let map=aareSource(()=>{}),actor=writer(),b=actor.root;town={map,lampPosts:[]};townIndex(map);
 const out={fassaden:0,griffe:0,rutsch:0,luecke:0,tief:0,sprung:0,wo:'',kante:0,tritte:0,trittRutsch:0};
 const palm=n=>b.getObjectByName('S_HAND_'+n).localToWorld(V(0,-.032,0)),ankle=n=>b.getObjectByName('S_FOOT_'+n).getWorldPosition(V());
 for(let h of map.homes)for(let [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
  if((h.id+nx*2+nz)%werte.jede&&!(h.edge&&nz===1))continue;
  const w={h,nx,nz,u:h.edge?1.1:.4,l:(nx?h.d:h.w)/2,ang:Math.atan2(nx,nz)},[x,z]=placeWall(w,w.u,.5);
  P={...blank(),x,s:-z,y:max(map.ground(x,z),h.Y-1)+.2,wallT:0,...(werte.klassisch?{race:{id:0}}:{})};if(!roofGrip(w))continue;
  out.fassaden++;P.t=0;const halt={R:null,L:null},tritt={R:null,L:null};let vor=null,n=0;
  while(['climb','hang','pull'].includes(P.mode)&&n<900){
   for(let j=0;j<werte.bilder&&P.mode;j++){n++;P.t+=H;handleTownAction(P.mode==='hang'&&P.age>.3?{jump:true}:{})}
   if(!P.mode)break;
   actor.pose(P.k,P.phase,0,werte.bilder*H);b.position.set(P.x,P.y,-P.s);b.rotation.y=P.face;actor.grip11(P,werte.bilder*H);b.updateMatrixWorld(true);
   const rise=P.ty-P.fy,lap=rise/max(1,Math.round(rise/wall14.stride)),way=P.y-P.fy,rest=P.ty-P.y,here=spot14(w,P);
   for(const [name,offset] of [['R',0],['L',.5]]){
    const p=palm(name),l=P.mode==='climb'&&limb14(way-.35,lap,offset,wall14.hand,1.47),u=(p.x-h.x)*nz-(p.z-h.z)*nx,d=(p.x-h.x)*nx+(p.z-h.z)*nz-(nx?h.w:h.d)/2;
    if(P.mode==='climb')out.tief=min(out.tief,d);
    // Halten heisst: die Hand ist an der Reihe, der Koerper ist an der Wand.
    if(l.holds&&way>.5&&rest>1.4&&!porch14(w,P.y)){
     const g=halt[name]??={n:0};if(++g.n===werte.fang){g.p=p;out.griffe++}if(g.p){out.rutsch=max(out.rutsch,g.p.distanceTo(p));out.luecke=max(out.luecke,abs(d-.09))}
    }else halt[name]=null;
    const a=ankle(name),ll=P.mode==='climb'&&limb14(way-.35-.06*lap,lap,offset?0:.5,wall14.foot,.53);
    if(ll.holds&&way>.5&&rest>1.4&&!porch14(w,P.y)){const g=tritt[name]??={n:0};if(++g.n===werte.fang){g.p=a;out.tritte++}if(g.p)out.trittRutsch=max(out.trittRutsch,g.p.distanceTo(a))}else tritt[name]=null;
    if(P.mode==='hang'&&P.age>.05){const e=edge14(w,u);out.kante=max(out.kante,hypot(p.y-e.y,d-e.d))}
   }
   const jetzt=actor.joints.map(j=>j.quaternion.clone());
   if(vor)jetzt.forEach((q,i)=>{const s=q.angleTo(vor[i]);if(s>out.sprung){out.sprung=s;out.wo=actor.joints[i].name+' '+P.mode+' Weg '+way.toFixed(2)+' Rest '+rest.toFixed(2)+' t '+P.t.toFixed(2)+' Haus '+h.id+' '+nx+nz}});vor=jetzt
  }
 }
 return out
}, { vorspann: BLICK, werte: { bilder, klassisch, jede: 6, fang: bilder > 3 ? 3 : klassisch ? 5 : 4 } });

test('Klettern: Haende und Fuesse halten feste Punkte an Wand, Balkon und Dachkante, kein Gelenk springt', t => {
 for (const [name, bilder, klassisch] of [['60 Bilder klassisch', 2, true], ['30 Bilder klassisch', 4, true], ['60 Bilder', 2], ['30 Bilder', 4]]) {
  const a = lauf(bilder, klassisch); t.diagnostic(name + ' ' + JSON.stringify(a));
  // Bei 30 Bildern und schnellem Aufstieg bleibt ein Fuss kaum drei Bilder am selben Ort, Haende immer noch.
  assert.ok(a.fassaden > 90 && a.griffe > 400 && (a.tritte > 200 || !klassisch && bilder > 3), 'zu wenig geprueft');
  // fang: so viele Bilder nach dem Zugreifen darf der Arm noch unterwegs sein.
  // Meter. Eine haltende Hand bleibt, wo sie ist, liegt an der Wand und nie darin.
  assert.ok(a.rutsch < .005 && a.luecke < .005 && a.trittRutsch < .005 && a.tief > -.01, 'Halt rutscht oder haengt in der Luft');
  assert.ok(a.kante < 1e-6, 'Dachkante verfehlt');
  assert.ok(a.sprung <= 30 * bilder / 120 + .001, a.wo);
 }
});
test('Klettern: auch ohne Hoehenunterschied und an der flachen Kante des Dachlaufs hat jede Haltung Zahlen', () => rechne(STADT, () => {
 let map=aareSource(()=>{}),actor=writer();town={map,lampPosts:[]};townIndex(map);
 const h=map.homes[40],dach={h,nx:0,nz:1,u:0,l:h.w/2,ang:0},[x,z]=placeWall(dach,0,1.09),y=roofY(h,x)-1.58;
 for(const [w,px,py,ps] of [[dach,x,y,-z],[yard14,1,1.985,27.68]])for(const [k,ty,ts] of [['climb',py,ps],['hang',py,ps],['pull',py+1.565,ps+1]]){
  P={...blank(),x:px,y:py,s:ps,wallT:0,ledge:w,face:PI};action(k,.54,px,ty,ts);
  for(let n=0;n<30;n++){P.t+=H;P.age+=H;actor.pose(k,0,0,H);actor.grip11(P,H);assert(actor.joints.every(j=>Number.isFinite(j.quaternion.x+j.quaternion.w+j.position.y)),k+' '+n)}
  const hand=actor.body14.sides.map(s=>{actor.root.updateMatrixWorld(true);return s.hand.localToWorld(V(0,-.032,0))});
  if(k==='hang')for(const v of hand)assert(abs(P.y+v.y-(edge14(w,0).y))<.2&&v.z>.2,'Hand nicht an der Kante')
 }
}, { vorspann: BLICK }));
test('Klettern: der Weg der Figur ist derselbe wie ohne Zeichnung', () => {
 const weg = zeichnen => rechne(STADT, () => {
  visits.add('Dächer');let map=aareSource(()=>{}),actor=writer();town={map,lampPosts:[]};townIndex(map);const aus=[];
  for(const h of map.homes.slice(20,26)){const w={h,nx:0,nz:1,u:.3,l:h.w/2,ang:0},[x,z]=placeWall(w,.3,.6);P={...blank(),x,s:-z,y:h.Y,wallT:0};roofGrip(w);
   for(let n=0;n<700&&P.mode;n++){P.t+=H;handleTownAction(P.mode==='hang'?{x:n%90<45?1:0,jump:P.age>1}:{});if(werte.zeichnen&&n%2){actor.pose(P.k,P.phase,0,2*H);actor.grip11(P,2*H)}if(n%40===0)aus.push([P.x,P.y,P.s,P.phase])}
   aus.push([P.x,P.y,P.s,P.ticks])}
  return aus
 }, { vorspann: BLICK, werte: { zeichnen } });
 assert.deepEqual(weg(true), weg(false));
});
test('Klettern: beim Anspringen aus Stand und Lauf und nach dem Loslassen geht keine Hand durch die Wand, danach bleibt kein Ruck', t => {
 const r = rechne(STADT, () => {
  visits.add('Dächer');const map=aareSource(()=>{}),actor=writer(),b=actor.root;town={map,lampPosts:[]};townIndex(map);
  const aus={};let k=0;const boden=(x,z)=>{const c=cos(b.rotation.y),s=sin(b.rotation.y),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);return g?g.y-P.y:null};
  for(const h of map.homes)for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]])for(const f of [-.95,0,.95]){
   // Aus dem Stand dicht davor schwingen die Arme erst nach vorn. Wer kurz loslaesst und wieder greift, haengt noch nah an der Wand.
   if(++k%5)continue;const art=['sprint','stand','tippen'][(k/5|0)%3],weit=art==='stand'?.75:.9,l=(nx?h.d:h.w)/2-.2,x=h.x+nx*(h.w/2+weit)+f*l*nz,z=h.z+nz*(h.d/2+weit)-f*l*nx,g=map.ground(x,z);if(blockTown(x,z,g,1.9))continue;
   P={...blank(),x,s:-z,y:g,wallT:0,safe:[x,g,-z],surface:'Weg'};const bild=[1,2,4][k%3],a=aus[art]??={n:0,tief:0,wo:'',ruck:0,abgang:0};let alt=null,ab=0;
   for(let i=0;i<620;i++){
    const steh=art==='stand'&&i<20;exploreStep({x:steh?0:-nx,z:steh?0:nz,jump:i===(art==='stand'?25:5)||P.mode==='hang'&&P.age>.2,hold:true,sprint:art==='sprint',low:art==='tippen'&&i>=120&&i<132});if(i%bild)continue;const dt=bild*H,mit=P.mode;
    actor.pose(P.k,P.phase,clamp(P.t/clips[P.k][1]),dt);b.position.set(P.x,P.y,-P.s);b.rotation.y=heading15(actor,P,dt);carry15(actor,P,dt);actor.footing12(P,dt,boden);actor.grip11(P,dt);b.updateMatrixWorld(true);
    const q=[actor.body14.chest,...actor.body14.sides.flatMap(s=>[s.arm,s.thigh])].map(j=>j.quaternion.clone());
    if(alt&&!mit&&alt.mit){a.abgang++;const wie=alt.mit==='pull'?'zug':'ruck';a[wie]=max(a[wie]??0,...q.map((v,j)=>v.angleTo(alt.q[j])/dt))}alt={q,mit};
    if(!mit||!P.ledge){if(art!=='tippen'&&a.abgang&&ab++>9)break;continue}
    const H0=P.ledge.h;a.n++;for(const s of actor.body14.sides){const v=s.hand.localToWorld(V(0,-.032,0)),e=min(H0.w/2-abs(v.x-H0.x),H0.d/2-abs(v.z-H0.z));if(e>a.tief&&v.y<roofY(H0,v.x)-.3){a.tief=e;a.wo='Haus '+H0.id+' t '+(P.age/P.dur).toFixed(2)}}
   }
  }
  return aus
 }, { vorspann: BLICK });
 t.diagnostic(JSON.stringify(r));
 for (const [art, a] of Object.entries(r)) {
  assert.ok(a.n > 5000 && a.abgang > 40, art + ': zu wenig geprueft'); assert.ok(a.tief < .001, art + ': Hand ' + a.tief.toFixed(3) + ' m in der Wand: ' + a.wo);
  assert.ok(a.ruck < 42, art + ': Ruck beim Loslassen: ' + a.ruck);
  // Aus dem Gehen knickt beim Aufstehen ein Knie schneller ein, 57 rad/s schon in R26. Seit R27 erreicht auch dieser Lauf das Dach. Mehr darf es nicht werden.
  assert.ok((a.zug ?? 0) < (art === 'tippen' ? 58 : 42), art + ': Ruck beim Aufstehen: ' + a.zug);
 }
 assert.equal(Object.keys(r).length, 3);
});

test('Klettern an der Balkonseite: der Griff versetzt die Figur nicht, egal auf welcher Hoehe', t => {
  const r = rechne(STADT, () => {
    events=()=>{};saveInk=()=>{};say=()=>{};const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);let n=0,weit=0;
    for(const h of map.homes.filter(h=>h.edge))for(const u of [-5,-2,0,2,5])for(const r of [.2,.6,1,2])for(const ab of [.5,1.2]){
      const x=h.x+u,z=h.z+h.d/2+ab;if(blockTown(x,z,h.Y+r,1.89))continue;P={...blank(),x,s:-z,y:h.Y+r,wallT:0,ground:false,safe:[x,h.Y,-z],face:PI};yaw=0;let griff=0;
      for(let k=0;k<90;k++){const a=[P.x,P.y,P.s];exploreStep({z:1,jump:k===0,hold:true});if(P.mode==='climb'){griff=1;weit=max(weit,hypot(P.x-a[0],P.y-a[1],P.s-a[2]))}}n+=griff}
    return { n, weit };
  }, { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK });
  t.diagnostic(JSON.stringify(r)); assert.ok(r.n > 200, 'zu wenige Griffe ' + r.n); assert.ok(r.weit < .15, 'springt um ' + r.weit.toFixed(2) + ' m');
});
