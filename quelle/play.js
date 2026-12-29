const $=x=>document.getElementById(x),canvas3=$('screen');
const demoPath=(#DEMO#).flatMap(([n,i])=>Array(n).fill(i));
const roofPath=(#ALTPATH#).flatMap(([n,i])=>Array(n).fill(i));
const pathNames=['Kranbrücke','Seitendächer'];
let pathIndex=0,guide=demoPath,lessons=false,waitFor='',lessonIndex=0;
function gates(list){let a=[];for(let j=0;j<list.length;j++){let i=list[j],v=i.jump&&!list[j-1]?.jump?'jump':i.act&&!list[j-1]?.act?'act':i.low&&!list[j-1]?.low?'low':'';if(v)a.push([j,v])}return a}
const lessonsByRoute=[gates(demoPath),gates(roofPath)];
function lessonUi(){
 let show=mode==='game'&&demo&&lessons&&!!waitFor;
 $('teach').hidden=$('lessonNote').hidden=!show;$('hud').classList.toggle('waiting',show);$('hud').classList.toggle('lessons',demo);
 if(!show)return;
 let name=waitFor==='jump'?(P.wall?'Wandkick':'Sprung'):waitFor==='low'?'Rutschen':P.s>134?'Einsteigen':P.s>25&&P.s<28?'Klettern':'Sprayen';
 $('teach').textContent=name+'   ·   '+(waitFor==='jump'?'Leertaste / A':waitFor==='low'?'C / B':'E / X');
 $('lessonNote').textContent=pathNames[pathIndex]+'   ·   Lernstopp '+(lessonIndex+1)+' / '+lessonsByRoute[pathIndex].length
}
function answerLesson(a){
 if(!waitFor||!lessons||mode!=='game')return;
 if(a!==waitFor)return;
 waitFor='';lessonIndex++;acc=0;last=0;lessonUi()
}
$('teach').onclick=()=>answerLesson(waitFor);
function checkGate(){
 if(!demo||!lessons)return false;
 if(waitFor)return true;
 let a=lessonsByRoute[pathIndex][lessonIndex];
 if(a&&a[0]===frameNo){waitFor=a[1];acc=0;lessonUi();return true}
 return false
}
let visualSpeed=0,predict=true,heldInput={};
let demo=false,frameNo=0,slowFrames=0;
let renderer,world,clock=0,last=0,acc=0,mode='home',yaw=0,pitch=.315,look=0,rush=0,at=0,spin=false,half=false,
 mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,quality=mobile?1:1.35,sound=true,runLatch=false,audioCtx,record=0;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.045,320),actor=writer();
scene.add(actor.root,new T.HemisphereLight(0xffeeff,0xff78ca,.59));for(let [x,y,z,col,k] of [[-3,4,4,0xffeed4,1.13],[4,1,-2,0xff36df,2.2],[-2,2,-3,0x32ffff,1.55]]){let l=new T.DirectionalLight(col,k);l.position.set(x,y,z);scene.add(l)}
const timeKey='dv.aareplay.r3.time';
// Read again before every comparison, another tab may have been faster.
function readRecord(){try{let v=Number(localStorage.getItem(timeKey));if(Number.isFinite(v)&&v>0&&v<86400)record=v}catch{}}
readRecord();
function ping(f,d=.1,end=f,amp=.043){
 if(deaf12())return;let a=audioCtx,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(rigNow().out);o.start();o.stop(t+d+.01)
}
events=k=>{if(k==='star')ping(740,.15,1360);if(k==='land')landed=true;if(k==='jump'||k==='kick')ping(185,.11,400);if(k==='reset')ping(210,.31,56);if(k==='cp'||k==='spray')ping(495,.19,880);if(k==='slide'||k==='dodge')ping(99,.16,45);if(k==='slide'&&!deaf12())burst12(rigNow(),audioCtx.currentTime,'bandpass',1500,.8,.6*level12(6.8),.36)};
function unlock(){try{if(sound){
 if(!audioCtx){if(navigator.audioSession)navigator.audioSession.type='ambient';audioCtx=new AudioContext()}
 audioCtx.resume().catch(()=>{})}}catch{}}
const keys=new Set(),pressed=new Set(),fingers=new Map(),stick={x:0,z:0};let usingPad=false,drag=null,owner=null,padPrev=[],neutral=true;
const mapped={Space:'jump',KeyE:'act',KeyQ:'dodge',ShiftLeft:'sprint',ShiftRight:'sprint',KeyC:'low',KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
function clear(){
 usingPad=false;
 keys.clear();pressed.clear();drag=null;sneakLock=false;releasePad(true);releasePad(false);fingers.clear();$('stick').firstChild.style.transform='';for(let id of ['leap','use','dash','down'])$(id).classList.remove('on');padPrev=[];neutral=true;acc=0;last=0;glide.at=null
}
let repaint=true,opener=null;
function focusables(){return [...document.querySelectorAll(mode==='place'?'#target button':mode==='home'?'#home button':'#sheet button,#sheet input,#sheet select,#sheet [tabindex]')].filter(e=>!e.disabled&&e.getClientRects().length)}
function moveFocus(d){let list=focusables(),j=list.indexOf(document.activeElement);list[j<0?(d>0?0:list.length-1):(j+d+list.length)%list.length]?.focus()}
function resize(){
 repaint=true;
 artBoard?.finishStroke?.();if(drag||owner!==null||viewOwner!==null||fingers.size)clear();visualSetup();if(mode==='place')draw(0)
}
function change(m){
 if(m!=='game'&&typeof P!=='undefined'&&P?.reveal7)P.reveal7=null;
 if(m==='home'&&writing)endWriting(false);
 if(!['sketch','place'].includes(m)&&artBoard){if(artBoard.existing)artBoard.existing.o.visible=true;storeDraft();dropArt(ghost);ghost=null;artBoard=null}
 $('target').hidden=m!=='place';
 if(m==='home'){leave10();clearTrail();if(free&&P.mode==='ink')cancelPaint();if(free)saveInk();free=false}
 if(mode==='home'&&m!=='home')opener=document.activeElement;
 mode=m;visualSetup();if(m==='game')wake12();else quiet12();if(m==='game'&&world)openLayer();clear();$('hud').classList.toggle('roam',free);$('use').textContent=free?'Spray':'Aktion';$('hint').hidden=false;for(let [k,id] of [['home','home'],['game','hud'],['studio','studio']])$(id).hidden=k!==m;
 $('overlay').hidden=!['pause','help','training','finish','paint','map','sketch','tour','backup','mission','info'].includes(m);
 $('take').hidden=!demo;$('touch').hidden=!mobile||demo;$('hud').classList.toggle('mobile',mobile);
 if(m==='game'||m==='studio')canvas3.focus({preventScroll:true});
 lessonUi();if(m==='home'){endRace();demo=lessons=false;waitFor='';(opener?.matches('#home button:enabled')?opener:$('play')).focus({preventScroll:true});startAt();practice=false}
}
function takeOver(){waitFor="";lessons=false;demo=false;lessonUi();heldInput={};practice=true;$('take').hidden=true;$('touch').hidden=!mobile;clear();say('Jetzt bist du dran!')}
$('take').onclick=takeOver;$('watch').onclick=()=>begin();
function begin(j=-1,watch=false,index=0,teach=false){
 free=false;waitFor='';lessonIndex=0;pathIndex=index;guide=index?roofPath:demoPath;lessons=watch&&teach;
 heldInput={};unlock();demo=watch;frameNo=0;practice=j>=0;startAt(max(0,j));yaw=rush=0;pitch=.315;runLatch=false;change('game');tellRescue();ping(310,.16,690)}
function dialog(m,title,html,buttons){
 change(m);$('sheet').innerHTML='<h1 id="heading">'+title+'</h1>'+html+'<div class="choices"></div>';
 for(let [str,fn] of buttons){let a=document.createElement('button');a.textContent=str;if(!$('sheet').lastChild.children.length)a.className='major';a.onclick=fn;$('sheet').lastChild.appendChild(a)}
 $('sheet').scrollTop=0;[...$('sheet').querySelectorAll('button,input,select')].find(a=>!a.disabled&&a.getClientRects().length)?.focus({preventScroll:true})
}
function pause(){if(mode!=='game'&&mode!=='help')return;
 if(writing){endWriting(false)}
 if(free){townPause();return}
 dialog('pause','Pause','<p>'+stops[P.cp][2]+'　/　'+fmt(P.time+P.penalty)+'　/　'+bits(P.paint)+' von 3 Bildern</p>'+splits(),[['Weiter',()=>change('game')],demo?['Selbst übernehmen',()=>{takeOver();change('game')}]:['Checkpoint laden   +2 s',()=>{if(free)returnSafe();else respawn();yaw=0;change('game')}],['Steuerung & Optionen',()=>help(true)],['Neu starten',()=>demo?begin(0,true,pathIndex,lessons):begin(practice?P.cp:-1)],['Hauptmenü',()=>change('home')]])}
let helpFromGame=false;
// Feature test instead of a browser list. iPhone Safari has no element fullscreen, the button stays hidden there.
const canFullscreen=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen);
function toggleFullscreen(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}
$('voll').hidden=!canFullscreen;$('voll').onclick=toggleFullscreen;
document.addEventListener('fullscreenchange',()=>{$('voll').textContent=document.fullscreenElement?'Vollbild beenden':'Vollbild'});
function info(){
 dialog('info','Info & Lizenzen','<p><b>'+document.title.split(' · ')[0]+'</b></p><p>© 2026 Coworker Research / Coworkerz. Alle Rechte vorbehalten. Spielen erlaubt, alles Weitere nur mit schriftlicher Zustimmung, siehe LICENSE.md unter https://github.com/marcohost33-maker/dejavu-aareplay. Graffiti und Figur mit Erlaubnis der Urheber nur für dieses Projekt.</p><p>Verwendet werden three.js (MIT-Lizenz) und die Schrift Barlow Condensed (SIL Open Font License 1.1). Das Spiel sendet nichts. Spielstände bleiben in diesem Browser.</p><pre id="lizenztext" tabindex="0" role="region" aria-label="Lizenztexte"></pre>',[['Zurück',()=>change('home')]]);
 $('lizenztext').textContent=$('lizenzen').textContent
}
$('info').onclick=info;
function help(from){
 helpFromGame=from;
 let options=[['Landepunkt im Sprung',predict,v=>predict=v],['Balancierhilfe',assist,v=>assist=v],['Touchsteuerung',mobile,v=>mobile=v],['Ziehen im Bild erlauben',allowDrag,v=>allowDrag=v],['Ruhige Kamera',calm,v=>calm=v],['Sticks und Tasten spiegeln',mirror,v=>mirror=v],['Ton',sound,v=>{sound=v;if(v)unlock();else quiet12()}]];
 dialog('help','Optionen','<div id="prefNav">'+['Grafik','Steuerung','Spielhilfe'].map((s,i)=>'<button aria-pressed="'+(i===0)+'">'+s+'</button>').join('')+'</div><div id="prefBody" tabindex="0" role="region" aria-label="Einstellungen"><div>'+
 '<label class="row">Grafik<select id="backend"><option value="auto">Automatisch</option><option value="cpu">CPU · 3D</option><option value="gpu">WebGL</option></select></label><label class="row">Auflösung<select id="quality"><option value="auto">Adaptiv</option><option value="0.75">Sparsam</option><option value="1">Normal</option><option value="1.35">Hoch</option><option value="2">Sehr hoch</option></select></label><div id="activeRenderer"></div><p>Adaptiv passt die 3D-Auflösung an die Bildzeit an. Sehr hoch glättet Kanten durch zusätzliche Pixel und kann das Spiel verlangsamen.</p>'+
  options.map(([a,v],i)=>[0,1,4,6].includes(i)?'<label class="row">'+a+'<input type="checkbox" id="op'+i+'" '+(v?'checked':'')+'></label>':'').join('')+
 '<label class="row">Lautstärke<select id="loud">'+Object.entries(volumes12).sort((a,b)=>a[0]-b[0]).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label></div><div hidden>'+
  options.map(([a,v],i)=>[2,3,5].includes(i)?'<label class="row">'+a+'<input type="checkbox" id="op'+i+'" '+(v?'checked':'')+'></label>':'').join('')+
 '<label class="row">Stick-Deckkraft<select id="opacity"><option value="1">100 %</option><option value="0.8">80 %</option><option value="0.6">60 %</option></select></label><label class="row">Blicktempo<select id="camRate"><option value="0.65">Sanft</option><option value="1">Normal</option><option value="1.45">Schnell</option></select></label>'+
  [['Laufen','WASD / Pfeile · linker Stick'],['Blick','Rechter Stick oder im Bild ziehen'],['Kamera zentrieren','F · rechter Stick drücken'],['Sprint','Aussenring · Shift · RT'],['Tag-Stift','Stift · T · RB'],['Sprung / Wandkick','Leertaste · A'],['Spray / Leiter / Zug','E · X'],['Schleichen / Rutschen','C halten · B'],['Seitenschritt','Q · LB'],['Zurücksetzen','R · Y'],['Pause','Esc / P · Start']].map(([a,b])=>'<div class="row">'+a+'<b>'+b+'</b></div>').join('')+
 '</div><div hidden><h2>Unterwegs</h2><p>Bewegungsstick innen zum Schleichen, mittig zum Gehen, aussen zum Sprinten. Leise hält dich geduckt. Tief lässt dich beim Sprint rutschen.</p><p>Halte den Sprung für mehr Höhe. Spring vorwärts zur Fassade, um zu klettern. Seitlich hangeln, vorwärts hochziehen oder mit Tief loslassen. Für einen Wandkick parallel zur Wand sprinten, abspringen und nochmals springen.</p><p>Karte oder M öffnet die Schnellreise. In der Spraytour zeigt der Pfeil den nächsten Abzweig. F oder ein Tipp auf die Anzeige richtet die Kamera aus. Spielstände lassen sich in der Freilaufpause als Datei sichern. Dort startest du auch zwei Zeitläufe. Im Lauf zählen Spielsekunden ab der ersten Bewegung. Die Uhr stoppt in der Pause. Energy ist dabei aus.</p><h2>Farbe &amp; Atelier</h2><p>Spray oder E öffnet die Motive. Tief unterbricht am Rolltor. Pink füllt Farbe, Burger heilen, Energy verstärkt Lauf und Sprung für 10 Sekunden. Nachschub kommt nach 22 Spielsekunden.</p><p>Stift oder T öffnet das Skizzenbuch. Projekte enthält ein Beispiel mit vier Ebenen. Bei einem erreichbaren eigenen Tag erscheint dort „Tag bearbeiten“. Mit „Als Kopie“ bleibt das Original stehen. Auf dem Blatt zeichnen auch Pfeile und Leertaste. In Auswahl greift „Alle“ die ganze aktive Ebene. Umschalt + Klick wählt mehrere Striche. Plus vergrössert das Blatt, Hand verschiebt den Ausschnitt.</p><h2>Nachtlauf</h2><p>Drei Bilder bis zur Metro. Gelbe Kanten weisen den Weg, der Ring zeigt die erwartete Landung. Ein Sturz kostet zwei Sekunden.</p></div></div>',
 [['Zurück',()=>from?pause():change('home')],...(canFullscreen?[['Vollbild wechseln',toggleFullscreen]]:[])]);
 const panes=[...$('prefBody').children],buttons=[...$('prefNav').children];
 buttons.forEach((el,i)=>el.onclick=()=>{panes.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-pressed',i===j)});$('prefBody').scrollTop=0});
 let backendUI=()=>{$('activeRenderer').textContent=(renderer.isCPU?'CPU':'WebGL')+'　'+renderer.domElement.width+' × '+renderer.domElement.height+(from?'  ·  Spiel':'  ·  Menü')+(remembered?'':'  ·  Nur Sitzung')};
 for(let [id,val,fn] of [['camRate',lookSpeed,v=>lookSpeed=+v],['opacity',padOpacity,v=>padOpacity=+v],['loud',volume,v=>setVolume12(+v)],['backend',graphics,v=>{graphics=v;fresh12();chooseRenderer()}],['quality',prefQuality,v=>{prefQuality=v;fresh12()}]]){
  $(id).value=String(val);$(id).onchange=e=>{fn(e.target.value);visualSetup();savePrefs();backendUI()}
 }
 options.forEach(([,v,f],i)=>$('op'+i).onchange=e=>{f(e.target.checked);savePrefs();visualSetup();backendUI()});
 backendUI()

}
function training(){
 let path=0;
 dialog('training','Training','<div class="paths"><button id="fastLine">Kranbrücke</button><button id="roofs">Seitendächer</button></div><p id="instructions"></p><div class="grid"><button id="lesson" class="major">Mit Lernstopps</button><button id="autoRun">Lauf ansehen</button></div><p class="weiter">Bei jedem Lernstopp die eingeblendete Taste drücken oder antippen. Der Lauf führt dich bis zum nächsten Manöver. Mit „Übernehmen“ steuerst du frei.</p><h2>Frei üben</h2><div class="grid">'+stops.map(([s,y,n,d],i)=>'<button id="start'+i+'">0'+(i+1)+'　'+n+'<small>'+d+'</small></button>').join('')+'</div>',[['Zum Menü',()=>change('home')]]);
 const choose=n=>{path=n;$('fastLine').setAttribute('aria-pressed',n===0);$('roofs').setAttribute('aria-pressed',n===1);
 $('instructions').textContent=lessonsByRoute[n].length+' Lernstopps · '+(n?'Leiter, Insel und drei Sprünge rechts am Kran vorbei.':'Kantengriff, schmaler Steg, Wandkick und Stangenhang.')};
 $('fastLine').onclick=()=>choose(0);$('roofs').onclick=()=>choose(1);choose(pathIndex);
 $('lesson').onclick=()=>begin(0,true,path,true);$('autoRun').onclick=()=>begin(0,true,path);
 stops.forEach((_,j)=>$('start'+j).onclick=()=>begin(j))
}
function splits(){let a=P.marks.map((t,i)=>t?'<div class="row">'+(i===8?'Zug':stops[i][2])+'<b>'+fmt(t)+'</b></div>':'').join('');return a?'<details id="split"><summary>Zwischenzeiten</summary>'+a+'</details>':''}
function fmt(t){let cs=Math.round(t*100);return Math.floor(cs/6000)+':'+(cs%6000/100).toFixed(2).padStart(5,'0')}
function finish(){
 readRecord();let t=P.time+P.penalty,best=!practice&&(!record||t<record),stored=true;if(best){record=t;try{if(!mayWrite(timeKey))throw Error();localStorage.setItem(timeKey,String(t))}catch{stored=false}}
 dialog('finish',demo?'Demolauf geschafft':practice?'Übung geschafft':best?'Neue Bestzeit!':'Zug erwischt!','<p>Alle drei Bilder leuchten in A-Town.</p>'+[['Gesamtzeit',fmt(t)],['Davon Strafzeit',P.penalty+' s'],['Spraydosen',bits(P.coins)+' / '+stars.length],['Längste Kombo',P.best],['Bestzeit',record?fmt(record)+(stored?'':' · Nur Sitzung'):'–']].map(([a,b])=>'<div class="row">'+a+'<b>'+b+'</b></div>').join('')+splits(),[['Nachtlauf starten',()=>begin()],['Strecke üben',training],['Hauptmenü',()=>change('home')]])
}
function turnClip(d){let n=$('anim');n.selectedIndex=(n.selectedIndex+d+n.length)%n.length;at=0}
for(let [k,[v]] of Object.entries(clips))$('anim').add(new Option(v,k));$('anim').value='run';$('anim').onchange=()=>at=0;
$('play').onclick=()=>{unlock();if(town){enterTown(10,true);return}
 $('play').textContent='Stadt wird aufgebaut …';$('play').disabled=true;setTimeout(()=>{try{if(mode==='home')enterTown(10,true)}finally{$('play').disabled=false;$('play').innerHTML='Stadt erkunden <i>❯❯</i>'}},40)};
$('atlas').onclick=()=>{if(!writing)townMap()};
 $('way9').onclick=tapTour9;$('job10').onclick=align10;$('courier').onclick=()=>{unlock();briefing10()};
 $('badge').onclick=()=>{unlock();$('badge').disabled=true;setTimeout(()=>{try{if(mode==='home'){enterTown(10,true);draw(0);openTour()}}finally{$('badge').disabled=false}},32)};
 $('show').onclick=()=>{at=0;look=-.72;change('studio')};$('homeBtn').onclick=()=>change('home');$('prev').onclick=()=>turnClip(-1);$('next').onclick=()=>turnClip(1);
$('turn').onclick=()=>{$('turn').classList.toggle('major',spin=!spin)};$('slow').onclick=()=>{$('slow').classList.toggle('major',half=!half)};
$('pause').onclick=pause;$('practice').onclick=training;$('help').onclick=()=>help(false);
function back(){if(mode==='mission')change(night?'game':'home');else if(mode==='tour')change('game');else if(mode==='backup')townPause();else if(mode==='finish'&&free)change('game');else if(mode==='place')$('backArt').click();else if(mode==='sketch'){if(artBoard.inShelf)showSketch();else closeSketch()}else if(mode==='paint'||mode==='map')change('game');else if(mode==='game')pause();else if(mode==='pause')change('game');else if(mode==='help'&&helpFromGame)pause();else if(mode!=='home')change('home')}
window.addEventListener('keydown',e=>{
 if(mode==='sketch'&&artBoard.inShelf&&e.code!=='Escape'&&e.code!=='Tab')return;
 if(((e.metaKey||e.ctrlKey)&&mode!=='sketch')||e.altKey)return;let c=e.code;
 if(mode==='sketch'&&(e.metaKey||e.ctrlKey)&&['KeyY','KeyZ'].includes(c)){e.preventDefault();$(c==='KeyY'||e.shiftKey?'redo':'undo').click();return}
 if(c==='Tab'&&!$('overlay').hidden){let items=[...$('sheet').querySelectorAll('button,input,select,summary,[tabindex]')].filter(b=>!b.disabled&&b.getClientRects().length);let idx=items.indexOf(document.activeElement);if(idx<0||idx===0&&e.shiftKey||idx===items.length-1&&!e.shiftKey){e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus()}return}
 if((c==='ArrowUp'||c==='ArrowDown')&&!['game','studio','sketch','place'].includes(mode)&&!e.target.matches?.('select,input:not([type=checkbox]),[tabindex]')){e.preventDefault();moveFocus(c==='ArrowUp'?-1:1);return}
 if(c==='Space'&&e.target.tagName==='BUTTON'&&mode==='game'&&e.target.matches('#pause,#take'))return;
 if(c==='Escape'||c==='KeyP'){if(!e.repeat)back();e.preventDefault();return}
 if(mode==='studio'&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(c))turnClip(c==='ArrowLeft'?-1:1);
 if(mode!=='game')return;
 if(c==='KeyT'&&!e.repeat&&!demo){e.preventDefault();openSketch('pen');return}
 if(writing&&['KeyM','KeyR'].includes(c))return;
 if(free&&c==='KeyM'&&!e.repeat){townMap();return}
 if(lessons&&mapped[c]){e.preventDefault();if(!e.repeat)answerLesson(mapped[c]);return}
 if(demo&&mapped[c]&&!e.repeat)takeOver();if(c==='KeyR'&&!demo&&!e.repeat&&!night){if(free)returnSafe();else respawn();yaw=0}if(c==='KeyF'&&!e.repeat&&!writing&&!P.mode&&!align9()){yaw=0;pitch=.315}
 if(mapped[c]){e.preventDefault();if(!e.repeat){pressed.add(mapped[c]);keys.add(c)}}
});// macOS sends no keyup for keys released while Meta is held.
window.addEventListener('keyup',e=>{if(e.key==='Meta')keys.clear();else keys.delete(e.code)});
window.addEventListener('storage',e=>{
 // A tab that has not opened a world yet has nothing old to write, it reads the new state later.
 if(outdated||!town&&!readyWorlds.size||e.key!==null&&e.key!==journal12&&e.key!==book&&e.key!==missionKey&&!e.key.startsWith(book5))return;
 outdated=true;townSaved=tourSaved=styleSaved=false;say('Anderer Tab spielt weiter · Dieser Tab speichert nicht mehr',6)
});
function unfocus(){artBoard?.finishStroke?.();if(artBoard)storeDraft();if(free){if(P.mode==='ink')recordDraft();saveInk()}clear();if(mode==='game')pause()}
for(let e of ['pointerup','keydown'])window.addEventListener(e,rouse12,true);
window.addEventListener('pagehide',unfocus);window.addEventListener('blur',unfocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)unfocus();last=0});
function pointer(el,down,update,up){
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{return}down(e)});
 el.addEventListener('pointermove',update);for(let a of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(a,up);
}
setupPads();
for(let [id,a] of Object.entries({leap:'jump',dash:'dodge',use:'act',down:'low'})){
 let el=$(id);pointer(el,e=>{fingers.set(e.pointerId,a);pressed.add(a);el.classList.add('on')},()=>{},e=>{if(!fingers.has(e.pointerId))return;fingers.delete(e.pointerId);
 if(![...fingers.values()].includes(a)){if(e.type!=='pointerup'&&![...keys].some(c=>mapped[c]===a))pressed.delete(a);el.classList.remove('on')}})
}
pointer(canvas3,e=>{if(!drag&&viewOwner===null&&(allowDrag||e.pointerType==='mouse'||mode==='studio'))drag={id:e.pointerId,x:e.clientX,y:e.clientY}},e=>{
 if(drag?.id!==e.pointerId||viewOwner!==null)return;let dx=(e.clientX-drag.x)*.007,dy=(e.clientY-drag.y)*.005;drag.x=e.clientX;drag.y=e.clientY;
 if(mode==='game'&&!demo&&!writing){yaw=Math.atan2(sin(yaw-dx*lookSpeed),cos(yaw-dx*lookSpeed));pitch=clamp(pitch+dy*lookSpeed,.085,.93)}else if(mode==='studio')look+=dx
},e=>{if(drag?.id===e.pointerId)drag=null});
function padInput(dt){
 let g;try{if(document.hasFocus())g=Array.from(navigator.getGamepads?.()||[]).find(v=>v?.connected&&v.mapping==='standard')}catch{}
 if(!g){if(padPrev.length&&mode==='game'&&usingPad){usingPad=false;pause()}padPrev=[];neutral=true;return {}}
 let b=g.buttons.map(v=>v.pressed),[x,y,u,v]=g.axes,L=steer(x||0,y||0,.17),R=steer(u||0,v||0,.17),ax=[L.x,-L.z,R.x,-R.z];
 if(neutral){neutral=b.some(Boolean)||ax.some(Boolean);return {}}
 let edge=n=>b[n]&&!padPrev[n];if(edge(9)){back();return {}}
 if(mode==='game'){
  if(b.some(Boolean)||ax.some(Boolean))usingPad=true;
  if(lessons){for(let [n,a] of [[0,'jump'],[2,'act'],[1,'low']])if(edge(n))answerLesson(a);padPrev=b;return {}}
  if(demo&&(ax.some(Boolean)||edge(0)||edge(2)||edge(4)||edge(1)))takeOver();
  for(let [n,a] of [[0,'jump'],[2,'act'],[4,'dodge']])if(edge(n))pressed.add(a);
  if(edge(5)&&!demo){openSketch('pen');return {}}if(edge(3)&&!demo&&!writing&&!night){if(free)returnSafe();else respawn();yaw=0}if(edge(11)&&!align9())yaw=0;
  if(viewOwner===null&&!writing){yaw+=dt*(ax[2]||0)*2.57*lookSpeed;yaw=Math.atan2(sin(yaw),cos(yaw));pitch=clamp(pitch+dt*(ax[3]||0)*1.8*lookSpeed,.085,.93)}
 }else if(mode==='studio'){if(edge(1))back();if(edge(4))turnClip(-1);if(edge(5))turnClip(1);look+=dt*(ax[0]||0)*2}
 else {
  let focus=focusables(),j=focus.indexOf(document.activeElement);
  if(edge(12)||edge(13))moveFocus(edge(12)?-1:1);
  if(document.activeElement?.tagName==='SELECT'&&(edge(14)||edge(15))){let s=document.activeElement;s.selectedIndex=clamp(s.selectedIndex+(edge(15)?1:-1),0,s.length-1);s.dispatchEvent(new Event('change'))}
  if(edge(1))back();else if(edge(0))(focus[j]||focus[0])?.click()
 }
 padPrev=b;return {x:ax[0],z:-ax[1],hold:b[0],sprint:b[7],low:b[1]}
}
function sample(pad){
 let down=k=>[...keys].some(c=>mapped[c]===k)||[...fingers.values()].includes(k);
 let drive=stickDrive(),autoLow=!P.mode&&(drive.quiet||sneakLock)&&!pressed.has('jump');
 let x=Number(down('d'))-Number(down('a')) +drive.x+(pad.x||0),z=Number(down('w'))-Number(down('s')) +drive.z+(pad.z||0);
 let r={x:x*cos(yaw)+z*sin(yaw),z:z*cos(yaw)-x*sin(yaw),jump:pressed.has('jump'),hold:down('jump')||pad.hold,softLow:autoLow&&!pad.low&&!down('low')&&!pressed.has('low'),low:autoLow||down('low')||pressed.has('low')||pad.low,sprint:!autoLow&&(drive.fast||down('sprint')||pad.sprint),act:pressed.has('act'),dodge:pressed.has('dodge')};pressed.clear();return r
}
function cue(p){
 let s=p.s,E=mobile?'Aktion':'E',C=mobile?'Tief':'C',J=mobile?'Sprung':'Leertaste',S=mobile?'Sprint':'Shift';
 if(demo&&pathIndex&&p.s>35&&p.s<49)return 'Links · Über die beiden Inseln';if(demo&&pathIndex&&p.s>75&&p.s<87)return 'Links · Zum Uferdach';if(demo&&pathIndex&&p.s>94&&p.s<108)return 'Rechts · Drei Dachsprünge';
 if(p.mode==='hang')return 'Seitwärts hangeln  ·  Vorwärts hoch';
 if(p.mode==='rail')return 'Vorwärts hangeln  ·  '+J+' zum Abflug';
 if(p.mode==='spray')return 'Sprayen   ·   '+C+' bricht ab';
 if(p.mode==='climb'||p.mode==='pull')return 'Hochziehen';if(p.mode==='subway')return 'Nachtlinie 07';
 if(p.alert>.05)return 'Sensor!  '+C+' halten';
 if(p.wall)return J+'  ·  Von der Wand abspringen';
 if(tagNear()>=0)return E+'  ·  '+tags[tagNear()][3]+' sprayen';
 if(s>7.12&&s<7.53&&p.ground&&abs(p.x)<3.2)return S+' + vorwärts oder '+J;
 if(s<6.7)return (mobile?'Stick bewegen':'WASD laufen')+'  ·  '+S+' über die Hürde';
 if(s<15)return J+' halten  ·  Über die Lücke';
 if(s>16.3&&s<25.6&&!(p.paint&1))return 'Links zum ersten Bild';
 if(s<28)return abs(p.x)>1.24?'Mittig zur Leiter oder '+J+' zur Kante':J+' zur Kante  ·  '+E+' an der Leiter';
 if(s<39)return 'Mittig über den Steg oder links springen';
 if(s<49&&p.x< -1.9)return 'Über beide Inseln springen';if(s<49)return 'Auf dem Steg bleiben';
 if(s<61.35)return C+' halten  ·  Rutschen und leise bleiben';
 if(s<66)return J+'  ·  Zum nächsten Dach';
 if(s<75.6&&!(p.paint&2))return 'Rechts zur zweiten Wand';
 if(s<76.8)return p.x>1.8?'Links neben die Wand, dann Sprint + Sprung':'Rechts mit Sprint anspringen oder links über die Insel';
 if(s<87)return J+'  ·  Zum Dach';
 if(s<108&&s>94&&p.x>2.4)return 'Drei Sprünge rechts am Kran vorbei';if(s<99)return 'Mittig zur Stange springen oder rechts abbiegen';
 if(s<108)return 'Über die Dächer';
 if(s<119.5&&!(p.paint&4))return 'Letztes Bild links';
 if(s<125.8)return S+' + '+J+'  ·  Weitsprung zum Zug';
 if(s<=136.6||abs(p.x)>=1.92)return 'Zur mittleren Metrotür';
 return E+(p.paint===7?'  ·  Einsteigen':'  ·  Zum fehlenden Bild')
}
function hud(){
 $('alert').hidden=P.alert<=.001;$('alert').firstChild.style.transform='scaleX('+P.alert+')';
 let p=P;
 function txt(id,v){if($(id).textContent!==v)$(id).textContent=v}
 txt('area',(demo?'DEMO　':practice?'ÜBUNG　':'0'+(p.cp+1)+' / 08　')+stops[p.cp][2]);txt('art','✦ '+bits(p.paint)+'/3');txt('stars','Dosen '+bits(p.coins));txt('timer',fmt(p.time+p.penalty));txt('hint',cue(p));txt('state',clips[p.k][0]+'　'+(p.mode?visualSpeed:hypot(p.vx,p.v)).toFixed(1)+' m/s'+(p.chain>1?'　×'+p.chain:''));
 $('bar').style.transform='scaleX('+clamp(p.s/140)+')';$('flash').hidden=p.show<=0;txt('flash',p.notice)
}
function camFollow(dt){
 let p=P;rush=mix(rush,clamp((hypot(p.vx,p.v)-5)/4),1-Math.exp(-dt*5));
 let d=camera.aspect<.9?5.3:4.58,py=pitch;
 let beamView=clamp((p.s-30)/4)*clamp((51-p.s)/4);
 py+=.27*beamView;d+=beamView*.92;
 let focus=V(p.x,p.y+1.02,-p.s),ang=yaw;
 if(p.mode==='spray'){let a=tags[p.tag][2],f=smooth(clamp(p.age/.42)*clamp((p.dur-p.age)/.28));ang=mix(yaw,a*1.2,f);py=mix(py,.13,f);focus.y+=.32*f;d=mix(d,5.27,f)}
 const track=clamp((p.s-95.8)/2.7)*clamp((111.9-p.s)/3.4)*clamp((2.55-abs(p.x))/1.45);
 if(track>0&&abs(yaw)<.8){
  let a=smooth(track)*clamp((.8-abs(yaw))/.46);
  ang+=a*(calm?.49:.94);py=mix(py,.174,a);d=mix(d,3.97,a)
 }
 let dir=V(-sin(ang)*cos(py),sin(py),cos(ang)*cos(py));
 // Keep the view on the player's side of walls and lift over small steps.
 let len=d;for(let l=.6;l<d;l+=.13){
  let x=focus.x+dir.x*l,y=focus.y+dir.y*l,s=-focus.z-dir.z*l;
  if(tags.some(([ss,yy,a])=>abs(s-ss)<4.18&&a*x>3.84&&a*x<4.66&&y<yy+3.63)||s>75.57&&s<87.55&&x>1.84&&x<2.72&&y<7.83||s>140&&p.mode!=='subway'&&!p.done||y<(floor(x,s)?.[4]??-8)+.2){len=max(.65,l-.12);break}
 }
 camera.position.copy(focus).addScaledVector(dir,len);
 if(p.mode==='subway'||p.done){
  let f=smooth(clamp(p.age/.38));len=mix(len,4.75,f);
  camera.position.lerp(V(0,3.75,-135.6),f);
  focus.lerp(V(0,2.99,-139.1),f)
 }
 camera.position.y+=max(0,2.55-len)*.87;
 if(p.s>52.5&&p.s<61.35&&abs(camera.position.x)<5.6){let f=smooth(clamp((p.s-52.5)/1.45)*clamp((61.35-p.s)/1.35));camera.position.y=mix(camera.position.y,4.77,f);focus.y=mix(focus.y,4.32,f)}
 focus.z-=cos(ang)*(p.mode==='spray'?0:1.53);focus.x+=sin(ang)*(p.mode==='spray'?0:1.53);
 camera.lookAt(focus);camera.fov=(camera.aspect<.88?69:56)+(calm?0:rush*5.2)
}
// Ground beside the figure, in its own directions.
function ground12(x,z){
 let c=cos(P.face),s=sin(P.face),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);
 return g?g.y-P.y:null
}
function draw(dt=0){
 let play=mode==='game'||mode==='place',studio=mode==='studio',k=play?P.k:studio?$('anim').value:'pose',portrait=camera.aspect<=1;
 actor.root.visible=true;world.env.visible=play&&!free;if(town)town.root.visible=free;
 if(free&&play){
  let phase=writing?writing.t:['idle','hide'].includes(k)?P.t/clips[k][1]:P.mode==='ink'&&k!=='run'?sprayPhase():P.phase;
  actor.pose(k,phase,clamp(P.t/clips[k][1]),dt,k==='spray'&&P.mark?.site!=null?P.mark.dir:0);actor.root.position.set(P.x,P.y,-P.s);actor.root.rotation.y=P.face;actor.footing12(P,dt,ground12);actor.grip11(P);
  townCam(dt);if(writing||mode==='place')focusArt();else showFinal7(dt);raceHud();townHud();trailHud9();hud10();camera.updateProjectionMatrix();town.update(dt);renderer.render(scene,camera);return
 }
 let u=studio?(at/clips[k][1])%1:play?clamp(P.t/clips[k][1]):clock/2.4;
 let phase=writing?writing.t:play?(['idle','hide','spray'].includes(k)?P.t/clips[k][1]:P.phase):u;
 actor.pose(k,phase,u,dt);actor.root.position.set(play?P.x:0,play?P.y:0,play?-P.s:-3);actor.root.rotation.y=play?P.face:studio?look:-.79;
 if(play){camFollow(dt);if(writing||mode==='place')focusArt();hud()}else{
  let f=studio?3.25:portrait?4.37:2.88,shift=studio?0:portrait?.056*camera.aspect*f:.205*camera.aspect*f*.96;
  camera.fov=50;camera.position.set(-shift,studio?1.07:portrait?1.52:1.08,-3+f);camera.lookAt(-shift,studio?1.04:portrait?.07:1.03,-3);
 }
 world.showLanding(play&&predict?exact12(()=>forecast(heldInput)):null);camera.updateProjectionMatrix();world.update(clock,actor,play,k);renderer.render(scene,camera)
}
function frame(ms){
 requestAnimationFrame(frame);let dt=last?clamp((ms-last)/1000,0,.125):0;last=ms;
 if(inkQueue.length&&!document.hidden)drawQueue(8);
 let pad=padInput(dt);if(mode==='game'&&!writing)aimStick(dt);if(!['studio','game','home'].includes(mode)||document.hidden)return;
 if(mode==='game'){
  if(!free&&(waitFor||checkGate())){
   if(repaint){draw(0);repaint=false}
   return
  }
  acc+=dt;
  while(acc+1e-10>=H){
   if(checkGate())break;
   if(demo&&frameNo>=guide.length){takeOver();say('Lauf beendet · Training aktiv');break}
   heldInput=demo?guide[frameNo++]:sample(pad);
   if(writing){glide.at=null;if(!free&&P.moving)P.time=++P.ticks*H;acc-=H;if(heldInput.low&&!heldInput.softLow||heldInput.jump){endWriting(false);break}if(night)tick10();if(!writing)break;writeTick(H);if(!writing)break;continue}
   mark12();let ox=P.x,oy=P.y,os=P.s;if(free){let from=P.launch;exploreStep(heldInput);raceStep(heldInput,from);tick10()}else step(heldInput);if(mode!=='game'){acc=0;return}visualSpeed=hypot(P.x-ox,P.y-oy,P.s-os)/H;acc-=H;
   if(P.done){draw(dt);finish();return}
   if(checkGate())break
  }
 }
 if(mode==='studio'){at+=dt*(half?.5:1);if(spin)look+=dt*.73}
 adapt(dt);
 clock+=dt;
 if(mode!=='game'){draw(dt);return}
 foley12();
 if(writing)draw(dt);else between12(acc,()=>draw(dt))
}

