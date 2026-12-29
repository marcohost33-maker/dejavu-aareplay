import test from 'node:test';
import { rechne, STADT } from './laden.mjs';

const vorspann = 'let yaw=0,pitch=.22,calm=true;function clear(){}const actor={root:{visible:true}},camera=new THREE.PerspectiveCamera(58,1.5,.05,400);';
test('Kamera am Kraftwerk: keine Tafel zwischen Bild und Figur', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let ecken=[],m=aareSource((k,v)=>{if(k==='plant')for(let i=0;i<v.length;i+=9)ecken.push(v[i],v[i+1],v[i+2])});
  town={map:m,lampPosts:[]};townIndex(m);
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ecken,3));
  let wand=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})),proben=0,verdeckt=0;
  for(let k=0;k<9;k++)for(let [z,blick] of [[20.9,0],[18.5,0],[43.2,PI],[45,PI]])for(let dx of [-1.8,-1,1,2])for(let v of [.1,.16,.3]){
   let x=-105+12*k+dx,s=townSurface(x,z,5);
   if(!s||s.house||blockTown(x,z,s.y,1.91))continue;
   P={...blank(),x,y:s.y,s:-z,surface:s.type};yaw=blick;pitch=v;town.len=4.28;townCam(.08);proben++;
   let auge=V(x,s.y+1.12,z),d=camera.position.clone().sub(auge),weite=d.length();
   if(new T.Raycaster(auge,d.normalize(),0,weite).intersectObject(wand).some(h=>abs(h.point.z-22)<.3||abs(h.point.z-42)<.3))verdeckt++
  }
  assert(proben>150);assert.equal(verdeckt,0,verdeckt+' von '+proben+' Ansichten verdeckt');
  return {proben}
 }, { vorspann })));
});

test('Kamera bleibt in beiden Innenraumhaeusern ausserhalb der Waende', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
  let stats={};
  for(let h of [m.home,m.yard]){
   let a=stats[h.id]={proben:0,ausgeblendet:0,sichtbar:0};
   for(let dx of [-2,0,2])for(let dz of [-2,0,2,5,7.25,8.5]){
    let x=h.x+dx,z=h.z+dz,y=townSurface(x,z,h.Y+.55).y;
    if(blockTown(x,z,y,1.91))continue;
    P={...blank(),x,y,s:-z};
    for(let rot=0;rot<72;rot++)for(let v of [.1,.35,.89]){
     yaw=rot*PI/36;pitch=v;town.len=4.28;actor.root.visible=true;townCam(.08);
     let q=camera.position;a.proben++;
     if(!actor.root.visible)a.ausgeblendet++;else a.sichtbar++;
     assert(!blockTown(q.x,q.z,q.y-.05,.1,.045,true),'Kamera steckt in Haus '+h.id)
    }
   }
   assert(a.proben>=1000&&a.sichtbar>a.proben*.7)
  }
  return stats
 }, { vorspann })));
});

test('Kein Haus schwebt, am Kraftwerk sind die Betonbloecke fest', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let ecken=[],m=aareSource((k,v)=>{if(k==='plant'||k==='parks')for(let i=0;i<v.length;i+=9)ecken.push([v[i],v[i+1],v[i+2]])});
  town={map:m,lampPosts:[]};townIndex(m);
  // Unterkante je Wand gegen den Boden daneben: nirgends ein Spalt.
  const unten=(x,z,w,d)=>min(...ecken.filter(e=>abs(abs(e[0]-x)-w/2)<.01&&abs(abs(e[2]-z)-d/2)<.01).map(e=>e[1]));
  let spalt=-9,geprueft=0,fest=0;
  const rand=(x,z,w,d)=>{let u=unten(x,z,w,d);assert(Number.isFinite(u));for(let i=0;i<=20;i++)for(let s of [-1,1])for(let [X,Z] of [[x-w/2+w*i/20,z+s*(d/2+.1)],[x+s*(w/2+.1),z-d/2+d*i/20]]){let g=x>200?{y:m.ground(X,Z)}:townSurface(X,Z,3.2);if(g){spalt=max(spalt,u-g.y);geprueft++}}};
  rand(-50,32,119,17);for(let k=0;k<5;k++)rand(305,-335+18*k,17,12);
  // Auch kein Wohnhaus schwebt.
  for(const h of m.homes)for(let i=0;i<=12;i++)for(let s of [-1,1])for(let [X,Z] of [[h.x-h.w/2+h.w*i/12,h.z+s*(h.d/2+.15)],[h.x+s*(h.w/2+.15),h.z-h.d/2+h.d*i/12]])spalt=max(spalt,h.Y-1.74-m.ground(X,Z));
  for(let k=0;k<5;k++)for(let z of [17,47]){
   let x=-102+25*k;rand(x,z,4,7);
   assert(blockTown(x,z,-.9,1.91)&&blockTown(x+1.9,z-3.4,-.9,1.91),'Block '+k+' ist durchlaessig');assert(!blockTown(x+2.5,z,3.36,1.91));
   assert.equal(townSurface(x,z,3.4).y,3.35);
   // Anlauf aus vier Richtungen: niemand kommt hindurch.
   for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let X=x-dx*5,Z=z-dz*7,g=townSurface(X,Z,2.5);if(!g||g.house||blockTown(X,Z,g.y,1.91))continue;for(let j=0;j<200;j++){let a=X+dx*.08,b=Z+dz*.08;if(blockTown(a,b,g.y,1.91))break;X=a;Z=b}
    assert(abs(X-x)>2||abs(Z-z)>3.5,'durch Block '+k);fest++}
  }
  assert(geprueft>100&&fest>=8);assert(spalt<0,'Spalt unter einem Haus: '+spalt.toFixed(2)+' m');
  return {spalt:+spalt.toFixed(2),geprueft,fest}
 }, { vorspann })));
});
