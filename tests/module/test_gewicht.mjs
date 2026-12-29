import test from 'node:test';
import assert from 'node:assert/strict';
import { rechne, STADT, BLICK } from './laden.mjs';

// Die Figur laeuft wie im Spiel, gezeichnet wird je bild Schritte. ein(i): Eingabe. ort: [x, z] oder ein Dach.
const LAUF = `
 const map=aareSource(()=>{}),actor=writer(),b=actor.root;town={map,lampPosts:[]};townIndex(map);
 const boden=(x,z)=>{const c=cos(b.rotation.y),s=sin(b.rotation.y),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);return g?g.y-P.y:null};
 const stelle=(x,z)=>{const g=townSurface(x,z,60);P={...blank(),x,s:-z,y:g.y,wallT:0,safe:[x,g.y,-z],surface:g.type}};
 const zeichne=(dt,blick=null)=>{
  actor.pose(P.k,['idle','hide'].includes(P.k)?P.t/clips[P.k][1]:P.phase,clamp(P.t/clips[P.k][1]),dt);b.position.set(P.x,P.y,-P.s);b.rotation.y=heading15(actor,P,dt);
  carry15(actor,P,dt,blick);actor.footing12(P,dt,boden);b.updateMatrixWorld(true)
 };
 const neigung=()=>{const u=V(0,1,0).applyQuaternion(actor.body14.chest.getWorldQuaternion(new T.Quaternion()));return u.x*sin(P.face)+u.z*cos(P.face)};
 const knoechel=()=>actor.body14.sides.map(s=>s.foot.getWorldPosition(V()));
`;
const los = (pruefung, werte = {}) => rechne(STADT, `()=>{${LAUF}return (${pruefung})(werte)}`, { vorspann: BLICK, werte });

test('Gewicht: aus dem Sprint gebremst lehnt sich die Figur zurueck, schwingt nach und steht still, bei 30, 60 und 120 Bildern gleich', t => {
 const aus = {};
 for (const bild of [1, 2, 4]) {
  const r = los(({ bild }) => {
   stelle(240,-262);let zurueck=0,nach=0,ende=0,rutsch=0,beide=0,hub=0,vor=null,sprung=0,alt=null;
   for(let i=0;i<360;i++){
    exploreStep(i<120?{x:1,z:0,sprint:true}:{});if(i%bild)continue;zeichne(bild*H);
    const n=neigung(),f=knoechel(),luft=f.map(v=>v.y-P.y>.17);
    if(i>120&&i<170)zurueck=min(zurueck,n);if(i>170)nach=max(nach,n);ende=n;
    // Steht ein Fuss am Boden, dann steht er. Nur wer den Fuss hebt, darf ihn versetzen.
    if(vor&&P.k==='idle'&&P.t>.05){f.forEach((v,j)=>{if(!luft[j]&&!vor.luft[j]&&v.y-P.y<.158&&vor.f[j].y-P.y<.158)rutsch=max(rutsch,hypot(v.x-vor.f[j].x,v.z-vor.f[j].z)*(1/bild))});if(luft[0]&&luft[1])beide++;hub=max(hub,...f.map(v=>v.y-P.y-.154))}
    vor={f,luft};
    const q=actor.joints14.map(j=>j.quaternion.clone());if(alt&&i>120)q.forEach((v,j)=>sprung=max(sprung,v.angleTo(alt[j])/(bild*H)));alt=q
   }
   const f=knoechel(),breit=hypot(f[0].x-f[1].x,f[0].z-f[1].z);
   return {zurueck,nach,ende,rutsch,beide,hub,breit,sprung}
  }, { bild });
  aus[120 / bild] = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, +v.toFixed(3)]));
  assert.ok(r.zurueck < -.1 && r.zurueck > -.4, 'lehnt sich beim Bremsen nicht zurueck: ' + r.zurueck);
  assert.ok(r.nach > .03 && r.nach < .2, 'schwingt nicht nach: ' + r.nach);
  assert.ok(Math.abs(r.ende - .02) < .012, 'kommt nicht zur Ruhe: ' + r.ende);
  assert.ok(r.rutsch < .004, 'ein stehender Fuss rutscht ' + r.rutsch); assert.equal(r.beide, 0, 'beide Fuesse in der Luft');
  assert.ok(r.hub > .02 && r.breit > .12 && r.breit < .36, 'kein Schritt zum Stand: ' + JSON.stringify(aus));
  assert.ok(r.sprung < 45, 'ein Gelenk springt: ' + r.sprung);
 }
 t.diagnostic(JSON.stringify(aus));
 assert.ok(Math.abs(aus[30].zurueck - aus[120].zurueck) < .05, 'haengt von der Bildrate ab');
});

