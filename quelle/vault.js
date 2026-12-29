// Vaults: over anything up to chest height without losing speed. The way over is measured when the jump key comes, from what
// really stands there: benches, garden walls, railings, trunks, rocks. The time follows from length and speed, so a sprint stays a sprint.
// reach: how far ahead an obstacle counts. top: highest edge. deep: thickest obstacle. slow: speed of a vault from a short run-up.
const hop16={reach:2.05,top:1.2,deep:1.2,slow:6.1,fast:8.9,out:.78,height:1.45,body:.2};
const hopNames16={flanke:'Flanke',katze:'Katzensprung',seite:'Seitflanke'};
/** Height over y at which the figure is free at this spot, or null when nothing up to chest height helps. */
function clear16(x,z,y,limit){
 if(!blockTown(x,z,y+.02,hop16.height,hop16.body))return 0;
 for(let h=.26;h<=limit;h+=.06)if(!blockTown(x,z,y+h,hop16.height,hop16.body))return h;
 return null
}
/** Whether the ground simply goes on as far as len: a slope or the ridge of a roof, nothing to vault over. */
function walk16(X,Z,y,len){
 for(let t=.07;t<=len;t+=.07){const g=townSurface(X(t),Z(t),y+.15);if(!g||y-g.y>.3||blockTown(X(t),Z(t),g.y+.02,hop16.height,hop16.body))return false;y=g.y}
 return true
}
/** Looks along the way (x to the right of the map, z down) and returns the whole vault, or null. */
function plan16(p,x,z){
 const n=hypot(x,z);if(n<.6)return null;
 const dx=x/n,dz=-z/n,X=t=>p.x+dx*t,Z=t=>-p.s+dz*t,o=hop16;
 let from=0,to=0,rise=0;
 for(let t=.1;t<o.reach+o.deep+.3;t+=.07){
  const h=clear16(X(t),Z(t),p.y,o.top);
  if(h===null)return null;
  if(h){if(!from){if(t>o.reach)return null;from=t}to=t;rise=max(rise,h)}
  // Behind it there has to be room for a landing, not just a gap.
  else if(from&&t-to>.42)break
 }
 if(!from||to-from>o.deep+2*o.body||from<.1)return null;
 if(walk16(X,Z,p.y,to+o.body))return null;
 const len=to+o.out,g=townSurface(X(len),Z(len),p.y+.42);
 if(!g||g.y-p.y>.36||p.y-g.y>1.1||blockTown(X(len),Z(len),g.y,1.91))return null;
 // Along the edge or straight at it: compare how far away it is to the left and to the right.
 const side=s=>{for(let t=.02;t<from+.8;t+=.05)if(blockTown(X(t)-dz*.3*s,Z(t)+dx*.3*s,p.y+.3,o.height,.05))return t;return null},L=side(1),R=side(-1);
 const slant=L===null||R===null?0:Math.atan2(R-L,.6);
 const mid=(from+to)/2,v=clamp(hypot(p.vx,p.v),o.slow,o.fast*(bag.boost?1.24:1)),c=mid/len;
 // rise is a quarter of a metre below the edge: there the root of the figure passes, hips over the edge, legs drawn up beside it.
 // Over the outer parts the legs are still or already lower, but never in the way.
 const drop=g.y-p.y;let arc=max(.34,rise+.02-drop*c);
 for(let i=1;i<24;i++){const u=i/24,t=u*len;if(t>from+o.body&&t<to-o.body)arc=max(arc,(rise-.14-drop*u)/max(.4,bump16(u,c)))}
 if(arc>1.35)return null;
 for(let i=1;i<24;i++){const u=i/24,t=u*len;if(blockTown(X(t),Z(t),p.y+drop*u+arc*bump16(u,c)+.36,1.12,t>from-.1&&t<to+.1?.04:o.body-.02))return null}
 const way=abs(slant)>.5?'seite':v>7.4&&(rise>.74||to-from>1.05)?'katze':'flanke';
 return {x:X(len),z:Z(len),y:g.y,len,dur:Math.ceil(max(len/v,arc/(7*c))/H-1e-6)*H,v,arc,c,dx,dz,rise,slant,way,
  hand:{x:X(mid),y:p.y+rise+.26,z:Z(mid)},side:abs(slant)>.18?Math.sign(slant):(p.hops16||0)%2?-1:1}
}
/** 0 at both ends, 1 at c, without a kink at the top. */
const bump16=(u,c)=>u<c?sin(PI/2*u/c):cos(PI/2*(u-c)/(1-c));
function vault16(p,x,z){
 if(p.surface==='Bank'||p.surface==='Mauer'||p.surface==='Geländer')return false;
 const h=plan16(p,x,z);if(!h)return false;
 action('vault',h.dur,h.x,h.y,-h.z);p.face=Math.atan2(h.dx,h.dz);p.hop=h;p.hops16=(p.hops16||0)+1;
 // The first step belongs to this tick, otherwise the figure would stand still for a moment.
 p.age=H;hopStep16(p);return true
}
function hopStep16(p){
 const h=p.hop,u=p.age>p.dur-1e-6?1:p.age/p.dur;p.phase=u;p.x=mix(p.fx,p.tx,u);p.s=mix(p.fs,p.ts,u);
 p.y=mix(p.fy,p.ty,u)+h.arc*bump16(u,h.c);
 if(u<1)return;
 // Out as fast as in. No gift on top, the flow counts the move.
 p.mode='';p.ground=true;p.vx=h.dx*h.v;p.v=-h.dz*h.v;p.land=.05;p.coy=.10;p.hop=null;p.hopped16=h.way;move('land');if(night)night.vaults++
}
/** The camera takes only a part of the hop, otherwise the picture would jerk at every bench. */
// p.y is already mixed between two steps here, so the clock of the hop has to be as well.
const sway16=p=>p.mode==='vault'&&p.hop?-.62*p.hop.arc*bump16(clamp((p.age-(typeof glide!=='undefined'&&glide.exact?H*(1-glide.share):0))/p.dur),p.hop.c):0;
/**
 * The pose over the obstacle. flanke: one hand on the edge, both legs swing past on the other side. seite: the same from a slanted
 * run-up, more upright, one leg after the other. katze: both hands, head first, the knees come through between the arms.
 */
