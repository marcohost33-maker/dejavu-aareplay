// Shade. Behind a house the sun does not reach, and the patrols see less far. It is the shadow of the picture, worked out from the
// same houses and the same sun, so it holds on every graphics level, also where no shadows are drawn. Trees and lamp posts are too thin to hide anybody.
// near: share of the usual reach that is left. fast: whoever is quicker shows in the shade as well. lamp: metres of light around a lamp.
// gone: metres of darkness around a lamp somebody has switched off.
const sun17=[.30,.62,-1],shade17={near:.58,fast:6.2,high:1.1,lamp:6,gone:5};
/** Everything that throws a shadow worth hiding in: the houses, the big blocks and the open wall. */
function casters17(){
 return town.casters17??=[...town.map.homes,...(town.annex17||[]),...(typeof wall15==='object'&&wall15.y!=null?[{wall:true,x:wall15.x,z:wall15.z,w:2*wall15.half,d:2*wall15.half}]:[])]
}
/** The shadow of one of them on a level at height Y, as a convex outline, or null when nothing reaches that high. */
function shadow17(h,Y){
 const list=[],drop=(x,y,z)=>{const t=max(0,y-Y)/sun17[1];list.push([x-sun17[0]*t,z-sun17[2]*t])};
 if(h.wall){
  const w=wall15,top=w.y+w.tall;if(Y>=top)return null;
  for(const u of [-w.half,w.half])for(const d of [-w.deep,w.deep]){const [x,z]=beside15(u,d);list.push([x,z]);drop(x,top,z)}
 }else{
  const top=h.edgeY+h.rise,W=h.w/2,D=h.d/2,over=.69,eave=h.edgeY-h.rise*over/W;if(Y>=top)return null;
  if(Y<eave)for(const a of [-1,1])for(const b of [-1,1]){list.push([h.x+a*W,h.z+b*D]);drop(h.x+a*(W+over),eave,h.z+b*(D+.77))}
  else{const half=W*(top-Y)/h.rise;for(const a of [-1,1])for(const b of [-1,1])list.push([h.x+a*half,h.z+b*(D+.77)])}
  for(const b of [-1,1])drop(h.x,top,h.z+b*(D+.77))
 }
 // Convex hull, walked once along the lower and once along the upper side.
 list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const hull=[];
 for(const row of [list,[...list].reverse()]){
  const from=hull.length;
  for(const p of row){while(hull.length-from>1){const [a,b]=hull.slice(-2);if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;hull.pop()}hull.push(p)}
  hull.pop()
 }
 return hull
}
/** The outlines around a place, for the radar and for the question below. */
function shadows17(x,z,Y,reach=0){
 const out=[];
 for(const h of casters17()){
  const long=max(0,(h.wall?wall15.y+wall15.tall:h.edgeY+h.rise)-Y)/sun17[1]+1;
  if(abs(x-h.x)>h.w/2+.3*long+1+reach||z<h.z-h.d/2-1-reach||z>h.z+h.d/2+long+reach)continue;
  const s=shadow17(h,Y);if(s)out.push(s)
 }
 return out
}
const inside17=(s,x,z)=>s.every(([a,b],i)=>{const [c,d]=s[(i+1)%s.length];return (c-a)*(z-b)-(d-b)*(x-a)>=0});
/** Whether somebody who stands here is in the shade. A lamp close by takes it away. */
function dark17(x,z,y){
 const o=shade17,near=(r,out)=>town.lampPosts.some(([X,Z,,off])=>!!off===out&&hypot(X-x,Z-z)<r&&y<town.map.ground(X,Z)+2.6);
 return !near(o.lamp,false)&&(near(o.gone,true)||shadows17(x,z,y+o.high).some(s=>inside17(s,x,z)))
}
/** Looks where the figure stands, at every thought of the patrols. A step on the border does not flicker: three thoughts have to agree. */
function dusk17(p){
 const now=dark17(p.x,-p.s,p.y);p.dusk17=now===!!p.dark17?0:(p.dusk17||0)+1;if(p.dusk17>2){p.dark17=now;p.dusk17=0}
}
/** In the shade and not running. Only that hides. */
const cover17=p=>!!p.dark17&&hypot(p.vx,p.v)<=shade17.fast*(!p.race&&bag.boost?1.24:1);
/** How far a patrol sees the figure, in metres. The radar draws exactly this. */
const sight17=(g,low,dark)=>(g.range+(g.seen?1.4:0))*(g.hunt?chase16.view:1)*(low?.525:1)*(dark?shade17.near:1);

// The search after a chase. They know the last trace and which way the figure ran there, nothing else. Everybody takes a corner of a
// house: the first one ahead of the run, the next one as far to the other side as possible. Arrived, they look around and go home.
const seek17={from:3,to:20,speed:2.6,walk:22,look:3.4};
function corners17(x,z){
 const out=[];
 for(const h of casters17())if(!h.wall)for(const a of [-1,1])for(const b of [-1,1]){
  const X=h.x+a*(h.w/2+1.3),Z=h.z+b*(h.d/2+1.3),d=hypot(X-x,Z-z);
  if(d>seek17.from&&d<seek17.to&&walk9(X,Z))out.push({x:X,z:Z,d,dx:(X-x)/d,dz:(Z-z)/d})
 }
 return out
}
/** Open ground around the trace, for places without corners: by the river, at the edge of the quarter. */
function ring17(x,z){
 const out=[];
 for(const d of [8,5])for(let k=0;k<12;k++){const dx=sin(k*PI/6),dz=cos(k*PI/6),X=x+d*dx,Z=z+d*dz;if(walk9(X,Z))out.push({x:X,z:Z,d,dx,dz})}
 return out
}
/** Sends everybody who took part to a corner of their own. Returns to how many different places. */
function split17(n){
 const team=n.guards.filter(g=>g.hunt),lead=team.reduce((a,b)=>(b.gap17??0)<(a.gap17??0)?b:a),x=lead.lastX,z=lead.lastZ;
 const crew=[lead,...n.guards.filter(g=>g!==lead&&(g.hunt||g.order))],list=corners17(x,z),taken=[];
 crew.forEach((g,i)=>{
  const [hx,hz]=lead.run17||[0,0],apart=c=>min(18,...taken.map(t=>hypot(t.x-c.x,t.z-c.z))),way=c=>hypot(c.x-g.x,c.z-g.z);
  const worth=c=>i?apart(c)-.35*way(c):6*(c.dx*hx+c.dz*hz)-.6*way(c),other=c=>!i||apart(c)>6;
  let free=list.filter(c=>way(c)<seek17.walk&&other(c));if(!free.length)free=ring17(x,z).filter(other);
  const to=free.length?free.reduce((a,b)=>worth(b)>worth(a)?b:a):{x,z,dx:hx,dz:hz};
  taken.push(to);const far=min(seek17.walk,way(to)*1.3),wait=.3+.35*i;
  // Arrived, they look on in the direction in which they came from the trace: that is the ground nobody has seen yet.
  Object.assign(g,{level:g.hunt?.5:g.level,hunt:false,order:{x:to.x,z:to.z,wait,seek:true,side:Math.atan2(to.dx,to.dz)},lastX:to.x,lastZ:to.z,path:g.path||[],far:g.far===900?900:true,
   budget:seek17.walk,watch:wait+far/seek17.speed+seek17.look,way:null,look:null,for12:null})
 });
 return new Set(taken.map(t=>t.x+','+t.z)).size
}