test('Gewicht: eine Wende dreht den Koerper in Bildern statt in einem Ruck, der Kopf ist zuerst da', t => {
 const r = los(() => {
  stelle(240,-262);let koerper=0,kopf=0,bank=0,alt=null,hinten=0;const wann={};
  for(let i=0;i<260;i++){
   exploreStep(i<120?{x:1,z:0,sprint:true}:{x:-1,z:0,sprint:true});if(i%2)continue;zeichne(2*H);
   const vorn=j=>{const v=V(0,0,1).applyQuaternion(j.getWorldQuaternion(new T.Quaternion()));return Math.atan2(v.x,v.z)},jetzt=[actor.body14.chest,actor.body14.head].map(vorn);
   if(alt){koerper=max(koerper,abs(wrap15(jetzt[0]-alt[0]))/(2*H));}alt=jetzt;
   if(i>120)jetzt.forEach((w,j)=>{if(wann[j]==null&&abs(wrap15(w+PI/2))<.9)wann[j]=i});
   if(i>122&&i<160)hinten=max(hinten,-neigung())
  }
  // Eine Kurve im Lauf: der ganze Koerper legt sich hinein.
  stelle(240,-262);for(let i=0;i<300;i++){const a=i/75;exploreStep({x:cos(a),z:sin(a),sprint:true});if(i%2)continue;zeichne(2*H);
   if(i>120){const u=V(0,1,0).applyQuaternion(actor.body14.hip.getWorldQuaternion(new T.Quaternion())),mitte=V(-sin(a),0,-cos(a));bank+=u.dot(mitte)/90}}
  return {koerper,wann,bank,hinten}
 });
 t.diagnostic(JSON.stringify(r));
 assert.ok(r.koerper < 32, 'Oberkoerper dreht mit ' + r.koerper + ' rad/s');
 assert.ok(r.wann[1] < r.wann[0], 'der Kopf kommt nicht zuerst: ' + JSON.stringify(r.wann));
 assert.ok(r.hinten > .04, 'bremst nicht vor der Wende'); assert.ok(r.bank > .04 && r.bank < .3, 'legt sich nicht in die Kurve: ' + r.bank);
});

test('Gewicht: beim Anhalten springt kein Knie, weder aus dem Sprint noch aus der Hocke auf dem Dach', t => {
 const r = los(() => {
  const aus={};let seed=9;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(const [art,x0,z0,bild] of [['sprint',240,-262,1],['hocke Doppelgiebel',-130.43,149,2],['hocke Kiosk',-118,83,2]]){
   const a=aus[art]={n:0,knie:0};
   for(let n=0;n<50;n++){
    stelle(x0+R()*3,z0+R()*3);const w=R()*TAU,lang=(art==='sprint'?90:20)+(R()*50|0)*2,low=art!=='sprint';let vor=null;
    for(let i=0;i<lang+80;i++){
     exploreStep(i<lang?{x:cos(w),z:sin(w),low,sprint:!low}:{low});if(i%bild)continue;zeichne(bild*H);if(!P.ground||P.mode){vor=null;continue}
     const k=actor.body14.sides.map(s=>b.worldToLocal(s.shin.getWorldPosition(V())));if(vor&&i>=lang){a.n++;a.knie=max(a.knie,...k.map((v,j)=>v.distanceTo(vor[j])))}vor=k
    }
   }
  }
  return aus
 });
 t.diagnostic(JSON.stringify(r));
 for (const [art, a] of Object.entries(r)) { assert.ok(a.n > 500, art + ': Proben ' + a.n); assert.ok(a.knie < .055, art + ': ein Knie springt ' + (100 * a.knie).toFixed(1) + ' cm in einem Bild'); }
});

