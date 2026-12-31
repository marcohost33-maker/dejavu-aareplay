// How the figure carries its weight. The simulation starts, stops and turns within a few ticks, because that feels direct.
// A body cannot do that. This layer shows the weight behind it: leaning into every change of speed, stepping to a stand
// instead of sliding there, the head first in a turn, and eyes that follow what matters. It only draws. No rule reads it.
//
// push: how strongly a change of speed tips the body, stiff and damp: how it swings back. lean, bank: limits forward and sideways.
// turn, trunk: how fast hips and chest follow the direction. reach, gap: a foot stands at most that far off, and steps from that far.
const gait15={push:.66,stiff:10.5,damp:.56,lean:.36,bank:.24,turn:24,trunk:12,reach:.42,gap:.055,fall:26};
const state15=()=>({p:null,vx:0,vz:0,lx:0,lz:0,wx:0,wz:0,face:0,trunk:0,stand:0,back:0,feet:null,last:null,yaw:0,pitch:0,ex:0,ey:0,eye:null,since:0,calm:0,free:0,see:0});
const wrap15=a=>Math.atan2(sin(a),cos(a));
const ease15=(dt,k)=>dt?1-Math.exp(-dt*k):1;
/** Whoever holds on to a wall or a bar is placed by climb.js and course.js. */
const bound15=p=>!!p.mode&&p.mode!=='ink'&&p.mode!=='vault'&&p.mode!=='salto'&&p.mode!=='spray';
/** The direction in which the figure is drawn. It follows the true one within a few pictures instead of flipping round. */
function heading15(a,p,dt=0){
 const s=a.gait15??=state15();
 if(s.p!==p){a.gait15=Object.assign(state15(),{p,face:p.face,trunk:p.face,vx:p.vx,vz:-p.v});return p.face}
 if(bound15(p)||!dt)s.face=s.trunk=p.face;
 else{s.face+=wrap15(p.face-s.face)*ease15(dt,gait15.turn);s.trunk+=wrap15(s.face-s.trunk)*ease15(dt,gait15.trunk)}
 return s.face
}
const moving15=new Set(['idle','walk','run','sneak','hide','balance','land']),resting15=new Set(['idle','hide']);
/** Call after pose() and with the root in place, before footing12(). sight: a point in the world to look at, or null. */
function carry15(a,p,dt=0,sight=null){
 const s=a.gait15,g=gait15,able=p.ground&&!p.mode&&moving15.has(p.k);if(!s||s.p!==p)return;
 // On a wall climb.js owns every joint, and the next pose goes on smoothly from there. Nothing may be taken back in between.
 if(bound15(p)){Object.assign(s,{vx:p.vx,vz:-p.v,lx:0,lz:0,wx:0,wz:0,stand:0,feet:null,last:null,free:0,see:0,yaw:0,pitch:0,ex:0,ey:0});return}
 a.lift15();
 const {hip,chest,head,sides}=a.body14,face=s.face,fx=sin(face),fz=cos(face);
 // The body is a spring that every change of speed pushes. It leans the way it is accelerated, and once it stands it carries on a little.
 let ax=p.vx-s.vx,az=-p.v-s.vz;s.vx=p.vx;s.vz=-p.v;
 const jump=hypot(ax,az);if(!able||p.dash||jump>9.5)ax=az=0;
 if(dt){
  s.wx+=ax*g.push;s.wz+=az*g.push;
  for(let left=min(dt,.125);left>1e-5;){
   const h=min(left,1/240);left-=h;
   s.wx+=h*(-g.stiff*g.stiff*s.lx-2*g.damp*g.stiff*s.wx);s.wz+=h*(-g.stiff*g.stiff*s.lz-2*g.damp*g.stiff*s.wz);s.lx+=h*s.wx;s.lz+=h*s.wz
  }
 }else s.lx=s.lz=s.wx=s.wz=0;
 s.free=mix(s.free,able?1:0,ease15(dt,able?14:30));
 const soft=(v,m)=>m*Math.tanh(v/m),lean=soft(s.lx*fx+s.lz*fz,g.lean)*s.free,bank=soft(s.lx*fz-s.lz*fx,g.bank)*s.free,lag=clamp(wrap15(s.trunk-face),-.9,.9)*s.free;
 // Sideways the whole body tips over its feet. Forward and back it bends at the hips, otherwise the soles would leave the ground.
 if(abs(bank)>1e-4){const q=turn14(0,0,-bank);hip.position.applyQuaternion(q);hip.quaternion.premultiply(q)}
 const before=chest.quaternion.clone();
 chest.quaternion.premultiply(turn14(lean*.8,lag*.75,0,'YXZ'));
 // The head keeps most of its level and arrives first.
 const undo=chest.quaternion.clone().invert().multiply(before);head.quaternion.premultiply(new T.Quaternion().slerp(undo,.72));
 for(const {arm,elbow,a:side} of sides){arm.quaternion.premultiply(turn14(-lean*.9,0,side*min(.3,abs(lean)*.7+abs(bank)*.5)));elbow.quaternion.premultiply(turn14(-abs(lean)*.6,0,0))}
 look15(a,p,dt,sight);
 stand15(a,p,dt,lean)
}
/**
 * Coming to a stand. Both feet stay where they touched the ground, then they step under the body, one after the other.
 * The hips give way until both legs reach. That is the braking step.
 */
