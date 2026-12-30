// Sound from noise and filters, no samples. The figure sounds as loud as the patrols hear it: both read loud10().
// Every cue also has a picture or a text, so the game plays the same in silence.
let volume=1,rig=null,landed=false;
// During a call the clock of the context stands still. Sounds added then would all start at once afterwards.
const deaf12=()=>!sound||!audioCtx||audioCtx.state==='interrupted';
// Measured against the usual loudness on phones, the whole mix was about 20 dB too low. The limiter catches the peaks.
const loud14=3.4;
const volumes12={'0.5':'Leise','1':'Normal','1.6':'Laut'};
// Band centre, width, length, strength and body of one footfall.
const grounds12={
 Weg:[760,.7,.055,1,1],Dach:[1650,1.5,.045,1.1,.5],Steg:[330,2.4,.09,1.25,1.1],Insel:[2500,.45,.1,.62,.5],Zimmer:[250,1.4,.075,1.2,1],
 Bank:[430,2.2,.075,1.2,.8],Mauer:[900,.9,.05,1,.7],'Geländer':[2300,8,.1,1.9,.3],Balkon:[620,1.2,.06,1,.9],Markise:[420,.7,.12,.6,.7],Absatz:[900,.9,.05,1,.7]
};
/** Everything one context needs. Tests pass an offline context. */
function rig12(ctx){
 let out=ctx.createGain(),limit=ctx.createDynamicsCompressor(),noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=noise.getChannelData(0),seed=1938;
 for(let i=0;i<d.length;i++)d[i]=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
 out.gain.value=volume*loud14;limit.threshold.value=-9;limit.ratio.value=14;limit.attack.value=.001;out.connect(limit);
 // The limiter lets the first thousandth of a hard hit through. A bent line behind it rounds that off instead of clipping it.
 const bend=ctx.createWaveShaper(),line=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i-512)/512*2,a=abs(x);line[i]=a<.6?x:Math.sign(x)*(.6+.36*Math.tanh((a-.6)/.36))}
 bend.curve=line;const half=ctx.createGain();half.gain.value=.5;limit.connect(half);half.connect(bend);bend.connect(ctx.destination);
 let b={ctx,out,noise,turn:0,loops:{}};
 for(let [name,type,f,q] of [['river','bandpass',520,.35],['city','lowpass',150,.5],['air','bandpass',880,.6],['can','highpass',3600,.7]]){
  let s=ctx.createBufferSource(),w=ctx.createBiquadFilter(),g=ctx.createGain();
  s.buffer=noise;s.loop=true;w.type=type;w.frequency.value=f;w.Q.value=q;g.gain.value=0;
  s.connect(w);w.connect(g);g.connect(out);s.start(0,b.turn+=.31);b.loops[name]={g,level:0}
 }
 return b
}
function rigNow(){return rig&&rig.ctx===audioCtx?rig:rig=rig12(audioCtx)}
function burst12(b,t,type,f,q,level,length,pan=0){
 let c=b.ctx,s=c.createBufferSource(),w=c.createBiquadFilter(),g=c.createGain(),end=g;
 s.buffer=b.noise;w.type=type;w.frequency.value=f;w.Q.value=q;b.turn=(b.turn+.137)%1.4;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.004+length);
 if(pan&&c.createStereoPanner){end=c.createStereoPanner();end.pan.value=pan;g.connect(end)}
 s.connect(w);w.connect(g);end.connect(b.out);s.start(t,b.turn,length+.03)
}
/** Short signals. Small loudspeakers give nothing back below about 400 Hz, so every low sweep has a partner above. */
function cue14(k){
 if(deaf12())return;const b=rigNow(),t=b.ctx.currentTime,air=(f,level,length)=>burst12(b,t,'bandpass',f,.8,level,length);
 if(k==='jump'||k==='kick'){ping(185,.11,400,.045);ping(555,.1,1200,.045);air(1500,.07,.07)}
 else if(k==='dodge'){ping(99,.16,45,.045);air(1050,.18,.15)}
 else if(k==='slide'){ping(99,.16,45,.043);air(1500,.6*level12(6.8),.36)}
 else if(k==='reset'){ping(210,.31,56,.036);ping(840,.31,224,.04)}
 else if(k==='flow'){const n=min(9,P.flow?.n||1);ping(420+70*n,.12,640+90*n,.068);ping(840+140*n,.09,1280+180*n,.014)}
 else if(k==='star'){ping(740,.15,1360,.066);ping(1480,.2,2040,.032,.07)}
 else if(k==='spot'){duck14(b);ping(659,.12,659,.085);ping(988,.12,988,.085,.13);ping(1319,.24,1319,.08,.26)}
 else if(k==='free'){ping(988,.12,988,.05);ping(740,.14,740,.05,.13);ping(587,.26,587,.05,.27)}
 else if(k==='splash'){burst12(b,t,'lowpass',900,.5,.5,.42);air(2400,.32,.5);air(700,.3,.28)}
 else if(k==='bounce'){ping(165,.2,430,.06);ping(495,.16,1290,.04);air(620,.3,.2)}
 else if(k==='grab'){ping(1480,.07,1175,.045);air(3200,.12,.09)}
 else if(k==='drop')air(1300,.06,.08);
 else if(k==='throw')air(1900,.10,.16);
 else if(k==='clank'){ping(1870,.16,1720,.05);ping(2790,.11,2640,.028);air(4200,.22,.05)}
 else if(k==='tick'){ping(2350,.07,2240,.026);air(4600,.09,.03)}
 else if(k==='bin'){ping(410,.22,360,.06);ping(1240,.16,1130,.035);air(1500,.26,.10)}
 else if(k==='bell'){ping(784,.42,784,.055);ping(1568,.2,1568,.012);ping(622,.6,622,.055,.32);ping(1244,.3,1244,.012,.32)}
 else if(k==='switch'){air(3400,.16,.025);ping(1250,.04,900,.03)}
 else if(k==='talk'){for(const [i,f] of [330,415,370].entries())ping(f,.07,f*1.12,.030,i*.085)}
 else if(k==='cp'||k==='spray'){ping(495,.19,880,.06);ping(990,.16,1760,.016)}
}
/** One footfall: the ground's own band and a dull body. */
function tread12(b,t,ground,level,pan=0){
 let [f,q,length,strength,body]=grounds12[ground]||grounds12.Dach;
 burst12(b,t,'bandpass',f*(.94+.12*b.turn),q,level*strength,length,pan);
 burst12(b,t,'lowpass',170,.6,level*body*1.3,length*1.5,pan)
}
/** Hearing distance of the patrols in metres to loudness. */
function level12(metres){return .5*clamp(metres/8.2)**.75}
function aim12(b,name,level,pace=.25){
 let l=b.loops[name];if(level===l.level||level&&abs(level-l.level)<.002)return;
 l.level=level;l.g.gain.setTargetAtTime(level,b.ctx.currentTime,pace)
}
const heard12={p:null,step:0,at:0,guards:[]};
/** Once per frame while the game runs: footfalls, landing, can, river, wind and the patrols' own steps. */
function foley12(){
 if(deaf12()){landed=false;return}
 let b=rigNow(),p=P,h=heard12,t=audioCtx.currentTime,run=p.k==='run'||p.k==='wall';
 let step=Math.floor(p.phase*2+(run?0:.5)),ground=p.surface||'Dach';
 if(h.p!==p){h.p=p;h.step=step;h.guards=[]}
 if(landed){landed=false;tread12(b,t,ground,level12(p.hush?2:5.9));ping(130,.13,38,p.hush?.02:.08)}
 if(step!==h.step){
  h.step=step;
  if(p.mode==='swim'){if(p.crawl>.3){burst12(b,t,'bandpass',1150+300*b.turn,.7,.10+.10*p.crawl,.22);burst12(b,t,'lowpass',480,.6,.11,.16)}}
  else if(p.mode==='pipe'){if(p.pipe.v>-3.6){const n=1150+260*b.turn;burst12(b,t,'bandpass',n,5,.16,.09);burst12(b,t,'lowpass',240,.7,.09,.07)}}
  else if((run||['walk','sneak','balance'].includes(p.k))&&t-h.at>.1){h.at=t;tread12(b,t,ground,level12(run?8.2:loud10(p)))}
 }
 aim12(b,'can',p.mode==='wire'?.012+.02*clamp(hypot(p.vx,p.v)/14):p.mode==='pipe'?.030*clamp((-p.pipe.v-3)/5):p.mode==='ink'&&p.age>=p.lead||p.mode==='spray'&&p.k==='spray'||night&&working15(p)?.021:0,.03);
 aim12(b,'air',p.mode==='wire'?.02+.05*clamp(hypot(p.vx,p.v)/14):p.mode==='swim'?0:p.ground?p.surface==='Dach'?.012:0:.06*clamp(-p.vy/17),.12);
 let z=-p.s,bank=free?max(0,abs(p.x-town.map.flow(z))-town.map.half(z)):14;
 aim12(b,'river',.045*Math.exp(-bank/21));aim12(b,'city',.055);music14(b,t);
 if(!night)return;
 night.guards.forEach((g,i)=>{
  let n=Math.floor(g.phase/PI),q=h.guards[i]??={n,alert:false},dx=g.x-p.x,dz=g.z+p.s,d=hypot(dx,dz),alert=!!(g.watch&&g.level>.19);
  if(n!==q.n){q.n=n;if(d<16)tread12(b,t,'Weg',.34*(1-d/16)**2,.8*clamp((dx*cos(yaw)+dz*sin(yaw))/max(1,d),-1,1))}
  // The call in two notes up, the all clear in two notes down, the arrival of the message as a short trill.
  const call=!!g.call,order=!!g.order;
  if(call&&!q.call){duck14(b);ping(988,.1,988,.075);ping(1319,.16,1319,.066,.12)}
  if(!call&&q.call&&!night.guards.some(o=>o.order)){ping(740,.1,740,.055);ping(494,.2,494,.055,.12)}
  if(order&&!q.order)ping(1175,.22,1480,.07);
  q.call=call;q.order=order;
  if(alert&&!q.alert){duck14(b);ping(587,.13,784,.07);ping(1174,.13,1568,.035)}
  q.alert=alert
 })
}
/** Leaving the game: fade out, then let the audio device sleep. */
function quiet12(){
 if(!audioCtx)return;
 if(rig){for(let name in rig.loops)aim12(rig,name,0,.05);music14(rig,rig.ctx.currentTime,false)}
 setTimeout(()=>{if(mode!=='game')audioCtx.suspend().catch(()=>{})},450)
}
// No look at the state: right after suspend() it can still say running.
function wake12(){if(sound&&audioCtx)audioCtx.resume().catch(()=>{})}
let silent12=0;
/** Every tap and key. A call, Siri or another app can stop the sound while the game stays visible, and phones let only a
 *  gesture start it again. A context that stays stuck for three seconds is replaced. */
function rouse12(){
 if(!sound||mode!=='game')return;
 if(audioCtx?.state==='running'){silent12=0;return}
 let now=performance.now();
 if(audioCtx&&silent12&&now-silent12>3000){audioCtx.close().catch(()=>{});audioCtx=null;silent12=0}
 silent12||=now;unlock()
}
function setVolume12(v){volume=v;if(rig)rig.out.gain.setTargetAtTime(v*loud14,rig.ctx.currentTime,.03)}
