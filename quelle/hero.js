'use strict';
THREE.ColorManagement.legacyMode=false;
const T=THREE,PI=Math.PI,TAU=2*PI,{sin,cos,abs,min,max,sqrt,hypot}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),V=(...a)=>new T.Vector3(...a);
function group(parent,name,x=0,y=0,z=0){let g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0){let a=new T.Mesh(geo,mat);a.position.set(x,y,z);parent.add(a);return a}
// Bake rigid components together in joint space. A reversed hull gives a consistent ink silhouette.
function batch(holder,mat){
 let pos=[],norm=[],col=[],idx=[];
 function part(g,c,x=0,y=0,z=0,rz=0,ink=0,rx=0,ry=0){
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  let p=g.attributes.position,n=g.attributes.normal;
  for(let sign of (ink?[1,-1]:[1])){
   let b=pos.length/3,color=new T.Color(sign>0?c:0x0e0922),ofs=sign>0?0:ink;
   for(let i=0;i<p.count;i++){pos.push(p.getX(i)+ofs*n.getX(i),p.getY(i)+ofs*n.getY(i),p.getZ(i)+ofs*n.getZ(i));norm.push(n.getX(i)*sign,n.getY(i)*sign,n.getZ(i)*sign);col.push(color.r,color.g,color.b)}
   for(let i=0;i<(g.index?.count??p.count);i+=3)for(let j of sign>0?[0,1,2]:[0,2,1])idx.push(b+(g.index?g.index.getX(i+j):i+j))
  }g.dispose()
 }
 function box(x,y,z,w,h,d,c,rz=0,ry=0){part(new T.BoxGeometry(w,h,d),c,x,y,z,rz,0,0,ry)}
 function finish(){if(!pos.length)return;let g=new T.BufferGeometry();for(let [k,a] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setIndex(idx);let m=mesh(holder,g,mat);m.name=holder.name+'_Art';return m}
 return {part,box,finish}
}
// Rings use [height, half width, half depth, depth offset, horizontal offset].
function loft(rows,N=16){
 let v=[],ix=[];
 rows.forEach(([y,w,d,z=0,x=0],j)=>{for(let i=0;i<N;i++){let a=i*TAU/N,k=j*N+i,l=j*N+(i+1)%N;v.push(x+sin(a)*w,y,z+cos(a)*d);if(j)ix.push(k-N,l-N,k,l-N,l,k)}});
 for(let i=1;i<N-1;i++){let f=(rows.length-1)*N;ix.push(0,i+1,i,f,f+i,f+i+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g
}
const clips={idle:['Atmen',2.4],walk:['Gehen',.70],run:['Sprint',.46],takeoff:['Absprung',.13],air:['Flug',.38],land:['Landung',.16],wall:['Wandlauf',.48],kick:['Wandsprung',.32],climb:['Klettern',.70],hang:['Kantengriff',.63],rail:['Stangenhang',.64],pull:['Hochziehen',.55],vault:['Überwinden',.36],wire:['Drahtseil',1.4],pipe:['Regenrohr',.62],bar:['Schwungstange',1.5],swim:['Schwimmen',1.3],shore:['Aussteigen',.62],slide:['Rutschen',.46],sneak:['Schleichen',.94],hide:['Ducken',1.6],balance:['Balance',.86],dodge:['Ausweichen',.19],spray:['Sprayen',.8],subway:['Einstieg',.8],pose:['Writer',2.4],wink:['Augenzwinkern',1.65],tag:['Bodentag',1.1],pen:['Tag-Stift',1.18],penLow:['Tag am Boden',1.18]};
function writer(){
 const root=group(null,'DejaVu'),joints=[],mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74});
 mat.onBeforeCompile=s=>{s.uniforms.uBody=light13.uBody;s.fragmentShader='uniform vec4 uBody;\n'+s.fragmentShader.replace('#include <output_fragment>',`
 float rim = pow(1.0-max(0.0,dot(normal,normalize(vViewPosition))),3.2);
 outgoingLight += mix(vec3(.12,.6,1.),vec3(1.,.055,.58),smoothstep(-.35,.35,normal.x))*rim*step(.012,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)))*.76;
 // In the city the figure keeps below the glow and takes the tint of sun or shade.
 outgoingLight = mix(outgoingLight, outgoingLight*uBody.rgb/(1.+.92*max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)))*1.16, uBody.w);
 #include <output_fragment>`)};
 let b;
 function joint(h,n,x,y,z){b?.finish();let g=group(h,n,x,y,z);joints.push(g);b=batch(g,mat);return g}
 const ink=0x100a22,skin=0xffb270,light=0xffc283,ear=0xc95b34,hair=0x331b28,cap=0x09ceff,blue=0x0086dc,cyan=0x00e6ff,ice=0xdffbff,jeans=0x1b3251,shoe=0x069ee3,white=0xfffdf7;
 const ball=(x,y,z,w,h,d,c,o=0,r=0,n=10)=>b.part(new T.SphereGeometry(1,n,n===10?6:7).scale(w,h,d),c,x,y,z,r,o);
 const form=(a,c,o=.008,n)=>b.part(loft(a,n),c,0,0,0,0,o);
 function line(points,r,c){let path=new T.CatmullRomCurve3(points.map(a=>V(...a)));b.part(new T.TubeGeometry(path,points.length+1,r,5,false),c)}
 const hip=joint(root,'Hips',0,.74,0);ball(0,0,0,.207,.141,.15,jeans,.01);
 const chest=joint(hip,'Spine',0,.045,0);
 form([[-.03,.226,.166],[.018,.224,.167],[.22,.172,.132],[.376,.235,.154],[.435,.147,.111]],blue,.012);
 form([[.006,.23,.17],[.04,.22,.164],[.2,.177,.14],[.37,.24,.16],[.426,.14,.125]],cap,.003);
 line([[0,.387,.156],[0,.208,.146],[0,.009,.175]],.005,ink);
 for(let [y,z] of [[.08,.163],[.205,.147],[.32,.157]])ball(.024,y,z,.016,.014,.009,ice,.004);
 ball(0,.443,0,.096,.117,.085,skin,.007);
 for(let a of [-1,1])ball(.075*a,.416,.105,.073,.04,.038,blue,.005,.54*a);
 line([[.018,.355,-.152],[-.102,.247,-.156],[-.008,.25,-.157],[-.042,.16,-.149],[.093,.29,-.159],[.001,.287,-.16],[.018,.355,-.152]],.009,ice);
 const head=joint(chest,'Head',0,.479,.015);
 form([[-.022,.062,.064,.121],[.003,.126,.122,.086],[.051,.186,.155,.066],[.114,.225,.191,.048],[.202,.244,.225,.01],[.35,.244,.226],[.432,.2,.193],[.47,.112,.11]],light,.011,24);
 ball(0,.275,-.073,.25,.245,.23,hair,.009,0,20);
 for(let a of [-1,1]){
  ball(.207*a,.235,.035,.046,.11,.086,hair,.007);
  ball(.238*a,.176,.004,.07,.079,.05,skin,.009,.23*a);
  ball(.253*a,.175,.04,.032,.041,.017,ear);
  ball(.253*a,.16,.047,.02,.018,.015,light);
  ball(a*.174,.135,.174,.032,.015,.009,0xff9562,0,-.09*a);
  for(let j=0;j<3;j++)ball(a*(.142+j*.021),.146-.011*(j%2),.196-.016*j,.006,.006,.007,0xb95841);
 }
 ball(0,.155,.239,.035,.026,.037,skin,.002);
 // Small closed smile, following the curve of the cheeks.
 line([[-.067,.097,.222],[-.048,.092,.229],[.002,.09,.236],[.047,.095,.231],[.08,.108,.221]],.0058,0x55212c);
 line([[.071,.11,.223],[.081,.111,.22],[.088,.106,.217]],.0037,0xac5034);
 const eyes=[],brows=[],irises=[],whites=[];
 for(let a of [-1,1]){
  let side=a<0?'R':'L';
  let eye=joint(head,'Eye_'+side,a*.094,.219,.209);eye.rotation.y=a*.392;eyes.push(eye);
  // Shape the upper lid more gently than the lower one.
  function lens(w,top,bot,offset,c){
   let pos=[],ids=[],N=22;
   for(let i=0;i<=N;i++){
    let u=-cos(PI*i/N),x=u*w,s=sin(PI*i/N);
    for(let j=0;j<=6;j++){
     let y=mix(-bot*s,top*s**.61,j/6)+.005*a*u;
     pos.push(x,y,offset-2.89*x*x-1.7*y*y);
     let k=i*7+j;
     if(i&&j){if(i<N)ids.push(k-8,k-1,k);if(i>1)ids.push(k-8,k,k-7)}
    }
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ids);g.computeVertexNormals();g.attributes.normal.setXYZ(6,0,0,1);g.attributes.normal.setXYZ(N*7,0,0,1);b.part(g,c)
  }
  lens(.076,.048,.062,.022,0x291527);
  whites.push(joint(eye,"White_"+side,0,0,0));
  lens(.072,.04,.059,.0245,0xfff9e9);
  let iris=joint(eye,'Iris_'+side,-a*.011,.003,.024);irises.push(iris);
  ball(0,0,0,.045,.048,.009,ink,0,0,20);
  ball(0,-.003,.003,.04,.042,.009,0x7dd523,0,0,18);
  ball(0,.006,.009,.03,.034,.007,0x1b1221,0,0,16);
  ball(-.012,.023,.016,.010,.011,.003,white);
  ball(.014,-.012,.016,.004,.004,.002,white);
  let brow=joint(head,'Brow_'+side,a*.097,.291,.219);brows.push(brow);
  line([[-.061*a,-.004,.018],[-.012*a,.009,.01],[.033*a,.009,-.015],[.071*a,-.006,-.047]],.010,0x3e1b25)
 }
 const hat=joint(head,'S_CAP',0,.359,-.016);
 ball(0,.004,-.232,.314,.033,.284,cap,.011,0,24);
 form([[-.02,.286,.285],[.022,.293,.29],[.176,.28,.274],[.223,.239,.237],[.269,.141,.142],[.285,.035,.037]],cap,.012,24);
 for(let a of [1,-1])line([[a*.199,.006,.214],[a*.194,.178,.205],[a*.16,.224,.18],[a*.008,.285,0]],.004,0x075689);
 ball(0,.293,0,.045,.017,.044,blue,.005);
 ball(0,.048,.276,.101,.08,.019,hair,.007);
 b.box(0,.005,.301,.226,.051,.02,ink);b.box(0,.005,.313,.217,.04,.012,blue);
 for(let i=-2;i<=2;i++)ball(.038*i,.005,.321,.009,.009,.005,ink);
 const sides=[];
 for(let a of [-1,1]){
  let n=a<0?'R':'L',arm=joint(chest,'UpperArm_'+n,.211*a,.353,0);
  form([[-.216,.083,.083],[-.12,.073,.077],[0,.086,.092],[.047,.058,.063]],cap,.009,12);
  form([[-.222,.091,.087],[-.176,.091,.089]],blue,.006,12);
  const elbow=joint(arm,'Forearm_'+n,0,-.21,0);
  form([[-.215,.044,.049],[-.07,.058,.055],[0,.057,.055]],skin,.008,10);
  form([[-.2,.054,.053],[-.16,.055,.054]],ink,.003,10);
  let hand=joint(elbow,'S_HAND_'+n,0,-.22,0);
  ball(0,-.032,0,.063,.073,.069,skin,.007);
  for(let i=-1;i<=1;i++)ball(-a*.026,-.066,.041*i,.052,.05,.028,light,.004);
  ball(-a*.055,-.021,.037,.035,.045,.032,light,.004);
  let thigh=joint(hip,'Thigh_'+n,.106*a,-.007,0);
  form([[-.301,.094,.1],[-.192,.103,.103],[-.042,.115,.117],[.058,.092,.104]],jeans,.009,12);
  let shin=joint(thigh,'Shin_'+n,0,-.292,0);
  form([[-.299,.106,.117],[-.205,.096,.097],[-.068,.094,.101],[.025,.098,.094]],jeans,.008,12);
  form([[-.241,.109,.115],[-.213,.104,.108]],0x365574,.005,12);
  let foot=joint(shin,'S_FOOT_'+n,0,-.285,0);
  form([[-.143,.132,.213,.077],[-.129,.143,.226,.077],[-.083,.145,.225,.077],[-.065,.142,.221,.077]],ice,.011);
  form([[-.075,.139,.214,.077],[-.021,.139,.212,.074],[.018,.125,.159,.037],[.099,.107,.107,-.01]],shoe,.008);
  ball(0,.071,.082,.092,.088,.057,cap,.008);
  for(let j=0;j<3;j++){let z=.119+j*.041,y=.069-j*.028;line([[-.085,y-.012,z-.015],[0,y+.006,z+.019],[.085,y-.012,z-.015]],.011,ice)}
  sides.push({arm,elbow,hand,thigh,shin,foot,a})
 }
 const can=joint(sides[0].hand,'Spray',-.043,-.036,.051);
 form([[-.156,.068,.068],[-.13,.075,.075],[.119,.075,.075],[.136,.067,.067]],0x273044,.007,14);
 for(let y of [-.15,.11])form([[y,.081,.081],[y+.032,.081,.081]],ice,.004,14);
 form([[.14,.07,.07],[.177,.054,.054],[.188,.023,.023]],0xf92138,.004,12);
 b.box(0,.205,0,.043,.04,.041,ink);b.box(0,.21,.022,.018,.017,.014,white);
 line([[.024,.089,.075],[-.03,.031,.074],[.005,.033,.08],[-.025,-.039,.073],[.032,.05,.075]],.006,white);b.finish();
 let nozzle=group(can,'S_NOZZLE',0,.21,.039);group(chest,'S_BACK',0,.28,-.155);group(head,'S_HEAD',0,.5,0);
 b=null;
 const marker=joint(sides[0].hand,'Marker',-.041,-.018,.034);
 marker.rotation.x=PI*.49;
 form([[-.139,.024,.024],[-.114,.031,.031],[.108,.031,.031],[.132,.023,.023]],0x1f1541,.004,10);
 form([[-.094,.032,.032],[.064,.032,.032]],0xff4696,.002,10);
 form([[.085,.034,.034],[.113,.034,.034]],ice,.003,10);
 b.box(0,.145,0,.031,.033,.018,0x26f4ff,-.3);b.finish();
 group(marker,'S_TIP',0,.163,0);
 let planted=null,under15=null;
 const stands=new Set(['idle','hide','walk','run','sneak','land','balance','tag','pen','penLow','spray','dodge']);
 function pose(k,t,u=0,dt=0,sideStep=0){
  // footing12() works on top of a pose. Take it back first, otherwise the smoothing below would add it up.
  if(planted){hip.position.copy(planted.hip[0]);hip.quaternion.copy(planted.hip[1]);sides.forEach((s,i)=>['thigh','shin','foot'].forEach((n,j)=>s[n].quaternion.copy(planted.legs[i][j])));planted=null}
  // The same for the weight that gait.js puts on top.
  if(under15){under15.forEach(([j,p,q])=>{j.position.copy(p);j.quaternion.copy(q)});under15=null}
  let pen=k==='pen'||k==='penLow',highPen=k==='pen';
  if(pen){k=highPen?'spray':'tag';t*=2}
  let prev=dt?joints.map(j=>[j.position.clone(),j.quaternion.clone()]):null;
  let w=t*TAU,sw=sin(w),bob=cos(2*w),h=.734,lean=.02,turn=0,tilt=0,look=0,nod=0;
  const cheek=k==='wink'||k==='pose',wink=k==='wink',rest=k==='idle'||k==='pose';
  let phase=t-Math.floor(t),delta=phase-(wink?.47:.683),span=wink?.125:delta<0?.029:.058;
  let blink=wink||rest?smooth(clamp(1-abs(delta)/span)):0;
  let glance=rest?.006*(smooth(clamp((phase-.15)/.05))-smooth(clamp((phase-.65)/.06))):0;
  for(let j=0;j<2;j++){
   let shut=wink&&j===0?0:blink;
   eyes[j].scale.y=1-.898*shut;
   eyes[j].position.y=.219-.018*shut;
   irises[j].position.x=(j?-.012:.012)+glance;
   whites[j].scale.setScalar(1-smooth(clamp((shut-.69)/.26))*.9999);
   irises[j].position.y=-.005-.002*(k==='spray'||k==='tag'?1:0);
   irises[j].scale.setScalar(1-smooth(clamp((shut-.63)/.33))*.9999);
   brows[j].position.y=.291+(j===0?.005:0)+(wink&&j===0?.009*blink:0)-(wink?.022:.003)*shut;
   brows[j].rotation.z=(j===0?-.012:.025)+shut*.06
  }
  let run=k==='run'||k==='wall',slow=k==='sneak'||k==='hide',walk=k==='walk'||k==='subway'||slow||k==='balance',mv=run||walk;
  if(mv){h-=slow?.266:.028;h+=(run?.047:.016)*bob;lean=slow?1.05:run?.39:.14;turn=sw*(run?.25:.14);tilt=k==='wall'?-.32:sw*.04}
  else {h+=.006*sw;nod=.025*sw}
  if(cheek){h=.712;lean=-.07;turn=-.23;look=.39+.07*sw;tilt=.06+(wink?.09*blink:0);nod=-.04+(wink?.08*blink:0)}
  if(k==='takeoff'||k==='land'){let v=k==='land'?sin(PI*u):1-u;h-=.29*v;lean=.61*v}
  if(['air','kick','vault'].includes(k)){lean=k==='vault'?.66+.52*sin(PI*u):.39+.16*sin(PI*u);turn=k==='kick'?-.46:.25;tilt=k==='vault'?.42:.06;h-=.062}
  if(k==='slide'){lean=-.87;h=.245+.036*cos(u*TAU);nod=.55}
  if(k==='dodge'){let l=sin(PI*u);lean=.25+.42*l;tilt=-.48*l;h=.70-.22*l;turn=.28*sin(TAU*u)}
  if(k==='climb'||k==='hang'){h=k==='hang'?.812+.012*bob:.62+.032*bob;lean=k==='hang'?0:-.14;nod=-.37;turn=k==='hang'?0:.09*sw}
  if(k==='rail'){h=.972;lean=-.10;nod=-.24;look=-.15+.08*sw}
  if(k==='pull'){h=.56-.09*sin(PI*u);lean=1.06*sin(PI*u);nod=-.3}
  if(k==='spray'){h-=.084*(1-sw);lean=.18-.14*sw;turn=.21+.26*cos(w);look=-turn+.17*cos(w);nod=-.18*sw;tilt=-.075*cos(w)}
  if(k==='tag'){lean=1.12;turn=.21*sw;tilt=-.17;nod=.21}
  if(k==='idle'){look=.12*sw;turn=.055*sw;tilt=.025*cos(w)}
  if(run){nod=-.09+.04*bob;tilt+=.03*sw}
  hip.position.y=h;hip.rotation.set(0,-turn*.3,0);chest.rotation.set(lean,turn,tilt);head.rotation.set(nod-lean*.55,look-turn*.3,-tilt*.5);
  for(let {arm,elbow,hand,thigh,shin,foot,a} of sides){
   let s=a*sw,f=a*cos(w),A=.09+s*.03,B=-.23,C=.15*a,D=.09,E=.15,F=.074*a;
   if(mv){
    let lift=max(0,f);D=s*(run?.97:slow?.3:.5)+(run?.39:slow?1.25:.17)+.27*lift;
    E=(run?.42:slow?2.23:.31)+(run?1.54:slow?.4:.77)*lift;
    A=lean+.54*s*(run?1.72:.82)+.4;B=run?-1.29:-.62;
    if(k==='hide'){D=1.32;E=2.47;A=.41;B=-1.07;F=.25*a}
    if(k==='balance'){C=a*(1.49+.19*sw);A=.05;B=-.18;F=.026*a}
    if(k==='wall'&&a<0){C=-1.2;B=-.34}
   }
   if(cheek){A=a<0?-.46:.32;B=a<0?-1.95:-.25;C=.36*a;F=.2*a;D=a<0?.12:.27}
   if(['takeoff','land','dodge'].includes(k)){D=Math.acos(clamp((h-.15)/.58))+.04;E=D*2;A=lean*1.9;B=-.49;C=.52*a}
   if(['air','kick','vault'].includes(k)){D=a<0?1.18+.42*sin(PI*u):-.44+.49*u;E=a<0?.91+.42*sin(PI*u):1.34-.56*u;A=a<0?1.48:-.87;B=-.95;C=.45*a;if(k==='kick'&&a<0){E=.22;F=-.72}if(k==='vault'){C=.74*a;A=a>0?-1:1;E=1.76;D=a<0?1.82:.81+.7*sin(PI*u)}}
   if(k==='slide'){D=a<0?1.54:2.35;E=a<0?.11:1.68;A=.42+.16*sin(PI*u);B=-.35;C=a*.37;F=.21*a}
   if(k==='climb'||k==='hang'){A=k==='hang'?-2.91:-2.28+.68*s;B=k==='hang'?-.22:-.74;D=k==='hang'?.29+s*.27:.85-.67*s;E=k==='hang'?.76:D*1.59;C=a*.07;if(k==='hang'){C=0;A=-2.28+.055*s;B=-.22}}
   if(k==='pull'){D=1.22+.36*a;E=1.5;A=-2.89+3.64*u;B=-.12-.81*sin(PI*u)}
   if(k==='spray'){A=a<0?-1.34-.59*sw:.54+.2*sw;B=a<0?-.42+.1*sw:-.75;C=a<0?-.24+.36*cos(w):.48;F=.19*a;D=.18+.29*(1-sw);E=2*D;if(sideStep){let lift=max(0,a*cos(w));F+=sideStep*a*.38*sw;D+=.27*lift;E+=.58*lift}}
   if(k==='tag'){D=a<0?1.51:.84;E=a<0?2.43:2.61;F=.46*a;A=a<0?.42:1.35;B=a<0?-.49:-1.46;C=a<0?-.22+.42*cos(w):.55}
   if(k==='rail'){
    // Side-on traverse. Keep one palm close to the bar as the opposing elbow swings.
    let release=max(0,f);A=-1.91+.23*release;B=-.18-.14*release;
    D=.52+s*.37;E=.99+.32*s;C=.12*a;
    arm.rotation.set(A,.29*s,C,'YXZ')
   }else arm.rotation.set(A,0,C,'ZXY');elbow.rotation.x=B;hand.rotation.x=k==='tag'?.66:k==='spray'||cheek?-(A+B+lean):0;
   thigh.rotation.set(-D,0,F);shin.rotation.x=E;foot.rotation.set(D-E+(mv?.32*max(0,f):0),a*.09,0);
  }
  marker.scale.setScalar(pen?1:.0001);
  can.scale.setScalar(!pen&&(cheek||k==='tag'||k==='spray')?1:.0001);
  marker.rotation.x=PI*.49;
  if(pen){marker.rotation.x=highPen?PI*.5:PI*.97;head.rotation.y+=.095*sin(w)}
  // Find the lower sole in actor space, including the shoe's ink hull.
  if(['idle','pose','tag','wink','walk','balance','hide','sneak','spray','land','takeoff','subway','run','dodge','slide'].includes(k)){
   hip.updateMatrix();let lowest=10;
   for(let {thigh,shin,foot} of sides){
    thigh.updateMatrix();shin.updateMatrix();foot.updateMatrix();
    let m=hip.matrix.clone().multiply(thigh.matrix).multiply(shin.matrix).multiply(foot.matrix).elements;
    const points=foot.children[0].geometry.attributes.position;
    for(let j=0;j<points.count;j++)lowest=min(lowest,m[1]*points.getX(j)+m[5]*points.getY(j)+m[9]*points.getZ(j)+m[13]);
   }
   hip.position.y-=lowest-(k==='run'?.114*sw*sw:0)
  }
  // Every pose is reached smoothly. No joint turns quicker than 36 radians a second, not even an arm that lets go of a roof.
  if(dt&&k!=='rail'){
   let f=Math.exp(-dt*28);
   joints.forEach((j,i)=>{const way=j.quaternion.angleTo(prev[i][1]);j.position.lerp(prev[i][0],f);j.quaternion.slerp(prev[i][1],max(f,way>0?1-36*dt/way:0))})
  }
 }
 // Stand on sloping ground: every foot keeps the height over the ground that pose() gave it over a level floor.
 // height(x,z) is the ground at a point beside the figure, relative to its root, or null. The hip gives way until both legs reach.
 // Corners of the sole, seen from the ankle.
 const sole26=[-.085,.085].flatMap(x=>[-.1,.2].map(z=>V(x,-.143,z)));
 // Vertical support of the baked shoe mesh including its ink rim.
 for(const s of sides){
  const points=s.foot.children[0].geometry.attributes.position;
  let low=Infinity;
  for(let i=0;i<points.count;i++)low=min(low,points.getY(i));
  s.soleDepth=-low
 }
 const up12=V(0,1,0),bed12=new T.Quaternion();let lying=0;
 // Rise from side a over the middle to side b. A kerb or a ridge lies on one side only and is no slope. A side without ground does not count.
 function rise12(a,y,b){
  let p=a==null||abs(a)>.36?null:y-a,q=b==null||abs(b)>.36?null:b-y;
  return p==null?q:q==null?p:p*q>0?abs(p)<abs(q)?p:q:0
 }
 // tail27: seconds after the landing pose in which the exact contact fades out again. It costs three times the ground queries, so it has to end.
 let previousAirY=null,releaseTime=Infinity,joined27=1;const tail27=.35;
 function footing12(p,dt,height){
  if(!height)return;
  // In the air a foot only gives way to a slope it would sink into, so it is in place when the figure lands.
  let able=p.ground&&!p.mode&&stands.has(p.k),near=able||!p.ground&&!p.mode,base=able?0:near?height(0,0):null,fade=dt?1-Math.exp(-dt*16):1,any=false,slide=p.k==='slide'&&p.ground&&!p.mode;
  // Sliding is one rigid pose: the whole figure turns into the slope.
  if(slide){
   let side=rise12(height(-.2,0),0,height(.2,0))||0,front=rise12(height(0,-.4),0,height(0,.4))||0;
   let goal=new T.Quaternion().setFromUnitVectors(up12,V(-side/.2,1,-front/.4).normalize());bed12.slerp(goal,lying?fade:1)
  }
  lying=mix(lying,Number(slide),fade);if(lying<.004)lying=0;
  hip.updateMatrix();
  // Fit the plane once. Reject ridges, ledges and holes before moving the visual rig.
  // Use time to impact at high descent speeds. The visual rig may anticipate
  // contact, but it never changes the character controller's position.
  const falling=!p.ground&&!p.mode&&p.k==='air'&&p.vy<=0;
  const estimated=previousAirY!=null&&dt>0?(previousAirY-p.y)/dt:0;
  const fell=previousAirY!=null;previousAirY=falling&&Number.isFinite(p.y)?p.y:null;
  const reach=clamp((p.vy<0?-p.vy:estimated)*.115,.36,1.15);
  const approach=falling&&base!=null&&base<.12&&base>-reach;
  // Blend out by elapsed time rather than a fixed number of rendered frames.
  const touchdown=able&&p.k==='land';
  const follow=able&&['idle','walk','run','sneak'].includes(p.k);
  // Whoever fell has turned the feet on the way down. After a pull-up or a ladder they join the slope within a tenth of a second.
  joined27=touchdown&&releaseTime>0?Number(fell):min(1,joined27+max(0,dt)*10);
  releaseTime=touchdown?0:follow?releaseTime+max(0,dt):Infinity;
  const release=follow&&releaseTime<tail27;
  let plane=null;
  if(!lying&&(approach||touchdown||release)){
   const a=height(-.1,0),b=height(.1,0),c=height(0,-.1),d=height(0,.1);
   if([a,b,c,d].every(Number.isFinite)&&abs(a+b-2*base)+abs(c+d-2*base)<.001){
    plane={dx:(b-a)*5,dz:(d-c)*5}
   }
  }
  const goals=sides.map(s=>{
   let {thigh,shin,foot}=s;thigh.updateMatrix();shin.updateMatrix();foot.updateMatrix();
   let m=hip.matrix.clone().multiply(thigh.matrix).multiply(shin.matrix).multiply(foot.matrix);
   // The knee keeps the direction it has in the pose.
   let knee=V(0,shin.position.y,0).applyQuaternion(thigh.quaternion).multiplyScalar(.5).add(V(0,-foot.position.y*.5,0).applyQuaternion(thigh.quaternion.clone().multiply(shin.quaternion)));
   let at=V().setFromMatrixPosition(m),turn=new T.Quaternion().setFromRotationMatrix(m),{x,z}=at;
   let y=near?height(x,z):null,half=near?height(x*.5,z*.5):null,a=near?height(x+.1,z):null,b=near?height(x-.1,z):null,c=near?height(x,z+.1):null,d=near?height(x,z-.1):null;
   // Over an edge the foot stays level.
   let ok=base!=null&&[y,half].every(v=>v!=null&&abs(v-base)<.36)&&abs(y-2*half+base)<.1,side=ok?rise12(b,y,a):null,front=ok?rise12(d,y,c):null;
   ok=side!=null&&front!=null;
   // need: the share of the way up that this foot has to take at once. The rest follows softly.
   let need=0;if(ok){
    for(const c of sole26){const q=c.clone().applyQuaternion(turn),up=y+side*10*q.x+front*10*q.z;if(up>.01)need=max(need,clamp((up-.01-at.y-q.y)/up))}
    if(able||need)s.ground12={y,tilt:V(-side*10,1,-front*10)}
   }
   ok&&=able;s.hold12=max(need,mix(s.hold12||0,Number(ok),fade));
   if(!s.ground12||s.hold12<.004){s.hold12=ok?s.hold12:0;return {at,turn,knee}}
   let g=s.ground12,n=g.tilt.clone(),steep=n.length();n.multiplyScalar(1/steep);
   at.y+=s.hold12*(g.y+.143*(steep-1));
   turn.premultiply(new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(up12,n),s.hold12));
   if(abs(g.y)>.002||steep>1.0005)any=true;
   return {at,turn,knee}
  });
  if(plane){
   // Both feet need continuous support. Do not snap the ankle across a ridge.
   const {dx,dz}=plane,normal=V(-dx,1,-dz),scale=normal.length();
   normal.multiplyScalar(1/scale);
   const tilt=new T.Quaternion().setFromUnitVectors(up12,normal);
   const w=approach?smooth(clamp(1+base/reach)):(release?1-smooth(clamp(releaseTime/.115)):1)*smooth(joined27);
   const support=goals.map(({at},i)=>{
    const {a,soleDepth}=sides[i];
    const x=at.x,z=mix(at.z,clamp(at.z,-.155,.155),w);
    const q=tilt.clone().multiply(new T.Quaternion().setFromAxisAngle(up12,.09*a));
    const h=dx*x+dz*z;
    for(const v of [V(),...sole26]){
     const u=v.clone().applyQuaternion(q),g=height(x+u.x,z+u.z);
     if(!Number.isFinite(g)||abs(g-(base+h+dx*u.x+dz*u.z))>.001)return null
    }
    return {q,z,y:h+soleDepth*scale}
   });
   if(support.every(Boolean)){
    goals.forEach(({turn,at},i)=>{
     const {q,z,y}=support[i];
     at.y=mix(at.y,y,w);at.z=z;turn.slerp(q,w)
    })
   }else plane=null
  }
  if(!any&&!lying&&!plane)return;
  planted={hip:[hip.position.clone(),hip.quaternion.clone()],legs:sides.map(s=>[s.thigh,s.shin,s.foot].map(j=>j.quaternion.clone()))};
  if(lying){let q=new T.Quaternion().slerp(bed12,lying);hip.position.applyQuaternion(q);hip.quaternion.premultiply(q);hip.updateMatrix();if(!any)return}
  let back=hip.matrix.clone().invert(),drop=0;
  sides.forEach((s,i)=>{
   let t=goals[i].leg=goals[i].at.clone().applyMatrix4(back).sub(s.thigh.position),L=(plane ? .997 : .9985)*(abs(s.shin.position.y)+abs(s.foot.position.y));
   drop=max(drop,-t.y-sqrt(max(0,L*L-t.x*t.x-t.z*t.z)))
  });
  drop*=1-lying;hip.position.y-=drop;hip.updateMatrix();
  sides.forEach((s,i)=>{
   let t=goals[i].leg;t.y+=drop;bend14(s.thigh,s.shin,abs(s.shin.position.y),abs(s.foot.position.y),-1,t.add(s.thigh.position),goals[i].knee,1);
   s.foot.quaternion.copy(hip.quaternion).multiply(s.thigh.quaternion).multiply(s.shin.quaternion).invert().multiply(goals[i].turn);
   if(lying)[s.thigh,s.shin,s.foot].forEach((j,n)=>j.quaternion.slerp(planted.legs[i][n],lying))
  })
  // The ink outline is part of the visible shoe. Project the plane into the
  // mesh's local space and scan all vertices without per-vertex ground queries.
  if(plane){
   const {dx,dz}=plane;
   let lift=-Infinity;
   for(const {thigh,shin,foot} of sides){
    thigh.updateMatrix();shin.updateMatrix();foot.updateMatrix();
    const shoe=foot.children[0];shoe.updateMatrix();
    const m=hip.matrix.clone().multiply(thigh.matrix).multiply(shin.matrix).multiply(foot.matrix).multiply(shoe.matrix);
    const e=m.elements,coef=i=>dx*e[i]+dz*e[i+2]-e[i+1];
    const x=coef(0),y=coef(4),z=coef(8),w=coef(12)+base;
    const attr=shoe.geometry.attributes.position;
    let best=-Infinity,index=0;
    for(let j=0;j<attr.count;j++){
     const h=x*attr.getX(j)+y*attr.getY(j)+z*attr.getZ(j)+w;
     if(h>best){best=h;index=j}
    }
    for(const p of [...sole26,V().fromBufferAttribute(attr,index)]){
     const v=p.clone().applyMatrix4(m),h=height(v.x,v.z),expected=base+dx*v.x+dz*v.z;
     if(!Number.isFinite(h)||abs(h-expected)>.001)return
    }
    lift=max(lift,best)
   }
   if(approach)hip.position.y+=clamp(lift,0,.125);
   else if(release)hip.position.y+=clamp(lift,0,.125)*smooth(joined27)*(1-smooth(clamp((releaseTime-.2)/(tail27-.2))));
   else if(abs(lift)<.12)hip.position.y+=lift*smooth(joined27)
  }
 }
 /**
  * Two bones to a target in the space of the parent: upper joint, lower joint, their lengths, bend (1 arm, -1 leg),
  * pole: where elbow or knee points. Out of reach, the limb stretches towards the target. Returns how far it falls short.
  */
 const axes14=new T.Matrix4();
 function bend14(upper,lower,l,m,bend,target,pole,w){
  let d=target.clone().sub(upper.position),full=d.length(),L=clamp(full,abs(l-m)+.03,(l+m)*.998),n=d.divideScalar(full||1);
  let c=clamp((l*l+L*L-m*m)/(2*l*L),-1,1),k=pole.clone().addScaledVector(n,-n.dot(pole)).normalize();
  let u=n.clone().multiplyScalar(c).addScaledVector(k,sqrt(1-c*c)),f=n.clone().multiplyScalar(L).addScaledVector(u,-l).divideScalar(m);
  let cosb=clamp(u.dot(f),-1,1),z=f.addScaledVector(u,-cosb);
  if(z.lengthSq()<1e-6)z.copy(k).multiplyScalar(-1).addScaledVector(u,k.dot(u));
  z.normalize().multiplyScalar(bend);u.multiplyScalar(-1);
  let q=new T.Quaternion().setFromRotationMatrix(axes14.makeBasis(u.clone().cross(z),u,z)),h=new T.Quaternion().setFromAxisAngle(V(1,0,0),-bend*Math.acos(cosb));
  if(w===1){upper.quaternion.copy(q);lower.quaternion.copy(h)}else{upper.quaternion.slerp(q,w);lower.quaternion.slerp(h,w)}
  return max(0,full-L)
 }
 // Palm to a point, both in the space of the figure's root. 32 mm lie between wrist and palm.
 function reach14(s,target,pole,w){
  if(!w)return 0;
  hip.updateMatrix();chest.updateMatrix();
  let back=hip.matrix.clone().multiply(chest.matrix).invert();
  return bend14(s.arm,s.elbow,.21,.252,1,target.clone().applyMatrix4(back),pole.clone().transformDirection(back),w)
 }
 /** Where the palm is and where its elbow points, in the space of the root. */
 function palm15(s){
  for(const j of [hip,chest,s.arm,s.elbow,s.hand])j.updateMatrix();
  const body=hip.matrix.clone().multiply(chest.matrix),upper=body.clone().multiply(s.arm.matrix),lower=upper.clone().multiply(s.elbow.matrix);
  const from=V().setFromMatrixPosition(upper),elbow=V().setFromMatrixPosition(lower);
  return {at:V(0,-.032,0).applyMatrix4(s.hand.matrix).applyMatrix4(lower),pole:elbow.sub(from)}
 }
 // Ankle to a point. sole: how far the toes point down, in the space of the root.
 function tread14(s,target,pole,sole,w,turn=0){
  if(!w)return 0;
  hip.updateMatrix();let back=hip.matrix.clone().invert();
  let short=bend14(s.thigh,s.shin,.292,.285,-1,target.clone().applyMatrix4(back),pole.clone().transformDirection(back),w);
  let flat=hip.quaternion.clone().multiply(s.thigh.quaternion).multiply(s.shin.quaternion).invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(sole,s.a*.12+turn,0,'YXZ')));
  if(w===1)s.foot.quaternion.copy(flat);else s.foot.quaternion.slerp(flat,w);
  return short
 }
 pose('idle',0);
 const all14=[hip,chest,head,...sides.flatMap(s=>[s.arm,s.elbow,s.hand,s.thigh,s.shin,s.foot])];
 const lift15=()=>{under15=all14.map(j=>[j,j.position.clone(),j.quaternion.clone()])};
 const figure={root,pose,footing12,joints,nozzle,mat,reach14,tread14,palm15,body14:{hip,chest,head,sides},joints14:all14,lift15,irises15:irises,sway14:{on:0},grip11:(p,dt)=>climb14(figure,p,dt)};
 return figure
}
