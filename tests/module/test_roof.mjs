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

test('Kurzer Sprung beim Hinaufsprinten landet auf dem Dach, nicht im Haus', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let m=aareSource(()=>{}),n=0,luft=0;town={map:m,lampPosts:[]};townIndex(m);
  for(let h of m.homes.filter(h=>h.id%4===0||h.hero||h.yard))for(let s of [-1,1])for(let wann of [40,48,56,64]){
   let x=h.x+s*(h.w/2-.2),z=h.z+h.d*.3;P={...blank(),x,s:-z,y:roofY(h,x),wallT:0,surface:'Dach'};P.safe=[x,P.y,-z];n++;
   for(let i=0;i<260;i++){
    exploreStep({x:-s,sprint:true,jump:i===wann});if(!P.ground)luft++;
    assert(!(abs(P.x-h.x)<h.w/2-.3&&abs(-P.s-h.z)<h.d/2-.3&&P.y<h.edgeY-1),'faellt durchs Dach, Haus '+h.id);
    assert(!blockTown(P.safe[0],-P.safe[2],P.safe[1],1.89),'sicherer Ort in einer Wand, Haus '+h.id)
   }
  }
  assert(n>280&&luft>n*5,'es wird wirklich gesprungen: '+luft);return {n,luft}
 }, { vorspann: BLICK })));
});
