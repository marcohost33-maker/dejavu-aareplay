const palette=['#ff258a','#ffe837','#17f3ff','#a6ff44','#fff9dd','#a765ff'];
// 0..5 = number of contributions. 6 = the finished print. Only free roam can advance it.
let print19={n:0,on:false};
function readPrint19(data){
 if(!('print19' in data))return {n:0,on:false};
 const v=data.print19;
 if(!Number.isInteger(v?.n)||v.n<0||v.n>6||typeof v.on!=='boolean'||v.n===6&&v.on)throw Error('Sechs Farben');
 return {n:v.n,on:v.on}
}
const book='dv.aareplay.r4.book';
// Unreadable saves are never overwritten: keep the raw text under a second key first.
// If that copy fails, or another tab has written, this session stops writing the key.
const rescueMark='.sicherung',locked=new Set(),kept=new Set();
let outdated=false,rescueNote='';
function rescue(key,raw){
 if(kept.has(key)||locked.has(key)||typeof raw!=='string')return;
 try{
  // Never evict a previous rescue. Bound the number of copies per key.
  const dest=[key+rescueMark,key+'.2'+rescueMark];
  if(!dest.some(k=>localStorage.getItem(k)===raw)){
   const k=dest.find(k=>localStorage.getItem(k)===null);
   if(!k)throw Error('Sicherungsplätze belegt');
   localStorage.setItem(k,raw);
   if(localStorage.getItem(k)!==raw)throw Error('Sicherung fehlgeschlagen')
  }
  kept.add(key)
 }catch{locked.add(key)}
 rescueNote=locked.has(key)?'Alter Stand unlesbar · Er bleibt unverändert, gespeichert wird nicht':'Alter Stand teils unlesbar · Rohtext gesichert unter Pause › Spielstand'
}
// Loading a file changes several keys. The journal holds [key, old, new] for each until all are written. If the browser
// stops in between, the next start puts the old state back, last change first. A value that is neither old nor new came
// from elsewhere: then nothing is touched, and the player decides under Spielstand. R12.1 wrote [key, old] only. There a
// newer best time looks like a half written file, so a pair that differs counts as unclear too.
const journal12='dv.aareplay.wechsel';
const targets12=new Set([book,'dv.aareplay.tour9','dv.aareplay.r3.time','dv.aareplay.r8.trial.0','dv.aareplay.r8.trial.1','dv.aareplay.r8.trial.2','dv.aareplay.r23.splits','dv.aareplay.r13.flow','dv.aareplay.r14.night',
 ...['Aare','Dach','draft','template','slot0','slot1','slot2','slot3','slot4','slot5'].map(k=>'dv.aareplay.r5.art.'+k)]);
