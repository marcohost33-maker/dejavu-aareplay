import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

test('Giebelsprung gelingt aus zehn Anlauflaengen', () => {
 rechne(STADT, () => {
  let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
  function go(n,i={}){while(n-->0)exploreStep(i)}
  for(let delay of [36,43,48,53,58,63,68,73,78,83]){
   let h=m.homes[35],x=h.x,z=157,y=townSurface(x,z,100).y;
   P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z]};visits.clear();
   go(70,{z:1});exploreStep({jump:true,z:1});go(440,{z:1});go(18);
   assert(townSurface(P.x,-P.s,P.y+.2)?.house?.id===35,'Aufstieg '+delay);
   go(delay,{x:-1,sprint:true});exploreStep({jump:true,x:-1,sprint:true,hold:true});
   let t=1;while(!P.ground&&t++<210)exploreStep({x:-1,sprint:true,hold:true});
   assert(P.ground&&townSurface(P.x,-P.s,P.y+.2)?.house?.id===9&&visits.has('Dachsprung'),'Sprung '+delay)
  }
 }, { vorspann: BLICK });
});
