const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
const summary={};
for(let source of (process.argv.length>=3?process.argv.slice(2):['src/hero.js'])){
 let data=eval(fs.readFileSync(source,'utf8')+'\n('+test.toString()+')()');summary[source]=data;
 if(source==='src/hero.js'){
  assert(data.width<.16&&data.height<.12&&data.poseClosed==='both'&&data.winkClosed==='left')
  assert(data.relativeGazeChange<.0001&&data.travel>.005)
 }
}
console.log(JSON.stringify(summary,null,1))
function test(){
 let h=writer(),get=n=>h.root.getObjectByName(n);
 h.pose('idle',0);let eye=get('Eye_L'),q=new T.Box3();
 eye.children[0].geometry.computeBoundingBox();
 const b=eye.children[0].geometry.boundingBox.getSize(V());
 let close=k=>{
  let l=0,r=0;
  for(let j=0;j<240;j++){
   h.pose(k,j/240,j/240);if(eye.scale.y<.25)l++;if(get('Eye_R').scale.y<.25)r++
  }
  return l&&r?'both':l?'left':r?'right':'none'
 };
 let extra={};
 if(get('Iris_L')){
  let a=[],d=[];
  for(let i=0;i<241;i++){
   h.pose('idle',i/240,i/240);
   let x=get('Iris_L').position.x;
   a.push(x);d.push(x-get('Iris_R').position.x)
  }
  extra.travel=max(...a)-min(...a);extra.relativeGazeChange=max(...d)-min(...d)
 }
 return {width:b.x,height:b.y,poseClosed:close('pose'),winkClosed:close('wink'),...extra}
}
