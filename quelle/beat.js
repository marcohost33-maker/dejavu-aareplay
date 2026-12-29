// Music from a few oscillators and the noise of tone.js: no files, no network. It is off until somebody wants it, and
// nothing in the game depends on it. sheet14() writes one bar as plain data, play14() turns the notes into sound.
let music=false;
const beat14={bpm:88,swing:.14,ahead:.25,level:.11},sixteenth14=15/beat14.bpm;
// Bass note and four voices that move as little as possible from chord to chord (midi numbers, A minor).
const chords14={
 am:[45,[60,64,67,71]],f:[41,[60,64,67,69]],c:[48,[59,62,64,67]],g:[43,[59,62,64,69]],d:[50,[60,62,65,69]],e:[40,[59,62,64,68]]
};
const form14=['am','f','c','g', 'am','f','c','g', 'd','am','f','e', 'am','f','d','g'],scale14=[69,72,74,76,79,81,84];
const rhythms14=[[0,3,6,10],[0,6,8,14],[2,4,8,11],[0,4,7,12]];
/** Always the same number between 0 and 1 for the same place in the piece. */
const dice14=(a,b=0)=>{let x=Math.imul(a+17,374761393)+Math.imul(b+5,668265263);x=Math.imul(x^x>>>13,1274126177);return ((x^x>>>16)>>>0)/4294967296};
/** One bar: [voice, sixteenth, midi, length in sixteenths, loudness]. heat 0 stands, 1 walks, 2 runs, 3 flies. */
function sheet14(bar,mood='day',heat=0){
 const [root,voices]=chords14[form14[bar%16]],out=[],add=(...n)=>out.push(n);
 if(mood==='night'){
  // The steps of the patrols have to stay audible: no drums, no high hiss, only a dark carpet and few notes.
  for(const v of voices.slice(0,3))add('pad',0,v-12,16,.85);
  for(const s of heat>1?[0,2,4,6,8,10,12,14]:[0,8])add('bass',s,root,heat>1?1.4:5,heat>1?.6:.7);
  if(dice14(bar,3)<.55)add('bell',4+Math.floor(dice14(bar,4)*4)*2,voices[Math.floor(dice14(bar,5)*4)]+12,6,.5);
  return out
 }
 for(const v of voices)add('pad',0,v,16,1);
 // Broken chord, thinner while standing. It never plays the same bar twice in a row.
 for(let i=0;i<8;i++){const w=dice14(bar,20+i);if(w<(heat?.72:.46))add('bell',i*2,voices[(i*3+Math.floor(w*9))%4]+12,3,.34+.3*dice14(bar,40+i)-(i%2?.08:0))}
 if(heat>0){
  add('bass',0,root,5,1);add('bass',dice14(bar,1)<.5?7:6,root,2,.75);add('bass',10,root+(dice14(bar,2)<.6?12:7),3,.8);
  for(let i=0;i<8;i++)add('hat',i*2,0,1,(i%2?.9:.45)*(heat>1?1:.6))
 }
 if(heat>1){
  add('kick',0,0,2,1);add('kick',bar%2?10:7,0,2,.85);if(bar%4===3)add('kick',14,0,2,.6);
  add('snare',4,0,2,1);add('snare',12,0,2,1);if(dice14(bar,7)<.35)add('snare',15,0,1,.3)
 }
 if(heat>2){
  // A phrase of four bars: call, call, change, end. The next round of the form gets its own.
  const part=Math.floor(bar/4),turn=[0,0,1,2][bar%4],r=rhythms14[Math.floor(dice14(part,60)*4)];
  let at=2+Math.floor(dice14(part,61)*3);
  r.forEach((s,i)=>{
   if(turn===2&&i>1)return;
   at=clamp(at+[-1,1,1,-2,2,0][Math.floor(dice14(part*3+turn,62+i)*6)],0,6);
   // Strong beats land on a note of the chord.
   let n=scale14[at];if(s%8===0)n=scale14.reduce((a,b)=>voices.some(v=>(v-b)%12===0)&&abs(b-n)<abs(a-n)?b:a,99);
   if(n===99)n=scale14[at];if(root===40&&n%12===7)n++; // G sharp over E major
   add('lead',s,n,turn===2&&i===1?8:3,.8)
  })
 }
 return out
}
const hertz14=m=>440*2**((m-69)/12);
/** Own way out, so that a warning can push the music down for a moment. */
function band14(b){
 const c=b.ctx,bus=c.createGain(),duck=c.createGain(),echo=c.createDelay(1),back=c.createGain(),dull=c.createBiquadFilter(),soft=c.createBiquadFilter();
 bus.gain.value=0;bus.connect(duck);duck.connect(b.out);soft.type='lowpass';soft.frequency.value=1500;soft.Q.value=.3;soft.connect(bus);
 echo.delayTime.value=3*sixteenth14;back.gain.value=.3;dull.type='lowpass';dull.frequency.value=2300;
 echo.connect(dull);dull.connect(back);back.connect(echo);dull.connect(bus);
 return {bus,duck,echo,soft,time:-1,step:0,bar:0,heat:0,low:0,notes:null,on:false}
}
function tone14(b,to,type,f,t,length,level,attack=.005,detune=0){
 const c=b.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=detune;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack);g.gain.setTargetAtTime(0,t+max(attack,length*.45),length*.18);
 o.connect(g);for(const n of [to].flat())g.connect(n);o.start(t);o.stop(t+length*1.6+.05);return o
}
function hiss14(b,m,t,type,f,q,level,length){
 const c=b.ctx,s=c.createBufferSource(),w=c.createBiquadFilter(),g=c.createGain();s.buffer=b.noise;w.type=type;w.frequency.value=f;w.Q.value=q;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.002);g.gain.setTargetAtTime(0,t+.002,length*.3);
 s.connect(w);w.connect(g);g.connect(m.bus);s.start(t,(t*7.31)%1.5,length*2)
}
function play14(b,m,[voice,,note,len,loud],t){
 const f=hertz14(note),d=len*sixteenth14;
 if(voice==='pad'){for(const x of [-5,6])tone14(b,m.soft,'triangle',f,t,d,.030*loud,.35,x)}
 // Triangle for the body, an octave above it for small loudspeakers.
 else if(voice==='bass'){tone14(b,m.bus,'triangle',f,t,d,.075*loud,.01);tone14(b,m.bus,'sine',2*f,t,d*.8,.05*loud,.01);tone14(b,m.soft,'square',4*f,t,d*.5,.016*loud,.01)}
 else if(voice==='bell'){tone14(b,[m.bus,m.echo],'sine',f,t,d,.085*loud);tone14(b,m.bus,'sine',4*f,t,.07,.012*loud,.002)}
 else if(voice==='lead'){tone14(b,[m.soft,m.echo],'sawtooth',f,t,d,.05*loud,.012,-4);tone14(b,m.bus,'sine',f,t,d,.06*loud,.012,3)}
 else if(voice==='kick'){const o=tone14(b,m.bus,'sine',150,t,.22,.18*loud,.002);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+.11);hiss14(b,m,t,'bandpass',1700,1,.10*loud,.02)}
 else if(voice==='snare'){hiss14(b,m,t,'bandpass',1900,.8,.17*loud,.13);tone14(b,m.bus,'triangle',205,t,.08,.06*loud,.002)}
 else hiss14(b,m,t,'highpass',7200,.6,.06*loud,.035)
}
/** What the figure does decides how much of the band plays. It goes up with the next bar and comes down over two. */
function heat14(p){
 if(night)return night.guards.some(g=>g.watch&&g.level>.19||g.state==='search')?2:0;
 if(p.mode==='ink'||p.mode==='spray'||typeof writing!=='undefined'&&writing)return 0;
 const v=hypot(p.vx,p.v);return p.flow?.n>=3||p.race?3:v>6||!p.ground?2:v>1?1:0
}
/** Once per frame: hand over the notes of the next quarter second. After a long frame the missed ones are left out. */
function music14(b,t,want=music){
 if(!want&&!b.band)return;
 const m=b.band??=band14(b);
 if(want!==m.on){m.on=want;m.bus.gain.setTargetAtTime(want?beat14.level:0,t,want?.5:.09);if(want&&m.time<t)m.time=t+.08}
 if(!want)return;
 m.top=max(m.top??0,heat14(P));
 while(m.time<t+beat14.ahead){
  if(m.step===0){m.low=m.top<m.heat?m.low+1:0;if(m.top>m.heat)m.heat=m.top;else if(m.low>1){m.heat--;m.low=0}m.top=heat14(P);m.notes=sheet14(m.bar,night?'night':'day',m.heat)}
  if(m.time>=t-.01)for(const n of m.notes)if(n[1]===m.step)play14(b,m,n,m.time+(m.step%4===2?beat14.swing*sixteenth14:0)+(m.step%2?.5*beat14.swing*sixteenth14:0));
  m.time+=sixteenth14;if(++m.step===16){m.step=0;m.bar++}
 }
}
/** A warning first: the music steps back for a moment. */
function duck14(b,seconds=.7){
 if(!b.band)return;const g=b.band.duck.gain,t=b.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.32,t,.025);g.setTargetAtTime(1,t+seconds,.3)
}
