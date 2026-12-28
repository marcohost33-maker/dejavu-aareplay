const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
eval(['hero','atelier','sketch'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 let seed=734,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let art=parseProject(example7());assert(art&&art.lines.length===29);
 let valid=0,refused=0;
 for(let i=0;i<10000;i++){
  let v=[],n=1+Math.floor(random()*12);
  for(let j=0;j<n;j++)v.push(Math.round(random()*512),Math.round(random()*320),28+Math.round(random()*117));
  let line={tool:'pen',w:3+Math.floor(random()*42),color:inks[i%8],v,layer:i%4};
  let raw=JSON.stringify(line);
  let moved=transform7(line,1024*random()-512,640*random()-320,TAU*random(),.5+1.3*random());
  assert.equal(raw,JSON.stringify(line));
  if(!moved){refused++;continue}
  assert(validInk([moved]));assert(moved.layer===line.layer&&line.v.length===moved.v.length);
  for(let k=2;k<v.length;k+=3)assert.equal(moved.v[k],v[k]);
  valid++
 }
 let a={...art,undo:[],redo:[]};let line=a.lines.at(-1),old=JSON.stringify(line);
 for(let j=0;j<100;j++){prepare7(a);a.lines[a.lines.length-1]=transform7(line,1,-1)}
 assert.equal(a.undo.length,72);assert.equal(JSON.stringify(line),old);
 const point={...art.lines[0],v:[0,0,100]};
 assert(transform7(point,-110,5,1.43).v[0]===0);
 let count=0;
 for(let hide=0;hide<=15;hide++)for(let lock=0;lock<=15;lock++){
  let q=parseProject({...art,hide,lock,order:[1,3,0,2]});assert(q);
  let visible=visibleLines(q);assert(visible.every(l=>!(hide&(1<<l.layer))));
  assert.equal(visible.length,art.lines.filter(l=>!(hide&(1<<l.layer))).length);count++
 }
 console.log(JSON.stringify({valid,refused,maskPairs:count,history:a.undo.length,example:art.lines.length}))
}
