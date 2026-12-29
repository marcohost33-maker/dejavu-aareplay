// Geometry routines of the Aareplay map. Coordinates are local metres.
/** Runs a build to its end. Every builder of the city is a list of short steps, so the menu can spread them out. */
const rush14=steps=>{let r;do r=steps.next();while(!r.done);return r.value};
const aareSource=emit=>rush14(aareSteps14(emit));
function* aareSteps14(emit){
const geoBuildActive=false,S={geoMode:false},lerp=mix;
function flush(kind,info=null){if(vertices.length)emit(kind,vertices,info);vertices=[]}
const COLORS={ground:'#829c67',river:'#377e98',island:'#8fab76',road:'#aaa69a',roof:'#bf755c',wall:'#d9d0b7'};
let vertices=[];let meshMaterial=0;const M_LAND=0,M_WATER=1,M_LEAVES=2,M_GRASS_ROOT=3,M_GRASS_TIP=4,M_TERRAIN=5,M_ROOF=6,M_PATH=7,M_BARK=10;const VERTEX_STRIDE=9;const solids=[];const hotspots=[];let triangleTotal=0,drawCount=0,program=null,buffer=null,attr=null,uni=null;let geoMaster=null,geoBuffer=null,geoStaticCount=0,geoBlocks=[],geoCameraBlocks=[],geoStats=null,geoData=null,geoSpatialChunks=[];
const hex=s=>{let n=parseInt(s.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const MAX_GEO_FLOATS=900000; // float budget; material is packed into normal.y high range (land [-1,1], water [3,5])
function triangle(a,b,d,color){if(geoBuildActive && vertices.length+27>MAX_GEO_FLOATS)throw Error('Geo-Mesh-Budget 900000 Float-Werte überschritten – kleinere Kachel importieren');const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;for(let i=0;i<3;i++)n[i]/=l;const k=hex(color);for(const p of [a,b,d])vertices.push(...p,n[0],n[1]+4*meshMaterial,n[2],...k);triangleTotal++}
function quad(a,b,d,e,color){triangle(a,b,d,color);triangle(a,d,e,color)}
function box(x,y,z,w,h,depth,color){const X=w/2,Z=depth/2,y0=y,y1=y+h;const A=[x-X,y0,z-Z],B=[x+X,y0,z-Z],C=[x+X,y0,z+Z],D=[x-X,y0,z+Z],E=[x-X,y1,z-Z],F=[x+X,y1,z-Z],G=[x+X,y1,z+Z],H=[x-X,y1,z+Z];quad(D,C,B,A,color);quad(E,F,G,H,color);quad(A,B,F,E,color);quad(B,C,G,F,color);quad(C,D,H,G,color);quad(D,A,E,H,color)}
// Scoped outward box winding. Do not change unrelated meshes.
function env1bBox(x,y,z,w,h,depth,color){const X=w/2,Z=depth/2,y0=y,y1=y+h;const A=[x-X,y0,z-Z],B=[x+X,y0,z-Z],C=[x+X,y0,z+Z],D=[x-X,y0,z+Z],E=[x-X,y1,z-Z],F=[x+X,y1,z-Z],G=[x+X,y1,z+Z],H=[x-X,y1,z+Z];quad(A,B,C,D,color);quad(H,G,F,E,color);quad(E,F,B,A,color);quad(F,G,C,B,color);quad(G,H,D,C,color);quad(H,E,A,D,color);}
function gable(x,z,w,depth,base,stories,wall,roof,axis='z'){
 const h=stories*3.0,y=base,W=w/2,D=depth/2;
 env1bBox(x,y,z,w,h,depth,wall);
 env1bBox(x,y+.04,z+depth/2+.08,w,.34,.15,'#b5aa91');
 let hh=Math.min(3.5,w*.23),saved=meshMaterial;
 meshMaterial=M_ROOF;
 if(axis==='z'){
  quad([x-W,y+h,z+D],[x,y+h+hh,z+D],[x,y+h+hh,z-D],[x-W,y+h,z-D],roof);
  quad([x,y+h+hh,z+D],[x+W,y+h,z+D],[x+W,y+h,z-D],[x,y+h+hh,z-D],roof);
  triangle([x-W,y+h,z-D],[x,y+h+hh,z-D],[x+W,y+h,z-D],roof);
  triangle([x+W,y+h,z+D],[x,y+h+hh,z+D],[x-W,y+h,z+D],roof);
 }else{
  quad([x-W,y+h,z-D],[x-W,y+h+hh,z],[x+W,y+h+hh,z],[x+W,y+h,z-D],roof);
  quad([x-W,y+h+hh,z],[x-W,y+h,z+D],[x+W,y+h,z+D],[x+W,y+h+hh,z],roof);
 }
 meshMaterial=saved;
 const panes=Math.floor(w/5);
 for(let i=0;i<panes;i++){
  let wx=x-w/2+2.5+i*5;
  for(let level=0;level<stories;level++){
   const yy=y+1.4+level*3,zz=z+depth/2+.08;
   env1bBox(wx,yy,zz,1.35,1.08,.12,'#6b94a2');
   env1bBox(wx-1.07,yy-.02,zz,.25,1.19,.10,'#718e76');
   env1bBox(wx+1.07,yy-.02,zz,.25,1.19,.10,'#718e76');
   env1bBox(wx,yy-.09,zz+.035,1.68,.1,.30,'#d7c5b3');
   env1bBox(wx,yy+1.05,zz,1.65,.09,.20,'#c9bba6');
  }
 }
 env1bBox(x-w*.24,y+.18,z+depth/2+.12,1.35,2.24,.15,'#786457');
 env1bBox(x-w*.24,y+2.34,z+depth/2+.18,1.57,.13,.24,'#c5b19d');
 for(let level=0;level<stories;level++)for(const side of [-1,1]){
  const sx=x+side*(w/2+.07),yy=y+1.5+3*level;
  env1bBox(sx,yy,z,.14,1.05,1.30,'#7396a2');
 }
 env1bBox(x,y+h*.55,z+depth/2+.075,w*.72,.09,.12,'#c8b5a4');
 if(rand(Math.round(x*31+z*7))>.77){
  const cx=x+w*.17,cz=z-depth*.17;
  env1bBox(cx,y+h+.48,cz,.77,1.2,.78,'#a78270');
  env1bBox(cx,y+h+1.12,cz,1.03,.14,1.02,'#6e655c');
 }
 solids.push({x,z,w:w+1.5,d:depth+1.5});
}
function rand(n){let a=Math.sin(n*127.1+76.19)*43758.5453;return a-Math.floor(a)}
function terrain(x,z){
 // Preserve the authored river centerline and lateral layout. Blend the last bank metres
 // toward the water surface, avoiding the old visually elevated water/eroded shoreline seam.
 const base=-0.45+Math.pow(Math.max(0,-210-x)/160,1.3)*28+Math.pow(Math.max(0,x-225)/190,1.4)*16+Math.sin(x*.025+z*.016)*.72+Math.sin(z*.049)*.34;
 const dist=Math.abs(x-flow(z))-half(z);
 const bank=(dist>=0&&dist<13)?Math.exp(-dist*.34):0;
 const flat=Math.min(Math.max(Math.abs(x+226)-84,Math.abs(z-245)-63),Math.max(Math.abs(x-256)-68,Math.abs(z+262)-44));
 return (base+(0.94-base)*bank)*Math.max(0,Math.min(1,flat/34));
}
function flow(z){return 15*Math.sin((z+90)/130)+9*Math.sin(z/68)}
function half(z){return 71+4*Math.sin(z/95)}
function islandWidth(z){if(z< -195||z>195)return 0;const t=(z+195)/390;return Math.max(0,24*Math.pow(Math.sin(PI*t),.52));}
function islandCenter(z){return flow(z)+9;}
function inIsland(x,z){return islandWidth(z)>1&&Math.abs(x-islandCenter(z))<islandWidth(z)-.7;}
function onPlant(x,z){return ((z>16&&z<48)||(z>48&&z<57))&&x>-113&&x<33}
function onFootbridge(x,z){return z>172&&z<180&&x>15&&x<105}
function water(x,z){return Math.abs(x-flow(z))<half(z)&&!inIsland(x,z)&&!onPlant(x,z)&&!onFootbridge(x,z)}
function ground(x,z){if(S.geoMode)return geoAltitude(x,z);return onPlant(x,z)?5.1:onFootbridge(x,z)?3.5:inIsland(x,z)?2.45:x31Height(x,z)}
function walkable(x,z){if(S.geoMode)return geoWalkable(x,z);if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>395||Math.abs(z)>375||water(x,z))return false;if(!x31Free(x,z))return false;for(const b of solids){if(!b.xa31&&Math.abs(x-b.x)<b.w/2+.7&&Math.abs(z-b.z)<b.d/2+.7)return false}return true}
// Preserve existing geometry exactly; smooth only the shared terrain shading.
function* xa13TerrainGrid(){
 const step=11,N=75,points=[],normals=[];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-406+i*step,z=-406+j*step;points.push([x,terrain(x,z),z]);normals.push([0,0,0]);}
 yield;const faces=[];
 function face(a,b,c){ // original clockwise topology; lighting normal oriented upward
  const p=points[a],q=points[b],r=points[c],u=q.map((v,k)=>v-p[k]),v=r.map((v,k)=>v-p[k]);
  const n=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
  for(const i of [a,b,c])for(let k=0;k<3;k++)normals[i][k]+=n[k];faces.push([a,b,c]);
 }
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+1,d=a+N+1,e=a+N;face(a,b,d);face(a,d,e);if(!i&&j%18===17)yield}
 const rgb=points.map(([x,y,z])=>{
  // Bounded, continuous macro palette; no stochastic color discontinuities between cells.
  const t=.5+.29*Math.sin(x*.021+z*.014)+.16*Math.sin(z*.047-x*.009),west=1-clamp((x+305)/82,0,1),east=clamp((x-255)/82,0,1);
  const base=[126+13*t,153+12*t,104+16*t];
  return base.map((v,k)=>lerp(lerp(v,[113,131,99][k],west),[126,155,116][k],east)/255);
 });
 for(const n of normals){const l=Math.hypot(...n);if(!(l>0&&n[1]>0))throw Error('XA13 terrain normal');for(let k=0;k<3;k++)n[k]/=l;}
 yield;return {points,normals,rgb,faces};
}
function* meshGround(){
 const old=meshMaterial;meshMaterial=M_TERRAIN;
 const g=yield* xa13TerrainGrid();for(const face of g.faces){for(const i of face){const n=g.normals[i];vertices.push(...g.points[i],n[0],n[1]+4*M_TERRAIN,n[2],...g.rgb[i]);}triangleTotal++;}
 meshMaterial=old;
}
function river(){
 // Original flow(), half() and island() determine topology, NOT the reference artwork.
 // More transverse segments allow modest wind-driven vertex movement without gaps at banks.
 const N=132, transverse=12, old=meshMaterial;
 meshMaterial=M_WATER;
 for(let k=0;k<N;k++){
  const za=-393+k*786/N,zb=za+786/N;
  for(let j=0;j<transverse;j++){
   const f0=-1+2*j/transverse, f1=-1+2*(j+1)/transverse;
   const p=(z,f)=>[flow(z)+f*half(z),.84,z];
   quad(p(za,f0),p(za,f1),p(zb,f1),p(zb,f0),k%9===0?'#377e91':'#347b8d');
  }
 }
 meshMaterial=M_TERRAIN;
 for(let k=0;k<104;k++){
  const za=-195+k*390/104,zb=za+390/104;
  const w1=islandWidth(za),w2=islandWidth(zb);
  const a=[islandCenter(za)-w1,2.1,za],b=[islandCenter(za)+w1,2.1,za];
  const d=[islandCenter(zb)+w2,2.1,zb],e=[islandCenter(zb)-w2,2.1,zb];
  quad(a,b,d,e,k%11<3?'#829e68':'#92ab76');
  quad([a[0]-1,.85,za],[a[0],2.1,za],[e[0],2.1,zb],[e[0]-1,.85,zb],'#708b6d');
  quad([b[0],2.1,za],[b[0]+1,.85,za],[d[0]+1,.85,zb],[d[0],2.1,zb],'#779b7f');
 }
 meshMaterial=old;
}
// Exact convex clipping against each underlying terrain triangle, not merely sampled endpoints.
const xa13RoadStats={segments:0,faces:0,area:0};
function xa13Clip(poly,tri){
 for(let k=0;k<3&&poly.length;k++){
  const a=tri[k],b=tri[(k+1)%3],side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  const out=[];let p=poly[poly.length-1],dp=side(p);
  for(const q of poly){const dq=side(q);if((dp>=0)!==(dq>=0)){const t=dp/(dp-dq);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);}if(dq>=0)out.push(q);p=q;dp=dq;}
  poly=out;
 }
 return poly;
}
function xa13RoadSegment(poly,color){
 const step=11,grid=v=>Math.floor((v+406)/step),lo=axis=>Math.min(...poly.map(p=>p[axis])),hi=axis=>Math.max(...poly.map(p=>p[axis]));
 for(let j=grid(lo(1));j<=grid(hi(1));j++)for(let i=grid(lo(0));i<=grid(hi(0));i++){
  const x=-406+i*step,z=-406+j*step,a=[x,z],b=[x+step,z],d=[x+step,z+step],e=[x,z+step];
  for(const tri of [[a,b,d],[a,d,e]]){
   const clipped=xa13Clip(poly,tri),h=tri.map(p=>terrain(...p));
   const point=p=>{const u=(p[0]-x)/step,v=(p[1]-z)/step;const y=tri[1]===b?h[0]*(1-u)+h[1]*(u-v)+h[2]*v:h[0]*(1-v)+h[2]*(v-u)+h[1]*u;return [p[0],y+.04,p[1]];};
   for(let k=1;k+1<clipped.length;k++){
    const [p,q,r]=[clipped[0],clipped[k],clipped[k+1]],area=((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))*.5;
    if(area<=1e-8)continue;
    // Upward winding for M_PATH (unlike M_TERRAIN, its shader does not flip a downward normal).
    triangle(point(p),point(r),point(q),color);xa13RoadStats.faces++;xa13RoadStats.area+=area;
   }
  }
 }
 xa13RoadStats.segments++;
}
function roadPath(f,zmin,zmax,width,color,loops=75){
 const saved=meshMaterial;meshMaterial=M_PATH;
 try{for(let i=0;i<loops;i++){const a=zmin+(zmax-zmin)*i/loops,b=zmin+(zmax-zmin)*(i+1)/loops,x=f(a),X=f(b);xa13RoadSegment([[x-width/2,a],[x+width/2,a],[X+width/2,b],[X-width/2,b]],color);}}
 finally{meshMaterial=saved;}
}
function sidePaths(){roadPath(z=>flow(z)-half(z)-34,-388,388,9,'#a29f91');roadPath(z=>flow(z)+half(z)+35,-388,388,9,'#a9a596');roadPath(z=>flow(z)-half(z)-15,-310,295,2.8,'#d5c9ad');roadPath(z=>flow(z)+half(z)+17,-330,322,2.8,'#d0c6a7');for(const [x,z,w,d] of [[-196,-145,200,7],[-220,95,170,7],[196,-145,220,7],[229,104,170,7]])xa13RoadSegment([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],'#a7a397')}
function roofColor(i){return ['#c27457','#af6755','#8d8a82','#b36b50','#b98267','#7b8e86'][i%6]}
// Reserve the river walk, access roads and public spaces before placing background homes.
// Search is deterministic, locally ordered, and never switches river banks.
function x31Plot(x,z,w,d){
 const sx=Math.sign(x),padding=3.2;
 const clear=(a,b)=>{
  const hit=(X,Z,W,D,gap=0)=>Math.abs(a-X)<(w+W)*.5+gap&&Math.abs(b-Z)<(d+D)*.5+gap;
  if(a*sx<0||Math.abs(a)+w*.5>345||Math.abs(b)+d*.5>344)return false;
  if(hit(-226,245,150,135,6)||hit(262,-263,203,180,2)||hit(-100,36,166,46,3)||hit(-149,88,10,10,3))return false;
  if(hit(-196,-145,200,7,3)||hit(-220,95,170,7,3)||hit(196,-145,220,7,3)||hit(229,104,170,7,3)||hit(-233,140,110,5,3)||hit(-224,-230,100,5,3))return false;
  for(let j=-1;j<=1;j++){
   const Z=b+j*d*.5;
   if(Math.abs(a-flow(Z))<half(Z)+w/2+44)return false
  }
  for(let i=0;i<11;i++){
   const Z=-142+25*i,X=flow(Z)-half(Z)-67;
   if(hit(X,Z,12,15,padding)||(i===10&&hit(X,Z+8,25,25,3.5)))return false;
  }
  for(const c of XA31.homes)if(hit(c.x,c.z,c.w,c.d,padding))return false;
  const y=terrain(a,b);
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])if(Math.abs(terrain(a+u,b+v)-y)>1.24)return false;
  return true;
 };
 if(clear(x,z))return [x,z];
 for(let radius=4;radius<=350;radius+=4){
  const steps=8*Math.ceil(radius/6);
  for(let j=0;j<steps;j++){
   const phi=j*TAU/steps,a=x+radius*Math.cos(phi),b=z+radius*Math.sin(phi);
   if(clear(a,b))return [a,b];
  }
 }
 throw Error('No dry building plot');
}

