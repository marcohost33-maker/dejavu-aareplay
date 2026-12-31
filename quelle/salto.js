// A somersault in free play: on the spot backwards, on the run the way the stick points. The whole arc is checked before the feet
// leave the ground, and it ends on the surface it began on. Gaps between roofs stay a matter for the jump.
// The key beside the jump on a phone: salto or the sidestep of before. In time trials and at night it is always the sidestep.
let dash27='salto';
const dashSalto27=()=>dash27==='salto'&&free&&quick27(P);
function nameDash27(){const b=$('dash'),name=dashSalto27()?'Salto':'Schritt';if(b.textContent!==name)b.textContent=name}
const narrow27=['Geländer','Markise','Bank'];
/** Direction, height and landing place, or null without room. x, z as in the simulation: z points up the map. */
function plan27(p,x,z){
 const n=hypot(x,z),still=n<.26,side=x*cos(yaw)-z*sin(yaw),ahead=x*sin(yaw)+z*cos(yaw);
 const lat=!still&&abs(side)>1.3*abs(ahead)?Math.sign(side):0,back=still||!lat&&ahead<0,dx=still?0:x/n,dz=still?0:-z/n;
 const base=townSurface(p.x,-p.s,p.y+.06);if(!base||abs(base.y-p.y)>.08||narrow27.includes(base.type))return null;
 const v=hypot(p.vx,p.v),dist=still?0:lat?2.1:back?1.55:clamp(1.95+v*.29,2.05,4.55),dur=(lat?84:90)*H,arc=22*dur*dur/8;
 const same=(g,y,room)=>g&&g.house===base.house&&abs(g.y-y)<=room;
 for(const part of still?[1]:[1,.8,.6]){
  const L=dist*part,X=p.x+L*dx,Z=-p.s+L*dz,end=townSurface(X,Z,p.y+.82);
  if(!same(end,p.y,.78)||narrow27.includes(end.type)||blockTown(X,Z,end.y,1.93,.31))continue;
  if(![[.23,0],[-.23,0],[0,.23],[0,-.23]].every(([a,b])=>same(townSurface(X+a,Z+b,end.y+.24),end.y,.18)))continue;
  let ok=true;
  for(let i=0,m=Math.round(dur/H);ok&&i<=m;i++){
   const u=i/m,x=mix(p.x,X,u),z=mix(-p.s,Z,u),y=mix(p.y,end.y,u)+4*arc*u*(1-u),g=townSurface(x,z,y+.16);
   ok=!!g&&g.house===base.house&&g.y<=y+.06&&y-g.y<=3.2&&!blockTown(x,z,y,1.94,.4)
  }
  if(ok)return {name:lat?'Seitensalto':back?'Rückwärtssalto':'Vorwärtssalto',lat,dir:lat||(back?-1:1),face:still?p.face:Math.atan2(dx,dz)+(lat?lat*PI/2:back?PI:0),dx,dz,L,X,Z,y:end.y,dur,arc,v:min(v,L/dur)}
 }
 return null
}
// A stick held softly only sneaks. That does not keep anybody down, but a low ceiling does, plan27() sees it.
function salto27(p,x,z){
 if(p.mode||!quick27(p)||p.toss18||!p.ground||p.dash||p.slide||p.cool)return false;
 const g=plan27(p,x,z);if(!g){say('Salto  ·  Hier fehlt Platz zum Landen',1.1);return false}
 action('salto',g.dur,g.X,g.y,-g.Z);p.turn27=g;p.face=g.face;p.low=false;p.launch=null;p.wall=p.wallT=p.grab18=p.cushion10=p.wish16=0;
 move('takeoff');events('jump');return true
}
function saltoStep27(p){
 const g=p.turn27,t=p.age>p.dur-1e-6?1:p.age/p.dur,x=mix(p.fx,p.tx,t),s=mix(p.fs,p.ts,t),y=mix(p.fy,p.ty,t)+4*g.arc*t*(1-t),end=t===1?townSurface(x,-s,y+.08):null;
 if(blockTown(x,-s,y,1.9,.3)||t===1&&(!end||abs(end.y-y)>.08)){
  // Somebody has walked into the way since. Then it goes down from here as after any jump.
  Object.assign(p,{mode:'',turn27:null,vx:0,v:0,vy:0,block:.18,cool:.26});move('air');return
 }
 Object.assign(p,{x,s,y,vx:g.dx*g.L/p.dur,v:-g.dz*g.L/p.dur,vy:(p.ty-p.fy+4*g.arc*(1-2*t))/p.dur});if(t>=.1)move('air');
 if(t<1)return;
 Object.assign(p,{mode:'',turn27:null,ground:true,y:end.y,surface:end.type,vx:g.dx*g.v,v:-g.dz*g.v,vy:0,land:.14,coy:.1,cool:.26});move('land');events('land');
 // The flow measures long jumps from where the feet left the ground. For it this flight begins and ends here.
 if(p.flow){p.flow.x=p.x;p.flow.s=p.s;p.flow.house=null;link13(p,g.name,g.lat?45:40,'Salto')}
}
/** Tucks in, turns once and opens again before the landing. Only the figure turns, camera and position do not. */
function saltoPose27(a,p){
 const g=p.turn27;if(p.mode!=='salto'||!g)return;
 const {hip,chest,head,sides}=a.body14,u=clamp((p.age-(glide.exact?H*(1-glide.share):0))/p.dur);
 const on=smooth(clamp(u/.15))*smooth(clamp((1-u)/.16)),tuck=smooth(clamp((u-.06)/.25))*smooth(clamp((.94-u)/.25)),angle=TAU*g.dir*smooth(clamp((u-.035)/.93));
 a.lift15();const set=(j,x,y,z)=>j.quaternion.slerp(turn14(x,y,z,'XYZ'),on);
 hip.position.lerp(V(0,.80+.10*tuck,0),on);set(hip,0,0,0);hip.quaternion.premultiply(turn14(g.lat?0:angle,0,g.lat?angle:0,'XYZ'));
 set(chest,.18+.45*tuck,0,0);set(head,-.10+.14*tuck,0,0);
 for(const s of sides){
  const k=s.a,thigh=.18+tuck*(g.lat?1.23+k*.26:1.67),knee=.24+tuck*(g.lat?1.51:2.03);
  set(s.thigh,-thigh,0,k*(g.lat?.44:.11));set(s.shin,knee,0,0);set(s.foot,thigh-knee+.21,0,0);
  set(s.arm,-2.61+1.92*tuck,0,k*(g.lat?.82:.35));set(s.elbow,-.22-.8*tuck,0,0);set(s.hand,.08,0,0)
 }
 if(u<.15||u>.84)soles27(a,p)
}
/** Lifts the figure until no point of either shoe lies below the ground, at take-off and landing. */
function soles27(a,p){
 const {hip,sides}=a.body14,base=townSurface(p.x,-p.s,p.y+.36);if(!base||base.y<p.y-.46||base.y>p.y+.16)return;
 const at=(x,z)=>{const g=townSurface(p.x+x,-p.s+z,p.y+.36);return g&&g.type===base.type&&abs(g.y-base.y)<.12?g.y:base.y},h=base.type==='Dach'?base.house:null;
 const dx=h?0:(at(.25,0)-at(-.25,0))*2,dz=h?0:(at(0,.25)-at(0,-.25))*2;let lift=0;
 for(const s of sides){
  const mesh=s.foot.children[0];mesh.updateWorldMatrix(true,false);const e=mesh.matrixWorld.elements,q=mesh.geometry.attributes.position;
  for(let i=0;i<q.count;i++){
   const x=q.getX(i),y=q.getY(i),z=q.getZ(i),X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];
   lift=max(lift,(h?roofY(h,X):base.y+dx*(X-p.x)+dz*(Z+p.s))-Y+.001)
  }
 }
 hip.position.y+=min(.24,lift)
}
