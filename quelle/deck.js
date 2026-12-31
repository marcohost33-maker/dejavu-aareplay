// The deck around the picture: start menu, vital signs, compass, flow meter, map, following camera, floating stick.
let followCam=true,viewPad=true,buzz=true,bigUi=false;
const canBuzz=typeof navigator.vibrate==='function';
function buzz13(k){
 if(!canBuzz||!buzz||!mobile||mode!=='game')return;
 const ms={land:12,kick:18,star:[14,40,22],flow:14,slide:10}[k];if(ms)try{navigator.vibrate(ms)}catch{}
}
function name13(v){const e=$('way9');if(e.getAttribute('aria-label')!==v)e.setAttribute('aria-label',v)}
function set13(id,v){const e=$(id);if(e.textContent!==v)e.textContent=v}
/** Text with key caps. Built from nodes, never from markup. */
const caps13=new Set(['WASD','Shift','Leertaste',...'ECMFTRGV']),padCaps13=new Set(['RT','LT','A','B','X','Kreuz']);
/** The name of a control on whatever is in use: finger, keyboard or gamepad. */
function key13(touch,key,pad){return padTalk13?pad:mobile?touch:key}
function hint13(msg){
 const e=$('hint');if(e.dataset.msg===msg)return;e.dataset.msg=msg;
 // Whole words only. No lookbehind here: Safari before 16.4 would refuse the entire script.
 e.replaceChildren(...msg.split(/([A-Za-zÀ-ÿ]+)/).map(s=>{
  if(!(padTalk13?padCaps13:caps13).has(s)||mobile&&!padTalk13)return document.createTextNode(s);const k=document.createElement('kbd');k.textContent=s;return k}))
}

// Menu. The state is only read here, the city does not have to exist yet.
function peek13(){
 let gates=0,seen=0,cans=0;
 if(town){gates=scoreWalls();seen=visits.size;cans=count13()}
 else{
  try{const v=JSON.parse(rawSave(book)||'null');gates=new Set((Array.isArray(v?.marks)?v.marks:[]).map(m=>m?.site).filter(s=>Number.isInteger(s)&&s>=0&&s<4)).size;seen=Array.isArray(v?.visits)?min(found16.length,v.visits.length):0}catch{}
  try{const v=JSON.parse(rawSave(flowKey)||'null');if(countsOk13(v))cans=bits(v.cans)}catch{}
 }
 return {gates,seen,cans}
}
function menu13(){
 const {gates,seen,cans}=peek13();let art=print19;
 if(!town)try{art=readPrint19(JSON.parse(rawSave(book)||'{}'))}catch{}
 const known=gates+seen+cans>0||art.on||art.n>0;readRecord();
 set13('playName13',known?'Weiterspielen':'Stadt erkunden');
 set13('stand13',art.on||art.n===6?'Stadtkarte  ·  Sechs Farben  '+art.n+' / 6':known?gates+' / 4 Tore  ·  '+cans+' / 12 goldene Dosen':'Neu auf der Karte  ·  Sechs Farben');
 set13('tourNote13',gates===4?'Alle vier Tore fertig':gates+' von 4 Toren');
 set13('watchNote13',record?'Bestzeit '+fmt(record):'Zug über die Dächer');
 readNights14();set13('nightNote14',count14()?count14()+' von '+3*posts14.length+' Sternen':'Fünf Nächte');
 $('meter13').style.transform='scaleX('+(gates/4+cans/12+seen/found16.length)/3+')';return known
}