// Local coordinates in metres, origin at the centre of the ground floor.
// Material tags 11 glazing, 12 joinery, 13 lime, 14 masonry, 15 roof, 16 luminaire,
// 17 garden, 18 oiled floor, 19 upholstery, 20 fox coat (GPU only), 21 barrel.
// Local x = beam of the building. Boat length follows the workbench (x).
// Keep encoded material and vertex order identical to env1bBox.
const x32RGB=new Map();
function x32Box(x,y,z,w,h,d,color){
 let rgb=x32RGB.get(color);
 if(!rgb){rgb=hex(color);x32RGB.set(color,rgb)}
 const [r,g,b]=rgb,X=w*.5,Z=d*.5,U=x-X,V=x+X,P=z-Z,Q=z+Z,T=y+h,m=meshMaterial*4;
 function panel(i,j,k,l,n,o,a,c,e,f,s,t,dx,dy,dz){
  const Y=m+dy;
  vertices.push(i,j,k,dx,Y,dz,r,g,b,l,n,o,dx,Y,dz,r,g,b,a,c,e,dx,Y,dz,r,g,b,
                i,j,k,dx,Y,dz,r,g,b,a,c,e,dx,Y,dz,r,g,b,f,s,t,dx,Y,dz,r,g,b);
 }
 panel(U,y,P,V,y,P,V,y,Q,U,y,Q,0,-1,0);
 panel(U,T,Q,V,T,Q,V,T,P,U,T,P,0,1,0);
 panel(U,T,P,V,T,P,V,y,P,U,y,P,0,0,-1);
 panel(V,T,P,V,T,Q,V,y,Q,V,y,P,1,0,0);
 panel(V,T,Q,U,T,Q,U,y,Q,V,y,Q,0,0,1);
 panel(U,T,Q,U,T,P,U,y,P,U,y,Q,-1,0,0);triangleTotal+=12;
}
function x32Group(name,fn){
 const first=vertices.length;
 fn();const end=vertices.length;
 if(end<=first||first%27||end%27)throw Error('XA35_DETAIL_LAYOUT');
 XA31.groups.push({name,first,end});
 if(['ribs','skin','fit'].includes(name)){
  const q=XA31.yard,v=vertices.slice(first,end);
  for(let i=0;i<v.length;i+=9){v[i]-=q.x;v[i+1]-=q.Y+.88;v[i+2]-=q.z-2.94}
  XA31.model[name]=v;
 }
}
function x32Yard({block:B,pane,face,patch,trim,cream,stone,join}){
 const brass='#c9914d',blue='#266a70',deep='#16474d',oak='#c28a57',gold='#f5c85e';
 const h=XA31.yard;
 // Entry with boardwalk tapering to local ground. Roof ends before the next property.
 B(0,-.36,8.53,11,.355,2.1,oak,18);
 for(let i=0;i<10;i++){
  const A=9.58+.54*i,C=A+.54;
  face([-1.46,x32Ramp(A),A],[-1.46,x32Ramp(C),C],[1.46,x32Ramp(C),C],[1.46,x32Ramp(A),A],i%2?join:oak,18)
 }
 for(const s of [-1,1]){
  B(3.43*s,0,10,3.38,.22,1.7,join,18,true);
  for(let i=0;i<6;i++)B(s*3.43,.215,9.35+i*.245,3.44,.044,.223,oak);
  B(s*2.12,-.58,11.08,.24,1.58,.24,trim,12,true);
  B(s*2.12,.96,11.08,.32,.08,.32,brass);
  B(s*2.12,1.04,11.08,.23,.31,.23,gold,16);
  B(s*2.12,1.35,11.08,.35,.09,.35,deep);
  for(let j=0;j<3;j++){
   B(s*3.36,.28+j*.29,10,1.05,.27,.79,j===1?blue:oak);
   for(const t of [-1,1])B(s*3.36+t*.39,.28+j*.29,10.4,.065,.27,.04,trim);
  }
  for(let j=0;j<4;j++)B(s*4.53,.23,9.92+j*.21,.68,.55,.17,j%2?deep:brass);
 }
 B(0,3.1,8.96,4.2,1.13,.12,deep);
 for(const s of [-1,1])B(0,3.67+s*.5,9.04,4.22,.045,.05,brass);
 // Painted dinghy emblem and a mast on the fascia.
 face([-1.33,3.68,9.042],[1.33,3.68,9.042],[.94,3.35,9.042],[-.94,3.35,9.042],cream,19);
 B(0,3.73,9.05,.042,.4,.032,brass);
 face([-.66,3.75,9.06],[-.076,3.75,9.06],[-.076,4.10,9.06],[-.21,4.06,9.06],cream,19);
 for(const s of [-1,1]){
  for(let k of [-3.8,0,3.8])pane(5.68*s,.8,k,1.87,1.56,s>0?3:1,.88);
  pane(s*3.65,.84,-7.17,2.36,1.67,0,.88);
  B(s*4.95,0,.6,1.15,.91,5.87,deep,12,true);
  B(s*4.95,.91,.6,1.25,.13,5.93,oak);
  for(let j=0;j<7;j++){
   B(s*4.55,.18,j*.795-1.78,.38,.65,.73,blue);
   B(s*4.31,.65,j*.795-1.78,.09,.06,.25,brass);
   B(s*4.92,1.06,j*.795-1.78,.36,.26+.056*(j%3),.39,[brass,trim,blue][j%3]);
  }
  B(s*2.06,2.30,-2.35,.045,.74,.045,trim);
  B(s*2.06,2.26,-2.35,.75,.12,.59,deep);
  B(s*2.06,2.16,-2.35,.52,.12,.42,'#ffe4aa',16);
  B(s*1.91,0,-2.94,.21,.83,1.81,trim,12,true);
  B(s*1.91,.79,-2.94,.31,.10,1.64,oak);
 }
 for(let j=-4;j<=4;j++)B(j*1.25,2.933,0,.15,.108,14.5,trim);
 B(0,.1,-6.86,4.42,2.75,.52,join,12,true);
 B(0,.32,-6.56,4.06,2.33,.1,deep,19);
 for(let i=-7;i<=7;i++)B(i*.253,.49,-6.49,.022,1.95,.03,blue,19);
 for(let i=0;i<8;i++)B(0,.57+i*.254,-6.49,3.82,.021,.03,blue,19);
 for(let j=0;j<10;j++)B(-1.53+j*.34,.89+Math.abs(j-4.5)*.055,-6.44,.17,.55,.06,j%2?brass:cream,19);
 // A permanent rail protects the joinery zone and keeps the collision envelope stage independent.
 B(0,.045,-2.94,6.8,.08,1.96,deep,19,true);
 const cross=(v,k,s)=>[v*3.26,.88+.28*v*v+[0,.09,.29,.56,.67][k],-2.94+s*(.053+(.96-v*v*.94)*[0,.43,.76,.88,.89][k])];
 function plank(s,j,k,col){
  const a=j/16,b=(j+1)/16;
  const q=[cross(a,k,s),cross(b,k,s),cross(b,k+1,s),cross(a,k+1,s)];
  // Mirror diagonals longitudinally and transversely, retaining outward symmetry.
  if(j<0)q.push(q.shift());
  if(s<0)q.splice(1,3,...q.slice(1).reverse());
  face(...q,col,19);
 }
 // The stages are disjoint ranges, with identical support on every quality setting.
 x32Group('ribs',()=>{
  for(let j=-16;j<16;j++){
   const strip=(u,d)=>[3.26*u,.896+.28*u*u,-2.94+d*.042];
   face(strip(j/16,-1),strip(j/16,1),strip((j+1)/16,1),strip((j+1)/16,-1),trim);
  }
  for(let j=-15;j<=15;j+=3)for(const s of [-1,1])for(let k=0;k<4;k++){
   const pt=(u,l)=>{let p=cross(u,l,s);p[1]+=.028;p[2]-=s*.027;return p};
   face(pt((j-.25)/16,k),pt((j+.25)/16,k),pt((j+.25)/16,k+1),pt((j-.25)/16,k+1),oak,19)
  }
 });
 x32Group('skin',()=>{
  for(let j=-16;j<16;j++){
   for(const s of [-1,1])for(let k=0;k<4;k++)plank(s,j,k,[trim,'#b67542',blue,cream][k]);
   const pt=(i,s,k)=>cross(i/16,k,s);
   face(pt(j,-1,0),pt(j+1,-1,0),pt(j+1,1,0),pt(j,1,0),trim,19);
  }
  for(const s of [-1,1])for(let k=0;k<4;k++){
   face(cross(s,k,s),cross(s,k,-s),cross(s,k+1,-s),cross(s,k+1,s),brass,19)
  }
 });
 x32Group('fit',()=>{
  for(const x of [-1.6,0,1.6])B(x,1.36,-2.94,.44,.081,x===0?1.69:1.16,oak);
  for(const s of [-1,1]){
   B(s*.76,1.4745,-2.94+s*.21,3.51,.067,.078,trim);
   B(s*2.18,1.456,-2.94+s*.21,.82,.09,.28,brass);
  }
 });
}
function x32Ramp(z){return -.005-.47*Math.min(1,Math.max(0,(z-9.58)/5.4))}

