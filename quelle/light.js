// Evening light for the WebGL picture: sun shadows, street lamps, haze, sky, water and glow.
// Everything here works on display colours after the encoding step, the palette of the city stays the same.
// The CPU renderer never sees this file's shaders. Nothing in here changes a rule of the game.
const sunLow13=V(.236,.253,-1).normalize(),sunKey13=V(...sun17).normalize();
let effects='auto';
const light13={
 // three only sends its own cameraPosition to lit materials, a basic material would read 0,0,0.
 uEye:{value:V()},uTime:{value:0},uSun:{value:sunLow13},uKey:{value:sunKey13},uOn:{value:0},
 uShade:{value:null},uShadeM:{value:new T.Matrix4()},uShadeT:{value:new T.Vector2(1,1)},uShadeOn:{value:0},
 uBody:{value:new T.Vector4(1,1,1,0)},
 // Middle and half size of the house the camera stands in, see room13. Zero size: none.
 uCut:{value:new T.Vector4()},
 uSelf:{value:null},uSelfM:{value:new T.Matrix4()},uSelfOn:{value:0},
 uLamp:{value:Array.from({length:6},()=>new T.Vector4(0,-999,0,0))}
};
const skyGlsl13=`
float hash13(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float noise13(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash13(i),hash13(i+vec2(1.,0.)),f.x),mix(hash13(i+vec2(0.,1.)),hash13(i+vec2(1.,1.)),f.x),f.y);}
vec3 dusk13(vec3 n){
 float y=max(n.y,-.03),a=dot(normalize(n.xz+vec2(1e-5)),normalize(uSun.xz))*.5+.5,m=distance(n,uSun);
 vec3 low=mix(vec3(.56,.20,.66),vec3(1.,.42,.44),a*a),mid=mix(vec3(.33,.12,.58),vec3(.80,.13,.63),a),top=vec3(.085,.052,.27);
 vec3 c=mix(low,mid,smoothstep(-.03,.17,y));c=mix(c,vec3(.33,.085,.55),smoothstep(.10,.36,y));c=mix(c,top,smoothstep(.24,.78,y));
 return c+vec3(.42,.20,.06)*exp(-m*3.4);
}`;
const haze13=`vec3 n13=normalize(w13-uEye);vec3 air13=dusk13(vec3(n13.x,max(n13.y,.012),n13.z))*.93;`;
const skyShader13=`varying vec3 d;uniform float uTime;uniform vec3 uSun;${skyGlsl13}
void main(){
 vec3 n=normalize(d);float y=n.y,m=distance(n,uSun);vec3 c=dusk13(n);
 vec2 g=vec2(atan(n.x,n.z)*90.,y*100.);float r=hash13(floor(g)+7.);
 if(r>.958&&m>.13){vec2 f=fract(g)-.5;float s=smoothstep(.11,.02,length(f)),b=.35+.65*fract(r*517.);c+=s*b*smoothstep(.05,.3,y)*(.75+.25*sin(uTime*(1.+3.*b)+r*900.));}
 if(m<.107&&(y>.241||fract(y*95.)>.19)){float e=smoothstep(.107,.104,m);c=mix(c,mix(vec3(1.,.41,.37),vec3(1.,.985,.72),smoothstep(.12,.33,y)),e);}
 if(y>.015){
  vec2 p=n.xz/(y+.16)*1.25+vec2(uTime*.0035,0.);p.y*=2.1;
  float k=noise13(p)*.52+noise13(p*2.13+3.1)*.28+noise13(p*4.4-1.7)*.14+noise13(p*9.1)*.06;
  float body=smoothstep(.54,.70,k)*smoothstep(.015,.11,y)*(1.-smoothstep(.42,.72,y)),rim=smoothstep(.54,.60,k)-smoothstep(.60,.70,k);
  vec3 dark=mix(vec3(.30,.10,.46),vec3(.62,.16,.52),exp(-m*1.6)),lit=mix(vec3(.72,.28,.66),vec3(1.,.66,.46),exp(-m*1.7));
  c=mix(c,mix(dark,lit,clamp(rim*1.1+.12,0.,1.)),body*(m<.107?.55:.78));
 }
 gl_FragColor=vec4(c,1.);
}`;
const surfaceGlsl13=`varying vec3 w13;varying float f13;uniform float uTime,uOn,uShadeOn,uSelfOn;uniform vec3 uSun,uKey,uEye;uniform sampler2D uShade,uSelf;uniform mat4 uShadeM,uSelfM;uniform vec2 uShadeT;uniform vec4 uLamp[6];
${skyGlsl13}
float tap13(vec2 p,float z){return step(z,texture2D(uShade,p).r);}
float sun13(vec3 w,vec3 N){
 float lit=1.;
 if(uShadeOn>.5){
  vec3 q=(uShadeM*vec4(w+N*.07,1.)).xyz;vec2 e=abs(q.xy-.5)*2.;float edge=max(e.x,e.y);
  if(edge<1.&&q.z<1.){
   // Nine samples with the weights of a quadratic spline. Two or four show every step of the map along a straight edge.
   float z=q.z-.0011,t=uShadeT.y,v=0.;vec2 s=q.xy*uShadeT.x,b=floor(s)+.5,f=s-b;
   vec3 X=vec3(.5*(.5-f.x)*(.5-f.x),.75-f.x*f.x,.5*(.5+f.x)*(.5+f.x)),Y=vec3(.5*(.5-f.y)*(.5-f.y),.75-f.y*f.y,.5*(.5+f.y)*(.5+f.y));
   for(int i=0;i<3;i++)for(int k=0;k<3;k++)v+=X[i]*Y[k]*tap13((b+vec2(float(i-1),float(k-1)))*t,z);
   lit=mix(v,1.,smoothstep(.86,1.,edge));
  }
 }
 if(uSelfOn>.5){
  vec3 q=(uSelfM*vec4(w,1.)).xyz;
  if(all(greaterThan(q,vec3(0.)))&&all(lessThan(q,vec3(1.)))){
   float v=0.;for(int i=0;i<4;i++){vec2 o=vec2(i==1||i==3?1.:-1.,i>1?1.:-1.)*.0028;v+=step(q.z-.004,texture2D(uSelf,q.xy+o).r);}
   lit=min(lit,v*.25);
  }
 }
 return lit;
}`;
/** Room a house takes with its eaves, .7 on every side. The balcony of some houses reaches 1.5 to the front. */
function room4of13(h){return [h.x,h.z+(h.edge?.4:0),h.w/2+.78,h.d/2+(h.edge?1.2:.78)]}
/**
 * Marks what goes away together with a house: 1000 on top of the attribute foot. Only whole triangles count.
 * A path or a terrace that merely reaches into the room of a house stays, all of it, or it would hang half drawn before the figure.
 */