// Vital signs and compass in the city.
function vitals13(){
 const show=free&&mode==='game'&&!P.race;$('vitals13').hidden=!show;if(!show){$('flow13').hidden=true;return}
 $('life13').style.transform='scaleX('+bag.hp/life27.full+')';$('paint13').style.transform='scaleX('+bag.paint/12+')';
 const low=bag.hp<=life27.low?'low':bag.paint<=2?'dry':'';if($('vitals13').dataset.kind!==low)$('vitals13').dataset.kind=low;
 set13('lifeNum13',String(bag.hp));const life=bag.hp+' von '+life27.full+' Leben';if($('hp13').getAttribute('aria-label')!==life)$('hp13').setAttribute('aria-label',life);set13('paintNum13',String(bag.paint));
 const f=P.flow,on=!!f&&(f.n>1||f.end>0);$('flow13').hidden=!on;if(!on)return;
 const live=f.n>1;$('flow13').classList.toggle('over',!live);
 set13('flowNum13','×'+(live?f.n:f.shown));set13('flowName13',live?f.last:f.record?'Neuer Rekord':'Flow beendet');
 set13('flowGift13',live?(f.gift||f.points+' Punkte'):f.sum+' Punkte');
 $('flowBar13').style.transform='scaleX('+(live?clamp(f.t/flowTime13):0)+')'
}
/** Without a tour the compass leads to the next golden can, on foot as far as feet go. From there on it says what to do. */
function compass13(){
 const pos={x:P.x,z:-P.s,y:P.y},who=target19(),free19=!night&&!tour.active&&!P.race&&!writing&&mode==='game'&&P.mode!=='ink',c=who||(free19?gold23(pos):null),on=!!c&&free19;
 $('hud').classList.toggle('gold13',on);if(!on){nav20=null;return false}
 const n=route20(pos,c),there=!who&&there23(pos,n),path=n?.path||[],turn=there?null:path[0],wet=bank23(pos,c),down=wet||(!n||n.failed?down23(pos,c,n):null),gate=turn||down||there?null:gates23(part23(P.x,-P.s,P.y),part23(c.x,c.z,c.y)).find(g=>dist9(g,pos)>3),dir=turn||down||gate||c,air=dist9(c,pos);
 const left=turn?path.reduce((sum,p,i)=>sum+dist9(i?path[i-1]:pos,p),0):0,d=left||air;
 if(!who&&!n?.search)keep23(pos,left);
 const get=down&&(wet?'Ans Ufer':down.tip?tips23[down.tip]():down.pipe&&headPipe17(P)?tips23.kopf():'Erst hinunter');
 const note=who?aim18===who?'Farbe holen':down?get:turn?'Weg · '+(print19.n+1)+'/6':n?.search?'Suche …':gate?'Zur Brücke':'Luftlinie':
  there&&n.goal.tip?tips23[n.goal.tip]():turn?'Weg · '+count13()+' von 12':down?get:n?.search?'Suche …':n?.failed?gate?'Zur Brücke':'Luftlinie':c.y-P.y>1.6&&air<30?'Weiter oben':count13()+' von 12';
 $('way9').hidden=false;name13((who?who.name:'Goldene Dose')+', '+note+', '+(d<10?Math.ceil(d):'rund '+Math.round(d/10)*10)+' Meter. Blick ausrichten');
 set13('navName9',(who?who.name:'Goldene Dose')+'   '+Math.ceil(d)+' m');
 set13('navNote9',note);
 // The arrow is always there. While the way is searched it shows the next bridge or straight to the goal.
 $('needle9').hidden=air<1.5;$('needle9').style.transform='rotate('+(Math.atan2(dir.x-pos.x,pos.z-dir.z)-yaw)+'rad)';
 const h=compass13;h.dir=dir;h.p=P;h.to=c;if(h.at==null||P.time-h.at>.07||P.time<h.at||h.yaw!==yaw||h.turn!==turn||h.who!==c){
  map9(pos,{path,goal:c});h.at=P.time;h.yaw=yaw;h.turn=turn;h.who=c
 }
 return true
}
/** Turns the view to where the arrow points. */
function lookGold13(){
 const pos={x:P.x,z:-P.s,y:P.y},who=target19()||gold23(pos),n=current20(pos,who);
 const h=compass13,c=h.p===P&&h.to===who?h.dir:n?.path[0]||who;if(!c||tour.active||night||P.mode&&P.mode!=='swim')return false;
 yaw=Math.atan2(c.x-P.x,-P.s-c.z);pitch=.2;return true
}

// The camera swings behind the figure when nobody has looked around for a moment. Any look input stops it at once.
// Directions follow the view. In a race, in the air, on roofs and narrow edges it would bend the line somebody is holding, so it waits.
const follow13={yaw:0,pitch:0,idle:0};
const turn13=a=>Math.atan2(sin(a),cos(a));
function followStep13(dt){
 const f=follow13;
 const by=abs(turn13(yaw-f.yaw))+abs(pitch-f.pitch);if(by<.5)learn13.look+=by;
 if(abs(turn13(yaw-f.yaw))>1e-6||pitch!==f.pitch||viewOwner!==null||drag)f.idle=0;else f.idle+=dt;
 const v=hypot(P.vx,P.v);
 if(followCam&&free&&P.ground&&!P.mode&&!P.race&&P.surface!=='Dach'&&P.k!=='balance'&&!writing&&f.idle>1.1&&v>1.6){
  const d=turn13(Math.atan2(P.vx,P.v)-yaw),a=abs(d);
  // Running towards the camera is a choice, the view stays.
  if(a>.06&&a<2.2){
   const rate=(calm?.5:1.05)*min(1,a/.8)*clamp((f.idle-1.1)/.8)*min(1,v/5.35);
   yaw=turn13(yaw+Math.sign(d)*min(a,rate*dt))
  }
 }
 f.yaw=yaw;f.pitch=pitch
}

