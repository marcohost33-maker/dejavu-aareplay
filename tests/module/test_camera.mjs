import test from 'node:test';
import { rechne, STADT } from './laden.mjs';

const vorspann = 'let yaw=0,pitch=.22,calm=true;function clear(){}const actor={root:{visible:true}},camera=new THREE.PerspectiveCamera(58,1.5,.05,400);';
test('Kamera am Kraftwerk: keine Tafel zwischen Bild und Figur', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let ecken=[],m=aareSource((k,v)=>{if(k==='plant')for(let i=0;i<v.length;i+=9)ecken.push(v[i],v[i+1],v[i+2])});
  town={map:m,lampPosts:[]};townIndex(m);
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ecken,3));
  let wand=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide})),proben=0,verdeckt=0;
  for(let k=0;k<9;k++)for(let [z,blick] of [[20,0],[18.5,0],[43.6,PI],[45,PI]])for(let dx of [-1,1,2])for(let v of [.1,.16,.3]){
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
