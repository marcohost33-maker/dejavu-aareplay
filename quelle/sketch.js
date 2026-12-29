// Independent sketch layer. Project onto the actual scene triangles in a small oriented box.
let artBoard=null,writing=null,ghost=null,styleSaved=true;
const tattoos=[],readyWorlds=new Set(),receivers=new WeakMap(),book5='dv.aareplay.r5.art.';
function surfaces(){
 const root=free?town.root:world.env;
 if(!receivers.has(root)){
  root.updateWorldMatrix(true,true);let list=[];
  root.traverse(o=>{
   if(!o.isMesh||!o.userData.receiver)return;
   const geo=o.geometry;if(!geo.boundingSphere)geo.computeBoundingSphere();
   list.push({o,b:geo.boundingSphere.clone().applyMatrix4(o.matrixWorld)})
  });
  receivers.set(root,list)
 }
 return receivers.get(root)
}
function toVec(q){return V(...q)}
function hitPoint(ray){
 let hits=[];
 for(let {o,b} of surfaces()){
  if(!ray.ray.intersectsSphere(b))continue;
  o.raycast(ray,hits)
 }
 let h=hits.sort((a,b)=>a.distance-b.distance)[0];
 if(!h)return null;
 let p=h.point,n=h.face.normal.clone().transformDirection(h.object.matrixWorld);
 if(n.dot(ray.ray.direction)>0)n.negate();
 if(p.distanceTo(V(P.x,P.y+.93,-P.s))>3.42||n.y<-.35)return null;
 if(free&&n.y>.55&&!townSurface(p.x,p.z,p.y+.21))return null;
 let r=abs(n.y)>.66?V(cos(yaw),0,sin(yaw)):V(n.z,0,-n.x);
 r.addScaledVector(n,-n.dot(r)).normalize();
 return {p:p.toArray(),n:n.toArray(),r:r.toArray(),floor:n.y>.66}
}
function findPlace(floorOnly=false){
 let z=-P.s;
 if(!floorOnly){
  if(free){
   let gate=nearSite(P.x,z,P.y),w=wallAt(P.x,z,P.y,2.4);
   if(gate||w){
    let d=gate?V(-gate.n,0,0):V(-w.nx,0,-w.nz);
    let a=hitPoint(new T.Raycaster(V(P.x,P.y+1.23,z),d,0,2.93));
    if(a)return a
   }
  }
  let a=hitPoint(new T.Raycaster(V(P.x,P.y+1.23,z),V(sin(yaw),0,-cos(yaw)),0,2.42));
  if(a&&!a.floor)return a
 }
 for(let s of [1.14,.58,.08]){
  let a=hitPoint(new T.Raycaster(V(P.x+s*sin(yaw),P.y+.89,z-s*cos(yaw)),V(0,-1,0),0,2.35));
  if(a?.floor)return a
 }
 return null
}
function stampGeo(a){
 const p=toVec(a.p),n=toVec(a.n),r=toVec(a.r),v=n.clone().cross(r).normalize();
 const w=a.w,h=w*.625,depth=a.floor?.18:.068;
 const pos=[],uv=[],ids=[],tmp=V(),x=V(),y=V(),z=V(),vec=V(),cross=V();
 function slice(q,axis,sign,d){
  let out=[],b=q[q.length-1],fb=sign*b[axis]-d;
  for(let a of q){
   let fa=sign*a[axis]-d;
   if((fa>0)!==(fb>0))out.push(b.clone().lerp(a,fb/(fb-fa)));
   if(fa<=0)out.push(a);
   b=a;fb=fa
  }
  return out
 }
 for(let {o,b} of surfaces()){
  if(b.distanceToPoint(p)>w*.63+.19)continue;
  const geo=o.geometry,vs=geo.attributes.position,idx=geo.index.array;
  function loc(k,X){
   tmp.fromBufferAttribute(vs,k).applyMatrix4(o.matrixWorld).sub(p);
   X.set(r.dot(tmp),v.dot(tmp),n.dot(tmp))
  }
  for(let j=0;j<idx.length;j+=3){
   loc(idx[j],x);loc(idx[j+1],y);loc(idx[j+2],z);
   if(min(x.z,y.z,z.z)>depth||max(x.z,y.z,z.z)<-depth||min(x.x,y.x,z.x)>w/2||max(x.x,y.x,z.x)<-w/2||min(x.y,y.y,z.y)>h/2||max(x.y,y.y,z.y)<-h/2)continue;
   cross.subVectors(y,x).cross(vec.subVectors(z,x));
   if(abs(cross.z)<cross.length()*.83)continue;
   let q=[x,y,z];
   for(let [axis,d] of [['x',w/2],['y',h/2],['z',depth]]){
    for(let sign of [-1,1])if(q.length)q=slice(q,axis,sign,d)
   }
   if(q.length<3)continue;
   let k=pos.length/3;
   for(let l of q){
    tmp.copy(p).addScaledVector(r,l.x).addScaledVector(v,l.y).addScaledVector(n,l.z+(a.floor?.036:.044));
    pos.push(tmp.x,tmp.y,tmp.z);uv.push(l.x/w+.5,l.y/h+.5)
   }
   for(let i=2;i<q.length;i++)ids.push(k,k+i-1,k+i);
   if(pos.length>120000)return null
  }
 }
 if(!ids.length)return null;
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);
 return g
}
const inks=['#ff3885','#ff753d','#ffea49','#8fff63','#29edff','#a48bff','#fffbed','#101123'];
// Drawn point by point, so that a heavy tag can spread over several frames. A yielded context asks for a flush.
function drawInk(...a){for(let _ of inkSteps(...a));}
function* inkSteps(g,lines,progress=1,overlay=false){
 if(!overlay)g.clearRect(0,0,512,320);
 g.lineCap='round';g.lineJoin='round';
 let remain=Math.ceil(lines.reduce((q,l)=>q+l.v.length/3,0)*progress);
 for(let {tool,color,w,v} of lines){
  if(remain<=0)break;
  let count=min(remain,v.length/3);remain-=count;
  g.globalCompositeOperation=tool==='rub'?'destination-out':'source-over';
  let chisel=tool==='pen',spray=tool==='mist';
  let seed=2345,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function dot(x,y,b){
   g.beginPath();if(chisel)g.ellipse(x,y,b,.29*b,-.74,0,TAU);else g.arc(x,y,b,0,TAU);g.fill()
  }
  let lx=v[0],ly=v[1],lw=w*v[2]/200;
  for(let j=0;j<count;j++){
   let i=3*j,x=v[i],y=v[i+1],b=w*v[i+2]/200;
   if(j+1<count){x=(x+v[i+3])*.5;y=(y+v[i+4])*.5}
   g.fillStyle=color;g.strokeStyle=color;
   if(chisel){
    const t=.74,u=.675;
    g.beginPath();g.moveTo(lx-t*lw,ly+u*lw);g.lineTo(lx+t*lw,ly-u*lw);g.lineTo(x+t*b,y-u*b);g.lineTo(x-t*b,y+u*b);g.closePath();g.fill();
    g.lineWidth=max(1,.29*(b+lw));g.beginPath();g.moveTo(lx,ly);g.lineTo(x,y);g.stroke();dot(x,y,b)
   }else{
    let d=hypot(x-lx,y-ly),steps=spray?clamp(Math.ceil(d/4),1,28):1;
    g.lineWidth=b+lw;g.beginPath();g.moveTo(lx,ly);g.lineTo(x,y);g.stroke();dot(x,y,b);
    if(spray){
     g.globalAlpha=.42;
     for(let m=0;m<steps*14;m++){let z=random(),ang=random()*TAU,t=b*(.7+1.52*random()**2);dot(mix(lx,x,z)+t*cos(ang),mix(ly,y,z)+t*sin(ang),.33+random()*1.4)}
     g.globalAlpha=1
    }
   }
   lx=x;ly=y;lw=b;yield j%32===31?g:null
  }
 }
 g.globalCompositeOperation='source-over'
}
const inkQueue=[];let queueBuffer;
/** Continue tags that were loaded but not drawn yet; at least one point per call, about ms milliseconds. */
function drawQueue(ms){
 let end=performance.now()+ms;
 while(inkQueue.length){
  let {o,steps}=inkQueue[0],r=o.parent?steps.next():{done:true};
  // Browsers may defer canvas work until it is read, so read one pixel to pay for it here.
  r.value?.getImageData(0,0,1,1);
  if(r.done){inkQueue.shift();if(o.parent){o.material.map.needsUpdate=true;o.visible=true}}
  if(performance.now()>=end)return
 }
}
function textMesh(a,later=false){
 let geo=stampGeo(a);if(!geo)return null;
 let c=document.createElement('canvas');c.width=512;c.height=320;let g=c.getContext('2d',{willReadFrequently:true});if(!later)paintLines(g,a.lines);
 let tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
 let mat=house13(new T.MeshBasicMaterial({map:tex,alphaTest:.09,transparent:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 let o=mesh(free?town.root:world.env,geo,mat);o.name='Tag';if(free&&town?.near)own13(o);
 if(later){o.visible=false;inkQueue.push({o,steps:layerSteps(g,a.lines,1,queueBuffer??=document.createElement('canvas'))})}
 return o
}
// Estimate the part of the actual drawing that lands on triangles. Count the
// union in texture space so overlapping fragments never increase coverage.
function inkCoverage(o){
 if(!o)return 0;
 const c=document.createElement('canvas');c.width=256;c.height=160;
 let g=c.getContext('2d',{willReadFrequently:true}),uv=o.geometry.attributes.uv,ix=o.geometry.index.array;
 g.drawImage(o.material.map.image,0,0,c.width,c.height);
 const weight=()=>{
  let a=g.getImageData(0,0,c.width,c.height).data,t=0;
  for(let j=3;j<a.length;j+=4)if(a[j]>22)t+=a[j];
  return t
 };
 let total=weight();if(!total)return 0;
 g.globalCompositeOperation='destination-out';
 for(let j=0;j<ix.length;j+=3){
  g.beginPath();
  for(let k=0;k<3;k++){
   let t=ix[j+k],x=uv.getX(t)*c.width,y=(1-uv.getY(t))*c.height;
   if(k)g.lineTo(x,y);else g.moveTo(x,y)
  }
  g.closePath();g.fill();g.lineWidth=.7;g.stroke()
 }
 return clamp(1-weight()/total)
}
function dropArt(o){if(!o)return;o.removeFromParent();o.geometry.dispose();o.material.map.dispose();o.material.dispose()}
function validInk(lines){
 return Array.isArray(lines)&&lines.length<=72&&lines.every(l=>l&&(l.layer===undefined||levels7.includes(l.layer))&&['pen','round','mist','rub'].includes(l.tool)&&inks.includes(l.color)&&Number.isInteger(l.w)&&l.w>=3&&l.w<=44&&Array.isArray(l.v)&&l.v.length>=3&&l.v.length<=2304&&l.v.length%3===0&&l.v.every((v,i)=>Number.isInteger(v)&&v>=([0,0,28][i%3])&&v<=[512,320,145][i%3]))&&lines.reduce((s,l)=>s+l.v.length,0)<=12288
}
const artSession=new Map();
function readArt(key){
 if(artSession.has(key))return artSession.get(key);
 let raw=rawSave(book5+key);if(raw===null)return;
 try{if(raw.length<=1800000)return JSON.parse(raw)}catch{}
 styleSaved=false;rescue(book5+key,raw)
}
function storeArt(key,obj){
 try{if(!mayWrite(book5+key))throw Error();localStorage.setItem(book5+key,JSON.stringify(obj));artSession.delete(key);styleSaved=true}catch{artSession.set(key,JSON.parse(JSON.stringify(obj)));styleSaved=false}
 return styleSaved
}
function validPlacement9(a){
  if(!a||!validInk(a.lines)||!a.lines.length||typeof a.floor!=='boolean'||![a.p,a.n,a.r].every(q=>Array.isArray(q)&&q.length===3&&q.every(x=>Number.isFinite(x)&&abs(x)<500))||![1,1.65,2.5,3.6].includes(a.w))return false;
  let n=toVec(a.n),r=toVec(a.r);if(a.floor!==(n.y>.66)||n.y<-.35||abs(n.length()-1)>.001||abs(r.length()-1)>.001||abs(n.dot(r))>.001)return false;
  return true
}
function openLayer(){
 let root=free?town.root:world.env;if(readyWorlds.has(root))return;
 readyWorlds.add(root);let key=free?'Aare':'Dach',list=readArt(key);
 if(list===undefined)return;
 if(!Array.isArray(list)||list.length>24||!list.every(validPlacement9))rescue(book5+key,rawSave(book5+key));
 if(!Array.isArray(list))return;
 for(let a of list.slice(-24)){
  if(!validPlacement9(a))continue;
  let o=textMesh(a,true);if(o)tattoos.push({a,o,city:free})
 }
 drawQueue(250)
}
function persistLayer(){return storeArt(free?'Aare':'Dach',tattoos.filter(t=>t.city===free).map(t=>t.a))}
function removeLast(){
 let i=tattoos.findLastIndex(t=>t.city===free);if(i<0)return;
 dropArt(tattoos.splice(i,1)[0].o);persistLayer()
}

const toolNames={pen:'Tag-Stift',round:'Pinsel',mist:'Spray',rub:'Radierer'};
function openSketch(tool='pen'){
 if(P.race)return;
 if((mode!=='game'&&mode!=='paint')||writing||demo)return;
 if(!P.ground||P.mode){say('Zum Zeichnen kurz festen Stand suchen.');return}
 openLayer();
 let first=findPlace(),held=readArt('draft');
 let lines=[];
 artBoard={...defaults7(),tool,lines,name:typeof held?.name==='string'?held.name.slice(0,32):'',color:inks[4],width:tool==='pen'?19:12,w:first?.floor?1.65:2.5,spot:first,undo:[],redo:[],pointer:null};
 if(held&&!load7(artBoard,held.version===2?held:{format:'DV-Skizze',version:1,name:artBoard.name,lines:held.lines})){artBoard.name='';rescue(book5+'draft',rawSave(book5+'draft'))}
 showSketch()
}
// How a stroke becomes thick and thin. A pen has a pressure, a finger or a mouse only a speed.
// Values lie between 28 and 145 per cent of the chosen width, as before: older versions read every sheet.
const feel14={pen:1,hand:0,last:'hand',tilt:true,told:false},penWords14=['weich','normal','fest'],handWords14=['gleich','lebendig'];
const penPress14=p=>Math.round(30+110*clamp(p)**[.55,1,1.7][feel14.pen]);
/** Angle between pen and sheet in radians, upright is a quarter turn. null when the pen tells nothing a hand could do. */
function lean15(e){
 let a=e.altitudeAngle;
 // Browsers without it know two tilts in degrees. The conversion is the one of the Pointer Events standard.
 if(!Number.isFinite(a)){const t=v=>Math.tan(clamp(v,-89,89)*PI/180);a=Math.atan(1/hypot(t(e.tiltX||0),t(e.tiltY||0)))}
 return a>.1?a:null
}
/** 0 for a pen held like for writing, 1 for one that lies on its side: between 42 and 20 degrees. */
const flat15=e=>{const a=feel14.tilt?lean15(e):null;return a===null?0:smooth(clamp((.733-a)/.384))};
/** Pressure and tilt together. Lying flat paints broad even with a light hand, and pressing still counts a little. */
function pen15(e){const p=penPress14(e.pressure);return Math.round(mix(p,max(p,min(145,100+.4*p)),flat15(e)))}
/** Percentage for the next point; before = the one before it, or undefined at the start. */
function press14(e,gap,before,since,even){
 if(e.pointerType==='pen'){if(!(e.pressure>0))return before??100;let v=pen15(e);return before===undefined?v:Math.round(mix(before,v,.6))}
 if(!feel14.hand||even||e.pointerType==='keys')return 100;
 // Slow is thick, quick is thin; the change is spread over a few points, so no steps are seen.
 let v=mix(134,56,clamp((gap/max(1,since)-.1)/1.2)**.7);return before===undefined?78:Math.round(mix(before,v,.22))
}
/** The last points of a lively line get thinner, like a brush that is lifted. */
function lift14(v){const n=min(7,Math.floor(v.length/9));for(let i=0;i<n;i++){const k=v.length-1-3*i;v[k]=max(28,Math.round(v[k]*mix(.42,1,i/n)))}}
function hintArt(s){let e=$('artNote');if(e)e.textContent=s}
function storeDraft(){
 let a=artBoard;
 if(a&&!storeArt('draft',file7(a)))hintArt('Speichern gesperrt · Nur Sitzung')
}
function showSketch(){
 const a=artBoard;
 let sw=inks.map((k,i)=>'<button type="button" aria-label="'+['Pink','Orange','Gelb','Grün','Cyan','Violett','Weiss','Schwarz'][i]+'"></button>').join('');
 dialog('sketch','Skizzenbuch',
 '<div class="design"><div class="artCanvas"><canvas width="768" height="480" id="sketch" tabindex="0" role="application" aria-label="Zeichenfläche" aria-describedby="artNote"></canvas><canvas id="guide7" width="768" height="480" aria-hidden="true"></canvas></div><div id="artBar"><button id="undo">↶ Zurück</button><button id="redo">↷ Vor</button><button id="wipe">Neu</button><button id="slot">Merken</button><button id="reuse">Laden</button></div></div>'+
 '<div class="settings">'+options7()+'<div id="tools7"><div id="nibs">'+Object.values(toolNames).map(k=>'<button>'+k+'</button>').join('')+'</div><div id="tones">'+sw+'</div>'+
 '<label id="widthRow">Strich <input aria-label="Strichbreite" id="nibsize" type="range" min="3" max="44" value="'+a.width+'"><b id="mm"></b><button type="button" id="feel14"></button></label></div>'+
 '<div id="artNote" role="status">'+(a.lines.length?'Zeichne mit Finger, Stift, Maus oder Tastatur.':'Zeichne los. Oder nimm unter Projekte eine Vorlage.')+'</div></div>',
 [['In der Stadt platzieren',()=>{if(hasInk())showPreview()}],['Schliessen',closeSketch]]);
 inks.forEach((k,i)=>$('tones').children[i].style.setProperty('--c',k));
 $('heading').innerHTML='<span>Skizze</span><button id="projects">Projekte</button><button id="unplace" aria-label="Letzten eigenen Tag entfernen">Tag −</button><button id="png">PNG</button>';
 a.inShelf=false;a.busy=false;a.finishStroke=null;
 $('projects').onclick=projectShelf;
 const unplace=$('unplace');
 unplace.disabled=!!a.existing||!tattoos.some(t=>t.city===free);
 let confirmUntil=0;
 unplace.onclick=()=>{
  if(a.busy)return;
  if(performance.now()<confirmUntil){
   removeLast();confirmUntil=0;unplace.textContent='Tag −';unplace.disabled=!tattoos.some(t=>t.city===free);
   hintArt(styleSaved?'Letzter Tag dieser Welt entfernt.':'Tag nur in dieser Sitzung entfernt.');return
  }
  confirmUntil=performance.now()+3400;unplace.textContent='Okay?';hintArt('Nochmals tippen zum Entfernen des letzten Tags.');
  setTimeout(()=>{if(performance.now()>=confirmUntil)unplace.textContent='Tag −'},3450)
 };
 $('png').onclick=()=>{
  if(!hasInk())return;
  let c=document.createElement('canvas');c.width=1536;c.height=960;let g=c.getContext('2d',{willReadFrequently:true});g.scale(3,3);paintLines(g,visibleLines(a));
  c.toBlob(blob=>{
   if(!blob){hintArt('Bild konnte nicht erzeugt werden.');return}
   download9(blob,'DejaVu_Tag.png');hintArt('PNG · 1536 × 960 · transparenter Hintergrund')
  })
 };
 let c=$('sketch'),g=c.getContext('2d',{willReadFrequently:true}),active=null,total=0;
 g.scale(1.5,1.5);
 const go=$('sheet').querySelector('.major');go.textContent=a.existing?'Änderung ansehen  ›':'Vorschau im Spiel  ›';
 const box=c.parentElement,over=$('guide7'),guide=over.getContext('2d',{willReadFrequently:true});
 const pressed=(el,b)=>el.setAttribute('aria-pressed',String(!!b));
 let tab='draw',hand=false,zoom=1,px=0,py=0,pending=false;
 let paintPanel=$('tools7'),extra=$('panel7');
 function hasInk(){
  if(active)return false;
  let data=g.getImageData(0,0,c.width,c.height).data;
  for(let j=3;j<data.length;j+=4)if(data[j]>32)return true;
  hintArt('Erst auf einer sichtbaren Ebene zeichnen.');return false
 }
 function movable(){return !((a.hide|a.lock)&(1<<a.current))}
 function blocked(){
  if(movable())return false;
  hintArt((a.hide&(1<<a.current))?'Ebene ausgeblendet · Unter Ebenen einblenden.':'Ebene gesperrt · Unter Ebenen entsperren.');return true
 }
 let selection=[];
 function ids8(){return !selected()?[]:selection.includes(a.picked)?selection.filter(i=>a.lines[i]?.layer===a.current):[a.picked]}
 function put8(ids,lines){ids.forEach((i,j)=>a.lines[i]=lines[j])}
 function selected(){return tab==='sel'&&movable()&&a.lines[a.picked]?.layer===a.current?a.lines[a.picked]:null}
 function outline(){
  guide.clearRect(0,0,768,480);cross12();let l=selected();if(!l)return;
  let group=ids8().map(i=>a.lines[i]);
  let b=bounds7({v:group.flatMap(l=>l.v)}),gap=max(...group.map(l=>l.w))*.5+4;
  let x=(b.x-gap)*1.5,y=(b.y-gap)*1.5,w=(b.r-b.x+gap*2)*1.5,h=(b.b-b.y+gap*2)*1.5;
  guide.setLineDash([]);guide.lineWidth=3/zoom;guide.strokeStyle='#18112f';guide.strokeRect(x,y,w,h);
  guide.lineWidth=2/zoom;guide.setLineDash([6/zoom,4/zoom]);guide.strokeStyle='#ffe343';guide.strokeRect(x,y,w,h)
 }
 function view(z=zoom,u=.5,v=.5){
  z=clamp(z,1,4);
  px=clamp(u-(u-px)*z/zoom,1-z,0);py=clamp(v-(v-py)*z/zoom,1-z,0);
  zoom=z;if(zoom===1)hand=false;
  c.style.transform=over.style.transform='translate('+px*100+'%,'+py*100+'%) scale('+z+')';
  c.style.cursor=hand?'grab':tab==='sel'?'move':'crosshair';
  $('fit7').textContent=Math.round(z*100)+' %';$('hand7').disabled=z===1;
  $('less7').disabled=z===1;$('more7').disabled=z===4;pressed($('hand7'),hand);outline()
 }
 $('more7').onclick=()=>{if(!active)view(zoom*2)};
 $('less7').onclick=()=>{if(!active)view(zoom/2)};
 $('fit7').onclick=()=>{if(!active)view(1)};
 $('hand7').onclick=()=>{if(!active){hand=!hand;view()}};
 c.onwheel=e=>{
  e.preventDefault();if(active)return;
  let r=box.getBoundingClientRect();view(zoom*(e.deltaY<0?1.25:.8),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 };
 // During inking, redraw only the live stroke against an isolated copy of
 // its own layer. Layers in front and behind are cached independently.
 let buffers;
 function cacheInk(){
  if(!buffers)buffers=Array.from({length:4},()=>{let b=document.createElement('canvas');b.width=768;b.height=480;let x=b.getContext('2d',{willReadFrequently:true});x.scale(1.5,1.5);return x});
  let k=a.order.indexOf(a.current),visible=visibleLines(a);
  for(let i=0;i<3;i++)paintLines(buffers[i],visible.filter(l=>Math.sign(a.order.indexOf(l.layer)-k)===i-1))
 }
 function renderBoard(){
  if(active?.kind==='ink'&&buffers){
   let [back,base,front,live]=buffers;
   live.clearRect(0,0,512,320);live.drawImage(base.canvas,0,0,512,320);
   drawInk(live,[active.line],1,true);g.clearRect(0,0,512,320);
   for(let ctx of [back,live,front])g.drawImage(ctx.canvas,0,0,512,320)
  }else paintLines(g,visibleLines(a));
  outline()
 }
 function refresh(){
  total=a.lines.reduce((n,l)=>n+l.v.length,0);renderBoard();
  $('undo').disabled=!a.undo.length&&!a.lines.length;$('redo').disabled=!a.redo.length;
  go.disabled=!visibleLines(a).length;
  for(let key of ['draw','sel','stack'])pressed($(key+'7'),key===tab);
  $('stack7').textContent='Ebenen · '+(a.current+1);
  paintPanel.hidden=tab==='stack';extra.hidden=tab==='draw';$('zoom7').hidden=tab==='stack';
  if(tab!=='stack'){
   let l=selected(),width=l?.w||a.width;
   $('mm').textContent=width;$('nibsize').value=width;
   $('nibs').hidden=tab!=='draw';
   Array.from($('tones').children).forEach((b,i)=>pressed(b,inks[i]===(l?.color||a.color)));
   Array.from($('nibs').children).forEach((b,i)=>pressed(b,Object.keys(toolNames)[i]===a.tool));
   $('nibsize').disabled=tab==='sel'&&!l;
   for(let b of $('tones').children)b.disabled=tab==='sel'&&(!l||l.tool==='rub');
   if(tab==='sel'){
    let ids=ids8();
    for(let b of extra.querySelectorAll('button'))b.disabled=b.id==='all8'?!movable()||!a.lines.some(l=>l.layer===a.current):!l;
    pressed($('all8'),ids.length>1);$('all8').textContent=ids.length>1?'1 / '+ids.length:'Alle';
    $('all8').setAttribute('aria-label',ids.length>1?'Einzelauswahl':'Alle Striche dieser Ebene auswählen');
    for(let b of $('tones').children)b.disabled=!ids.some(i=>a.lines[i].tool!=='rub')
   }
  }else{
   extra.replaceChildren();
   for(let k of [...a.order].reverse()){
    let mask=1<<k,where=a.order.indexOf(k),row=document.createElement('div');row.className='layer7';
    let n=a.lines.filter(l=>l.layer===k).length;
    function add(id,title,desc,fn){
     let b=document.createElement('button');b.id=id+k;b.textContent=title;b.setAttribute('aria-label',desc+' · Ebene '+(k+1));b.onclick=fn;row.append(b);return b
    }
    let choose=add('layer','E'+(k+1)+'  ·  '+n,'Auswählen',()=>{if(active)return;a.current=k;selection=[];a.picked=-1;refresh();storeDraft();hintArt('E'+(k+1)+' aktiv · Zeichnen oder Auswahl')});
    pressed(choose,a.current===k);
    let vis=add('vis',a.hide&mask?'Aus':'An','Sichtbarkeit',()=>modify(()=>{a.hide^=mask}));pressed(vis,!(a.hide&mask));
    let lock=add('lock',a.lock&mask?'Gesperrt':'Frei','Sperre',()=>modify(()=>{a.lock^=mask}));pressed(lock,a.lock&mask);
    function reorder(d){modify(()=>{let o=a.order.slice();o.splice(where,1);o.splice(where+d,0,k);a.order=o})}
    add('up','↑','Nach vorn',()=>reorder(1)).disabled=where===3;
    add('dn','↓','Nach hinten',()=>reorder(-1)).disabled=where===0;
    extra.append(row)
   }
  }
 }
 function edit(fn){if(active)return;fn();refresh();storeDraft()}
 function modify(fn){edit(()=>{prepare7(a);fn()})}
 function restore(undo){
  let from=undo?a.undo:a.redo,to=undo?a.redo:a.undo;
  if(!from.length&&(!undo||!a.lines.length))return;
  if(!from.length&&a.lock&(1<<a.lines.at(-1).layer)){hintArt('Letzter Strich liegt auf einer gesperrten Ebene.');return}
  to.push(snapshot(a));
  if(from.length)Object.assign(a,from.pop());else a.lines=a.lines.slice(0,-1);
  selection=[];a.picked=-1
 }
 // A scroll recognizer can suppress click after a rapid stylus/touch stroke.
 // Accept one release inside the original button; keep keyboard clicks independent.
 function historyKey(id,undo){
  const btn=$(id);
  let contact=null,when=-Infinity;
  btn.style.touchAction='none';
  btn.onpointerdown=e=>{
   if(e.pointerType==='mouse'||e.button!==0||active||btn.disabled||contact!==null)return;
   contact=e.pointerId;try{btn.setPointerCapture(contact)}catch{}
  };
  btn.onpointercancel=btn.onlostpointercapture=e=>{if(contact===e.pointerId)contact=null};
  btn.onpointerup=e=>{
   if(contact!==e.pointerId)return;
   contact=null;when=performance.now();
   let b=btn.getBoundingClientRect();
   if(!btn.disabled&&e.clientX>=b.left&&e.clientX<b.right&&e.clientY>=b.top&&e.clientY<b.bottom)edit(()=>restore(undo))
  };
  btn.onclick=e=>{
   if(e.detail&&performance.now()-when<800&&(e.pointerType!=='mouse'||e.sourceCapabilities?.firesTouchEvents))return;
   edit(()=>restore(undo))
  }
 }
 historyKey('undo',true);historyKey('redo',false);
 $('wipe').onclick=()=>modify(()=>{Object.assign(a,defaults7());a.lines=[];a.name='';selection=[];a.picked=-1;view(1);hintArt('Leeres Blatt · Zurück stellt das Bild wieder her.')});
 $('slot').onclick=()=>{if(!active&&a.lines.length)hintArt(storeArt('template',file7(a))?'Vorlage mit Ebenen gespeichert.':'Vorlage nur in dieser Sitzung.')};
 $('reuse').onclick=()=>edit(()=>{
  let q=readArt('template');if(Array.isArray(q))q={format:'DV-Skizze',version:1,name:'Vorlage',lines:q};
  if(parseProject(q,true)&&q.lines.length){prepare7(a);load7(a,q);hintArt('Vorlage geladen.')}else hintArt('Nutze zuerst „Merken“.')
 });
 function transformSelection(angle=0,factor=1){
  let ids=ids8(),result=transformGroup8(ids.map(i=>a.lines[i]),0,0,angle,factor);
  if(!result){hintArt('Auswahl zu gross für das Blatt.');return}
  modify(()=>put8(ids,result))
 }
 function chooseTab(next){
  if(active)return;tab=next;hand=false;selection=[];a.picked=-1;extra.replaceChildren();
  if(tab==='sel'){
   let bank=document.createElement('div');bank.id='changes7';extra.append(bank);
   let all=document.createElement('button');all.id='all8';bank.append(all);
   all.onclick=()=>{
    if(active||blocked())return;
    selection=ids8().length>1?[a.picked]:a.lines.map((l,i)=>l.layer===a.current?i:-1).filter(i=>i>=0);
    a.picked=selection.at(-1)??-1;refresh();hintArt(selection.length+' gewählt · Umschalt + Klick ändert die Auswahl.')
   };
   for(let [id,label,desc,fn] of [
    ['ccw','↶','Links drehen',()=>transformSelection(-PI/12)],
    ['cw','↷','Rechts drehen',()=>transformSelection(PI/12)],
    ['shrink','−','Auswahl verkleinern',()=>transformSelection(0,1/1.12)],
    ['grow','+','Auswahl vergrössern',()=>transformSelection(0,1.12)],
    ['copy','Kopie','Auswahl kopieren',()=>{
     let ids=ids8(),lines=ids.map(i=>a.lines[i]);
     if(a.lines.length+ids.length>72||total+lines.reduce((v,l)=>v+l.v.length,0)>12288){hintArt('Blatt voll.');return}
     modify(()=>{selection=ids.map((i,k)=>a.lines.length+k);a.lines.push(...transformGroup8(lines,15,12));a.picked=selection.at(-1)})
    }],
    ['del','Weg','Auswahl entfernen',()=>modify(()=>{let ids=ids8();a.lines=a.lines.filter((l,i)=>!ids.includes(i));selection=[];a.picked=-1})]
   ]){
    let b=document.createElement('button');b.id=id+'7';b.textContent=label;b.setAttribute('aria-label',desc);
    b.onclick=()=>{let l=selected();if(l)fn(l)};bank.append(b)
   }
  }
  hintArt(tab==='draw'?'Mit Finger, Stift, Maus oder Tastatur zeichnen.':tab==='sel'?'Antippen · Alle wählt die Ebene · Umschalt für mehrere.':'Oben liegt vorn · Zahl = Striche');
  view();refresh()
 }
 for(let key of ['draw','sel','stack'])$(key+'7').onclick=()=>chooseTab(key);
 $('nibsize').oninput=e=>{if(!active){$('mm').textContent=e.target.value;if(tab==='draw')a.width=+e.target.value}};
 $('nibsize').onchange=e=>{let l=selected();if(l&&ids8().some(i=>a.lines[i].w!==+e.target.value))modify(()=>{for(let i of ids8())a.lines[i]={...a.lines[i],w:+e.target.value}})};
 const feelKey=$('feel14');
 function feelText14(){const pen=feel14.last==='pen';feelKey.textContent=pen?'Druck: '+penWords14[feel14.pen]:'Linie: '+handWords14[feel14.hand];feelKey.setAttribute('aria-label',pen?'Stiftdruck '+penWords14[feel14.pen]+', ändern':'Linie '+handWords14[feel14.hand]+', ändern')}
 function feelWith14(type){const last=type==='pen'?'pen':'hand';if(type!=='keys'&&last!==feel14.last){feel14.last=last;feelText14()}}
 feelKey.onclick=()=>{
  if(active)return;
  if(feel14.last==='pen'){feel14.pen=(feel14.pen+1)%3;hintArt(['Weich: schon leichter Druck macht den Strich breit.','Normal: Druck und Breite wachsen gleich.','Fest: erst kräftiger Druck macht den Strich breit.'][feel14.pen])}
  else{feel14.hand^=1;hintArt(feel14.hand?'Lebendig: langsam wird dick, schnell wird dünn.':'Gleichmässig: überall gleich dick.')}
  savePrefs();feelText14()
 };
 feelText14();
 Array.from($('tones').children).forEach((b,i)=>b.onclick=()=>{
  if(active)return;let l=selected();
  if(l){if(ids8().some(j=>a.lines[j].tool!=='rub'&&a.lines[j].color!==inks[i]))modify(()=>{for(let j of ids8())if(a.lines[j].tool!=='rub')a.lines[j]={...a.lines[j],color:inks[i]}});return}
  a.color=inks[i];if(a.tool==='rub')a.tool='pen';refresh()
 });
 Array.from($('nibs').children).forEach((b,i)=>b.onclick=()=>{if(active)return;a.tool=Object.keys(toolNames)[i];refresh()});
 c.oncontextmenu=e=>e.preventDefault();
 function flush(){
  pending=false;if(!active||artBoard!==a||!c.isConnected)return;
  if(active.kind!=='pan')renderBoard()
 }
 function pos(e,b){return [Math.round(512*clamp((e.clientX-b.left)/b.width)),Math.round(320*clamp((e.clientY-b.top)/b.height))]}
 function trace(e){
  if(!active||active.id!==e.pointerId)return;
  let b=c.getBoundingClientRect();
  if(active.kind==='pan'){
   px=active.px+(e.clientX-active.x)*zoom/b.width;py=active.py+(e.clientY-active.y)*zoom/b.height;view();return
  }
  if(active.kind==='move'){
   let [x,y]=pos(e,b),dx=x-active.x,dy=y-active.y;
   if((dx||dy)&&!active.changed){prepare7(a);active.changed=true}
   if(active.changed)put8(active.ids,transformGroup8(active.original,dx,dy))
  }else{
   let v=active.line.v,even=active.line.tool==='rub',pts=e.getCoalescedEvents?.()||[];
   for(let p of pts.length?pts:[e]){
    if(v.length>=2304||total>=12288){hintArt(total>=12288?'Blatt voll · Merken oder platzieren.':'Strich voll · neu ansetzen.');break}
    let [x,y]=pos(p,b);
    let gap=v.length?hypot(x-v.at(-3),y-v.at(-2)):0;
    // A pen touches lightly and presses then: while it rests, the point grows with the pressure.
    if(v.length&&gap<1.65/zoom){if(p.pointerType==='pen'&&p.pressure>0)v[v.length-1]=max(v.at(-1),pen15(p));continue}
    if(!feel14.told&&p.pointerType==='pen'&&flat15(p)>.5){feel14.told=true;hintArt('Flacher Stift, breiter Strich. Ausschalten: Optionen, Steuerung.')}
    v.push(x,y,press14(p,gap,v.length?v.at(-1):undefined,p.timeStamp-active.time,even));active.time=p.timeStamp;total+=3
   }
  }
  if(!pending){pending=true;requestAnimationFrame(flush)}
 }
 function end(e){
  if(!active||active.id!==e.pointerId)return;
  if(e.type==='pointerup')trace(e);
  if(active.kind==='ink'&&feel14.hand&&active.line.tool!=='rub'&&!['pen','keys'].includes(active.by))lift14(active.line.v);
  active=null;a.busy=false;refresh();storeDraft()
 }
 a.finishStroke=()=>{if(active)end({pointerId:active.id,type:'blur'})};
 // Keyboard: a cross takes the place of the pointer. Arrows move it, two at once diagonally. Space puts the pen down and lifts it again.
 const hand12={x:256,y:160,shown:false},held12=new Set(),ways12={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 function cross12(){
  if(!hand12.shown)return;
  let {x,y}=hand12,r=9/zoom,down=active?.id==='keys';x*=1.5;y*=1.5;
  for(let [color,w] of [['#18112f',5],[down?'#ff62ae':'#ffffff',2]]){
   guide.setLineDash([]);guide.lineWidth=w/zoom;guide.strokeStyle=color;guide.beginPath();
   guide.moveTo(x-r*1.7,y);guide.lineTo(x+r*1.7,y);guide.moveTo(x,y-r*1.7);guide.lineTo(x,y+r*1.7);guide.moveTo(x+r,y);guide.arc(x,y,r,0,TAU);guide.stroke()
  }
 }
 const keyPoint=(type,e)=>{let b=c.getBoundingClientRect();return {type,pointerId:'keys',pointerType:'keys',shiftKey:!!e?.shiftKey,clientX:b.left+hand12.x/512*b.width,clientY:b.top+hand12.y/320*b.height}};
 c.onfocus=()=>{hand12.shown=c.matches(':focus-visible');if(hand12.shown)hintArt('Pfeile bewegen das Kreuz, zwei zugleich schräg, Umschalt genauer · Leertaste setzt an und ab');outline()};
 c.onkeyup=e=>e.key==='Meta'?held12.clear():held12.delete(e.code);
 c.onblur=()=>{held12.clear();if(active?.id==='keys')end(keyPoint('blur'));hand12.shown=false;outline()};
 c.onkeydown=e=>{
  let arrow=ways12[e.code],d=[0,0];
  if(e.ctrlKey||e.metaKey||e.altKey||!arrow&&e.code!=='Space')return;
  e.preventDefault();e.stopPropagation();hand12.shown=true;
  if(arrow){
   if(active&&active.id!=='keys')return;
   held12.add(e.code);for(let k of held12){d[0]+=ways12[k][0];d[1]+=ways12[k][1]}
   let n=(e.shiftKey?2:8)/zoom;hand12.x=clamp(hand12.x+d[0]*n,0,512);hand12.y=clamp(hand12.y+d[1]*n,0,320);
   // Enlarged sheet: the section follows the cross.
   let X=hand12.x/512*zoom,Y=hand12.y/320*zoom;px=clamp(clamp(px,.08-X,.92-X),1-zoom,0);py=clamp(clamp(py,.08-Y,.92-Y),1-zoom,0);view();
   if(active)trace(keyPoint('move'));outline()
  }else if(!e.repeat){
   if(active?.id==='keys')end(keyPoint('pointerup'));else if(!hand)press(keyPoint('down',e));
   outline()
  }
 };
 function press(e){
  // Mouse, finger and pen take over from the keyboard, its line stays.
  if(active?.id==='keys'&&e.pointerId!=='keys')end(keyPoint('blur'));
  if(active||artBoard!==a||mode!=='sketch')return;
  let id=e.pointerId;
  if(hand){active={kind:'pan',x:e.clientX,y:e.clientY,px,py,id};a.busy=true;return}
  if(tab==='stack'){hintArt('Zum Zeichnen oder Auswählen oben wechseln.');return}
  if(blocked())return;
  if(tab==='sel'){
   let b=c.getBoundingClientRect(),[x,y]=pos(e,b);
   let i=hit7(a,x,y,10*512/b.width),ids=ids8();
   if(i>=0&&e.shiftKey){
    selection=ids.includes(i)?ids.filter(k=>k!==i):[...ids,i];selection.sort((a,b)=>a-b);
    a.picked=selection.at(-1)??-1;refresh();hintArt(selection.length+' gewählt.');return
   }
   selection=i<0?[]:ids.includes(i)?ids:[i];a.picked=i;refresh();
   if(a.picked<0){hintArt('Kein Strich auf Ebene '+(a.current+1)+' getroffen.');return}
   active={id,kind:'move',x,y,ids:ids8(),original:ids8().map(i=>a.lines[i])};a.busy=true;hintArt(ids8().length+' gewählt · Ziehen zum Verschieben.');return
  }
  if(a.lines.length>=72||total>=12288){hintArt('Blatt voll · Merken oder platzieren.');return}
  cacheInk();prepare7(a);let line={tool:a.tool,color:a.color,w:a.width,v:[],layer:a.current};
  a.lines.push(line);active={id,kind:'ink',line,time:e.timeStamp,by:e.pointerType};a.busy=true;feelWith14(e.pointerType);trace(e)
 }
 pointer(c,press,trace,end);
 view();refresh()
}
function closeSketch(){artBoard?.finishStroke?.();storeDraft();dropArt(ghost);ghost=null;artBoard=null;change('game')}
function nearDrawing(){
 const foot=V(P.x,P.y+.93,-P.s);
 let best=null,d=3.43;
 for(let t of tattoos){
  if(t.city!==free)continue;
  let pos=toVec(t.a.p),normal=toVec(t.a.n),distance=foot.distanceTo(pos);
  if(distance>d||foot.clone().sub(pos).dot(normal)<.05)continue;
  let q=pos.clone().sub(foot).normalize(),hit=hitPoint(new T.Raycaster(foot,q));
  if(hit&&toVec(hit.p).distanceTo(pos)<.12){best=t;d=distance}
 }
 return best
}
function reopenDrawing(t){
 if(!t||!tattoos.includes(t)||t.city!==free||!artBoard)return;
 let a=artBoard,{p,n,r,floor,w,lines}=t.a;
 let layers=[...new Set(lines.map(l=>l.layer??0))];
 let project={...defaults7(),name:'Tag',format:'DV-Skizze',version:2,current:layers.at(-1),order:[...layers,...levels7.filter(i=>!layers.includes(i))],lines:lines.map(l=>({...l,layer:l.layer??0}))};
 if(!parseProject(project))return;
 prepare7(a);load7(a,project);a.existing=t;a.spot={p,n,r,floor};a.w=w;
 showSketch();storeDraft();hintArt('Vorhandener Tag · Schliessen lässt das Original stehen.')
}
function showPreview(){
 let a=artBoard;storeDraft();change('place');
 $('target').hidden=false;
 $('target').innerHTML='<div class="pickBar"><button id="backArt">‹ Bearbeiten</button><button id="under">Boden</button><button id="autoArt">Auto</button><button id="sizeArt"></button><button class="major" id="signNow">Setzen</button></div><span id="pickNote"></span>';
 function update(s,notice){
  dropArt(ghost);ghost=null;a.spot=s;
  if(s)ghost=textMesh({...s,w:a.w,lines:visibleLines(a)});
  $('sizeArt').textContent=String(a.w).replace('.',',')+' m';
  let fraction=inkCoverage(ghost);
  $('signNow').disabled=!ghost||fraction<.015;
  if(ghost&&fraction<.965)notice=fraction<.015?'Motiv verfehlt die Fläche · Andere Stelle wählen':'Am Rand abgeschnitten · ca. '+Math.round(100*fraction)+' % auf der Fläche';
  $('pickNote').textContent=notice||(ghost?'Fläche im Bild antippen · Grösse wählen':'Nähere Wand oder Boden antippen');
  draw(0)
 }
 if(a.existing){
  a.existing.o.visible=false;
  $('under').hidden=$('autoArt').hidden=true;$('signNow').textContent='Ersetzen';
 }
 $('backArt').onclick=()=>{if(a.existing)a.existing.o.visible=true;dropArt(ghost);ghost=null;showSketch()};
 $('under').onclick=()=>update(findPlace(true));
 $('autoArt').onclick=()=>update(findPlace());
 $('sizeArt').onclick=()=>{let sizes=[1,1.65,2.5,3.6];a.w=sizes[(sizes.indexOf(a.w)+1)%4];update(a.spot,a.existing?'Gleicher Ort · Ersetzen übernimmt die Änderung.':'')};
 $('signNow').onclick=()=>{if(ghost)startWriting()};
 $('target').onpointerdown=e=>{
  if(a.existing||e.target!==$('target')||e.button!==0)return;
  let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
  let s=hitPoint(ray);if(!s){$('pickNote').textContent='Zu weit weg oder keine passende Fläche.';return}
  update(s)
 };
 update(a.spot,a.existing?'Gleicher Ort · Ersetzen übernimmt die Änderung.':'')
}
function startWriting(){
 let a={...artBoard.spot,w:artBoard.w,lines:visibleLines(artBoard)};
 let o=ghost,existing=artBoard.existing;ghost=null;artBoard=null;
 writing={a,o,existing,t:0,frame:-1,dir:P.face};
 P.show=0;
 if(free&&!a.floor&&abs(a.n[1])<.2){
  let tx=a.p[0]+a.n[0]*.69-a.r[0]*.28,tz=a.p[2]+a.n[2]*.69-a.r[2]*.28;
  let len=hypot(tx-P.x,tz+P.s),last=P.y,ok=len<2.94;
  for(let i=1;i<=24&&ok;i++){
   let x=mix(P.x,tx,i/24),z=mix(-P.s,tz,i/24),s=townSurface(x,z,last+.22);
   if(!s||abs(s.y-last)>.22||blockTown(x,z,s.y,1.93))ok=false;else last=s.y
  }
  if(ok&&len>.24)writing.approach={x:P.x,z:-P.s,tx,tz,dur:len/4.65,time:0}
 }
 P.v=P.vx=P.vy=P.slide=P.hush=P.buffer=P.dash=0;P.low=false;
 P.face=Math.atan2(a.p[0]-P.x,a.p[2]+P.s);
 move(a.floor?'penLow':'pen');change('game');writeTick(0)
}
function writeTick(dt){
 let w=writing;if(!w)return;
 let path=w.approach;
 if(path){
  path.time+=dt;let q=clamp(path.time/path.dur);
  P.x=mix(path.x,path.tx,q);P.s=-mix(path.z,path.tz,q);
  P.y=townSurface(P.x,-P.s,P.y+.25)?.y??P.y;
  P.face=Math.atan2(path.tx-path.x,path.tz-path.z);move('walk');w.t=path.time*1.38;
  w.o.visible=false;
  if(q<1)return;
  w.approach=null;w.t=0;w.o.visible=true;move('pen');P.face=Math.atan2(w.a.p[0]-P.x,w.a.p[2]+P.s)
 }
 w.t=clamp(w.t+dt/1.18);
 let j=Math.floor(w.t*24);
 if(j!==w.frame){
  let m=w.o.material.map;
  paintLines(m.image.getContext('2d',{willReadFrequently:true}),w.a.lines,j/24);m.needsUpdate=true;w.frame=j
 }
 if(w.t===1)endWriting(true)
}
function endWriting(done){
 let w=writing;if(!w)return;
 writing=null;P.face=w.dir;move('idle');P.t=0;
 if(done){
  if(free&&!calm)P.reveal7={a:w.a,time:1.38,yaw,pitch,x:P.x,s:P.s};
  let own=tattoos.filter(t=>t.city===free);
  if(w.existing){
   let idx=tattoos.indexOf(w.existing);
   if(idx<0){dropArt(w.o);clear();return}
   tattoos[idx]={a:w.a,o:w.o,city:free};dropArt(w.existing.o);
   say(persistLayer()?'Tag aktualisiert':'Änderung nur in dieser Sitzung',1.55);clear();return
  }
  if(own.length>=24){let i=tattoos.indexOf(own[0]);dropArt(tattoos.splice(i,1)[0].o)}
  tattoos.push({a:w.a,o:w.o,city:free});let stored=persistLayer();
  say(stored?'Tag gesetzt  ·  '+min(24,own.length+1)+' / 24':'Tag nur in dieser Sitzung',1.55)
 }else{if(w.existing)w.existing.o.visible=true;dropArt(w.o);say('Entwurf bleibt im Skizzenbuch.')}
 clear()
}
function showFinal7(dt){
 let q=P.reveal7;if(!q)return;
 q.time-=dt;
 if(q.time<=0||calm||mode!=='game'||writing||P.mode||!P.ground||P.low||abs(P.x-q.x)+abs(P.s-q.s)>.004||
    abs(yaw-q.yaw)+abs(pitch-q.pitch)>.005||viewOwner!==null||drag){P.reveal7=null;return}
 focusArt(q.a)
}
function focusArt(finished=null){
 let a=finished||writing?.a||artBoard?.spot;if(!a)return;
 let p=toVec(a.p),n=toVec(a.n),r=toVec(a.r),v=n.clone().cross(r).normalize();
 let dist=max(2.35,(a.w||artBoard?.w||1.65)*.86/min(1.32,camera.aspect));
 let dir=n.clone().addScaledVector(v,.18).addScaledVector(r,writing?1.18:finished?.25:.58).normalize();
 if(writing)dist=max(dist,p.distanceTo(V(P.x,P.y+1,-P.s))+2.9,4.25);
 let f=p.clone().lerp(V(P.x,P.y+.84,-P.s),.19);
 if(a.floor){dir.copy(n).multiplyScalar(1.34).addScaledVector(v,-.65).addScaledVector(r,.57).normalize();dist+=.67}
 if(finished){f.copy(p);dist=max(dist,a.w*.96/min(1.16,camera.aspect))}
 let d=dist;if(free)for(let j=.14;j<dist;j+=.12){
  let q=f.clone().addScaledVector(dir,j);
  if(blockTown(q.x,q.z,q.y-.06,.12,.07,true)){d=max(.45,j-.1);break}
 }
 if(free)town.hide=null;
 camera.position.copy(f).addScaledVector(dir,d);
 camera.up.copy(a.floor?v:V(0,1,0));camera.lookAt(f);camera.up.set(0,1,0);camera.fov=57;
 if(finished||mode==='place'||d<.92)actor.root.visible=false
}


// Portable drawing format, no markup, URLs or scene coordinates.
function projectShelf(){
 const a=artBoard;if(!a||a.busy)return;
 a.inShelf=true;a.finishStroke=null;storeDraft();
 dialog('sketch','Projekte',
 '<div id="shelf"><div id="projectInfo" role="status">Sechs lokale Plätze · Datei für den Gerätewechsel</div>'+
 '<input id="titleArt" aria-label="Projektname" maxlength="32" placeholder="Name deiner Skizze">'+
 '<div id="libraryArt"></div><div class="ioArt"><button id="saveFile">Datei sichern</button><button id="loadFile">Datei öffnen</button><button id="more14">Vorlagen</button></div>'+
 '<input id="fileArt" type="file" accept=".json,application/json" hidden></div>',[['‹ Zum Blatt',showSketch]]);
 const nearby=a.existing||nearDrawing();
 if(nearby){
  let btn=document.createElement('button');btn.id='retouch8';btn.textContent=a.existing?'Als Kopie':'Tag bearbeiten';
  btn.onclick=()=>{
   if(a.existing){a.existing=null;showSketch();hintArt('Kopie · Original bleibt stehen.')}
   else reopenDrawing(nearby)
  };
  $('heading').append(btn)
 }
 const title=$('titleArt'),folder=$('libraryArt'),msg=$('projectInfo');
 title.value=a.name||'Skizze';
 function note(x){msg.textContent=x}
 function pack(){
  let project=parseProject({...file7(a),name:title.value.trim()||'Skizze'});
  if(!project)note('Erst etwas zeichnen oder einen anderen Namen wählen.');
  return project
 }
 function use(project){
  if(!project||!folder.isConnected||artBoard!==a)return;
  prepare7(a);
  load7(a,project);a.existing=null;showSketch();storeDraft();
  hintArt(project.name+' · '+(styleSaved?'Zurück stellt das vorige Blatt her.':'Nur Sitzung · Datei sichern.'))
 }
 function list(){
  folder.replaceChildren();
  for(let i=0;i<6;i++){
   let key='slot'+i,q=parseProject(readArt(key)),pair=document.createElement('div');
   let load=document.createElement('button'),keep=document.createElement('button');
   load.textContent=(i+1)+'  ·  '+(q?q.name:'Leer');load.disabled=!q;load.onclick=()=>use(q);
   keep.textContent=q?'Ersetzen':'Sichern';keep.disabled=!a.lines.length;let until=0;
   keep.onclick=()=>{
    let p=pack();if(!p)return;
    if(q&&performance.now()>until){
     until=performance.now()+3600;keep.textContent='Sicher?';
     note('„'+q.name+'“ ersetzen? Nochmals tippen.');
     setTimeout(()=>{if(performance.now()>=until)keep.textContent='Ersetzen'},3650);return
    }
    a.name=p.name;let saved=storeArt(key,p);list();note(saved?'Gesichert auf Platz '+(i+1):'Nur Sitzung · Zusätzlich als Datei sichern.')
   };
   pair.append(load,keep);folder.append(pair)
  }
 }
 list();
 $('saveFile').disabled=!a.lines.length;
 $('saveFile').onclick=()=>{
  let q=pack();if(!q)return;
  a.name=q.name;storeDraft();
  download9(new Blob([JSON.stringify(q)],{type:'application/json'}),'DejaVu_'+q.name.replace(/[^a-z0-9äöü_-]/gi,'_')+'.json');
  note('Projektdatei · Striche bleiben bearbeitbar.')
 };
 $('more14').onclick=()=>{
  if(!folder.isConnected)return;
  note('Antippen legt sie auf dein Blatt. Jeder Strich bleibt bearbeitbar.');$('heading').textContent='Vorlagen';$('retouch8')?.remove();
  title.hidden=true;$('shelf').querySelector('.ioArt').hidden=true;folder.id='stencils14';
  folder.replaceChildren(...stencils14.map(({name,make})=>{
   const b=document.createElement('button'),k=document.createElement('canvas'),s=document.createElement('span');k.width=256;k.height=160;s.textContent=name;b.append(k,s);b.onclick=()=>use(make());
   // One picture at a time, so the list is there at once.
   setTimeout(()=>{if(!k.isConnected)return;const g=k.getContext('2d',{willReadFrequently:true});g.scale(.5,.5);paintLines(g,make().lines)});return b
  }));
  folder.firstChild.focus({preventScroll:true})
 };
 const pick=$('fileArt');let selection=0;
 $('loadFile').onclick=()=>{selection++;pick.click()};
 pick.oncancel=()=>{selection++;note('Auswahl abgebrochen. Dein Blatt bleibt erhalten.')};
 pick.onchange=async()=>{
  const token=++selection;let file=pick.files?.[0];if(!file)return;pick.value='';
  try{
   if(file.size>100000)throw Error();
   let q=parseProject(JSON.parse(await file.text()));if(!q)throw Error();
   if(token===selection&&pick.isConnected)use(q)
  }catch{if(token===selection&&pick.isConnected)note('Ungültige Projektdatei · Blatt bleibt erhalten.')}
 }
}
