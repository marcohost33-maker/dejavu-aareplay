const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
eval(['hero','course','pieces','aare','banks','roam','ink'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
 function go(n,i={}){while(n-->0)exploreStep(i)}
 for(let delay of [36,43,48,53,58,63,68,73,78,83]){
 let h=m.homes[35],x=h.x,z=157,y=townSurface(x,z,100).y;
 P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z]};
 go(70,{z:1});exploreStep({jump:true,z:1});go(440,{z:1});go(18);let s=townSurface(P.x,-P.s,P.y+.2);
 assert(s?.house?.id===35)
 go(delay,{x:-1,sprint:true});let X=P.x;exploreStep({jump:true,x:-1,sprint:true,hold:true});let k=P.k;
 let t=1;while(!P.ground&&t++<210)exploreStep({x:-1,sprint:true,hold:true});
 assert(P.ground&&townSurface(P.x,-P.s,P.y+.2)?.house?.id===9&&visits.has('Dachsprung'));console.log('jump',k,X,P.x,P.y,P.mode,P.surface,t,townSurface(P.x,-P.s,P.y+.2)?.house?.id)
 }
}
