// Metric coordinates. s is distance along the quay, z = -s.
const decks=[
 [0,-6,14,10,0],[0,16.5,28,10,.25],[0,28,39,10,3.55],
 [0,39,49,.87,3.55,'beam'],[-3.85,40.25,43.12,2.22,3.87],[-3.85,44.8,47.96,2.22,4.14],
 [0,49,63,10,3.55],[0,66,77,10,3.12],[-3.3,79.25,84.6,2.7,3.38],
 [0,87,99,10,3.12],[3.6,100.55,103.16,2.2,3.32],[3.6,104.74,107.05,2.2,3.22],
 [0,108,122,10,3.12],[0,125.7,145,13,1.55]
];
const stops=[[1,0,'Neon Skyline','Über die Dächer'],[24,.25,'A-Hood','An die Kante'],[34,3.55,'Inselsteg','Über dem Fluss'],[51,3.55,'Transit Lab','Am Sensor vorbei'],[69,3.12,'Urban Quarter','An der Wand'],[91,3.12,'Kranbrücke','Über die Stange'],[112,3.12,'Harbor District','Zum letzten Bild'],[131,1.55,'Metro','Die Nachtlinie']];
const tags=[[22,.25,-1,'Farbe'],[72,3.12,1,'Mut'],[115,3.12,-1,'Wildstyle']];
const stars=[[0,6,1],[0,15,1.3],[0,26,1.1],[0,44,4.48],[-3.85,46,5.2],[0,59,4.26],[-3.3,81,4.36],[1.66,82,5],[0,103,4.78],[3.6,105.55,4.08],[0,123.5,4.44],[0,131,2.46]];
function floor(x,s,eps=.085){
  // Highest surface wins where adjacent support margins overlap.
  let best;
  for(let j=0;j<decks.length;j++){const d=decks[j];if(abs(d[0]-x)<=d[3]*.5+eps&&s>=d[1]-eps&&s<=d[2]+eps&&(!best||d[4]>best[4]))best=d}
  return best
}
const H=1/120,rad=.285;
const blank=()=>({x:0,s:1,y:0,vx:0,v:0,vy:0,face:PI,k:'idle',phase:0,t:0,ground:true,coy:.10,buffer:0,cool:0,land:0,slide:0,hush:0,lock:0,dash:0,low:false,wall:0,block:0,mode:'',age:0,cp:0,paint:0,coins:0,falls:0,time:0,ticks:0,marks:[],chainS:-10,chain:0,chainT:0,best:0,penalty:0,alert:0,done:false,moving:false,notice:'',show:0});
let P=blank(),assist=true,practice=false,events=()=>{};
const bits=v=>v.toString(2).split('1').length-1;
/** The one edge of the roof race, seen as a house with a flat roof without eaves. */
const yard14={h:{x:0,z:-38,w:60,d:20,Y:0,edgeY:3.55,rise:0},nx:0,nz:1,ang:0,u:0,l:4.7,over:0};
function say(s,d=1.3){P.notice=s;P.show=d}
function move(k){if(P.k!==k){P.k=k;P.t=0}}
function score(q){
 if(['land','dodge','slide','hang'].includes(q)&&P.s-P.chainS<1.15){events(q);return}
 P.chainS=max(P.s,P.chainS);P.chain++;P.best=max(P.best,P.chain);P.chainT=3.4;events(q)}
