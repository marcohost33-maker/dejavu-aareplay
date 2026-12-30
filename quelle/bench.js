// Device check: picture, touch and pen, controller, sound. Every part is optional and has its own page, one text sums them
// up. What only a real device knows is asked or counted here, not guessed. Nothing leaves the device by itself.
const parts15=['Bild','Berühren','Controller','Ton'];
const check15={part:0,pic:null,touch:null,pad:null,ear:null};

/** Milliseconds that this share of all pictures needed at most. */
function share15(list,f){let n=list.reduce((a,b)=>a+b,0)*f;for(let i=0;i<list.length;i++)if((n-=list[i])<=0)return i;return list.length-1}

/** Counts what a finger, a pen or a mouse reports. e: one pointer event, now: the time it reached the game. */
function feel15(t,e,now){
 const s=t[e.pointerType]??={n:0,on:new Map(),most:0,span:0,steps:0,wait:[],lost:0,lo:1,hi:0,press:new Set(),flat:null,steep:null};
 if(e.type==='lostpointercapture'||e.type==='pointercancel'){if(s.on.delete(e.pointerId))s.lost++;return s}
 if(e.type==='pointerup'){s.on.delete(e.pointerId);return s}
 // Several reports can come in one event. Older browsers give them no time of their own.
 let list=e.getCoalescedEvents?.()||[];if(!list.length||!list.every(p=>p.timeStamp>0))list=[e];
 for(const p of list){
  const was=s.on.get(e.pointerId),gap=p.timeStamp-was;s.n++;
  if(was!==undefined&&gap>0&&gap<100){s.span+=gap;s.steps++}
  s.on.set(e.pointerId,max(was??0,p.timeStamp));
  if(e.pointerType==='pen'){
   if(p.pressure>0){s.lo=min(s.lo,p.pressure);s.hi=max(s.hi,p.pressure);if(s.press.size<4096)s.press.add(p.pressure)}
   const a=lean15(p);if(a!==null){s.flat=min(s.flat??9,a);s.steep=max(s.steep??0,a)}
  }
 }
 s.most=max(s.most,s.on.size);
 if(now>=e.timeStamp&&now-e.timeStamp<1000&&s.wait.length<2000)s.wait.push(now-e.timeStamp);
 return s
}
const rate15=s=>s.steps?Math.round(1000*s.steps/s.span):0;
/** One look at a controller. Drift is what the sticks report while nobody touches them. */
function grip15(t,g,now=performance.now()){
 if(t.detached||t.index!==g.index||t.id!==g.id||!t.down)Object.assign(t,{index:g.index,detached:false,id:g.id,std:g.mapping==='standard',axes:g.axes.length,keys:g.buttons.length,rest:null,reach:0,now:null,down:new Set()});
 g.buttons.forEach((b,i)=>{if(b.pressed)t.down.add(i)});
 const out=[0,2].map(i=>hypot(g.axes[i]||0,g.axes[i+1]||0));t.reach=max(t.reach,...out);
 // On its way out and back a stick passes every value. It rests where it stays the same for a while.
 const axes=[0,1,2,3].map(i=>g.axes[i]||0);
 if(!t.now||now<t.lastSample||now-t.lastSample>160||axes.some((v,i)=>abs(v-t.now[i])>.02)||max(...out)>=.4){t.now=axes;t.since=now}
 else if(now-t.since>400)t.rest=max(t.rest??0,...out);
 t.lastSample=now;t.live=out;
 return t
}
const tones15=[['Tief',120],['Halbtief',300],['Mitte',800],['Hoch',2500],['Schritte',0],['Funkruf',0]];
function sound15(i){
 unlock();if(!sound||!audioCtx)return false;
 const b=rigNow(),c=b.ctx,t=c.currentTime+.06,f=tones15[i][1];
 if(f){
  const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.05);g.gain.setValueAtTime(.06,t+.8);g.gain.linearRampToValueAtTime(0,t+.95);
  o.connect(g);g.connect(b.out);o.start(t);o.stop(t+1)
 }else if(i===4)for(let k=0;k<4;k++)tread12(b,t+k*.35,'Weg',level12(k<2?2:5.9));
 else{ping(988,.1,988,.075,.06);ping(1319,.16,1319,.066,.18)}
 return true
}

