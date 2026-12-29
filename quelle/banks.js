// Aareplay districts. Preserve all generated triangles and their local coordinates.
let town=null,free=false;
const banks=scene=>rush14(banksSteps14(scene));
function* banksSteps14(scene){
 const root=group(scene,'Aare'),tiles=[],basic=relight13(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'wall');
 // Out of the picture until somebody enters. draw() shows it.
 root.visible=false;
 const rgb=Array.from({length:256},(_,i)=>i<11?i/3294.6:((i/255+.055)/1.055)**2.4);
 const channel=x=>rgb[clamp(Math.round(x),0,255)];
 const patternMat=[];
 for(let j of [0,1,2]){
  let tex=texture(512,512,(g,w,h)=>{
   let seed=222+j,R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   g.fillStyle=['#336058','#29688e','#413952'][j];g.fillRect(0,0,w,h);
   for(let n=0;n<(j===0?2800:2200);n++){
    let x=R()*w,y=R()*h;
    if(j===0){
     g.fillStyle=['#26365944','#5d997344','#11294244','#64b97546','#daeea324'][n%5];
     g.beginPath();g.ellipse(x,y,n<650?R()*53:1+R()*4,n<650?R()*28:1+R()*2,R()*.7,0,TAU);g.fill();
     if(n>2550){g.fillStyle=n%56?'#98eb9b6a':'#ffe558';g.fillRect(x,y,2,4)}
    }else if(j===1){
     g.fillStyle=['#7848a777','#31528f66','#00d4e666','#ffa97c55','#beebfc77'][n%5];g.fillRect(x,y,R()*45,R()**3*3+.5)
    }else{
     g.fillStyle=n%3?'#150f2b4f':'#8e85ad46';g.fillRect(x,y,1+R()*2,R()*2)
    }
   }
   if(j===2){
    for(let y=0;y<512;y+=64)for(let x=-64;x<512;x+=128){
     let u=x+(y%128?64:0);
     g.fillStyle='#17142c78';g.fillRect(u,y,128,2);g.fillRect(u,y,2,64);
     g.fillStyle='#9787b338';g.fillRect(u,y+2,128,1)
    }
   }
  });tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  patternMat.push(relight13(new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),['land','water','road'][j]));yield
 }

 // Surface detail only. UVs on pitched roofs follow the ridge. Two masonry projections use facade normals.
 for(let id=4;id<=8;id++){
  const tex=texture(512,512,(g,w,h)=>{
   let seed=852,R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const bar=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
   if(id<=6){
    let [top,base,deep,edge]=[['#ff987e','#c84764','#772e57','#ffab86'],['#ba73a0','#693c74','#351e4d','#df97b1'],['#9186b6','#45437a','#211e47','#85c2da']][id-4];
    bar(deep,0,0,w,h);
    for(let y=0;y<h;y+=32)for(let x=-32;x<w;x+=32){
     let u=x+(y%64?16:0);
     let c=g.createLinearGradient(0,y,0,y+32);c.addColorStop(0,top);c.addColorStop(.24,base);c.addColorStop(.9,base);c.addColorStop(1,deep);
     bar(c,u+1,y+1,30,30);bar('#1f1030'+(10+~~(R()*33)),u+1,y+1,30,30);
     bar(edge,u+3,y+2,2,23);bar('#230e2938',u+24,y+2,6,27)
    }
   }else{
    bar(id===7?'#b78291':'#896387',0,0,w,h);
    for(let y=0;y<h;y+=32)for(let x=-64;x<w;x+=64){
     let u=x+(y%64?32:0);
     bar(R()>.47?'#ffd8a71a':'#3a1b480d',u,y,64,32);
     bar('#451e442b',u,y,64,2);bar('#41194425',u,y,2,32);bar('#ffffff16',u,y+3,64,1)
    }
   }
   for(let j=0;j<5400;j++)bar(j%2?'#22102416':'#fff0bd21',R()*w,R()*h,1+4*R(),2)
  });tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;
  patternMat.push(relight13(new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),'wall'));yield
 }
 const chunks=new Map();let count=0;
 function flush(t){
  if(!t.v.length)return;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(t.v,3));geo.setAttribute('color',new T.Float32BufferAttribute(t.c,3));geo.setAttribute('foot',new T.Float32BufferAttribute(t.f,1));
  const n=t.v.length/3;geo.setIndex(new T.BufferAttribute((n>65535?Uint32Array:Uint16Array).from({length:n},(_,i)=>i),1));geo.computeBoundingSphere();
  if(t.mat){
   let uv=[],size=t.mat===2?14:8;
   for(let j=0;j<t.v.length;j+=3){
    const x=t.v[j],y=t.v[j+1],z=t.v[j+2];
    if(t.mat>=7)uv.push((t.mat===7?x:z)/4.8,y/4.8);
    else if(t.mat>=4)uv.push(z/5.4,y/3.2);
    else uv.push(x/size,z/size)
   }
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  let o=mesh(root,geo,t.mat?patternMat[t.mat-1]:basic),b=geo.boundingSphere;o.userData.receiver=true;if(t.mat!==1&&t.mat!==2)o.layers.enable(3);
  // These stationary city batches live in world coordinates and have one vertex per corner.
  o.updateMatrix();o.matrixAutoUpdate=false;
  const groups=[],points=geo.attributes.position.array;
  for(let k=0;k<points.length;k+=288){
   let last=min(points.length,k+288),x=Infinity,y=x,z=x,X=-x,Y=-x,Z=-x;
   for(let i=k;i<last;i+=3){
    x=min(x,points[i]);y=min(y,points[i+1]);z=min(z,points[i+2]);
    X=max(X,points[i]);Y=max(Y,points[i+1]);Z=max(Z,points[i+2])
   }
   groups.push({start:k/3,end:last/3,box:new T.Box3(V(x,y,z),V(X,Y,Z)).expandByScalar(.0001)})
  }
  o.userData.cityGroups=groups;
  if(!t.mat)o.userData.rgb8=Uint8Array.from(t.bytes);
  tiles.push([o,b.center.x,b.center.z,b.radius+t.far]);
  t.v=[];t.c=[];t.bytes=[];t.f=[]
 }
 function emit(k,a,h){
  let prev=null,t;
  for(let j=0;j<a.length;j+=27){
   let x=a[j],y=a[j+1],z=a[j+2],nx=a[j+3],ny=a[j+4],nz=a[j+5],m=Math.round(ny*.25);ny-=4*m;
   if(m===23){nx=-nx;ny=-ny;nz=-nz;m=0}
   let far=k==='wood'||k==='places'?44:k==='trees'||k==='decor'?80:k==='home'&&(h.hero||h.yard)&&[17,18,19,21].includes(m)?35:137;
   if(m===22)continue;
   let mat=k==='land'&&m===5?1:m===1?2:k==='land'&&(m===7||!m)&&a[j+6]<.76?3:0;
   if(k==='home'&&m===15)mat=4+(a[j+6]<.36?2:h.id%5===0?1:0);
   if(k==='home'&&m===13&&abs(ny)<.1&&!h.hero&&!h.yard&&h.id%3===0)mat=abs(nz)>.65?7:8;
   // Ground and roof patterns are a handful of triangles per 28 metres. Larger pieces look the same and save draw calls.
   let cell=mat&&mat<4?112:mat?56:28,key=mat*10000000+(Math.floor(x/cell)+30)*100+Math.floor(z/cell)+far*10000;
   if(key!==prev){t=chunks.get(key);if(!t)chunks.set(key,t={v:[],c:[],bytes:[],f:[],far,mat});prev=key}
   if(t.v.length>=110000)flush(t);
   let r=a[j+6]*255,g=a[j+7]*255,b=a[j+8]*255;
   let l=clamp(.64+.33*ny-.25*nx+.21*nz,.38,1.12);
   if(m===11){
    const lit=a[j+8];
    [r,g,b]=lit>.72?[255,202,108]:lit>.46?[255,133,99]:lit>.29?[61,192,220]:[74,71,138];
   }else if(m===16){r=255;g=211;b=106}
   else if(m===5){r=r*.37;g=g*.59;b=b*.87+24}
   else if(m===1){r=29;g=j%108<54?134:144;b=169}
   else if(m===2||m===3||m===4){r=r*l*.52+13;g=g*l*1.04+15;b=b*l*.94+35}
   else if(m===7&&k==='land'||k==='land'&&m===0){let street=r<193;r=street?69:143;g=street?59:106;b=street?95:136}
   else if(m===15||m===6){r=r*l*1.18+17;g=g*l*.59+8;b=b*l*.82+38}
   else{
    let f=m===12?.69:1;
    r=r*l*f+16;g=g*l*f*.83+7;b=b*l*f*.82+38+(1-l)*28
   }
   let R=channel(r),G=channel(g),B=channel(b);
   if(!mat){r=clamp(Math.round(r),0,255);g=clamp(Math.round(g),0,255);b=clamp(Math.round(b),0,255);t.bytes.push(r,g,b,r,g,b,r,g,b)}
   // Height of the ground at the wall, 100 added so that 0 stays free. Lit panes and lamps glow by themselves.
   let foot=m===16||m===11&&a[j+8]>.29?-1:k==='home'&&m!==11?h.Y+100:0;
   for(let p=j;p<j+27;p+=9){t.v.push(a[p],a[p+1],a[p+2]);t.c.push(R,G,B);t.f.push(foot)}
   count++
  }
 }
 /** Everything collected so far becomes meshes, a few at a time. */
 function* pour(){let n=0;for(let t of chunks.values()){n+=t.v.length;flush(t);if(n>40000){n=0;yield}}chunks.clear();yield}
 let map=yield* aareSteps14(emit);yield* pour();
 function texture(w,h,f){
  let c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),w,h);let t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t
 }
 function plane(p,tex,w,h,x,y,z,ang=0,rx=0){
  let m=mesh(p,new T.PlaneGeometry(w,h),(tex===halo?house13:relight13)(new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.04,side:T.DoubleSide}),'mark'),x,y,z);
  m.rotation.set(rx,ang,0,'YXZ');return m
 }
 function glow(color){return texture(128,128,g=>{let l=g.createRadialGradient(64,64,0,64,64,64);l.addColorStop(0,color);l.addColorStop(1,'#00000000');g.fillStyle=l;g.fillRect(0,0,128,128)})}
 let halo=glow('#ffaf5099'),shade=glow('#0b0327ef'),shadow=plane(root,shade,1.43,1.05,0,0,0,0,-PI/2);
 shadow.material.depthWrite=false;
 function label(str,color){
  return texture(512,112,(g,w,h)=>{
   g.fillStyle='#211328';g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=6;g.strokeRect(6,6,w-12,h-12);
   g.shadowColor=color;g.shadowBlur=16;g.font='italic 76px Display';g.fillStyle=color;g.textAlign='center';g.fillText(str,w/2,82,w-40)
  })
 }
 let shop=['RAD & TAT','CAFÉ  AARE','WERFT  09','BÄCKEREI','VINYL  33','KIOSK','ATELIER','BÜCHER','GELATO','KIOSK  83','AM STEG'];
 // Add window mullions and shopfront details in separate near-distance batches.
 for(let h of map.homes){
  let {x,z,Y,w,d,edge,id}=h,G=group(root,'Quartier_'+id,x,Y,z),B=batch(G,basic),b=B.box,W=w/2,D=d/2;
  tiles.push([G,x,z,edge?68:39]);let trim=0x301932,neon=id%2?0x55f6fc:0xff6091;
  for(let side=0;side<4;side++){
   let odd=side%2,n=odd?max(2,Math.floor(d/3.9)):3,st=odd?(d-1.5)/n:min(3.85,w/3.12);
   for(let i=0;i<n;i++)for(let j=0;j<h.levels;j++){
    if(!side&&!j&&i===1)continue;
    let a=(i-(n-1)/2)*st,X=[a,W+.14,-a,-W-.14][side],Z=[D+.14,-a,-D-.14,a][side],l=min(st*.42,1.44),v=j*3.15+1.62;
    b(X,v,Z,.056,1.52,.056,trim);b(X,v+.21,Z,odd?.065:l,.055,odd?l:.065,trim)
   }
  }
  if(edge){
   let name=shop[id-134],sign=label(name,id%2?'#64faff':'#ffcb58');plane(G,sign,3.02,.66,0,3.68,D+1.43);
   for(let a of [-1,1]){
    b(a*1.37,2.39,D+.27,.18,.39,.19,0xffde84);b(a*1.37,2.63,D+.27,.29,.092,.26,trim);
    let glow=plane(G,halo,1.9,1.9,a*1.37,2.39,D+.43);glow.material.depthWrite=false;
    b(a*(W+.71),h.levels*3.15-.38,0,.05,.05,d+1.55,neon)
   }
   b(0,3.04,D+1.44,w*.82,.052,.048,neon);
   if(!h.hero&&!h.yard){
    for(let j=0;j<11;j++)b((j-5)*.273,2.79,D+.64,.271,.075,1.16,j%2?0xffd893:id%2?0x137d98:0xc62a58,0,0);
    b(0,2.72,D+1.21,3.0,.11,.05,trim)
   }
  }
  B.finish();if(id%6===0)yield
 }
 // Forecourt paving follows the same two triangles as the original terrain grid.
 let paving=[],street=[];
 const put=(x,z,offset=.058)=>[x,map.ground(x,z)+offset,z];
 function pad(p,a,b,c,d,col){
  for(let v of [a,b,c,a,c,d])p.push(...v,0,1,0,...col)
 }
 for(let h of map.homes){
  if(!h.edge||h.hero||h.yard)continue;
  for(let i=-9;i<9;i++)for(let j=0;j<9;j++){
   let X=h.x+i*.79,Z=h.z+7.5+j*.68,F=map.rand(i*311+j)*.093;
   pad(paving,put(X,Z),put(X+.778,Z),put(X+.778,Z+.67),put(X,Z+.67),[.43+F,.405+F,.59+F])
  }
 }
 emit('plaza',paving);yield;
 // Continue the existing cross street to the river road with a paved connection.
 const strips=[];
 for(let j=0;j<80;j++){
  let x=-135+j*.5;
  for(let [z,w,c] of [[95.1,1.85,[.21,.19,.33]],[97,1.15,[.45,.4,.5]],[98.2,.14,[.81,.73,.71]]]){
   pad(strips,put(x,z,.045),put(x+.499,z,.045),put(x+.499,z+w,.045),put(x,z+w,.045),c)
  }
 }
 emit('lane',strips);
 places13(emit,map,pad);yield;
 // Terraces, canopies and modest retaining walls. The jumpable caps follow the local grade.
 const detail=(x,z,w,d,h)=>{
  let y=map.ground(x,z);
  let a=group(root,'Garten',x,y,z),q=batch(a,basic);
  q.box(0,h/2-.14,0,w,h+.24,d,0x50425b);
  q.box(0,h,0,w+.09,.11,d+.08,0xcc937e);
  for(let n=0;n<4;n++)q.box(0,h-.16-n*.22,0,w+.01,.019,d+.01,0x2c2546);
  q.finish();tiles.push([a,x,z,56]);
  // Collision caps are created by townIndex, including in headless tests.
 };
 for(let h of map.homes){
  if(h.edge&&!h.hero&&!h.yard){detail(h.x-6.52,h.z+h.d/2+2.17,.42,4.16,.82);detail(h.x+6.52,h.z+h.d/2+2.17,.42,4.16,.82)}
  const x=h.x,z=h.z;
  // Soft shade around the house. It follows the slope, a level sheet would float in front of the walls further down.
  const w=h.w*2.1,d=h.d*1.93,X=x+1.15,Z=z-.8,shadow=plane(root,shade,w,d,X,0,Z,0,-PI/2),fold=new T.PlaneGeometry(w,d,10,10),p=fold.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,map.ground(X+p.getX(i),Z-p.getY(i))+.082);
  // It lies on the ground and stays when the house is left out of the picture.
  fold.setAttribute('foot',new T.Float32BufferAttribute(new Float32Array(p.count),1));fold.userData.own13=true;
  shadow.geometry.dispose();shadow.geometry=fold;shadow.name='Fleck';
  shadow.material.depthWrite=false;tiles.push([shadow,x,z,55]);if(h.id%12===0)yield
 }
 for(let {x,z} of map.trees){
  let s=plane(root,shade,6.4,4.8,x+.6,map.ground(x,z)+.04,z+.3,0,-PI/2);s.material.depthWrite=false;tiles.push([s,x,z,43])
 }
 yield;
 let plants=[];
 for(let h of map.homes.filter(h=>h.edge)){
  for(let i=0;i<288;i++){
   let X=h.x+(i%2?1:-1)*(7.1+map.rand(i+11)*4.5),Z=h.z+map.rand(i+13)*18-5,Y=map.ground(X,Z);
   if(Z>94&&Z<99)continue;
   let height=.075+map.rand(i*71)*.19;
   for(let p of [[X-.046,Y-.025,Z],[X+.046,Y-.025,Z],[X+.07,Y+height,Z+.026]])plants.push(...p,0,1,0,...(i%21?[.19,.58,.36]:[.96,.71,.38]))
  }
 }
 emit('grass',plants);

 yield* pour();
 const lampPosts=[];
 for(let side of [-1,1])for(let z=-319;z<354;z+=23){
  let x=map.flow(z)+side*(map.half(z)+(side<0?39:40)),y=map.ground(x,z);
  if(map.homes.some(h=>abs(h.x-x)<h.w/2+2&&abs(h.z-z)<h.d/2+3)||map.spanAt13(x,z,2)||abs(z-32)<13||abs(z-95)<4)continue;
  let g=group(root,'Laterne',x,y,z),q=batch(g,basic);
  q.box(0,1.93,0,.106,3.9,.106,0x21132f);q.box(0,.36,0,.23,.74,.23,0x321c44);
  q.box(0,3.87,0,.36,.52,.36,0xffd477);q.box(0,4.18,0,.53,.12,.53,0x24142b);q.finish();
  let l=plane(g,halo,3,3,0,3.83,0);l.material.depthWrite=false;
  tiles.push([g,x,z,94]);lampPosts.push([x,z,l])
 }
 yield;buildShutters(root,map,plane,texture);yield;
 let apply=new Map();
 function addMark(a,u=1,later=false){
  removeTag(a.key);
  let tex=a.pic!=null?original(a.pic):texture(512,320,g=>{if(!later)paintTag(g,a)});
  let m=plane(root,tex,a.w,a.h,a.x,a.y,a.z,a.angle,a.floor?-PI/2:0);
  m.userData.shared=a.pic!=null;
  if(!a.floor)m.material.side=T.FrontSide;
  if(u<1){m.geometry.dispose();m.geometry=new T.PlaneGeometry(a.w,a.h,1,42)}
  if(a.floor&&Number.isFinite(a.gx)&&Number.isFinite(a.gz)){
   let normal=V(-a.gx,1,-a.gz).normalize();
   m.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(V(0,1,0),normal))
  }
  if(later&&a.pic==null){m.visible=false;inkQueue.push({o:m,steps:tagSteps(tex.image.getContext('2d'),a)})}
  reveal(m,u,a.dir);apply.set(a.key,m);if(town?.near)own13(m);return m
 }
 let mist=group(root,'Mist'),dots=[];for(let i=0;i<34;i++)dots.push(mesh(mist,new T.SphereGeometry(.014+.005*(i%4),5,4),new T.MeshBasicMaterial({color:0xff319d})));
 let sk=scene.getObjectByName('City').children.find(o=>o.isMesh&&o.geometry.type==='SphereGeometry'&&o.material.isShaderMaterial);
 const sky=sk?.clone();if(sky)root.add(sky);
 function update(dt){
  for(let [o,x,z,r] of tiles)o.visible=(camera.position.x-x)**2+(camera.position.z-z)**2<r*r;
  for(let [x,z,l] of lampPosts)if(l.parent.visible)l.quaternion.copy(camera.quaternion);
  if(sky)sky.position.copy(camera.position);
  let s=townSurface(P.x,-P.s,P.y+.1);shadow.visible=!!s&&P.y-s.y<4;
  if(s){shadow.position.set(P.x,s.y+.084,-P.s);shadow.rotation.set(-PI/2,0,s.slope||0,'ZXY')}
  for(let {g,x,y,z,cool} of supply){
   g.visible=!cool&&hypot(x-P.x,z+P.s)<39;
   if(g.visible){g.position.y=y+.5+(calm?0:.054*sin(3*clock+x));g.rotation.y=calm?PI/2:clock*1.7}
  }
  mist.visible=!calm&&P.mode==='ink'&&P.age>=P.lead;
  if(P.mode==='ink'&&P.age>=P.lead){
   const a=P.mark,u=coverage(),q=actor.nozzle.getWorldPosition(V());
   if(!P.stamp){P.stamp=addMark(a,.001);for(let [i,m] of dots.entries())m.material.color.set(i%4?a.color:0xffffff)}
   reveal(P.stamp,u,a.dir);
   let target=V(a.x,a.y,a.z),dx=a.w*(u-.5)*(a.dir||1);
   target.x+=cos(a.angle)*dx;target.z-=sin(a.angle)*dx;
   if(!a.floor)target.y+=a.h*.41*sin(sprayPhase()*TAU);
   for(let [j,m] of dots.entries()){let t=(clock*3+j/34)%1;m.position.copy(q).lerp(target,t).add(V(.12*t*cos(j*9),.12*t*sin(j*11),.084*t*cos(j*7)))}
  }
 }
 /** Everything near enough to throw a shadow, also what the camera does not see. Returns what has to be hidden again. */
 function reveal13(X,Z,r){
  let shown=[];for(let [o,x,z,far] of tiles)if(!o.visible&&hypot(X-x,Z-z)<r+min(far,12)){o.visible=true;shown.push(o)}
  return shown
 }
 return {root,map,update,count,addMark,apply,lampPosts,reveal13}
}
