import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

test('Griffe: Handflaechen an der Dachkante, Kopf vor der Wand', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let map=aareSource(()=>{}),actor=writer(),b=actor.root;town={map,lampPosts:[]};townIndex(map);
  let err=[],minHead=100,abgewiesen=0,proben=0;
  for(let h of map.homes)for(let [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]])for(let u of [-1.9,0,1.9]){
   proben++;
   let w={h,nx,nz,u,l:(nx?h.d:h.w)/2,ang:Math.atan2(nx,nz)},[x,z]=placeWall(w,u,1.09);
   P={...blank(),x,s:-z,y:h.Y,wallT:0};roofGrip(w);
   if(!P.mode){abgewiesen++;continue}
   P.mode='hang';P.age=0;handleTownAction({});
   actor.pose('hang',.18,.38);b.position.set(P.x,P.y,-P.s);b.rotation.y=P.face;actor.grip11(P);b.updateMatrixWorld(true);
   let edge=(nx?h.w/2+.70:h.d/2+.78);
   for(let hand of ['R','L']){
    let v=b.getObjectByName('S_HAND_'+hand).localToWorld(V(0,-.032,0));
    err.push(hypot((v.x-h.x)*nx+(v.z-h.z)*nz-edge,v.y-roofY(h,nx?h.x+nx*edge:v.x)+.055))
   }
   if(h.id%29===0){
    let box=new T.Box3().setFromObject(b.getObjectByName('Head'),true);
    minHead=min(minHead,(nx===1?box.min.x-h.x:nx===-1?h.x-box.max.x:nz===1?box.min.z-h.z:h.z-box.max.z)-edge)
   }
  }
  let schlimmste=max(...err);
  assert(err.length>=3200&&schlimmste<.05&&minHead>=0);
  return {proben,abgewiesen,haende:err.length,schlimmste,kopf:minHead}
 }, { vorspann: BLICK })));
});
