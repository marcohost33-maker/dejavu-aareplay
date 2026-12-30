// Empty cans. The key for actions throws one when nothing else is in reach: held it shows where the can will land, sliding the
// thumb aims, letting go throws. It rattles, and a patrol that hears it comes to look. Whatever lies on the ground can be picked up again.
// far, near: metres of a throw with a level and with a steep view. pull: gravity. hear: how far the first hit is heard. deep: height of a bin.
// kind: metres beside a bin that still count as aimed at it.
const toss18={stock:3,far:15,near:3.5,pull:20,rise:.86,hear:15,deep:.92,hand:1.45,kind:.95};
let cans18=[],stock18=toss18.stock;
function resetCans18(){for(const c of cans18)c.g?.removeFromParent();cans18=[];stock18=toss18.stock}
/** The throw that belongs to this view, from the hand of the figure. */
function throw18(p){
 const o=toss18,far=mix(o.far,o.near,clamp((pitch-.085)/.62)),v=Math.sqrt(far*o.pull/(2*o.rise)),x=sin(yaw),z=-cos(yaw);
 const c={x:p.x+x*.35,y:p.y+o.hand,z:-p.s+z*.35,vx:x*v,vy:v*o.rise,vz:z*v,hits:0,rest:false,age:0};
 // Who aims beside a bin by a hand's breadth means the bin: the throw bends towards it, a wide miss stays a miss.
 for(const b of bins18){
  const dx=b.x-c.x,dz=b.z-c.z,d=hypot(dx,dz),q=c.vy*c.vy-2*o.pull*(b.y+o.deep-.12-c.y);if(d>o.far+1||d<1||q<0)continue;
  const t=(c.vy+Math.sqrt(q))/o.pull,off=hypot(c.x+c.vx*t-b.x,c.z+c.vz*t-b.z);
  if(off<o.kind){c.vx=dx/t;c.vz=dz/t;break}
 }
 return c
}
/** One tick of a can. Returns 'kuebel', 'wasser', 'knall' for a hit, or ''. */
function fly18(c){
 const o=toss18,ox=c.x,oz=c.z;c.age+=H;c.vy-=o.pull*H;let hit='';
 const X=c.x+c.vx*H,Z=c.z+c.vz*H,Y=c.y+c.vy*H;
 for(const b of bins18)if(c.vy<0&&hypot(X-b.x,Z-b.z)<b.r&&Y<b.y+o.deep&&Y>b.y+.3)return 'kuebel';
 if(blockTown(X,Z,c.y,.1,.05)){
  hit='knall';const a=!blockTown(X,c.z,c.y,.1,.05),b=!blockTown(c.x,Z,c.y,.1,.05);
  if(a)c.x=X;else c.vx*=-.34;if(b)c.z=Z;else c.vz*=-.34;if(a&&b)c.vx*=-.34
 }else{c.x=X;c.z=Z}
 const g=townSurface(c.x,c.z,c.y+.32);
 if(!g){c.y=Y;return c.y<river16.top?'wasser':hit}
 if(Y>g.y+.07){c.y=Y;return hit}
 if(g.y>c.y+.2){c.x=ox;c.z=oz;c.vx*=-.3;c.vz*=-.3}else c.y=g.y+.07;
 if(c.vy< -2){c.vy*=-.34;c.vx*=.55;c.vz*=.55;return 'knall'}
 c.vy=0;const k=max(0,1-3.6*H);c.vx*=k;c.vz*=k;if(hypot(c.vx,c.vz)<.3){c.vx=c.vz=0;c.rest=true}
 return hit
}
/** Where a throw comes down first: the same steps as the real one. */
function aimAt18(p){
 const c=throw18(p),way=[];
 for(let k=0;k<340;k++){const h=fly18(c);if(k%9===0)way.push([c.x,c.y,c.z]);if(h)return {...c,h,way}}
 return {...c,h:'',way}
}
/** Every patrol in earshot that has nothing better to do comes to look. Behind a wall it is heard less far. Returns who comes. */
function noise18(x,z,reach){
 const n=night,come=[];if(!n||n.view)return come;
 for(const g of n.guards){
  const d=hypot(g.x-x,g.z-z),y=town.map.ground(g.x,g.z)+1.64;
  if(g.call||g.hunt||g.seen||(g.watch||g.order)&&!g.order?.light||d>reach*(clearSight10(g.x,y,g.z,x,town.map.ground(x,z)+1.2,z)?1:.7))continue;
  send14(g,x,z);g.order.light=true;come.push(g)
 }
 return come
}
/** Says who comes to look, or nothing. */
const who18=l=>l.length>1?(l.length===2?'Zwei':'Drei')+' Streifen schauen nach':l.length?l[0].role+' schaut nach':'';
function cansStep18(){
 // A can belongs to free play, even when it is already in flight on entering the trial.
 if(P.race?.id===2)return;
 for(const c of cans18){
  // By day nothing gets lost: what lies far away is back in the bag. Asleep until the figure is gone.
  if(c.rest){if(!night&&P.ticks%60===0&&hypot(c.x-P.x,c.z+P.s)>55)c.gone=true;continue}
  const h=fly18(c);if(!h)continue;
  if(h==='kuebel'){
   const fresh=!visits.has('Volltreffer'),more=bag.paint<12;c.gone=true;events('bin');visit('Volltreffer');P.bin18=true;if(more)bag.paint++;
   say((fresh?'Entdeckt   ·   Volltreffer':'Volltreffer!')+(more?'  ·  +1 Farbe':''),1.6);noise18(c.x,c.z,toss18.hear);continue
  }
  if(h==='wasser'){c.gone=true;c.lost=!!night;events('splash');if(typeof splash16==='function')splash16(c.x,c.z,.25);continue}
  c.hits++;if(c.hits<4)events(c.hits>1?'tick':'clank');
  if(c.hits===1){const l=noise18(c.x,c.z,toss18.hear);if(night)say('Klirr!  ·  '+(who18(l)||'Das hört niemand'),1.5)}
 }
 if(cans18.some(c=>c.gone)){for(const c of cans18)if(c.gone){c.g?.removeFromParent();if(!c.lost)stock18++}cans18=cans18.filter(c=>!c.gone)}
}
/** A can leaves the hand. */
function toss18go(p){
 const c=throw18(p);stock18--;cans18.push(c);p.face=Math.atan2(c.vx,c.vz);hand18(p,'wurf',c.x+c.vx,p.y+1.6,c.z+c.vz);events('throw');return c
}
let canArt18=null;
function drawCans18(){
 if(!town)return;
 if(!canArt18){
  const root=group(town.root,'Leere Dosen'),mat=new T.MeshBasicMaterial({vertexColors:true}),can=group(root,'Dose'),m=batch(can,mat);
  m.part(new T.CylinderGeometry(.06,.06,.17,10),0xff4f9a,0,0,0,0,.012);m.part(new T.CylinderGeometry(.061,.061,.05,10),0xfff2ce,0,-.01,0);m.part(new T.CylinderGeometry(.035,.055,.035,10),0xdfe4ff,0,.10,0,0,.008);m.finish();can.visible=false;
  const spot=group(root,'Ziel'),dots=[],flat=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false}),ring=mesh(spot,new T.RingGeometry(.26,.36,24).rotateX(-PI/2),flat(0x22e4fa)),ball=new T.SphereGeometry(.035,6,5),dot=new T.MeshBasicMaterial({color:0xffffff});
  for(let i=0;i<14;i++)dots.push(mesh(spot,ball,dot));canArt18={root,can,spot,ring,dots}
 }
 const a=canArt18,aim=P.toss18&&!P.mode&&mode==='game'&&P.toss18.t>.12?aimAt18(P):null;
 for(const c of cans18){
  if(!c.g){c.g=a.can.clone();c.g.visible=true;a.root.add(c.g)}
  c.g.position.set(c.x,c.y+(c.rest?.0:.03),c.z);c.g.rotation.set(c.rest?PI/2:c.age*13,Math.atan2(c.vx,c.vz)+(c.rest?.7:0),0);c.g.visible=hypot(c.x-P.x,c.z+P.s)<48
 }
 a.spot.visible=!!aim;if(!aim)return;
 a.ring.position.set(aim.x,aim.h==='kuebel'?aim.y+.12:aim.y-.03,aim.z);a.ring.material.color.set(aim.h==='kuebel'?0x8dff6a:aim.h==='wasser'?0xff5b7d:0x22e4fa);
 a.dots.forEach((d,i)=>{const w=aim.way[i+1];d.visible=!!w;if(w)d.position.set(...w)})
}
