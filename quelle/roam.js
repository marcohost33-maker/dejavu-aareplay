const districts=[
 ['Aaregasse',-122.4,97.5,.39],['Wohnhaus',-117.65,121,0],['Bootswerft',-143.72,-79,0],
 ['Kraftwerk',-69,54,PI/2],['Vogelinsel',22,58,-.3],['Fusssteg',114,176,-PI/2],
 ['Gärten',-226,247,0],['Sportplatz',256,-262,0],['Uferweg',-74,141,0],['Doppelgiebel',-116.03253425774,157,0]
];
// Reach on the ground and in the air, climbing and shimmying in m/s, how long the hands wait at the edge, the pull-up, how long
// a press or a duck still counts, the hardest landing one can roll off, the way up a downpipe, which stays the quicker one, and the drop from which on a landing hurts. Time trials and the night jobs keep the numbers of R26:
// their best times have to stay comparable.
const hands26={reach:1.57,air:1.15,climb:3.66,shimmy:2.8,wait:.17,pull:.54,tap:.28,soft:.38,hard:22.5,pipe:6.2,drop:3.1};
const hands27={reach:1.9,air:1.35,climb:4.85,shimmy:3.35,wait:.105,pull:.47,tap:.35,soft:.48,hard:27,pipe:7.6,drop:4.1};
const quick27=p=>!p.race&&!(typeof night!=='undefined'&&night),way27=p=>quick27(p)?hands27:hands26;
let marks=[],visits=new Set(),townStart=0,townSaved=true;
// The open wall on the square: centre, direction it faces, half its length, half its depth, height. dawn.js draws it.
const wall15={x:-141,z:85.5,turn:1.107,half:5.4,deep:.17,tall:3.5};
/** A point of that wall: u along it, d in front of it. */
const beside15=(u,d)=>[wall15.x+u*cos(wall15.turn)+d*sin(wall15.turn),wall15.z-u*sin(wall15.turn)+d*cos(wall15.turn)];
function townIndex(m){
 if(!m.hasWall15){
  const w=wall15,y=m.ground(w.x,w.z);w.y=y;m.tops.push({x:w.x,z:w.z,a:w.half,b:w.deep,c:cos(w.turn),s:-sin(w.turn),lo:y-.4,y:y+w.tall,kind:'mauer'});m.hasWall15=true
 }
 if(!m.hasCaps10){
  for(let h of m.homes)if(h.edge&&!h.hero&&!h.yard)for(let sign of [-1,1]){
   let x=h.x+sign*6.52,z=h.z+h.d/2+2.17,y=m.ground(x,z);
   m.tops.push({x,z,a:.21,b:2.08,c:1,s:0,lo:y-.22,y:y+.875,kind:'mauer',cap10:true})
  }
  m.hasCaps10=true
 }
 const grid=new Map(),cell=(x,z)=>Math.floor(x/16)*100+Math.floor(z/16);
 function put(a,s){
  for(let x=Math.floor((a.x-s)/16);x<=Math.floor((a.x+s)/16);x++)for(let z=Math.floor((a.z-s)/16);z<=Math.floor((a.z+s)/16);z++){
   let k=x*100+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a)
  }
 }
 for(let h of m.homes){
  h.edgeY=h.Y+h.levels*3.15;h.rise=min(4.1,h.w*.285);h.solid=true;put(h,max(h.w,h.d)/2+6)
 }
 town.annex17=[];
 for(let [i,g] of m.solids.slice(0,13).entries()){
  let y=i?m.terrain(g.x,g.z):5;
  let h={...g,w:g.w-1.5,d:g.d-1.5,Y:y,edgeY:y+(i?3:6),rise:min(3.5,(g.w-1.5)*.23),id:i+145,solid:true,annex:true,base:!i};
  put(h,max(h.w,h.d)/2+5);town.annex17.push(h)
 }
 for(let o of m.obs)put({...o,box:true,lo:o.lo+o.Y,hi:o.hi+o.Y},max(o.w,o.d)/2+4);
 // Boards in front of the power plant: seen by the camera only, the figure passes below as before.
 for(let k=0;k<9;k++)for(let [z,w,d,lo,hi] of [[42,4.7,.5,1,4],[22,4.2,.4,2,3.4]])put({x:-105+12*k,z,w,d,lo,hi,box:true,view:true},5);
 // Its ten concrete blocks are solid, one can stand on top.
 for(let k=0;k<5;k++)for(let z of [17,47])put({x:-102+25*k,z,a:2,b:3.5,c:1,s:0,lo:-4,y:3.35,kind:'mauer',prop:true},8);
 for(let [x,z] of town.lampPosts)put({x,z,r:.15},4);
 for(let o of m.trees)put({x:o.x,z:o.z,r:.25},4);
 for(let o of m.tops)if(o.kind!=='ast')put({...o,prop:true},max(o.a,o.b)+4);
 for(let o of m.apLogs)put({...o,a:1.66,b:.27,c:1,s:0,prop:true},5);
 for(let o of m.apTrees)put({...o,z:o.z+.87,a:1.27,b:1.13,c:1,s:0,prop:true},5);
 const empty=[];town.near=(x,z)=>grid.get(cell(x,z))||empty;
 if(typeof wires16==='function')wires16(m,put);
 if(typeof layPipes17==='function')layPipes17(m);
 if(typeof layBars17==='function')layBars17(m,put);
 if(typeof layCloths17==='function')layCloths17(m,put);
 if(typeof layDeals18==='function')layDeals18(m,put)
}
function roofY(h,x){return h.edgeY+h.rise*(1-abs(x-h.x)/(h.w/2))}
function inProp(o,dx,dz,margin=0){return abs(dx*o.c+dz*o.s)<o.a+margin&&abs(dz*o.c-dx*o.s)<o.b+margin}
function townSurface(x,z,limit){
 let m=town.map,bridge=m.spanAt13(x,z),river=abs(x-m.flow(z))<m.half(z)&&!m.inIsland(x,z);
 let y=river?-99:m.ground(x,z),type='Weg',house=null,slope=0;
 // Whoever swims or walks under a bridge is not on it.
 if(bridge&&limit<m.deck13(bridge,x,z)-.9)bridge=null;
 if(bridge){y=m.deck13(bridge,x,z);type='Steg';if(abs(abs(z-bridge.z)-2.62)<.18&&limit>y+.98){y++;type='Geländer'}}
 else if(m.inIsland(x,z)){y=2.1;type='Insel'}
 else if(abs(x+226)<71&&abs(z-245)<49)y+=.12;
 else if(abs(x-256)<55&&abs(z+262)<31)y+=.17;
 for(let h of town.near(x,z)){
  let dx=x-h.x,dz=z-h.z;
  if(h.solid){
   if(h.hero||h.yard){
    if(abs(dx)<h.w/2&&abs(dz)<h.d/2){y=h.Y;type='Zimmer'}
    else if(dz>=7.5&&dz<(h.hero?18:14.95)&&abs(dx)<(dz<9.54?5.5:1.38))y=h.Y+(h.hero?m.x31Surface(dz):m.x32Ramp(dz))
   }
   if(h.edge&&abs(dx)<h.w*.41&&dz>h.d/2&&dz<h.d/2+1.45&&limit>=h.Y+3.22){y=h.Y+3.22;type='Balkon'}
   if(abs(dx)<=h.w/2+.69&&abs(dz)<=h.d/2+.77){
    let v=roofY(h,x);
    if(v<=limit+.01&&v>=y){y=v;house=h;type='Dach';slope=Math.atan(-Math.sign(dx)*h.rise*2/h.w)}
   }
  }else if(h.cloth){if(abs(dx)<h.a&&abs(dz)<h.b){const v=clothY17(h,x);if(v<=limit&&v>y){y=v;type='Markise';house=null;slope=0}}}
  else if(h.prop&&h.y<=limit&&h.y>y&&inProp(h,dx,dz)){y=h.y;type=h.kind==='mauer'||h.kind==='stamm'?'Mauer':'Absatz'}
  else if(h.box&&h.hi<=limit&&h.hi>y&&abs(dx)<h.w/2&&abs(dz)<h.d/2&&h.hi<h.Y+2.2){type='Absatz';y=h.hi}
 }
 if(typeof night!=='undefined'&&night){
  let b=bench10,top=b.y+.74;
  if(top<=limit&&top>y&&abs(x-b.x)<b.w/2+.28&&abs(z-b.z)<b.d/2+.28){y=top;type='Bank';house=null;slope=0}
 }
 return y>-50?{y,type,house,slope}:null
}
function blockTown(x,z,y,height,r=.28,cam=false,ignoreBench=false){
 if(ignoreBench!==true&&typeof night!=='undefined'&&night&&benchHit10(x,z,y,height,r))return true;
 if(abs(x)>394||abs(z)>374)return true;
 for(let h of town.near(x,z)){
  let dx=abs(x-h.x),dz=abs(z-h.z);
  if(h===ignoreBench)continue;
  if(h.solid){
   let roof=roofY(h,x);
   if(dx<h.w/2+r&&dz<h.d/2+r&&y<roof-.29){
    if(!(h.hero||h.yard)||y+height>h.Y+2.93)return true
   }
   if(h.edge&&dx<h.w*.41+r&&abs(z-h.z-h.d/2-.74)<.74+r&&y<h.Y+3.02&&y+height>h.Y+3)return true;
   if(dx<h.w/2+.7&&dz<h.d/2+.78&&y<roof-.32&&y+height>roof-.24)return true;
   if(!h.annex&&abs(x-h.x-h.w*.24)<.48+r&&abs(z-h.z+h.d*.205)<.47+r&&y<h.edgeY+h.rise+.6&&y>h.edgeY-.7)return true
  }else if(h.cloth){if(cloth17in(h,x,z,y,height,r*.5))return true}
  else if(h.box&&(cam||!h.view)&&dx<h.w/2+r&&dz<h.d/2+r&&y<h.hi-.16&&y+height>h.lo+.04)return true;
  else if(h.r&&dx*dx+dz*dz<(r+h.r)**2&&y<town.map.ground(x,z)+(h.tall??4.4)&&!(h.folk&&(cam||typeof night!=='undefined'&&night)))return true;
  else if(h.prop&&y<h.y-.26&&y+height>(h.lo??h.y-1)&&inProp(h,x-h.x,z-h.z,r*.6))return true
 }
 let q=town.map.spanAt13(x,z);
 if(q){
  const top=town.map.deck13(q,x,z),side=abs(z-q.z);
  if(abs(side-2.62)<.1+r&&y<top+.81&&y+height>top-.3)return true;
  // Below: headroom, and every twelve metres a pair of posts.
  if(y<top-.9&&(y+height>top-.3||x<q.b-3&&abs(side-1.94)<.27+r&&abs(abs(x-q.a)%12-6)<.27+r))return true
 }
 if(cam){let g=townSurface(x,z,y+.6);if(g?y<g.y+.1:y<1.02)return true}
 return false
}
function wallAt(x,z,y,range=1.65){
 let hit;
 for(let h of town.near(x,z)){
  if(!h.solid||h.annex)continue;
  for(let [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   let dist=(x-h.x)*nx+(z-h.z)*nz-(nx?h.w:h.d)/2;
   let u=(x-h.x)*nz-(z-h.z)*nx,l=(nx?h.d:h.w)*.5;
   if(dist<.05||dist>range||abs(u)>l-.13||y>roofY(h,x)-.3||y<h.Y-2.5)continue;
   range=dist;hit={nx,nz,dist,u,l,h,ang:Math.atan2(nx,nz)}
  }
 }
 return hit
}
function placeWall(w,u,d){
 let {nx,nz,h}=w,R=(nx?h.w:h.d)/2+d;
 return [h.x+nx*R+u*nz,h.z+nz*R-u*nx]
}
// Use actual roof and competing solids to admit each hold and exit separately.
function canHang11(w,u){
 const [x,z]=placeWall(w,u,1.09),y=roofY(w.h,x)-1.58;
 return !blockTown(x,z,y,1.93,.22,false,w.h)
}
function canPull11(w,from=P,n=12){
 const [X,Z]=placeWall(w,w.u,-.13),Y=roofY(w.h,X);
 let floor=townSurface(X,Z,Y+.04);
 if(!floor||floor.house!==w.h||blockTown(X,Z,Y,1.93,.28))return false;
 for(let j=0;j<n;j++){
  let t=j/n,u=smooth(clamp((t-.42)/.58));
  let y=mix(from.y,Y,smooth(clamp(t*1.36)))+.23*sin(PI*t);
  if(blockTown(mix(from.x,X,u),mix(-from.s,Z,u),y,1.93,.22,false,w.h))return false
 }
 return true
}
/** The nearest place along the edge where the way up is free, or null. It never skips a place where the hands find no hold. */
function exit27(w){
 const open=[-1,1];
 for(let k=1;k<=32&&open.length;k++)for(const dir of [...open]){
  const u=w.u+dir*k*.075;
  if(abs(u)>w.l-.55||!canHang11(w,u)){open.splice(open.indexOf(dir),1);continue}
  const [x,z]=placeWall(w,u,1.09);if(canPull11({...w,u},{x,y:roofY(w.h,x)-1.58,s:-z},32))return u
 }
 return null
}
/** An awning between the figure and the edge of the roof. */
function covered17(w,p){
 const [X,Z]=placeWall(w,clamp(w.u,-w.l+.55,w.l-.55),1.09);
 return town.near(X,Z).some(c=>c.cloth&&abs(X-c.x)<c.a+.2&&abs(Z-c.z)<c.b+.2&&p.y<clothY17(c,X))
}
function roofGrip(w){
 let p=P;w.u=clamp(w.u,-w.l+.55,w.l-.55);
 if(!canHang11(w,w.u))return false;
 if(covered17(w,p))return false;
 p.ledge=w;p.shimmy11=false;p.exit27=null;
 // Around a balcony the way is longer, there it stays at the old pace.
 const [x,z]=placeWall(w,w.u,1.09),pace=w.h.edge&&w.nz===1?hands26:way27(p);
 action('climb',max(.45,(roofY(w.h,x)-1.58-p.y)/pace.climb),x,roofY(w.h,x)-1.58,-z);
 p.face=w.ang+PI;p.phase=0;return true
}
function stopGrip(jump){
 let p=P,{nx,nz}=p.ledge;p.mode='';p.block=.45;p.coy=0;p.buffer=0;
 p.vx=nx*(jump?5.8:1.7);p.v=-nz*(jump?5.8:1.7);p.vy=jump?7.8:-1;p.lock=.19;move(jump?'kick':'air')
}
function handleTownAction(i){
 let p=P;p.age+=H;
 if(p.mode==='ink'){
  if(i.low||i.jump){cancelPaint();return}
  brushStep(p);if(p.age>=p.dur){commitPaint();move('idle')}return
 }
 if(p.mode==='vault'){hopStep16(p);return}
 if(p.mode==='salto'){saltoStep27(p);return}
 if(p.mode==='mantle'){mantleStep18(p);return}
 if(p.mode==='sit'){sitStep18(p,i);return}
 if(p.mode==='wire'){wireStep16(p,i);return}
 if(p.mode==='pipe'){pipeStep17(p,i);return}
 if(p.mode==='bar'){barStep17(p,i);return}
 if(p.over17){overStep17(p);return}
 if(p.mode==='swim'){swimStep16(p,i);return}
 if(p.mode==='shore'){shoreStep16(p);return}
 let w=p.ledge,away=(i.x||0)*w.nx-(i.z||0)*w.nz;if(typeof face17==='function'&&p.mode!=='pull')face17(w,i);
 if(p.mode!=='pull'&&(i.low||i.jump&&away>.24)){stopGrip(!i.low);return}
 let t=clamp(p.age/p.dur),u=smooth(t);
 if(p.mode==='climb'){
  let a=smooth(clamp(t*3));p.x=mix(p.fx,p.tx,a);p.s=mix(p.fs,p.ts,a);p.y=mix(p.fy,p.ty,t);
  if(w.h.edge&&w.nz===1){
   let r=p.y-w.h.Y;
   // Around the balcony. Whoever starts higher up swings out there instead of being put there.
   p.s-=.86*smooth(clamp((r+.22)/1.08))*smooth(clamp((4.66-r)/.54))*smooth(clamp(p.age/.16))
  }
  p.phase+=H/.58;
  if(t>=1){p.mode='hang';move('hang');p.age=0}
 }else if(p.mode==='hang'){
  const quick=quick27(p),way=way27(p);let d=(i.x||0)*w.nz+(i.z||0)*w.nx;
  // A jump with the stick along the wall pushes off sideways. Straight up it still pulls onto the roof.
  if(quick&&i.jump&&!i.gripHold&&!i.grip&&abs(d)>.64&&abs(away)<.24){
   const k=Math.sign(d);stopGrip(true);p.vx=3.2*w.nx+6.3*k*w.nz;p.v=6.3*k*w.nx-3.2*w.nz;p.vy=7.9;p.wall=p.wallT=p.grab18=0;p.face=Math.atan2(p.vx,-p.v);events('jump');return
  }
  if(abs(d)>.22||!i.gripHold)p.exit27=null;
  let next=clamp(w.u+clamp(d,-1,1)*way.shimmy*H,-w.l+.55,w.l-.55);
  if(p.exit27!=null)next=w.u+clamp(p.exit27-w.u,-way.shimmy*H,way.shimmy*H);
  p.shimmy11=next!==w.u&&canHang11(w,next);
  if(p.shimmy11)w.u=next;
  let [x,z]=placeWall(w,w.u,1.09);p.x=x;p.s=-z;p.y=roofY(w.h,x)-1.58;if(p.shimmy11)p.phase+=(p.exit27!=null?1:abs(d))*H/.63;
  if(i.jump||i.act||i.grip||(away<-.33||i.gripHold)&&p.age>way.wait){
   if(p.exit27!=null&&p.shimmy11&&abs(w.u-p.exit27)>.001)return;
   if(!canPull11(w,p,quick?32:12)){
    // Held, the key looks for the next free place by itself, twice a second.
    if(quick&&i.gripHold&&abs(d)<=.22&&p.ticks>=(p.look27||0)){
     p.look27=p.ticks+60;p.exit27=exit27(w);if(p.exit27!=null){say('Freie Kante gefunden  ·  Weiter halten',.8);return}
    }
    say('Dach blockiert · Seitlich hangeln',.5);return}
   let [X,Z]=placeWall(w,w.u,-.13);p.exit27=null;action('pull',way.pull,X,roofY(w.h,X),-Z)
  }
 }else if(p.mode==='pull'){
  p.x=mix(p.fx,p.tx,smooth(clamp((t-.42)/.58)));p.s=mix(p.fs,p.ts,smooth(clamp((t-.42)/.58)));p.y=mix(p.fy,p.ty,smooth(clamp(t*1.36)))+.23*sin(t*PI);
  if(t===1){p.mode='';p.ground=true;p.coy=.1;p.land=.14;p.roof=true;if(quick27(p))p.wall=p.wallT=p.grab18=0;if(quick27(p)||p.race?.id===2)p.surface=townSurface(p.x,-p.s,p.y+.2)?.type??p.surface;move('land');visit('Dächer')}
 }
}
/** So far below an edge the feet still get onto it: a hand's breadth, on crates, walls and benches as much as blockTown() leaves open. */
const lip16=s=>['Absatz','Mauer','Bank'].includes(s.type)?.26:.12;
/** In the air an edge higher than that is a wall, or the figure would fall on inside the ground. Slopes are no edges. */
function edge16(p,X,Z){
 const g=townSurface(X,Z,p.y+.31);if(!g||g.y<=p.y+lip16(g))return false;
 const h=townSurface(p.x,-p.s,p.y+.31);return !h||g.y-h.y>.12
}
/** Nothing solid holds the figure. Whoever comes down into a chimney, a post or a person slides out to the nearest free side. */
function loose18(p){
 if(!p.ground||!blockTown(p.x,-p.s,p.y,1.4,0)){p.out18=null;return}
 if(!p.out18&&p.ticks%6===0)for(let r=.12;r<1.5&&!p.out18;r+=.12)for(let k=0;k<12;k++){
  const a=p.face+k*PI/6,x=p.x+sin(a)*r,z=-p.s+cos(a)*r;if(townSurface(x,z,p.y+.31)&&!blockTown(x,z,p.y,1.4,.02)){p.out18={x,z};break}
 }
 if(!p.out18)return;const dx=p.out18.x-p.x,dz=p.out18.z+p.s,d=hypot(dx,dz),f=min(1,.04/max(d,.001));p.x+=dx*f;p.s-=dz*f;if(f===1)p.out18=null
}
function exploreStep(i={}){
 let p=P;p.after=max(0,(p.after||0)-H);p.t+=H;p.time=++p.ticks*H;
 for(let k of ['block','coy','show','dash','slide','hush','land','cool','buffer','lock','wall'])p[k]=max(0,p[k]-H);
 if(typeof cansStep18==='function')cansStep18();
 supplyStep(p);if(typeof flowStep13==='function')flowStep13(p);if(p.mode){if(typeof busy18==='function')busy18(p);handleTownAction(i);return}
 loose18(p);
 let {x=0,z=0,sprint=false,low=false,jump=false,hold=false,act=false,dodge=false}=i;
 let mag=hypot(x,z);if(mag>1){x/=mag;z/=mag}
 let w=wallAt(p.x,-p.s,p.y),into=w?-x*w.nx+z*w.nz:0;
 if(typeof dealStep18==='function'&&dealStep18(p,i))return;
 if(act&&p.ground&&!p.race){openPaint();return}
 if(i.salto&&!i.grip&&!jump&&!low&&typeof salto27==='function'&&salto27(p,x,z))return;
 p.wish16=jump?.5:max(0,(p.wish16||0)-H);if(jump)p.buffer=.13;
 if(!p.ground&&p.vy< -2&&low&&!i.softLow&&!p.wasLow10)p.cushion10=way27(p).soft;
 const fresh=!!low&&!i.softLow&&!p.wasLow10;p.wasLow10=!!low&&!i.softLow;p.cushion10=max(0,(p.cushion10||0)-H);
 if(p.ground&&p.buffer&&sprint&&!low&&!p.race&&typeof vault16==='function'&&vault16(p,x,z))return;
 if(typeof gripStep18==='function'&&gripStep18(p,i,x,z))return;
 if(w&&typeof grabPipe17==='function'&&grabPipe17(p,w,into,low))return;
 if(fresh&&!p.block&&hypot(p.vx,p.v)<6.2&&typeof leaveRoof17==='function'&&leaveRoof17(p))return;
 if(w&&!p.block&&w.dist<1.57&&p.y<roofY(w.h,p.x)-1.37&&!low&&
    (p.buffer&&into>.25||!p.ground&&into>.63&&hold&&w.dist<.66&&!p.wall)){
   if(roofGrip(w))return
 }
 if(low&&!i.softLow&&!p.low&&p.ground&&hypot(p.v,p.vx)>4.7&&!p.cool){p.slide=.48;p.cool=.72;events('slide')}
 let forced=p.low&&blockTown(p.x,-p.s,p.y,1.91,.23);
 p.low=(low||p.slide>0||forced)&&p.ground;
 let beam=p.surface==='Mauer'||p.surface==='Geländer';
 if(dodge&&!p.cool&&p.ground&&!p.low){p.dash=.2;p.cool=.5;let f=x*cos(yaw)-z*sin(yaw)<0?-1:1;p.vx=cos(yaw)*9*f;p.v=-sin(yaw)*9*f;events('dodge')}
 if(p.ground)p.coy=.1;
 if(p.buffer&&!forced){
  if(p.wall&&!p.block&&p.wallN){
   p.vx+=p.wallN.nx*6.7;p.v-=p.wallN.nz*6.7;p.vy=8.3;p.lock=.2;p.block=.44;p.wall=0;p.buffer=0;move('kick');events('kick')
  }else if(p.coy){p.launch=townSurface(p.x,-p.s,p.y+.13)?.house?.id;p.vy=8.4*(!p.race&&bag.boost?1.18:1);p.ground=p.low=false;p.coy=p.buffer=p.slide=0;move('takeoff');events('jump')}
 }
 if(!p.dash&&!p.lock){
  let speed=p.slide?8:p.low?2.48:beam?3.65:(sprint?8.9:5.35)*(!p.race&&bag.boost?1.24:1);
  let ax=speed*x-p.vx,az=speed*z-p.v;
  let f=min(1,(p.slide?5:p.ground?mag>.05?43:55:mag>.05?18:3.1)*H/max(.001,hypot(ax,az)));
  p.vx+=ax*f;p.v+=az*f
 }
 if(!p.dash&&hypot(p.vx,p.v)>.12){
  let d=Math.atan2(p.vx,-p.v)-p.face;p.face+=Math.atan2(sin(d),cos(d))*.23
 }
 const high=p.low?1.4:1.89;
 let ox=p.x,os=p.s,oy=p.y,shut=null;
 // Obstacles keep a margin around them. Whoever came down into that margin may walk or jump out of it, but not further in.
 const hit=(X,Z,y)=>blockTown(X,Z,y,high)&&!((shut??=blockTown(ox,-os,oy,high))&&!blockTown(X,Z,y,high,0));
 let stepX=p.vx*H;
 if(p.eave17!=null){
  if(!p.lift17||p.ground||p.vy<=0||mag>.05||p.dash)p.eave17=null;
  else{
   const delta=p.eave17-p.x;
   if(abs(delta)>.73||abs(delta)<.00001)p.eave17=null;
   else stepX=clamp(delta,-6.6*H,6.6*H)
  }
 }
 for(let [dx,ds] of [[stepX,0],[0,p.v*H]]){
  let X=p.x+dx,Z=-p.s-ds;
  if(!hit(X,Z,p.y)&&!(p.ground?0:edge16(p,X,Z))){p.x=X;p.s=-Z}
  else if(dx)p.vx=0;else if(ds)p.v=0
 }
 if(!p.ground&&sprint&&w&&w.dist<.76&&abs(into)<.48&&mag>.68&&!p.block&&p.wallT<.9&&p.y>w.h.Y+.3){
  p.wallN=w;p.wall=.088;p.wallT+=H;p.vy=max(-.6,p.vy)
 }
 let s=townSurface(p.x,-p.s,p.y+.31);
 if(!s||s.y<p.y-.34)p.ground=false;
 if(!p.ground){
  p.hush=0;
  if(p.vy<=0)p.lift17=false;
  if(!hold&&p.vy>4.35&&p.k!=='kick'&&!p.lift17)p.vy=max(4.35,p.vy-58*H);
  p.vy-=(p.vy>0?20.2:23.5)*H;
  if(p.vy>0&&hit(p.x,-p.s,p.y+p.vy*H))p.vy=0;
  if(p.vy<=0){p.lift17=false;p.eave17=null}
  p.y+=p.vy*H;
  // Running up a roof or a steep bank, the slope can rise faster than a short jump. Then the feet are down again although the jump still climbs.
  // Without that they sink into the roof, and a hand's breadth deeper the wall no longer lets anybody out.
  const steep=s&&(s.type==='Dach'||lip16(s)<.2)&&p.y<s.y-.02;
  if(s&&p.y<=s.y+.005&&(p.vy<=0||steep)&&oy>=s.y-lip16(s)){let impact=max(0,-p.vy);if(s.type==='Markise'&&(!p.race||p.race.id===2)){p.y=s.y;if(bounce17(p,impact,low&&!i.softLow,hold))return;impact=min(impact,3)}if(p.soft17){impact=max(0,impact-p.soft17);p.soft17=0}if(s.house&&p.launch!=null&&p.launch!==s.house.id)visit('Dachsprung');p.launch=null;const cloth=s.type==='Markise'&&(!p.race||p.race.id===2);p.lift17=false;p.eave17=null;p.ground=true;p.land=cloth?.05:.145;p.wallT=p.wall=0;p.vy=0;if(!cloth)events('land');if(p.cushion10&&impact>12&&impact<way27(p).hard){
  // Soft landing: hush covers the roll and the moment in which its speed fades.
  p.slide=.31;p.hush=.4;p.low=true;p.cushion10=0;p.cool=.55;
  if(typeof night!=='undefined'&&night)night.soft++;
  say('Abgefedert!',1)
 }else hardFall(impact);if(P!==p)return}
 }
 if(p.ground&&s){p.y=s.y;p.surface=s.type;
  if(p.ticks%15===0){
   if(s.type==='Steg')visit('Steg');if(s.type==='Insel')visit('Insel');if(s.type==='Zimmer')visit('Einblick');
   if(!s.house&&!w&&s.type!=='Geländer'&&s.type!=='Absatz'&&s.type!=='Mauer'&&s.type!=='Bank'&&s.type!=='Markise'&&!blockTown(p.x,-p.s,p.y,high)&&townSurface(p.x+p.vx*.22,-p.s-p.v*.22,p.y+.4))p.safe=[p.x,p.y,p.s]
  }
 }
 if(typeof grabWire16==='function'&&grabWire16(p))return;
 if(typeof grabBar17==='function'&&grabBar17(p,low&&!i.softLow))return;
 // Into the water. A time trial has no time for a swim.
 if(!s&&p.y<.4&&!p.race&&typeof dive16==='function'&&wet16(p.x,-p.s)){dive16(p);return}
 if(!s&&p.y<.4||p.y< -6){if(p.race?.id===2){p.race.missed=true;return}const quick=quick27(p);returnSafe();hardFall(14,quick);return}
 let v=hypot(p.x-ox,p.s-os)/H;
 move(!p.ground?p.wall?'wall':p.k==='kick'&&p.t<.32?'kick':p.vy>5.9?'takeoff':'air':p.slide?'slide':p.dash?'dodge':p.low?v>.23?'sneak':'hide':p.land?'land':beam?'balance':v>6?'run':v>.22?'walk':'idle');
 p.phase+=v*H/(p.k==='run'||p.k==='wall'?4.04:p.low?1.98:3.49)
}
function returnSafe(){
 if(P.race?.id===2){restart22(P.race);return}
 if(P.race)endRace();
 let p=P;if(p.mode==='ink')cancelPaint();if(typeof endFlow13==='function')endFlow13();
 let [x,y,s]=p.safe;P={...blank(),x,s,y,wallT:0,safe:p.safe,ticks:p.ticks,time:p.time,face:p.face,route27:p.route27};pitch=.27;clear()
}
function visit(name){if(P?.race?.id===2)return;if(!visits.has(name)){visits.add(name);say('Entdeckt   ·   '+name);saveInk()}}
/** Free way for the camera from the pivot, straight back. One house can be left out, together with everything in it. */
function reach13(f,angle,tilt,dist,without=null){
 const c=cos(tilt),dx=-sin(angle)*c,dy=sin(tilt),dz=cos(angle)*c;
 // Fine enough for the thin eaves above a slope.
 for(let j=.12;j<dist+.1;j+=.065){
  const x=f.x+dx*j,y=f.y+dy*j,z=f.z+dz*j,h=without;
  if(h&&y>h.Y+.3&&abs(x-h.x)<h.w/2+.35&&abs(z-h.z)<h.d/2+.35)continue;
  if(blockTown(x,z,y-.09,.18,.14,true,h||false))return clamp(j-.15,.19,dist)
 }
 return dist
}
const near13=(h,f)=>hypot(max(0,abs(f.x-h.x)-h.w/2),max(0,abs(f.z-h.z)-h.d/2));
/**
 * The house that cuts the view of a figure close by. Inside a room the walls stay, and further off the camera just comes a little closer.
 * The power plant stays too, it stands on a concrete block that is far larger than itself.
 */
function wallHouse13(f,angle,tilt,raw,dist){
 const from=(h,reach)=>{const d=near13(h,f);return h.solid&&!h.base&&d>0&&d<reach&&f.y<roofY(h,f.x)-.3};
 if(raw<dist){
  const c=cos(tilt),x=f.x-sin(angle)*c*(raw+.2),z=f.z+cos(angle)*c*(raw+.2);
  for(const h of town.near(x,z))if(abs(x-h.x)<h.w/2+1&&abs(z-h.z)<h.d/2+1&&from(h,h===town.cut?3:2.6))return h
 }
 return town.cut&&from(town.cut,3)?town.cut:null
}
/**
 * With the back to a wall there is no room for a camera behind the figure. Instead of pushing it into the head,
 * the camera stays where it is and the house in its way is left out of the picture until the view is free again.
 */
function room13(f,angle,tilt,dist,dt,own){
 const t=town,raw=reach13(f,angle,tilt,dist),h=own?wallHouse13(f,angle,tilt,raw,dist):null;
 if(h)t.cut=h;
 const far=t.cut&&raw<dist?reach13(f,angle,tilt,dist,t.cut):raw,had=t.len||far;
 // Away from the wall, or when a painting takes over the view, the camera comes back out of the house first, then the house returns.
 if(t.cut&&!h){t.len=min(far,mix(had,raw,1-Math.exp(-dt*5)));if(t.len<=raw+.02)t.cut=null}
 else t.len=far<had?far:mix(had,far,1-Math.exp(-dt*(h?5:9)));
 t.hide=t.cut&&raw<t.len-.01?t.cut:null;
 return t.len
}
/** At a wall, on a cable or on a roof the camera has a place of its own. It swings over there and back instead of jumping. */
const eye17={p:null,key:'',a:0,t:0,d:0,last:[0,0,0]};
function ease17(p,angle,tilt,dist,dt){
 const e=eye17,key=['climb','hang','pull','pipe'].includes(p.mode)?'wall':p.mode==='wire'?'wire':p.surface==='Dach'&&p.ground?'roof':'';
 if(e.p!==p||p.mode==='ink'||p.after>0){e.p=p;e.key=key;e.a=e.t=e.d=0}
 else if(e.key!==key){const [a,t,d]=e.last;e.key=key;e.a=Math.atan2(sin(a-angle),cos(a-angle));e.t=t-tilt;e.d=d-dist}
 const k=Math.exp(-dt*8);e.a*=k;e.t*=k;e.d*=k;return e.last=[angle+e.a,tilt+e.t,dist+e.d]
}
function townCam(dt){
 let p=P,tilt=pitch,angle=yaw,dist=camera.aspect<.86?5:4.28;
 let f=V(p.x,p.y+(typeof eyes23==='function'?eyes23(p,dt):p.low?.82:1.12)+(typeof sway16==='function'?sway16(p):0),-p.s);
 if(typeof barView17==='function')barView17(f,dt);
 if(p.mark?.site!=null&&(p.mode==='ink'||!p.mode&&p.after>0)){
  let a=p.mark,t=p.mode==='ink'?smooth(clamp(p.age/.39)):smooth(clamp(p.after/.6));
  let d=-a.angle-angle;angle+=Math.atan2(sin(d),cos(d))*t;
  tilt=mix(tilt,.089,t);dist=mix(dist,clamp(10.2/camera.aspect,5.05,14.9),t);
  f.lerp(V(a.x+a.n*.45,a.y-.06,a.z),t)
 }else if(p.mode==='ink'){let d=(-p.mark.angle)-yaw;angle+=Math.atan2(sin(d),cos(d))*smooth(clamp(p.age/.25));if(p.mark.floor){tilt=.94;angle+=1.23;f.lerp(V(p.mark.x,p.mark.y+.28,p.mark.z),.52)}else{angle+=.51;tilt=.14}dist=3.15}
 if(p.mode==='climb'||p.mode==='hang'||p.mode==='pull'||p.mode==='pipe'){let a=-p.ledge.ang-angle;angle+=Math.atan2(sin(a),cos(a));tilt=.07;dist=4.68}
 if(p.mode==='swim'||p.mode==='shore'){f.y=max(f.y+.62,river16.top+.45);dist+=.35;tilt=max(tilt,.12)}else if(p.mode==='wire'){
  // Beside the cable, not behind it: otherwise the cable covers the way.
  const u=smooth(clamp(p.age/.5));f.y+=.25*u;dist+=1.1*u;tilt=mix(tilt,max(tilt,.16),u);angle+=.27*u
 }
 if(p.surface==='Dach'&&p.ground)tilt+=.14;
 [angle,tilt,dist]=ease17(p,angle,tilt,dist,dt);
 if(!p.mode&&p.mark?.floor&&p.after>0){
  let u=smooth(clamp(p.after/.54));angle+=1.23*u;tilt=mix(tilt,.94,u);f.lerp(V(p.mark.x,p.mark.y+.28,p.mark.z),.52*u);dist=mix(dist,3.15,u)
 }
 let dir=V(-sin(angle)*cos(tilt),sin(tilt),cos(angle)*cos(tilt)),l=room13(f,angle,tilt,dist,dt,!p.mode);
 camera.position.copy(f).addScaledVector(dir,l);
 if(l<.74)actor.root.visible=false;
 f.y+=.11;camera.lookAt(f);
 camera.fov=(camera.aspect<.88?71:58)+(calm?0:clamp((hypot(p.vx,p.v)-5)/4)*5)
}