function undo12(){
 const raw=rawSave(journal12);if(raw===null)return false;
 if(raw==='[]'){try{localStorage.removeItem(journal12)}catch{}return false}
 let old=[];
 try{
  const s=localStorage,l=JSON.parse(raw),size=l?.[0]?.length;
  if(!Array.isArray(l)||!l.length||l.length>targets12.size||![2,3].includes(size)||
     !l.every(a=>Array.isArray(a)&&a.length===size&&targets12.has(a[0])&&a.slice(1).every(v=>v===null||typeof v==='string'))||
     new Set(l.map(a=>a[0])).size!==l.length)throw Error('Format');
  old=l;
  const check=([k,v,w])=>{
   const now=s.getItem(k);
   if(s.getItem(journal12)!==raw||now!==v&&(size===2||now!==w))throw Error('Stand geändert');
   return now!==v
  };
  old.forEach(check);
  for(const a of old.slice().reverse())if(check(a)){
   const [k,v]=a;v===null?s.removeItem(k):s.setItem(k,v)
  }
  if(old.some(check))throw Error('Speicher');
  s.removeItem(journal12);
  rescueNote='Das Laden der Datei brach ab · Dein alter Stand ist zurück';
  return true
 }catch{
  for(let [k] of old)locked.add(k);
  rescueNote='Laden einer Datei blieb unklar · Gespeichert wird erst, wenn du es unter Pause › Spielstand klärst';
  return false
 }
}
undo12();
function rawSave(key){try{return localStorage.getItem(key)}catch{return null}}
function mayWrite(key){try{return !outdated&&!locked.has(key)&&localStorage.getItem(journal12)===null}catch{return false}}
function tellRescue(){if(!rescueNote)return false;say(rescueNote,5);rescueNote='';return true}
function saveInk(){
 if(!mayWrite(book)){townSaved=false;return}
 try{localStorage.setItem(book,JSON.stringify({marks,print19,visits:[...visits],bag:pack27(bag),drafts,cool:supply.map(a=>a.cool)}));townSaved=true}catch{townSaved=false}
}
function loadInk(){
 const raw=rawSave(book);
 if(raw===null)return;
 try{
  if(raw.length>5000000)throw Error('Datenmenge');
  let data=JSON.parse(raw);
  // A damaged optional entry must not hide the graffiti, health or inventory. Keep the full original.
  if(data&&typeof data==='object'&&'print19' in data){
   try{readPrint19(data)}catch{rescue(book,raw);delete data.print19}
  }
  const v=decode9(data);
  const badVisits='visits' in data&&(!Array.isArray(data.visits)||data.visits.length!==v.visits.length);
  const badCool='cool' in data&&(!Array.isArray(data.cool)||data.cool.length!==v.cool.length||data.cool.some((x,i)=>x!==v.cool[i]));
  if(badVisits||badCool||v.marks.length<data.marks.length||data.bag&&!v.bag||Object.keys(v.drafts).length<Object.keys(data.drafts||{}).length)rescue(book,raw);
  print19=v.print19;if(v.bag)bag=v.bag;
  marks=v.marks;drafts=v.drafts;visits=new Set(v.visits);
  supply.forEach((a,i)=>a.cool=v.cool[i]);
  for(let a of marks)town.addMark(a,1,true);
 drawQueue(250);
  for(let [i,d] of Object.entries(drafts)){let a=fit(sitePos(+i),d.pic);a.dir=d.dir;town.addMark(a,d.progress)}
 }catch{townSaved=false;rescue(book,raw)}
}
function decode9(data){
  let marks=[],bag=null,visits=new Set(),drafts={},cool=Array(supply.length).fill(0);
  if(!Array.isArray(data?.marks))throw Error('Format');
  const valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
  if(valid(data.bag?.paint,0,12)&&Number.isInteger(data.bag.paint)&&valid(data.bag.hp,1,100)&&valid(data.bag.boost,0,10))bag={paint:data.bag.paint,hp:read27(data.bag),boost:data.bag.boost};
  supply.forEach((a,i)=>{if(valid(data.cool?.[i],0,22))cool[i]=data.cool[i]});
  for(let i=0;i<sites.length;i++){
   let d=data.drafts?.[i];if(d&&[0,1].includes(d.pic)&&[1,-1].includes(d.dir)&&valid(d.progress,.001,.99999))drafts[i]={pic:d.pic,dir:d.dir,progress:d.progress}
  }
  for(let a of data.marks.slice(-104)){
   if(!a||typeof a.key!=='string'||a.key.length>72||typeof a.floor!=='boolean'||marks.some(k=>k.key===a.key))continue;
   if(![a.x,a.z].every(v=>valid(v,-400,400))||!valid(a.y,-8,65)||!Number.isFinite(a.angle)||!valid(a.w,.1,10)||!valid(a.h,.1,3))continue;
   if(![...palette,pieces[0].color,pieces[1].color].includes(a.color)||!Array.isArray(a.lines)||a.lines.length>64||!a.lines.every(l=>l&&palette.includes(l.c)&&Array.isArray(l.v)&&l.v.length>=2&&l.v.length%2===0&&l.v.length<=1024&&l.v.every((q,i)=>Number.isInteger(q)&&q>=0&&q<=(i%2?320:512))))continue;
   if(a.site!=null&&(!Number.isInteger(a.site)||!sites[a.site]||sitePos(a.site).key!==a.key))continue;
   if(a.site==null){
    if(marks.filter(m=>m.site==null).length>=48)continue;
    if(a.floor){if(a.key!=='g'+Math.round(a.x)+'_'+Math.round(a.z))continue}
    else{
     let q=/^w(\d+)_(.+)_(-?\d+)$/.exec(a.key);
     if(!q||!town.map.homes[+q[1]]||q[2]!==String(a.angle)||![0,PI/2,-PI/2,PI].includes(a.angle))continue
    }
   }
   if(a.pic!=null){
    if(![0,1].includes(a.pic)||a.lines.length||a.floor||abs(a.w/a.h-pieces[a.pic].ratio)>.00001)continue
   }else if(!['Blitz','Freihand'].includes(a.shape)||a.site!=null)continue;
   if(a.floor&&(!valid(a.gx,-.23,.23)||!valid(a.gz,-.3,.3)))continue;
   if(a.site!=null){
    if(![1,-1].includes(a.dir))continue;
    a={...fit(sitePos(a.site),a.pic),dir:a.dir}
   }else{
    const {key,x,y,z,angle,w,h,floor,gx,gz,shape,color,lines,pic}=a;
    a={key,x,y,z,angle,w,h,floor,...(floor?{gx,gz}:{}),
     ...(pic!=null?{pic,shape:pieces[pic].name,color:pieces[pic].color,lines:[]}:{shape,color,lines:lines.map(({c,v})=>({c,v:v.slice()}))})}
   }
   marks.push(a)
  }
  if(Array.isArray(data.visits))for(let k of data.visits)if(found16.includes(k))visits.add(k)
  return {marks,bag,drafts,cool,visits:[...visits],print19:readPrint19(data)}
}
function fit(a,i){
 let b=pieces[i];a.pic=i;a.shape=b.name;a.color=b.color;a.lines=[];a.floor=false;
 a.w=a.site!=null?min(9.14,2.54*b.ratio):1.47;a.h=a.w/b.ratio;return a
}
function coverage(){return mix(P.startFill,1,clamp((P.age-P.lead)/P.span))}
function sprayPhase(){return coverage()*(P.mark.site!=null?5:1)}
function recordDraft(){
 let a=P.mark,u=coverage();
 if(a.site==null||u<.001||u<=P.startFill)return;
 drafts[a.site]={progress:min(.9999,u),pic:a.pic,dir:a.dir};saveInk()
}
function brushStep(p){
 let a=p.mark;if(a.site==null)return;
 let u=coverage(),lead=p.age<p.lead,t=lead?clamp(p.age/p.lead):1;
 let x=mix(p.fx,a.x+a.n*1.11,t),s=mix(p.fs,-a.z+a.n*((u-.5)*(a.w-.79)-.32*sin(PI*u))*a.dir,t);
 let ground=townSurface(x,-s,p.y+.42);
 if(!ground||blockTown(x,-s,ground.y,1.9)){cancelPaint();say('Zu wenig Platz am Tor.');return}
 p.phase+=hypot(x-p.x,s-p.s)/4.04;
 p.face=lead?Math.atan2(x-p.x,p.s-s):a.angle+PI-.61*a.dir;
 p.x=x;p.s=s;p.y=ground.y;move(lead?'run':'spray')
}
function beginInk(a){
 let b=pieces[a.pic],cost=b?.cost||1;
 if(mode!=='paint'||P.mode||bag.paint<cost)return;
 let d=drafts[a.site],same=d&&d.pic===a.pic;
 change('game');P.mark=a;P.stamp=null;P.face=a.angle+PI;
 P.startFill=same?d.progress:0;P.span=a.site!=null?b.seconds*(1-P.startFill):1.14;P.lead=0;
 if(a.site!=null){
  a.dir=same?d.dir:(-P.s-a.z)*a.n>=0?1:-1;
  P.lead=hypot(P.x-a.x-a.n*1.11,P.s+a.z-a.n*((P.startFill-.5)*(a.w-.79)-.32*sin(PI*P.startFill))*a.dir)/6.6
 }
 action('ink',P.lead+P.span,P.x,P.y,P.s);move(P.lead?'run':a.floor?'tag':'spray');P.show=0
}