function own13(root){
 const c=V(),inside=(h,x,z)=>{const [X,Z,a,b]=room4of13(h);return abs(x-X)<a&&abs(z-Z)<b};
 const house=(x,z)=>town.near(x,z).find(h=>h.solid&&inside(h,x,z));
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
  if(!o.isMesh||!o.material.userData?.house13)return;
  const g=o.geometry,p=g.attributes.position.array,n=p.length/3,f=g.attributes.foot?.array;
  if(g.userData.own13)return;g.userData.own13=true;
  if(!f){
   // A sign, a lamp, a gate or a painting goes as a whole.
   g.computeBoundingBox();g.boundingBox.getCenter(c).applyMatrix4(o.matrixWorld);
   g.setAttribute('foot',new T.Float32BufferAttribute(new Float32Array(n).fill(house(c.x,c.z)?1000:0),1));return
  }
  for(let i=0;i<n;i+=3){
   const k=3*i,h=f[i]<500&&house(p[k],p[k+2]);
   if(h&&inside(h,p[k+3],p[k+5])&&inside(h,p[k+6],p[k+8]))f[i]=f[i+1]=f[i+2]=f[i]+1000
  }
  g.attributes.foot.needsUpdate=true
 })
}
// Moves every corner of that house in front of the near plane. No discard, so tiled phone chips keep their early depth test.
function leave13(s){
 s.uniforms.uCut=light13.uCut;
 s.vertexShader='attribute float foot;uniform vec4 uCut;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nif(foot>500.){vec2 q=abs((modelMatrix*vec4(transformed,1.)).xz-uCut.xy);if(q.x<uCut.z&&q.y<uCut.w)gl_Position.z=-2.*gl_Position.w;}')
}
/** For pictures and lamps on a wall that keep their own colours. */
function house13(mat){mat.userData.house13=true;mat.onBeforeCompile=leave13;mat.customProgramCacheKey=()=>'h13';return mat}
/** kind: wall, land, road, water, mark. The colour of the material stays the base of everything. */
function relight13(mat,kind){
 mat.customProgramCacheKey=()=>'r13'+kind;const house=kind==='wall'||kind==='mark';mat.userData.house13=house;
 mat.onBeforeCompile=(s,r)=>{
  if(house)leave13(s);
  // WebGL 1 lacks what this needs. There the plain colours stay.
  if(!r.capabilities.isWebGL2)return;
  Object.assign(s.uniforms,light13);
  s.vertexShader=(house?'':'attribute float foot;')+'varying vec3 w13;varying float f13;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nw13=(modelMatrix*vec4(transformed,1.)).xyz;f13=foot>500.?foot-1000.:foot;');
  s.fragmentShader=surfaceGlsl13+s.fragmentShader.replace('#include <fog_fragment>',`
  if(uOn<.5){
   #include <fog_fragment>
  }else{
   // Neon is bright and coloured. Pale wood and white paint are not, they need light like everything else.
   vec3 c=gl_FragColor.rgb;float peak=max(c.r,max(c.g,c.b)),neon=smoothstep(.90,.97,peak)*smoothstep(.30,.45,peak-min(c.r,min(c.g,c.b)));${haze13}
   vec3 N=normalize(cross(dFdx(w13),dFdy(w13)));if(dot(N,n13)>0.)N=-N;
   float near=exp(-vFogDepth*.055);
   ${{land:`
   float big=noise13(w13.xz*.043)*.6+noise13(w13.xz*.13+9.)*.4;c*=mix(vec3(.80,.90,1.02),vec3(1.20,1.10,.86),big);
   float fine=noise13(w13.xz*7.)*.55+noise13(w13.xz*19.)*.45;c*=1.+(fine-.5)*.42*near;`,
   road:`
   float fine=noise13(w13.xz*23.)*.6+noise13(w13.xz*61.)*.4;c*=1.+(fine-.5)*.34*near;
   float wet=smoothstep(.56,.70,noise13(w13.xz*.19+3.)*.7+noise13(w13.xz*.71)*.3)*step(.8,N.y);
   vec3 R=reflect(n13,normalize(vec3((fine-.5)*.045,1.,(fine-.5)*.045)));
   c=mix(c*(1.-.30*wet),dusk13(vec3(R.x,abs(R.y),R.z)),wet*(.10+.62*pow(1.-abs(dot(n13,vec3(0.,1.,0.))),4.)));`,
   water:'',wall:'',mark:''}[kind]}
   ${kind==='water'?`
   vec2 p=w13.xz;float t=uTime;vec2 g=vec2(0.);
   g+=vec2(.9,.4)*cos(dot(p,vec2(.9,.4))*1.3+t*1.1)*.055;g+=vec2(-.5,.85)*cos(dot(p,vec2(-.5,.85))*2.3+t*1.55)*.05;
   g+=(vec2(noise13(p*1.7+vec2(t*.5,-t*.8)),noise13(p*1.7+vec2(41.-t*.6,t*.45)))-.5)*.24*exp(-vFogDepth*.02);
   vec3 W=normalize(vec3(-g.x,1.,-g.y)),R=reflect(n13,W);R.y=abs(R.y);
   float F=.10+.86*pow(1.-clamp(dot(-n13,W),0.,1.),3.2);
   vec3 deep=mix(vec3(.045,.10,.27),c,.34);
   c=mix(deep,dusk13(R),F);
   float spark=pow(max(dot(R,uSun),0.),170.)+.35*pow(max(dot(R,uSun),0.),28.);c+=vec3(1.,.66,.36)*spark;
   if(f13>.5){float shore=f13-1.,foam=smoothstep(.95,.25,shore+.45*sin(p.y*.7+t*.8)+.5*noise13(p*2.6+t*.3));c=mix(c,vec3(.80,.86,1.),foam*.55);}
   for(int i=0;i<6;i++){vec3 l=uLamp[i].xyz-w13;vec3 m=normalize(l);float a=max(dot(R,m),0.);c+=vec3(1.,.66,.30)*pow(a,90.)*uLamp[i].w*.8;}
   `:`
   if(N.y>.8)c*=1.+((noise13(w13.xz*9.)*.55+noise13(w13.xz*27.)*.45)-.5)*.30*near;
   float glow=f13<-.5?1.:neon*${kind==='wall'?'1.':'0.'};
   float key=dot(N,uKey),face=smoothstep(.02,.30,key),lit=face>0.?sun13(w13,N):0.;
   vec3 shade=N.y>.7?vec3(.70,.66,.88):vec3(.86,.82,.98),warm=vec3(1.30,1.08,.90);
   vec3 tone=mix(vec3(${kind==='wall'||kind==='mark'?'1.02,.98,1.05':'.80,.78,.95'}),mix(shade,warm,lit),face);
   ${kind==='wall'?`if(f13>.5){float h=w13.y-(f13-100.);tone*=mix(.58,1.,smoothstep(-.15,1.25,h));}`:''}
   vec3 lamp=vec3(0.);
   for(int i=0;i<6;i++){
    vec3 l=uLamp[i].xyz-w13;float q=length(l),a=clamp(1.-q/12.5,0.,1.);
    lamp+=vec3(1.05,.72,.36)*a*a*(.35+.65*max(dot(N,l/q),0.))*uLamp[i].w;
   }
   vec3 b=c*tone+(c*.95+.055)*lamp*1.25;float top=max(b.r,max(b.g,b.b));
   // Sunlit wood and plaster stay below the threshold of the glow.
   if(top>.66)b*=(.66+.22*(1.-exp(-(top-.66)/.30)))/top;
   c=mix(b,c,glow);
   `}
   float fog=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*1.0);
   gl_FragColor.rgb=mix(c,air13,fog*.96);
  }`)
 };
 return mat
}
/** Sky dome shared by the course and the city. */
function dome13(){
 return new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:light13,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyShader13})
}

