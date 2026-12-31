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
let demo=false,frameNo=0;
let renderer,world,clock=0,last=0,acc=0,mode='home',yaw=0,pitch=.315,look=0,rush=0,at=0,spin=false,half=false,
 mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,quality=mobile?1:1.35,sound=true,runLatch=false,audioCtx,record=0;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.045,320),actor=writer();
scene.add(actor.root,new T.HemisphereLight(0xffeeff,0xff78ca,.59));for(let [x,y,z,col,k] of [[-3,4,4,0xffeed4,1.13],[4,1,-2,0xff36df,2.2],[-2,2,-3,0x32ffff,1.55]]){let l=new T.DirectionalLight(col,k);l.position.set(x,y,z);scene.add(l)}
const timeKey='dv.aareplay.r3.time';
// Read again before every comparison, another tab may have been faster.
// A best time that could not be saved counts until the page closes, unless a faster one is stored by now.
const loose16={},best16=(key,v)=>loose16[key]&&(!v||loose16[key]<v)?loose16[key]:v;
function storeBest16(key,v){loose16[key]=v;try{if(!mayWrite(key))throw Error();localStorage.setItem(key,String(v));delete loose16[key];return true}catch{return false}}
function readRecord(){try{let v=Number(localStorage.getItem(timeKey));if(Number.isFinite(v)&&v>0&&v<86400)record=v}catch{}record=best16(timeKey,record)}
readRecord();
function ping(f,d=.1,end=f,amp=.043,wait=0){
 if(deaf12())return;let a=audioCtx,t=a.currentTime+wait,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(rigNow().out);o.start(t);o.stop(t+d+.01)
}
events=k=>{buzz13(k);if(k==='land')landed=true;else cue14(k)};
function unlock(){try{if(sound){
 if(!audioCtx){if(navigator.audioSession)navigator.audioSession.type='ambient';audioCtx=new AudioContext()}
 audioCtx.resume().catch(()=>{})}}catch{}}
const keys=new Set(),pressed=new Set(),fingers=new Map(),stick={x:0,z:0};let usingPad=false,padTalk13=false,drag=null,owner=null,padPrev=[],neutral=true;
const mapped={Space:'jump',KeyE:'act',KeyQ:'dodge',KeyB:'salto',KeyG:'do',KeyV:'grip',ShiftLeft:'sprint',ShiftRight:'sprint',KeyC:'low',KeyW:'w',KeyS:'s',KeyA:'a',KeyD:'d',ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};
function clear(){
 usingPad=false;ready20.clear();
 keys.clear();pressed.clear();slip16.clear();drag=null;sneakLock=false;releasePad(true);releasePad(false);fingers.clear();$('stick').firstChild.style.transform='';for(let id of ['leap','use','dash','down','do18','grip18','duck18'])$(id).classList.remove('on');if(P?.toss18)P.toss18=null;padPrev=[];neutral=true;acc=0;last=0;glide.at=null
}
// repaint: the canvas is empty or belongs to another size. Only paint13() takes it back. seen26: the last picture shows the world, not a menu figure.
let repaint=true,seen26=false,opener=null;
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
 if(m==='home'){leave10();clearTrail();if(free&&P.mode==='ink')cancelPaint();if(free){endFlow13();keepSpot13();saveInk()}free=false}
 if(mode==='home'&&m!=='home')opener=document.activeElement;
 mode=m;if(!free){$('hud').dataset.learn='';$('vitals13').hidden=$('flow13').hidden=true;$('state').hidden=false;$('hud').classList.remove('gold13','tour9');$('use').classList.remove('ready13')}visualSetup();if(m==='game')wake12();else quiet12();if(m==='game'&&world)openLayer();clear();$('hud').classList.toggle('roam',free);$('hint').hidden=false;for(let [k,id] of [['home','home'],['game','hud'],['studio','studio']])$(id).hidden=k!==m;
 $('overlay').hidden=!['pause','help','training','finish','paint','map','sketch','tour','backup','mission','info','probe'].includes(m);
 $('take').hidden=!demo;$('touch').hidden=!mobile||demo;$('hud').classList.toggle('mobile',mobile);
 if(m==='game'||m==='studio')canvas3.focus({preventScroll:true});
 lessonUi();if(m==='home'){endRace();demo=lessons=false;waitFor='';(opener?.matches('#home button:enabled')?opener:$('play')).focus({preventScroll:true});startAt();practice=false;menu13()}
}
function takeOver(){waitFor="";lessons=false;demo=false;lessonUi();heldInput={};practice=true;$('take').hidden=true;$('touch').hidden=!mobile;clear();say('Jetzt bist du dran!')}
$('take').onclick=takeOver;$('watch').onclick=()=>begin();
function begin(j=-1,watch=false,index=0,teach=false){
 free=false;waitFor='';lessonIndex=0;pathIndex=index;guide=index?roofPath:demoPath;lessons=watch&&teach;
 heldInput={};unlock();demo=watch;frameNo=0;practice=j>=0;startAt(max(0,j));yaw=rush=0;pitch=.315;runLatch=false;change('game');tellRescue();ping(310,.16,690)}