function startAt(i=0){P=blank();P.cp=i;P.paint=practice?(i>=7?7:i>=5?3:i>=1?1:0):0;respawn(false)}
function respawn(fall=true){
 const p=P,[s,y]=stops[p.cp];
 P={...blank(),s,y,paint:p.paint,coins:p.coins,cp:p.cp,time:p.time,ticks:p.ticks,marks:p.marks,moving:p.moving,best:p.best,falls:p.falls+Number(fall),penalty:p.penalty+(fall?2:0)};
 if(fall){say('Zurück am Checkpoint   +2 s');events('reset')}
}
function action(k,d,tx,ty,ts){
 Object.assign(P,{mode:k,age:0,dur:d,fx:P.x,fy:P.y,fs:P.s,tx,ty,ts,vx:0,vy:0,v:0,ground:false,buffer:0,coy:0,slide:0,hush:0,dash:0,low:false,land:0,soft17:0,lift17:false,eave17:null});move(k)
}
function tagNear(){return tags.findIndex(([s,y,a],i)=>!(P.paint>>i&1)&&hypot(P.s-s,P.x-3.22*a)<=3.78&&abs(P.y-y)<.14)}
function step(i){
 let p=P;if(p.done)return;
 let {x=0,z=0,jump=false,hold=false,sprint=false,low=false,act=false,dodge=false}=i;
 let mag=hypot(x,z);if(mag>1){x/=mag;z/=mag}
 if(mag>.000001||jump||act||dodge)p.moving=true;
 if(p.moving)p.time=++p.ticks*H;
 for(let a of ['show','cool','lock','land','slide','dash','chainT','wall','block','buffer'])p[a]=max(0,p[a]-H);
 if(!p.chainT)p.chain=0;
 p.t+=H;if(jump)p.buffer=.13;
 if(p.mode){
  let k=p.mode;p.age+=H;let u=clamp(p.age/p.dur),e=smooth(u);
  if(k==='hang'){
   p.x=clamp(p.x+x*H*2.25,-4.68,4.68);p.shimmy11=!!x&&abs(p.x)<4.68;p.phase+=abs(x)*H/.63;
   if(low){p.mode='';p.ledge=null;p.block=.4;p.s-=.06;p.v=-1;p.vy=-1;move('air')}
   else if(jump||act||z>.4&&p.age>.22)action('pull',.55,p.x,3.55,28.65);
   return
  }
  if(k==='rail'){
   p.phase+=H*abs(z)*1.5625;p.s=clamp(p.s+z*H*3.45,98.9,108.18);p.x=.355;p.y=3.42;
   if(p.s>=108.15||jump||low||z<-.5&&p.s<=98.92){p.mode='';p.block=.32;p.face=PI;p.v=z*5;p.vy=low?0:jump?6.3:1;p.buffer=0;move('air');score('rail')}
   return
  }
  if(k==='spray'){
   if(low||jump){
    p.mode='';p.ground=true;p.coy=.1;p.buffer=0;p.face=PI;move('idle');say('Spray abgebrochen');return
   }
   let go=clamp(u/.39);e=smooth(go);p.face=p.tx<0?-PI/2:PI/2;
   if(go<1){move('run');p.phase+=H/.46}else move('spray')
  }
  else p.face=PI;
  p.x=mix(p.fx,p.tx,e);p.s=mix(p.fs,p.ts,k==='vault'?u:k==='pull'||k==='climb'?smooth(clamp((u-.72)/.28)):e);
  p.y=mix(p.fy,p.ty,k==='climb'||k==='pull'?smooth(clamp(u/.8)):e)+(k==='vault'?1.16*sin(PI*u):0);
  if(k==='climb'){p.x=mix(p.fx,0,smooth(clamp(u/.23)));p.s=mix(p.fs,27.59,smooth(clamp(u/.19)))+.99*smooth(clamp((u-.72)/.28));p.y=mix(p.fy,p.ty,smooth(clamp((u-.12)/.7)));p.phase+=H/.70}
  if(k==='subway')p.phase+=H/.8;
  if(u>=1){
   p.mode='';p.ground=true;p.coy=.10;score(k);
   if(k==='spray'){p.paint|=1<<p.tag;say(tags[p.tag][3]+'   '+bits(p.paint)+' / 3');p.face=PI}
   if(k==='subway'){p.done=true;p.marks=p.marks.slice();p.marks[8]=p.time+p.penalty;return}
   if(k==='vault')p.v=7.9;
   move('idle')
  }return
 }
 if(act&&p.ground){
  let n=tagNear();
  if(n>=0){let [s,y,a]=tags[n];p.tag=n;action('spray',1.32,3.22*a,y,s);return}
  if(p.s>25.5&&p.s<28&&abs(p.x)<1.3){p.ledge=null;action('climb',1.47,0,3.55,28.68);return}
  if(p.s>136.6&&abs(p.x)<1.92){
   if(p.paint===7){action('subway',.8,0,1.71,141.55);return}
   let missed=tags.findIndex((_,i)=>!(p.paint>>i&1));p.cp=[0,4,6][missed];respawn(false);say('Fehlendes Bild   '+tags[missed][3]);return
  }
 }
 const tunnel=abs(p.s-55)<1.16;
 if(low&&!i.softLow&&p.ground&&!p.low&&hypot(p.vx,p.v)>4&&!p.cool){p.slide=.46;p.cool=.62;score('slide')}
 p.low=low||p.slide>0||tunnel&&p.low;
 if(dodge&&p.ground&&!p.cool&&!p.low){p.dash=.19;p.cool=.49;p.vx=(abs(x)>.17?Math.sign(x):p.x>0?-1:1)*9.2;p.v*=.45;score('dodge')}
 let beam=p.ground&&floor(p.x,p.s)?.[5]==='beam',speed=p.low?2.65:beam?3.95:sprint?8.9:5.35;
 if(assist&&p.ground&&p.s>36.25&&p.s<49&&abs(p.x)<1.51&&abs(x)<.28&&z>.24)x=clamp(-p.x*3/speed,-.68,.68);
 if(p.ground)p.coy=.10;else p.coy=max(0,p.coy-H);
 if(!p.dash&&!p.lock){
  let accel=p.ground?(mag<.05?51:42):mag>.05?16:3.3;
  if(p.slide){speed=8;accel=6}
  let dx=x*speed-p.vx,dz=z*speed-p.v,f=min(1,H*accel/max(.001,hypot(dx,dz)));p.vx+=dx*f;p.v+=dz*f
 }
 if(!p.dash&&hypot(p.vx,p.v)>.17){let a=Math.atan2(p.vx,-p.v)-p.face;p.face+=Math.atan2(sin(a),cos(a))*min(1,H*28)}
 if(p.buffer&&!tunnel){
  if(p.coy>0){
   p.vy=8.4;p.ground=false;p.coy=p.buffer=p.slide=p.land=0;p.low=false;move('takeoff');events('jump')
  }else if(p.wall>0&&!p.block){
   p.vy=8.3;p.vx=-5.7;p.v=8.55;p.lock=.17;p.block=.43;p.wall=p.buffer=0;move('kick');score('kick')
  }
 }
 if(!hold&&p.vy>4.35&&p.k!=='kick')p.vy=max(4.35,p.vy-58*H);
 let ox=p.x,os=p.s,oy=p.y;
 p.x+=p.vx*H;p.s+=p.v*H;
 if(p.s>7.38&&p.s<8.62&&abs(p.x)<3.2&&p.y<.88&&oy<.88){
  if(p.ground&&!p.low&&os<=7.38&&(p.v>5.9||sprint&&z>.55)){action('vault',.36,p.x,0,10.16);return}
  if(os<=7.38||os>=8.62){p.s=os;p.v=0}else{p.x=ox;p.vx=0}
 }
 if(!p.low&&abs(p.s-55)<1.16&&p.y>1.6){p.s=os;p.v=0}
 if(p.s>27.69&&p.s<28&&p.y<3.55&&abs(p.x)<5.25&&os<=27.69){
  p.s=27.69;p.v=0;
 }
 if(p.s>=27.68&&p.s<28&&p.y<3.55&&p.y>1.77&&!p.block&&abs(p.x)<4.82&&z>.1){
  p.y=1.985;p.s=27.68;p.face=PI;p.ledge=yard14;action('hang',1,p.x,p.y,p.s);score('hang');return
 }
 if(p.s>75.7&&p.s<87.2&&p.x>1.69&&p.x<2.9&&p.y<7.5){
  if(ox<=1.7){p.x=1.69;p.vx=0}else if(ox>=2.89){p.x=2.9;p.vx=0}else{p.s=os;p.v=0}
 }
 if(!p.ground&&p.s>75.6&&p.s<87.15&&p.x>=1.25&&p.x<=1.70&&p.y>2.85&&!p.block&&z>.13&&sprint){
  if(p.k!=='wall')events('wall');p.wall=.11;p.x=1.68;p.v=9.45;p.vx=0;p.vy=max(p.vy,-.54)
 }
 if(!p.block&&!p.ground&&abs(p.x)<.89&&p.s>=98.75&&p.s<101.15&&p.y>3.45&&p.v>0){action('rail',1,.355,3.42,108.2);p.face=-PI/2;p.x=.355;p.y=3.42;move('rail');return}
 for(let [s,y,a] of tags)if(abs(p.s-s)<4.28&&a*p.x>3.64&&p.y>y-1){
   if(abs(os-s)>=4.28){p.s=os;p.v=0}else{p.x=a*3.64;p.vx=0}
 }
 if(p.s>140.1){p.s=140.1;p.v=0}
 let d=floor(p.x,p.s),fy=d?d[4]:-100;
 if(fy>p.y+.00001){
  let side=floor(ox,p.s);
  if(side&&side[4]>p.y+.00001){p.s=os;p.v=0}else{p.x=ox;p.vx=0}
  d=floor(p.x,p.s);fy=d?d[4]:-100
 }
 if(p.s>=7.38&&p.s<=8.62&&abs(p.x)<=3.2)fy=.88;
 if(p.ground&&fy<p.y-.00001)p.ground=false;
 if(!p.ground){p.vy-=H*(p.vy>0?20.2:23.5);p.y+=p.vy*H}
 if(p.y<=fy+.001&&oy>=fy-.01&&p.vy<=0){
  if(!p.ground){p.land=.16;score('land')}
  p.y=fy;p.ground=true;p.vy=0;p.wall=0
 }
 if(p.y< -2.7){respawn();return}
 if(p.s>57&&p.s<61.35&&p.y>=3.5&&abs(p.x)<5&&!p.low){p.alert+=H*3.2;if(p.alert>=1){respawn();say('Sensor ausgelöst  ·  Geduckt bleiben   +2 s',2);return}}
 else p.alert=max(0,p.alert-H*2);
 if(p.ground&&abs(p.x)<5)for(let j=p.cp+1;j<stops.length;j++)if(p.s>=stops[j][0]&&abs(p.y-stops[j][1])<.02){p.cp=j;if(p.marks[j]===undefined){p.marks=p.marks.slice();p.marks[j]=p.time+p.penalty}events('cp')}
 for(let [j,[xx,ss,yy]] of stars.entries())if(!(p.coins>>j&1)&&hypot(p.x-xx,p.s-ss,p.y+.84-yy)<1.08){p.coins|=1<<j;score('star')}
 let v=hypot(p.vx,p.v);
 move(!p.ground?p.wall?'wall':p.k==='kick'&&p.t<.32?'kick':p.vy>5.9?'takeoff':'air':p.slide?'slide':p.dash?'dodge':p.low?v>.23?'sneak':'hide':p.land?'land':beam?'balance':v>6?'run':v>.22?'walk':'idle');
 p.phase+=v*H/(p.k==='run'||p.k==='wall'?4.04:p.low?2.41:p.k==='balance'?3.37:3.49)
}

// Counterfactual landing. Reuse the real collision solver on a detached state without audio or HUD writes.
function forecast(input){
 if(P.ground||P.mode||P.wall>0||P.done||P.y < -2.15)return null;
 const live=P,notify=events;
 try{
  P={...live};events=()=>{};
  let held={...input,jump:false,act:false,dodge:false};
  for(let j=1;j<=168;j++){
   step(held);
   if(P.falls!==live.falls||P.mode||P.wall||P.done)return null;
   if(P.ground)return {x:P.x,s:P.s,y:P.y,ticks:j}
  }
  return null
 }finally{P=live;events=notify}
}
