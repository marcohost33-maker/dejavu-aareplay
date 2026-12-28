const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
let mode='game',yaw=0,pitch=0,writing=null;
function clear(){}
eval(['hero','course','pieces','aare','banks','roam','ink','trail','watch'].map(k=>fs.readFileSync(k==='watch'&&process.env.STRICT10?'test/strict10.txt':'src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 const map=aareSource(()=>{}),lampPosts=[];
 for(let side of [-1,1])for(let z=-319;z<354;z+=23){
  let x=map.flow(z)+side*(map.half(z)+(side<0?39:40));
  if(map.homes.some(h=>abs(h.x-x)<h.w/2+2&&abs(h.z-z)<h.d/2+3)||map.spanAt13(x,z,2)||abs(z-32)<13||abs(z-95)<4)continue;
  lampPosts.push([x,z])
 }
 town={map,lampPosts};townIndex(map);bench10.y=map.ground(-118,70.5);
 finish10=()=>{mode='finish'};
 let trace=[],record=[],verbose=!!process.env.DBG;
 function show(q){let n=night;if(verbose)console.error(q,[P.ticks,P.x,-P.s,P.y,P.mode,P.k,P.surface,n.step,n.caught,n.soft,n.vaults,...n.guards.flatMap(g=>[g.x,g.z,g.level])].map(f=>typeof f==='number'?+f.toFixed(2):f).join(' '))}
 function go(n,i={}){while(n-->0&&mode==='game'&&!night.caught){record.push(i);exploreStep(i);tick10()}show(n)}
 function walk(x,z,quiet=false,fast=false,limit=700){
  for(let j=0;j<limit&&mode==='game'&&!night.caught;j++){
   let dx=x-P.x,dz=-z-P.s,d=hypot(dx,dz);
   if(d<.21)break;
   let k=1/max(fast?1.8:1,d),v={x:dx*k,z:dz*k,sprint:fast,low:quiet,softLow:quiet};record.push(v);exploreStep(v);tick10()
  }
  go(14)
 }
 function fresh(){
  mode='game';let a=stop9(0),z=a.z-2.8;P={...blank(),x:a.x,s:-z,y:townSurface(a.x,z,100).y,safe:[a.x,map.ground(a.x,z),-z],wallT:0};
  night={step:0,ticks:0,caught:0,guards:officers10(),vaults:0,peak:0,soft:0,grace:0};record=[];bag.hp=100
 }
 fresh();walk(-128.5,83);walk(-125,83);go(1,{x:1,jump:true});go(390,{x:1});walk(-118,83);walk(-118,76);
 assert(night.step===2);
 let st=JSON.stringify({n:night,p:P}),r=record.slice();
 let report={};
 for(const how of ['sneak','walk','sprint']){
 const options=report[how]={completed:0,detected:0,heard:0,other:0,peak:[]};
 for(let wait=0;wait<=1200;wait+=30){
  let s=JSON.parse(st);night=s.n;P=s.p;record=r.slice();mode='game';bag.hp=100;
  go(wait);go(41,{z:1});go(78);go(32,{low:true});go(18);
  walk(-118,71.6,false,false,100);go(1,{z:1,jump:true,sprint:true});go(24,{z:1,sprint:true});go(40);
  walk(-114.4,68.45,how==='sneak',how==='sprint',400);go(1,{x:1,jump:true,sprint:true});go(57);walk(-110.8,68.4,how==='sneak',how==='sprint',300);walk(-110.2,58,how==='sneak',how==='sprint',620);

  if(night.noise)options.heard++;
  options.peak.push(+night.peak.toFixed(4));
  if(night.caught)options.detected++;
  else if(mode==='finish'&&night.soft===1&&night.vaults===2)options.completed++;
  else options.other++;
 }
 }
 assert(report.sneak.completed===41)
 console.log(JSON.stringify(report,null,1))
}
