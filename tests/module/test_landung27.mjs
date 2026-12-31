import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

// Gemessen wird der ganze sichtbare Schuh mit Tintenrand, 500 Punkte je Fuss, vom Aufsetzen bis in den Stand oder Lauf.
test('Landung: der ganze Schuh mit Tintenrand steht auf dem Dach, auch beim Weiterlaufen', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  const map=aareSource(()=>{}),a=writer();town={map,lampPosts:[]};townIndex(map);
  const sohlen=['R','L'].map(n=>a.root.getObjectByName('S_FOOT_'+n)),bericht={};
  for(const hz of [30,60,144])for(const tempo of [0,6])for(const flach of [true,false]){
   let tief=0,spalt=0,weg=0,n=0;
   for(const h of map.homes.filter(h=>h.id%53===3))for(const seite of [-1,1])for(const q of [0,3,5]){
    const face=(q+.39)*PI/4,x0=h.x+seite*h.w*.27,z0=h.z+h.d*.2,e=roofY(h,x0);if(townSurface(x0,z0,e+.36)?.house!==h||blockTown(x0,z0,e,1.9))continue;n++;
    const dach=x=>flach?e:roofY(h,x),boden=(x,z)=>{if(flach)return e-P.y;const g=townSurface(P.x+cos(face)*x+sin(face)*z,-P.s-sin(face)*x+cos(face)*z,P.y+.36);return g?g.y-P.y:null};let alt=null;
    P={...blank(),face,k:'air',ground:false,surface:'Dach',mode:''};a.root.rotation.y=face;a.pose('idle',.2,0);a.footing12({ground:true,mode:'',k:'idle'},0,()=>0);
    for(let i=-Math.ceil(.15*hz);i<=Math.ceil(.3*hz);i++){
     const s=i/hz;P.x=x0+sin(face)*tempo*s;P.s=-(z0+cos(face)*tempo*s);P.ground=i>=0;P.vy=P.ground?0:-9;P.y=P.ground?dach(P.x):dach(x0)-9*s;P.k=i<0?'air':s<.145?'land':tempo?'run':'idle';
     a.pose(P.k,P.k==='land'?0:.2+s*2,clamp(s/.145),1/hz);a.footing12(P,1/hz,boden);a.root.position.set(P.x,P.y,-P.s);a.root.updateMatrixWorld(true);
     sohlen.forEach((f,k)=>{
      const m=f.children[0],e=m.matrixWorld.elements,g=m.geometry.attributes.position,ort=f.getWorldPosition(V()).sub(V(P.x,0,-P.s));let nah=9;
      for(let j=0;j<g.count;j++){const x=g.getX(j),y=g.getY(j),z=g.getZ(j);nah=min(nah,e[1]*x+e[5]*y+e[9]*z+e[13]-dach(e[0]*x+e[4]*y+e[8]*z+e[12]))}
      if(i>=0){tief=max(tief,-nah);if(!i)spalt=max(spalt,nah)}
      if(!tempo&&alt?.[k])weg=max(weg,ort.distanceTo(alt[k]));(alt??=[])[k]=ort})
    }
   }
   assert(n>=10,'Proben '+n);(bericht[hz+' Hz, '+(tempo?'Lauf':'Stand')]??={})[flach?'eben':'dach']=[tief,spalt,weg].map(v=>+v.toFixed(4))
  }
  for(const [name,{eben,dach}] of Object.entries(bericht)){
   assert(dach[0]<=.001&&eben[0]<=.001,name+': Schuh steckt '+dach[0]*100+' cm im Dach, '+eben[0]*100+' cm im Boden');
   assert(dach[1]<=.001,name+': Schuh schwebt beim Aufsetzen '+dach[1]*100+' cm');
   assert(dach[2]<=eben[2]+.07,name+': Fuss springt '+JSON.stringify([dach,eben]))
  }
  return bericht
 }, { vorspann: BLICK })));
});

test('Landung: die genaue Rechnung endet nach der Landung, danach kostet ein Bild nicht mehr als vorher', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  const map=aareSource(()=>{}),a=writer();town={map,lampPosts:[]};townIndex(map);
  const h=map.homes[59],x=h.x-h.w*.27,z=h.z+h.d*.2;let rufe=0;const aus={};
  const boden=(dx,dz)=>{rufe++;const g=townSurface(P.x+dx,-P.s+dz,P.y+.36);return g?g.y-P.y:null},lage=()=>a.joints.flatMap(j=>[...j.position.toArray(),...j.quaternion.toArray()]);
  P={...blank(),x,s:-z,y:roofY(h,x),surface:'Dach'};
  for(const k of ['idle','walk','run']){
   const bild=(k,i)=>{P.k=k;a.pose(k,i/43,0,1/60);rufe=0;a.footing12(P,1/60,boden);return rufe};
   const folge=()=>{const r=[];for(let i=0;i<=120;i++)r.push(bild(k,i));return r};
   a.footing12({...P,k:'pose'},0,()=>0);const ohne=folge().at(-1),ruhig=lage();
   const land=bild('land',0),reihe=folge(),nah=lage();
   aus[k]={ohne,land,gleichDanach:reihe[0],spaeter:reihe[40]};
   assert(land>ohne&&reihe[0]>ohne,'Kontrolle: die Landung rechnet genau '+JSON.stringify(aus[k]));
   assert.equal(reihe[40],ohne,k+': rechnet 0,67 s nach der Landung noch immer genau');
   assert(nah.every((v,i)=>abs(v-ruhig[i])<1e-6),k+': die Haltung haengt davon ab, ob die Figur je gelandet ist')
  }
  return aus
 }, { vorspann: BLICK })));
});
