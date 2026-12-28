let yaw=0,pitch=.22;function clear(){}
const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
eval(['hero','course','pieces','aare','banks','roam','ink'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 let totals={},m=aareSource((k,v)=>{totals[k]=(totals[k]||0)+v.length/27}),tests=[];
 town={map:m,lampPosts:[]};townIndex(m);function clear(){}
 function at(x,z,a=0){
  let y=townSurface(x,z,100)?.y;P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z]};yaw=a
 }
 function go(n,i={}){while(n-->0)exploreStep(i)}
 function ok(test,b){if(!b)console.log('fail',test,P);assert(b,test);tests.push(test)}
 let h=m.homes[143];at(h.x-1.8,96);go(130,{z:1});ok('Fassade blockiert',P.s< -90.7&&P.s> -91);ok('Wandbild',!markSite().floor);
 exploreStep({jump:true,z:1});go(270);ok('Griff',P.mode==='hang'&&P.k==='hang');let X=P.x;go(35,{x:1});ok('Hangeln',P.x>X+.7);go(100,{z:1});ok('Dach',P.surface==='Dach'&&P.ground);
 const climbs=[];let tries=0;
 for(let h of m.homes){
  at(h.x-1.9,h.z+h.d/2+1.38);
  if(!P.ground||P.y>h.Y+1||blockTown(P.x,-P.s,P.y,1.88))continue;
  tries++;exploreStep({jump:true,z:1});for(let n=0;n<580&&P.mode;n++)exploreStep({z:1});exploreStep({});
  if(P.ground&&P.surface==='Dach')climbs.push(h.id);else console.log('skip',h.id,h.Y,P.y,P.mode)
 }
 console.log("climbs",climbs.length,tries)
 at(-69,54);go(1370,{x:1,sprint:true});console.log('West',P.x,P.surface);ok('Westbrücke',P.x>21&&P.surface==='Insel')
 at(114,176);go(1300,{x:-1,sprint:true});console.log('East',P.x,P.surface);ok('Ostbrücke',P.x<26&&P.surface==='Insel')
 for(let h of [m.home,m.yard]){at(h.x,h.z+13);go(178,{z:1});console.log(h.id,P.x,-P.s,P.surface);ok('Innenraum'+h.id,P.surface==='Zimmer')}
 at(-120.1,96);go(90,{low:true});ok('Ducken',P.k==='hide');go(65,{low:true,x:1});ok('Schleichen',P.k==='sneak')
 at(-120.1,96);go(30,{x:1,sprint:true});go(2,{low:true,x:1});ok('Rutschen',P.k==='slide');
 at(-120.1,96);ok('Bodenbild',markSite()?.floor);go(130,{z:1});exploreStep({jump:true,z:1});go(85);exploreStep({low:true});go(160);ok('Loslassen',P.ground&&!P.mode)
 console.log(totals,tests)
}
