// Keeps the picture fluid. A ladder leads from the full picture down to the cheapest one, each rung lighter than the one above.
// The browser tells no load, only when it shows the next picture. So every step is a trial: it is measured and taken back if it does not hold.
const rungs13={
 2:[[2,1],[2,.875],[2,.75],[1,.75],[1,.625],[0,.75],[0,.625]],
 1:[[1,1],[1,.875],[1,.75],[1,.625],[0,.75],[0,.625]],
 0:[[0,1],[0,.875],[0,.75],[0,.625]]
};
const paceKey='dv.aareplay.pace.13';
let rate13='auto',showRate13=false,rung13=0,patience=4;
const pace13={list:[],time:0,wait:.25,frames:0,good:0,raised:false,seen:[],jump:-1,sure:false,cap:0,hold:0,tries:0,again:0,floor:0,top:0,dark:0,losses:0,idle:0,now:0,screen:null,doubt:false,skip:0,gaps:[],rest:0};
/** Light, shadows and glow need WebGL 2 on the graphics card. */
function canLight13(){return !!renderer&&!renderer.isCPU&&renderer.capabilities.isWebGL2}
/** What the automatic may choose from. A fixed option leaves only the other half of the ladder. */
function ladder13(){
 const size=prefQuality==='auto',best=!canLight13()?0:effects==='auto'?(mobile?1:2):-1;
 if(best<0){const e=Number(effects);return size?rungs13[0].map(([,q])=>[e,q]):[[e,1]]}
 return size?rungs13[best]:Array.from({length:best+1},(_,i)=>[best-i,1])
}
/** 0 off, 1 light and shadows, 2 also glow. */
function level13(){
 if(!canLight13())return 0;
 if(effects!=='auto')return Number(effects);
 const l=ladder13();return l[min(rung13,l.length-1)][0]
}
function setRung13(r){
 const l=ladder13(),p=pace13;rung13=clamp(r,0,l.length-1);dyn=l[rung13][1];
 p.list.length=0;p.time=p.good=p.frames=0;p.wait=.25;fitBuffer();
 // The next visit starts where this one worked, instead of stuttering through the same search again.
 try{localStorage.setItem(paceKey,JSON.stringify([l.length,rung13]))}catch{}
}
/** New options or another renderer: start over from the full picture. */
function fresh12(){Object.assign(pace13,{raised:false,seen:[],jump:-1,sure:false,cap:0,hold:0,tries:0,again:0,floor:0,top:0,dark:0,losses:0,idle:0,screen:null,doubt:false,skip:0,gaps:[],rest:0});patience=4;setRung13(0)}
function recall13(){
 try{const v=JSON.parse(localStorage.getItem(paceKey)||'null'),n=ladder13().length;if(Array.isArray(v)&&v[0]===n&&Number.isInteger(v[1])&&v[1]>0&&v[1]<n)setRung13(v[1])}catch{}
}
/** Phones stop at about 60 pictures a second. More would only cost heat, and heat costs speed. */
function due13(ms){const gap=rate13==='30'?29:rate13==='auto'&&mobile?10.4:0;return !last||ms<last||ms-last>=gap}
function limit13(){const p=pace13;return max(p.cap*1.12,renderer?.isCPU||rate13==='30'?.045:.0217)}
/** Behind a dialog nothing is drawn. There the display shows its own pace, and with it that saving power is over. */
function rest13(dt){
 const p=pace13;if(!p.cap||dt<=0||document.hidden)return;
 p.idle=p.cap<.036&&dt<p.cap*.7?p.idle+1:0;
 if(p.idle>20){p.cap=p.idle=p.tries=0;p.sure=false}
}
/**
 * The display's own pace shows only while nothing is drawn. So a few pictures are left out: once when a slow pace is accepted,
 * to learn whether the display or the drawing is slow, and later only while the figure and the view stand still, where nobody sees it.
 * As soon as the display runs faster again, the search for the best picture starts at once instead of after minutes.
 */