// Touch: the left stick comes to the thumb. The rest of the picture turns the camera.
function floatPad13(e){
 if(e.pointerType==='mouse'||!mobile||demo||mode!=='game'||owner!==null)return false;
 const left=mirror?e.clientX>innerWidth*.58:e.clientX<innerWidth*.42;
 if(!left||e.clientY<innerHeight*.34)return false;
 const pad=$('stick'),b=pad.getBoundingClientRect(),r=b.width/2;
 const x=clamp((e.clientX-r)/max(1,innerWidth-2*r))*max(0,innerWidth-2*r),y=clamp((e.clientY-r)/max(1,innerHeight-2*r))*max(0,innerHeight-2*r);
 pad.style.transform='translate('+(x-b.x)+'px,'+(y-b.y)+'px)';
 if(!pad.take13(e)){pad.style.transform='';return false}
 return true
}

// Map. Sharp on every screen, places can be tapped.
function drawMap13(){
 const cv=$('plan'),box=cv.getBoundingClientRect(),k=clamp(devicePixelRatio*max(320,box.width)/720,1,3),g=cv.getContext('2d'),m=town.map;
 cv.width=Math.round(720*k);cv.height=Math.round(680*k);g.scale(k,k);g.translate(360,340);g.scale(.89,.89);
 function band(center,width,lo=-388,hi=388){
  g.beginPath();for(let z=lo;z<=hi;z+=2)g.lineTo(center(z)-width(z),z);
  for(let z=hi;z>=lo;z-=2)g.lineTo(center(z)+width(z),z);g.closePath()
 }
 g.fillStyle='#1b2a3a';g.fillRect(-405,-384,810,768);
 for(let i=0;i<340;i++){const t=m.trees[i%m.trees.length];if(i>=m.trees.length)break;g.fillStyle='#27563f';g.beginPath();g.arc(t.x,t.z,5.5,0,TAU);g.fill()}
 g.fillStyle='#1c6c9e';band(m.flow,m.half);g.fill();g.strokeStyle='#5ad8f0';g.lineWidth=1.6;g.stroke();
 g.save();band(m.flow,m.half);g.clip();g.strokeStyle='#ffffff1c';g.lineWidth=2;
 for(let z=-380;z<380;z+=17){const x=m.flow(z)+m.half(z)*.8*sin(z*2.3);g.beginPath();g.moveTo(x-13,z);g.quadraticCurveTo(x,z-5,x+13,z);g.stroke()}
 g.restore();
 g.fillStyle='#3f8f63';band(m.islandCenter,m.islandWidth,-195,195);g.fill();
 g.lineCap='round';g.strokeStyle='#cdb9d8';g.lineWidth=5;
 for(let a of [-1,1]){g.beginPath();for(let z=-388;z<=388;z+=4)g.lineTo(m.flow(z)+a*(m.half(z)+35),z);g.stroke()}
 g.fillStyle='#3d7d49';g.fillRect(201,-293,110,62);g.strokeStyle='#ffffffb0';g.lineWidth=1.5;g.strokeRect(214,-284,84,44);
 g.fillStyle='#8a7350';g.fillRect(-297,196,142,98);
 for(let h of [...m.homes,...m.solids.slice(0,13)]){
  const x=h.x-h.w/2,z=h.z-h.d/2;g.fillStyle='#e8876a';g.fillRect(x,z,h.w/2,h.d);g.fillStyle='#b95a5c';g.fillRect(h.x,z,h.w/2,h.d)
 }
 // The open wall, as long as it really is.
 g.strokeStyle='#ff9d5c';g.lineWidth=5;g.beginPath();g.moveTo(...beside15(-wall15.half,0));g.lineTo(...beside15(wall15.half,0));g.stroke();
 g.fillStyle='#fff2c2';for(let h of m.spans13)g.fillRect(h.a,h.z-3,h.b-h.a,6);
 // Cables, thick at the upper end.
 for(const w of cables16){g.strokeStyle='#ffd23a';g.lineWidth=2.4;g.setLineDash([7,4]);g.beginPath();g.moveTo(w.a[0],w.a[2]);g.lineTo(w.b[0],w.b[2]);g.stroke();g.setLineDash([]);g.fillStyle='#0e0a24';g.beginPath();g.arc(w.a[0],w.a[2],6,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.arc(w.a[0],w.a[2],3.6,0,TAU);g.fill()}
 // Bars and awnings, larger than they are so that they can be found.
 g.lineCap='round';for(const b of bars17){const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;g.beginPath();g.moveTo(x-b.ax*7,z-b.az*7);g.lineTo(x+b.ax*7,z+b.az*7);g.strokeStyle='#0e0a24';g.lineWidth=7;g.stroke();g.strokeStyle='#ff9ad0';g.lineWidth=3.6;g.stroke()}
 for(const c of cloths17){g.fillStyle='#0e0a24';g.fillRect(c.x-5.5,c.z-5.5,11,11);g.fillStyle='#7ff0e0';g.fillRect(c.x-4,c.z-4,8,8)}
 for(let a of marks){if(a.site!=null)continue;g.fillStyle=a.color;g.fillRect(a.x-4,a.z-4,8,8)}
 g.textAlign='center';g.textBaseline='middle';
 const pin=(x,z,r,fill,text,ink)=>{g.fillStyle='#0e0a24';g.beginPath();g.arc(x,z,r+3,0,TAU);g.fill();g.fillStyle=fill;g.beginPath();g.arc(x,z,r,0,TAU);g.fill();g.fillStyle=ink;g.font=r*1.45+'px Display';g.fillText(text,x,z+1)};
 for(let c of cans13)if(!(deeds.cans&1<<c.i)){g.fillStyle='#0e0a24';g.beginPath();g.arc(c.x,c.z,8,0,TAU);g.fill();g.fillStyle='#ffd23a';g.beginPath();g.arc(c.x,c.z,5.5,0,TAU);g.fill()}
 for(let [i,[n,x,z]] of districts.entries())pin(x,z,13,'#ffe341',String(i+1),'#130b23');
 for(let i=0;i<4;i++){const a=sitePos(i),ok=marks.some(k=>k.site===i);pin(a.x+a.n*20,a.z,11,ok?'#8dffb4':'#ff6cb0',ok?'✓':'T','#130b23')}
 const who=target19(),can=who||night||tour.active?null:gold23({x:P.x,z:-P.s,y:P.y});
 if(who||can){
  const path=current20({x:P.x,z:-P.s},who||can)?.path;
  g.save();g.lineJoin='round';g.beginPath();g.moveTo(P.x,-P.s);
  if(path?.length){
   for(const p of path)g.lineTo(p.x,p.z);
   g.strokeStyle='#110e2d';g.lineWidth=8;g.stroke();g.strokeStyle='#33f9ff';g.lineWidth=4
  }else{const to=who||can;g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([4,6]);g.lineTo(to.x,to.z)}
  g.stroke();g.restore();if(who)pin(who.x,who.z,12,'#80ffe0',who.name[0],'#130b23')
 }
 g.save();g.translate(P.x,-P.s);g.rotate(yaw);g.beginPath();g.moveTo(0,-19);g.lineTo(-12,13);g.lineTo(0,7);g.lineTo(12,13);g.closePath();g.fillStyle='#19f4ff';g.strokeStyle='#130b23';g.lineWidth=5;g.stroke();g.fill();g.restore()
}
function tapMap13(e){
 const cv=$('plan'),b=cv.getBoundingClientRect(),k=min(b.width/720,b.height/680);
 const x=((e.clientX-b.x-b.width/2)/k)/.89,z=((e.clientY-b.y-b.height/2)/k)/.89;
 let best=null,d=max(20,24/k);const who=target19();if(who&&hypot(who.x-x,who.z-z)<16){sheet19();return}
 for(let [i,[n,X,Z]] of districts.entries()){const q=hypot(X-x,Z-z);if(q<d){d=q;best=()=>enterTown(i)}}
 for(let i=0;i<4;i++){const a=sitePos(i),q=hypot(a.x+a.n*20-x,a.z-z);if(q<d){d=q;best=()=>enterTown(10+i)}}
 best?.()
}
