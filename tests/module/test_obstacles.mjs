import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

test('Hindernis am Griff: abgewiesen, seitlich umgangen, dann aufs Dach', t => {
 t.diagnostic(JSON.stringify(rechne([...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase'], () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);
  let h=map.homes[143],w={h,nx:-1,nz:0,u:0,l:h.d*.5,ang:-PI/2},[x,z]=placeWall(w,0,1.09);
  P={...blank(),x,s:-z,y:map.ground(x,z),wallT:0};
  assert(roofGrip(w));while(P.mode==='climb')exploreStep({});
  assert(P.mode==='hang'&&canPull11(w));
  let near=town.near,obstacle={x,z,w:.2,d:.2,lo:P.y,hi:P.y+3,box:true};
  town.near=(x,z)=>[...near(x,z),obstacle];
  assert(!canHang11(w,0),'Griff im Hindernis');
  obstacle.x=x+1.22;assert(!canPull11(w),'Hochziehen durch das Hindernis');
  exploreStep({jump:true});assert.equal(P.mode,'hang');
  let hero=writer(),maxGap=0;
  for(let i=0;i<66;i++){
   exploreStep({z:-1});hero.pose('hang',P.phase,1,1/60);
   hero.root.position.set(P.x,P.y,-P.s);hero.root.rotation.y=P.face;hero.grip11(P);hero.root.updateMatrixWorld(true);
   maxGap=max(maxGap,min(...['L','R'].map(a=>{
    let pt=hero.root.getObjectByName('S_HAND_'+a).localToWorld(V(0,-.032,0));
    return hypot(pt.x-(h.x-h.w/2-.70),pt.y-(roofY(h,h.x-h.w/2-.70)-.055))
   })))
  }
  assert(maxGap<.05&&P.ledge.u>1.45&&canPull11(w));
  exploreStep({jump:true});for(let i=0;i<80;i++)exploreStep({});
  assert(P.ground&&P.surface==='Dach');
  return {maxGap}
 }, { vorspann: "let mode='game',writing=null;" + BLICK })));
});

test('Weiche Landung nur mit bewusstem Tief', () => {
 rechne([...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase'], () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);
  function lande(bewusst){
   let x=-118,z=71.8,y=townSurface(x,z,2).y;
   P={...blank(),x,s:-z,y:y+.55,vy:-16,ground:false,wallT:0};bag.hp=100;
   exploreStep({low:true,softLow:true});exploreStep({low:true,softLow:!bewusst});
   for(let j=0;j<10;j++)exploreStep({});
   return bag.hp
  }
  assert(lande(false)<100);assert.equal(lande(true),100)
 }, { vorspann: "let mode='game',writing=null;" + BLICK });
});