function hopPose16(a,p){
 const h=p.hop;if(p.mode!=='vault'||!h)return;
 const {hip,chest,head,sides}=a.body14,u=clamp(p.age/p.dur),c=h.c,cat=h.way==='katze',slant=h.way==='seite',S=h.side;
 // k: 0 at the jump, 1 with the body over the hand, 2 at the landing.
 const k=u<c?u/c:1+(u-c)/(1-c),q=list=>key14(k,list),set=(j,x,y,z,o)=>j.quaternion.copy(turn14(x,y,z,o));
 const roll=cat?0:-S*q([[0,.04],[.55,slant?.4:.62],[1.1,slant?.5:.84],[1.6,.22],[2,0]]);
 const lean=cat?q([[0,.5],[.5,1.02],[1,1.2],[1.5,.5],[2,.34]]):q([[0,.4],[.6,.5],[1.1,.34],[1.6,.24],[2,.36]]);
 hip.position.set(-S*(cat?0:.10)*q([[0,0],[1,1],[2,0]]),cat?q([[0,.72],[.5,.70],[1,.62],[1.5,.62],[2,.68]]):q([[0,.72],[.6,.58],[1.05,.50],[1.6,.6],[2,.68]]),cat?q([[0,0],[.6,-.12],[1.1,-.1],[2,0]]):0);
 set(hip,cat?q([[0,.1],[.5,.5],[1,.5],[1.5,-.1],[2,0]]):0,cat?0:S*q([[0,0],[1,.3],[1.7,.1],[2,0]]),roll);
 set(chest,lean,cat?0:S*q([[0,0],[.9,-.35],[2,0]]),-roll*.35);
 set(head,-lean*.62-(cat?.3:.05),cat?0:-S*.1,-roll*.5);
 for(const s of sides){
  const near=s.a===S;
  let D,E,F;
  if(cat){D=q([[0,.3],[.45,-.35],[1,1.75],[1.45,2.05],[2,s.a>0?.95:.45]]);E=q([[0,.5],[.45,.5],[1,2.3],[1.5,1.9],[2,s.a>0?.8:.55]]);F=s.a*.07}
  else if(slant){const late=near?.28:0;D=key14(k-late,[[0,.4],[.6,1.25],[1.1,1.62],[1.6,.8],[2,.35]]);E=key14(k-late,[[0,.6],[.5,.6],[1.1,.35],[1.6,.6],[2,.5]]);F=s.a*.06}
  else{D=q([[0,near?-.2:.6],[.55,.85],[1.1,1.34],[1.6,1.05],[2,near?.3:.9]]);E=q([[0,.5],[.55,near?1.3:1.0],[1.1,near?.95:.6],[1.6,.75],[2,near?.5:.8]]);F=-S*.10+s.a*.03}
  set(s.thigh,-D,0,F);set(s.shin,E,0,0);set(s.foot,q([[0,.2],[1,.45],[2,0]]),s.a*.09,0);
  // Free arm: out and back for balance. The arm that holds is placed below.
  set(s.arm,cat?q([[0,-1.2],[.5,-2.0],[1.2,-1.1],[1.7,.5],[2,.2]]):near?q([[0,-.9],[.5,-1.2],[1.4,.4],[2,.3]]):q([[0,.4],[1,-.7],[2,-.5]]),0,s.a*(cat?.15:near?.25:q([[0,.3],[1,1.15],[2,.4]])),'ZXY');
  set(s.elbow,cat?-.35:near?-.3:-.75,0,0);set(s.hand,0,0,0);
  if(!cat&&!near)continue;
  const on=smooth(clamp((k-.35)/.35))*(1-smooth(clamp((k-(cat?1.12:1.25))/.3)));if(!on)continue;
  const X=h.hand.x-a.root.position.x+(cat?s.a*.19:S*.30)*h.dz,Z=h.hand.z-a.root.position.z-(cat?s.a*.19:S*.30)*h.dx,r=a.root.rotation.y;
  a.reach14(s,V(cos(r)*X-sin(r)*Z,h.hand.y+.03-a.root.position.y,sin(r)*X+cos(r)*Z),V(s.a*.8,.1,-1),on)
 }
}
