const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict')
eval(fs.readFileSync('src/hero.js','utf8')+'\n('+check.toString()+')()')
function check(){
 let h=writer(),g=h.root;g.position.set(.355,3.42,0);g.rotation.y=-PI/2;let cap=0,palm=0,release=0;
 for(let i=0;i<120;i++){
  h.pose('rail',i/120,i/120);g.updateMatrixWorld();
  let distances=['R','L'].map(c=>{let v=g.getObjectByName('S_HAND_'+c).localToWorld(V(0,-.032,0));return hypot(v.x,v.y-5.023)});
  palm=max(palm,min(...distances));release=max(release,...distances);
  let head=new T.Box3().setFromObject(g.getObjectByName('Head'),true);
  cap=max(cap,.355-head.min.x)
 }
 assert(palm<.04&&.355-cap-.0645>.06)
 console.log({palm,release,headClearance:.355-cap-.0645})
}