const quiet15=()=>typeof still15==='function'&&still15();
function peek15(dt){
 const p=pace13;
 if(!p.skip){
  if(!p.cap||p.cap>=.036||p.screen===false||(p.rest-=dt)>0||p.screen!==null&&!quiet15())return false;
  p.skip=5;p.gaps=[];return true
 }
 // The first gap still belongs to the last picture that was drawn.
 p.gaps.push(dt);if(--p.skip)return true;
 const gap=p.gaps.slice(1).sort((a,b)=>a-b)[1],slow=gap>p.cap*.7;p.rest=4;p.list.length=0;p.time=0;p.wait=.1;p.frames=0;
 // Somebody who never stands still gets the smaller picture tried every two minutes. If the drawing itself is slow although the pace
 // was just accepted, the display may have changed in the middle of the search. One more look, soon.
 if(p.screen===null){p.screen=slow;p.again=min(p.again,slow?120:p.doubt?1e4:4);p.doubt=!slow}
 else if(!slow){p.cap=p.idle=p.tries=0;p.sure=false;p.screen=null}
 return false
}
/**
 * One rung or more down, but the smallest picture is tried before a light goes off. Shadows that come and go would be worse than none: whenever the light goes off, for whatever reason,
 * it stays off for a while, 45 seconds at first, then ten minutes, then half an hour. After that it gets another chance.
 */
function lower13(n){
 const l=ladder13(),p=pace13,from=l[rung13][0];let to=rung13+1;
 while(--n>0&&to+1<l.length&&l[to+1][0]===from)to++;
 const light=l[to][0];
 if(light<from){p.top=l.findIndex(r=>r[0]===light);p.dark=[45,600,1800][min(2,p.losses++)]}
 setRung13(to)
}
/**
 * Looks at three quarters of a second at a time. The slowest quarter of the pictures may drop out, more than that counts as slow.
 * No rung helps against a display that saves power at 30 pictures a second, or against a busy processor. Then the picture goes
 * back up to the best rung that was no slower, and that pace is accepted for a while.
 * Returns true when this picture should be left out.
 */
function adapt(dt){
 if(mode!=='game'||dt<=0||document.hidden)return false;
 const p=pace13;if(peek15(dt))return true;
 if(p.wait>0||p.frames<2){p.wait-=dt;p.frames++;return false}
 p.list.push(dt);p.time+=dt;
 if(p.time<.75||p.list.length<6)return false;
 const s=p.list.sort((a,b)=>a-b),at=f=>s[min(s.length-1,s.length*f|0)],pace=at(.75),even=at(.9)-at(.1)<.003,spent=p.time;
 p.list=[];p.time=0;p.now=pace;
 const l=ladder13(),end=l.length-1;if(!end)return false;
 if(p.top&&(p.dark-=spent)<=0)p.top=0;
 if(pace>limit13()){
  p.good=0;
  if(p.raised){
   // That rung does not hold. Wait longer before the next try.
   p.raised=false;patience=min(90,patience*2);lower13(1);return false
  }
  if(rung13<(p.floor||end)){
   p.seen[rung13]=pace;
   // Even steps of 33 ms are either the display itself or a card that just misses every second picture. One look at the lowest rung tells.
   if(even&&pace>.030&&pace<.036&&!p.sure){p.jump=rung13;p.sure=true;setRung13(end)}
   // 33 ms on a display with 60 pictures may mean 17 as well as 33 ms of work. So one rung at a time there.
   else lower13(pace<.036?1:clamp(Math.round(pace/limit13()),1,3));
   return false
  }
  // Nothing helped, so the light was not to blame either.
  p.cap=pace;p.hold=20*2**min(4,p.tries);p.again=60*2**min(3,p.tries++);p.floor=0;p.jump=-1;if(p.top){p.top=p.dark=0;p.losses--}const r=p.seen.findIndex(t=>t*.85<pace);p.seen=[];if(r>=0)setRung13(r);p.screen=null;p.rest=.3;
  return false
 }
 // Clearly faster than the accepted pace: whatever held it back is gone. Look again, less often each time.
 if(p.cap&&(p.hold-=spent)<=0&&pace<p.cap*.85)p.cap=0;
 if(p.cap&&pace>limit13()/1.12*.85&&pace>.0217&&(p.again-=spent)<=0){
  // Or it is gone and does not show, because this rung is too slow by itself. A smaller picture tells, the light stays on meanwhile.
  let r=rung13;while(r<end&&l[r+1][0]===l[rung13][0])r++;
  if(r>rung13){p.cap=0;p.floor=r;p.seen=[];p.seen[rung13]=pace;p.jump=rung13;setRung13(r);return false}
  p.again=60
 }
 if(p.jump>=0){const r=p.jump+1;p.jump=-1;p.floor=0;rung13=r-1;lower13(1);return false}
 p.seen=[];p.good+=spent;
 if(rung13>p.top&&p.good>=patience){if(p.raised)patience=4;setRung13(rung13-1);p.raised=true}
 return false
}