function paintTag(g,a){for(let _ of tagSteps(g,a));}
function* tagSteps(g,a){
 g.clearRect(0,0,512,320);g.lineCap='round';g.lineJoin='round';
 function path(v,c,width){
  g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
  if(v.length===2)g.lineTo(v[0]+.2,v[1]);
  for(let [color,r] of [['#200d37',width+11],[c,width]]){
   g.strokeStyle=color;g.lineWidth=r;g.stroke()
  }
 }
 if(a.shape!=='Freihand'){
  g.fillStyle=a.color;
  for(let i=0;i<130;i++){let s=sin(i*135)*cos(i*.77),t=sin(i*333);g.beginPath();g.arc(256+228*s,167+t*112,1.6+3*cos(i*.9)**6,0,TAU);g.fill()}
  {
   path([295,28,121,175,229,162,172,289,406,105,266,126,295,28],a.color,26);path([104,65,155,103],palette[4],15);path([366,217,426,254],palette[4],15)
  }
 }
 for(let l of a.lines){path(l.v,l.c,13);yield g}
}
function markSite(){
 let gate=nearSite(P.x,-P.s,P.y);if(gate)return gate;
 let p=P,w=wallAt(p.x,-p.s,p.y,2.35);
 if(w&&p.y<w.h.Y+1.3&&abs(w.u)<w.l-.5){
  let a=w.u,rate=w.nx?(w.h.d-1.5)/max(2,Math.floor(w.h.d/3.9)):min(3.85,w.h.w/3.12);
  let n=w.nx?max(2,Math.floor(w.h.d/3.9)):3;
  let slots=Array.from({length:n-1},(_,j)=>(j-(n-2)*.5)*rate);
  if(w.nz===1&&(w.h.hero||w.h.yard))slots=[-2.61,2.61];
  let target=slots.sort((l,r)=>abs(a-l)-abs(a-r))[0];
  if(abs(a-target)<1.68)w.u=target;
  let [X,Z]=placeWall(w,w.u,abs(a-target)<1.68?.03:.179);
  return {x:X,z:Z,y:w.h.Y+1.32,angle:w.ang,w:1.38,h:.87,key:'w'+w.h.id+'_'+w.ang+'_'+Math.round(w.u/1.5),floor:false}
 }
 let x=p.x+sin(yaw)*.96,z=-p.s-cos(yaw)*.96,s=townSurface(x,z,p.y+.28);
 if(!s||abs(s.y-p.y)>.24||s.house||blockTown(x,z,s.y,.45))return null;
 let gx=townSurface(x+.7,z,s.y+.3),gz=townSurface(x,z+.5,s.y+.3);
 if(!gx||!gz||abs(gx.y-s.y)>.13||abs(gz.y-s.y)>.13)return null;
 return {x,z,gx:(gx.y-s.y)/.7,gz:(gz.y-s.y)/.5,y:s.y+.088,angle:-yaw,w:1.65,h:1.04,key:'g'+Math.round(x)+'_'+Math.round(z),floor:true}
}
function removeTag(key){
 let m=town.apply.get(key);if(!m)return;
 town.root.remove(m);m.geometry.dispose();if(!m.userData.shared)m.material.map.dispose();m.material.dispose();town.apply.delete(key)
}
function cancelPaint(){
 let a=P.mark;recordDraft();removeTag(a.key);
 let d=drafts[a.site],old=marks.find(o=>o.key===a.key);
 if(d){let temp=fit(sitePos(a.site),d.pic);temp.dir=d.dir;town.addMark(temp,d.progress)}
 else if(old)town.addMark(old);
 P.ground=true;P.mode='';P.buffer=0;P.stamp=null;move('idle');say(d?'Pause  ·  '+Math.floor(d.progress*100)+' %  ·  Kein Farbverbrauch':'Farbe zurück in die Dose.')
}
function commitPaint(){
 if(P.mode!=='ink')return;
 let a=P.mark;bag.paint-=pieces[a.pic]?.cost||1;delete drafts[a.site];
 marks=marks.filter(o=>o.key!==a.key);marks.push(a);
 if(marks.filter(o=>o.site==null).length>48)removeTag(marks.splice(marks.findIndex(o=>o.site==null),1)[0].key);
 town.addMark(a);P.stamp=null;P.mode='';P.after=a.site!=null?2.55:1.12;P.ground=true;P.coy=.1;visit('Farbe');saveInk();events('spray');
 say(!townSaved?'Bild nur in dieser Sitzung':a.site!=null?(scoreWalls()===4?'Vier Tore in Farbe!':'Tor fertig  ·  Weiter über die Karte'):["Frisch gestrichen. Von mir!","Das bleibt unter uns. Und hier.","Kunststück!","Mehr Farbe, bitte."][(marks.length-1)%4],1.8);if(!night)stamp9(a.site)
}
function scoreWalls(){return marks.filter(a=>a.site!=null).length}
function openPaint(){
 let base=markSite();if(!base){openSketch('round');return}
 let large=base.site!=null,d=drafts[base.site],old=marks.find(m=>m.key===base.key);
 let names=base.floor?['Blitz','Freihand']:pieces.slice(0,2).map(p=>p.name).concat(large?['Freihand']:['Blitz','Freihand']);
 let a,custom={...base,shape:'Blitz',color:palette[0],lines:[]},selected=d?.pic??(large?(!night&&tour.active&&!done9(base.site)?base.site%2:old?.pic??base.site%2):0);
 dialog('paint',large?base.name+'  /  Tor 0'+(base.site+1):base.floor?'Bodenbild':'Fassade',
 '<div class="paths" id="motifs">'+names.map(n=>'<button>'+n+'</button>').join('')+'</div><canvas id="paper" width="512" height="320" aria-label="Graffiti-Vorschau"></canvas><div id="swatches">'+palette.map((c,i)=>'<button aria-label="'+['Pink','Gelb','Türkis','Grün','Weiss','Violett'][i]+'"></button>').join('')+'<button id="erase" aria-label="Letzten Strich entfernen">↶</button></div><p id="paintInfo" role="status"></p>',[['Jetzt sprayen',()=>{
  if(a.shape==='Freihand'&&!a.lines.length){$('paintInfo').textContent='Zeichne zuerst einen Strich.';return}
  beginInk(a)
 }],['Zurück',()=>change('game')]]);
 palette.forEach((c,i)=>$('swatches').children[i].style.background=c);
 let c=$('paper'),g=c.getContext('2d'),line=null,go=$('sheet').querySelector('.major');
 function preview(){
  let pic=pieces[a.pic],cost=pic?.cost||1,same=d&&d.pic===a.pic,full=large&&old?.pic===a.pic&&!d&&!(!night&&tour.active&&!done9(base.site));
  $('swatches').hidden=!!pic;c.style.aspectRatio=pic?String(pic.ratio):'1.6';
  c.height=pic?Math.round(512/pic.ratio):320;
  if(pic){
   let im=original(a.pic).image;
   if(im?.naturalWidth)g.drawImage(im,0,0,c.width,c.height)
  }else paintTag(g,a);
  for(let b of $('motifs').children)b.setAttribute('aria-pressed',b.textContent===a.shape);
  Array.from($('swatches').children).forEach((b,j)=>b.setAttribute('aria-pressed',a.color===palette[j]));
  let empty=bag.paint<cost;
  go.disabled=full||empty;go.textContent=full?'Bereits fertig':empty?'Farbe fehlt':(same?'Weiter bei '+Math.floor(d.progress*100)+' %':d||old?'Übermalen':'Jetzt sprayen')+'  ·  −'+cost;
  $('paintInfo').textContent='Farbe '+bag.paint+'/12   ·   '+(empty?'Pinke Spraydose am Tor einsammeln.':pic?(same?'Angefangenes Original fortsetzen.':large?'Originalgraffiti  ·  C oder Tief für Pause.':'Kleinformat  ·  Grossbilder über die Stadtkarte.'):'Mit Finger oder Maus zeichnen.')
 }
 function select(n){if(n==='Freihand'){openSketch('round');return}let i=pieces.findIndex(p=>p.name===n);a=i>=0?fit({...base},i):custom;if(i<0)a.shape=n;preview()}
 for(let b of $('motifs').children)b.onclick=()=>select(b.textContent);
 Array.from($('swatches').children).forEach((b,j)=>b.onclick=()=>{if(j===6)a.lines.pop();else a.color=palette[j];preview()});
 function trace(e){if(!line||a!==custom||line.id!==e.pointerId||line.v.length>=1024)return;let r=c.getBoundingClientRect();line.v.push(Math.round(512*clamp((e.clientX-r.x)/r.width)),Math.round(320*clamp((e.clientY-r.y)/r.height)));preview()}
 pointer(c,e=>{if(line||a!==custom||a.lines.length>=64)return;line={id:e.pointerId,c:a.color,v:[]};a.lines.push(line);trace(e)},trace,e=>{if(line?.id===e.pointerId)line=null});select(names[selected]);
}

