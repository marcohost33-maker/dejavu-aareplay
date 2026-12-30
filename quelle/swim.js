// Swimming in the Aare. Falling in used to cost life and put the figure back. In Bern people jump in on purpose.
// The river carries along: strongest in the middle of each arm, gentle at the banks, still at both ends of the map.
// top: the surface. sink: how deep the soles are when treading water. high: the highest edge one can climb out to.
const river16={top:.84,sink:1.14,calm:1.75,fast:3.1,pull:7.5,current:1.9,high:1.55,lift:42,damp:6.5};
/** Water to swim in: the river without the island, and without the low ends of the bridges. */
function wet16(x,z){
 const m=town.map;if(abs(x-m.flow(z))>=m.half(z)||m.inIsland(x,z))return false;
 const q=m.spanAt13(x,z);return !q||m.deck13(q,x,z)>1.7
}
/** Velocity of the water here, in metres per second. */
function drift16(x,z){
 const m=town.map,f=m.flow(z),bank=m.half(z)-abs(x-f),w=m.islandWidth(z),isle=w>1?abs(x-m.islandCenter(z))-w:99;
 const v=river16.current*smooth(clamp(min(bank,isle)/15))*clamp((338-abs(z))/45),t=(m.flow(z+1)-m.flow(z-1))/2,n=hypot(1,t);
 return {x:v*t/n,z:v/n}
}
/** The figure falls into the water. */
function dive16(p){
 const fall=max(0,-p.vy),head=p.y-river16.top>-3&&fall>12;
 if(typeof writing!=='undefined'&&writing)endWriting(false);
 Object.assign(p,{mode:'swim',age:0,dur:1,ground:false,surface:'Aare',low:false,slide:0,hush:0,wall:0,buffer:0,dash:0,launch:null,own:{x:p.vx*.45,z:-p.v*.45},vy:max(p.vy,-13),y:max(p.y,-1.1),crawl:0});
 move('swim');events('splash');splash16(p.x,-p.s,clamp(fall/14,.35,1.25));visit('Aareschwumm');if(head)p.dive16=true
}
function swimStep16(p,i){
 const r=river16,w=drift16(p.x,-p.s),o=p.own;let {x=0,z=0,sprint=false}=i,m=hypot(x,z);if(m>1){x/=m;z/=m;m=1}
 if((i.grip||i.gripHold&&p.ticks%6===0)&&p.age>.3&&typeof bank18==='function'&&bank18(p))return;
 const top=sprint&&m>.55?r.fast:r.calm,ax=x*top-o.x,az=-z*top-o.z,f=min(1,r.pull*(m>.05?1:.45)*H/max(.001,hypot(ax,az)));
 o.x+=ax*f;o.z+=az*f;
 // Up and down: the water carries, and a deep dive comes up again.
 p.vy+=((r.top-r.sink-p.y)*r.lift-p.vy*r.damp)*H;p.y+=p.vy*H;
 // Whoever got into something solid may leave it in every direction.
 const shut=blockTown(p.x,-p.s,p.y,1.35,.3),open=(X,Z)=>wet16(X,Z)&&(shut||!blockTown(X,Z,p.y,1.35,.3));
 let vx=o.x+w.x,vz=o.z+w.z,X=p.x+vx*H,Z=-p.s+vz*H;
 if(open(X,Z)){p.x=X;p.s=-Z}
 else{
  if(m>.3&&shore16(p,x,-z))return;
  // Below the end of a bridge there is no room to stand up. The figure moves out to the side of it.
  const q=m>.3&&town.map.spanAt13(p.x,-p.s);if(q)Z+=(-p.s<q.z?-1:1)*1.3*H;
  // Along the bank instead of into it.
  if(open(X,-p.s)&&abs(vx)>.05){p.x=X;o.z*=.9;vz=0}
  else if(open(p.x,Z)){p.s=-Z;o.x*=.9;vx=0}
  else{
   // Pushed against the bank by the current: slowly towards the middle of the arm.
   vx=vz=0;const c=town.map.flow(-p.s)>p.x?1:-1;for(const q of [c,-c])if(open(p.x+q*.05,-p.s)){p.x+=q*.5*H;break}o.x*=.8;o.z*=.8
  }
 }
 p.vx=vx;p.v=-vz;const own=hypot(o.x,o.z);
 if(own>.35)p.face+=wrap15(Math.atan2(o.x,o.z)-p.face)*.055;
 p.crawl=mix(p.crawl,smooth(clamp((own-.55)/.9)),.03);p.phase+=H*(.55+own*.42)/1.25;
 if(p.k!=='swim')move('swim')
}
/** Out of the water: towards x, z there has to be a bank to stand on. */
function shore16(p,x,z){
 const n=hypot(x,z)||1,r=river16;
 for(const far of [.75,1.05,1.4,.4]){
  const X=p.x+x/n*far,Z=-p.s+z/n*far;if(wet16(X,Z))continue;
  const g=townSurface(X,Z,r.top+r.high);
  if(!g||g.y>r.top+r.high||blockTown(X,Z,g.y,1.9))continue;
  const high=g.y-r.top>.55;
  action('shore',high?.62:.42,X,g.y,-Z);p.shore={high};p.face=Math.atan2(x,z);p.own=null;splash16(p.x+x/n*.2,-p.s+z/n*.2,.3);return true
 }
 return false
}
function shoreStep16(p){
 const u=clamp(p.age/p.dur),e=smooth(clamp((u-.28)/.72));
 p.x=mix(p.fx,p.tx,e);p.s=mix(p.fs,p.ts,e);p.y=mix(p.fy,p.ty,smooth(clamp(u/.72)))+(p.shore.high?.10*sin(PI*u):0);p.phase=u;p.vx=p.v=0;
 if(u<1)return;
 p.mode='';p.ground=true;p.coy=.1;p.land=.12;p.shore=null;p.vy=0;move('land');events('land');drip16.t=2.6
}
/** loud16: how far strokes are heard. */
const loud16=p=>p.mode==='swim'?(p.age<.5?7.5:p.crawl>.5?3.4:.8):0;
/** Lying in the water, one arm after the other. Without speed: upright, sculling with both hands. */
function swimPose16(a,p){
 if(p.mode==='shore'){const u=clamp(p.age/p.dur),b=sin(PI*clamp(u*1.15)),{hip,chest,head,sides}=a.body14;
  // Hands on the edge, one knee up, then stand.
  hip.position.set(0,mix(.72,.52,b),0);hip.quaternion.copy(turn14(.25*b,0,0));chest.quaternion.copy(turn14(.85*b,0,0));head.quaternion.copy(turn14(-.5*b,0,0));
  for(const s of sides){const q=s.a>0?1:.35;s.thigh.quaternion.copy(turn14(-1.6*b*q,0,s.a*.08));s.shin.quaternion.copy(turn14(1.7*b*q,0,0));s.foot.quaternion.copy(turn14(.1,0,0));s.arm.quaternion.copy(turn14(mix(-1.9,.1,u),0,s.a*.2));s.elbow.quaternion.copy(turn14(-.55*b,0,0))}
  return}
 if(p.mode!=='swim')return;
 const {hip,chest,head,sides}=a.body14,b=p.crawl,w=p.phase*TAU,roll=.42*sin(w)*b,breath=smooth(clamp(sin(w)*1.4-.3))*b;
 hip.position.set(0,mix(.72,1.03,b)+.03*sin(w*(1+b)),-.42*b);
 hip.quaternion.copy(turn14(1.40*b,0,0).multiply(turn14(0,roll,0)));chest.quaternion.copy(turn14(mix(.10,-.12,b),roll*.35,0));
 head.quaternion.copy(turn14(mix(-.08,-.20,b),.85*breath,0));
 for(const s of sides){
  const side=s.a>0?0:PI,t=((w+side)%TAU+TAU)%TAU,back=max(0,-sin(t)),q=turn14(-PI+t,0,s.a*(.10+.38*back),'YXZ');
  // t: 0 stretched ahead, half a turn under the body, then over the water to the front again.
  s.arm.quaternion.copy(turn14(-.62+.12*sin(w*2),0,s.a*(.95+.32*sin(w*2)))).slerp(q,smooth(b));
  s.elbow.quaternion.copy(turn14(mix(-.55,-.22-1.25*back,b),0,0));s.hand.quaternion.copy(turn14(0,0,0));
  const kick=sin(w*3+side),D=mix(.72+.34*sin(w*2+side),.10+.20*kick,b),E=mix(1.15-.35*sin(w*2+side),.24-.20*kick,b);
  s.thigh.quaternion.copy(turn14(-D,0,s.a*mix(.30,.04,b)));s.shin.quaternion.copy(turn14(E,0,0));s.foot.quaternion.copy(turn14(mix(.35,1.05,b),0,0))
 }
}
/** The studio shows the same poses without water and cable. */
function show16(a,k,u){
 swimPose16(a,{mode:k,crawl:1,phase:u,age:u,dur:1,shore:{high:true}});
 wirePose16(a,{mode:k,phase:u,age:1,cable:{v:9,swing:.12*sin(u*TAU)}})
}
// Rings on the water and drops in the air. A small pool, nothing is created while playing.
let water16=null;const drip16={t:0,at:0};
function setupWater16(){
 const root=group(town.root,'Wasserspur'),rings=[],drops=[];
 for(let i=0;i<12;i++){const r=mesh(root,new T.RingGeometry(.80,1,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),0,river16.top+.035,0);r.visible=false;r.renderOrder=3;rings.push({r,t:1,size:1,life:1})}
 const white=new T.MeshBasicMaterial({color:0xcfefff}),geo=new T.IcosahedronGeometry(.032,1);
 for(let i=0;i<26;i++){const r=mesh(root,geo,white);r.visible=false;drops.push({r,t:0,v:V()})}
 water16={rings,drops,ring:0,drop:0,seed:7,next:0}
}
function ring16(x,z,size,life){if(!water16)return;const q=water16.rings[water16.ring++%water16.rings.length];q.t=0;q.size=size;q.life=life;q.r.position.x=x;q.r.position.z=z;q.r.visible=true}
function drops16(x,y,z,n,power){
 if(!water16)return;const w=water16,R=()=>(w.seed=(w.seed*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){const q=w.drops[w.drop++%w.drops.length],a=R()*TAU,v=power*(.35+.65*R());q.t=.9;q.v.set(cos(a)*v*.55,v*(1.1+R()),sin(a)*v*.55);q.r.position.set(x+cos(a)*.2,y,z+sin(a)*.2);q.r.scale.setScalar(.6+R()*1.1);q.r.visible=true}
}
function splash16(x,z,power){for(let i=0;i<3;i++)ring16(x,z,(1.1+i*.75)*(.6+power),.8+i*.35);drops16(x,river16.top,z,Math.round(6+16*power),1.6+2.6*power)}
function drawWater16(dt){
 const w=water16;if(!w)return;
 for(const q of w.rings)if(q.r.visible){q.t+=dt/q.life;const u=min(1,q.t);q.r.scale.setScalar(.15+q.size*sqrt(u));q.r.material.opacity=.5*(1-u)**1.5;if(u===1)q.r.visible=false}
 for(const q of w.drops)if(q.r.visible){q.t-=dt;q.v.y-=11*dt;q.r.position.addScaledVector(q.v,dt);if(q.t<=0||q.v.y<0&&q.r.position.y<(P.mode==='swim'?river16.top:P.y+.02))q.r.visible=false}
 if(P.mode==='swim'&&P.y<river16.top-.4){
  w.next-=dt*(.8+1.5*P.crawl);
  if(w.next<=0){w.next=.42;const c=cos(P.face),s=sin(P.face),k=P.crawl*.62,h=(Math.floor(P.phase*2)%2?1:-1)*.3*P.crawl;ring16(P.x+s*k+c*h,-P.s+c*k-s*h,.55+.55*P.crawl,.95);if(P.crawl>.5)drops16(P.x+s*k+c*h,river16.top+.04,-P.s+c*k-s*h,2,1.1)}
 }
 // Fresh out of the river, the clothes drip for a while.
 if(drip16.t>0){drip16.t-=dt;drip16.at-=dt;if(drip16.at<=0&&P.ground){drip16.at=.16;drops16(P.x,P.y+.75,-P.s,1,.35)}}
}