// Shadows. The city stands still: its map is drawn once and again only after about ten metres. The figure has a small map of its own.
const shades13={city:null,self:null,cam:new T.OrthographicCamera(-1,1,1,-1,1,260),own:new T.OrthographicCamera(-1.55,1.55,1.55,-1.55,1,40),at:null,old:null,flat:null,bias:new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)};
function depthTarget13(size){
 const t=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false});
 t.depthTexture=new T.DepthTexture(size,size,T.UnsignedIntType);return t
}
function lay13(cam,center,back){
 cam.position.copy(center).addScaledVector(sunKey13,back);cam.up.set(0,1,0);cam.lookAt(center);cam.updateMatrixWorld();cam.updateProjectionMatrix()
}
function matrix13(cam,to){to.multiplyMatrices(shades13.bias,cam.projectionMatrix).multiply(cam.matrixWorldInverse)}
function depth13(target,cam){
 const s=shades13;s.flat??=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,fog:false});
 const auto=scene.matrixWorldAutoUpdate;scene.matrixWorldAutoUpdate=false;scene.overrideMaterial=s.flat;
 renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null);
 scene.overrideMaterial=null;scene.matrixWorldAutoUpdate=auto
}
/** Before the picture: refresh what moved. */
function shadows13(){
 const s=shades13,on=(probe13.busy?probe13.level:level13())>0&&free&&!!town;light13.uOn.value=on?1:0;
 // Forget the place as well. Otherwise the same spot would stay without shadows after a night run.
 if(!on){light13.uShadeOn.value=light13.uSelfOn.value=light13.uBody.value.w=0;s.at=null;return}
 light13.uTime.value=calm?0:clock;light13.uEye.value.copy(camera.position);
 scene.updateMatrixWorld();
 const reach=mobile?36:48,size=mobile?1024:2048;
 if(!s.city||s.city.width!==size){s.city?.dispose();s.city=depthTarget13(size);s.at=null;light13.uShade.value=s.city.depthTexture;light13.uShadeT.value.set(size,1/size)}
 let c=V(P.x,P.y,-P.s);
 if(!s.at||s.at.distanceTo(c)>reach*.22||s.count!==town.root.children.length){
  s.cam.left=s.cam.bottom=-reach;s.cam.right=s.cam.top=reach;s.cam.layers.set(3);
  lay13(s.cam,c,120);
  // Whole texels only, otherwise the edges crawl from one map to the next.
  let q=c.clone().applyMatrix4(s.cam.matrixWorldInverse),step=2*reach/size,right=V().setFromMatrixColumn(s.cam.matrixWorld,0),up=V().setFromMatrixColumn(s.cam.matrixWorld,1);
  let a=c.dot(right),b=c.dot(up);
  c.addScaledVector(right,Math.round(a/step)*step-a).addScaledVector(up,Math.round(b/step)*step-b);lay13(s.cam,c,120);
  const hidden=town.reveal13(c.x,c.z,reach*1.5);
  depth13(s.city,s.cam);for(let o of hidden)o.visible=false;
  matrix13(s.cam,light13.uShadeM.value);s.at=V(P.x,P.y,-P.s);s.count=town.root.children.length;light13.uShadeOn.value=1
 }
 if(actor.root.visible){
  if(!s.self){s.self=depthTarget13(mobile?256:512);light13.uSelf.value=s.self.depthTexture;s.own.layers.set(4);actor.root.traverse(o=>{if(o.isMesh)o.layers.enable(4)})}
  lay13(s.own,V(P.x,P.y+.95,-P.s),6);depth13(s.self,s.own);matrix13(s.own,light13.uSelfM.value);light13.uSelfOn.value=1
 }else light13.uSelfOn.value=0;
 // How much sun reaches the figure: a short walk towards it, a few times a second.
 if(!s.next||clock>s.next||clock<s.next-1){
  s.next=clock+.12;s.want=1;
  for(let l=.7;l<30;l+=.7+l*.05){let q=V(P.x,P.y+1.1,-P.s).addScaledVector(sunKey13,l);if(blockTown(q.x,q.z,q.y,.1,.05,true)){s.want=0;break}}
 }
 s.lit=mix(s.lit??s.want,s.want,.08);light13.uBody.value.set(mix(.80,1.10,s.lit),mix(.80,1.0,s.lit),mix(.96,.94,s.lit),1);
 // The six nearest lamps.
 let list=town.lampPosts.filter(l=>!l[3]).map(([x,z])=>[hypot(x-P.x,z+P.s),x,z]).sort((a,b)=>a[0]-b[0]);
 light13.uLamp.value.forEach((v,i)=>{let l=list[i];if(!l)return;v.set(l[1],town.map.ground(l[1],l[2])+3.75,l[2],clamp((58-l[0])/14))})
}

