// R8. Paint the menu illustration once at display resolution. The foreground is the live rig.
function panorama(studio){
 let cv=$('panorama'),W=max(1,innerWidth),H=max(1,innerHeight),ratio=min(2,devicePixelRatio,sqrt(5200000/(W*H))),key=[studio,W,H,ratio].join('/');
 if(cv.dataset.key===key)return;
 cv.dataset.key=key;cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio);
 let g=cv.getContext('2d'),w=W/H*900,h=900,portrait=w<=900,c=w*(studio?.5:portrait?.56:.711);
 g.scale(cv.width/w,cv.height/h);
 let s=1938,rand=()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;
 function grad(a,b,...cols){let v=g.createLinearGradient(0,a,0,b);cols.forEach((x,i)=>v.addColorStop(i/(cols.length-1),x));return v}
 function rect(color,x,y,a,b){g.fillStyle=color;g.fillRect(x,y,a,b)}
 function oval(color,x,y,r,b=r){g.fillStyle=color;g.beginPath();g.ellipse(x,y,r,b,0,0,TAU);g.fill()}
 function line(color,l,...pts){g.strokeStyle=color;g.lineWidth=l;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()}
 rect(grad(0,600,'#150c46','#621ca0','#ea328f','#ff9277','#ffe398'),0,0,w,h);
 let cy=portrait&&!studio?250:340,rad=portrait?185:281;
 let halo=g.createRadialGradient(c,cy,10,c,cy,rad*1.7);halo.addColorStop(0,'#ffc891');halo.addColorStop(.55,'#ff537384');halo.addColorStop(1,'#ff308400');rect(halo,0,0,w,h);
 for(let i=0;i<w*.27;i++){let x=w*rand(),y=rand()*350;oval('#ffe7fd',x,y,rand()*1.5);if(i%19===2){line('#ffffffcc',1,x-5,y,x+5,y);line('#fff',1,x,y-6,x,y+6)}}
 g.save();g.beginPath();g.arc(c,cy,rad,0,TAU);g.clip();
 let sun=grad(cy-rad,cy+rad,'#fffab0','#ffae61','#ff247e');
 rect(sun,c-rad,cy-rad,rad*2,rad*.94);
 for(let i=0;i<17;i++)rect(sun,c-rad,cy-rad*.06+i*rad*.07,rad*2,rad*(.066-i*.0035));
 g.restore();
 for(let j=0;j<55;j++){let x=rand()*w,y=60+rand()*364;line('#ffd6cf47',rand()*5,x,y,x+rand()*210,y-6)}
 // Stepped skyline, aerials and glowing shop windows.
 for(let l=0;l<3;l++){
  for(let x=-50;x<w;){
   let a=24+rand()*66+l*7,y=410+rand()*115+l*38-(abs(c-x)>rad*.56?rand()*235:0),ink=['#9a3c93','#472373','#1d164a'][l];
   rect(ink,x,y,a,646-y);rect(ink,x+a*.16,y-13,a*.58,14);
   rect('#ff8a966b',x,y,a,3);rect('#140a443e',x,y,a*.23,640-y);
   if(rand()<.5){let m=x+a*.38;line(ink,3,m,y-10,m,y-74);oval('#ff3287',m,y-74,3);line('#ff62ae',2,x,y+4,x,y+61)}
   for(let i=8;i<a-6;i+=10)for(let j=y+14;j<614;j+=15)if(rand()<.44)rect(['#ff78a6','#ffcf7d','#5ff8fd','#a781f5'][~~(rand()*4)],x+i,j,5,8);
   if(l===2&&rand()<.36){rect('#0e092c',x-7,y+16,21,84);rect('#3dfafa',x-4,y+19,15,78);for(let i=0;i<4;i++)rect('#452782',x-2,y+24+i*19,11,7)}
   x+=a+rand()*9;
  }
 }
 rect(grad(612,778,'#493791','#175589','#1e194f'),0,612,w,211);
 for(let i=0;i<w*1.3;i++){let x=rand()*w,y=rand()*163+614;rect(['#35ffff82','#f969c288','#f7ae7299','#0c153c66'][i%4],x,y,rand()*34,rand()*3+.5)}
 g.save();g.translate(0,535);g.transform(1,-.038,0,1,0,.038*c);
 // Elevated train.
 for(let x=-160;x<w;x+=212){
  rect('#191036',x,0,209,58);rect('#ce46bd',x+4,5,201,44);rect('#602a90',x+4,11,201,26);
  for(let j=0;j<9;j++)rect(j%4?'#ffc677':'#ff7297',x+9+j*22,14,16,19);
  rect('#ffdf86',x+3,4,204,3);rect('#47eaff',x+3,44,203,3);
  rect('#170e39',x+4,65,18,140);line('#180d36',9,x+9,138,x+85,70,x+150,70,x+219,138)
 }
 rect('#180d38',0,54,w,23);rect('#ff53a6',0,57,w,3);g.restore();
 for(let x=0;x<w;x+=156){rect('#100b2e',x,660,12,122);rect('#6287e7',x,660,3,104)}
 rect('#130e31',0,664,w,12);rect('#84f6fc',0,663,w,3);rect('#140c38',0,727,w,8);
 rect(grad(765,900,'#664bab','#251644','#150e35'),0,765,w,136);
 for(let x=c-3500;x<w+3500;x+=157)line('#1d123d',3,c+(x-c)*.58,766,x,900);
 for(let y of [766,783,827,895]){rect('#180c33',0,y,w,3);rect('#e398e966',0,y+3,w,2)}
 for(let i=0;i<375;i++)rect('#cfc9ff42',rand()*w,768+rand()*132,1+rand()*30,1+rand()*1.5);
 if(portrait&&!studio){rect('#1b123c',0,440,w,94);rect('#633583',0,438,w,51);rect('#fe7da3',0,438,w,4);rect('#51e3ff',0,490,w,4);oval('#160c36b0',c,471,129,17)}else{let y=studio?772:842;oval('#160c36b0',c,y,199,30);oval('#0a0826b8',c,y,146,18)}
 // Screen print detail and side ink.
 for(let x=0;x<w;x+=10)for(let y=0;y<190;y+=10)if(abs(x-c)>rad*.72)oval('#16093275',x+(y%20?5:0),y,3*(1-y/190));
}
let prefQuality='auto',dyn=1,fastFrames=0,patience=135,raised=false,mirror=false,padOpacity=1,remembered=true;
const prefsKey='dv.aareplay.settings.8';
function savePrefs(){
 try{localStorage.setItem(prefsKey,JSON.stringify({prefQuality,graphics,effects,lookSpeed,mobile,calm,sound,volume,predict,assist,allowDrag,mirror,padOpacity,followCam,viewPad,buzz,bigUi}));remembered=true}catch{remembered=false}
}
function getPrefs(){
 try{
  let a=JSON.parse(localStorage.getItem(prefsKey)||'{}');
  let bool=(k,d)=>typeof a[k]==='boolean'?a[k]:d;
  if(['auto','0.75','1','1.35','2'].includes(a.prefQuality))prefQuality=a.prefQuality;
  if(['auto','gpu','cpu'].includes(a.graphics))graphics=a.graphics;
  if(['auto','0','1','2'].includes(a.effects))effects=a.effects;
  followCam=bool('followCam',true);viewPad=bool('viewPad',false);buzz=bool('buzz',true);bigUi=bool('bigUi',false);
  if([.65,1,1.45].includes(a.lookSpeed))lookSpeed=a.lookSpeed;
  if([1,.8,.6].includes(a.padOpacity))padOpacity=a.padOpacity;
  if([.5,1,1.6].includes(a.volume))volume=a.volume;
  mobile=bool('mobile',mobile);calm=bool('calm',calm);sound=bool('sound',sound);mirror=bool('mirror',false);
  predict=bool('predict',predict);assist=bool('assist',assist);allowDrag=bool('allowDrag',allowDrag)
 }catch{remembered=false}
}
function fitBuffer(){
 let w=max(1,innerWidth),h=max(1,innerHeight),cpu=!!renderer.isCPU,auto=prefQuality==='auto',stage=mode==='home'||mode==='studio'||mode==='info'||mode==='help'&&!helpFromGame||mode==='training'||mode==='mission'&&!night;
 let budget=auto?(cpu?(stage?2073600:940000):3686400):({'0.75':520000,'1':cpu?1250000:2400000,'1.35':cpu?2073600:4200000,'2':cpu?3686400:8200000})[prefQuality];
 let target=auto?min(stage?max(1.4,devicePixelRatio):devicePixelRatio,2):Number(prefQuality);
 quality=min(target,sqrt(budget/(w*h)),4096/max(w,h))*(auto&&!stage?dyn:1);
 let cv=renderer.domElement,round=cpu?Math.round:Math.floor;
 if(cv.width!==round(w*quality)||cv.height!==round(h*quality)){
  renderer.setPixelRatio(quality);renderer.setSize(w,h,false);repaint=true
 }
 camera.aspect=w/h;camera.updateProjectionMatrix();
 $('panorama').hidden=!stage;
 if(stage)panorama(mode==='studio');
}
// Lower the resolution after about one second of slow frames. Longer frames weigh more, so that the slowest devices do not wait longest.
// A higher step that does not hold doubles the wait before the next attempt, otherwise the picture would flicker between two sizes.
// A steady 30 pictures a second can be the display itself, an iPhone saving power for example. It may climb too, only slower.
// While a higher step is on trial, slow frames count three times.
function adapt(dt){
 if(prefQuality!=='auto'||mode!=='game'||dt<=0||document.hidden)return;
 let steady=dt<.038&&before12>=.026&&before12<.038;before12=dt;
 slowFrames=dt>.045?slowFrames+max(raised?3:1,dt/.06):max(0,slowFrames-1);
 fastFrames=dt<.026?fastFrames+1:steady?fastFrames+.25:max(0,fastFrames-3);
 let slow=slowFrames>=18;
 if(slow||fastFrames>=patience){
  if(raised)patience=slow?min(2160,patience*2):135;
  let d=clamp(Math.round((dyn+(slow?-.125:.125))*8)/8,.625,1);
  raised=!slow&&d!==dyn;
  // Still too slow at the smallest size: the glow goes as well.
  if(slow&&d===dyn&&typeof spare13!=='undefined'&&!spare13)spare13=true;
  if(d!==dyn){dyn=d;fitBuffer()}
  slowFrames=fastFrames=0
 }
}
let before12=0;
function fresh12(){dyn=1;if(typeof spare13!=='undefined')spare13=false;slowFrames=fastFrames=0;patience=135;raised=false}
function visualSetup(){
 $('touch').classList.toggle('mirror',mirror);$('touch').classList.toggle('pad13',viewPad||!allowDrag);document.documentElement.classList.toggle('gross13',bigUi);$('touch').style.opacity=padOpacity;
 if(!renderer)return;
 fitBuffer();canvas3.inert=!['game','studio','place'].includes(mode);
}
function glyph(d){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+d+'"/></svg>'}
function menuIcons(){
 for(let [id,d] of Object.entries({practice:'M2 20h6v-6h6V8h8M4 10l8-8m-6 0h6v6',show:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10',watch:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11zM17 2v6m-3-3h6',help:'M3 6h4m4 0h10M3 18h9m4 0h5M3 12h12m4 0h2M7 4v4m8 2v4m-3 2v4',badge:'M9 9h7v13H9zM11 5h3v4h-3zM4 4l3 1M3 9h3M5 14l2-1',courier:'M3 6h18v13H3zM3 7l9 7 9-7',voll:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',info:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 11v6M12 7h.01'}))$(id).insertAdjacentHTML('afterbegin',glyph(d));
 $('atlas').insertAdjacentHTML('afterbegin',glyph('M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3zM8 2v17m8-14v17'));
}

