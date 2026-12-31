// Downpipes. Every house has one: up faster than along the wall, down in one slide without a hard landing, and off to every side.
// The figure decides at every moment. Yellow clamps mark what can be held, like on the cables.
// off: axis of the pipe to the wall. body: the figure to the wall. neck: length of the bend below the gutter. near: how far beside it a hand still finds it.
const pipe17={off:.17,body:.50,near:.75,neck:1.15,out:[.7,.55],down:3.1,slide:9,brake:20,end:2.6,edge:.62,over:.72};
let pipes17=[];
/** Where the figure hangs from the gutter: the same place as after an ordinary climb. */
const headY17=q=>q.eave-1.58;
/** Distance from the wall. Below: of the figure at the height of its soles, it goes round the eaves. Then: of the pipe itself. */
const bodyD17=(q,y)=>mix(pipe17.body,1.09,smooth(clamp((y-headY17(q)+pipe17.out[0])/pipe17.out[1])));
const axisD17=(q,y)=>mix(pipe17.off,pipe17.over,smooth(clamp((y-q.lip+.2+pipe17.neck)/pipe17.neck)));
/** Called once the index of the houses exists. Only pipes that are free from the ground to the roof are built. */
function layPipes17(m){
 pipes17=[];
 for(const h of m.homes){
  const n=h.id%2?1:-1,e=(h.id>>1)%2?1:-1,want=h.edge?2:1;let got=0;
  for(const [a,b] of [[n,e],[-n,-e],[n,-e],[-n,e]]){
   if(got===want)break;
   const z=h.z+b*(h.d/2-pipe17.edge),w={nx:a,nz:0,h,l:h.d/2,u:-(z-h.z)*a,ang:Math.atan2(a,0),dist:0},[X]=placeWall(w,w.u,1.09),q={h,w,eave:roofY(h,X),lip:roofY(h,placeWall(w,w.u,pipe17.over)[0])};
   const [x0,z0]=placeWall(w,w.u,pipe17.body),g=townSurface(x0,z0,h.Y+1.3);if(!g||g.house)continue;q.low=g.y;
   let free=canHang11(w,w.u);
   for(let y=g.y+.05;free&&y<headY17(q);y+=.12){const [x,Z]=placeWall(w,w.u,bodyD17(q,y));free=!blockTown(x,Z,y,1.88,.2)}
   const was=P;try{const [x,Z]=placeWall(w,w.u,1.09);P={x,y:headY17(q),s:-Z};free=free&&canPull11(w)}finally{P=was}
   if(!free)continue;
   q.i=pipes17.length;pipes17.push(q);(h.pipes17??=[]).push(q);got++
  }
 }
}
/** The pipe within reach on this wall. */
const reachPipe17=(w,p)=>w&&w.nx&&w.h.pipes17?.find(q=>q.w.nx===w.nx&&abs(q.w.u-w.u)<pipe17.near&&p.y<headY17(q)+.2&&p.y>q.low-.4);
function takePipe17(p,q,from=0){
 const w={...q.w},[x,z]=placeWall(w,w.u,bodyD17(q,p.y));
 action('pipe',1,p.x,p.y,p.s);
 Object.assign(p,{ledge:w,pipe:{q,v:from,dx:p.x-x,dz:-p.s-z,startY:p.y,way:0,wait:0},phase:0,wall:0,launch:null});
 events('grab');visit('Regenrohr')
}
/** From the wall: with a jump towards it. In the air pushing towards it is enough. */
function grabPipe17(p,w,into,low){
 if(p.race&&p.race.id!==2||p.block||low||!pipes17.length)return false;
 const q=reachPipe17(w,p);if(!q||!(p.buffer&&into>.25&&w.dist<1.57||!p.ground&&into>.45&&w.dist<.95))return false;
 takePipe17(p,q,p.ground?3.6:max(0,min(p.vy,way27(p).pipe)));return true
}
/** The pipe that starts below the edge of the roof at this place. */
const headPipe17=p=>!p.race&&p.ground&&p.surface==='Dach'?pipes17.find(q=>{const [x,z]=placeWall(q.w,q.w.u,-.1);return hypot(p.x-x,-p.s-z)<1.35&&abs(p.y-roofY(q.h,x))<1}):null;
/** From the roof: low at the edge above a pipe. The way over the edge is the way up, played backwards. */
function leaveRoof17(p){
 const q=headPipe17(p);if(!q)return false;
 const w={...q.w},[X,Z]=placeWall(w,w.u,1.09),[x,z]=placeWall(w,w.u,-.13),at=[p.x,p.s,p.y,p.face];
 p.ledge=w;action('pull',.46,x,roofY(w.h,x),-z);Object.assign(p,{fx:X,fs:-Z,fy:headY17(q),over17:{q,at},phase:0});return true
}
function overStep17(p){
 const o=p.over17,u=clamp(p.age/p.dur),t=1-u,k=1-smooth(clamp(u/.3)),side=smooth(clamp((t-.42)/.58));
 p.x=mix(p.fx,p.tx,side);p.s=mix(p.fs,p.ts,side);p.y=mix(p.fy,p.ty,smooth(clamp(t*1.36)))+.23*sin(PI*t);
 p.x=mix(p.x,o.at[0],k);p.s=mix(p.s,o.at[1],k);p.y=mix(p.y,o.at[2],k);
 p.face=o.at[3]+angle17(p.ledge.ang+PI-o.at[3])*smooth(clamp(u/.35));
 if(u===1){p.over17=null;takePipe17(p,o.q,-2)}
}
const angle17=a=>Math.atan2(sin(a),cos(a));
/** At a wall the picture looks straight at it, whatever a drag or the right stick does. So those must not turn the left stick unseen:
 * held, it keeps the meaning it had at the grab, and once it was let go, forward means towards the wall. */
