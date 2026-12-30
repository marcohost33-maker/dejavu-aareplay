// Awnings. They catch a fall and throw the figure back up, always equally high, whatever the height it came from. With jump held or
// pressed at the right moment it goes higher, with low it stays. A bounce is no landing: nothing hurts,
// and cloth makes no noise a patrol would hear. Each one: house, east (1) or west (-1) wall, place along it. They sit above windows and never above a gate.
const cloths17def=[
 [143,1,0],[142,-1,0],[141,1,0],[140,1,0],[139,-1,0],[138,1,0],[135,-1,0],[134,1,0],
 [17,1,-5.67],[17,1,5.67],[30,1,-3.88],[35,1,1.94],[9,-1,1.93],[125,-1,2.3],[104,-1,2.22]
];
// in, out: height at the wall and at the front edge over the floor of the house. deep, wide: size. low, high: speed upwards. early: how long before a press counts.
const cloth17={in:3.02,out:2.62,deep:1.75,wide:3.5,low:10.3,high:13.1,early:.16};
let cloths17=[],clothArt17=[];
function layCloths17(m,put){
 cloths17=[];
 for(const [id,n,at] of cloths17def){
  const h=m.homes[id],o=cloth17,c={i:cloths17.length,h,n,x:h.x+n*(h.w+o.deep)/2,z:h.z+at,a:o.deep/2,b:o.wide/2,wall:h.x+n*h.w/2,Y:h.Y,cloth:true,dip:0,dv:0};
  cloths17.push(c);put(c,3)
 }
}
/** Height of the cloth above a point. */
const clothY17=(c,x)=>c.Y+mix(cloth17.in,cloth17.out,clamp((x-c.wall)*c.n/cloth17.deep));
/** A cloth that crosses this column of air: nobody climbs or jumps up through it. */
const cloth17in=(c,x,z,y,height,r)=>abs(x-c.x)<c.a+r&&abs(z-c.z)<c.b+r&&y<clothY17(c,x)-.3&&y+height>clothY17(c,x)-.05;
/** The awning hit from above. Called instead of a landing. Returns false when the figure is to stay on it. */
function bounce17(p,impact,low,hold){
 const c=town.near(p.x,-p.s).find(c=>c.cloth&&abs(p.x-c.x)<c.a+.02&&abs(-p.s-c.z)<c.b+.02&&abs(p.y-clothY17(c,p.x))<.5);if(!c)return false;
 c.dv=-min(7,1.6+impact*.45);
 if(low||impact<2.2)return false;
 const strong=hold||p.buffer>0||p.wish16>.5-cloth17.early,o=cloth17;
 p.vy=strong?o.high:o.low;p.buffer=0;p.coy=0;p.ground=false;p.wallT=0;p.launch=null;p.lift17=true;p.bounced17=(p.bounced17||0)+1;p.cloth17=true;
 // Aim just beyond the eave, only during a vertical launch. Walls still stop motion.
 p.eave17=abs(p.vx)<.05&&abs(p.v)<.05&&(p.x-c.wall)*c.n<.70 ? c.wall+.72*c.n : null;
 if(p.race?.id===2&&c.i===0)p.race.bounce=true;
 move('takeoff');events('bounce');visit('Markise');return true
}
function setupCloths17(){
 const root=group(town.root,'Markisen'),mat=relight13(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),'wall'),o=cloth17,ink=0x17112f;clothArt17=[];
 for(const c of cloths17){
  const g=group(root,'Markise'+c.i,c.wall,c.Y,c.z),sheet=group(g,'Tuch',0,o.in,0),m=batch(sheet,mat),n=9,tone=[[0xff5f7e,0xfff0d0],[0x2ec4c6,0xfff0d0],[0xffb52e,0x7a3fa8]][c.i%3],tilt=Math.atan2(o.in-o.out,o.deep),L=hypot(o.deep,o.in-o.out);
  g.rotation.y=c.n*PI/2;
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*o.wide/n,col=tone[j%2];
   m.part(new T.BoxGeometry(o.wide/n,.045,L),col,x,-(o.in-o.out)/2,o.deep/2,0,0,tilt);
   m.box(x,-(o.in-o.out)-.13,o.deep+.01,o.wide/n,.26,.03,col)
  }
  m.finish();
  const f=batch(g,mat);
  for(const s of [-1,1]){f.part(new T.BoxGeometry(.05,.05,L),ink,s*(o.wide/2+.03),(o.in+o.out)/2-.06,o.deep/2,0,0,tilt);f.part(new T.BoxGeometry(.045,.045,1.5),ink,s*(o.wide/2+.03),o.out-.42,.74,0,0,-.42)}
  f.box(0,o.in+.06,.06,o.wide+.16,.16,.14,ink);f.box(0,o.out-.02,o.deep-.02,o.wide+.1,.05,.05,ink);f.finish();
  clothArt17.push({c,g,sheet})
 }
}
/** The cloth gives way and swings out. */
function drawCloths17(dt){
 for(const {c,g,sheet} of clothArt17){
  g.visible=hypot(c.x-camera.position.x,c.z-camera.position.z)<120;if(!g.visible)continue;
  if(c.dv||c.dip){for(let left=min(dt,.1);left>0;){const h=min(left,1/240);left-=h;c.dv+=(-420*c.dip-11*c.dv)*h;c.dip+=c.dv*h}if(abs(c.dip)+abs(c.dv)*.05<.002)c.dip=c.dv=0;sheet.rotation.x=calm?0:-c.dip*1.1;sheet.position.y=cloth17.in+(calm?0:c.dip*.35)}
 }
}
