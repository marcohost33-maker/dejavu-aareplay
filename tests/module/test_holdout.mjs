import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

test('Nachtpost: 26 zurueckgehaltene Wartezeiten, leise schlaegt laut', t => {
 t.diagnostic(JSON.stringify(rechne([...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase'], () => {
  const map=aareSource(()=>{}),lampPosts=[];
  for(let side of [-1,1])for(let z=-319;z<354;z+=23){
   let x=map.flow(z)+side*(map.half(z)+(side<0?39:40));
   if(map.homes.some(h=>abs(h.x-x)<h.w/2+2&&abs(h.z-z)<h.d/2+3)||map.spanAt13(x,z,2)||abs(z-32)<13||abs(z-95)<4)continue;
   lampPosts.push([x,z])
  }
  town={map,lampPosts};townIndex(map);bench10.y=map.ground(-118,70.5);
  finish10=()=>{mode='finish'};
  const lebt=()=>mode==='game'&&!night.spotted;
  function go(n,i={}){while(n-->0&&lebt()){exploreStep(i);tick10()}}
  function walk(x,z,quiet=false,fast=false,limit=700){
   for(let j=0;j<limit&&lebt();j++){
    let dx=x-P.x,dz=-z-P.s,d=hypot(dx,dz);if(d<.21)break;
    let k=1/max(fast?1.8:1,d);exploreStep({x:dx*k,z:dz*k,sprint:fast,low:quiet,softLow:quiet});tick10()
   }
   go(14)
  }
  let a=stop9(0),z=a.z-2.8;P={...blank(),x:a.x,s:-z,y:townSurface(a.x,z,100).y,safe:[a.x,map.ground(a.x,z),-z],wallT:0};
  night={step:0,ticks:0,caught:0,guards:officers10(),vaults:0,peak:0,soft:0,grace:0};bag.hp=100;
  walk(-128.5,83);walk(-125,83);go(1,{x:1,jump:true});go(390,{x:1});walk(-118,83);walk(-118,76);
  assert.equal(night.step,2);
  let stand=JSON.stringify({n:night,p:P}),bericht={};
  for(const art of ['leise','gehen','sprint']){
   const q=bericht[art]={geschafft:0,entdeckt:0,gehoert:0},leise=art==='leise',schnell=art==='sprint';
   for(let wait=17;wait<1200;wait+=47){
    let s=JSON.parse(stand);night=s.n;P=s.p;mode='game';bag.hp=100;
    go(wait);go(41,{z:1});go(78);go(32,{low:true});go(18);
    walk(-118,71.6,false,false,100);go(1,{z:1,jump:true,sprint:true});go(24,{z:1,sprint:true});go(40);
    walk(-114.4,68.45,leise,schnell,400);go(1,{x:1,jump:true,sprint:true});go(57);
    walk(-110.8,68.4,leise,schnell,300);walk(-111.4,64.8,leise,schnell,400);walk(-110.8,58,leise,schnell,620);
    if(night.noise)q.gehoert++;
    if(night.spotted)q.entdeckt++;
    else{assert(mode==='finish'&&night.soft===1&&night.vaults===2,art+' bleibt bei Wartezeit '+wait+' haengen');q.geschafft++}
   }
   assert.equal(q.geschafft+q.entdeckt,26)
  }
  assert(bericht.leise.geschafft>bericht.gehen.geschafft&&bericht.gehen.geschafft>bericht.sprint.geschafft);
  assert(bericht.sprint.gehoert>bericht.leise.gehoert);
  return bericht
 }, { vorspann: "let mode='game',writing=null;" + BLICK })));
});
