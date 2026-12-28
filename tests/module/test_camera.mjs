import test from 'node:test';
import { rechne, STADT } from './laden.mjs';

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
 }, { vorspann: 'let yaw=0,pitch=.22,calm=true;function clear(){}const actor={root:{visible:true}},camera=new THREE.PerspectiveCamera(58,1.5,.05,400);' })));
});