const XA31={model:{},groups:[],stage:0,shop:false,homes:[],obstacles:[],home:null,active:false,inside:false,view:0,walk:0,water:false,angle:0,tilt:0};
function* x31Build(x,z,w,d,base,levels,wall,roof,edge=false,hero=false){
 const start=vertices.length/9,old=meshMaterial,id=XA31.homes.length;
 const W=w/2,D=d/2,h=levels*3.15,hh=Math.min(4.1,w*.285),Y=base+(hero?.41:edge&&z===-92?.41:.21),seed=Math.round(x*49-z*13);
 const cl=['#3d6659','#595d47','#4e626e','#714643','#526551'][hero?0:id%5],join=hero?'#78432b':['#72432f','#734733','#674332','#855537'][id%4],trim='#49302a',stone='#a99c87',cream='#f0dfbf';
 const yard=edge&&z===-92,open=hero||yard;
 const spec={x,z,w,d,Y,levels,id,hero,edge,yard,door:open?2.6:1.28};
 if(yard)XA31.yard=spec;
 XA31.homes.push(spec);
 if(hero)XA31.home=spec;
 const p=(a,b,c)=>[x+a,Y+b,z+c];
 function block(a,b,c,u,v,l,color,m=12,physical=false){
  if(Math.min(u,v,l)<=0||![a,b,c,u,v,l].every(Number.isFinite))throw Error('XA31 dimension');
  meshMaterial=m;x32Box(x+a,Y+b,z+c,u,v,l,color);
  if(physical)XA31.obstacles.push({x:x+a,z:z+c,w:u,d:l,lo:b,hi:b+v,Y,id});
 }
 function face(A,B,C,E,color,m=12){meshMaterial=m;quad(p(...A),p(...B),p(...C),p(...E),color)}
 function rod(A,B,r,color,m=12){
  let [u,v,l]=A,[a,b,c]=B;
  const parts=5,forward=Math.abs(l-c)>Math.abs(a-u);
  function ring(k,t){const s=k*TAU/parts,f=Math.sin(s)*r,g=Math.cos(s)*r;return [t?a:u,(t?b:v)+f,t?c:l].map((q,i)=>q+(i===(forward?0:2)?g:0))}
  for(let k=0;k<parts;k++)face(ring(k,0),ring(k+1,0),ring(k+1,1),ring(k,1),color,m)
 }
 // Window plane maps frame coordinates through the existing RGB stream.
 function pane(a,b,c,u,v,side=0,lit=.7){
  const [dx,dz]=[[1,0],[0,-1],[-1,0],[0,1]][side];
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const t=(i-.5)*u;vertices.push(...p(a+dx*t,b+j*v,c+dz*t),-dz,44,dx,i,j,lit)
  }triangleTotal+=2;
 }
 function patch(a,b,c,u,v,side,color,m=12){
  const [dx,dz]=[[1,0],[0,-1],[-1,0],[0,1]][side],A=t=>[a+dx*t,b,c+dz*t],B=t=>[a+dx*t,b+v,c+dz*t];
  face(A(-u/2),A(u/2),B(u/2),B(-u/2),color,m)
 }
 if(yard){wall='#7dadaa';roof='#415563'}
 const panel=yard?false:hero||id%3!==1,fac=yard?'#efe5cf':hero?'#efdfc3':wall;
 // Principal house has a real open portal. Reserve the same footprint for tree placement.
 if(open){
  block(0,-.82,0,w,.79,d,stone,14);
  block(0,-.035,0,w,.035,d,'#b87b50',18);
  block(0,0,-D+.14,w,3.15,.28,fac,13,true);
  for(const s of [-1,1]){
   block(s*(W-.14),0,0,.28,3.15,d-.56,fac,13,true);
   block(s*(W+1.30)/2,0,D-.14,W-1.30,3.15,.28,fac,13,true);
   block(s*(W+1.30)/2,-.32,D+.035,W-1.30,.64,.08,stone,14);
   block(s*1.35,0,D+.08,.10,2.92,.38,trim);
   block(s*1.97,.04,D+.105,1.08,2.74,.15,'#805439');
   for(let k=0;k<3;k++)block(s*1.97,.22+k*.84,D+.19,.80,.68,.04,'#68412a')
   block(s*1.91,1.21,D+.28,.1,.1,.18,'#bd9152');
  }
  block(0,2.90,D-.08,2.60,.25,.45,trim);
  block(0,3.05,0,w,.1,d,trim);
 }else{
  block(0,-.22,0,w,3.37,d,fac,13);
  block(0,-1.74,0,w+.1,2.09,d+.1,stone,14);
  patch(0,.04,D+.09,1.32,2.4,0,trim);
  patch(0,.10,D+.10,1.10,2.19,0,join);
  pane(0,1.39,D+.12,.72,.65,0,.93);
 }
 block(0,3.15,0,w+.13,h-3.15,d+.14,panel?join:fac,panel?12:13);
 block(0,3.02,0,w+.40,.21,d+.43,trim);
 for(let side=0;side<4;side++){
  const sideWall=side%2,n=sideWall?Math.max(2,Math.floor(d/3.9)):3;
  const step=sideWall?(d-1.5)/n:Math.min(3.85,w/3.12);
  for(let k=0;k<n;k++)for(let j=0;j<levels;j++){
   if(!side&&!j&&k===1)continue;
   const a=(k-(n-1)/2)*step,b=j*3.15+.88,X=[a,W+.122,-a,-W-.122][side],Z=[D+.122,-a,-D-.122,a][side],u=Math.min(step*.42,1.44);
   const offset=(q)=>[X+(side===1?q:side===3?-q:0),Z+(side===0?q:side===2?-q:0)];
   const [bx,bz]=offset(-.02);
   patch(bx,b-.1,bz,u+.23,1.72,side,'#402e27');
   pane(X,b,Z,u,1.49,side,.20+.78*rand(seed+j*21+k*3+side));
   if(!side||edge){
    for(const s of [-1,1]){
     const tx=sideWall?X:X+s*u*.71,tz=sideWall?Z+s*u*.71:Z;
     patch(tx,b-.03,tz,u*.34,1.56,side,cl);
     if(hero&&side!==2)for(let r=0;r<8;r++)patch(tx+(side===1?.022:side===3?-.022:0),b+.10+r*.17,tz+(side?0:.022),u*.31,.04,side,'#233d36');
    }
    if(side===0){
     block(X,b-.15,D+.155,u+.39,.12,.32,cream,14);
     if(edge)block(X,b+1.52,D+.16,u+.39,.1,.26,trim);
    }
   }
  }
 }
 for(const s of [-1,1]){
  const e=W+.70,top=h+hh,low=h-.7*hh/W,far=D+.78;
  const wallSide=s*(D+.053);
  meshMaterial=12;
  triangle(p(-W*s,h,wallSide),p(W*s,h,wallSide),p(0,top,wallSide),join);
  if(s===1||edge)pane(0,h+.43,s*(D+.14),1.15,1.11,s>0?0:2,.87);
  const xs=s*e;
  face([0,top,far*s],[xs,low,far*s],[xs,low,-far*s],[0,top,-far*s],roof,15);
  face([0,top-.18,-far*s],[xs,low-.18,-far*s],[xs,low-.18,far*s],[0,top-.18,far*s],trim);
  block(xs,low-.21,0,.15,.25,2*far,'#4a3930');
  for(const end of [-far,far])face([0,top,end],[xs,low,end],[xs,low-.19,end],[0,top-.19,end],trim);
  if(edge){
   block(s*(W-.12),.16,D+.17,.16,h-.23,.24,trim);
   block(s*(W+.17),0,D-.14,.115,h-.15,.115,'#755c47');
   for(let r=0;r<9;r++)block(s*(W+.27),h-.58,-D+r*d/8,.87,.18,.17,join);
   rod([s*.05,top-.27,far-.12],[xs,low-.27,far-.12],.12,join);
  }
 }
 block(0,h+hh-.07,0,.29,.19,d+1.66,trim);
 const ch=W*.48,head=h+hh+.42;
 block(ch,h,-D*.41,.84,head-h,.91,stone,14);
 block(ch,head,-D*.41,1.04,.18,1.11,trim);
 if(edge){
  block(ch,head+.18,-D*.41,.76,.24,.72,'#61453b',14);
  block(ch,head+.42,-D*.41,1.04,.12,1.11,trim);
  block(0,3.01,D+.70,w*.82,.21,1.44,join);
  block(0,4.16,D+1.33,w*.82,.11,.15,trim);
  for(let k=-14;k<=14;k++){
   const bx=w*.397*k/14;
   block(bx,3.19,D+1.33,.17,.99,.08,join);
   if(hero)block(bx,3.59,D+1.33,.24,.15,.10,'#93553b')
  }
  for(let s of [-1,1]){
   block(s*w*.40,3.13,D+.76,.14,1.02,1.17,join);
   block(s*(W-1.36),.01,D+1.17,.19,3.04,.19,join);
   block(s*(W-1.36),-.25,D+1.17,.34,.71,.34,stone,14,open);
   block(s*2.76,3.51,D+1.51,2.48,.32,.43,'#513528');
  }
 }
 if(open)yield;
 if(yard)x32Yard({block,patch,pane,face,p,rod,W,D,cream,trim,join,stone});
 if(hero)yield* x31Furnish({block,patch,pane,face,p,rod,W,D,cream,trim,join,stone});
 if(open)yield;
 spec.vertices=vertices.length/9-start;
 if(open){
  const first=start*9,end=vertices.length,split=XA31.groups.filter(g=>g.first>=first);
  let offset=first;
  for(const g of split){
   if(g.first>offset)XA31.groups.push({name:yard?'shed':'house',first:offset,end:g.first});
   offset=g.end;
  }
  if(offset<end)XA31.groups.push({name:yard?'shed':'house',first:offset,end});
 }
 meshMaterial=old;solids.push({x,z,w:w+1.5,d:d+1.5,xa31:open});flush('home',spec);XA31.groups=[];
}
function* x31Furnish({block:B,patch,pane,face,p,rod,W,D,cream,trim,join,stone}){
 const f=XA31.home;
 const colors=['#9c2336','#f75549','#ffcf85','#ffecc4','#a9223a','#ef7771'];
 let index=0;
 const r=()=>rand(8841+index++);
 function tuft(X,Y,Z,R,H,color,m=17){
  meshMaterial=m;
    if(m===17){
   // Each cluster has a small opaque heart and three intersecting leaf sprays.
   const tint=.7+.56*r();
   for(let j=0;j<3;j++){
    let t=j*TAU/3+r()*.64,c=Math.cos(t),s=Math.sin(t),lean=.6*r()-.3;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
     vertices.push(...p(X+1.74*R*(c*a+s*b*lean),Y+1.80*H*b,Z+1.74*R*(s*a-c*b*lean)),-s,88,c,.5+.5*a,.5+.5*b,tint);
    }triangleTotal+=2;
   }
   R*=.56;H*=.58;
  }
  const a=p(X,Y+H,Z),b=p(X,Y-H*.6,Z);
  function edge(i){let a=i*TAU/6;return p(X+Math.cos(a)*R,Y+.24*H*Math.sin(a*2),Z+Math.sin(a)*R)}
  for(let i=0;i<6;i++){
   triangle(a,edge(i+1),edge(i),color);triangle(b,edge(i),edge(i+1),color);
  }
 }
 function flowers(X,Y,Z,n,width){
  for(let j=0;j<n;j++){
   const x=X+(r()-.5)*width,y=Y+r()*.18,z=Z+r()*.29;
   tuft(x,y,z,.17,.18,r()>.5?'#345525':'#578235');
   tuft(x,y+.09,z+.11,.075,.082,colors[Math.floor(r()*colors.length)],19)
  }
 }
 for(let s of [-1,1]){
  flowers(s*2.76,3.81,D+1.46,42,2.48);
  B(s*3.84,.52,D+.29,1.85,.29,.42,join);
  flowers(s*3.84,.76,D+.27,27,1.85);
  B(s*1.51,2.37,D+.4,.09,.4,.54,trim);
  B(s*1.51,2.23,D+.62,.23,.35,.23,'#ffce70',16);
  for(let j=0;j<2;j++)B(s*1.51,2.18+j*.4,D+.62,.31,.06,.31,trim);
  // Porch, posts and a low boundary fence frame a clear approach.
  B(s*4.5,-.24,15.1,5.7,.6,.42,stone,14,true);
  for(let k=0;k<9;k++)B(s*(1.8+k*.65),.28,15.1,.14,.68,.14,join);
  B(s*4.43,.91,15.1,5.54,.11,.14,trim);
  B(s*1.65,-.42,15.1,.44,1.65,.49,stone,14,true);
  B(s*1.65,1.21,15.1,.57,.12,.59,trim);
  B(s*1.65,1.34,15.1,.20,.34,.20,'#ffce70',16);
  B(s*1.65,1.65,15.1,.34,.07,.34,trim);
  B(s*3.25,-.36,12.47,3.12,.55,12/3.12,'#553f2d',12,true);
  B(s*3.25,.17,12.47,2.92,.06,3.67,'#583c29',14);
  for(let i=0;i<75;i++){
   let X=s*(1.94+2.6*r()),Z=10.74+r()*3.4,H=.36+r()*.32;
   tuft(X,H,Z,.28,.37,r()>.5?'#436831':'#658c33');
   if(i%2)tuft(X,H+.32,Z,.095,.18,i%3?'#8262a4':'#f5db87',19)
  }
  for(let i=0;i<7;i++){
   const X=s*(6.9+1.55*r()),Z=7.3+1.18*i;
   for(let k=0;k<6;k++)tuft(X+r()-.5,.47+r()*.46,Z+r()*.4,.66,.89,['#416130','#31462a','#647d3f'][k%3])
  }
  for(let i=0;i<2;i++){
   let X=s*(8.6+i*2.75),Z=4-i*6;
   B(X,-.85,Z,.29,3,.31,trim,12,true);
   for(let k=0;k<30;k++){let t=r(),j=1-t*.9;tuft(X+(r()-.5)*1.42*j,1+t*6.8,Z+(r()-.5)*1.42*j,.21+1.1*j,1.39*j+.18,['#405432','#31432e','#4c6737'][k%3])}
  }
 }
 B(0,-.31,8.52,11,.305,2.10,'#986341',18);
 for(let k=0;k<11;k++){
  const z=9.56+k*.84,Z=z+.84,a=x31Surface(z),b=x31Surface(Z);
  face([-1.38,a,z],[-1.38,b,Z],[1.38,b,Z],[1.38,a,z],'#b7a58d',14)
 }
 // Harvest barrel, timber, iron hoops and downpipe.
 B(5.53,-.32,8.86,1.06,1.32,1.02,'#936240',12,true);
 for(let j=0;j<3;j++)B(5.53,-.16+j*.49,8.86,1.11,.09,1.08,'#393e39');
 B(5.53,1,8.86,.92,.02,.93,'#48818a',21);B(5.53,.99,8.55,.11,5,.11,trim);
 x32Group('room',()=>{
 // Real shared room geometry. Collision boxes describe furniture below head height.
 for(let i=-4;i<=4;i++)B(i*1.3,2.93,0,.17,.115,14.5,trim);
 for(const s of [-1,1]){
  for(const k of [-3.8,0,3.8])pane(5.68*s,.8,k,1.87,1.56,s>0?3:1,.88);
  pane(3.62*s,.81,-7.19,1.83,1.53,0,.91);
  B(s*3.83,.80,-7.06,2,.09,.32,join);
  B(s*4.84,0,-.3,1.16,.48,3.66,'#456657',19,true);
  B(s*5.37,.47,-.3,.18,.53,3.72,'#374f49',19);
  for(let j=0;j<3;j++)B(s*4.97,.49,-1.5+j*1.16,.5,.36,.84,j===1?'#a75636':cream,19);
  B(s*4.04,0,4.87,2.46,2.42,.5,join,12,true);
  for(let k=0;k<5;k++){
   B(s*4.04,.12+.45*k,4.57,2.37,.36,.16,trim);
   for(let j=0;j<11;j++)B(s*(3.1+j*.175),.13+.45*k,4.455,.14,.14+r()*.19,.11,[cream,'#86372a','#416966','#a78d59'][j%4],19);
  }
 }
 B(0,.006,.1,5.05,.012,7.7,'#963e28',19);
 for(let s of [-1,1])for(let i=0;i<3;i++)B(s*(2.07+i*.155),.02,.1,.054,.005,7.62,cream,19);
 B(0,0,-6.37,2.9,3,1.65,stone,14,true);
 B(0,.14,-5.45,1.86,1.37,.25,'#26201c',12);
 B(0,1.51,-5.44,3.47,.2,.49,join);
 for(let j=0;j<16;j++)tuft((r()-.5)*1.46,.44,-5.23,.145,.19+r()*.53,j%2?'#ff8d28':'#ffcc51',16);
 B(0,1.97,-5.47,1.33,.78,.1,trim);pane(0,2,-5.39,1.25,.7,0,.48);
 B(0,2.20,.3,.035,.8,.035,trim);B(0,2.17,.3,.92,.1,.92,trim);B(0,1.98,.3,.51,.19,.51,'#ffe1a8',16);
 B(-2.34,.74,-2.75,1.98,.14,1.15,join,12,true);
 for(let s of [-1,1])for(let t of [-1,1])B(-2.34+s*.82,0,-2.75+t*.42,.105,.79,.11,trim);
 B(-2.34,.88,-2.75,.62,.05,.42,cream,19);
 });
 x32Group('grass',()=>{
 for(let i=0;i<780;i++){
  const a=(r()-.5)*26,z=8+r()*13;
  if(Math.abs(a)<1.47||(Math.abs(a)<5&&z<14.6))continue;
  const y=r94bSurface(f.x+a,f.z+z)-f.Y;
  meshMaterial=17;
  for(let j=0;j<4;j++){
   const u=a+r()*.28,v=z+r()*.27;
   triangle(p(u,y-.04,v),p(u+.045,y-.025,v+.04),p(u+r()*.23-.12,y+.09+r()*.33,v+.14),['#677437','#516830','#a7a64d','#758e48'][j])
  }
 }
 });
}
function x31Surface(z){return -.005-Math.max(0,Math.min(1,(z-9.56)/8.4))*.41}
function x31Height(x,z){
 const q=XA31.yard;
 if(q){
  const dx=Math.abs(x-q.x),dz=z-q.z;
  if(dx<5.83&&Math.abs(dz)<7.5)return q.Y;
  if(dz>=7.5&&dz<14.98&&dx<(dz<9.58?5.5:1.46))return q.Y+x32Ramp(dz);
 }
 const h=XA31.home;
 if(h&&Math.abs(x-h.x)<5.83&&Math.abs(z-h.z)<7.5)return h.Y;
 if(h&&z-h.z>=7.5&&z-h.z<=18.8&&Math.abs(x-h.x)<(z-h.z<9.56?5.5:1.38))return h.Y+x31Surface(z-h.z);
 return terrain(x,z)
}
function x31Free(x,z){
 for(const a of XA31.obstacles)if(Math.abs(x-a.x)<a.w/2+.49&&Math.abs(z-a.z)<a.d/2+.49)return false;
 return true;
}