test('Gewicht: im Stand bleibt die Haltung die alte, auf Daechern stehen beide Sohlen auf', t => {
 const r = los(() => {
  // Ohne Bewegung und ohne Blick aendert die Schicht nichts, auch nach vielen Bildern.
  stelle(240,-262);const lage=()=>actor.joints14.flatMap(j=>[...j.position.toArray(),...j.quaternion.toArray()]);
  for(let i=0;i<240;i++){exploreStep({});if(i%2===0)zeichne(2*H)}
  const mit=lage();actor.pose('idle',P.t/2.4,0,0);const ohne=lage(),anders=max(...mit.map((v,i)=>abs(v-ohne[i])));
  let tief=0,hoch=0,n=0;
  for(const h of map.homes.filter(h=>h.id%5===0&&!h.hero&&!h.yard))for(const [x,z] of [[0,1],[1,0],[-1,0],[0,-1]]){
   const X=h.x+h.w*.2,Z=h.z+h.d*.3-z*1.2;if(blockTown(X-x*1.2,Z,roofY(h,X-x*1.2),1.9))continue;stelle(X-x*1.2,Z);if(P.surface!=='Dach')continue;
   for(let i=0;i<150;i++){exploreStep(i<34?{x,z:-z}:{});if(i%2===0)zeichne(2*H)}
   if(P.surface!=='Dach'||!P.ground||P.k!=='idle')continue;n++;
   for(const s of actor.body14.sides){const q=s.foot.children[0].geometry.attributes.position;let lo=9;for(let j=0;j<16;j++){const v=s.foot.localToWorld(V(q.getX(j),q.getY(j),q.getZ(j))),g=townSurface(v.x,v.z,v.y+.5);if(g?.type==='Dach')lo=min(lo,v.y-g.y)}if(lo<9){tief=max(tief,-lo);hoch=max(hoch,lo)}}
  }
  return {anders,n,tief,hoch}
 });
 t.diagnostic(JSON.stringify(r));
 assert.ok(r.anders < .045, 'die Ruhehaltung ist verschoben: ' + r.anders); assert.ok(r.n > 40, 'Proben ' + r.n);
 assert.ok(r.tief < .035 && r.hoch < .05, 'Sohlen stecken im Dach oder schweben: ' + JSON.stringify(r));
});

test('Blick: Augen vor dem Kopf, mit Grenzen, hinter dem Ruecken nichts, ohne Ziel wie zuvor', t => {
 const r = los(() => {
  const aus={},vorn=()=>{const v=V(0,0,1).applyQuaternion(actor.body14.head.getWorldQuaternion(new T.Quaternion()));return [wrap15(Math.atan2(v.x,v.z)-P.face),Math.asin(clamp(v.y,-1,1))]};
  const ziel=(gier,hoch,d=5)=>({x:P.x+d*sin(P.face+gier),y:P.y+1.5+d*Math.tan(hoch),z:-P.s+d*cos(P.face+gier)});
  const iris=()=>actor.irises15.map(i=>[i.position.x,i.position.y]);
  const schau=(gier,hoch,n)=>{let q;for(let i=0;i<n;i++){exploreStep({});exploreStep({});zeichne(2*H,gier==null?null:ziel(gier,hoch))}q=vorn();return q};
  stelle(240,-262);const ruhe=schau(null,0,90),auge=iris();
  schau(1,0,4);aus.frueh=[vorn()[0]-ruhe[0],iris()[0][0]-auge[0][0]];
  for(const [n,g,h] of [['links',1,0],['rechts',-1,0],['hoch',0,.5],['tief',0,-.45],['weit',1.7,1.2],['hinten',3,0]]){const w=schau(g,h,120);aus[n]=w.map(v=>+v.toFixed(2));aus.iris=max(aus.iris||0,...iris().map(([x,y],j)=>max(abs(x),abs(y+.005))))}
  schau(null,0,200);const zurueck=vorn();aus.ruhe=ruhe;aus.zurueck=zurueck;return aus
 });
 t.diagnostic(JSON.stringify(r));
 assert.ok(r.frueh[1] > .006 && r.frueh[0] < .5, 'die Augen gehen nicht voraus: ' + r.frueh);
 assert.ok(Math.abs(r.links[0] - 1) < .25 && Math.abs(r.rechts[0] + 1) < .25, 'schaut nicht hin'); assert.ok(r.hoch[1] > .3 && r.tief[1] < -.25, 'schaut nicht hoch und tief');
 assert.ok(r.weit[0] < 1.35 && r.weit[1] < .75, 'verdreht den Hals: ' + r.weit); assert.ok(Math.abs(r.hinten[0]) < .2, 'schaut nach hinten: ' + r.hinten);
 assert.ok(r.iris < .032, 'die Iris verlaesst das Auge: ' + r.iris);
 assert.ok(Math.hypot(r.zurueck[0] - r.ruhe[0], r.zurueck[1] - r.ruhe[1]) < .28, 'kommt nicht zurueck');
});

test('Gewicht: der Weg der Figur ist derselbe wie ohne Zeichnung', () => {
 const weg = zeichnen => los(({ zeichnen }) => {
  stelle(-118,68);const aus=[];
  for(let i=0;i<1500;i++){const a=Math.floor(i/90);exploreStep({x:[1,0,-1,.4][a%4],z:[0,1,.3,-1][a%4],sprint:a%3>0,jump:i%170===5,hold:i%170<30,low:a%5===4,dodge:i%410===7});if(zeichnen&&i%2)zeichne(2*H,{x:-128,y:9,z:83});if(i%50===0)aus.push([P.x,P.y,P.s,P.vx,P.v,P.face,P.phase,P.k])}
  return aus
 }, { zeichnen });
 assert.deepEqual(weg(true), weg(false));
});
