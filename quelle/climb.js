// Climbing as a chain of holds. The simulation moves the figure exactly as before. Here hands and feet take points on the wall
// or on the edge of the roof and stay on them until the next hold, while hips and shoulders follow the pull.
// Everything follows from where the figure is, not from the clock: whatever the frame rate, a hand that holds does not slide.
// hand and foot: metres a limb holds at most before it lets go. That is what arms and legs can reach.
const wall14={near:.43,stride:1.6,hand:.6,foot:.33,shimmy:1.1};
/** The figure in the coordinates of its wall: u along it, d away from it. */
function spot14(w,p){
 let h=w.h,dx=p.x-h.x,dz=-p.s-h.z;
 return {u:dx*w.nz-dz*w.nx,d:dx*w.nx+dz*w.nz-(w.nx?h.w:h.d)/2}
}
/** The hold on the edge of the roof beside u: palm height and distance from the wall. */
function edge14(w,u){
 let over=w.over??(w.nx?.70:.78),[x]=placeWall(w,u,over);
 return {u,y:roofY(w.h,x)-.055,d:over+.031}
}
/** What one holds on to at this height: the wall, or the front of a balcony that stands out from it. */
const front14=(w,u,y)=>w.h.edge&&w.nz===1&&abs(u)<w.h.w*.41+.1&&y>w.h.Y+2.93&&y<w.h.Y+4.24?1.47:0;
/** 1 where the figure has to stay out for a balcony, 0 where it can hug the wall. It comes back slower than its way does. */
function porch14(w,y){
 let r=y-w.h.Y;return w.h.edge&&w.nz===1?smooth(clamp((r+.22)/1.08))*smooth(clamp((5.7-r)/1.5)):0
}
/**
 * One limb on the wall. way: metres climbed, lap: metres per cycle, hold: metres it holds, top: height over the figure's
 * root at which it takes hold. Returns the height over the root, how far it is off the wall and how far it lies out from it.
 * Every hold belongs to one surface. The change from the wall to a balcony happens while the limb is in the air.
 */