function* houses(){let count=0;for(let i=0;i<195;i++){const east=i>119,x=east?116+rand(i*3+3)*230:-116-rand(i*3+3)*250,z=-310+rand(i*5+7)*628;
if(Math.abs(x-flow(z))<half(z)+22||(!east&&x < -270&&z<45)|| (east&&x>190&&z<-155&&z>-350)||(!east&&x<-170&&z>175&&z<295)||Math.abs(z-32)<32&&x>-190&&x<45)continue;
let w=8+rand(i+10)*10,d=10+rand(i+19)*15;if(Math.abs(x+210)<20&&z>195&&z<310)continue;
const y=terrain(x,z),col=['#d6c9af','#e1dbd0','#c6c9b7','#d6bfaa','#d2cbbf'][i%5];const [a,b]=x31Plot(x,z,w,d);
yield* x31Build(a,b,w,d,terrain(a,b),rand(i+21)>.79?3:2,col,roofColor(i));
XA31.homes[count].old=[x,z];count++;yield}
// Visible road-edge cottages and color variation around the plant
for(let i=0;i<11;i++){const z=-142+i*25;const x=flow(z)-half(z)-67;yield* x31Build(x,z,12,15,terrain(x,z),2,'#e5d7c6',roofColor(i+3),true,i===10);yield}
return count}
function* trees(){for(let i=0;i<340;i++){let x=-383+rand(i+12)*770,z=-370+rand(i*3+161)*740;if(Math.abs(x-flow(z))<half(z)+2&&!inIsland(x,z))continue;if(x>167&&x<357&&z<-180&&z>-348)continue;if(x<-165&&x>-324&&z>160&&z<309)continue;if(solids.some(b=>Math.abs(x-b.x)<b.w/2+4&&Math.abs(z-b.z)<b.d/2+4))continue;let scale=7+rand(i+99)*9;if(inIsland(x,z))scale*=.7;coneTree(x,z,scale,i);if(i%12===0)yield}
for(let k=0;k<24;k++){const z=-162+k*14,x=islandCenter(z)+(rand(k+477)-.5)*islandWidth(z)*1.2;coneTree(x,z,9+rand(k+609)*6,400+k);if(k%12===0)yield} }
function foliageLobe(x,y,z,rx,ry,rz,id){
 if(![x,y,z,rx,ry,rz,id].every(Number.isFinite)||Math.min(rx,ry,rz)<=0)throw RangeError('ENV1C_CROWN_INPUT');
 const n=12,p=[],normals=[],faces=[],center=[x,y,z];
 for(let j=0;j<n;j++){const a=j*TAU/n,w=.94+.10*rand(id*11+j*7);p.push([x+rx*Math.cos(a)*w,y+.05*ry*Math.sin(a*2),z+rz*Math.sin(a)*w]);}
 p.push([x,y+ry,z],[x,y-ry*.72,z]);for(const _ of p)normals.push([0,0,0]);
 function face(a,b,c){const u=p[b].map((v,k)=>v-p[a][k]),v=p[c].map((v,k)=>v-p[a][k]);const f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(!(Math.hypot(...f)>1e-10)||!(f.reduce((sum,t,k)=>sum+t*((p[a][k]+p[b][k]+p[c][k])/3-center[k]),0)>0))throw Error('ENV1C_CROWN_FACE');
  faces.push([a,b,c]);for(const j of [a,b,c])for(let k=0;k<3;k++)normals[j][k]+=f[k];}
 for(let j=0;j<n;j++){const q=(j+1)%n;face(j,n,q);face(j,q,n+1);}
 for(const v of normals){const l=Math.hypot(...v);if(!(l>1e-10))throw Error('ENV1C_CROWN_NORMAL');for(let k=0;k<3;k++)v[k]/=l;}
 const col=hex(['#547d53','#638656','#6c925c','#496c43'][((id%4)+4)%4]);
 const colors=p.map((v,j)=>{const k=.90+.15*rand(id*31+j*13)+.06*(v[1]-y)/ry;return col.map(c=>Math.min(1,Math.max(0,c*k)));});
 for(const f of faces){for(const j of f)vertices.push(...p[j],normals[j][0],normals[j][1]+4*M_LEAVES,normals[j][2],...colors[j]);triangleTotal++;}
}
// Original procedural assets. All coordinates are synthetic; no collision changes.
const R94B_MAX_VERTICES=320000, R94B_MAX_SHADOWS=340;
const r94bTrees=[];
function r94bSurface(x,z){
 if(inIsland(x,z))return 2.1;
 const a=-406+11*Math.floor((x+406)/11),b=-406+11*Math.floor((z+406)/11);
 const u=(x-a)/11,v=(z-b)/11,A=terrain(a,b),D=terrain(a+11,b+11);
 return u>=v?A*(1-u)+terrain(a+11,b)*(u-v)+D*v:A*(1-v)+terrain(a,b+11)*(v-u)+D*u;
}
function r94bTone(rgb,k){return '#'+rgb.map(v=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0')).join('');}
function r94bTube(a,b,r0,r1,n,id){
 const v=b.map((x,i)=>x-a[i]),m=Math.hypot(...v);if(m<1e-5)return;
 const t=v.map(x=>x/m),ref=Math.abs(t[1])>.9?[1,0,0]:[0,1,0],u=[t[1]*ref[2]-t[2]*ref[1],t[2]*ref[0]-t[0]*ref[2],t[0]*ref[1]-t[1]*ref[0]],l=Math.hypot(...u);for(let i=0;i<3;i++)u[i]/=l;
 const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
 const ring=(p,r,j)=>p.map((x,i)=>x+r*(u[i]*Math.cos(j*TAU/n)+w[i]*Math.sin(j*TAU/n)));
 for(let j=0;j<n;j++)quad(ring(a,r0,j),ring(a,r0,j+1),ring(b,r1,j+1),ring(b,r1,j),r94bTone([105,83,60],.78+.39*rand(id*13+j)));
}
// Local procedural geometry, no IO or collision authority.
const R100D1_CROWN_VERTICES=162,R100D1_FERN_VERTICES=324;
function r100d1Crown(x,y,z,rx,ry,rz,id){
 if(![x,y,z,rx,ry,rz,id].every(Number.isFinite)||Math.min(rx,ry,rz)<=0)throw RangeError('CROWN_INPUT');
 const n=9,center=[x,y,z],p=[],faces=[],tau=2*Math.PI;
 const rand=k=>{const v=Math.sin(k*127.1+id*311.7)*43758.5453;return v-Math.floor(v);};
 const phase=rand(1)*tau, tilt=(rand(2)-.5)*.22, hue=[.24+.11*rand(3),.38+.14*rand(4),.16+.12*rand(5)];
 const secondary=rand(6)*tau;
 for(let k=0;k<3;k++){const phi=[-.76,0,.76][k];for(let j=0;j<n;j++){
  const a=j*tau/n+phase+k*.11,w=1+.14*Math.sin(3*a+phase+phi*.7)+.09*Math.cos(2*a-phi+secondary)+.045*Math.sin(4*a+phi*2+secondary);
  p.push([x+rx*(Math.cos(phi)*Math.cos(a)*w+tilt*Math.sin(phi)),y+ry*(Math.sin(phi)+.075*Math.cos(3*a+phase+secondary)*Math.cos(phi)),z+rz*Math.cos(phi)*Math.sin(a)*w]);
 }}
 p.push([x-rx*tilt,y-ry*.94,z],[x+rx*tilt,y+ry,z]);
 const normal=p.map(()=>[0,0,0]);const cross=(a,b,c)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};
 const emit=(a,b,c)=>{let f=cross(p[a],p[b],p[c]);if(f.reduce((s,v,i)=>s+v*((p[a][i]+p[b][i]+p[c][i])/3-center[i]),0)<0){[b,c]=[c,b];f=f.map(v=>-v);}if(!(Math.hypot(...f)>1e-10))throw Error('CROWN_DEGENERATE');faces.push([a,b,c]);for(const j of [a,b,c])for(let i=0;i<3;i++)normal[j][i]+=f[i];};
 for(let j=0;j<n;j++){const q=(j+1)%n;emit(3*n,j,q);for(let k=0;k<2;k++){emit(k*n+j,(k+1)*n+j,k*n+q);emit(k*n+q,(k+1)*n+j,(k+1)*n+q);}emit(2*n+j,3*n+1,2*n+q);}
 const out=new Float32Array(faces.length*27);let o=0;
 for(const face of faces)for(const j of face){const len=Math.hypot(...normal[j]),v=p[j],shade=.91+.16*(v[1]-y)/ry+.085*Math.sin((v[0]-x)/rx*3+(v[2]-z)/rz*2+phase);if(!(len>1e-10))throw Error('CROWN_NORMAL');for(const a of v)out[o++]=a;out[o++]=normal[j][0]/len;out[o++]=normal[j][1]/len+8;out[o++]=normal[j][2]/len;for(const c of hue)out[o++]=Math.max(0,Math.min(1,c*shade));}
 return out;
}
function r100d1Fern(x,y,z,id,size=.65){
 if(![x,y,z,id,size].every(Number.isFinite)||size<=0||size>1)throw RangeError('FERN_INPUT');
 const out=new Float32Array(R100D1_FERN_VERTICES*9);let o=0;
 const tri=(a,b,c,col)=>{const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[1]<0){[b,c]=[c,b];n=n.map(v=>-v);}const len=Math.hypot(...n);if(!(len>1e-10))throw Error('FERN_DEGENERATE');for(const p of [a,b,c]){for(const a of p)out[o++]=a;out[o++]=n[0]/len;out[o++]=n[1]/len+12;out[o++]=n[2]/len;for(const a of col)out[o++]=a;}};
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3+id*.731,dx=Math.cos(a),dz=Math.sin(a),p=(t,w)=>[x+size*(t*dx-w*dz),t===0?y-.025:y+size*(.04+.72*Math.sin(t*Math.PI*.86)-.13*Math.abs(w)),z+size*(t*dz+w*dx)];
  const stem=[.25,.40,.12],dark=[.19,.36,.12],light=[.30,.51,.19],ts=[0,.33,.67,1];
  for(let k=0;k<3;k++){const t=ts[k],u=ts[k+1],w=.017*(1-.65*t),v=.017*(1-.65*u);tri(p(t,-w),p(t,w),p(u,v),stem);tri(p(t,-w),p(u,v),p(u,-v),stem);}
  // Three paired pinnae per frond; the tips are swept outward and toward the apex.
  for(const t of [.23,.46,.70])for(const side of [-1,1]){const w=side*(.34-.19*t),m=t+.065,tip=p(t+.14,w),a=p(t,0),b=p(m-.045,w*.53),c=p(m+.06,w*.53);tri(a,b,tip,dark);tri(a,tip,c,light);}
 }

 if(o!==out.length)throw Error('FERN_COUNT');return out;
}
if(typeof module!=='undefined'&&module.exports)module.exports={r100d1Crown,r100d1Fern,R100D1_CROWN_VERTICES,R100D1_FERN_VERTICES};