function stand15(a,p,dt,lean){
 const s=a.gait15,g=gait15,{hip,sides}=a.body14,root=a.root.position,face=a.root.rotation.y,c=cos(face),k=sin(face);
 const world=(x,z)=>[root.x+c*x+k*z,root.z-k*x+c*z],local=(X,Z)=>{const x=X-root.x,z=Z-root.z;return [c*x-k*z,k*x+c*z]};
 hip.updateMatrix();
 // Ankles and knees as the pose has them, in the space of the root. The knees keep pointing there.
 const knees=[],goal=sides.map((f,i)=>{
  f.thigh.updateMatrix();f.shin.updateMatrix();f.foot.updateMatrix();const m=hip.matrix.clone().multiply(f.thigh.matrix),top=V().setFromMatrixPosition(m),knee=V().setFromMatrixPosition(m.multiply(f.shin.matrix)),at=V().setFromMatrixPosition(m.multiply(f.foot.matrix));
  knees[i]=knee.addScaledVector(top.add(at),-.5);return at
 });
 const rest=p.ground&&!p.mode&&resting15.has(p.k)&&hypot(p.vx,p.v)<.6&&(typeof writing==='undefined'||!writing);
 if(rest&&!s.feet&&s.last&&dt)s.feet=s.last.map(({x,z,h,turn})=>{
  // Nobody can stand further apart than the legs allow.
  let [u,v]=local(x,z),d=hypot(u,v),m=min(1,g.reach/max(d,.001));[x,z]=world(u*m,v*m);return {x,z,h:max(0,h),turn,go:0,from:null}
 });
 if(!rest||!dt)s.feet=null;
 s.stand=s.feet?1:mix(s.stand,0,ease15(dt,g.fall));if(s.stand<.01)s.stand=0;
 let put=null;if(!s.stand)s.back=0;
 if(s.feet){
  const off=s.feet.map((f,i)=>{const [x,z]=world(goal[i].x,goal[i].z);return hypot(f.x-x,f.z-z)+.22*abs(wrap15(face-f.turn))+(f.h>.03?1:0)});
  if(!s.feet.some(f=>f.from)){const i=off[1]>off[0]?1:0,f=s.feet[i];if(off[i]>g.gap){f.from={x:f.x,z:f.z,h:f.h,turn:f.turn};f.go=0;f.time=clamp(.13+.26*min(1,hypot(f.x-root.x,f.z-root.z)),.14,.24)}}
  put=s.feet.map((f,i)=>{
   if(f.from){
    const [x,z]=world(goal[i].x,goal[i].z);f.go=min(1,f.go+dt/f.time);const u=smooth(f.go),q=f.from,wide=min(.4,hypot(q.x-x,q.z-z));
    f.x=mix(q.x,x,u);f.z=mix(q.z,z,u);f.turn=q.turn+wrap15(face-q.turn)*u;f.h=q.h*(1-u)+sin(PI*f.go)*(.022+.17*wide);
    if(f.go===1){f.from=null;f.h=0}
   }else f.h*=Math.exp(-dt*40);
   const [x,z]=local(f.x,f.z);// The pose may lift a heel by itself, as when crouching. Only the higher of the two counts.
   return {at:V(x,max(goal[i].y,.154+f.h),z),turn:wrap15(f.turn-face)}
  });
  s.off=put.map((q,i)=>({d:q.at.clone().sub(goal[i]),turn:q.turn}))
 }else if(s.stand&&s.off)put=goal.map((q,i)=>({at:q.clone().addScaledVector(s.off[i].d,s.stand),turn:s.off[i].turn*s.stand}));
 if(put){
  // Leaning back over planted feet moves the hips a little, too.
  s.back=mix(s.back,.12*lean,ease15(dt,14));hip.position.z+=s.back*s.stand;hip.updateMatrix();
  const back=hip.matrix.clone().invert();let drop=0;
  sides.forEach((f,i)=>{const t=put[i].at.clone().applyMatrix4(back).sub(f.thigh.position),L=.9985*(abs(f.shin.position.y)+abs(f.foot.position.y));drop=max(drop,-t.y-sqrt(max(0,L*L-t.x*t.x-t.z*t.z)))});
  hip.position.y-=min(.3,max(0,drop));
  sides.forEach((f,i)=>a.tread14(f,put[i].at,knees[i],0,1,put[i].turn))
 }
 // What the next picture starts from.
 if(!s.feet){
  s.last=goal.map((q,i)=>{const at=put?put[i].at:q,[x,z]=world(at.x,at.z);return {x,z,h:at.y-.154,turn:face}});if(!p.ground)s.last=null
 }
}
/** Eyes first, then the head, the chest last. seconds until the head is there: about a third. */
function look15(a,p,dt,sight){
 const s=a.gait15,{hip,chest,head}=a.body14,weight=!moving15.has(p.k)||!p.ground?0:p.k==='run'||p.k==='balance'?.6:1;
 let yaw=0,pitch=0,on=0;
 if(sight&&weight){
  const dx=sight.x-a.root.position.x,dy=sight.y-a.root.position.y-(p.low?1.05:1.5),dz=sight.z-a.root.position.z,d=hypot(dx,dz);
  yaw=wrap15(Math.atan2(dx,dz)-s.face);pitch=Math.atan2(dy,max(.4,d));
  // What lies behind the back is let go. A little further than it was picked up, or the head would twitch.
  on=abs(yaw)<(s.see?2.3:1.9)?weight:0
 }
 s.see=on?1:0;yaw=clamp(yaw,-1.15,1.15)*on;pitch=clamp(pitch,-.5,.55)*on;
 const quick=ease15(dt,16),slow=ease15(dt,on?7:5);
 s.yaw=mix(s.yaw,yaw,slow);s.pitch=mix(s.pitch,pitch,slow);
 // The eyes run ahead of the head and come back to the middle as it arrives.
 s.ex=mix(s.ex,clamp((yaw-s.yaw)*.022+s.yaw*.005,-.013,.013),quick);s.ey=mix(s.ey,clamp((pitch-s.pitch)*.024+s.pitch*.007,-.008,.009),quick);
 for(const i of a.irises15){i.position.x+=s.ex;i.position.y+=s.ey}
 if(abs(s.yaw)+abs(s.pitch)<.001)return;
 const body=()=>hip.quaternion.clone().multiply(chest.quaternion);
 chest.quaternion.premultiply(turn14(0,s.yaw*.22,0));
 // The rest is done by the neck, around the axes of the figure and not of a chest that leans.
 const q=body(),up=turn14(0,s.yaw*.72,0),side=V(1,0,0).applyQuaternion(turn14(0,s.yaw*.94,0));
 head.quaternion.premultiply(q.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(side,-s.pitch*.8)).multiply(up).multiply(q))
}
/**
 * What is worth a look: a patrol that is near or alarmed, then whoever waits, then a find or a golden can close by.
 * Patrols are watched as long as they matter. At everything else the figure looks up briefly and then ahead again.
 */
