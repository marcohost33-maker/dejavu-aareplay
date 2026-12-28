import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

test('Stadt: Fassaden, Bruecken, Innenraeume und Bodenbewegung', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
  function at(x,z,a=0){let y=townSurface(x,z,100)?.y;P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z]};yaw=a}
  function go(n,i={}){while(n-->0)exploreStep(i)}
  function ok(name,b){assert(b,name)}
  let h=m.homes[143];at(h.x-1.8,96);go(130,{z:1});ok('Fassade blockiert',P.s< -90.7&&P.s> -91);ok('Wandbild',!markSite().floor);
  exploreStep({jump:true,z:1});go(270);ok('Griff',P.mode==='hang'&&P.k==='hang');let X=P.x;go(35,{x:1});ok('Hangeln',P.x>X+.7);go(100,{z:1});ok('Dach',P.surface==='Dach'&&P.ground);
  let versucht=0,oben=0;
  for(let h of m.homes){
   at(h.x-1.9,h.z+h.d/2+1.38);
   if(!P.ground||P.y>h.Y+1||blockTown(P.x,-P.s,P.y,1.88))continue;
   versucht++;exploreStep({jump:true,z:1});for(let n=0;n<580&&P.mode;n++)exploreStep({z:1});exploreStep({});
   if(P.ground&&P.surface==='Dach')oben++
  }
  ok('Jede freie Fassade fuehrt aufs Dach',versucht>100&&oben===versucht);
  at(-69,54);go(1370,{x:1,sprint:true});ok('Westbruecke',P.x>21&&P.surface==='Insel');
  at(114,176);go(1300,{x:-1,sprint:true});ok('Ostbruecke',P.x<26&&P.surface==='Insel');
  for(let h of [m.home,m.yard]){at(h.x,h.z+13);go(178,{z:1});ok('Innenraum '+h.id,P.surface==='Zimmer')}
  at(-120.1,96);go(90,{low:true});ok('Ducken',P.k==='hide');go(65,{low:true,x:1});ok('Schleichen',P.k==='sneak');
  at(-120.1,96);go(30,{x:1,sprint:true});go(2,{low:true,x:1});ok('Rutschen',P.k==='slide');
  at(-120.1,96);ok('Bodenbild',markSite()?.floor);go(130,{z:1});exploreStep({jump:true,z:1});go(85);exploreStep({low:true});go(160);ok('Loslassen',P.ground&&!P.mode);
  return {versucht,oben}
 }, { vorspann: BLICK })));
});
