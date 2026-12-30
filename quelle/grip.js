// One key for the hands: walls, downpipes, bars, wires, crates, garden walls and the bank of the river. A tap takes hold,
// holding goes on up as long as there is a way. Low lets go, as before. The way with the jump key stays exactly what it was.
// wall: reach on the ground, as far as with a jump. air: reach in flight. tap: a press a little too early still counts.
// low, high: height of an edge one can climb onto from standing. far: how far ahead it may lie.
const grip18={wall:1.57,air:1.15,tap:.28,low:.34,high:2.15,far:1.2};
/** An edge straight ahead that carries the figure, with room to stand on it: crates, walls, trunks, balconies. dx, dz: on the map. */
function ledge18(p,dx,dz){
 const o=grip18,X=t=>p.x+dx*t,Z=t=>-p.s+dz*t;let old=p.y;
 for(let t=.12;t<=o.far;t+=.07){
  const g=townSurface(X(t),Z(t),p.y+o.high);if(!g)return null;
  // A slope or a step belongs to walking. Only a real edge counts.
  if(g.y-old<.3){
   // Something that rises higher than the arms reach.
   if(blockTown(X(t),Z(t),max(g.y,p.y)+.3,1.4,.04))return null;
   old=g.y;continue
  }
  if(g.y-p.y<o.low){old=g.y;continue}
  for(const deep of [.44,.32,.2]){
   const h=townSurface(X(t+deep),Z(t+deep),g.y+.22);
   if(!h||abs(h.y-g.y)>.22||blockTown(X(t+deep),Z(t+deep),h.y,1.89,.2))continue;
   // The way up has to be free as well, a roof or a balcony above is not.
   const up=h.y-p.y;for(const k of [.35,.7,1])if(blockTown(p.x,-p.s,p.y+up*k,1.6,.12))return null;
   return {x:X(t+deep),z:Z(t+deep),y:h.y,up,dx,dz,edge:{x:X(t),y:g.y,z:Z(t)}}
  }
  // No room on this step. The next one behind it may still be in reach.
  old=g.y
 }
 return null
}
/** The bar one reaches with a jump on the spot. */
const overBar18=p=>bars17.find(b=>{const x=p.x-b.x0,z=-p.s-b.z0,u=x*b.ax+z*b.az,up=b.y-p.y-swing17.arm;return u>.4&&u<b.len-.4&&abs(x*b.az-z*b.ax)<swing17.near*.8&&up>-swing17.low&&up<1.6+swing17.high});
/** What the hands would take here: {way, w, l}, or null. x, z: the direction of the stick on the map, 0 without one. any: also what lies behind the figure. */
function hands18(p,x=0,z=0,any=true){
 if(p.mode||p.low&&p.ground&&blockTown(p.x,-p.s,p.y,1.91,.23))return null;
 const o=grip18,n=hypot(x,z),aim=n>.3,dx=aim?x/n:sin(p.face),dz=aim?z/n:cos(p.face);
 if(p.ground&&(!p.race||p.race.id===2)){if(underWire16(p))return {way:'seil'};if(overBar18(p))return {way:'stange'}}
 const w=wallAt(p.x,-p.s,p.y),ahead=w?-dx*w.nx-dz*w.nz:0;
 const wall=w&&w.dist<(p.ground?o.wall:o.air)&&ahead>(any?aim?-.35:-2:.45);
 // A crate right in front of the figure comes before a wall beside it.
 const l=p.ground&&!p.race&&(!wall||ahead<.6)?ledge18(p,dx,dz):null;if(l)return {way:'kante',l};
 if(!wall)return null;
 if((!p.race||p.race.id===2)&&reachPipe17(w,p))return {way:'rohr',w};
 return p.y<roofY(w.h,p.x)-1.37&&canHang11(w,clamp(w.u,-w.l+.55,w.l-.55))&&!covered17(w,p)?{way:'wand',w}:null
}
/** A tick with the key. True once the hands have taken something. x, z as in the simulation: z points up the map. */
function gripStep18(p,i,x,z){
 p.grab18=i.grip?grip18.tap:max(0,(p.grab18||0)-H);
 const tap=p.grab18>0;if(!tap&&!i.gripHold||i.low&&!i.softLow||p.block)return false;
 // Held while running the key only takes what lies ahead, and looks for it a few times a second.
 if(!i.grip&&p.ticks%4)return false;
 const h=hands18(p,x,-z,tap||!p.ground);if(!h)return false;
 p.grab18=0;
 if(h.way==='wand')return roofGrip(h.w);
 if(h.way==='rohr'){takePipe17(p,reachPipe17(h.w,p),p.ground?3.6:max(0,min(p.vy,pipe17.up)));return true}
 if(h.way==='kante'){mantle18(p,h.l);return true}
 // Up to the bar or the wire above: they are caught in flight like after a jump.
 if(!tap)return false;
 p.wish16=.5;p.vy=8.4;p.ground=p.low=false;p.coy=p.buffer=p.slide=0;p.launch=null;p.lift17=true;move('takeoff');events('jump');return false
}
/** Onto the edge: first up, then forward, in one move. */
function mantle18(p,l){
 action('mantle',mix(.34,.60,clamp((l.up-grip18.low)/1.8)),l.x,l.y,-l.z);p.lift18=l;p.face=Math.atan2(l.dx,l.dz);move('pull')
}
function mantleStep18(p){
 const u=p.age>p.dur-1e-6?1:p.age/p.dur,f=smooth(clamp((u-.42)/.58));
 p.x=mix(p.fx,p.tx,f);p.s=mix(p.fs,p.ts,f);p.y=mix(p.fy,p.ty,smooth(clamp(u*1.4)))+.10*sin(PI*u);
 if(u<1)return;
 p.mode='';p.lift18=null;p.ground=true;p.coy=.1;p.land=.1;p.vy=0;move('land');events('land')
}
/** Both palms on the edge until the body is above it. */
function mantlePose18(a,p){
 const l=p.lift18;if(p.mode!=='mantle'||!l)return;
 const u=clamp(p.age/p.dur),on=smooth(clamp(u/.12))*(1-smooth(clamp((u-.62)/.25))),r=a.root.rotation.y;if(!on)return;
 for(const s of a.body14.sides){
  const X=l.edge.x+l.dx*.07+l.dz*s.a*.19-a.root.position.x,Z=l.edge.z+l.dz*.07-l.dx*s.a*.19-a.root.position.z;
  a.reach14(s,V(cos(r)*X-sin(r)*Z,l.edge.y+.03-a.root.position.y,sin(r)*X+cos(r)*Z),V(s.a*.8,.2,-1),on)
 }
}
/** Out of the water at the nearest bank, whichever way the figure looks. */
function bank18(p){
 for(const k of [0,.7,-.7,1.4,-1.4,2.2,-2.2,PI])if(shore16(p,sin(p.face+k),cos(p.face+k)))return true;
 return false
}
/** A bank within arm's reach of the swimmer. */
const nearBank18=p=>{for(let k=0;k<8;k++){const x=p.x+1.25*sin(k*PI/4),z=-p.s+1.25*cos(k*PI/4);if(!wet16(x,z)&&townSurface(x,z,river16.top+river16.high)?.y<=river16.top+river16.high)return true}return false};
/** What the two keys would do right now. Named after that, they need no table to learn. */
function names18(p){
 const m=p.mode,run=p.slide>0||hypot(p.vx,p.v)>(names18.run?4.3:4.9)&&p.ground&&!m;names18.run=run;
 if(m==='sit')return {up:'Weiter',down:'Weiter'};
 return {up:m==='hang'||m==='pipe'?'Hoch':m==='wire'||m==='bar'?'Halten':m==='swim'?'Raus':'Klettern',
  down:m==='hang'||m==='climb'||m==='wire'||m==='bar'?'Los':m==='pipe'?'Runter':m==='ink'?'Stopp':run?'Rutschen':'Bücken'}
}
