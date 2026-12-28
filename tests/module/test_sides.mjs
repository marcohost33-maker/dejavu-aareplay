import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

test('Alle vier Seiten jedes Hauses: frei heisst erreichbar', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  let m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
  let stats={};
  for(let [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   let a=stats[[nx,nz]]={total:0,verstellt:0,ok:0};
   for(let h of m.homes){
    a.total++;
    let [x,z]=placeWall({h,nx,nz},-1.9,1.38),g=townSurface(x,z,100),wo='Haus '+h.id+' Seite '+nx+','+nz;
    if(!g||g.y>h.Y+1||blockTown(x,z,g.y,1.88)){a.verstellt++;continue}
    let w=wallAt(x,z,g.y);
    assert(w&&w.h===h&&w.nx===nx&&w.nz===nz,wo+' liefert eine andere Wand');
    P={...blank(),x,s:-z,y:g.y,wallT:0,safe:[x,g.y,-z]};
    exploreStep({jump:true,x:-nx,z:nz});
    for(let i=0;P.mode&&i<750;i++)exploreStep({x:-nx,z:nz});
    for(let i=0;i<6;i++)exploreStep({});
    let t=townSurface(P.x,-P.s,P.y+.2);
    assert(P.ground&&P.surface==='Dach'&&t?.house===h,wo+' nicht erstiegen');
    assert(!blockTown(P.x,-P.s,P.y,1.88),wo+' endet in einem Hindernis');
    a.ok++
   }
   assert(a.ok>a.total*.8,'zu viele verstellte Seiten')
  }
  return stats
 }, { vorspann: BLICK })));
});