function enterTown(j=0,intro=false){
 clearTrail();endRace();if(!town){town=take14();setupSupply();loadInk();readTour();setupGold13();setupWires16();setupBars17();setupCloths17();setupDeals18();setupWater16();readNights14();setupWall15();own13(town.root);upload13(town.root)}
 if(P.mode==='ink')cancelPaint();endFlow13();
 townStart=j;free=true;demo=lessons=practice=false;waitFor='';let [,x,z,a]=j>=10?station(j-10):districts[j];
 if(intro){a+=.72;z-=2.8}
 let s=townSurface(x,z,2e3);
 if(!s||s.house||blockTown(x,z,s.y,1.9)){
  outer:for(let r=1;r<=16;r++)for(let k=0;k<16;k++){
   let X=x+r*cos(k*PI/8),Z=z+r*sin(k*PI/8),g=townSurface(X,Z,200);
   if(g&&!g.house&&!blockTown(X,Z,g.y,1.9)){x=X;z=Z;s=g;break outer}
  }
 }
 P={...blank(),x,s:-z,y:s.y,wallT:0,face:PI-a,safe:[x,s.y,-z],surface:s.type};town.len=4.38;town.cut=town.hide=null;
 yaw=a;pitch=.223;rush=0;runLatch=false;change('game');
 if(j>=10){pitch=intro?.16:.116;if(target19())say('Sechs Farben  ·  Weiter zu '+target19().name,2.15);else if(intro&&learn13.mask===0)say('Willkommen in A-Town',1.5);else say('Vier Tore  ·  Zwei Originale  ·  '+(mobile?'Spray':'E')+' für Motive',2.15)}
 if(j===9)say('Auf den First, dann links übers Gässchen!',3);if(!j)say('Mal sehen, was die Stadt so draufhat.',1.9)
 return tellRescue()
}
function townPause(){if(night)briefing10();else pauseTown8()}
function townMap(){
 if(night){briefing10();return}
 if(P.mode==='ink'||writing){say('Erst die Sprühaktion beenden oder pausieren.');return}
 if(P.race){pauseTown8();return}
 dialog('map','Stadtkarte','<div id="chart13"><canvas id="plan" aria-label="Karte der Stadt" role="img"></canvas><div id="legend13" aria-hidden="true"><span class="p1">Ort</span><span class="p2">Tor</span><span class="p3">Goldene Dose '+count13()+' / 12</span><span class="p4">Drahtseil</span><span class="p5">Stange</span><span class="p6">Markise</span></div></div><div id="places13"><button id="print19">Sechs Farben　'+print19.n+' / 6　›</button><button id="tourStart9">Spraytour　'+bits(tour.mask)+' / 4　›</button><h2>Rolltore</h2><div id="gates" class="grid">'+sites.map(([id,n,name],i)=>'<button>'+((drafts[i]?Math.floor(drafts[i].progress*100)+'%':marks.some(a=>a.site===i)?'✓':'0'+(i+1)))+' · '+name+'</button>').join('')+'</div><h2>Schnellreise</h2><div class="grid" id="stations">'+districts.map(([n],i)=>'<button>'+(i+1)+'　'+n+'</button>').join('')+'</div></div>',[['Zurück',()=>change('game')],...races.map((n,i)=>[n+' ›'+(trialBest(i)?'  '+fmt(trialBest(i)*H):''),()=>i===2?brief21():startRace(i)])]);
 $('print19').onclick=sheet19;$('tourStart9').onclick=openTour;$('plan').onclick=tapMap13;
 Array.from($('gates').children).forEach((b,i)=>b.onclick=()=>enterTown(10+i));
 Array.from($('stations').children).forEach((b,i)=>b.onclick=()=>enterTown(i));
 drawMap13()
}
function townHud(){
 let w=wallAt(P.x,-P.s,P.y,2.35),z=-P.s;
 let gate=nearSite(P.x,z,P.y);let name=gate?.name||districts.reduce((a,b)=>hypot(P.x-a[1],z-a[2])<hypot(P.x-b[1],z-b[2])?a:b)[0];
 let msg=P.mode==='ink'?(P.age<P.lead?'Zur Wand':Math.floor(coverage()*100)+' %  ·  Tief '+(P.mark.site!=null?'pausiert':'bricht ab')):P.mode==='hang'?'Seitwärts hangeln  ·  Vorwärts hoch':P.mode==='climb'?'Klettern  ·  Tief löst den Griff':P.mode==='wire'?key13('Sprung','Leertaste','A')+': abspringen  ·  '+key13('Tief','C','B')+': loslassen':P.mode==='pipe'||P.mode==='bar'?ways17(P):P.mode==='sit'||P.toss18?word18():P.mode==='swim'?'Ans Ufer schwimmen  ·  '+(mobile&&!padTalk13?'Stick ganz':key13('Stick ganz','Shift','RT'))+': kraulen':P.wall?'Nochmals springen  ·  Wandkick':startWire16(P)?underWire16(P)?key13('Sprung','Leertaste','A')+': Drahtseil greifen':'Drahtseil: unter dem gelben Rahmen springen':ways17(P)?ways17(P):gate?key13('Spray','E','X')+'  ·  '+(drafts[gate.site]?'Weitersprühen':'Originalgraffiti'):writing?'Tag zeichnen':aim18?word18():w?(reach18()?key13('Klettern','V','LT')+': hinauf  ·  ':w.dist>way27(P).reach?'Näher an die Wand  ·  ':'')+key13('Spray','E','X')+': sprayen':'';
 // Walking and looking around come before everything. Then the place speaks, then the other steps, then small talk.
 const step=aim18&&aim18===target19()?'':!msg||early13()?learnLine13():'',way=routeHint27(P);if(way)msg=way;else if(step)msg=step;else if(!msg&&P.surface==='Dach')msg='Über den Dächern';else if(!msg&&P.time<8)msg=padTalk13?'Linker Stick laufen  ·  Rechter Stick Blick':mobile?(mirror?'Rechts Tempo  ·  Links Blick':'Links Tempo  ·  Rechts Blick'):'WASD laufen  ·  Ziehen zum Umsehen  ·  M Karte';
 $('hint').dataset.step=step&&!way?'1':'';const lit=step&&!way&&learn13.ok<=0?steps13[step13()][0]:'';if($('hud').dataset.learn!==lit)$('hud').dataset.learn=lit;
 const label=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
 label('area',name);label('art','Farbe '+bag.paint+'/12');label('stars','');label('timer','');if(writing)msg=writing.approach?'Zur Fläche':'Tag-Stift  ·  '+Math.round(100*writing.t)+' %';if(!way&&tour.active&&!P.mode&&!w&&!gate&&!aim18&&!P.toss18)msg='';hint13(msg);$('hint').hidden=!msg;
 $('use').classList.toggle('ready13',!!(gate||w)&&!P.mode);
 let near=supply.find(a=>!a.cool&&hypot(a.x-P.x,a.z-z)<1.36);
 // The frame rate comes last: when the line gets too long, only its end is cut.
 const news=[near&&!P.mode?{paint:'Spraydose',burger:'Burger',energy:'Energy'}[near.type]:'',bag.boost?'⚡ '+Math.ceil(bag.boost)+' s':'',townSaved&&tourSaved&&deedsSaved?'':'Nur Sitzung',showRate13&&pace13.now?Math.round(1/pace13.now)+' B/s · Licht '+level13()+' · '+Math.round(dyn*100)+' %':''].filter(Boolean).join('　');
 label('state',news);$('state').hidden=!news;vitals13();$('district').classList.toggle('busy13',P.mode==='ink');$('flash').hidden=P.show<=0;label('flash',P.notice);$('alert').hidden=true;
 $('bar').style.transform='scaleX('+(P.mode==='ink'?coverage():scoreWalls()/4)+')';
}

