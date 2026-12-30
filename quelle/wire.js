// Steel cables over street and river. Grab one in a jump and glide: weight pulls, friction brakes, and letting go keeps the speed.
// from, to: where the masts stand. roof: on top of the house there. up: height of the cable over the ground at that end.
// sag: how deep it hangs, as a share of its length. Shortly before the end it nearly runs level, so it brakes by itself.
const cables16def=[
 {name:'Inselseil',from:{x:-117.65,z:101.3,roof:true},to:{x:14.5,z:92},up:[2.62,3.3],sag:.014},
 {name:'Steilseil',from:{x:36.8,z:69.9,roof:true},to:{x:109,z:78},up:[2.62,4.7],sag:.018},
 {name:'Heimseil',from:{x:151.7,z:85.2,roof:true},to:{x:48.6,z:97},up:[2.62,3.3],sag:.014},
 {name:'Badeseil',from:{x:-140.3,z:-60.2,roof:true},to:{x:-57,z:-52,pile:true},up:[2.62,3.6],sag:.016}
];
// The lookout on the island: crates, each one jump higher than the last.
const crates16=[[29.9,70.9,0],[31.0,73.2,1],[33.5,73.7,2],[35.3,72.0,3],[36,69.6,4]].map(([x,z,k])=>({x,z,a:1.2,b:1.2,top:2.1+1.32*(k+1),k}));
// grip: from the hands to the soles. free: how far from the masts a hold is possible. roll, air: friction of the pulley and the wind.
const glide16={grip:1.60,drop:.62,wide:.37,free:1.1,ahead:1.9,near:.85,high:.88,low:1.2,pull:20.2,roll:.011,air:.0042,start:3.2,brake:6.5,leap:5.4};
let cables16=[],wireArt16=null;
/** Adds crates, masts and cables to the city. Called once the index of the houses exists. */
function wires16(m,put){
 if(!m.hasWires16)for(const c of crates16)m.tops.push({x:c.x,z:c.z,a:c.a,b:c.b,c:1,s:0,lo:2.0,y:c.top,kind:'kiste',crate16:c.k});
 if(!m.hasWires16)for(const c of crates16)put({...m.tops.find(o=>o.crate16===c.k),prop:true},max(c.a,c.b)+4);
 const foot=q=>q.pile?river16.top-1.6:townSurface(q.x,q.z,q.roof?100:m.ground(q.x,q.z)+3)?.y??m.ground(q.x,q.z);
 cables16=cables16def.map((d,i)=>{
  const a=[d.from.x,foot(d.from),d.from.z],b=[d.to.x,foot(d.to),d.to.z],A=a[1]+d.up[0],B=(d.to.pile?river16.top:b[1])+d.up[1],len=hypot(b[0]-a[0],b[2]-a[2]);
  return {i,name:d.name,a,b,A,B,len,sag:d.sag*len,dx:(b[0]-a[0])/len,dz:(b[2]-a[2])/len}
 });
 for(const w of cables16)for(const [x,z] of [...legs16(w),[w.b[0],w.b[2]]]){
  const low=x===w.b[0],y=low?w.b[1]:townSurface(x,z,w.a[1]+.5)?.y??w.a[1],mast={x,z,a:.1,b:.1,c:1,s:0,lo:y-.2,y:(low?w.B:w.A)+.2,kind:'mast',prop:true};put(mast,4)
 }
 m.hasWires16=true
}
/** The upper end stands on two legs, so that one can run through between them. */
const legs16=w=>[-1,1].map(k=>[w.a[0]+w.dz*k*.82,w.a[2]-w.dx*k*.82]);
/** Height of the cable, d metres along the ground from its upper end. */
function lineY16(w,d){const t=d/w.len;return mix(w.A,w.B,t)-4*w.sag*t*(1-t)}
const slope16=(w,d)=>((w.B-w.A)-4*w.sag*(1-2*d/w.len))/w.len;
/** The cable within reach of the hands, or null. */
function reachWire16(p){
 const g=glide16,x=p.x,z=-p.s;
 for(const w of cables16){
  const d=(x-w.a[0])*w.dx+(z-w.a[2])*w.dz,off=abs((x-w.a[0])*w.dz-(z-w.a[2])*w.dx);
  // Right in front of the frame a jump on the spot is enough, as long as the figure looks along the cable.
  if(d<g.free-(sin(p.face)*w.dx+cos(p.face)*w.dz>.5?g.ahead:.75)||d>w.len-g.brake||off>g.near)continue;
  // A little out of reach it is still caught, and just as well when the jump has gone past it up to the chest.
  const up=lineY16(w,d)-(p.y+g.grip+g.drop);if(up<g.high&&up>-g.low)return {w,d:max(d,g.free)}
 }
 return null
}
function grabWire16(p){
 // A short tap on the steep roof is over before the frame. The wish to jump still counts for half a second.
 if(p.ground&&!p.wish16||p.race&&p.race.id!==2||p.mode||p.block||p.low||p.vy>7)return false;
 const r=reachWire16(p);if(!r)return false;
 const {w,d}=r,v=p.vx*w.dx-p.v*w.dz;
 Object.assign(p,{mode:'wire',cable:{w,d,v:max(glide16.start,v),from:d,x:p.x-w.a[0]-w.dx*d,z:-p.s-w.a[2]-w.dz*d,y:p.y+glide16.grip+glide16.drop-lineY16(w,d),swing:0,rock:0},age:0,dur:1,vy:0,buffer:0,wall:0,launch:null,ground:false});
 p.face=Math.atan2(w.dx,w.dz);move('wire');events('grab');visit('Drahtseil');return true
}
function wireStep16(p,i){
 const c=p.cable,w=c.w,g=glide16,m=slope16(w,c.d),n=sqrt(1+m*m),k=Math.exp(-p.age*9);
 // Along the cable: gravity, rolling friction, wind. The last metres have a brake of rubber.
 let a=-g.pull*m/n-g.roll*g.pull-g.air*c.v*c.v;if(w.len-c.d<g.brake)a-=max(0,c.v-3)*3.4;
 const old=c.v;c.v=max(.9,c.v+a*H);c.d+=c.v/n*H;
 // The body swings behind every change of speed, like a pendulum.
 c.rock+=(-(c.v-old)/H*.045-c.swing*13-c.rock*2.4)*H;c.swing+=c.rock*H;
 p.vx=w.dx*c.v/n;p.v=-w.dz*c.v/n;p.vy=0;p.phase+=c.v*H/6;
 p.x=w.a[0]+w.dx*c.d+c.x*k;p.s=-(w.a[2]+w.dz*c.d+c.z*k);p.y=lineY16(w,c.d)-g.drop-g.grip+c.y*k;
 const end=c.d>=w.len-g.free-.5;
 // A second tap right after the grab is meant for the grab.
 if(end||p.age>.25&&(i.jump||i.low&&!i.softLow)){
  p.mode='';p.cable=null;p.block=.7;p.coy=p.buffer=0;p.lock=.12;p.vy=i.jump?g.leap:end?1.5:0;move('air');events(i.jump?'jump':'drop');
  if(c.d-c.from>12)p.ride16=w.name
 }
}
/** The camera turns with the ride for the first moment. Whoever looks around keeps the view for the whole ride. */
function wireView16(dt){
 const c=P.cable;if(P.mode!=='wire')return;
 if(viewOwner!==null||drag||padLook16)c.look=true;
 if(c.look||P.age>(calm?2.4:1.1)||!followCam)return;
 const d=wrap15(Math.atan2(c.w.dx,-c.w.dz)-yaw),fast=(calm?1.1:4.4)*dt;yaw+=clamp(d*(1-Math.exp(-dt*3.6)),-fast,fast)
}
/** Close to the upper end of a cable: which one. */
const startWire16=p=>cables16.find(w=>hypot(p.x-w.a[0],-p.s-w.a[2])<3.4&&abs(p.y-w.a[1])<1.6);
/** Whether a jump on the spot is enough there. Otherwise the hint says where to go. */
function underWire16(p){
 const w=startWire16(p);if(!w)return false;const x=p.x-w.a[0],z=-p.s-w.a[2],g=glide16;
 return abs(x*w.dz-z*w.dx)<g.near-.05&&x*w.dx+z*w.dz>=g.free-(sin(p.face)*w.dx+cos(p.face)*w.dz>.5?g.ahead:.75)
}
function wirePose16(a,p){
 if(p.mode!=='wire'||!p.cable)return;
 const {hip,chest,head,sides}=a.body14,c=p.cable,on=smooth(clamp(p.age/.16)),fast=clamp((c.v-3)/9),s=clamp(c.swing+.10+.30*fast,-.6,.9),w=sin(p.phase*TAU);
 // Hanging from both hands: the hips trail behind, the knees come up, the head looks ahead.
 hip.position.set(0,.80-.06*s,-.34*s);hip.quaternion.copy(turn14(s*.75,0,.03*w));
 chest.quaternion.copy(turn14(-.10,0,-.04*w));head.quaternion.copy(turn14(-.42*s-.08,.08*w,0));
 for(const f of sides){
  const q=f.a>0?1:0,D=.42+.35*fast+q*.34+.05*w*f.a,E=.75+.4*fast+q*.35;
  f.thigh.quaternion.copy(turn14(-D,0,f.a*.05));f.shin.quaternion.copy(turn14(E,0,0));f.foot.quaternion.copy(turn14(.55,f.a*.08,0));f.hand.quaternion.copy(turn14(0,0,0));
  a.reach14(f,V(f.a*glide16.wide,glide16.grip,.03),V(f.a*1,-.35,-.25),on)
 }
}
/** Masts, cables, crates and the trolley. */
function setupWires16(){
 const root=group(town.root,'Seile'),mat=relight13(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'wall'),ink=0x17112f,warm=0xffc23a,cold=0x54e6ff,rose=0xff5f9e;
 for(const w of cables16){
  const g=group(root,'Seil'+w.i,w.a[0],0,w.a[2]),m=batch(g,mat),N=26,turn=Math.atan2(w.dx,w.dz);
  for(let j=0;j<N;j++){
   const d=w.len*j/N,e=w.len*(j+1)/N,y=lineY16(w,d),Y=lineY16(w,e),l=hypot(e-d,Y-y),geo=new T.CylinderGeometry(.028,.028,l+.02,5).rotateX(PI/2);
   geo.rotateX(-Math.atan2(Y-y,e-d)).rotateY(turn).translate(w.dx*(d+e)/2,(y+Y)/2,w.dz*(d+e)/2);m.part(geo,j%2?0x2a2148:0x8f86b8)
  }
  // Below a frame with two legs, above a mast.
  const post=(x,z,y0,y1,col)=>{
   const h=y1-y0;m.part(new T.CylinderGeometry(.07,.095,h,8),ink,x,y0+h/2,z,0,.014);
   for(let k=0;k<3;k++)m.part(new T.CylinderGeometry(.105,.105,.15,8),k%2?0xfff3d2:col,x,y1-.34-k*.15,z);
   m.part(new T.BoxGeometry(.42,.07,.42),ink,x,y0+.03,z,0,0,0,turn);m.part(new T.SphereGeometry(.12,10,7),col,x,y1+.03,z,0,.014)
  };
  for(const [x,z] of legs16(w))post(x-w.a[0],z-w.a[2],townSurface(x,z,w.a[1]+.5)?.y??w.a[1],w.A+.2,warm);
  m.part(new T.BoxGeometry(1.7,.13,.13),warm,0,w.A+.06,0,0,.014,0,turn);
  post(w.b[0]-w.a[0],w.b[2]-w.a[2],w.b[1],w.B+.28,rose);
  // The rubber brake before the lower end.
  const e=w.len-glide16.free-.35,y=lineY16(w,e);m.part(new T.BoxGeometry(.2,.2,.42),rose,w.dx*e,y,w.dz*e,0,.012,0,turn);m.finish()
 }
 for(const c of crates16){
  const g=group(root,'Kiste'+c.k,c.x,0,c.z),m=batch(g,mat),h=c.top-1.9,col=[0x3f7fd0,0xd0577f,0x3aa58c,0x8a62c8,0xd98a3a][c.k],e=c.a;
  m.box(0,1.9+h/2,0,2*e,h,2*e,col);
  for(const x of [-1,1])for(const z of [-1,1])m.box(x*(e-.06),1.9+h/2,z*(e-.06),.16,h+.02,.16,ink);
  for(let y=c.top;y>2.4;y-=1.32){for(const s of [-1,1]){m.box(0,y-.07,s*(e-.02),2*e+.06,.15,.1,ink);m.box(s*(e-.02),y-.07,0,.1,.15,2*e+.06,ink)}
   for(const s of [-1,1])for(let k=-2;k<=2;k++){m.box(k*.38,y-.71,s*(e+.012),.07,.98,.03,0x241a44);m.box(s*(e+.012),y-.71,k*.38,.03,.98,.07,0x241a44)}}
  m.box(0,c.top-.006,0,2*e-.24,.03,2*e-.24,k16tone(col));m.finish()
 }
 const t=group(root,'Rolle'),m=batch(t,mat);
 m.part(new T.CylinderGeometry(.075,.075,.05,12),warm,0,0,.11,PI/2,.012);m.part(new T.CylinderGeometry(.075,.075,.05,12),warm,0,0,-.11,PI/2,.012);
 // The head is wider than the shoulders are high: a yoke above the cap, a strap on each side of the head and a grip at its end.
 const {drop,wide}=glide16;m.box(0,-.07,0,.055,.15,.28,ink);m.box(0,-.145,0,.06,.05,2*wide+.06,ink);
 for(const s of [-1,1]){m.box(0,-(.145+drop)/2,s*wide,.03,drop-.145,.045,cold);m.part(new T.CylinderGeometry(.036,.036,.15,8),warm,0,-drop,s*wide,PI/2,.012)}m.finish();wireArt16={root,trolley:t}
}
const k16tone=c=>{const v=new T.Color(c);return v.lerp(new T.Color(0xfff0d0),.32).getHex()};
/** The trolley rides with the figure and otherwise waits at the cable that is closest. */
function drawWires16(){
 if(!wireArt16)return;
 const t=wireArt16.trolley,c=P.cable,w=c?c.w:cables16.reduce((a,b)=>hypot(P.x-b.a[0],P.s+b.a[2])<hypot(P.x-a.a[0],P.s+a.a[2])?b:a);
 let d=c?(P.x-w.a[0])*w.dx+(-P.s-w.a[2])*w.dz:glide16.free;
 t.position.set(w.a[0]+w.dx*d,lineY16(w,d),w.a[2]+w.dz*d);t.rotation.set(0,Math.atan2(w.dx,w.dz)+PI/2,0)
}