const r100d1Stats={crowns:0,ferns:[],extraCrownVertices:0,fernVertices:0};
function r100d1Append(mesh){for(const f of mesh)vertices.push(f);triangleTotal+=mesh.length/27;}
function r94bCrown(x,y,z,rx,ry,rz,id){const mesh=r100d1Crown(x,y,z,rx,ry,rz,id);r100d1Append(mesh);r100d1Stats.crowns++;r100d1Stats.extraCrownVertices+=mesh.length/9-126;}
function r100d1DryPatch(x,z){
 if(Math.abs(x)>389||Math.abs(z)>369||inIsland(x,z)||Math.abs(x-flow(z))<half(z)+3||onPlant(x,z)||onFootbridge(x,z)||water(x,z))return false;
 if(x>-330&&x<-155&&z>150&&z<315||x>160&&x<365&&z>-355&&z<-150)return false;
 if(solids.some(b=>Math.abs(x-b.x)<b.w/2+2&&Math.abs(z-b.z)<b.d/2+2))return false;
 if(hotspots.some(p=>Math.hypot(x-p.x,z-p.z)<14))return false;
 const q=x-flow(z);if([-half(z)-34,half(z)+35,-half(z)-15,half(z)+17].some((p,i)=>Math.abs(q-p)<(i<2?7:3.5)))return false;
 if([[-196,-145,200,7],[-220,95,170,7],[196,-145,220,7],[229,104,170,7]].some(([a,b,w,d])=>Math.abs(x-a)<w/2+2&&Math.abs(z-b)<d/2+2))return false;
 return true;
}
function r100d1Understory(t){
 if(r100d1Stats.ferns.length>=40)return;
 for(let k=0;k<12;k++){const a=(k+t.id*.618)*2.39996323,d=2.3+(k%3)*.65,x=t.x+Math.cos(a)*d,z=t.z+Math.sin(a)*d,size=.55+.25*rand(t.id+72100),y=r94bSurface(x,z);
  if(!Number.isFinite(y)||!r100d1DryPatch(x,z)||r100d1Stats.ferns.some(p=>Math.hypot(x-p.x,z-p.z)<2)||r94bTrees.some(p=>Math.hypot(x-p.x,z-p.z)<1.25))continue;
  let valid=true;for(let j=0;j<8;j++){const xx=x+Math.cos(j*Math.PI/4)*1.0,zz=z+Math.sin(j*Math.PI/4)*1.0;if(!r100d1DryPatch(xx,zz)||Math.abs(r94bSurface(xx,zz)-y)>.12){valid=false;break;}}
  if(!valid)continue;const mesh=r100d1Fern(x,y,z,t.id,size);r100d1Append(mesh);r100d1Stats.fernVertices+=mesh.length/9;r100d1Stats.ferns.push({id:t.id,x,y,z,size});return;
 }
}
function r94bTree(x,z,h,id){
 const prior=meshMaterial,base=(onPlant(x,z)||onFootbridge(x,z)||water(x,z))?ground(x,z):r94bSurface(x,z),seed=9000+id*71;
 const r=h*(.020+.010*rand(seed)),bend=[h*.055*(rand(seed+1)-.5),h*.055*(rand(seed+2)-.5)];
 const A=[x,base-.08,z],B=[x+bend[0]*.5,base+h*.43,z+bend[1]*.5],C=[x+bend[0],base+h*.87,z+bend[1]];
 try{meshMaterial=M_BARK;r94bTube(A,B,r,r*.57,8,seed);r94bTube(B,C,r*.57,r*.13,7,seed+1);
 if(id%9===0){meshMaterial=M_LEAVES;for(let k=0;k<5;k++){const rr=h*(.26-k*.044);r94bCrown(x+bend[0]*k/5,base+h*(.29+k*.145),z+bend[1]*k/5,rr,h*.17,rr,seed+k+8);}return;}
 const wide=h*(.22+.045*rand(seed+3));
 for(let k=0;k<5;k++){const a=k*TAU/5+rand(seed+4)*TAU,dist=wide*(.68+.26*rand(seed+k+5));const p=[x+Math.cos(a)*dist,base+h*(.61+.14*rand(seed+k+18)),z+Math.sin(a)*dist];
 meshMaterial=M_BARK;r94bTube(B,p,r*.45,r*.12,5,seed+k+30);
 meshMaterial=M_LEAVES;r94bCrown(...p,wide*.63,h*.16,wide*.59,seed+k+40);
 const q=[p[0]+Math.cos(a)*wide*.38,p[1]+h*.09,p[2]+Math.sin(a)*wide*.38];r94bCrown(...q,wide*.39,h*.115,wide*.43,seed+k+50);}
 meshMaterial=M_LEAVES;r94bCrown(C[0],base+h*.83,C[2],wide*.76,h*.19,wide*.68,seed+60);
 }finally{meshMaterial=prior;}
}
function coneTree(x,z,h,id){if(spanAt13(x,z,3))return;
 r94bTrees.push({x,z,h,id,start:vertices.length/9});
 let base=ground(x,z);
 const trunkMaterial=meshMaterial;meshMaterial=M_BARK;try{env1bBox(x-.22,base,z-.22,.44,h*.73,.44,'#6e6150');}finally{meshMaterial=trunkMaterial;}
 // Deciduous Aare floodplain silhouette; occasional conifers for botanical variety.
 if(id%9===0){
  const before=meshMaterial;meshMaterial=M_LEAVES;
  for(let layer=0;layer<3;layer++){
   let rad=h*(.28-.043*layer),bottom=base+h*(.23+.19*layer),top=bottom+h*.46;
   for(let j=0;j<9;j++){
    let a=j*TAU/9,b=(j+1)*TAU/9;
    triangle([x+rad*Math.cos(a),bottom,z+rad*Math.sin(a)],
     [x,top,z],
     [x+rad*Math.cos(b),bottom,z+rad*Math.sin(b)],['#426e4f','#4c7453','#5a805b','#627f56'][j%4]);
   }
  }
  meshMaterial=before;return;
 }
 const bulk=h*(.24+.06*rand(id*3+91));
 foliageLobe(x,base+h*.72,z,bulk,h*.30,bulk*.86,id);
 for(let j=0;j<4;j++){
  const a=j*TAU/4+rand(id+33)*.8;
  let dx=Math.cos(a)*bulk*.65,dz=Math.sin(a)*bulk*.62;
  foliageLobe(x+dx,base+h*(.62+.07*rand(id*7+j)),z+dz,
   bulk*.68,h*.22,bulk*.7,id*7+j+17);
 }
}
// Shared mesh and support samples. Each strip is a metre long.
const spans13=[{a:-66,b:21,z:54,west:true},{a:26,b:112,z:176,west:false}];
function spanAt13(x,z,pad=0){
 for(const b of spans13)if(x>=b.a-pad&&x<=b.b+pad&&Math.abs(z-b.z)<=2.8+pad)return b;
 return null
}
function deck13(b,x,z){
 const i=Math.min(b.rows.length-2,Math.max(0,Math.floor(x-b.a))),u=x-b.a-i,v=(z-b.z+2.8)/5.6;
 const [a,d]=b.rows[i],[c,e]=b.rows[i+1];
 return u>=v?a+(c-a)*u+(e-c)*v:a+(d-a)*v+(e-d)*u
}
function crossing13(b){
 const old=meshMaterial;
 const height=(x,z)=>{
  const ends=b.west?[12,11]:[8,16];
  const left=x-b.a,right=b.b-x,t=Math.min(1,left/ends[0],right/ends[1]);
  const at=left<right?b.a:b.b;
  const y=r94bSurface(at,z)+.025;
  return y+(3.35-y)*t
 };
 b.rows=[];
 for(let x=b.a;x<=b.b;x++)b.rows.push([height(x,b.z-2.8),height(x,b.z+2.8)]);
 for(let x=b.a;x<b.b;x++){
  const pt=(X,s,h=0)=>[X,deck13(b,X,b.z+s)+h,b.z+s];
  meshMaterial=M_PATH;
  quad(pt(x,-2.8),pt(x,2.8),pt(x+1,2.8),pt(x+1,-2.8),['#cda878','#d3b385','#c9a979','#dbbc8b'][(x+100)%4]);
  meshMaterial=M_LAND;
  for(let sign of [-1,1]){
   const z=sign*2.62;
   const beam=(lo,hi,off,col)=>quad(pt(x,off,lo),pt(x,off,hi),pt(x+1,off,hi),pt(x+1,off,lo),col);
   beam(-.34,0,sign*2.8,'#674936');
   beam(.88,1,z,'#775137');beam(.42,.49,z,'#a57a51');
   quad(pt(x,z-.09,1),pt(x,z+.09,1),pt(x+1,z+.09,1),pt(x+1,z-.09,1),'#efc389');
   if((x-b.a)%3===0)box(x,pt(x,z)[1]-.15,b.z+z,.17,1.24,.17,'#564235');
   if((x-b.a)%12===6&&x<b.b-3)box(x,-2,b.z+sign*1.94,.54,pt(x,z)[1]+1.97,.54,'#76695b')
  }
 }
 meshMaterial=old
}