const de15=(x,n=1)=>x.toFixed(n).replace('.',','),big15=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
/** Everything known so far, one line each. */
function report13(c=check15){
 const list=[document.title.split(' · ')[0]+' · Gerätetest','Browser: '+navigator.userAgent.replace(/^Mozilla\/5\.0 /,'').slice(0,170)],r=c.pic;
 if(r){
  const n=advice13(r.ms);
  list.push('Grafik: '+r.card,'Bild: '+r.w+' × '+r.h+' · Schirm '+innerWidth+' × '+innerHeight+' × '+(+devicePixelRatio.toFixed(2))+' · '+r.hz+' Bilder/s',
   ...r.ms.map((t,i)=>lightNames13[i]+': '+de15(t)+' ms je Bild, höchstens '+de15(r.top[i])+' · '+big15(r.load[i][0])+' Dreiecke · '+big15(r.load[i][1])+' Aufrufe'),
   ...(r.half?['Engpass: '+choke16(r.ms.at(-1),r.half).kind+' · '+de15(r.half)+' statt '+de15(r.ms.at(-1))+' ms mit halber Auflösung']:[]),
   'Stadt: '+de15(built15.ms/1000)+' s Aufbau, längster Schritt '+Math.round(built15.long)+' ms · '+r.textures+' Texturen',
   'Empfehlung: '+(n<0?'Adaptive Auflösung, Effekte aus':lightNames13[n]),
   'Automatik im Spiel: '+lightNames13[level13()]+' · Auflösung '+Math.round(dyn*100)+' %'+(pace13.now?' · '+Math.round(1/pace13.now)+' Bilder/s':''))
 }
 const g=run15,frames=g.ms.reduce((a,b)=>a+b,0);
 if(g.time>10)list.push('Gespielt: '+fmt(g.time).slice(0,-3)+' · '+Math.round(frames/g.time)+' Bilder/s · 95 % unter '+(share15(g.ms,.95)+1)+' ms, 99 % unter '+(share15(g.ms,.99)+1)+' ms · '+g.level.map((t,i)=>lightNames13[i]+' '+Math.round(100*t/g.time)+' %').join(', ')+' · '+g.moves+' Wechsel');
 for(const [k,name] of [['touch','Finger'],['pen','Stift'],['mouse','Maus']]){
  const s=c.touch?.[k];if(!s)continue;
  list.push(name+': '+(k==='touch'?s.most+' gleichzeitig (Gerät nennt '+navigator.maxTouchPoints+') · ':'')+(rate15(s)?rate15(s)+' Meldungen/s · ':'')+(s.wait.length?de15(mid13(s.wait))+' ms bis zum Spiel':'')+(s.lost?' · '+s.lost+' × vom System abgebrochen':'')+
   (k==='pen'?' · Druck '+(s.press.size?de15(s.lo,2)+' bis '+de15(s.hi,2)+' in '+s.press.size+' Stufen':'keiner')+' · Winkel '+(s.flat===null?'keiner':Math.round(s.flat*180/PI)+'° bis '+Math.round(s.steep*180/PI)+'°'):''))
 }
 const p=c.pad;if(p?.id)list.push('Controller: '+p.id.slice(0,80)+(p.detached?' (getrennt)':'')+' · '+(p.std?'Belegung erkannt':'Belegung unbekannt')+' · '+p.down.size+' von '+p.keys+' Tasten gedrückt · Stick bis '+de15(p.reach,2)+', in Ruhe '+(p.rest===null?'–':de15(p.rest,2)));
 const e=c.ear;if(e?.played.size){
  const say=f=>[...e.played].filter(f).sort((a,b)=>a-b).map(i=>tones15[i][0]+(tones15[i][1]?' '+tones15[i][1]+' Hz':'')).join(', ')||'nichts',a=audioCtx;
  list.push('Ton: '+big15(a.sampleRate)+' Hz · Verzögerung '+Math.round(1000*((a.baseLatency||0)+(a.outputLatency||0)))+' ms · gehört: '+say(i=>e.heard.has(i))+' · nicht gehört: '+say(i=>!e.heard.has(i)))
 }
 return list
}
async function copy13(text,button){
 let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch{}
 if(!ok){const s=getSelection(),r=document.createRange();r.selectNodeContents($('probeText13'));s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch{}}
 button.textContent=ok?'Kopiert':'Markiert · bitte kopieren'
}
/** The window. It opens with the picture where there is a city to measure, otherwise with the touch page. */
function deviceTest13(){
 const c=check15,inTown=free&&!!town;
 dialog('probe','Gerätetest','<div id="check15" role="group" aria-label="Was geprüft wird">'+parts15.map(n=>'<button type="button" aria-pressed="false">'+n+'</button>').join('')+'</div><p id="probeNow13" role="status"></p><div id="pane15"></div><pre id="probeText13" tabindex="0" role="region" aria-label="Ergebnis" hidden></pre><p class="weiter">Jeder Teil ist freiwillig. Das Ergebnis bleibt auf diesem Gerät, bis du es selbst weitergibst.</p>',
  [['Kopieren',()=>copy13(probe13.text,copy)],['Nochmals',()=>{c[['pic','touch','pad','ear'][c.part]]=null;show(c.part)}],['Zurück',back]]);
 const tabs=[...$('check15').children],[copy,again]=$('sheet').querySelectorAll('.choices button'),note=$('probeNow13'),pane=$('pane15'),out=$('probeText13');
 const tell=s=>{if(note.textContent!==s)note.textContent=s};
 function sum(){
  if(!out.isConnected)return;const lines=report13(),any=lines.length>2,text=lines.join('\n');
  out.hidden=!any;copy.disabled=!any;if(text!==probe13.text||out.textContent!==text){probe13.text=out.textContent=text;copy.textContent='Kopieren'}
  tabs.forEach((b,i)=>b.classList.toggle('done15',!![c.pic,c.touch&&Object.keys(c.touch).length,c.pad?.id,c.ear?.played.size][i]))
 }
 const pages=[()=>{
  pane.innerHTML='<p>'+(inTown?'Gemessen wird an deinem Ort mit voller Auflösung.':'Das Bild misst der Test in der Stadt: Stadt erkunden, Pause, Optionen, Gerätetest.')+'</p>';again.disabled=true;
  if(!inTown){tell('Hier gibt es noch nichts zu messen.');return}
  if(c.pic){tell(report13().find(l=>l.startsWith('Empfehlung')));again.disabled=false;return}
  tell('Startet …');
  // Coming back to this page starts a new run and ends the old one, which then has nothing to say any more.
  const run=(probe13.run||0)+1;
  measure13(s=>{if(c.part===0&&note.isConnected&&run===probe13.run)tell(s)}).then(r=>{
   if(!note.isConnected)return;if(run!==probe13.run)return;if(r)c.pic=r;if(c.part===0){again.disabled=false;tell(r?report13().find(l=>l.startsWith('Empfehlung')):'Messung abgebrochen.')}
   sum();if(r&&c.part===0)copy.focus({preventScroll:true})
  },e=>{console.warn(e);if(note.isConnected&&c.part===0){tell('Messung nicht möglich.');again.disabled=false}})
 },()=>{
  pane.innerHTML='<canvas id="pad15" width="1200" height="420" role="img" aria-label="Feld zum Ausprobieren"></canvas>';again.disabled=false;
  const cv=$('pad15'),g=cv.getContext('2d'),t=c.touch??={},at=new Map(),tones=['#6ffff6','#ff7fb0','#daff61','#ffd23a','#a99cff'];for(const s of Object.values(t))s.on.clear();g.fillStyle='#130e27';g.fillRect(0,0,1200,420);g.lineCap='round';
  const words=()=>{const f=t.touch,p=t.pen;tell(p?'Stift erkannt'+(p.press.size>2?', Druck auch':'')+(p.flat!==null&&p.steep-p.flat>.1?', Neigung auch':'')+'. Drück fest und leicht, halt ihn steil und flach.':!f?'Leg drei Finger gleichzeitig auf und zieh. Mit Stift: fest, leicht, steil und flach.':f.most<3?f.most+' gleichzeitig. Leg drei Finger auf.':f.most+' gleichzeitig. Das genügt für Laufen, Blick und Sprung.')};
  const on=e=>{
   if(e.type!=='pointerdown'&&!at.has(e.pointerId))return;e.preventDefault();if(e.type==='pointerdown')try{cv.setPointerCapture(e.pointerId)}catch{}
   feel15(t,e,performance.now());const b=cv.getBoundingClientRect(),x=(e.clientX-b.x)/b.width*1200,y=(e.clientY-b.y)/b.height*420,o=at.get(e.pointerId);
   g.strokeStyle=g.fillStyle=tones[abs(e.pointerId)%5];g.lineWidth=e.pointerType==='pen'?48*pen15(e)/145:14;
   if(e.type==='pointerdown'){g.beginPath();g.arc(x,y,g.lineWidth*.8,0,TAU);g.fill()}else if(o&&e.type==='pointermove'){g.beginPath();g.moveTo(...o);g.lineTo(x,y);g.stroke()}
   if(e.type==='pointerup'||e.type==='pointercancel'||e.type==='lostpointercapture'){at.delete(e.pointerId);sum()}else at.set(e.pointerId,[x,y]);words()
  };
  for(const k of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,on);words()
 },()=>{
  pane.innerHTML='<p id="live15"></p>';again.disabled=false;const t=c.pad??={},live=$('live15');let next=0;
  (function look(){
   if(!live.isConnected||c.part!==2||mode!=='probe')return;
   let g;try{
    const list=Array.from(navigator.getGamepads?.()||[]).filter(v=>v?.connected);
    g=list.find(v=>slot19&&v.index===slot19.index&&v.id===slot19.id)||list.find(v=>v.mapping==='standard'&&sample20(v).active)||list.find(v=>v.mapping==='standard')||list[0]
   }catch{}
   // By the clock, not by pictures: on a slow device the words would lag behind.
   const now=performance.now();if(g)grip15(t,g,now);else if(t.id)t.detached=true;if(now>=next){next=now+200;
    tell(!g?'Verbinde einen Controller und drück eine Taste.':!t.std?'Erkannt, aber mit unbekannter Belegung. Das Spiel kann ihn nicht lesen.':(t.rest??0)>.17?'Erkannt. Ein Stick meldet in Ruhe mehr, als das Spiel überhört.':'Erkannt. Drück alle Tasten und dreh beide Sticks einmal ganz herum.');
    live.textContent=g?t.down.size+' von '+t.keys+' Tasten · Sticks '+t.live.map(v=>de15(v,2)).join(' und ')+' · Start-Taste geht zurück':'';sum()
   }
   requestAnimationFrame(look)
  })()
 },()=>{
  const e=c.ear??={played:new Set(),heard:new Set()};again.disabled=false;
  pane.innerHTML='<div id="ear15">'+tones15.map(([n,f],i)=>'<button type="button">'+n+(f?'<small>'+big15(f)+' Hz</small>':'')+'</button><label><input type="checkbox"'+(e.heard.has(i)?' checked':'')+(e.played.has(i)?'':' disabled')+'> gehört</label>').join('')+'</div>';
  const keys=[...pane.querySelectorAll('button')],boxes=[...pane.querySelectorAll('input')];
  tell(sound?'Tipp jeden Ton an und hak ab, was du hörst. Stummschalter und Lautstärke zuerst prüfen.':'Der Ton ist aus: Optionen, Ton & Spiel.');
  keys.forEach((b,i)=>{b.disabled=!sound;b.onclick=()=>{if(!sound15(i)){tell('Dieses Gerät gibt gerade keinen Ton her.');return}e.played.add(i);boxes[i].disabled=false;sum()}});
  boxes.forEach((b,i)=>b.onchange=()=>{e.heard[b.checked?'add':'delete'](i);sum()})
 }];
 function show(i){c.part=i;tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));pages[i]();sum()}
 tabs.forEach((b,i)=>b.onclick=()=>show(i));show(inTown?0:1);tabs[c.part].focus({preventScroll:true})
}
