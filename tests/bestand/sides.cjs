let yaw=0,pitch=.22;function clear(){}
const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
eval(['hero','course','pieces','aare','banks','roam','ink'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
 let stats={};
 for(let [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
 let a=stats[[nx,nz]]={total:0,obstructed:0,other:0,ok:0,blocked:[],failed:[]}
 for(let h of m.homes){
  a.total++;
  let [x,z]=placeWall({h,nx,nz},-1.9,1.38),g=townSurface(x,z,100);
  if(!g||g.y>h.Y+1||blockTown(x,z,g.y,1.88)){a.obstructed++;continue}
  let w=wallAt(x,z,g.y);
  if(!w||w.h!==h||w.nx!==nx||w.nz!==nz){a.other++;continue}
  P={...blank(),x,s:-z,y:g.y,wallT:0,safe:[x,g.y,-z]};
  exploreStep({jump:true,x:-nx,z:nz});
  for(let i=0;P.mode&&i<750;i++)exploreStep({x:-nx,z:nz});
  for(let i=0;i<6;i++)exploreStep({});
  let t=townSurface(P.x,-P.s,P.y+.2);
  if(!P.ground||P.surface!=='Dach'||t?.house!==h)a.failed.push(h.id);
  else if(blockTown(P.x,-P.s,P.y,1.88))a.blocked.push(h.id);
  else a.ok++;
 }}
 console.log(JSON.stringify(stats))
}
