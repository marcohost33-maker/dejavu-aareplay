import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

// Hoerbarkeit wird mit dem Gehoer der Wachen selbst gemessen: Ticks ab dem Aufsetzen, je Abstand.
test('Weiche Landung ist fuer Wachen nie lauter und nie laenger hoerbar als eine normale', t => {
 t.diagnostic(JSON.stringify(rechne([...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase'], () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);clearSight10=()=>true;
  const x=-104,z=11,boden=townSurface(x,z,5).y,abstaende=[];
  for(let d=.75;d<=9;d+=.25)abstaende.push(d);
  night={step:0,ticks:0,caught:0,guards:[],vaults:0,peak:0,soft:0,grace:0};
  const hoeren=()=>abstaende.map(d=>{
   let g={x:P.x+d,z:-P.s,angle:PI/2,half:.1,range:.01,side:1,level:0,watch:0,wait:0,ax:0,az:0,bx:1,bz:1,path:null,seen:false};
   let vorher=g.heard;try{sense10(g,P,H)}catch(e){if(g.heard===vorher)throw e}
   return g.heard?1:0
  });
  function landung(hoehe,ein,tief,ticks=60){
   P={...blank(),x,y:boden+hoehe,s:-z,ground:false,coy:0,wallT:0,safe:[x,boden,-z]};bag.hp=100;night.soft=0;
   let n=0;while(!P.ground&&n++<200)exploreStep({...ein,low:tief(P,false)});
   assert(P.ground);let summe=hoeren();
   for(let k=1;k<ticks;k++){exploreStep({...ein,low:tief(P,true)});hoeren().forEach((h,j)=>summe[j]+=h)}
   return {summe,weich:night.soft}
  }
  const kurz=p=>p.y-boden<1.4,bericht={};
  for(let hoehe of [3.6,4.5,6])for(let [name,ein] of Object.entries({stehen:{},gehen:{x:1},sprint:{x:1,sprint:true}}))for(let halten of [false,true]){
   let normal=landung(hoehe,ein,()=>halten),weich=landung(hoehe,ein,(p,unten)=>unten?halten:kurz(p));
   if(halten)normal=landung(hoehe,ein,(p,unten)=>unten);
   assert.equal(normal.weich,0,name+' normal');assert.equal(weich.weich,1,name+' weich bei '+hoehe);
   abstaende.forEach((d,j)=>assert(weich.summe[j]<=normal.summe[j],[name,hoehe,halten?'gehalten':'losgelassen',d+' m: weich',weich.summe[j],'normal',normal.summe[j]].join(' ')));
   const weit=q=>abstaende.filter((d,j)=>q.summe[j]).at(-1)??0;
   if(name==='stehen'&&!halten){assert(weit(normal)>5&&weit(weich)>1&&weit(weich)<=2);bericht[hoehe]={normal:[weit(normal),Math.max(...normal.summe)],weich:[weit(weich),Math.max(...weich.summe)]}}
  }
  // Die Rutsche aus dem Sprint bleibt laut.
  P={...blank(),x,y:boden,s:-z,wallT:0,safe:[x,boden,-z]};
  for(let k=0;k<40;k++)exploreStep({x:1,sprint:true});
  let rutsche=0;
  for(let k=0;k<60;k++){exploreStep({x:1,low:true});let h=hoeren();if(P.slide){rutsche++;assert(h[abstaende.indexOf(6.5)]&&!h[abstaende.indexOf(7)],'Rutsche hoerbar bis 6,8 m')}}
  assert(rutsche>45&&rutsche<=58,rutsche+' Ticks Rutsche');bericht.rutsche=rutsche;
  // Absprung, Absturzkante und Neubeginn loeschen das Merkmal; die naechste harte Landung ist wieder laut.
  landung(4.5,{},(p,unten)=>!unten&&kurz(p),3);assert(P.hush>0);
  exploreStep({jump:true});assert.equal(P.ground,false);assert.equal(P.hush,0);
  P.y=boden+.4;P.vy=-9;while(!P.ground)exploreStep({});assert(hoeren()[abstaende.indexOf(5.5)],'harte Landung nach dem Abfedern');
  landung(4.5,{},(p,unten)=>!unten&&kurz(p),3);P.y+=2;exploreStep({});assert.equal(P.hush,0,'in der Luft');
  assert.equal(blank().hush,0);
  return bericht
 }, { vorspann: "let mode='game',writing=null;" + BLICK })));
});