function bridge(x0,x1,z,y=3.2){box((x0+x1)/2,y-1,z,x1-x0,1.2,7,'#b0aa99');box((x0+x1)/2,y,z,x1-x0,.32,8.5,'#d2cbb9');for(let x=x0+7;x<x1;x+=13){box(x,y+.3,z-3.8,.42,1.1,.4,'#e3d9c0');box(x,y+.3,z+3.8,.42,1.1,.4,'#e3d9c0')}box((x0+x1)/2,y+1.3,z-3.8,x1-x0,.19,.27,'#d2d3c6');box((x0+x1)/2,y+1.3,z+3.8,x1-x0,.19,.27,'#d2d3c6');}
// The ground around the plant lies near -1, the river below. All walls reach down to -4.
// box() winds inwards. Material 23 tells the light to turn the normal, the triangles stay as they are.
function plant(){const z=32;let x=-50;meshMaterial=23;box(x,-4,z,119,9,17,'#aeb4aa');meshMaterial=0;gable(x,z,116,18,5,2,'#e5d4bd','#c47f61');for(let k=0;k<9;k++){let xx=-105+12*k;
  meshMaterial=11;box(xx,1,z+10,4.7,3,.5,k%3===1?'#ffc060':'#ffc0ff');box(xx,2,z-10,4.2,1.4,.4,'#ffc0ff');meshMaterial=23;
  for(let j=-1;j<=1;j+=2)box(xx+j*.8,1,z+10,.1,3,.54,'#4d4a5c');box(xx,2.4,z+10,4.7,.1,.54,'#4d4a5c');box(xx,1,z+10,4.7,.14,.56,'#6d6a78')}
 for(let k=0;k<5;k++){box(-102+k*25,-4,z+15,4,7.35,7,'#b6b2a3');box(-102+k*25,-4,z-15,4,7.35,7,'#b6b2a3')}
 box(-101,5.0,z,16,.8,19,'#b6a38a');box(-78,13,z,6,11,7,'#d8bc9c');box(-78,24,z,9,2.5,9,'#af725c');meshMaterial=0;
 // bridge walkway at deck height (plant building remains solid, playable river crossing via side walkway)
 }
