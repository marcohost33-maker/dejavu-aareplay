import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';

// Gemessen wird die Sohle selbst: ihre untersten Punkte gegen das Dach direkt darunter.
test('Fuesse stehen auf Dachschraegen, eben bleibt alles wie zuvor', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  const map=aareSource(()=>{}),a=writer();town={map,lampPosts:[]};townIndex(map);
  const sohlen=[-1,1].map(n=>a.root.getObjectByName('S_FOOT_'+(n<0?'R':'L')));
  const boden=(x,z)=>{let c=cos(P.face),s=sin(P.face),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);return g?g.y-P.y:null};
  // Abstand der tiefsten Sohlenpunkte (ohne Tintenrand) je Fuss zur Flaeche: [kleinster, groesster]
  function abstand(flach){
   a.root.position.set(P.x,P.y,-P.s);a.root.rotation.y=P.face;a.root.updateMatrixWorld(true);
   return sohlen.map(f=>{
    let q=f.children[0].geometry.attributes.position,lo=9,hi=-9;
    for(let j=0;j<16;j++){let v=f.localToWorld(V(q.getX(j),q.getY(j),q.getZ(j))),d=v.y-(flach?P.y:townSurface(v.x,v.z,v.y+.5).y);lo=min(lo,d);hi=max(hi,d)}
    return [lo,hi]
   })
  }
  const bericht={};
  for(const [k,phasen] of [['idle',[0,.3,.7]],['hide',[0,.5]],['walk',[0,.125,.25,.5,.8]],['sneak',[.1,.6]],['run',[0,.5]]]){
   let vorher=0,nachher=0,schweben=0,schief=0,n=0;
   for(const h of map.homes.filter(h=>h.id%12===0))for(const seite of [-1,1])for(let r=0;r<8;r++)for(const ph of phasen){
    let x=h.x+seite*h.w*.27,z=h.z+h.d*.3;if(blockTown(x,z,roofY(h,x),1.9))continue;
    P={...blank(),x,s:-z,y:roofY(h,x),face:r*PI/4,k,surface:'Dach',ground:true};
    a.pose(k,ph,0);let roh=abstand(),eben=abstand(true);a.footing12(P,0,boden);let neu=abstand();n++;
    // Tiefste Stelle beider Fuesse: darf weder im Dach stecken noch darueber schweben.
    vorher=max(vorher,-min(roh[0][0],roh[1][0]));nachher=max(nachher,-min(neu[0][0],neu[1][0]));
    schweben=max(schweben,min(neu[0][0],neu[1][0]));
    // Jede Sohle liegt so flach und so hoch ueber dem Dach wie sonst ueber ebenem Boden.
    neu.forEach((f,i)=>{schief=max(schief,abs(f[0]-eben[i][0]),abs(f[1]-eben[i][1]))});
   }
   assert(n>=100);bericht[k]={vorher:+vorher.toFixed(3),nachher:+nachher.toFixed(3),schweben:+schweben.toFixed(3),schief:+schief.toFixed(3)};
   assert(nachher<.03&&schweben<.03&&schief<.035,k+': '+JSON.stringify(bericht[k]))
  }
  assert(bericht.idle.vorher>.1,'Gegenprobe: ohne Anpassung stecken die Fuesse im Dach');
  // Ebener Boden: keine Aenderung. Danach wieder dieselbe Haltung, auch nach vielen Bildern ohne Aufschaukeln.
  const lage=()=>JSON.stringify(a.joints.map(j=>[...j.position.toArray(),...j.quaternion.toArray()].map(v=>+v.toFixed(9))));
  a.pose('idle',.2,0);let eben=lage();a.footing12({ground:true,mode:'',k:'idle'},0,()=>0);assert.equal(lage(),eben);
  let h=map.homes[0],x=h.x+h.w*.27;P={...blank(),x,s:-h.z-h.d*.3,y:roofY(h,x),face:0,k:'idle',ground:true,surface:'Dach'};
  a.pose('idle',.2,0);a.footing12(P,0,boden);let einmal=lage();
  for(let i=0;i<400;i++){a.pose('idle',.2,0,1/60);a.footing12(P,1/60,boden)}
  let dauerhaft=JSON.parse(lage()),frei=JSON.parse(einmal);
  assert(dauerhaft.every((j,i)=>j.every((v,k)=>abs(v-frei[i][k])<1e-4)),'schaukelt sich auf');
  a.pose('idle',.2,0);assert.equal(lage(),eben,'pose() beginnt ohne Rest');
  return bericht
 }, { vorspann: BLICK })));
});