// Six colours. Fixed order, stable IDs, no timer. Only the count and the player's opt-in enter a save.
const colours19=[
 ['nia','Nia','Abendrot','#ff5584','Wie sieht die Aare kurz vor der Nacht aus? Frag Leo nach dem Mond.'],
 ['leo','Leo','Mondgelb','#ffe463','Der Mond ist rund wie Beats Stoppuhr. Hol bei ihm die Brücke ab.'],
 ['beat','Beat','Brückenblau','#799cff','Ein Bogen für jeden Schritt. Rosa weiss, wo noch Licht brennt.'],
 ['rosa','Rosa','Ofenorange','#ff995c','Das helle Fenster ist meine Backstube. Mira kennt jedes Dach.'],
 ['mira','Mira','Flusspink','#fa66db','Von oben seh ich die ganze Stadt zweimal. Toni fehlt noch im Bild.'],
 ['toni','Toni','Aaregrün','#69ffdc','Da, im Schilf! Das ist mein Reiher. Hol dein Plakat auf der Karte ab.']
];
function target19(){
 if(!print19.on||!free||night||P.race||tour.active||writing||P.mode==='ink')return null;
 return people18.find(q=>q.id===colours19[print19.n][0])||null
}
function take19(q){
 if(!q||target19()!==q)return;
 const [,name,,,line]=colours19[print19.n];
 print19.n++;print19.on=print19.n<6;offer18=aim18=null;events('talk');
 if(!print19.on)events('star');
 saveInk();say(name+'  ·  '+line+(townSaved?'':'  ·  Speichern fehlgeschlagen'),5)
}
function sheet19(){
 const {n,on}=print19,done=n===6,who=colours19[n],place=who&&people18.find(q=>q.id===who[0]);
 const close=()=>{townMap();$('print19').focus()};
 function toggle(){
  if(!on&&tour.active){tour.active=false;clearTrail();storeTour()}
  print19.on=!on;offer18=aim18=null;saveInk();change('game');
  say(!townSaved?'Änderung nur für diese Runde':on?'Sechs Farben pausiert':who[1]+'  ·  Folge dem Kompass und drück '+key13('Aktion','G','Kreuz'),3.6)
 }
 const next=done?'Alle sechs Farben sind da. Dein Aare-Plakat ist fertig.':
  'Hol '+who[2]+' bei '+who[1]+' mit '+key13('Aktion','G','Steuerkreuz')+'. Türkis zeigt den Fussweg. '+key13('Ein Tipp auf den Kompass','F','Rechter Stickdruck')+' richtet den Blick aus. Ohne Weg siehst du die Luftlinie.';
 const nearby=place&&districts.reduce((a,b)=>hypot(b[1]-place.x,b[2]-place.z)<hypot(a[1]-place.x,a[2]-place.z)?b:a);
 const invite=done?'':tour.active?(on?'Dein Farbweg geht nach der Spraytour weiter.':'Beim Start pausiert die Spraytour.'):on?'Nächste Schnellreise zum Ziel · '+nearby[0]:'Sechs Leute gestalten mit dir ein Plakat. Du bestimmst das Tempo.';
 const get=()=>{$('poster19').toBlob(b=>{if(b)download9(b,'Aare_Sechs_Farben.png');else say('Bild konnte nicht erstellt werden')},'image/png')};
 dialog('map','Sechs Farben　'+n+' / 6','<div id="press19"><canvas id="poster19" width="1440" height="810" role="img" aria-label="Aare im Abendlicht, '+n+' von sechs Farben"></canvas><ol>'+colours19.map(([,name,tone],i)=>'<li class="'+(i<n?'got':i===n?'next':'')+'"'+(i===n?' aria-current="step"':'')+'><b>'+(i<n?'✓ ':i+1+'　')+name+'</b><small>'+tone+'</small></li>').join('')+'</ol><p>'+next+'</p><small>'+invite+'</small></div>',
 done?[['Plakat sichern',get],['Zur Karte',close],['Freilauf',()=>change('game')]]:
 [...(on?[['Zurück ins Spiel',()=>change('game')]]:[]),[on?'Farbweg pausieren':n?'Farbweg fortsetzen':'Farbweg starten',toggle],['Zur Karte',close]]);
 for(const [i,e] of [...$('press19').querySelectorAll('li')].entries())e.style.setProperty('--tone',colours19[i][3]);
 draw19($('poster19'),n)
}
// The print is drawn only while its sheet is open. Coordinates in a 960 by 540 print grid.
function draw19(cv,n){
 const g=cv.getContext('2d'),ink='#160f34',paper='#fff0cf',tone=i=>n>i?colours19[i][3]:'#696282';
 g.setTransform(1.5,0,0,1.5,0,0);
 function box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function line(c,w,...a){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
 function poly(c,...a){g.fillStyle=c;g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fill()}
 const sky=g.createLinearGradient(0,0,0,310);sky.addColorStop(0,'#241551');sky.addColorStop(.58,n?'#ae3985':'#484568');sky.addColorStop(1,tone(0));
 box(sky,0,0,960,320);box(ink,0,300,960,240);
 if(n>=2){g.fillStyle=tone(1);g.beginPath();g.arc(693,149,101,0,TAU);g.fill();
 for(let j=0;j<19;j++)box(tone(0),555,158+j*5,280,1+j/6);
 for(let j=0;j<38;j++)box(paper,395+j*149%549,12+j*47%118,2,2)}
 for(let j=0;j<3;j++){const a=[];for(let x=0;x<=980;x+=20)a.push(x,218+22*j+sin(x*.017+j)*22+cos(x*.045)*6);poly(['#552358','#37184d','#23143f'][j],0,302,...a,980,302)}
 for(let j=0;j<19;j++){
  const x=j*54-19,y=204+j*29%65-(j===5?42:0);
  box(ink,x,y,53,315-y);poly(ink,x-4,y+3,x+24,y-(j===5?84:19),x+57,y+3);box(ink,x+37,y-18,6,20);
  if(n>=4){line(tone(3),3,x-4,y+3,x+24,y-(j===5?84:19));for(let k=0;k<9;k++)if((j+3*k)%5<2)box(tone(3),x+7+14*(k%3),y+8+15*Math.floor(k/3),6,9)}
 }
 if(n>=3){box(tone(2),0,279,960,7);box(ink,0,286,960,20);
 for(let x=0;x<960;x+=160){g.strokeStyle=tone(2);g.lineWidth=6;g.beginPath();g.ellipse(x+80,331,78,39,0,PI,TAU);g.stroke();box(tone(2),x,282,7,49)}
 for(let x=0;x<960;x+=20)box(tone(2),x,270,3,10);box(tone(2),0,269,960,2)}
 if(n>=5)for(let j=0;j<215;j++){const y=335+((j*79)%167),x=(j*173)%960;box(j%5===0?tone(4):abs(x-690)<65?tone(1):'#433168',x,y,5+(j*19)%68,1+j%3)}
 if(n>=6){
  const mint=tone(5);for(let j=0;j<55;j++){let x=958-((j*19)%153);line(mint,2,x,510,x+17*sin(j),505-j*41%107)}
  line(mint,4,802,425,798,472,814,472);line(mint,4,817,423,838,445,825,472);
  poly(mint,772,405,806,390,864,422,809,432,785,425);poly('#118793',788,407,814,399,855,424);
  line(mint,10,780,411,765,390,784,365,774,348,751,347);poly(tone(3),755,343,713,351,756,351);box(ink,759,343,4,4)
 }
 g.fillStyle=paper;g.font='bold 19px sans-serif';g.fillText('DÉJÀ VU    /    AAREPLAY',40,48);g.font='100px Display';g.fillText('SECHS FARBEN',35,143);
 box(ink,0,494,960,46);g.fillStyle=paper;g.font='bold 16px sans-serif';g.fillText('AARE    /    '+(n===6?'NIA   •   LEO   •   BEAT   •   ROSA   •   MIRA   •   TONI':'DRUCK   0'+n+'  /  06'),40,522);
 for(let i=0;i<6;i++)box(tone(i),704+i*36,510,30,11)
}