function limb14(way,lap,offset,hold,top,front){
 let share=min(.44,hold/lap),c=way/lap+offset,n=Math.floor(c),f=c-n,at=(n-offset)*lap+top,go=f<share?0:smooth((f-share)/(1-share));
 let out=front?front(at):0;if(go&&front)out=mix(out,front(at+lap),go);
 return {y:at+go*lap-way,lift:go?sin(PI*(f-share)/(1-share)):0,out,holds:!go,f}
}
const turn14=(x,y,z,o)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
const key14=(t,list)=>{
 for(let i=1;i<list.length;i++){let [a,x]=list[i-1],[b,y]=list[i];if(t<b)return mix(x,y,smooth(clamp((t-a)/(b-a))))}
 return list.at(-1)[1]
};
/** Poses the figure on its wall. a: the figure, p: the player, dt: time since the last picture, 0 for a still. */
function climb14(a,p,dt=0){
 let m=a.sway14;
 if(!p.ledge||!['climb','hang','pull'].includes(p.mode)){m.on=0;return}
 const joints=a.joints14,was=m.on&&dt?m.was:null;if(!m.on)m.was=joints.map(j=>j.quaternion.clone());
 let w=p.ledge,here=spot14(w,p),{hip,chest,head,sides}=a.body14,hang=p.mode==='hang',pull=p.mode==='pull',part=pull?p.over17?1-clamp(p.t/p.dur):clamp(p.t/p.dur):0;
 // Loose legs are a pendulum. It is pushed by every change of speed.
 if(!m.on){Object.assign(m,{on:1,u:here.u,v:0,x:0,z:0,vx:0,vz:0,go:0,mode:p.mode})}
 if(m.mode!==p.mode){if(hang)m.vz=2.6;m.mode=p.mode}
 for(let left=min(dt,.1);left>.0001;){
  let h=min(left,1/120);left-=h;
  let v=dt?(here.u-m.u)/dt:0,push=(v-m.v)*(1-Math.exp(-h*14));m.v+=push;
  m.vx+=-push*1.5+h*(-70*m.x-6*m.vx);m.vz+=h*(-70*m.z-6*m.vz);m.x+=h*m.vx;m.z+=h*m.vz
 }
 m.u=here.u;m.go=mix(m.go,hang&&p.shimmy11?1:0,dt?1-Math.exp(-dt*(p.shimmy11?22:12)):1);
 const rise=p.ty-p.fy,rest=p.mode==='climb'?p.ty-p.y:0,way=p.mode==='climb'?p.y-p.fy:0;
 // q: from the wall to the edge of the roof. W: from the jump into the climb. That takes the arms the same time, however fast the figure rises.
 let q=smooth(clamp((.62-rest)/.62)),W=p.mode==='climb'?smooth(clamp(max(way/(.35*max(1,rise/p.dur/hands26.climb)),p.t/.1))):1;
 let climbs=rise>.7,lap=climbs?rise/max(1,Math.round(rise/wall14.stride)):1;
 // Hips close to the wall, but outside the edge of the roof before the head gets there.
 let near=p.mode==='climb'&&climbs?smooth(clamp(way/.5))*(1-smooth(clamp((1.38-rest)/.95)))*(1-porch14(w,p.y)):0;
 let hz=near*(here.d-wall14.near),body=here.d-hz;
 let beat=climbs?cos(TAU*((way-.35)/lap)):0,g=beat*(1-q);
 let hold=edge14(w,here.u),still=hold.y-p.y-.526+.009*cos(4*PI*p.phase);
 let H=mix(.68+.03*cos(2*TAU*((way-.35)/lap)-.9),still,q),lean=mix(.12,0,q),turn=.36*g,tilt=-.17*g,X=-.035*g,nod=mix(-.34,-.2,q),look=.16*g;
 if(hang){
  // Taking hold stops the climb: the body carries on a little and settles.
  let k=Math.exp(-7*p.t);H+=.055*sin(13*p.t)*k;lean=.10*sin(9*p.t)*k;
  X=clamp(-m.x*.10,-.06,.06);tilt=clamp(m.x*.28,-.16,.16)
 }
 if(pull){
  // Dip, heave, fold over the edge, one foot up, stand.
  let L=key14(part,[[0,-.526],[.1,-.62],[.31,-.2],[.5,.24],[.66,.42],[1,.5]])+hold.y-p.y;
  H=mix(L,key14(part,[[.5,.47],[.72,.50],[1,.64]]),smooth(clamp((part-.46)/.3)));
  lean=key14(part,[[0,0],[.1,-.06],[.32,.42],[.5,1.02],[.68,.88],[1,.26]]);
  hz=key14(part,[[0,0],[.3,0],[.5,.2],[.7,.12],[1,0]]);turn=key14(part,[[.3,0],[.5,.2],[.75,-.16],[1,0]]);tilt=0;nod=key14(part,[[0,-.2],[.4,-.42],[1,-.05]])
 }
 const set=(j,x,y,z,o)=>{let r=turn14(x,y,z,o);W===1?j.quaternion.copy(r):j.quaternion.slerp(r,W)};
 hip.position.lerp(V(X,H,hz),W);set(hip,0,-turn*.35,-tilt*.7);set(chest,lean,turn,tilt);set(head,nod-lean*.6,look-turn*.45,-tilt*.6);
 // The hand that has to let go first takes the edge first.
 let first=1;if(climbs){let f=i=>limb14(rise-.8-.35,lap,i<0?0:.5,wall14.hand,0).f;first=f(-1)>f(1)?-1:1}
 for(let s of sides){
  let {a:side}=s,y=1.13,x=side*.28,d=.09,off=0,free=0,target;
  // Where the wall offers nothing, the arm only stretches upwards.
  if(climbs){
   let l=limb14(way-.35,lap,side<0?0:.5,wall14.hand,1.47,y=>front14(w,here.u,p.fy+.35+y));y=l.y;d+=l.out;off=.11*l.lift;
   let z=body-d;free=1-smooth(clamp((.62-z)/.16)*clamp((z-.04)/.18))
  }
  let e=hang?here.u-shimmy14(here.u,side,m.go).x:here.u-side*.211,E=edge14(w,e),lift=hang?shimmy14(here.u,side,m.go).lift*m.go*.075:0;
  let take=p.mode==='climb'?smooth(clamp(((side===first?.95:.6)-rest)/.5)):1;
  let onWall=V(x,y,here.d-d-off),onEdge=V(here.u-E.u,E.y-p.y+lift,here.d-E.d-lift*.5);
  target=onWall.lerp(onEdge,take);target.y+=.05*sin(PI*take);
  // Arms without a hold: stretched towards the wall, or out for balance after the edge.
  let loose=pull?smooth(clamp((part-.47)/.15)):free*(1-take);
  set(s.arm,pull?mix(-.9,.35,smooth(clamp((part-.5)/.5))):-2.5,0,side*(pull?.55:.18),'ZXY');set(s.elbow,pull?-.85:-.5,0,0);set(s.hand,0,0,0);
  a.reach14(s,target,V(side*.55,-1,-.45),W*(1-loose));
  // Legs: push against the wall, hang loose, or step onto the roof.
  let D=.26-m.z*.9+.05*sin(p.phase*TAU+side),B=.55+.22*abs(m.z)+side*.10,F=side*.055+clamp(m.x*.55,-.5,.5);
  if(p.mode==='climb'){D=mix(.8,.3,q);B=mix(1.35,.6,q)}
  if(pull){let u=key14(part,[[0,0],[.14,0],[.42,1],[.8,.8],[1,.35]]);D=mix(.26,side<0?1.62:1.25,u);B=mix(.55,side<0?2.0:1.75,u);F=side*mix(.055,.2,u)}
  set(s.thigh,-D,0,F);set(s.shin,B,0,0);set(s.foot,D-B+(hang?.3:0),side*.09,0);
  let stand=0,place,sole=0;
  if(p.mode==='climb'&&climbs){
   let l=limb14(way-.35-.06*lap,lap,side<0?.5:0,wall14.foot,.53,y=>front14(w,here.u,p.fy+.35+.06*lap+y));
   place=V(side*.13,l.y,here.d-l.out-.245-.10*l.lift);sole=-.5+.7*l.lift;
   let z=body-l.out-.245;stand=smooth(clamp((.68-z)/.2)*clamp((z+.04)/.16))*(1-q)
  }
  if(pull){
   // First foot near the edge, the other one through to where the figure will stand.
   let end=spot14(w,{x:p.tx,s:p.ts}).d,lead=side<0,D=end+(lead?.49:-.07),U=here.u-side*.13,[X,Z]=placeWall(w,U,D);
   place=V(here.u-U,roofY(w.h,X)+.15-p.y,here.d-D);stand=lead?smooth(clamp((part-.43)/.12)):smooth(clamp((part-.68)/.16));sole=0
  }
  if(stand)a.tread14(s,place,V(side*.45,.25,1),sole,W*stand)
 }
 // Between two holds a limb may be fast, but never jumps: no joint turns quicker than 30 radians a second.
 if(was)joints.forEach((j,i)=>{let turn=was[i].angleTo(j.quaternion);if(turn>30*dt)j.quaternion.copy(was[i].slerp(j.quaternion,30*dt/turn))});
 // Jumping at a wall, the arm swings from running to climbing. It would go straight through: the palm stays in front.
 if(W<1)for(const s of sides){
  const {at,pole}=a.palm15(s),[X]=placeWall(w,here.u-at.x,0),limit=here.d-.03;
  if(at.z>limit&&abs(here.u-at.x)<w.l&&p.y+at.y<roofY(w.h,X)-.2){at.z=limit;a.reach14(s,at,pole,1)}
 }
 joints.forEach((j,i)=>m.was[i].copy(j.quaternion))
}
/** Hand over hand along the edge: x beside the body. A hand holds for half of the way and swings for the other half. */
function shimmy14(u,side,go){
 let lap=wall14.shimmy,offset=side<0?0:.5,c=u/lap+offset,n=Math.floor(c),f=c-n;
 // Beside the body the held point moves from +half to -half while the body passes it.
 let swing=f<.5?0:smooth((f-.5)*2),x=u-(n-offset+.25+swing)*lap;
 return {x:side*.211+x*go,lift:f<.5?0:sin(TAU*(f-.5))}
}