function park(){meshMaterial=23;const xc=256,zc=-262,base=terrain(xc,zc);box(xc,base,zc,110,.08,62,'#bd666a');box(xc,base+.08,zc,90,.09,49,'#719b68');box(178,terrain(178,-250),-257,31,.2,18,'#5dbacc');box(178,terrain(178,-226),-225,27,.2,15,'#60b7c5');for(let k=0;k<5;k++){let z=-335+k*18,y=terrain(305,z);box(305,y-2,z,17,2.02,12,'#d0d4c9');gable(305,z,17,12,y,1,'#d0d4c9','#737e77')}}
function gardens(){meshMaterial=23;const x=-226,z=245;box(x,terrain(x,z),z,142,.12,98,'#96a66e');for(let i=0;i<9;i++)for(let j=0;j<6;j++){const xx=x-64+i*16,zz=z-42+j*17,yy=terrain(xx,zz);box(xx,yy+.02,zz,10,.06,12,(i+j)%3?'#6b8d5c':'#7b9055');for(let p=0;p<5;p++)box(xx-3+p*1.5,yy+.08,zz,0.35,.08,10,'#b1ba7c')}meshMaterial=0;for(let i=0;i<7;i++)gable(-285+i*16,300,8,7,terrain(-285+i*16,300),1,'#c4ad88','#a67865')}
function other(){meshMaterial=0;for(const b of spans13)crossing13(b); // island to right bank
 // accessible plant-side pedestrian crossing

// A handful of island paths and lookout
for(let z=-170;z<170;z+=2){let x=islandCenter(z),y=islandCenter(z+2);quad([x-1.5,2.13,z],[y-1.5,2.13,z+2],[y+1.5,2.13,z+2],[x+1.5,2.13,z],'#cbbb97')}
for(const [x,z,label,kind] of [[-138,68,'Wasserkraftwerk','kraftwerk'],[12,-36,'Vogelinsel','insel'],[-226,241,'Schrebergärten','garten'],[260,-254,'Sportanlagen','sport'],[17,175,'Fussbrücke','bruecke']])hotspots.push({x,z,label,kind});}
yield* meshGround();yield;river();yield;sidePaths();yield;if(xa13RoadStats.segments!==304||xa13RoadStats.faces>8000)throw Error("XA13 road geometry budget");Object.freeze(xa13RoadStats);flush('land');yield;plant();flush('plant');yield;park();yield;gardens();flush('parks');yield;yield* houses();other();flush('cross');yield;// Shared positions for the authored mesh, collision and objective logic.
const apRoad=z=>flow(z)-half(z)-15;
const apTrees=[126,103,79].map((z,i)=>({z,x:apRoad(z)+(i===1?-3.3:3.3),h:2.35+i*.32}));
const apLogs=[133,111,87].map(z=>({x:apRoad(z),z}));
const apWood=[];
{
 const old=meshMaterial;
 for(const [j,t] of apTrees.entries()){
  let {x,z,h}=t,y=r94bSurface(x,z);t.y=y+h;
  r94bTree(x,z,9.6,7301+j);meshMaterial=M_BARK;
  r94bTube([x,y-.16,z],[x,y+4.65,z],.52,.26,14,j+802);
  for(let i=0;i<6;i++){
   let a=i*TAU/6;r94bTube([x,y+.52,z],[x+Math.cos(a)*.87,y-.04,z+Math.sin(a)*.87],.14,.07,6,j+52+i)
  }
  for(let i=0;i<9;i++)env1bBox(x,y+h-.16,z+.82+(i-4)*.25,2.54,.16,.233,i%2?'#aa6e3d':'#ca9456');
  for(let s of [-1,1]){
   r94bTube([x,y+.58,z],[x+s*.86,y+h-.16,z+1.6],.105,.12,7,j+s);
   env1bBox(x+s*1.08,y+h-.39,z+.88,.16,.22,2.24,'#734121');
   env1bBox(x+s*1.13,y+h,z+1.68,.11,.59,.11,'#824729');
   env1bBox(x+s*1.13,y+h+.52,z+1.68,.145,.1,.145,'#ffcc62')
  }
  for(let i=0;i<7;i++)env1bBox(x,y+.23+i*(h-.32)/7,z+1.98,1,.095,.16,'#e0ab67');
  for(let s of [-1,1])env1bBox(x+s*.39,y,z+1.91,.09,h,.1,'#563719');
  yield
 }
 for(let t of apLogs){
  let {x,z}=t,y=r94bSurface(x,z);t.y=y+.56;meshMaterial=M_BARK;
  r94bTube([x-1.66,y+.3,z],[x+1.66,y+.3,z],.265,.256,12,123);
  for(let side of [-1,1]){
   let a=x+side*1.66;for(let j=0;j<12;j++){
    let q=k=>[a,y+.30+Math.cos(k*TAU/12)*.26,z+Math.sin(k*TAU/12)*.26];
    triangle([a,y+.3,z],q(j),q(j+1),'#e6b26f')
   }
   env1bBox(x+side*1.16,y+.535,z,.09,.028,.2,'#f7b94c')
  }
 }
 for(let i=0;i<21;i++){
  let z=69+i*4.2,x=apRoad(z)-(5+rand(i+217)*5);
  if(i%4===1)x=apRoad(z)+8+rand(i+91)*3;
  r94bTree(x,z,6.3+rand(510+i)*7.4,510+i);apWood.push({x,z,tall:6.3+rand(510+i)*7.4});
  if(i%5===4)yield
 }
 for(let i=0;i<1350;i++){
  let z=70+rand(i+734)*81,x=apRoad(z)+(i%2?1:-1)*(1.55+Math.pow(rand(i+8173),2)*6),y=r94bSurface(x,z),h=.115+rand(i+3998)*.38;
  for(let j=0;j<4;j++){
   let k=i*4+j,a=k*2.4,dx=Math.sin(a),dz=Math.cos(a),p=x+.085*dx,q=z+.085*dz;
   meshMaterial=M_LAND;
   triangle([p-.038*dz,y-.02,q+.038*dx],[p+dx*h*.58,y+h*(.65+rand(k)*.62),q+dz*h*.58],[p+.038*dz,y-.02,q-.038*dx],['#839952','#89a84e','#688447','#a8af56'][k%4]);
  }
  if(i%4===0){
   let col=['#f6c24a','#fff9cb','#bba1ef'][i%3];
   for(let j=0;j<3;j++)triangle([x-.045,y+h,z],[x+.05,y+h+.05,z],[x,y+h+.1,z+.08*(j-1)],col)
  }
  if(i%28===1)r100d1Append(r100d1Fern(x,y,z,i+731,.56));
  if(i%150===149)yield
 }
 meshMaterial=old;
}
flush('wood');yield;const tops23=[],hides23=[],spots23=[];
const places23={
 stroh:[[-86,138],[-66,190],[18,-8],[-214,262],[-240,284],[124,106],[272,-240]],
 fels:[[-90,118],[-82,204],[14.5,-41],[-176,232],[130,72],[236,-280],[-308,-118],[-316,-150]],
 holz:[[-84,156],[-5,-79.5],[-190,256],[122,130],[-300,-138]],
 rast:[[-60,160],[40,60],[-206,238],[148.5,79],[240,-222]],
 busch:[[-80,148],[-94,130],[-94,172],[-66,207],[-88,82],[-94,216],[-3,-54],[18,-24],[8,-120],[38,80],[-218,250],[-200,248],[-204,274],[-270,238],[122,92],[138,84],[150,110],[246,-276],[270,-270],[226,-262],[-314,-128],[-292,-126],[-324,-140]],
 gras:[[-58,150],[-73.5,171],[-84,186],[-86,100],[14,-70],[2,-30],[-7,-103.5],[42,110],[-228,264],[-184,242],[-252,272],[118.5,117],[132,120],[118,66],[262,-248],[238,-240],[286,-256],[-304,-128],[-318,-108],[-296,-152]],
 // Every meadow with a dog gets trees to flee to. Their boughs hang lower than in the forest.
 baum:[[-101.5,191],[-80,235.5],[-82.5,216],[19,-75],[-232.5,283.5],[-255.5,263.5],[-218.5,228.5],[151,116.5],[104.5,75],[143.5,69],[244.5,-226.5],[295,-223],[229,-292.5],[-337.5,-127.5],[-325,-107],[-293.5,-102.5]]
};
// The game raises gardens and sports ground a little above the terrain. Nothing stands on a path.
const soil23=(x,z)=>r94bSurface(x,z)+(Math.abs(x+226)<=71&&Math.abs(z-245)<=49?.12:Math.abs(x-256)<=55&&Math.abs(z+262)<=31?.08:0);
// A face of a convex body, wound outwards.
function face23(p,mid,color){
 const [a,b,c]=p,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);
 const n=(u[1]*w[2]-u[2]*w[1])*(a[0]-mid[0])+(u[2]*w[0]-u[0]*w[2])*(a[1]-mid[1])+(u[0]*w[1]-u[1]*w[0])*(a[2]-mid[2]);
 if(n<0)p=p.slice().reverse();
 for(let i=2;i<p.length;i++)triangle(p[0],p[i-1],p[i],color)
}
// Box in the turned frame of a place, centre (u,v) in metres from it. `solid` makes it a thing to stand on.
function block23(o,u,v,y,w,h,d,color,solid='',turn=0){
 const x=o.x+u*o.c-v*o.s,z=o.z+u*o.s+v*o.c,r=o.rot+turn,c=Math.cos(r),s=Math.sin(r),mid=[x,y+h/2,z];
 const q=(i,j,k)=>[x+i*w/2*c-j*d/2*s,y+k*h,z+i*w/2*s+j*d/2*c];
 const tone=k=>r94bTone([1,3,5].map(i=>parseInt(color.slice(i,i+2),16)),k);
 face23([q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1)],mid,tone(1.05));
 for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])face23([q(...a,0),q(...b,0),q(...b,1),q(...a,1)],mid,tone(.92));
 if(solid)tops23.push({x,z,c,s,a:w/2,b:d/2,y:y+h,lo:y,kind:solid});
 return [x,z]
}
// A lying trunk along u: rounded in the picture, a narrow board for the feet.
function trunk23(o,u,v,y,len,r,id,turn=0,solid='stamm'){
 const x=o.x+u*o.c-v*o.s,z=o.z+u*o.s+v*o.c,a=o.rot+turn,c=Math.cos(a),s=Math.sin(a),h=len/2,A=[x-h*c,y+r,z-h*s],B=[x+h*c,y+r,z+h*s];
 r94bTube(A,B,r,r*.95,10,id);
 for(const [p,k] of [[A,1],[B,.95]])for(let j=0;j<10;j++){
  const q=n=>[p[0]-s*Math.cos(n*TAU/10)*r*k,p[1]+Math.sin(n*TAU/10)*r*k,p[2]+c*Math.cos(n*TAU/10)*r*k];
  face23([p,q(j),q(j+1)],[x,y+r,z],j%2?'#e0ac6c':'#d29a5a')
 }
 if(solid)tops23.push({x,z,c,s,a:h,b:r*.8,y:y+2*r-.02,lo:y,kind:solid})
}
function bale23(o,u,v,level,id,turn=0){
 const h=.76,y=soil23(o.x,o.z)+level*h-(level?0:.06),w=1.62,d=1.02;
 block23(o,u,v,y,w,h+(level?0:.06),d,['#dcb75c','#d3aa4e','#e2c06a'][(id+30)%3],'stroh',turn);
 for(const k of [-.42,.42]){
  const a=k*Math.cos(turn),b=k*Math.sin(turn);block23(o,u+a,v+b,y-.004,.07,h+(level?.016:.076),d+.03,'#8d6b34','',turn)
 }
}
function boulder23(o,u,v,R,h,id){
 const x=o.x+u*o.c-v*o.s,z=o.z+u*o.s+v*o.c,y=soil23(x,z),mid=[x,y+h*.4,z],n=11,rim=[[-.35,1],[.3,1.04],[.72,.9],[1,.7]];
 const at=(k,j)=>{const a=j%n*TAU/n+rand(id)*6,q=R*rim[k][1]*(1+.13*(rand(id*31+j%n*7+k)-.5));return [x+q*Math.cos(a),y+h*(rim[k][0]+(k<3?.07*(rand(id*17+j%n+k*13)-.5):0)),z+q*Math.sin(a)]};
 for(let k=0;k<3;k++)for(let j=0;j<n;j++){
  const c=[[126,129,122],[140,140,131],[116,121,113]][(j+k+id)%3];
  face23([at(k,j),at(k,j+1),at(k+1,j+1),at(k+1,j)],mid,r94bTone(c,k===2?1.06:.9))
 }
 for(let j=0;j<n;j++)face23([[x,y+h+.02,z],at(3,j),at(3,j+1)],mid,r94bTone([112,132,78],.92+.2*rand(id+j)));
 tops23.push({x,z,c:1,s:0,r:R,y:y+h,lo:y,h,kind:'fels'})
}
function bush23(x,z,id){
 const y=soil23(x,z);
 for(let j=0;j<8;j++){
  const a=j*TAU/8+id,q=1.12+.16*rand(id*7+j),X=x+q*Math.cos(a),Z=z+q*Math.sin(a);
  r94bCrown(X,soil23(X,Z)+.52+.12*rand(id+j),Z,.62,.62+.12*rand(id*3+j),.6,41000+id*9+j)
 }
 for(let j=0;j<4;j++){const a=j*TAU/4+id*2;r94bCrown(x+.42*Math.cos(a),y+1.12,z+.42*Math.sin(a),.66,.5,.62,43000+id*5+j)}
 const old=meshMaterial;meshMaterial=M_LAND;
 for(let j=0;j<26;j++){
  const a=j*2.4+id,t=j%5/5,q=1.72-.85*t,X=x+q*Math.cos(a),Z=z+q*Math.sin(a),Y=y+.72+t*.86,r=.085+.03*rand(id+j);
  for(let k=0;k<3;k++){const b=a+k*TAU/3;face23([[X,Y+.02,Z],[X+r*Math.cos(b),Y,Z+r*Math.sin(b)],[X+r*Math.cos(b+1.5),Y+.05,Z+r*Math.sin(b+1.5)]],[x,y+.6,z],j%4?'#fff6ea':'#f6bfd0')}
 }
 meshMaterial=old;hides23.push({x,z,r:1.7,kind:'busch'})
}
function grass23(x,z,id){
 const old=meshMaterial;meshMaterial=M_LAND;
 for(let i=0;i<230;i++){
  const a=i*2.39996,q=2.35*Math.sqrt((i+.5)/230),X=x+q*Math.cos(a)+.1*(rand(id*999+i)-.5),Z=z+q*Math.sin(a),y=soil23(X,Z)-.03;
  const h=(1.2-.32*q/2.35)*(.78+.4*rand(id*77+i)),b=rand(id*13+i)*TAU,w=.046,bend=.16+.2*rand(i+id),dx=Math.cos(b),dz=Math.sin(b),col=['#8a9a4c','#a3a850','#758a41','#b7b465'][i%4];
  const m=[X+dx*bend*.35,y+h*.62,Z+dz*bend*.35],t=[X+dx*bend,y+h,Z+dz*bend];
  triangle([X-dz*w,y,Z+dx*w],[X+dz*w,y,Z-dx*w],m,col);triangle([m[0]-dz*w*.7,m[1],m[2]+dx*w*.7],[m[0]+dz*w*.7,m[1],m[2]-dx*w*.7],t,col);
  if(i%6===0)triangle([t[0]-.035,t[1]-.02,t[2]],[t[0]+.035,t[1]-.02,t[2]],[t[0]+dx*.03,t[1]+.17,t[2]+dz*.03],'#a27b48')
 }
 meshMaterial=old;hides23.push({x,z,r:2.35,kind:'gras'})
}
{
 const old=meshMaterial,build={
  // A staircase of bales: every step is one jump, the top is out of reach for a dog.
  stroh(o,id){for(const [u,v,l,t] of [[-1.7,.1,0,0],[0,-.56,0,0],[0,.56,0,0],[1.7,-.1,0,0],[.25,-.1,1,PI/2],[1.4,0,1,PI/2],[1.05,0,2,0]])bale23(o,u,v,l,id+Math.round(u*3),t)},
  fels(o,id){for(const [u,v,R,h] of [[-2.7,1.1,1.05,.62],[-1,-1.5,1.35,1.12],[1.5,.5,1.75,1.75]])boulder23(o,u,v,R,h,id*5+Math.round(R*9))},
  holz(o,id){
   const y=soil23(o.x,o.z);meshMaterial=M_BARK;
   trunk23(o,-.4,1.9,y-.05,5,.36,id,.1);
   for(let l=0;l<3;l++)for(let k=0;k<5-l;k++)trunk23(o,1.1,-1.5+(k-(4-l)/2)*.44,y+l*.38-.03,2.2,.215,id+l*7+k,0,'');
   tops23.push({x:o.x+1.1*o.c+1.5*o.s,z:o.z+1.1*o.s-1.5*o.c,c:o.c,s:o.s,a:1.1,b:.72,y:y+1.15,lo:y,kind:'holz'});
   trunk23(o,-2,-1.3,y-.06,.62,.38,id+40,PI/2,'');meshMaterial=M_LAND;
   block23(o,-2.05,-.2,y-.03,.92,.92,.92,'#b98a52','kiste',.3);block23(o,-2.05,-.2,y+.2,.95,.07,.95,'#8b6238','',.3);block23(o,-2.05,-.2,y+.62,.95,.07,.95,'#8b6238','',.3)
  },
  rast(o,id){
   const y=soil23(o.x,o.z);
   for(let k=-1;k<=1;k++)block23(o,0,k*.33,y+.74,2.3,.08,.31,k?'#b88752':'#c4945c');
   tops23.push({x:o.x,z:o.z,c:o.c,s:o.s,a:1.15,b:.49,y:y+.82,lo:y+.7,kind:'tisch'});
   for(const k of [-1,1]){block23(o,0,k*.92,y+.42,2.3,.07,.32,'#a8773f','bank');for(const e of [-.85,.85])block23(o,e,k*.92,y-.1,.1,.53,.26,'#5f452c')}
   for(const e of [-.85,.85]){block23(o,e,0,y-.1,.12,.85,.7,'#5f452c');block23(o,e,0,y+.35,.11,.08,1.9,'#6d5034')}
   for(let k=0;k<7;k++)block23(o,-1.95+k*.65,-2.5,y-.15,.66,.98+.08*rand(id+k),.52,['#9a968b','#a8a294','#8c8a80'][k%3]);
   tops23.push({x:o.x+2.5*o.s,z:o.z-2.5*o.c,c:o.c,s:o.s,a:2.28,b:.26,y:y+.88,lo:y,kind:'mauer'})
  }};
 let id=0;
 for(const [kind,list] of Object.entries(places23))for(const [x,z] of list){
  id++;const rot=rand(id*91)*TAU,o={x,z,rot,c:Math.cos(rot),s:Math.sin(rot)};meshMaterial=M_LAND;spots23.push({x,z,kind});
  if(kind==='busch')bush23(x,z,id);else if(kind==='gras')grass23(x,z,id);else if(kind==='baum'){const tall=7.4+1.6*rand(id*7);r94bTree(x,z,tall,9*id+4);apWood.push({x,z,tall})}else build[kind](o,id);
  if(id%4===0)yield
 }
 meshMaterial=old
}