// Optional time trials use the original city surfaces and 120 Hz simulation ticks.
const races=['Uferlauf','Giebelsprung'];
let hoop;
function endRace(){
 if(P)delete P.race;
 if(hoop)hoop.visible=false;
 $('hud').classList.remove('racing');$('trial').hidden=true;
 $('pen').disabled=$('use').disabled=false
}
function trialBest(id){
 try{let ticks=Number(localStorage.getItem('dv.aareplay.r8.trial.'+id));if(Number.isSafeInteger(ticks)&&ticks>0&&ticks<86400/H)return ticks}catch{}
 return 0
}
function startRace(id){
 enterTown(id?9:3);
 if(!hoop){
  hoop=group(town.root,'Zeitlauf');
  for(let [r,d,c] of [[1.94,.052,0x201239],[1.85,.053,0xffdf32],[1.76,.025,0x5effff]])mesh(hoop,new T.TorusGeometry(r,d,5,64),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));
 }
 P.race={id,ticks:0,splits:[],best:trialBest(id)};
 $('hud').classList.add('racing');$('trial').hidden=false;$('pen').disabled=$('use').disabled=true;
 P.show=0;acc=last=0;raceHud()
}
function raceHud(){
 let r=P.race;if(!r)return;
 let i=r.splits.length,roof=r.id,dist=[-39,-9,22][i],label=roof?(i?(mobile?'Links sprinten + Sprung halten':'Shift + A · Sprung halten'):(mobile?'Vorwärts + Sprung zur Fassade':'W + Leertaste zur Fassade')):(r.ticks?'Tor '+(i+1)+' / 3　·　'+Math.ceil(hypot(dist-P.x,54+P.s))+' m':mobile?'Stick vor bis zum Aussenring':'W + Shift zum Start');
 if(P.mode==='hang')label='Vorwärts hochziehen';
 if(roof&&i&&!P.ground)label='Auf dem linken Dach landen';
 let s=races[roof]+'<b>'+fmt(r.ticks*H)+'</b><small>'+label+'</small>';
 if($('trial').innerHTML!==s)$('trial').innerHTML=s;
 hoop.visible=!roof;
 if(!roof){
  hoop.rotation.y=PI/2;hoop.position.set(dist,townSurface(dist,54,100).y+1.45,54)
 }
}
function raceStep(input,launch){
 const r=P.race;if(!r)return;
 if(!r.ticks&&!(input.x||input.z||input.jump||input.dodge))return;
 r.ticks++;
 let i=r.splits.length;
 if(r.id){
  if(!P.ground)return;
  let h=townSurface(P.x,-P.s,P.y+.2)?.house?.id;
  if(i&&h!==35&&(h!==9||launch!==35)){endRace();say('Sprung verpasst · Neuer Versuch über Karte');return}
  if(h!==(i?9:35))return
 }else{
  let x=[-39,-9,22][i];
  if(abs(P.x-x)>.6||abs(-P.s-54)>1.86||abs(P.y-townSurface(x,54,100).y)>2.45||i===2&&!P.ground)return
 }
 r.splits.push(r.ticks);events('cp');
 if(r.splits.length<(r.id?2:3))return;
 r.best=trialBest(r.id)||r.best;let win=!r.best||r.ticks<r.best,recorded=true;
 if(win)try{if(!mayWrite('dv.aareplay.r8.trial.'+r.id))throw Error();localStorage.setItem('dv.aareplay.r8.trial.'+r.id,''+r.ticks)}catch{recorded=false}
 endRace();P.show=0;
 dialog('finish',races[r.id]+' · Ziel','<h2>'+fmt(r.ticks*H)+(win?'　Bestzeit':'')+'</h2>'+r.splits.map((t,j)=>'<div class="row">'+(r.id?['Erster First','Landung'][j]:['Westufer','Flussmitte','Insel'][j])+'<b>'+fmt(t*H)+'</b></div>').join('')+'<p>'+(r.best?'Bisherige Bestzeit '+fmt(r.best*H):'Erster Lauf')+(recorded?'':' · Nur Sitzung')+'</p>',[['Weiter in der Stadt',()=>change('game')],['Noch einmal',()=>startRace(r.id)],['Stadtkarte',townMap]])
}
function pauseTown8(){
 const r=P.race;
 if(r){dialog('pause',races[r.id],'<h2>'+fmt(r.ticks*H)+'</h2><p>'+(r.id?'Spring vorwärts an die Fassade. Klettere aufs Dach und spring mit Anlauf nach links zum nächsten Haus.':'Laufe über die Brücke durch die drei leuchtenden Ringe. Lande auf der Insel.')+'</p><p>'+(r.best?'Bestzeit '+fmt(r.best*H):'Noch keine Bestzeit')+'</p>',[['Weiter',()=>change('game')],['Neu starten',()=>startRace(r.id)],['Optionen',()=>help(true)],['Lauf beenden',()=>{endRace();change('game')}]]);return}
 const trouble=rawSave(journal12)!==null?'<p class="warn13">Das Laden einer Datei blieb unklar. Gespeichert wird erst wieder, wenn du es unter Spielstand klärst.</p>':outdated?'<p class="warn13">Ein anderer Tab hat weitergespielt. Dieser Tab speichert nicht mehr. Seite neu laden, um dort anzuschliessen.</p>':'';
 const tile=(name,now,all)=>'<div class="tile13"><b>'+now+(all?'<small> / '+all+'</small>':'')+'</b><span>'+name+'</span>'+(all?'<i class="bar13"><i data-part="'+now/all+'"></i></i>':'')+'</div>';
 dialog('pause','Pause',trouble+'<div id="tiles13">'+tile('Tore',scoreWalls(),4)+tile('Goldene Dosen',count13(),12)+tile('Entdeckungen',visits.size,6)+tile('Bester Flow',deeds.best,0)+'</div><div class="discover">'+['Farbe','Dächer','Einblick','Steg','Insel','Dachsprung'].map(s=>'<span>'+(visits.has(s)?'✓ ':'○ ')+s+'</span>').join('')+'</div>',[['Weiter',()=>change('game')],['Stadtkarte',townMap],['Optionen',()=>help(true)],['Sicherer Ort',()=>{returnSafe();change('game')}],['Spielstand',backup9],['Hauptmenü',()=>change('home')]]);
 for(const e of $('tiles13').querySelectorAll('[data-part]'))e.style.transform='scaleX('+e.dataset.part+')'
}
