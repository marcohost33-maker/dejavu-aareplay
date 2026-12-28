function city(scene){
 const env=group(scene,'City'),paint=[],coins=[],motors=[],barriers=[],neon=0xff2698,aqua=0x17faff,gold=0xffd643,ink=0x100e2a;
 let seed=191;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)];
 function canvas(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d',{willReadFrequently:true}),w,h);let t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=2;return t}
 const plain=new T.MeshBasicMaterial({vertexColors:true}),B=batch(env,plain),box=B.box;
 function sign(t,x,y,s,w,h,ry=0,rx=0,p=env){let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.02}),x,y,-s);m.rotation.set(rx,ry,0,'YXZ');return m}

 function label(str,color='#19fafa',bg='#160d32',ratio=3){
  return canvas(512,Math.round(512/ratio),(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);g.save();g.translate(w/2,h/2);g.transform(1,0,-.17,1,0,0);g.textAlign='center';g.textBaseline='middle';g.font='900 '+h*.75+'px Display, sans-serif';g.fillStyle=color;g.shadowBlur=13;g.shadowColor=color;g.fillText(str,0,-.05*h,w*.86);g.restore()})
 }
 let sky=mesh(env,new T.SphereGeometry(270,36,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;
 void main(){vec3 n=normalize(d);float y=n.y;float m=distance(n,normalize(vec3(.236,.253,-1.)));vec3 col=mix(vec3(1.,.29,.53),vec3(.59,.075,.69),smoothstep(-.05,.22,y));col=mix(col,vec3(.075,.042,.235),smoothstep(.13,.58,y));col+=vec3(.38,.17,.19)*exp(-m*5.);
 if(m<.107 && (y>.241||fract(y*95.)>.19))col=mix(vec3(1.,.41,.37),vec3(1.,.996,.74),smoothstep(.12,.33,y));
 vec2 uv=vec2(atan(n.x,n.z)*90.,y*100.);float r=fract(sin(dot(floor(uv),vec2(12.84,79.1)))*3394.75);if(r>.965&&distance(fract(uv),vec2(.5))<.065&&m>.108)col+=.55;gl_FragColor=vec4(col,1.);}`}));
 sky.renderOrder=5;scene.fog=new T.FogExp2(0xa544be,.0094);
 // Aareplay R24 longitudinal profile: compress the banks and retain the island and bridge stations.
 function bank(s,a){let z=176-s*2.35;return .386*(15*sin((z+90)/130)+9*sin(z/68)-9+a*(71+4*sin(z/95)))}
 let water=mesh(env,new T.PlaneGeometry(190,338),new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`varying vec3 v;uniform float time;void main(){float z=v.z+time*.65;float a=sin(z*5.4+sin(v.x*1.4+time))*sin(z*2.-v.x*.46);float x=v.x+a*1.15;vec3 c=mix(vec3(.048,.074,.235),vec3(.08,.19,.42),.5+a*.5);c+=vec3(.04,.63,.79)*pow(abs(sin(x*.23+1.)),13.)*(.5+.5*a);c+=vec3(.94,.05,.53)*pow(abs(cos(x*.34)),15.)*(.5+.5*a);if(a>.9)c+=.32;gl_FragColor=vec4(c,1.);}`}),0,-2.15,-67);water.rotation.x=-PI/2;
 const tw=canvas(1024,1024,(g,w,h)=>{
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   let x=i*256,y=j*256,grad=g.createLinearGradient(x,y,x+.3*256,y+256);grad.addColorStop(0,pick(['#48216b','#2c2762','#602277','#202059']));grad.addColorStop(1,'#100f2c');g.fillStyle=grad;g.fillRect(x,y,256,256);
   for(let l=0;l<8;l++){g.fillStyle='#140e38';g.fillRect(x,y+32*l+28,256,4);
   for(let q=0;q<8;q++){let xx=x+q*31+8,yy=y+l*32+4;g.fillStyle='#100f32';g.fillRect(xx,yy,24,23);let c=rnd()<.37?pick(['#ffb635','#ff698d','#fff9a0','#39deff','#e781f8']):pick(['#463778','#251d54','#161534']);g.fillStyle=c;g.fillRect(xx+3,yy+3,18,17);g.fillStyle='#1e153b88';g.fillRect(xx+3,yy+5,18,4);g.fillRect(xx+11,yy,2,21)}}
   g.fillStyle='#ce4fdc';g.fillRect(x,y,256,2);g.fillRect(x,y,2,256)
  }
 });
 let tv=[],tu=[],ti=[];
 const towers=new T.MeshBasicMaterial({map:tw});
 function chunk(){
  if(!ti.length)return;
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tv,3));g.setAttribute('uv',new T.Float32BufferAttribute(tu,2));g.setIndex(ti);mesh(env,g,towers);tv=[];tu=[];ti=[]
 }
 function tower(x,y,s,w,h,d){
  let g=new T.BoxGeometry(w,h,d).translate(x,y+h/2,-s),p=g.attributes.position,uv=g.attributes.uv,base=tv.length/3;
  for(let k=0;k<p.count;k+=4){let a=~~(rnd()*4),b=~~(rnd()*4);for(let j=k;j<k+4;j++){tv.push(p.getX(j),p.getY(j),p.getZ(j));tu.push((a+.014+uv.getX(j)*.972)/4,(b+.014+uv.getY(j)*.972)/4)}}
  for(let k of g.index.array)ti.push(base+k);g.dispose();if(ti.length>=36*8)chunk();
  box(x,y+h+.12,-s,w+.24,.28,d+.24,ink);box(x,y+h+.32,-s,w,.12,d,pick([neon,0x9272ff,aqua,0x67348c]));
  if(rnd()>.33){box(x,y+h+.82,-s,w*.6,1,d*.46,0x24163d);box(x,y+h+2,-s,.1,3.8,.1,ink);box(x,y+h+3.9,-s,.19,.28,.19,neon)}
 }
 for(let a of [-1,1]){
  for(let j=-6;j<31;j++){
   let s=7.6*j,x=bank(s,a);
   box(x+16*a,-1.42,-s,32,3.7,8,0x281d49);box(x,.38,-s,.35,.21,8,aqua);
   let h=6+16*rnd();tower(x+7*a,0,s,7.8,h,7.24);tower(x+19*a,.2,s,11,12+rnd()*29,9);
   if(j%3===0){box(x+a,3.9,-s,.21,7,.21,ink);box(x+a,7.43,-s,1.1,.26,.47,gold)}
  }
  for(let j=-2;j<=21;j++){
   let s=j*8.4+2;
   if(j%4===2||j%5===4)continue;
   let x=a*(12.8+rnd()*3),h=5+rnd()*9;
   tower(x,-2,s,6,h,7.4);
   if(j%3===0){let q=pick(['A–TOWN','METRO','24 H','A–HOOD','WRITERS','N° 07','NEON']);sign(label(q,a>0?'#ff62b1':'#2dffff'),x,h-.24,s-3.78,6.2,2.08)}
   box(x-a*3.03,h*.5-2,-s+3.6,.12,h,.12,a===1?aqua:neon)
  }
 }
 for(let j=-6;j<7;j++)tower(j*9,-2,176+6*rnd(),8.7,9+rnd()*24,10);
 chunk();
 function viaduct(s,y,mobile){
  box(0,y-.58,-s,81,1,3,ink);box(0,y-.43,-s+1.54,81,.125,.12,neon);
  for(let x=-36;x<=36;x+=9){if(abs(x)<6)continue;box(x,(y-3)/2,-s,1.15,y+3,2.4,0x201537);box(x,y-1.15,-s,3.6,.56,2.6,0x442860);box(x,(y-3)/2,-s+1.22,.18,y+3,.1,0x794297)}
  if(!mobile)return;
  let train=group(env,'Metro',0,y,-s),parts=batch(train,plain),a=parts.box;
  for(let j=-2;j<=2;j++){let x=j*8.6;a(x,1.45,0,8.39,2.8,2.4,0x712783);a(x,2.76,0,8.33,.24,2.45,0xff95cc);a(x,.48,1.216,8.4,.12,.05,neon);a(x,1.71,1.21,8.35,1.57,.06,ink);
   for(let k=-3;k<=3;k++){a(x+k*1.13,1.75,1.25,.94,1.12,.03,k%3===0?0xff8b37:0xffd249);a(x+k*1.13,2.13,1.28,.94,.15,.02,0xfffabc)}}
  parts.finish();motors.push(train)
 }
 viaduct(31,10.0,true);viaduct(94,12,true);viaduct(148,7,true);
 for(let a of [-1,1]){box(17*a,-.42,0,24,.65,3.4,0x695c87);box(17*a,.08,-1.6,24,.1,.1,gold)}
 for(let j=0;j<5;j++){let x=-9-j*3;box(x,1,-61,1,6,4,0x544175);box(x,3.9,-61,1.22,.4,4.2,gold);box(x+1.5,0,-61,2.1,4.8,2,0x1482ae)}
 let tile=canvas(512,512,(g,w,h)=>{
  g.fillStyle='#302751';g.fillRect(0,0,w,h);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){let x=i*128,y=j*128;g.fillStyle=pick(['#48396e','#49396a','#403561','#49396b']);g.fillRect(x+1,y+1,125,125);g.fillStyle='#685694';g.fillRect(x+1,y+1,124,2);g.fillRect(x+1,y+1,2,124);g.fillStyle='#201941';for(let p of [x+8,x+118])for(let q of [y+8,y+118]){g.beginPath();g.arc(p,q,2.4,0,TAU);g.fill()}}
  for(let i=0;i<3700;i++){g.fillStyle=rnd()>.5?'#b886ff30':'#170f3422';g.fillRect(rnd()*512,rnd()*512,1+rnd()*7,1.6)}
 });tile.wrapS=tile.wrapT=T.RepeatWrapping;
 const arrows=canvas(256,256,g=>{g.lineJoin='miter';for(let y of [15,115])for(let [col,width] of [['#17132e',59],['#38f9ff',35]]){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(22,y+97);g.lineTo(128,y+33);g.lineTo(234,y+97);g.stroke()}});
 const splash=(c)=>canvas(256,256,g=>{let l=g.createRadialGradient(128,128,0,128,128,128);l.addColorStop(0,c);l.addColorStop(1,'#00000000');g.fillStyle=l;g.fillRect(0,0,256,256)});
 let glow=splash('#fb199a'),shadow=splash('#050220');
 for(let [x,b,e,w,h,kind] of decks){
  let s=(b+e)/2,d=e-b,beam=kind==='beam';
  box(x,h-(beam?.22:(h+3)/2),-s,w,beam?.42:h+3,d,0x221a42);
  let t=tile.clone();t.repeat.set(w/6,d/6);t.needsUpdate=true;
  sign(t,x,h+.004,s,w,d,0,-PI/2).material.transparent=false;
  for(let a of [-1,1]){
   box(x+a*(w/2-.099),h+.012,-s,.18,.027,d,beam?gold:aqua);
   box(x,h-.19,-s+a*(d/2+.013),w,.15,.026,neon);
   box(x,h+.017,-s+a*(d/2-.13),w,.025,.21,gold);
   for(let j=b+1;j<e;j+=1.85)if(!beam)box(x+a*(w/2-.39),h+.015,-j,.07,.018,1,0xc8a5e7);
  }
  if(!beam){for(let j=-w/2+.4;j<w/2-.2;j+=.64)box(x+j,h+.036,-e+.13,.24,.012,.25,ink,0,.35);
  if(e<140)sign(arrows,x,h+.04,e-(d>6?1.64:.8),min(1.45,w*.55),d>6?1.64:.75,0,-PI/2);
  for(let j=0;j<4;j++)box(x,h-.63-j*.77,-b+.014,w,.07,.035,0x452963)}
 }
 function gate(s,y,w,h){box(0,y+h/2,-s,w,h,.58,ink);for(let i=-w/2+.27;i<w/2-.15;i+=.58)box(i,y+h/2,-s+.3,.27,h*.84,.027,gold,-.36)}
 gate(8,0,5.85,.88);gate(55,5.19,10,1.17);
 for(let a of [-1,1]){box(a*.56,1.95,-27.91,.09,3.52,.13,gold);box(a*4.91,4.4,-55,.23,2.4,1.7,ink);
  for(let s of [57,61.35]){box(4.85*a,4.49,-s,.18,2,.2,neon);box(4.85*a,5.44,-s,.33,.34,.33,0xff5542)}}
 for(let i=0;i<10;i++)box(0,.4+i*.333,-27.885,1.14,.076,.11,0xffbe47);
 sign(label('↓   DUCKEN   ↓','#ffed6a'),0,5.79,54.66,4.1,1.1);
 sign(label('KLETTERN  ↗'),-2.86,2,27.94,3.42,1.21);
 for(let s of [57.1,58.1,59.1,60.1,61.1])box(0,3.59,-s,9.6,.02,.049,0xff3864);
 box(2.27,3.48,-81.5,.56,8.43,11.65,0x391759);for(let j=0;j<12;j++)box(1.972,1.4+.51*j,-81.5,.04,.05,11.63,j%3?0x682977:aqua);
 sign(label('WANDLAUF   »','#ffdf18'),1.92,5.5,81.5,7.4,1.86,-PI/2);
 const railParts=[];
 function independent(s,build){let g=group(env,'Kran_'+s),a=batch(g,plain);build(a.box);a.finish();railParts.push([s,g])}
 independent(103.5,b=>b(0,5.023,-103.5,.129,.129,11.8,gold));
 for(let s of [98.4,108.6])independent(s,b=>{b(0,5.12,-s,3.44,.14,.24,ink);for(let a of [-1,1])b(a*1.63,4.11,-s,.14,2,.24,gold)});
 let art=[2,1,0].map(original);
 for(let [j,[s,y,a]] of tags.entries()){
  box(4.25*a,y+1.71,-s,.44,3.42,8.08,ink);box(4.01*a,y+1.68,-s,.031,3,7.8,neon);
  sign(label('✦   '+tags[j][3].toUpperCase()+'   /   0'+(j+1),'#ff53c0'),3.981*a,y+1.68,s,7.55,2.82,-a*PI/2);
  let m=sign(art[j],3.968*a,y+1.68,s,7.54,7.54/pieces[[2,1,0][j]].ratio,-a*PI/2);m.geometry.dispose();m.geometry=new T.PlaneGeometry(7.54,7.54/pieces[[2,1,0][j]].ratio,1,36);paint.push(m);
  sign(glow,3*a,y+.047,s,4,8,0,-PI/2).material.blending=T.AdditiveBlending;
  barriers.push([s-4.1,sign(label('SPRAY  0'+(j+1),'#ff4ea9'),3.68*a,y+2.62,s-4.1,2.55,.85)])
 }
 for(let [j,[s,y,n]] of stops.entries()){let a=j%2?-1:1;if([1,4,6].includes(j))a=-tags[[1,4,6].indexOf(j)][2];let x=4.85*a,z=-(s+3.5);
  const post=group(env,'Station_'+j),b=batch(post,plain);
  b.box(x,y+1.68,z,.14,3.36,.16,ink);b.box(x,y+3.34,z,3.65,1.33,.17,ink);sign(label(n.toUpperCase()),x,y+3.34,-z-.1,3.55,1.22,0,0,post);
  b.box(x,y+1,z,.156,1.68,.18,aqua);b.finish();barriers.push([-z,post])
 }
 const med=canvas(256,256,g=>{
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  rect(69,53,118,183,'#13082b');rect(78,62,100,165,'#daefff');rect(81,77,94,135,'#ffda31');
  rect(86,31,84,28,'#f92e6c');rect(108,9,40,24,'white');rect(123,15,12,12,'#151535');
  g.fillStyle='#251338';g.textAlign='center';g.font='bold 50px Display';g.fillText('DV',128,165)
 });
 for(let [x,s,y] of stars){let m=sign(med,x,y,s,.72,.72);m.material.side=T.DoubleSide;coins.push(m)}
 const heroShadow=sign(shadow,0,0,0,1.45,1.19,0,-PI/2);heroShadow.material.depthWrite=false;
 box(0,3.22,-141.8,14,3.39,2.61,0x722780);box(0,4.86,-141.8,14.2,.18,2.85,neon);
 for(let a of [-1,1])for(let j=0;j<4;j++){box(a*(1.94+j*1.4),3.29,-140.43,1.38,1.88,.17,ink);box(a*(1.94+j*1.4),3.29,-140.29,1.14,1.46,.11,gold)}
 box(0,2.93,-140.4,2.4,2.82,.22,ink);sign(label('M7  /  NACHTLINIE','#ffda54'),0,5.94,141,6,1.64);
 B.finish().userData.receiver=true;
 let railSign=sign(label('↑   STANGE   ↑','#ffda54'),0,5.76,98.2,3.4,1.06);
 for(let [x,s,y,a] of [[0,37,3.55,0],[1.56,75,3.12,0],[-2.9,75,3.12,0],[3.57,97,3.12,0]])sign(arrows,x,y+.048,s,1.14,1.21,a,-PI/2);
 
 let spray=group(env,'Paint'),dots=[];for(let i=0;i<19;i++){let m=mesh(spray,new T.SphereGeometry(.024+rnd()*.023,5,4),new T.MeshBasicMaterial({color:pick([neon,0xff6ad6,aqua])}));dots.push(m)}
 function update(time,h,playing,k){
  for(const [s,sign] of barriers)sign.visible=!playing||P.s<s-.3;
  railSign.visible=!playing||P.s<97.2;
  for(let [s,g] of railParts){
   const eye=-camera.position.z;
   g.visible=!playing||(s===103.5?P.s<108.36||P.s>117:!((s-P.s)*(s-eye)<=0||abs(eye-s)<.78||abs(P.s-s)<.46))
  }
  sky.position.copy(camera.position);water.material.uniforms.time.value=time;
  for(let [i,o] of motors.entries())o.position.x=(((time*6.6+i*27+54)%114)-57)*(i%2?-1:1);
  for(let [j,m] of coins.entries()){m.visible=playing&&!(P.coins>>j&1);m.position.y=stars[j][2]+.11*sin(time*3+j);m.rotation.y=.51*sin(time*3+j)}
  for(let [j,m] of paint.entries()){let u=P.mode==='spray'&&P.tag===j?clamp((P.age-.5)/.75):0;m.visible=!!(P.paint>>j&1)||u>0;if(m.visible)reveal(m,P.paint>>j&1?1:u)}
  let y=floor(P.x,P.s)?.[4];if(abs(P.s-8)<.65&&abs(P.x)<3.2)y=.88;
  heroShadow.visible=y!=null||!playing;heroShadow.position.set(h.root.position.x,(playing?y||0:0)+.054,h.root.position.z);
  spray.visible=k==='spray'&&(!playing||P.age>.5);if(spray.visible){let v=h.nozzle.getWorldPosition(V());for(let [j,m] of dots.entries()){let u=(j/19+time*3)%1;m.position.copy(v).add(V(.31*u*sin(j*40),.32*u*cos(j*43),.55*u).applyQuaternion(h.root.quaternion))}}
 }
 const target=group(env,'Landing');
 let ring=mesh(target,new T.RingGeometry(.31,.39,32),new T.MeshBasicMaterial({color:aqua,side:T.DoubleSide}));
 ring.rotation.x=-PI/2;
 let dot=mesh(target,new T.CircleGeometry(.119,18),new T.MeshBasicMaterial({color:0xffffff}));dot.rotation.x=-PI/2;
 target.visible=false;
 function showLanding(hit){
  target.visible=!!hit;
  if(hit){target.position.set(hit.x,hit.y+.069,-hit.s);target.scale.setScalar(.8+.32*clamp(hit.ticks/80))}
 }
 return {update,env,showLanding}
}
