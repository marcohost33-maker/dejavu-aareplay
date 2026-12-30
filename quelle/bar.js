// Bars to swing on. Catch one in a jump, swing, let go: the figure flies on with the speed it has at that moment, up and ahead.
// A real pendulum with the weight of the jumps. Pushing the stick ahead keeps it going, and letting go a little below the level
// of the bar carries furthest. Whoever lets go with a jump also lands softer.
// from, to: the two ends. up: height over the ground, or over the roof that is named.
// Two bars bridge the lanes between Gelato, Kiosk and the open house, four stand in a row beside the football pitch.
const bars17def=[
 {name:'Gelatostange',from:[-121.7,71.2],to:[-115.1,71.2],roof:143,up:2},
 {name:'Kioskstange',from:[-120.6,95.9],to:[-115.1,95.9],roof:144,up:2},
 ...[0,1,2,3].map(k=>({name:'Turnstange '+(k+1),from:[243+k*5.9,-239.9],to:[243+k*5.9,-236.7],up:3.25}))
];
// arm: from the hands to the soles, middle: from the hands to the middle of the body. pull: as for the jump. swing: how far it goes, in radians.
// good: from here on a jump sends the figure up. near, high, low: how far beside the hands the bar may be.
const swing17={arm:1.62,middle:1.18,pull:20.2,swing:1.36,push:5.2,good:.36,near:1.4,high:1.1,low:1.7,up:3.4,on:2.5,fast:7.6};
let bars17=[];
function layBars17(m,put){
 bars17=bars17def.map((d,i)=>{
  const [x0,z0]=d.from,[x1,z1]=d.to,len=hypot(x1-x0,z1-z0),h=d.roof!=null?m.homes[d.roof]:null,y=(h?h.edgeY+h.rise:max(m.ground(x0,z0),m.ground(x1,z1)))+d.up;
  // along: direction of the bar. across: the way one swings.
  return {i,name:d.name,x0,z0,x1,z1,len,y,ax:(x1-x0)/len,az:(z1-z0)/len}
 });
 if(!m.hasBars17)for(const b of bars17)for(const [x,z] of [[b.x0,b.z0],[b.x1,b.z1]]){const y=m.ground(x,z);put({x,z,a:.09,b:.09,c:1,s:0,lo:y-.3,y:b.y+.12,kind:'mast',prop:true},4)}
 m.hasBars17=true
}
/** The bar the hands can reach: how far along it and how far the body is behind it, seen in the direction of the flight. */
function reachBar17(p){
 const o=swing17,x=p.x,z=-p.s;
 for(const b of bars17){
  if(p.bar17===b.i&&p.free17>0)continue;
  const u=(x-b.x0)*b.ax+(z-b.z0)*b.az,d=(x-b.x0)*b.az-(z-b.z0)*b.ax,up=b.y-(p.y+o.arm);
  if(u<.35||u>b.len-.35||abs(d)>o.near||up>o.high||up<-o.low)continue;
  // Which way: the flight decides, without one the view of the figure does.
  const v=p.vx*b.az+p.v*b.ax,look=sin(p.face)*b.az-cos(p.face)*b.ax,side=abs(v)>.8?Math.sign(v):look<0?-1:1;
  return {b,u,side,v:abs(v),d:d*side}
 }
 return null
}
/** Whoever holds low wants to land, not to swing. */
function grabBar17(p,low){
 p.free17=max(0,(p.free17||0)-H);
 if(p.ground||p.race&&p.race.id!==2||p.mode||low||p.vy>7.4||!bars17.length)return false;
 const r=reachBar17(p);if(!r)return false;
 const {b,u,side}=r,o=swing17,a=clamp(Math.atan2(r.d,o.arm),-.7,.7),q={b,u,side,a,w:min(o.fast,r.v*cos(a)+max(0,-p.vy)*.25*(a<0?1:0))/o.middle,wait:0,x:0,z:0,y:0,turns:0};
 const at=barAt17(q);q.x=p.x-at[0];q.y=p.y-at[1];q.z=-p.s-at[2];
 action('bar',1,p.x,p.y,p.s);Object.assign(p,{bar:q,phase:0,wall:0,launch:null,wallT:0});events('grab');visit('Schwungstange');return true
}
/** Where the soles are: on a circle around the bar. */
function barAt17(q){const {b,u,side,a}=q,r=swing17.arm*sin(a)*side;return [b.x0+b.ax*u+b.az*r,b.y-swing17.arm*cos(a),b.z0+b.az*u-b.ax*r]}
function barStep17(p,i){
 const q=p.bar,{b,side}=q,o=swing17,dx=b.az*side,dz=-b.ax*side,ahead=(i.x||0)*dx-(i.z||0)*dz,g=o.pull/o.middle;
 // E: energy of the swing, measured as the angle at which it turns round.
 q.w-=g*sin(q.a)*H;
 const E=q.w*q.w/2+g*(1-cos(q.a)),want=g*(1-cos(ahead<-.4?.05:o.swing)),less=ahead<-.4||E>want;
 if(abs(q.w)>.3||less)q.w+=Math.sign(q.w)*clamp((want-E)/max(1.2,abs(q.w)),-o.push,ahead<-.4?0:o.push*(ahead>.2?1:.55))*H;else if(ahead>-.4&&abs(q.a)<.3)q.w+=o.push*.8*H;
 // Along the bar the hands can walk, slowly.
 const along=(i.x||0)*b.ax-(i.z||0)*b.az;if(abs(along)>.45)q.u=clamp(q.u+along*1.1*H,.4,b.len-.4);
 q.a+=q.w*H;
 let k=Math.exp(-p.age*11),[x,y,z]=barAt17(q);
 if(blockTown(x+q.x*k,z+q.z*k,y+q.y*k+.25,1.1,.16)){q.a-=q.w*H;q.w*=-.35;[x,y,z]=barAt17(q)}
 p.x=x+q.x*k;p.y=y+q.y*k;p.s=-(z+q.z*k);p.face+=angle17(Math.atan2(dx,dz)-p.face)*.16;p.phase+=H/1.5;
 if(i.low&&!i.softLow&&p.age>.15){letGo17(p,false);return}
 if(i.jump&&p.age>.10)q.wait=1.2;
 if(!q.wait)return;
 // Pressed too early the hands wait until the swing carries: ahead from good on, or where a weak swing turns round. On the way back they let go behind the bar.
 q.wait=max(0,q.wait-H);if(q.a>=o.good||q.a>-.05&&abs(q.w)<.6||q.w<0&&q.a<-.1)letGo17(p,true)
}
function letGo17(p,jump){
 const q=p.bar,{b,side}=q,o=swing17,back=q.w<0&&q.a<0,v=(jump&&!back?max(0,q.w):q.w)*o.middle,dx=b.az*side,dz=-b.ax*side,nice=jump&&!back&&q.a>=o.good-.02&&q.a<1.15;
 let on=v*cos(q.a),up=v*sin(q.a);
 if(jump){on+=(back?-1:1)*o.on;up=max(up,0)+(nice?o.up:o.up*.7)}
 if(p.race?.id===2&&b.i===1&&jump&&!back&&side===-1&&(p.race.drill??0)+p.race.splits.length===2)p.race.swing=true;
 Object.assign(p,{mode:'',bar:null,bar17:b.i,free17:.55,block:.25,lock:.14,coy:0,buffer:0,ground:false,vx:dx*on,v:-dz*on,vy:clamp(up,-3,8.6),lift17:jump,soft17:jump?3.4:0});
 move('air');events(jump?'jump':'drop');if(jump)p.swung17=nice?2:1
}
/** The whole body turns around the bar, the legs run ahead on the way up and trail on the way back. */
function barPose17(a,p){
 if(p.mode!=='bar'||!p.bar)return;
 const {hip,chest,head,sides}=a.body14,q=p.bar,o=swing17,on=smooth(clamp(p.age/.13)),t=q.a,kick=clamp(q.w/5.2,-1,1),H0=.82;
 hip.position.lerp(V(0,H0*cos(t),-H0*sin(t)),on);
 hip.quaternion.slerp(turn14(-t-.16*kick,0,0),on);chest.quaternion.slerp(turn14(.10*kick,0,0),on);head.quaternion.slerp(turn14(clamp(t*.45,-.5,.5)-.12,0,0),on);
 for(const f of sides){
  const s=f.a,D=.20+.62*max(0,kick)-.34*max(0,-kick)+s*.05,E=.24+.30*max(0,kick)+.85*max(0,-kick);
  f.thigh.quaternion.slerp(turn14(-D,0,s*.05),on);f.shin.quaternion.slerp(turn14(E,0,0),on);f.foot.quaternion.slerp(turn14(.5,s*.08,0),on);f.hand.quaternion.copy(turn14(0,0,0));
  a.reach14(f,V(s*.27,o.arm*cos(t),-o.arm*sin(t)),V(s*1,-.3*cos(t),-.4),on)
 }
}
/** The camera follows the point below the bar, not every swing of the body. After letting go it catches up. */
const sway17={p:null,x:0,y:0,z:0};
function barView17(f,dt){
 const s=sway17,q=P.mode==='bar'&&P.bar,k=1-Math.exp(-dt*(q?7:4.5));let X=0,Y=0,Z=0;
 if(s.p!==P){s.p=P;s.x=s.y=s.z=0}
 if(q){const {b}=q;X=b.x0+b.ax*q.u-P.x;Z=b.z0+b.az*q.u+P.s;Y=b.y-swing17.arm+.15-P.y;X*=.8;Y*=.8;Z*=.8}
 s.x=mix(s.x,X,k);s.y=mix(s.y,Y,k);s.z=mix(s.z,Z,k);if(hypot(s.x,s.y,s.z)<.002)return;
 f.x+=s.x;f.y+=s.y;f.z+=s.z
}
/** Close enough to a bar that a word helps. */
const nearBar17=p=>bars17.find(b=>{const u=clamp((p.x-b.x0)*b.ax+(-p.s-b.z0)*b.az,0,b.len),d=hypot(p.x-b.x0-b.ax*u,-p.s-b.z0-b.az*u),up=b.y-p.y;return d<5.5&&up>1.4&&up<4.6});
function setupBars17(){
 const root=group(town.root,'Stangen'),mat=relight13(new T.MeshBasicMaterial({vertexColors:true}),'wall'),ink=0x17112f,warm=0xffc23a,rose=0xff5f9e,white=0xfff3d2;
 for(const b of bars17){
  const mx=(b.x0+b.x1)/2,mz=(b.z0+b.z1)/2,g=group(root,'Stange'+b.i,mx,0,mz),m=batch(g,mat),turn=Math.atan2(b.ax,b.az);
  m.part(new T.CylinderGeometry(.034,.034,b.len+.16,10).rotateX(PI/2),white,0,b.y,0,0,.010,0,turn);
  // A coloured sleeve in the middle: here the hands go.
  for(const k of [-1,0,1])m.part(new T.CylinderGeometry(.045,.045,.34,10).rotateX(PI/2),k?rose:warm,b.ax*k*.5,b.y,b.az*k*.5,0,.008,0,turn);
  for(const [x,z] of [[b.x0,b.z0],[b.x1,b.z1]]){
   const y0=town.map.ground(x,z)-.15,h=b.y+.12-y0,X=x-mx,Z=z-mz;
   m.part(new T.CylinderGeometry(.06,.09,h,8),0x2c2350,X,y0+h/2,Z,0,.012);
   for(let j=0;j<Math.min(4,Math.floor(h/1.2));j++)m.part(new T.CylinderGeometry(.092,.092,.16,8),j%2?white:warm,X,b.y-.35-j*.16,Z);
   m.part(new T.CylinderGeometry(.24,.28,.2,8),ink,X,y0+.2,Z);m.part(new T.SphereGeometry(.10,10,7),warm,X,b.y+.13,Z,0,.012)
  }
  // Mats below the low ones.
  if(b.y-town.map.ground(mx,mz)<4)m.box(0,town.map.ground(mx,mz)+.20,0,4.6,.05,2.5,b.i%2?0x3d7fc4:0xd8577f);
  m.finish()
 }
}
/** One line for whoever holds a pipe or a bar, or stands where one is in reach. Empty: nothing to say. */
function ways17(p){
 const jump=key13('Sprung','Leertaste','A'),low=key13('Tief','C','B');
 if(p.mode==='pipe')return 'Vorwärts hoch  ·  '+low+': rutschen  ·  '+jump+': weg';
 if(p.mode==='bar')return p.bar.w>0&&p.bar.a>swing17.good?jump+': jetzt loslassen':'Richtung halten  ·  '+jump+' lässt vorn los';
 if(p.mode||p.race)return '';
 if(headPipe17(p))return low+': am Regenrohr hinunter';
 if(p.ground&&p.surface==='Markise')return 'Markise  ·  Sprung halten: höher';
 if(nearBar17(p))return 'Zur Stange springen';
 const w=p.ground&&wallAt(p.x,-p.s,p.y,2.35);return w&&reachPipe17(w,p)?'Zum Regenrohr + '+jump:''
}