function face17(w,i){
 if(!w.free&&hypot(i.x||0,i.z||0)<.2){w.free=true;w.yaw=-w.ang}
 yaw=w.yaw??=yaw
}
function pipeStep17(p,i){
 const c=p.pipe,{q}=c,w=p.ledge,o=pipe17;
 face17(w,i);
 const away=(i.x||0)*w.nx;
 // A second tap right after the grab is meant for the grab.
 if(i.jump&&p.age>.14){
  const along=abs(i.z||0)>.5?Math.sign(i.z):0,out=along?3.1:6.1;
  Object.assign(p,{mode:'',pipe:null,block:.4,lock:.18,coy:0,buffer:0,vx:w.nx*out,v:along*6.4,vy:8.1});move('takeoff');events('jump');return
 }
 const rise=away<-.2||!!i.gripHold,want=i.low&&!i.softLow?-o.slide:rise?way27(p).pipe*(i.gripHold?1:min(1,-away*1.2)):away>.35?-o.down:0,fast=want<-o.down?17:want?46:60;
 c.v+=clamp(want-c.v,-fast*H,fast*H);
 const top=headY17(q),old=p.y,at=y=>{const k=Math.exp(-p.age*13),[x,z]=placeWall(w,w.u,bodyD17(q,y));return [x+c.dx*k,z+c.dz*k]};
 // A slide brakes on the last two metres and ends as quietly as a step.
 let [x,z]=at(p.y);const g=townSurface(x,z,p.y+.5),open=g&&!g.house;if(open)c.v=max(c.v,-Math.sqrt(o.end*o.end+2*o.brake*max(0,p.y-g.y)));
 let y=min(top,p.y+c.v*H);[x,z]=at(y);
 if(open&&y<=g.y+.01&&c.v<=0){
  Object.assign(p,{mode:'',pipe:null,ground:true,x,s:-z,y:g.y,surface:g.type,vy:0,vx:0,v:0,block:.3,coy:.1,land:.05,wallT:0});
  move(c.v< -2?'land':'idle');p.pipe17=c.way;return
 }
 if(blockTown(x,z,y,1.86,.15,false,q.h)){c.v=0;y=old;[x,z]=at(y)}
 c.way+=abs(y-old);p.x=x;p.s=-z;p.y=y;p.face=w.ang+PI;p.phase+=(y-old)/.96;
 if(y>=top){
  c.v=min(0,c.v);
  if(rise){
   c.wait+=H;if(!canPull11(w)){if(c.wait>.2){c.wait=0;say('Dach blockiert · Mit Sprung weg',.6)}return}
   const [X,Z]=placeWall(w,w.u,-.13);if(p.race?.id===2&&q.h.id===143&&w.nx===1&&y-c.startY>=.8&&(p.race.drill??0)+p.race.splits.length===1)p.race.risen=true;
   p.pipe17=c.way;p.pipe=null;action('pull',.46,X,roofY(w.h,X),-Z)
  }
 }
}
/** Pipe under both hands, soles pressed against it from the left and the right. What holds does not slide, except in a slide. */
function pipePose17(a,p){
 if(p.mode!=='pipe'||!p.pipe)return;
 const {hip,chest,head,sides}=a.body14,{q,v}=p.pipe,on=smooth(clamp(p.age/.12)),down=smooth(clamp((-v-3.4)/2.4)),body=bodyD17(q,p.y),way=p.y-q.low,lap=.96;
 const at=y=>body-axisD17(q,p.y+y),beat=cos(TAU*way/lap)*(1-down),up=clamp(abs(v)/3);
 hip.position.lerp(V(.03*beat,.74-.05*down,-.10*down),on);hip.quaternion.slerp(turn14(mix(-.06,-.20,down),.14*beat,.05*beat),on);
 chest.quaternion.slerp(turn14(mix(.16,.22,down),-.2*beat,-.07*beat),on);head.quaternion.slerp(turn14(mix(mix(-.12,-.42,up),.38,down),.1*beat+.5*down,0),on);
 for(const f of sides){
  const s=f.a,h=limb14(way,lap,s<0?0:.5,.42,1.60,()=>0),l=limb14(way,lap,s<0?.5:0,.42,.50,()=>0);
  const y=mix(h.y,s<0?1.54:1.24,down),Y=mix(l.y,s<0?.30:.13,down),free=(1-down)*.11;
  f.hand.quaternion.copy(turn14(0,0,0));
  a.reach14(f,V(s*(.045+free*h.lift*.5),y,at(y)-.05-free*h.lift),V(s*1.1,-.7,-.5),on);
  f.thigh.quaternion.copy(turn14(-1.35,0,s*.34));f.shin.quaternion.copy(turn14(1.6,0,0));
  a.tread14(f,V(s*(.115+free*l.lift*.5),Y,at(Y)-.13-free*l.lift),V(s*1.1,.3,.9),-.55,on,s*.35)
 }
}
let pipeArt17=null;
/** All pipes in one mesh per part of the city. They belong to the city that is built ahead, one part per step. */
function* setupPipes17(){
 const root=group(town.root,'Rohre'),mat=relight13(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'wall'),cells=new Map(),ink=0x17112f,copper=0x63c7b4,warm=0xffc23a,o=pipe17,tube=(a,b,h)=>new T.CylinderGeometry(a,b,h,6,1,true);pipeArt17=[];
 for(const q of pipes17){
  const k=Math.floor(q.h.x/110)+','+Math.floor(q.h.z/110);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)
 }
 for(const [k,list] of cells){
  const g=group(root,'Rohr'+k),m=batch(g,mat);let X=0,Z=0;
  for(const q of list){
   const w=q.w,h=q.h,at=d=>placeWall(w,w.u,d),[x,z]=at(o.off),y0=max(q.low,town.map.ground(x,z))-.05,y1=q.lip-.2-o.neck;X+=x/list.length;Z+=z/list.length;
   m.part(tube(.066,.066,y1-y0),copper,x,(y0+y1)/2,z);
   // The bend up to the gutter, in short pieces.
   for(let j=0;j<3;j++){
    const a=y1+o.neck*j/3,b=y1+o.neck*(j+1)/3,[x0]=at(axisD17(q,a)),[x1]=at(axisD17(q,b)),l=hypot(x1-x0,b-a);
    m.part(tube(.066,.066,l+.05),copper,(x0+x1)/2,(a+b)/2,z,Math.atan2(x0-x1,b-a))
   }
   const [xg]=at(o.over);m.part(tube(.14,.07,.18),warm,xg,q.lip-.2,z);
   // The gutter along the whole edge of the roof. The houses by the river have their strip of light there.
   if(!h.edge)m.box(xg,q.lip-.07,h.z,.13,.10,h.d+1.5,copper);
   for(let y=y0+.75;y<y1-.1;y+=1.25){m.part(tube(.088,.088,.085),warm,x,y,z);m.box(x-w.nx*o.off*.5,y,z,o.off,.05,.05,ink)}
   m.part(tube(.085,.085,.16),ink,x,y0+.08,z)
  }
  m.finish();pipeArt17.push({g,X,Z});yield
 }
}
function drawPipes17(){for(const {g,X,Z} of pipeArt17||[])g.visible=hypot(X-camera.position.x,Z-camera.position.z)<170}