// What the game itself measured while somebody played. A short test cannot show a phone that gets warm.
const run15={ms:new Uint32Array(126),time:0,level:[0,0,0],moves:0,rung:-1};
function tally15(dt){
 const r=run15;r.ms[min(125,Math.round(dt*1000))]++;r.time+=dt;r.level[level13()]+=dt;
 if(r.rung!==rung13){if(r.rung>=0)r.moves++;r.rung=rung13}
}
// Device test. Between two pictures the browser waits for the display, so the frame rate hides how much room is left.
// Reading one pixel back forces the graphics card to finish first. That gives the real time for one picture.
const probe13={busy:false,level:0,text:''};
const lightNames13=['Ohne Effekte','Licht und Schatten','Alles mit Leuchten'];
const mid13=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
function cardName13(){
 if(renderer.isCPU)return 'CPU';
 const gl=gpu.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');
 return String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).slice(0,90)+(canLight13()?' · WebGL 2':' · WebGL 1')
}
/** The highest level that leaves a quarter of the 16.7 ms for the game itself. -1: none, the resolution has to give way. */
function advice13(ms){let best=-1;ms.forEach((t,i)=>{if(t<=12)best=i});return best}
/** What takes the time: the pixels, or everything that does not depend on them. full, half: milliseconds with whole and half edges. */
function choke16(full,half){const fill=clamp((full-half)/.75/max(.01,full));return {fill,kind:fill>.6?'Bildpunkte':fill<.4?'Stadt und Aufrufe':'beides etwa gleich'}}
async function measure13(tell=()=>{}){
 const q=probe13,info=renderer.info,top=[],load=[],tick=()=>new Promise(r=>requestAnimationFrame(r)),alive=()=>mode==='probe'&&!document.hidden&&q.run===run,gaps=[],ms=[];
 const kept=rung13,run=q.run=(q.run||0)+1,cpuDraw=renderer.isCPU,gl=cpuDraw?null:gpu.getContext(),px=new Uint8Array(4);
 tell('Schirm …');
 for(let i=0,t=await tick();i<24;i++){const n=await tick();gaps.push(n-t);t=n;if(!alive())return null}
 // One picture is several passes: shadows, city, glow. The counters have to add them up.
 q.busy=true;const keptSize=dyn;dyn=1;fitBuffer();if(!cpuDraw)info.autoReset=false;
 try{
  // The last round draws the richest picture once more with half the edges. That shows what holds the device back.
  const rounds=canLight13()?3:1;let half=0;
  for(let j=0;j<=rounds;j++){
   const level=min(j,rounds-1),small=j===rounds;if(small){dyn=.5;fitBuffer()}
   q.level=level;tell(small?'Halbe Auflösung …':lightNames13[level]+' …');const t=[];
   for(let i=0;i<16;i++){
    await tick();if(!alive())return null;
    if(!cpuDraw)info.reset();const a=performance.now();paint13();gl?.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    if(i>3)t.push(performance.now()-a)
   }
   if(small){half=mid13(t);break}
   ms.push(mid13(t));top.push(Math.max(...t));load.push([info.render.triangles,info.render.calls])
  }
  dyn=1;fitBuffer();return {ms,top,load,half,textures:info.memory?.textures||0,hz:Math.round(1000/mid13(gaps)),w:renderer.domElement.width,h:renderer.domElement.height,card:cardName13()}
 }finally{
  // Pressed twice: the second run waits for its display times and has not touched anything yet.
  q.busy=false;if(!cpuDraw)info.autoReset=true;dyn=keptSize;rung13=kept;fitBuffer();repaint=true
 }
}