flush('places');yield;const r94bTreeStart=vertices.length/9;yield* trees();
flush('trees');yield;const baseStaticVertexCount=vertices.length/VERTEX_STRIDE;
// One strong bough on every tree, low enough for a cat to reach along the trunk and too high for a dog.
const climbs23=[];
{
 const old=meshMaterial;meshMaterial=M_BARK;
 for(const [i,t] of [...r94bTrees,...apWood].entries()){
  const h=t.h??t.tall,base=r94bSurface(t.x,t.z),y=base+Math.min(4.7,Math.max(2.7,.38*h)),a=rand(i*17+5)*TAU,c=Math.cos(a),s=Math.sin(a),len=2.25;
  r94bTube([t.x,y-.28,t.z],[t.x+c*.75,y-.06,t.z+s*.75],.17,.145,7,i+61000);
  r94bTube([t.x+c*.7,y-.075,t.z+s*.7],[t.x+c*len,y-.02,t.z+s*len],.145,.085,7,i+62000);
  const top={x:t.x+c*(.3+len)/2,z:t.z+s*(.3+len)/2,c,s,a:(len-.3)/2,b:.1,y:y+.075,lo:y-.2,kind:'ast'};
  tops23.push(top);climbs23.push({x:t.x,z:t.z,base,y:y+.075,eye:-1e9,a,R:t.h?.84:.89,top,h});
  if(i%60===0)yield
 }
 meshMaterial=old
}


// Additional author-drawn sketch details, not reconstructed from map services or official datasets.
function worldDecor(){
  // riverside walkways, individually bounded, and very sparse low-poly stones
  for(let i=0;i<58;i++){
    const z=-350+i*12.0, edge=flow(z)+half(z)+10, left=flow(z)-half(z)-11;
    for(const x of [left,edge]){
      if(Math.abs(x)<390 && !water(x,z)){
        const v=terrain(x,z)+.08;
        box(x,v,z,.6,.12,1.45,i%4===0?'#d1c6ae':'#aeb6a1');
      }
    }
  }
  // roadside striped kerb and modest reflectors; no extra collider on the avatar
  for(let k=0;k<42;k++){
    const z=-320+k*15.0,x=flow(z)+half(z)+35;
    const y=terrain(x,z)+.08;
    if(k%3===0)box(x,y,z,.16,.035,1.9,'#dfd6be');
  }
  // Road axis markings follow the same authored centreline as the existing roads.
  for(let k=0;k<49;k++){
    const z=-352+k*14.0;
    for(const offset of [-34,35]){
      let x=flow(z)+(offset<0?-half(z):half(z))+offset;
      if(!Number.isFinite(x)||Math.abs(x)>370)continue;
      box(x,terrain(x,z)+.11,z,.21,.022,3.5,'#ded7c1');
    }
  }
  // garden small plots with blossoms; deterministic and batched in one draw call
  for(let i=0;i<130;i++){
    const x=-292+(i%13)*9.5,z=206+Math.floor(i/13)*7.8;
    if(x<-380||x>380||z>375)continue;
    const y=terrain(x,z)+.20;
    box(x,y,z,.15,.36,.16,'#527d49');
    box(x,y+.29,z,.30,.19,.32,['#d4b9af','#e3d49d','#ceb8d8','#bdcdac'][i%4]);
  }
  // Riverbank stones near island banks, sparse so outlines stay readable
  for(let i=0;i<62;i++){
    const z=-175+i*5.5,edge=islandWidth(z),side=i%2?-1:1;
    if(edge<3)continue;
    let x=islandCenter(z)+side*(edge-1.8),y=2.12;
    box(x,y,z,1.15,.20,.85,i%3?'#b6bd9c':'#a4b39a');
  }
}
yield;worldDecor();
flush('decor');yield;
 return {flow,half,islandWidth,islandCenter,inIsland,spanAt13,deck13,spans13,ground:r94bSurface,terrain,homes:XA31.homes,home:XA31.home,yard:XA31.yard,obs:XA31.obstacles,solids,trees:[...r94bTrees,...apWood,...apTrees],tops:tops23,spots:spots23,apLogs,apTrees,x31Height,x31Surface,x32Ramp,rand}
}