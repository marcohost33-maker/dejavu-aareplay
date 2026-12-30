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
  // Rutschen: die ganze Figur legt sich in die Schraege, jede Sohle so hoch darueber wie auf ebenem Boden.
  let roh=0,neu=0,n=0;
  const hoehe=glatt=>sohlen.map(f=>{let q=f.children[0].geometry.attributes.position,lo=9;for(let j=0;j<16;j++){let v=f.localToWorld(V(q.getX(j),q.getY(j),q.getZ(j)));lo=min(lo,glatt?v.y-P.y:(v.y-townSurface(v.x,v.z,v.y+.7).y)*cos(Math.atan(steil)))}return lo});
  let steil=0;
  for(const h of map.homes.filter(h=>h.id%12===0))for(const seite of [-1,1])for(let r=0;r<8;r++)for(const u of [0,.4,.8]){
   let x=h.x+seite*h.w*.25,z=h.z+h.d*.2;if(blockTown(x,z,roofY(h,x),1.9))continue;
   steil=(roofY(h,x+.1)-roofY(h,x-.1))/.2;P={...blank(),x,s:-z,y:roofY(h,x),face:r*PI/4,k:'slide',slide:.3,surface:'Dach',ground:true};
   const setze=()=>{a.root.position.set(P.x,P.y,-P.s);a.root.rotation.y=P.face;a.root.updateMatrixWorld(true)};
   a.pose('slide',0,u);setze();let flach=hoehe(true),vor=hoehe();a.footing12(P,0,boden);setze();let nach=hoehe();n++;
   for(let i=0;i<2;i++){roh=max(roh,abs(vor[i]-flach[i]));neu=max(neu,abs(nach[i]-flach[i]))}
  }
  bericht.slide={n,roh:+roh.toFixed(3),neu:+neu.toFixed(3)};
  assert(n>=100&&roh>.25,'Gegenprobe: ohne Neigung schwebt oder steckt sie');assert(neu<.02,'Rutschen auf der Schraege: '+JSON.stringify(bericht.slide));
  // Uebergang ins Rutschen und zurueck ohne Sprung. Beide Fuesse gehen je Bild (60/s) hoechstens so weit wie auf ebenem Boden plus 9 cm.
  const lauf=ground=>{let alt=null,weit=0;for(let i=0;i<90;i++){P.k=i<30?'run':i<58?'slide':'idle';a.pose(P.k,P.k==='run'?i/28:.2,P.k==='slide'?(i-30)/28:0,1/60);a.footing12(P,1/60,ground);a.root.updateMatrixWorld(true);
   let q=sohlen.map(f=>f.getWorldPosition(V()));if(i>5&&alt)q.forEach((v,j)=>weit=max(weit,v.distanceTo(alt[j])));alt=q}return weit};
  a.pose('idle',.2,0);let fern=lauf(boden);a.pose('idle',.2,0);a.footing12({ground:true,mode:'',k:'idle'},0,()=>0);let nah=lauf(()=>0);
  bericht.uebergang={schraeg:+fern.toFixed(3),eben:+nah.toFixed(3)};assert(fern<nah+.09,'springt: '+JSON.stringify(bericht.uebergang));
  a.pose('idle',.2,0);assert.equal(lage(),eben,'nach dem Rutschen kein Rest');
  return bericht
 }, { vorspann: BLICK })));
});