let gpu,cpu,soft=false,lost=false,graphics='auto';
function chooseRenderer(){
 const useCPU=graphics==='cpu'||lost||graphics==='auto'&&soft;
 if(!useCPU&&!gpu){
  try{gpu=new T.WebGLRenderer({canvas:canvas3,antialias:!soft,alpha:true,powerPreference:'high-performance'});gpu.outputEncoding=T.sRGBEncoding}
  catch{lost=true}
 }
 renderer=useCPU||!gpu?(cpu??=inkRenderer($('cpu'))):gpu;
 $('cpu').hidden=!renderer.isCPU;canvas3.style.opacity=renderer.isCPU?'0':'1';
 resize()
}
async function init(){
 try{
  let probe=document.createElement('canvas').getContext('webgl2');
  const vendor=probe?.getExtension('WEBGL_debug_renderer_info');
  soft=!probe||!!vendor&&/swiftshader|llvmpipe|software/i.test(probe.getParameter(vendor.UNMASKED_RENDERER_WEBGL));
  probe?.getExtension('WEBGL_lose_context')?.loseContext();probe=null;
  getPrefs();menuIcons();
  chooseRenderer();window.addEventListener('resize',resize);await document.fonts.load('24px Display');world=city(scene);
  canvas3.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;unfocus();chooseRenderer();if(mode==='pause')say('CPU-Grafik aktiv')});
  canvas3.addEventListener('webglcontextrestored',()=>{lost=false;fresh12();chooseRenderer()});
  draw();requestAnimationFrame(frame)
 }catch(e){$('fail').hidden=false;console.error(e)}
}
init()
