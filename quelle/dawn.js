// The open wall and the picture that grows on it. Every night job Nia, Leo and the player finish adds one layer, in whatever
// order: the sketch, the sky, the roofs, the lights, and in the last night the three of them. Nothing extra is stored.
// The layers follow from the stars of the night jobs, so a backup file brings the picture along.
const layers15=['post','farben','dach','licht','morgen'];
let mural15=null;
const board15={w:1536,h:512};
/** Which layers are done, as bits. fields: thirds of the last layer while it is being painted. */
function done15(){
 let mask=0;layers15.forEach((k,i)=>{if(nights14[k])mask|=1<<i});
 const f=night?.post==='morgen'?(night.step>1?7:night.step===1?night.got||0:0):0;
 return {mask,fields:mask&16?7:f}
}
const count15=()=>layers15.filter(k=>nights14[k]).length;
function drawMural15(g,{mask,fields},wide=2048,high=512){
 const W=board15.w,H15=board15.h,ink='#200d37';let paint=true;
 let seed=77;const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 g.save();g.setTransform(wide/W,0,0,high/H15,0,0);g.lineJoin=g.lineCap='round';
 // One outline, two lives: filled with a bold contour, or as a pencil line drawn twice by hand.
 const shape=(path,fill,line=7)=>{
  if(paint){g.beginPath();path();if(fill){g.fillStyle=fill;g.fill()}if(line){g.strokeStyle=ink;g.lineWidth=line;g.stroke()}return}
  if(!line)return;
  for(const [d,a] of [[0,.85],[3.5,.35]]){g.save();g.translate(d,-d*.6);g.beginPath();path();g.globalAlpha=a;g.strokeStyle='#4a55c9';g.lineWidth=3.2;g.stroke();g.restore()}
 };
 const poly=(...p)=>()=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()};
 const circle=(x,y,r)=>()=>{g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)};
 const oval=(x,y,a,b,t=0)=>()=>{g.moveTo(x+a*cos(t),y+a*sin(t));g.ellipse(x,y,a,b,t,0,TAU)};
 const round=(x,y,w,h,r)=>()=>{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
 const horizon=318,sunX=742;
 // Primed boards.
 g.fillStyle='#e9e2ee';g.fillRect(0,0,W,H15);
 for(let i=0;i<900;i++){g.fillStyle=i%3?'#b9aecb30':'#ffffff60';g.fillRect(R()*W,R()*H15,14+R()*70,1+R()*2)}
 g.fillStyle='#a99cc040';for(let x=192;x<W;x+=192)g.fillRect(x-1.5,0,3,H15);
 for(let x=20;x<W;x+=192)for(const y of [18,H15-18]){g.fillStyle='#8d80a8';g.beginPath();g.arc(x,y,4,0,TAU);g.fill()}
 function sky(){
  if(paint){
   const l=g.createLinearGradient(0,0,0,horizon);l.addColorStop(0,'#2c1a74');l.addColorStop(.34,'#8a2a9a');l.addColorStop(.62,'#ff3f86');l.addColorStop(.84,'#ff8f3a');l.addColorStop(1,'#ffe062');
   g.fillStyle=l;g.fillRect(0,0,W,horizon+4);
   g.save();g.beginPath();g.rect(0,0,W,horizon);g.clip();
   for(let i=0;i<18;i++){const a=PI+PI*(i+.18)/18,b=PI+PI*(i+.66)/18;g.fillStyle=i%2?'#ffe86b38':'#ffb84a30';g.beginPath();g.moveTo(sunX,horizon);g.arc(sunX,horizon,900,a,b);g.closePath();g.fill()}
   // Dots that shrink with the distance to the sun, like cheap print.
   for(let y=8;y<230;y+=15)for(let x=(y/15&1)*8;x<W;x+=16){const r=3.6*(1-y/235);if(r>.5){g.fillStyle='#ff6bb04d';g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}}
   g.restore();
   for(let i=0;i<46;i++){const x=R()*W,y=R()*105;g.fillStyle='#fff6d8';g.globalAlpha=.4+.6*R();g.beginPath();g.arc(x,y,1+R()*1.8,0,TAU);g.fill()}g.globalAlpha=1
  }
  shape(()=>{g.moveTo(sunX-128,horizon);g.arc(sunX,horizon,128,PI,TAU);g.closePath()},'#fff08a',8);
  if(paint){shape(()=>{g.moveTo(sunX-94,horizon);g.arc(sunX,horizon,94,PI,TAU)},'#fffbd2',0)}
  for(const [x,y,k] of [[214,92,1.1],[508,66,.75],[1010,78,.9],[1330,118,1.15]]){
   g.save();g.translate(x,y);g.scale(k,k);
   shape(()=>{g.moveTo(-80,26);g.bezierCurveTo(-112,24,-108,-14,-74,-12);g.bezierCurveTo(-66,-56,-6,-66,14,-34);g.bezierCurveTo(38,-58,82,-38,74,-8);g.bezierCurveTo(104,-10,106,24,78,26);g.closePath()},'#ff77b8',6);
   if(paint){g.strokeStyle='#ffd2ea';g.lineWidth=5;g.beginPath();g.moveTo(-58,-16);g.quadraticCurveTo(-46,-44,-14,-43);g.moveTo(34,-32);g.quadraticCurveTo(50,-35,58,-22);g.stroke()}
   g.restore()
  }
 }
 function hills(){
  shape(()=>{g.moveTo(-9,horizon+6);g.lineTo(-9,246);g.quadraticCurveTo(120,190,262,238);g.quadraticCurveTo(410,186,560,horizon-24);g.lineTo(630,horizon+6);g.closePath()},'#6a2d93',6);
  shape(()=>{g.moveTo(W+9,horizon+6);g.lineTo(W+9,216);g.quadraticCurveTo(1390,206,1262,250);g.quadraticCurveTo(1090,206,930,horizon-20);g.lineTo(856,horizon+6);g.closePath()},'#6a2d93',6);
  if(!paint)return;
  g.fillStyle='#8c3aa6';for(const [x,y,w] of [[90,232,120],[330,236,110],[1180,246,130],[1420,226,100]]){g.beginPath();g.ellipse(x,y,w*.5,9,-.05,0,TAU);g.fill()}
 }
 function houses(){
  // Four houses, four times yes: every one has a lit heart in the gable.
  for(const [x,y,w,h,wall] of [[96,252,190,108,'#c65f93'],[318,276,150,84,'#7d57c9'],[1048,274,158,86,'#4f7fd6'],[1246,250,196,110,'#d86a72']]){
   shape(poly(x,y,x+w,y,x+w,y+h,x,y+h),wall);
   shape(poly(x-18,y+8,x+w/2,y-w*.36,x+w+18,y+8),'#ff5a3c',8);
   if(paint){g.save();g.beginPath();poly(x-18,y+8,x+w/2,y-w*.36,x+w+18,y+8)();g.clip();g.strokeStyle='#b8302f';g.lineWidth=3;for(let k=1;k<7;k++){g.beginPath();g.moveTo(x-20,y+8-k*w*.056);g.lineTo(x+w+20,y+8-k*w*.056);g.stroke()}g.fillStyle='#ffb06b55';g.fillRect(x+w/2,y-w*.4,w,w*.5);g.restore()}
   const s=w*.075,X=x+w/2,Y=y-w*.12;
   shape(()=>{g.moveTo(X,Y+s);g.bezierCurveTo(X-2*s,Y-.2*s,X-s,Y-1.5*s,X,Y-.5*s);g.bezierCurveTo(X+s,Y-1.5*s,X+2*s,Y-.2*s,X,Y+s);g.closePath()},'#ffe95c',5);
   const n=w>180?3:2;for(let k=0;k<n;k++){const a=x+w*(k+.5)/n-w*.085;shape(round(a,y+h*.28,w*.17,h*.36,4),k===1?'#56e8f0':'#ffe06a',5);if(paint){g.strokeStyle=ink;g.lineWidth=3.5;g.beginPath();g.moveTo(a+w*.085,y+h*.28);g.lineTo(a+w*.085,y+h*.64);g.moveTo(a,y+h*.45);g.lineTo(a+w*.17,y+h*.45);g.stroke()}}
  }
 }
 function ground(){
  shape(()=>{g.moveTo(-9,horizon+36);g.quadraticCurveTo(300,horizon+18,612,horizon+2);g.lineTo(470,H15+9);g.lineTo(-9,H15+9);g.closePath()},'#2f9a6b',6);
  shape(()=>{g.moveTo(W+9,horizon+36);g.quadraticCurveTo(1200,horizon+18,872,horizon+2);g.lineTo(1040,H15+9);g.lineTo(W+9,H15+9);g.closePath()},'#2f9a6b',6)
 }
 function river(){
  shape(poly(612,horizon+2,872,horizon+2,1040,H15+9,470,H15+9),'#1f8fd0',7);
  if(!paint)return;
  g.save();g.beginPath();poly(612,horizon+2,872,horizon+2,1040,H15+9,470,H15+9)();g.clip();
  for(let i=0;i<13;i++){const y=horizon+10+i*15,w=(120-i*5)*(.8+.3*sin(i*2.1));g.fillStyle=i%2?'#ffe36a':'#ff9d5c';g.beginPath();g.ellipse(sunX+9*sin(i*1.7),y,w*.62,4+i*.3,0,0,TAU);g.fill()}
  g.strokeStyle='#8ff0ff';g.lineWidth=4;for(const [x,y,w] of [[560,430,58],[930,410,52],[540,484,70],[965,470,64],[640,372,34],[865,362,30]]){g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x,y-8,x+w/2,y);g.stroke()}
  g.restore()
 }
 function lights(){
  const poles=[[36,430,128],[402,404,150],[1086,404,150],[1500,430,128]],bulbs=[];
  for(const [x,y,t] of poles)shape(poly(x-6,y,x-5,t,x+5,t,x+6,y),'#51316f',6);
  for(let i=0;i<3;i++){const [a,,p]=poles[i],[b,,q]=poles[i+1],sag=i===1?84:62;
   shape(()=>{g.moveTo(a,p);g.quadraticCurveTo((a+b)/2,(p+q)/2+sag*2-20,b,q)},null,5);
   const n=i===1?11:7;for(let k=1;k<n;k++){const t=k/n,m=1-t;bulbs.push([m*m*a+2*m*t*(a+b)/2+t*t*b,m*m*p+2*m*t*((p+q)/2+sag*2-20)+t*t*q+11,k])}
  }
  for(const [x,y,k] of bulbs){
   if(paint){const l=g.createRadialGradient(x,y,2,x,y,30);l.addColorStop(0,'#fff6b0d0');l.addColorStop(1,'#ffd84a00');g.fillStyle=l;g.fillRect(x-30,y-30,60,60)}
   shape(circle(x,y,9),['#fff27a','#7dfbff','#ff9ed2'][k%3],4)
  }
 }
 // Seen from behind, arm in arm: Nia, the one with the cap, Leo.
 function person(x,jacket,trousers,skin,head){
  shape(poly(x-27,462,x-22,H15+12,x-3,H15+12,x,470,x+3,H15+12,x+22,H15+12,x+27,462),trousers);
  shape(()=>{g.moveTo(x-32,392);g.quadraticCurveTo(x,372,x+32,392);g.lineTo(x+35,474);g.lineTo(x-35,474);g.closePath()},jacket);
  shape(oval(x-32,352,9,12),skin,5);shape(oval(x+32,352,9,12),skin,5);shape(oval(x,350,33,35),skin);head(x)
 }
 function friends(){
  const hold=(a,b,c)=>shape(()=>{g.moveTo(a,398);g.quadraticCurveTo((a+b)/2,384,b,402);g.lineTo(b-2,424);g.quadraticCurveTo((a+b)/2,408,a,422);g.closePath()},c,6);
  person(660,'#ff4284','#33406e','#a96040',x=>{shape(oval(x,342,38,38),'#4b2660');shape(circle(x+4,300,19),'#4b2660');shape(poly(x-36,338,x+36,330,x+37,346,x-36,354),'#ffde4f',5)});
  person(832,'#45f7b6','#3a2f5e','#ffc285',x=>{shape(oval(x,344,37,36),'#57303f');shape(()=>{g.moveTo(x-40,336);g.quadraticCurveTo(x-36,296,x,296);g.quadraticCurveTo(x+36,296,x+40,336);g.closePath()},'#1fb886')});
  person(746,'#2fb4ff','#2d3968','#ff9a55',x=>{shape(oval(x,346,37,36),'#46271d');shape(()=>{g.moveTo(x-41,340);g.quadraticCurveTo(x-39,292,x,290);g.quadraticCurveTo(x+39,292,x+41,340);g.quadraticCurveTo(x,328,x-41,340)},'#149fe0');shape(()=>{g.moveTo(x-30,337);g.quadraticCurveTo(x,372,x+30,337);g.quadraticCurveTo(x,328,x-30,337)},'#149fe0',6)});
  hold(692,714,'#ff4284');hold(778,800,'#45f7b6');
  if(paint){g.fillStyle='#ffffffcc';g.beginPath();poly(738,414,756,404,750,424,764,424,740,452,745,432,732,434)();g.fill()}
 }
 function word(text,x,y,size,turn,from,to){
  g.save();g.translate(x,y);g.rotate(turn);g.transform(1,0,-.12,1,0,0);g.font=size+'px Display,"Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';
  if(!paint){for(const [d,a] of [[0,.85],[3,.35]]){g.globalAlpha=a;g.strokeStyle='#4a55c9';g.lineWidth=3.2;g.strokeText(text,d,-d)}g.restore();return}
  g.strokeStyle=ink;g.lineWidth=size*.20;for(let i=9;i>=0;i--)g.strokeText(text,i,i);
  g.fillStyle='#7a1fb0';for(let i=9;i>0;i--)g.fillText(text,i,i);
  g.strokeStyle='#fff';g.lineWidth=size*.10;g.strokeText(text,0,0);g.strokeStyle=ink;g.lineWidth=size*.045;g.strokeText(text,0,0);
  const l=g.createLinearGradient(0,-size*.4,0,size*.4);l.addColorStop(0,from);l.addColorStop(1,to);g.fillStyle=l;g.fillText(text,0,0);
  g.restore()
 }
 function letters(){word('GUETE',250,432,138,-.045,'#fff27a','#ff5f9f');word('MORGE',1284,432,138,.04,'#8dfcff','#5a7bff')}
 // What is not painted yet shows as a sketch, as soon as there is one.
 const have=i=>mask>>i&1,layer=(i,...list)=>{if(!have(i)&&!have(0))return;paint=!!have(i);for(const f of list)f()};
 layer(1,sky);layer(2,hills,ground);if(!have(3)&&have(0)){paint=false;river()}if(have(3)){paint=true;river()}
 layer(2,houses);layer(3,lights);
 if(have(0)||fields)for(let i=0;i<3;i++){
  g.save();g.beginPath();g.rect([0,560,940][i],0,[560,380,W-940][i],H15);g.clip();paint=!!(fields>>i&1);if(paint||have(0)){friends();letters()}g.restore()
 }
 if(!mask&&!fields){
  g.fillStyle='#8d80a8';g.textAlign='center';g.textBaseline='middle';g.font='118px Display,"Arial Narrow",sans-serif';g.fillText('FREIE WAND',W/2,H15/2-24);
  g.font='46px Display,"Arial Narrow",sans-serif';g.fillText('Nachts mit Nia und Leo',W/2,H15/2+64)
 }
 if(fields===7){g.fillStyle='#fff';g.strokeStyle=ink;g.lineWidth=6;g.textAlign='center';g.textBaseline='alphabetic';g.font='30px Display,"Arial Narrow",sans-serif';for(const f of ['strokeText','fillText'])g[f]('NIA + LEO + DU',1012,H15-20)}
 g.restore()
}
/** Brings the wall up to date. Called whenever stars were read or a field is finished. */
function dawn15(){
 if(!mural15)return;const d=done15(),key=d.mask+'.'+d.fields;if(key===mural15.key)return;
 mural15.key=key;drawMural15(mural15.g,d);mural15.map.needsUpdate=true;mural15.lights.visible=!!(d.mask&8);repaint=true
}
function setupWall15(){
 const w=wall15,root=group(town.root,'Freie Wand',w.x,w.y,w.z),L=w.half,Z=w.deep,T0=w.tall;root.rotation.y=w.turn;
 const mat=relight13(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'wall'),wood=0x4a2f63,dark=0x1d1236,pale=0xb9a9cf;
 let m=batch(group(root,'Bretter'),mat);
 m.box(0,T0/2+.03,0,2*L-.2,T0-.36,Z*1.2,pale);
 for(const x of [-L+.09,-L/3,L/3,L-.09])m.box(x,T0/2-.12,-.045,.18,T0+.24,Z*1.5,wood);
 m.box(0,T0-.08,0,2*L+.14,.17,Z*2+.05,wood);m.box(0,.09,0,2*L+.1,.36,Z*2+.03,dark);
 for(const x of [-L*.66,0,L*.66]){m.box(x,.95,-.62,.13,2.25,.13,wood,0);m.box(x,.02,-.72,.2,.18,1.2,dark)}
 // Three lamps on bent arms.
 for(const x of [-L*.66,0,L*.66]){m.box(x,T0+.16,.2,.07,.07,.86,dark);m.box(x,T0+.09,.62,.46,.13,.22,dark);m.box(x,T0+.005,.62,.38,.05,.17,0xffe27a)}
 m.finish();
 const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d'),map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.anisotropy=8;
 const face=mesh(root,new T.PlaneGeometry(2*L-.2,T0-.44),relight13(new T.MeshBasicMaterial({map}),'mark'),0,T0/2+.05,Z*.6+.012);face.name='Morgenbild';
 // The string of lights stays on the real wall, too.
 const lights=group(root,'Laternen');m=batch(lights,new T.MeshBasicMaterial({vertexColors:true}));
 for(let i=0;i<19;i++){const t=i/18,x=mix(-L,L,t),y=T0+.42-.34*sin(PI*((t*3)%1||(i?1:0)));m.part(new T.SphereGeometry(.075,8,6),[0xffe95c,0x7dfbff,0xff8fcb][i%3],x,y,.16,0,.014)}
 for(let i=0;i<4;i++)m.box(mix(-L,L,i/3),T0+.22,.16,.05,.5,.05,dark);
 m.finish();root.traverse(o=>{if(o.isMesh&&o.parent!==lights){o.layers.enable(3);o.userData.receiver=true}});
 mural15={root,g,map,lights,key:''};dawn15()
}
/** The last look of the last night: from the roof down in front of the wall, until the whole picture fits the screen. */
function view15(cam){
 const v=night?.view;if(!v||!mural15)return;
 const up=Math.tan(cam.fov*PI/360),far=clamp(max(wall15.half*1.1/(up*cam.aspect),wall15.tall*.8/up),6.5,20),[x,z]=beside15(0,far);
 const e=calm?1:smooth(clamp(v/1.7)),from=cam.quaternion.clone(),top=cam.position.y;
 // Over the eaves first, then down.
 cam.position.lerp(V(x,top,z),e);cam.position.y=mix(top,wall15.y+2.1,smooth(clamp((e-.5)*2)));cam.lookAt(wall15.x,wall15.y+wall15.tall*.55,wall15.z);
 cam.quaternion.copy(from.slerp(cam.quaternion,e));cam.updateMatrixWorld()
}
