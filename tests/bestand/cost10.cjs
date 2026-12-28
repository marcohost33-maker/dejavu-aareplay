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
 function go(n,i={}){while(n-->0&&mode==='game'){record.push(i);exploreStep(i);tick10()}show(n)}
 function walk(x,z,quiet=false,fast=false,limit=700){
  for(let j=0;j<limit&&mode==='game';j++){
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

 let inputs=JSON.parse(fs.readFileSync('test/inputs10.json')),timings=[];
 const stats=xs=>{xs.sort((a,b)=>a-b);return {n:xs.length,p50:xs[Math.ceil(xs.length*.5)-1],p95:xs[Math.ceil(xs.length*.95)-1],max:xs.at(-1)}};
 const caps=map.tops.filter(b=>b.cap10).length;
 townIndex(map);assert(caps>0&&caps===map.tops.filter(b=>b.cap10).length)
 for(let pass=0;pass<14;pass++){
  fresh();
  for(let i=0;i<inputs.length;i+=10){
   const t=performance.now();
   for(let j=i;j<Math.min(inputs.length,i+10);j++){exploreStep(inputs[j]);tick10()}
   if(pass>=2&&i+10<=inputs.length)timings.push(performance.now()-t);
  }
  assert(mode==='finish'&&night.caught===0&&night.vaults===2&&night.soft===1&&bag.hp===100)
 }
 console.log(JSON.stringify({caps,observedRuns:12,warmups:2,ticks:inputs.length,node:process.version,msPer10Ticks:stats(timings)},null,1))
}
