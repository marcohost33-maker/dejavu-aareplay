const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
eval(fs.readFileSync(process.argv[2]||'src/hero.js','utf8')+'\n('+measure.toString()+')()');
function measure(){
 const a=writer(),q=new T.Box3(),res={};
 for(let k of ['idle','hide','sneak','tag','wink']){
  if(!(k in clips))continue;
  let lo=10,hi=-1,sole=0;
  for(let i=0;i<72;i++){
   a.pose(k,i/72,i/72);a.root.updateMatrixWorld(true);q.setFromObject(a.root,true);lo=min(lo,q.max.y);hi=max(hi,q.max.y);sole=max(sole,abs(q.min.y))
  }
  res[k]={lo,hi,sole}
 }
 console.log(JSON.stringify(res));if(!process.argv[2])assert(res.hide.hi<1.44&&res.sneak.hi<1.48)
}