const gaze15={p:null,kind:'',of:null,at:null,wait:0,time:0,rest:0};
function sight15(p,dt){
 const s=gaze15;if(s.p!==p)Object.assign(s,{p,kind:'',of:null,at:null,wait:0,time:0,rest:0});
 s.time+=dt;s.rest=max(0,s.rest-dt);
 if((s.wait-=dt)<=0){
  s.wait=.12;
  const x=p.x,z=-p.s,eye=p.y+(p.low?1.05:1.5),far=(o,h)=>hypot(o.x-x,o.z-z,h),free15=(X,Y,Z)=>clearSight10(x,eye,z,X,Y,Z);
  let kind='',of=null,best=1/0;
  if(night){
   for(const g of night.guards){
    const y=town.map.ground(g.x,g.z)+1.55,d=far(g,y-eye),n=(g.seen?0:g.call?1:g.level>.1?3:6)+d*.3;
    if(d<(g.seen||g.level>.1?20:12.5)&&n<best&&free15(g.x,y,g.z)){best=n;kind='wache';of={x:()=>g.x,y,z:()=>g.z,key:g.role}}
   }
   const step=post14().steps[night.step];
   if(!of&&step)for(const q of open14()){
    const thing=step.thing&&nightSet.things.get(night.post+night.step+step.spots.indexOf(q)),y=thing?thing.position.y:town.map.ground(q.x,q.z)+1.5,d=far(q,y-eye);
    if(d<(step.who?7.5:10)&&d<best&&free15(q.x,y,q.z)){best=d;kind='ziel';of={x:()=>q.x,y,z:()=>q.z,key:night.step+q.name}}
   }
  }else if(!p.race){
   const c=nextGold13(x,z);
   if(c&&c.d<11&&abs(c.y-p.y)<7&&free15(c.x,c.y+.7,c.z)){kind='dose';of={x:()=>c.x,y:c.y+.62,z:()=>c.z,key:c.name}}
  }
  if(of?.key!==s.of?.key){s.time=0;s.rest=0}
  s.kind=kind;s.of=of
 }
 if(!s.of)return null;
 if(s.kind!=='wache'){if(s.rest)return null;if(s.time>1.8){s.time=0;s.rest=3.4;return null}}
 return {x:s.of.x(),y:s.of.y,z:s.of.z()}
}