test('Bordsteine kippen keinen Fuss, am Dachrand liegt er an', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  const map=aareSource(()=>{}),a=writer();town={map,lampPosts:[]};townIndex(map);
  const boden=(x,z)=>{let c=cos(P.face),s=sin(P.face),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);return g?g.y-P.y:null};
  const fuesse=()=>{a.root.position.set(P.x,P.y,-P.s);a.root.rotation.y=P.face;a.root.updateMatrixWorld(true);return ['S_FOOT_R','S_FOOT_L'].map(n=>{let f=a.root.getObjectByName(n);return {o:V(0,1,0).applyQuaternion(f.getWorldQuaternion(new T.Quaternion())),p:f.getWorldPosition(V())}})};
  let kipp=0,n=0,kante=0;
  // Gaerten und Sportplatz liegen 12 und 17 cm hoeher als der Boden daneben. Quer darueber in Schritten von 2 cm.
  for(const [x,z,dx,dz] of [[-155,245,1,0],[-297,245,-1,0],[-226,294,0,1],[311,-262,1,0],[201,-262,-1,0],[256,-231,0,1]])for(let j=-20;j<=20;j++)for(const face of [0,.8,PI/2,PI]){
   let X=x+dx*j*.02,Z=z+dz*j*.02,g=townSurface(X,Z,60),hang=abs(townSurface(X+dx,Z+dz,60).y-townSurface(X+dx*2,Z+dz*2,60).y);if(hang>.05)continue;
   P={...blank(),x:X,s:-Z,y:g.y,face,k:'idle',ground:true};a.pose('idle',.2,0);let vor=fuesse();a.footing12(P,0,boden);let nach=fuesse();n++;
   nach.forEach((f,i)=>{let w=f.o.angleTo(vor[i].o);kipp=max(kipp,w)});if(abs(j)<9)kante++
  }
  assert(n>=300&&kante>=100,'Proben '+n);assert(kipp<.09,'Fuss kippt am Bordstein um '+(kipp*180/PI).toFixed(1)+' Grad');
  // Traufe und Giebel: eine Probe des Bodens liegt schon neben dem Dach. Der Fuss steckt trotzdem nicht im Dach.
  let proben=0,tief=0;
  for(const h of map.homes.filter(h=>!h.hero&&!h.yard&&h.id%5===0))for(const seite of [-1,1])for(let q=0;q<12;q++)for(let r=0;r<8;r++){
   let x=h.x+seite*(h.w/2+.69-.05-q*.03),z=h.z+h.d*.2;if(blockTown(x,z,roofY(h,x),1.9))continue;
   P={...blank(),x,s:-z,y:roofY(h,x),face:r*PI/4,k:'idle',surface:'Dach',ground:true};a.pose('idle',.2,0);a.footing12(P,0,boden);
   a.root.position.set(P.x,P.y,-P.s);a.root.rotation.y=P.face;a.root.updateMatrixWorld(true);proben++;
   let schlimm=0;for(const name of ['S_FOOT_R','S_FOOT_L']){let f=a.root.getObjectByName(name),k=f.children[0].geometry.attributes.position;
    for(let j=0;j<16;j++){let v=f.localToWorld(V(k.getX(j),k.getY(j),k.getZ(j)));if(abs(v.x-h.x)<h.w/2+.69&&abs(v.z-h.z)<h.d/2+.77)schlimm=max(schlimm,roofY(h,v.x)-v.y)}}
   if(schlimm>.1)tief++
  }
  assert(proben>1000);assert.equal(tief,0,'Fuesse mehr als 10 cm im Dachrand');
  return {proben:n,kippGrad:+(kipp*180/PI).toFixed(1),traufe:proben,tieferAls10cm:tief}
 }, { vorspann: BLICK })));
});

test('Landung auf der Schraege: keine Sohle steckt beim Aufsetzen im Dach, eben bleibt die Haltung', t => {
 t.diagnostic(JSON.stringify(rechne(STADT, () => {
  const map=aareSource(()=>{}),a=writer();town={map,lampPosts:[]};townIndex(map);
  const sohlen=['R','L'].map(n=>a.root.getObjectByName('S_FOOT_'+n)),bericht={};
  // Sinkflug bis aufs Dach, danach Stand oder Lauf. Gemessen ab vier Bildern vor dem Aufsetzen.
  for(const hz of [30,60,120])for(const fall of [3,9])for(const tempo of [0,7])for(const flach of [true,false]){
   let tief=0,weg=0,n=0;
   for(const h of map.homes.filter(h=>h.id%24===0))for(const seite of [-1,1])for(let q=0;q<8;q++){
    const face=q*PI/4,x0=h.x+seite*h.w*.27,z0=h.z+h.d*.2,e=roofY(h,x0);if(blockTown(x0,z0,e,1.9))continue;n++;
    const dach=x=>flach?e:roofY(h,x),boden=(x,z)=>dach(P.x+cos(face)*x+sin(face)*z)-P.y;let alt=null;
    P={...blank(),face,k:'air',ground:false,surface:'Dach',mode:''};a.root.rotation.y=face;a.pose('idle',.2,0);a.footing12({ground:true,mode:'',k:'idle'},0,()=>0);
    for(let i=-20;i<10;i++){
     const s=i/hz;P.x=x0+sin(face)*tempo*s;P.s=-(z0+cos(face)*tempo*s);P.ground=i>=0;P.y=P.ground?dach(P.x):dach(x0)-fall*s;P.k=i<0?'air':s<.145?'land':tempo?'run':'idle';
     a.pose(P.k,P.k==='land'?0:.2+s*2,clamp(s/.145),1/hz);a.footing12(P,1/hz,boden);a.root.position.set(P.x,P.y,-P.s);a.root.updateMatrixWorld(true);
     const ort=sohlen.map(f=>f.getWorldPosition(V()).sub(V(P.x,0,-P.s)));
     if(i>=-4)sohlen.forEach((f,k)=>{const g=f.children[0].geometry.attributes.position;for(let j=0;j<16;j++){const v=f.localToWorld(V(g.getX(j),g.getY(j),g.getZ(j)));tief=max(tief,dach(v.x)-v.y)}if(!tempo)weg=max(weg,ort[k].distanceTo(alt[k]))});
     alt=ort
    }
   }
   assert(n>=100);const name=hz+' Hz, '+fall+' m/s, '+(tempo?'Lauf':'Stand');(bericht[name]??={})[flach?'eben':'dach']=[+tief.toFixed(3),+weg.toFixed(3)]
  }
  for(const [name,{eben,dach}] of Object.entries(bericht)){assert(eben[0]<.03,name+' eben: '+eben);assert(dach[0]<.065,name+': Sohle '+Math.round(dach[0]*100)+' cm im Dach');assert(dach[1]<eben[1]+.07,name+': Fuss springt '+dach)}
  return bericht
 }, { vorspann: BLICK })));
});