/** Of a group of choices only the chosen one is a stop for the keyboard, as the browser does it. */
const stop14=a=>!a.disabled&&a.getClientRects().length>0&&!(a.type==='radio'&&!a.checked);
function dialog(m,title,html,buttons){
 change(m);$('sheet').innerHTML='<h1 id="heading">'+title+'</h1>'+html+'<div class="choices"></div>';
 for(let [str,fn] of buttons){let a=document.createElement('button');a.textContent=str;if(!$('sheet').lastChild.children.length)a.className='major';a.onclick=fn;$('sheet').lastChild.appendChild(a)}
 $('sheet').scrollTop=0;[...$('sheet').querySelectorAll('button,input,select')].find(stop14)?.focus({preventScroll:true})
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
document.addEventListener('fullscreenchange',()=>{$('voll').lastElementChild.textContent=document.fullscreenElement?'Vollbild beenden':'Vollbild'});
function info(){
 dialog('info','Info & Lizenzen','<p><b>'+document.title.split(' · ')[0]+'</b></p><p>© 2026 Coworker Research / Coworkerz. Alle Rechte vorbehalten. Spielen erlaubt, alles Weitere nur mit schriftlicher Zustimmung, siehe LICENSE.md unter https://github.com/marcohost33-maker/dejavu-aareplay. Graffiti und Figur mit Erlaubnis der Urheber nur für dieses Projekt.</p><p>Verwendet werden three.js (MIT-Lizenz) und die Schrift Barlow Condensed (SIL Open Font License 1.1). Das Spiel sendet nichts. Spielstände bleiben in diesem Browser.</p><pre id="lizenztext" tabindex="0" role="region" aria-label="Lizenztexte"></pre>',[['Zurück',()=>change('home')]]);
 $('lizenztext').textContent=$('lizenzen').textContent
}
$('info').onclick=info;
function help(from){
 helpFromGame=from;
 const toggle=(id,name,note,on)=>'<label class="row sw13"><span>'+name+(note?'<small>'+note+'</small>':'')+'</span><input type="checkbox" role="switch" id="'+id+'" '+(on?'checked':'')+'></label>';
 const pick=(id,name,note,list)=>'<label class="row"><span>'+name+(note?'<small>'+note+'</small>':'')+'</span><select id="'+id+'">'+list.map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>';
 const line=([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
 dialog('help','Optionen','<div id="prefNav">'+[['Grafik','M3 5h18v11H3zM8 21h8M12 16v5'],['Steuerung','M7 8h10a5 5 0 0 1 5 5v2a3 3 0 0 1-5.5 1.5L15 15H9l-1.5 1.5A3 3 0 0 1 2 15v-2a5 5 0 0 1 5-5zM7 10v4M5 12h4M16 11h.1M18 13h.1'],['Ton &amp; Spiel','M4 9v6h4l6 5V4L8 9zM18 8a6 6 0 0 1 0 8'],['Hilfe','M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20']].map(([n,d],i)=>'<button aria-pressed="'+(i===0)+'">'+glyph(d)+'<span>'+n+'</span></button>').join('')+'</div><div id="prefBody" tabindex="0" role="region" aria-label="Einstellungen"><div>'+
  pick('quality','Auflösung','Adaptiv hält das Bild flüssig',[['auto','Adaptiv'],['0.75','Sparsam'],['1','Normal'],['1.35','Hoch'],['2','Sehr hoch']])+
  pick('effects13','Licht und Effekte','Schatten, Laternenlicht, Wasser, Leuchten',[['auto','Automatisch'],['0','Aus'],['1','Licht und Schatten'],['2','Alles mit Leuchten']])+
  pick('backend','Darstellung','CPU nur, wenn WebGL Probleme macht',[['auto','Automatisch'],['gpu','WebGL'],['cpu','CPU · 3D']])+
  pick('rate13','Bildrate','Automatisch schont auf schnellen Telefonen den Akku',[['auto','Automatisch'],['max','Wie der Schirm'],['30','Höchstens 30']])+
  toggle('rateBox13','Bildrate anzeigen','In der Stadt oben links',showRate13)+
  toggle('big13','Grosse Anzeige','Schrift und Balken im Spiel grösser',bigUi)+
  '<div class="row"><span>Gerätetest<small>Bild, Finger, Stift, Controller und Ton</small></span><button id="probeGo13">Prüfen</button></div><div id="activeRenderer"></div></div><div hidden>'+
  toggle('follow13box','Kamera folgt','Schwenkt nach, wenn du dich nicht umsiehst',followCam)+
  toggle('op4','Ruhige Kamera','Weniger Schwung und Bewegung',calm)+
  pick('camRate','Blicktempo','',[['0.65','Sanft'],['1','Normal'],['1.45','Schnell']])+
  toggle('op3','Ziehen im Bild dreht den Blick','',allowDrag)+
  toggle('op2','Touchsteuerung','',mobile)+toggle('viewPad13','Zwei Sticks','Links laufen, rechts umsehen. Ziehen im Bild geht zusätzlich',viewPad)+
  toggle('dash27box','Taste neben dem Sprung: Salto','Aus: Seitenschritt. Im Zeitlauf und nachts immer Seitenschritt',dash27==='salto')+
  toggle('op5','Links und rechts tauschen','',mirror)+pick('opacity','Deckkraft der Tasten','',[['1','100 %'],['0.8','80 %'],['0.6','60 %']])+
  toggle('tilt15','Stift neigen','Flach gehaltener Stift malt im Atelier breiter',feel14.tilt)+(canBuzz?toggle('buzz13box','Vibration','',buzz):'')+'</div><div hidden>'+
  toggle('op6','Ton','',sound)+pick('loud','Lautstärke','',Object.entries(volumes12).sort((a,b)=>a[0]-b[0]))+toggle('tune14','Musik','Ruhig im Stehen, voller beim Laufen und im Flow',music)+
  toggle('learnBox13','Erste Schritte','Zeigt die Grundgriffe, bis du sie einmal gemacht hast',learn13.mask!==allSteps13)+
  toggle('op0','Landepunkt im Sprung','Ring zeigt die erwartete Landung im Nachtlauf',predict)+toggle('op1','Balancierhilfe','Hält dich auf schmalen Stegen',assist)+
  '</div><div hidden><h2>Tasten</h2>'+
  [['Laufen','WASD / Pfeile · linker Stick'],['Blick','Maus ziehen · rechter Stick'],['Kamera ausrichten','F · rechter Stick drücken · nochmals: zum Pfeil'],['Sprint','Shift · RT · Aussenring'],['Sprung, Wandkick','Leertaste · A'],['Sprühen, Leiter, Zug','E · X'],['Aktion','G · Steuerkreuz'],['Klettern, Halten','V · LT'],['Schleichen, Rutschen','C · B'],['Seitenschritt','Q · LB'],['Salto','B · linken Stick drücken'],['Tag-Stift','T · RB'],['Karte','M'],['Sicherer Ort','R · Y'],['Pause','Esc / P · Start']].map(line).join('')+
  '<h2>Touch</h2><p>Zwei Sticks: links laufen, rechts umsehen. Leg den Daumen irgendwo auf die Laufseite, der Stick kommt zu dir. Wenig Weg schleicht, mehr Weg geht, ganz aussen sprintet. Den Blick drehst du auch, indem du im Bild ziehst oder von einer Taste wegrutschst.</p><p>Über dem rechten Stick liegen vier Tasten wie auf einem Würfel: Spray und Aktion, darunter Klettern und Bücken. Jede nennt, was sie gerade tut, und leuchtet, wenn etwas in Reichweite ist.</p>'+
  '<h2>Aktion</h2><p>Sprich mit den Leuten in der Stadt. Drückst du gleich nochmals, nimmst du ihr Angebot an. Klingle an Haustüren, schalte Laternen aus und ein und erhol dich auf Bänken.</p><p>Ist nichts in Reichweite, wirfst du eine leere Dose. Halten und wegrutschen zielt, loslassen wirft. Liegende Dosen hebst du wieder auf. Nachts lockt der Lärm die Streifen an, auch die Klingel, und ohne Laterne bleibt mehr Schatten.</p>'+
  '<h2>Klettern und Halten</h2><p>Tippen greift, was vor dir liegt: Hauswand, Regenrohr, Mauer, Kiste, Stange oder Drahtseil. Halten steigt bis ganz hinauf. Aus der Aare ziehst du dich damit ans Ufer. Bücken lässt los. Mit Sprung geht alles wie bisher. Steht am Dachrand etwas im Weg, führt dich Klettern daneben hinauf. Vorwärts drücken klettert immer gerade.</p>'+
  '<h2>Salto</h2><p>Im Stand drehst du dich rückwärts, im Lauf in die Richtung des Sticks, auch zur Seite. Fehlt der Platz zum Landen, bleibst du stehen. Auf Touch liegt der Salto neben dem Sprung, unter Steuerung wechselst du zum Seitenschritt.</p>'+
  '<h2>Leben</h2><p>Du hast 160 Leben. Bis vier Meter fällst du ohne Schaden, darüber kostet ein Sturz höchstens 12. Drückst du kurz vor dem Boden Tief, landest du bis 14 Meter Höhe ohne Schaden. In Zeitläufen und nachts zählen die strengeren Regeln von früher, auch beim Klettern.</p>'+
  '<h2>Flow</h2><p>Reihe verschiedene Manöver aneinander, zum Beispiel Rutschen, Weitsprung, Hochzug und Dachsprung. Ein Manöver zählt erst wieder, wenn drei andere dazwischen lagen. Am Boden bleiben dir 4,5 Sekunden bis zum nächsten. Drei in Folge bringen Farbe, fünf Leben, sieben Energy.</p>'+
  '<h2>Goldene Dosen</h2><p>Zwölf goldene Dosen liegen auf Dächern, Stapeln und Inseln. Ohne Tour zeigt der Kompass zur nächsten. Mit allen zwölf füllt sich deine Farbe von selbst.</p>'+
  '<h2>Unterwegs</h2><p>Leise hält dich geduckt. Tief lässt dich beim Sprint rutschen. Ein Sprung im Sprint trägt dich mit vollem Tempo über Mauern, Stämme und Kisten.</p><p>Halte den Sprung für mehr Höhe. Spring vorwärts zur Fassade, um zu klettern. Seitlich hangeln, vorwärts hochziehen oder mit Tief loslassen. Für einen Wandkick parallel zur Wand sprinten, abspringen und nochmals springen.</p><p>Von den gelben Rahmen führen vier Drahtseile über Gassen und Aare. Spring darunter hoch, um zu greifen. Nochmals Sprung springt ab, Tief lässt los.</p><p>An jedem Haus läuft ein Regenrohr mit gelben Schellen zum Dach. Spring dagegen, halte vorwärts, und du bist schneller oben als an der Wand. Tief rutscht hinunter, Sprung stösst dich ab. Vom Dach aus steigst du mit Tief über das Rohr.</p><p>Zwischen den Dächern der Aaregasse und auf dem Sportplatz hängen Schwungstangen. Spring hinein, halte die Richtung und lass vorn oben mit Sprung los. Markisen fangen jeden Sturz auf und werfen dich zurück. Halte den Sprung für mehr Höhe, mit Tief bleibst du liegen.</p><p>In der Aare schwimmst du. Die Strömung nimmt dich mit, mit ganz ausgelenktem Stick kraulst du. Schwimm gegen das Ufer, um auszusteigen. Im Zeitlauf gilt das Wasser weiterhin als Sturz.</p><p>Karte oder M öffnet die Schnellreise. In der Spraytour zeigt der Pfeil den nächsten Abzweig. F oder ein Tipp auf die Anzeige richtet die Kamera aus. Spielstände lassen sich in der Freilaufpause als Datei sichern. Dort startest du auch zwei Zeitläufe. Im Lauf zählen Spielsekunden ab der ersten Bewegung. Die Uhr stoppt in der Pause. Energy ist dabei aus.</p><h2>Farbe &amp; Atelier</h2><p>Spray oder E öffnet die Motive. Tief unterbricht am Rolltor. Pink füllt Farbe, Burger heilen, Energy verstärkt Lauf und Sprung für 10 Sekunden. Nachschub kommt nach 22 Spielsekunden.</p><p>Stift oder T öffnet das Skizzenbuch. Projekte enthält ein Beispiel mit vier Ebenen. Bei einem erreichbaren eigenen Tag erscheint dort „Tag bearbeiten“. Mit „Als Kopie“ bleibt das Original stehen. Auf dem Blatt zeichnen auch Pfeile und Leertaste. In Auswahl greift „Alle“ die ganze aktive Ebene. Umschalt + Klick wählt mehrere Striche. Plus vergrössert das Blatt, Hand verschiebt den Ausschnitt.</p><h2>Nachtpost</h2><p>Sieht dich eine Streife zu lange, rennt sie dir nach. Sie ist schneller als dein Laufen und langsamer als dein Sprint, und sie klettert, springt und schwimmt nicht. Bleib ein paar Sekunden ausser Sicht, dann gibt sie auf. Erst wer gefasst wird, fängt am Kontrollpunkt neu an.</p><h2>Nachtlauf</h2><p>Drei Bilder bis zur Metro. Gelbe Kanten weisen den Weg, der Ring zeigt die erwartete Landung. Ein Sturz kostet zwei Sekunden.</p></div></div>',
 [['Zurück',()=>from?pause():change('home')],...(canFullscreen?[['Vollbild wechseln',toggleFullscreen]]:[])]);
 const panes=[...$('prefBody').children],buttons=[...$('prefNav').children];
 buttons.forEach((el,i)=>el.onclick=()=>{panes.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-pressed',i===j)});$('prefBody').scrollTop=0});
 let backendUI=()=>{$('activeRenderer').textContent=(renderer.isCPU?'CPU':'WebGL')+'　'+renderer.domElement.width+' × '+renderer.domElement.height+(from?'  ·  Spiel':'  ·  Menü')+(remembered?'':'  ·  Nur Sitzung')};
 const apply=()=>{visualSetup();savePrefs();backendUI()};
 for(let [id,val,fn] of [['camRate',lookSpeed,v=>lookSpeed=+v],['opacity',padOpacity,v=>padOpacity=+v],['loud',volume,v=>setVolume12(+v)],['backend',graphics,v=>{graphics=v;fresh12();chooseRenderer()}],['quality',prefQuality,v=>{prefQuality=v;fresh12()}],['effects13',effects,v=>{effects=v;fresh12()}],['rate13',rate13,v=>{rate13=v;fresh12()}]]){
  $(id).value=String(val);$(id).onchange=e=>{fn(e.target.value);apply()}
 }
 for(let [id,fn] of [['op0',v=>predict=v],['op1',v=>assist=v],['op2',v=>{mobile=v;fresh12()}],['op3',v=>allowDrag=v],['op4',v=>calm=v],['op5',v=>mirror=v],['op6',v=>{sound=v;if(v)unlock();else quiet12()}],
  ['tune14',v=>{music=v;if(v)unlock()}],['big13',v=>bigUi=v],['rateBox13',v=>showRate13=v],['learnBox13',learnAgain13],['follow13box',v=>followCam=v],['viewPad13',v=>viewPad=v],['tilt15',v=>feel14.tilt=v],['buzz13box',v=>buzz=v],['dash27box',v=>dash27=v?'salto':'schritt']])if($(id))$(id).onchange=e=>{fn(e.target.checked);apply()};
 $('probeGo13').onclick=deviceTest13;
 backendUI()
}
function training(){
 let path=0;
 dialog('training','Training','<div class="paths"><button id="fastLine">Kranbrücke</button><button id="roofs">Seitendächer</button></div><p id="instructions"></p><div class="grid"><button id="lesson" class="major">Mit Lernstopps</button><button id="autoRun">Lauf ansehen</button></div><p class="weiter">Bei jedem Lernstopp die eingeblendete Taste drücken oder antippen. Der Lauf führt dich bis zum nächsten Manöver. Mit „Übernehmen“ steuerst du frei.</p><h2>Frei üben</h2><div class="grid">'+stops.map(([s,y,n,d],i)=>'<button id="start'+i+'">0'+(i+1)+'　'+n+'<small>'+d+'</small></button>').join('')+'</div>',[['Zurück',()=>park27()]]);
 const choose=n=>{path=n;$('fastLine').setAttribute('aria-pressed',n===0);$('roofs').setAttribute('aria-pressed',n===1);
 $('instructions').textContent=lessonsByRoute[n].length+' Lernstopps · '+(n?'Leiter, Insel und drei Sprünge rechts am Kran vorbei.':'Kantengriff, schmaler Steg, Wandkick und Stangenhang.')};
 $('fastLine').onclick=()=>choose(0);$('roofs').onclick=()=>choose(1);choose(pathIndex);
 $('lesson').onclick=()=>begin(0,true,path,true);$('autoRun').onclick=()=>begin(0,true,path);
 stops.forEach((_,j)=>$('start'+j).onclick=()=>begin(j))
}
function splits(){let a=P.marks.map((t,i)=>t?'<div class="row">'+(i===8?'Zug':stops[i][2])+'<b>'+fmt(t)+'</b></div>':'').join('');return a?'<details id="split"><summary>Zwischenzeiten</summary>'+a+'</details>':''}
function fmt(t){let cs=Math.round(t*100);return Math.floor(cs/6000)+':'+(cs%6000/100).toFixed(2).padStart(5,'0')}
function finish(){
 readRecord();let t=P.time+P.penalty,best=!practice&&(!record||t<record),stored=true;if(best)record=t;if(best||loose16[timeKey]===record)stored=storeBest16(timeKey,record);
 dialog('finish',demo?'Demolauf geschafft':practice?'Übung geschafft':best?'Neue Bestzeit!':'Zug erwischt!','<p>Alle drei Bilder leuchten in A-Town.</p>'+[['Gesamtzeit',fmt(t)],['Davon Strafzeit',P.penalty+' s'],['Spraydosen',bits(P.coins)+' / '+stars.length],['Längste Kombo',P.best],['Bestzeit',record?fmt(record)+(stored?'':' · Nur Sitzung'):'–']].map(([a,b])=>'<div class="row">'+a+'<b>'+b+'</b></div>').join('')+splits(),[['Nachtlauf starten',()=>begin()],['Strecke üben',training],['Hauptmenü',()=>change('home')]])
}
function turnClip(d){let n=$('anim');n.selectedIndex=(n.selectedIndex+d+n.length)%n.length;at=0}
for(let [k,[v]] of Object.entries(clips))$('anim').add(new Option(v,k));$('anim').value='run';$('anim').onchange=()=>at=0;
function enterCity13(){
 const warned=enterTown(10,true);
 if(resume13()&&!warned)say(mobile?'Weiter geht’s':'Weiter geht’s  ·  M Karte',1.8)
}
$('play').onclick=()=>{unlock();if(town){enterCity13();return}
 const show=n=>set13('playName13','Stadt wird aufgebaut … '+n+' %'),open=()=>{$('play').disabled=false;menu13()};
 show(0);$('play').disabled=true;setTimeout(()=>hurry14(show,()=>{try{enterCity13()}finally{open()}},open),20)};
$('atlas').onclick=()=>{if(!writing)townMap()};
 $('way9').onclick=tapTour9;$('job10').onclick=align10;$('courier').onclick=()=>{unlock();briefing10()};
 $('badge').onclick=()=>{unlock();$('badge').disabled=true;setTimeout(()=>{try{if(mode==='home'){enterTown(10,true);draw(0);openTour()}}finally{$('badge').disabled=false}},32)};
 $('show').onclick=()=>{at=0;look=-.72;change('studio')};$('homeBtn').onclick=()=>change('home');$('prev').onclick=()=>turnClip(-1);$('next').onclick=()=>turnClip(1);
$('turn').onclick=()=>{$('turn').classList.toggle('major',spin=!spin)};$('slow').onclick=()=>{$('slow').classList.toggle('major',half=!half)};
$('pause').onclick=pause;$('practice').onclick=()=>park27();$('help').onclick=()=>help(false);
function back(){if(mode==='probe')help(helpFromGame);else if(mode==='training'&&free)townPause();else if(mode==='training'&&$('fastLine'))park27();else if(mode==='mission')change(night?'game':'home');else if(mode==='tour')change('game');else if(mode==='backup')townPause();else if(mode==='finish'&&free)change('game');else if(mode==='place')$('backArt').click();else if(mode==='sketch'){if(artBoard.inShelf)showSketch();else closeSketch()}else if(mode==='paint'||mode==='map')change('game');else if(mode==='game')pause();else if(mode==='pause')change('game');else if(mode==='help'&&helpFromGame)pause();else if(mode!=='home')change('home')}
window.addEventListener('keydown',e=>{
 if(mode==='sketch'&&artBoard.inShelf&&e.code!=='Escape'&&e.code!=='Tab')return;
 if(((e.metaKey||e.ctrlKey)&&mode!=='sketch')||e.altKey)return;let c=e.code;
 if(mode==='sketch'&&(e.metaKey||e.ctrlKey)&&['KeyY','KeyZ'].includes(c)){e.preventDefault();$(c==='KeyY'||e.shiftKey?'redo':'undo').click();return}
 if(c==='Tab'&&!$('overlay').hidden){let items=[...$('sheet').querySelectorAll('button,input,select,summary,[tabindex]')].filter(stop14);let idx=items.indexOf(document.activeElement);if(idx<0||idx===0&&e.shiftKey||idx===items.length-1&&!e.shiftKey){e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus()}return}
 if((c==='ArrowUp'||c==='ArrowDown')&&!['game','studio','sketch','place'].includes(mode)&&!e.target.matches?.('select,input:not([type=checkbox]),[tabindex]')){e.preventDefault();moveFocus(c==='ArrowUp'?-1:1);return}
 if(c==='Space'&&e.target.tagName==='BUTTON'&&mode==='game'&&e.target.matches('#pause,#take'))return;
 if(c==='Escape'||c==='KeyP'){if(!e.repeat)back();e.preventDefault();return}
 if(mode==='studio'&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(c))turnClip(c==='ArrowLeft'?-1:1);
 if(mode!=='game')return;
 if(c==='KeyT'&&!e.repeat&&!demo){e.preventDefault();openSketch('pen');return}
 if(writing&&['KeyM','KeyR'].includes(c))return;
 if(free&&c==='KeyM'&&!e.repeat){townMap();return}
 if(lessons&&mapped[c]){e.preventDefault();if(!e.repeat)answerLesson(mapped[c]);return}
 if(demo&&mapped[c]&&!e.repeat)takeOver();if(c==='KeyR'&&!demo&&!e.repeat&&!night){if(free)returnSafe();else{respawn();yaw=0}}if(c==='KeyF'&&!e.repeat&&!writing&&(!P.mode||P.mode==='swim')&&!align9()){yaw=free?turn13(PI-P.face):0;pitch=free?.223:.315}
 if(mapped[c]){e.preventDefault();if(!e.repeat){pressed.add(mapped[c]);keys.add(c)}}
});// macOS sends no keyup for keys released while Meta is held.
window.addEventListener('keyup',e=>{if(e.key==='Meta')keys.clear();else keys.delete(e.code)});
window.addEventListener('storage',e=>{
 // A tab that has not opened a world yet has nothing old to write, it reads the new state later.
 if(outdated||!town&&!readyWorlds.size||e.key!==null&&e.key!==journal12&&e.key!==book&&e.key!==missionKey&&e.key!==flowKey&&!e.key.startsWith(book5))return;
 outdated=true;townSaved=tourSaved=styleSaved=false;say('Anderer Tab spielt weiter · Dieser Tab speichert nicht mehr',6)
});
function unfocus(){artBoard?.finishStroke?.();if(artBoard)storeDraft();if(free){if(P.mode==='ink')recordDraft();keepSpot13();saveInk()}clear();if(mode==='game')pause()}
for(let e of ['pointerup','keydown'])window.addEventListener(e,rouse12,true);
for(let e of ['pointerdown','keydown'])window.addEventListener(e,()=>{padTalk13=false},true);
window.addEventListener('pagehide',unfocus);window.addEventListener('blur',unfocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)unfocus();else repaint=true;last=0});
function pointer(el,down,update,up){
 el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch{return}down(e)});
 el.addEventListener('pointermove',update);for(let a of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(a,up);
}
function turnView16(e){
 if(drag?.id!==e.pointerId||viewOwner!==null)return;let dx=(e.clientX-drag.x)*.007,dy=(e.clientY-drag.y)*.005;drag.x=e.clientX;drag.y=e.clientY;
 if(mode==='game'&&!demo&&!writing){yaw=Math.atan2(sin(yaw-dx*lookSpeed),cos(yaw-dx*lookSpeed));pitch=clamp(pitch+dy*lookSpeed,.085,.93)}else if(mode==='studio')look+=dx
}
// One thumb serves the right stick and the buttons around it. A thumb that slides off a button therefore turns the view,
// so a jump does not cost the look. The first 16 pixels are free, a plain press never moves the camera.
const slip16=new Map();let padLook16=false;
function hold16(e){if(slip16.size>9)slip16.clear();slip16.delete(e.pointerId);if(allowDrag&&e.pointerType!=='mouse')slip16.set(e.pointerId,[e.clientX,e.clientY])}
function pull16(e){
 const from=slip16.get(e.pointerId);
 if(from&&!drag&&viewOwner===null&&hypot(e.clientX-from[0],e.clientY-from[1])>16){slip16.delete(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}}
 turnView16(e)
}
setupPads();
for(let [id,a] of Object.entries({leap:'jump',dash:'dodge',use:'act',down:'low',do18:'do',grip18:'grip',duck18:'low'})){
 let el=$(id);pointer(el,e=>{if(a==='do'&&[...fingers.values()].includes(a))return;const k=a==='dodge'&&dashSalto27()?'salto':a;fingers.set(e.pointerId,k);pressed.add(k);el.classList.add('on');hold16(e)},e=>pull16(e),e=>{slip16.delete(e.pointerId);if(drag?.id===e.pointerId)drag=null;if(!fingers.has(e.pointerId))return;const k=fingers.get(e.pointerId);fingers.delete(e.pointerId);el.classList.remove('on');
 // A touch taken away by the system is no throw.
 if(a==='do'&&e.type!=='pointerup')P.toss18=null;
 if(![...fingers.values()].includes(k)&&e.type!=='pointerup'&&![...keys].some(c=>mapped[c]===k))pressed.delete(k)})
}
pointer(canvas3,e=>{if(floatPad13(e))return;if(!drag&&viewOwner===null&&(allowDrag||e.pointerType==='mouse'||mode==='studio'))drag={id:e.pointerId,x:e.clientX,y:e.clientY}},turnView16,e=>{if(drag?.id===e.pointerId)drag=null});
// The model name is shared by identical controllers. Keep the active slot even if an earlier one reconnects.
let slot19=null;
const ready20=new Map();
function sample20(g){
 const b=g.buttons.map(v=>v.pressed),[x,y,u,v]=g.axes,L=steer(x||0,y||0,.17),R=steer(u||0,v||0,.17),ax=[L.x,-L.z,R.x,-R.z];
 return {b,ax,active:b.some(Boolean)||ax.some(Boolean)}
}
function unplug19(){
 ready20.clear();slot19=null;padPrev=[];neutral=true;
 if(usingPad&&mode==='game'){usingPad=false;pause()}
}
window.addEventListener('gamepaddisconnected',e=>{
 ready20.delete(e.gamepad.index);
 if(slot19&&slot19.index===e.gamepad.index)unplug19();
 if(check15.pad?.index===e.gamepad.index)check15.pad.detached=true
});
function padInput(dt){
 let g,state;padLook16=false;
 try{
  const pads=document.hasFocus()?navigator.getGamepads?.()||[]:[];
  if(slot19){
   g=Array.from(pads).find(v=>v?.connected&&v.mapping==='standard'&&v.index===slot19.index&&v.id===slot19.id);
   if(g)state=sample20(g)
  }else{
   // An idle first device must not own the game. Arm each slot separately after a neutral sample.
   const live=new Set();
   for(const v of pads)if(v?.connected&&v.mapping==='standard'){
    live.add(v.index);const r=sample20(v);
    if(!r.active)ready20.set(v.index,v.id);
    else if(ready20.has(v.index)&&ready20.get(v.index)===v.id){g=v;state=r;break}
    else ready20.delete(v.index)
   }
   for(const i of ready20.keys())if(!live.has(i))ready20.delete(i)
  }
 }catch{g=null;ready20.clear()}
 if(!g){if(slot19)unplug19();return {}}
 if(!slot19){slot19={index:g.index,id:g.id};ready20.clear();neutral=false}
 const {b,ax,active}=state;
 if(neutral){neutral=active;return {}}
 let edge=n=>b[n]&&!padPrev[n];if(edge(9)){back();return {}}
 if(mode==='game'){
  if(b.some(Boolean)||ax.some(Boolean))usingPad=padTalk13=true;
  if(lessons){for(let [n,a] of [[0,'jump'],[2,'act'],[1,'low']])if(edge(n))answerLesson(a);padPrev=b;return {}}
  if(demo&&(ax.some(Boolean)||edge(0)||edge(2)||edge(4)||edge(1)))takeOver();
  for(let [n,a] of [[0,'jump'],[2,'act'],[4,'dodge'],[6,'grip'],[10,'salto'],[12,'do'],[13,'do'],[14,'do'],[15,'do']])if(edge(n))pressed.add(a);
  if(edge(5)&&!demo){openSketch('pen');return {}}if(edge(3)&&!demo&&!writing&&!night){if(free)returnSafe();else{respawn();yaw=0}}if(edge(11)&&!align9())yaw=free?turn13(PI-P.face):0;
  padLook16=!!(ax[2]||ax[3]);if(viewOwner===null&&!writing){yaw+=dt*(ax[2]||0)*2.57*lookSpeed;yaw=Math.atan2(sin(yaw),cos(yaw));pitch=clamp(pitch+dt*(ax[3]||0)*1.8*lookSpeed,.085,.93)}
 }else if(mode==='probe'&&check15.part===2){
  // The controller itself is being tested. Only the menu button keeps its meaning.
 }else if(mode==='studio'){if(edge(1))back();if(edge(4))turnClip(-1);if(edge(5))turnClip(1);look+=dt*(ax[0]||0)*2}
 else {
  let focus=focusables(),j=focus.indexOf(document.activeElement);
  if(edge(12)||edge(13))moveFocus(edge(12)?-1:1);
  if(document.activeElement?.tagName==='SELECT'&&(edge(14)||edge(15))){let s=document.activeElement;s.selectedIndex=clamp(s.selectedIndex+(edge(15)?1:-1),0,s.length-1);s.dispatchEvent(new Event('change'))}
  if(edge(1))back();else if(edge(0))(focus[j]||focus[0])?.click()
 }
 if(neutral)return {};
 padPrev=b;return {x:ax[0],z:-ax[1],hold:b[0],sprint:b[7],low:b[1],grip:b[6],do:b[12]||b[13]||b[14]||b[15]}
}
function sample(pad){
 let down=k=>[...keys].some(c=>mapped[c]===k)||[...fingers.values()].includes(k);
 let drive=stickDrive(),autoLow=!P.mode&&(drive.quiet||sneakLock)&&!pressed.has('jump')&&!pressed.has('salto');
 let x=Number(down('d'))-Number(down('a')) +drive.x+(pad.x||0),z=Number(down('w'))-Number(down('s')) +drive.z+(pad.z||0);
 let r={x:x*cos(yaw)+z*sin(yaw),z:z*cos(yaw)-x*sin(yaw),jump:pressed.has('jump'),hold:down('jump')||pad.hold,softLow:autoLow&&!pad.low&&!down('low')&&!pressed.has('low'),low:autoLow||down('low')||pressed.has('low')||pad.low,sprint:!autoLow&&(drive.fast||down('sprint')||pad.sprint),act:pressed.has('act'),dodge:pressed.has('dodge'),salto:pressed.has('salto'),do:pressed.has('do'),doHold:down('do')||!!pad.do,grip:pressed.has('grip'),gripHold:down('grip')||!!pad.grip};
 // On the roof race one key does everything one can do there: paint, climb the ladder, board the train.
 if(!free&&(r.do||r.grip&&(P.mode==='hang'||tagNear()<0)))r.act=true;
 pressed.clear();return r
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
 txt('area',(demo?'DEMO　':practice?'ÜBUNG　':'0'+(p.cp+1)+' / 08　')+stops[p.cp][2]);txt('art','✦ '+bits(p.paint)+'/3');txt('stars','Dosen '+bits(p.coins));txt('timer',fmt(p.time+p.penalty));hint13(cue(p));txt('state',clips[p.k][0]+'　'+(p.mode?visualSpeed:hypot(p.vx,p.v)).toFixed(1)+' m/s'+(p.chain>1?'　×'+p.chain:''));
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
 let c=cos(actor.root.rotation.y),s=sin(actor.root.rotation.y),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);
 return g?g.y-P.y:null
}
function draw(dt=0){
 let play=mode==='game'||mode==='place',studio=mode==='studio',k=play?P.k:studio?$('anim').value:'pose',portrait=camera.aspect<=1;
 seen26=play;actor.root.visible=true;world.env.visible=play&&!free;if(town)town.root.visible=free;
 if(free&&play){
  // Spraying a field of the open wall: the simulation only knows that the figure stands there.
  const work=night&&working15(P);if(work)k='spray';
  let phase=work?night.ticks*H/1.5:writing?writing.t:['idle','hide'].includes(k)?P.t/clips[k][1]:P.mode==='ink'&&k!=='run'?sprayPhase():P.phase;
  actor.pose(k,phase,clamp(P.t/clips[k][1]),dt,k==='spray'&&P.mark?.site!=null?P.mark.dir:0);actor.root.position.set(P.x,P.y,-P.s);actor.root.rotation.y=heading15(actor,P,dt);carry15(actor,P,dt,writing||mode==='place'?null:sight15(P,dt));actor.footing12(P,dt,ground12);actor.grip11(P,dt);hopPose16(actor,P);swimPose16(actor,P);wirePose16(actor,P);pipePose17(actor,P);barPose17(actor,P);mantlePose18(actor,P);dealPose18(actor,P);saltoPose27(actor,P);wireView16(dt);
  townCam(dt);view15(camera);animateGold13();if(writing||mode==='place')focusArt();else showFinal7(dt);raceHud();townHud();exact12(trailHud9);hud10();camera.updateProjectionMatrix();town.update(dt);drawWires16();drawPipes17();drawCloths17(dt);drawDeals18(dt);dealHud18();drawWater16(dt);paint13();return
 }
 let u=studio?(at/clips[k][1])%1:play?clamp(P.t/clips[k][1]):clock/2.4;
 let phase=writing?writing.t:play?(['idle','hide','spray'].includes(k)?P.t/clips[k][1]:P.phase):u;
 actor.pose(k,phase,u,dt);actor.root.position.set(play?P.x:0,play?P.y:0,play?-P.s:-3);actor.root.rotation.y=play?heading15(actor,P,dt):studio?look:-.79;if(play){carry15(actor,P,dt);actor.grip11(P,dt)}else if(studio)show16(actor,k,u);
 if(play){camFollow(dt);if(writing||mode==='place')focusArt();hud();dealHud18()}else{
  let f=studio?3.25:portrait?4.37:2.88,shift=studio?0:portrait?.056*camera.aspect*f:.205*camera.aspect*f*.96;
  camera.fov=50;camera.position.set(-shift,studio?1.07:portrait?1.52:1.08,-3+f);camera.lookAt(-shift,studio?1.04:portrait?.07:1.03,-3);
 }
 world.showLanding(play&&predict?exact12(()=>forecast(heldInput)):null);camera.updateProjectionMatrix();world.update(clock,actor,play,k);paint13()
}
// Nothing on the screen changes for a moment: the figure stands, nobody touches anything, no patrol walks by.
const calm15={yaw:0,pitch:0,time:0};
function still15(){return calm15.time>.6}
function settle15(dt){
 const s=calm15,i=heldInput||{};
 s.time=yaw===s.yaw&&pitch===s.pitch&&P.k==='idle'&&!P.mode&&!i.x&&!i.z&&!i.jump&&!night&&!writing&&P.show<=0?s.time+dt:0;s.yaw=yaw;s.pitch=pitch
}
/** Behind a dialog the picture stands still. A new size empties the canvas, so the same view is painted once more: no time, no step, no new pose. */
function still26(){
 if(!repaint||document.hidden||probe13.busy)return;
 if(seen26)paint13();else draw(0)
}
function frame(ms){
 requestAnimationFrame(frame);if(!due13(ms)&&!repaint)return;const gap=last?(ms-last)/1000:0;let dt=clamp(gap,0,.125);last=ms;
 if(inkQueue.length&&!document.hidden)drawQueue(8);
 let pad=padInput(dt);if(mode==='game'&&!writing){aimStick(dt);followStep13(dt);if(free)view21(dt)}if(!['studio','game','home'].includes(mode)||document.hidden){rest13(dt);still26();return}
 if(mode==='game'){
  if(!free&&(waitFor||checkGate())){
   if(repaint)draw(0);
   return
  }
  acc+=dt;
  while(acc+1e-10>=H){
   if(checkGate())break;
   if(demo&&frameNo>=guide.length){takeOver();say('Lauf beendet · Training aktiv');break}
   heldInput=demo?guide[frameNo++]:night?.view?{}:sample(pad);
   if(free&&P.race?.id===2&&!manual22(P.race))heldInput=drive21(P.race,heldInput);
   if(writing){glide.at=null;if(!free&&P.moving)P.time=++P.ticks*H;acc-=H;if(heldInput.low&&!heldInput.softLow||heldInput.jump){endWriting(false);break}if(night)tick10();if(!writing)break;writeTick(H);if(!writing)break;continue}
   mark12();let ox=P.x,oy=P.y,os=P.s;if(free){let from=P.launch;exploreStep(heldInput);jolt23();raceStep(heldInput,from);tick10()}else step(heldInput);if(mode!=='game'){acc=0;return}visualSpeed=hypot(P.x-ox,P.y-oy,P.s-os)/H;acc-=H;
   if(P.done){draw(dt);finish();return}
   if(checkGate())break
  }
 }
 if(mode==='studio'){at+=dt*(half?.5:1);if(spin)look+=dt*.73}
 if(mode==='game'){settle15(dt);if(gap>0&&gap<1)tally15(gap)}const skip=adapt(dt);if(mode==='game'&&free&&!night&&!P.race&&!writing)learnTick13(dt);
 clock+=dt;
 if(mode!=='game'){draw(dt);return}
 foley12();if(skip&&!repaint)return;
 if(writing){soft23.p=null;draw(dt)}else between12(acc,()=>draw(dt),dt)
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
  getPrefs();menuIcons();learnStart13(menu13());
  chooseRenderer();recall13();window.addEventListener('resize',resize);await document.fonts.load('24px Display');world=city(scene);
  canvas3.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;unfocus();chooseRenderer();fresh12();if(mode==='pause')say('CPU-Grafik aktiv')});
  canvas3.addEventListener('webglcontextrestored',()=>{lost=false;shades13.at=null;fresh12();chooseRenderer()});
  draw();requestAnimationFrame(frame);setTimeout(warm13,500);setTimeout(idle14,700)
 }catch(e){$('fail').hidden=false;console.error(e)}
}
init()
