const THREE=require('../src/three.min.js'),fs=require('fs'),assert=require('node:assert/strict');
let yaw=0,pitch=.22,calm=true;
const actor={root:{visible:true}},camera=new THREE.PerspectiveCamera(58,1.5,.05,400);
eval(['hero','course','pieces','aare','banks','roam','ink'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
 let stats={};
 for(let h of [m.home,m.yard]){
  let a=stats[h.id]={tested:0,hidden:0,inside:0,shortest:100,visible:0};
  for(let dx of [-2,0,2])for(let dz of [-2,0,2,5,7.25,8.5]){
   let x=h.x+dx,z=h.z+dz,y=townSurface(x,z,h.Y+.55).y;
   if(blockTown(x,z,y,1.91))continue;
   P={...blank(),x,y,s:-z};
   for(let rot=0;rot<72;rot++)for(let v of [.1,.35,.89]){
    yaw=rot*PI/36;pitch=v;town.len=4.28;actor.root.visible=true;townCam(.08);
    let q=camera.position;a.tested++;
    if(!actor.root.visible)a.hidden++;else a.visible++;
    if(blockTown(q.x,q.z,q.y-.05,.1,.045,true))a.inside++;
    a.shortest=min(a.shortest,town.len)
   }
  }
  assert(a.tested>=1000&&a.visible>a.tested*.7)
 }
 console.log(JSON.stringify(stats))
}
