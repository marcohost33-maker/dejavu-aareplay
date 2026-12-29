import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

// Massstab ist der Fussweg, der nach der Suche bis zur letzten Spur noch bliebe. Luftlinie taugt nicht: der Weg um eine Ecke entfernt sich zuerst.
test('Wache sucht um das Hindernis herum, kennt nur die letzte Spur und findet zurueck', t => {
 t.diagnostic(JSON.stringify(rechne([...STADT, 'trail', 'watch', 'vault', 'jobs', 'chase'], () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);bench10.y=map.ground(-118,70.5);
  night={step:2,ticks:0,caught:0,guards:[],vaults:0,peak:0,soft:0,grace:0};
  const mit=detour10,fern={...blank(),x:-60,s:-160,y:0,wallT:0},fern2={...fern,x:-190,s:100};
  const fussweg=(a,b)=>{let s=street9(a,b),r;do r=s.next();while(!r.done);return r.value?r.value.reduce((n,p,i,l)=>i?n+dist9(p,l[i-1]):0,0):NaN};
  function suche(ort,winkel,spur,umweg,figur=fern){
   detour10=umweg?mit:()=>{};
   let g={...patrol10('Security',ort.x,ort.z,ort.x+4,ort.z,10.8,.86),angle:winkel,level:.45,watch:1.9,path:[],budget:4.2,lastX:spur.x,lastZ:spur.z},ende=ort,weg=0,spurweg='';
   for(let n=0;n<400&&(g.path||g.watch);n++){
    let {x,z}=g;sense10(g,figur,.05);assert(walk9(g.x,g.z,.27),'Wache in der Wand');
    if(g.watch){weg+=hypot(g.x-x,g.z-z);ende={x:g.x,z:g.z}}spurweg+=g.x.toFixed(6)+g.z.toFixed(6)
   }
   assert(!g.path&&hypot(g.x-ort.x,g.z-ort.z)<1e-6,'nicht zurueck auf der Runde');assert(weg<=4.2+1e-6&&weg<=1.9*1.28+.1,'laenger gesucht als vorher');
   return {ende,spurweg}
  }
  let versperrt=0,naeher=0,gewinn=0,ohneWeg=[];
  for(const [x,z] of [[-130,73],[-125,73],[-105.8,63],[-105.8,68],[-105.8,73],[-112,72],[-127,67],[-110,66],[-124,95],[-111,95]]){
   const ort={x,z};if(!walk9(x,z,.3))continue;
   for(let r=2;r<=9;r++)for(let k=0;k<24;k++){
    let w=k*PI/12,spur={x:x+r*sin(w),z:z+r*cos(w)};
    if(!walk9(spur.x,spur.z,.28)||segment9(ort,spur,.275))continue;
    let alt=fussweg(suche(ort,w,spur,false).ende,spur),neu=suche(ort,w,spur,true),rest=fussweg(neu.ende,spur);
    if(!(alt>=0&&rest>=0)){ohneWeg.push([x,z,+spur.x.toFixed(1),+spur.z.toFixed(1),fussweg(ort,spur)>=0,alt>=0,rest>=0].join('/'));continue}
    versperrt++;assert(rest<=alt+.05,'Umweg fuehrt weg von der Spur: '+alt+' -> '+rest);
    if(rest<alt-.05){naeher++;gewinn+=alt-rest}
    if(versperrt%9===0)assert.equal(suche(ort,w,spur,true,fern2).spurweg,neu.spurweg,'Wache weiss, wo die Figur wirklich ist')
   }
  }
  assert(versperrt>=100&&naeher/versperrt>.6&&gewinn/naeher>.8,JSON.stringify({versperrt,naeher,gewinn}));
  return {versperrt,naeher,gewinnJeVerbessertem:+(gewinn/naeher).toFixed(2),gewinnUeberAlle:+(gewinn/versperrt).toFixed(2),ohneWeg}
 }, { vorspann: "let mode='game',writing=null;" + BLICK })));
});
