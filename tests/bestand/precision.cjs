const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
const code=f=>fs.readFileSync('src/'+f+'.js','utf8')
function run(){
 let original=[{v:[214,113,99,281,162,80,290,131,87],w:4},{v:[190,190,120,300,142,90],w:9}],a=original;
 let errs=()=>Math.max(...a.flatMap((l,i)=>l.v.map((x,j)=>Math.abs(x-original[i].v[j]))));
 for(let j=0;j<24;j++)a=transformGroup8(a,0,0,PI/12);
 let round=errs();
 for(let j=0;j<50;j++)for(let factor of [1.12,1/1.12])a=transformGroup8(a,0,0,0,factor);
 let res={round,combined:errs(),widths:a.map(l=>l.w)};
 assert.deepEqual(a.map(l=>l.v.filter((_,i)=>i%3===2)),[[99,80,87],[120,90]]);
 return res
}
let compare=s=>eval(code('hero')+'\n'+s+'\n('+run.toString()+')()');
const before=compare(fs.readFileSync('test/atelier9.txt','utf8')),after=compare(code('atelier'));
assert(before.round>0&&after.combined===0);console.log(JSON.stringify({before,after}))