// Glow: a small blurred copy of the brightest colours is added to the finished picture. The same pass darkens the corners a little.
const glow13={ready:false,size:[0,0]};
function buildGlow13(){
 const g=glow13;g.scene=new T.Scene();g.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const pass=(uniforms,fragmentShader,extra={})=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fragmentShader,...extra});
 g.pick=pass({t:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 p;
 vec3 b(vec2 o){vec3 c=texture2D(t,u+o*p).rgb;float m=max(c.r,max(c.g,c.b)),l=min(c.r,min(c.g,c.b));return c*smoothstep(.80,1.,m)*(.35+.65*smoothstep(.15,.7,m-l));}
 void main(){gl_FragColor=vec4((b(vec2(-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.)))*.25,1.);}`);
 g.blur=pass({t:{value:null},p:{value:new T.Vector2()}},`uniform sampler2D t;uniform vec2 p;
 void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
 g.add=pass({a:{value:null},b:{value:null},k:{value:.5}},`uniform sampler2D a,b;uniform float k;
 void main(){vec2 v=u-.5;float e=1.-dot(v,v)*.34;gl_FragColor=vec4((texture2D(a,u).rgb*.55+texture2D(b,u).rgb*.75)*k,e);}`,
 {transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
 g.quad=new T.Mesh(new T.PlaneGeometry(2,2),g.pick);g.quad.frustumCulled=false;g.scene.add(g.quad);g.ready=true
}
function glowPass13(){
 const g=glow13,cv=renderer.domElement,W=cv.width,H2=cv.height;
 if(!g.ready)buildGlow13();
 if(g.size[0]!==W||g.size[1]!==H2){
  g.copy?.dispose();for(let k of ['a','b','c','d'])g[k]?.dispose();
  g.copy=new T.FramebufferTexture(W,H2,T.RGBAFormat);g.copy.minFilter=g.copy.magFilter=T.LinearFilter;
  const rt=n=>new T.WebGLRenderTarget(max(1,W/n|0),max(1,H2/n|0),{depthBuffer:false,generateMipmaps:false});
  g.a=rt(4);g.b=rt(4);g.c=rt(12);g.d=rt(12);g.size=[W,H2]
 }
 const run=(mat,to,set)=>{set(mat.uniforms);g.quad.material=mat;renderer.setRenderTarget(to);renderer.render(g.scene,g.cam)};
 renderer.copyFramebufferToTexture(new T.Vector2(0,0),g.copy);
 const clear=renderer.autoClear;renderer.autoClear=false;
 run(g.pick,g.a,u=>{u.t.value=g.copy;u.p.value.set(1/W,1/H2)});
 run(g.blur,g.b,u=>{u.t.value=g.a.texture;u.p.value.set(1/g.a.width,0)});run(g.blur,g.a,u=>{u.t.value=g.b.texture;u.p.value.set(0,1/g.a.height)});
 run(g.blur,g.c,u=>{u.t.value=g.a.texture;u.p.value.set(1/g.c.width,0)});run(g.blur,g.d,u=>{u.t.value=g.c.texture;u.p.value.set(0,1/g.c.height)});
 run(g.add,null,u=>{u.a.value=g.a.texture;u.b.value=g.d.texture;u.k.value=free?.62:.8});
 renderer.setRenderTarget(null);renderer.autoClear=clear
}
/** Leave out the house in front of the camera. Its shadow stays, the sun does not care where the camera is. */
function hide13(){
 const h=free&&town?town.hide:null,c=light13.uCut.value;
 if(h)c.set(...room4of13(h));else c.set(0,0,0,0)
}
/** One picture of the world. The only place that calls the renderer for the game view. */
function paint13(){
 hide13();
 if(renderer.isCPU){renderer.render(scene,camera);return}
 const play=mode==='game'||mode==='place'||probe13.busy,level=probe13.busy?probe13.level:level13();
 shadows13();renderer.render(scene,camera);
 if(level>1&&play)glowPass13()
}

// Sports field and gardens. Flat paint and small plants only, the ground and every obstacle stay as they were.
function places13(emit,map,pad){
 const v=[],X=256,Z=-262,Y=map.terrain(X,Z)+.194,white=[.93,.90,.98];
 const flat=(x0,z0,x1,z1,c,y=Y)=>pad(v,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);
 for(let i=0;i<10;i++)flat(X-45+i*9,Z-24.4,X-36+i*9,Z+24.4,i%2?[.30,.50,.27]:[.24,.43,.24],Y-.014);
 const line=(x0,z0,x1,z1,w=.13)=>{let a=Math.atan2(z1-z0,x1-x0),s=sin(a)*w/2,c=cos(a)*w/2;pad(v,[x0+s,Y,z0-c],[x1+s,Y,z1-c],[x1-s,Y,z1+c],[x0-s,Y,z0+c],white)};
 const frame=(x0,z0,x1,z1)=>{line(x0,z0,x1,z0);line(x1,z0,x1,z1);line(x1,z1,x0,z1);line(x0,z1,x0,z0)};
 frame(X-42,Z-22,X+42,Z+22);line(X,Z-22,X,Z+22);
 for(let i=0;i<40;i++){let a=i/40*TAU,b=(i+1)/40*TAU;line(X+7*cos(a),Z+7*sin(a),X+7*cos(b),Z+7*sin(b))}
 for(let s of [-1,1]){frame(X+s*42,Z-11,X+s*30,Z+11);frame(X+s*42,Z-5,X+s*37.5,Z+5);flat(X+s*33.6-.14,Z-.14,X+s*33.6+.14,Z+.14,white)}
 // Lanes around the field.
 for(let r=1;r<4;r++)for(let s of [-1,1]){line(X-51,Z+s*(25.4+r*1.35),X+51,Z+s*(25.4+r*1.35),.07);line(X+s*(46+r*2.1),Z-29,X+s*(46+r*2.1),Z+29,.07)}
 emit('sport',v);
 const p=[],leaf=[[.36,.62,.28],[.50,.68,.30],[.52,.28,.58],[.70,.34,.24],[.30,.55,.40]];
 for(let i=0;i<9;i++)for(let j=0;j<6;j++){
  let x=-290+i*16,z=203+j*17,y=map.terrain(x,z)+.15,kind=(i*5+j*3)%5,c=leaf[kind];
  for(let q=0;q<5;q++)for(let k=0;k<12;k++){
   let n=i*7919+j*911+q*131+k*17;if(map.rand(n)<.13)continue;
   let a=x-3+q*1.5+(map.rand(n+1)-.5)*.16,b=z-4.6+k*.82,h=(kind===3?.62:kind===4?.40:.25)*(.7+.6*map.rand(n+2)),w=kind===3?.17:.24,t=map.rand(n+3)*TAU;
   for(let u=0;u<4;u++){let d=t+u*TAU/4,e=d+TAU/4,l=.82+.3*map.rand(n+u);
    p.push(a+w*cos(e),y,b+w*sin(e),.6*cos(d+.8),.7,.6*sin(d+.8),c[0]*l,c[1]*l,c[2]*l,a+w*cos(d),y,b+w*sin(d),.6*cos(d+.8),.7,.6*sin(d+.8),c[0]*l,c[1]*l,c[2]*l,a,y+h,b,.6*cos(d+.8),.7,.6*sin(d+.8),c[0]*l,c[1]*l,c[2]*l)}
  }
 }
 emit('wood',p)
}
