// Two editions of the red piece, plus the original blue robot wall.
const pieces=[
 {name:'Rot-Weiss',ratio:1536/517,cost:3,seconds:2.3,url:'#IMG3#',color:'#ff4963'},
 {name:'Roboter',ratio:1472/337,cost:4,seconds:2.6,url:'#IMG2#',color:'#26eaff'},
 {name:'Archiv',ratio:1451/488,url:'#IMG1#'}
];
function original(i){
 let a=pieces[i];
 if(!a.tex){
  let t=new T.TextureLoader().load(a.url);t.encoding=T.sRGBEncoding;t.anisotropy=4;a.tex=t
 }
 return a.tex
}
/** Unpack the big paintings while the menu is up. Otherwise the first look at each one would hold up a picture. */
async function warm13(){
 for(let i=0;i<pieces.length;i++)try{
  const t=original(i);while(!t.image?.complete)await new Promise(r=>setTimeout(r,60));
  await t.image.decode();if(!renderer.isCPU)renderer.initTexture(t)
 }catch{}
}
/** Send every picture of the city to the graphics chip while it is being built, not when a street is seen for the first time. */
function upload13(root,done=new Set()){
 if(renderer.isCPU)return;
 root.traverse(o=>{const t=o.material?.map;if(t?.image&&!done.has(t)&&t.image.complete!==false){done.add(t);renderer.initTexture(t)}})
}
// The moving edge changes both world position and UV. No texture upload per frame.
function reveal(m,t,dir=1){
 let geo=m.geometry,{position:p,uv}=geo.attributes,{width:w,heightSegments:n}=geo.parameters;
 if(m.userData.coverage===t&&m.userData.dir===dir)return;
 if(!geo.boundingSphere)geo.computeBoundingSphere();
 for(let j=0;j<=n;j++){
  let v=j/n,k=2*j,grain=(sin(91*j)+.54*cos(57*j))*min(.011,.048/w);
  let edge=t===1?1:clamp(t+min(1,t*14,(1-t)*14)*(grain-.053*(1-cos(v*PI*2+t*TAU*6))));
  let l=dir<0?1-edge:0,r=dir<0?1:edge;
  p.setX(k,(l-.5)*w);p.setX(k+1,(r-.5)*w);uv.setX(k,l);uv.setX(k+1,r)
 }
 p.needsUpdate=uv.needsUpdate=true;m.userData.coverage=t;m.userData.dir=dir
}
const sites=[[143,-1,'Kiosk 83'],[142,1,'Gelato'],[140,-1,'Atelier'],[137,1,'Bäckerei']];
// 160 lives since R27. A file still counts hp up to 100, so older versions can read it, and hp160 beside it holds the exact number.
// back: what one gets up with. low: from here on the bar warns, at night one hard fall would be the last.
const life27={full:160,back:128,low:55};
const old27=hp=>max(1,Math.round(hp*100/life27.full)),new27=hp=>max(1,Math.round(hp*life27.full/100));
const pack27=b=>({paint:b.paint,hp:old27(b.hp),boost:b.boost,hp160:b.hp});
/** The exact number counts only if it fits the old one. Without it, or if they disagree, the old one decides. */
const read27=b=>Number.isInteger(b.hp160)&&b.hp160>0&&b.hp160<=life27.full&&old27(b.hp160)===b.hp?b.hp160:new27(b.hp);
/** What is left after hitting the ground at v m/s: free up to 4 m, 12 lives at most. Trials and night jobs keep the share of R26: 17 or 34 of 100. */
function hurt27(hp,v,quick){
 if(quick)return v<14?hp:hp-4-Math.round(8*smooth(clamp((v-14)/14)));
 if(v<12.2)return hp;const left=old27(hp)-(v>16?34:17);return left>0?new27(left):0
}
let bag={hp:life27.full,paint:12,boost:0},drafts={},supply=[];
function sitePos(i){
 let [id,n,name]=sites[i],h=town.map.homes[id];
 return {id,n,name,x:h.x+n*(h.w/2+.202),y:h.Y+1.39,z:h.z,angle:n*PI/2,key:'Rolltor'+i,site:i}
}
function nearSite(x,z,y){
 for(let i=0;i<sites.length;i++){
  let a=sitePos(i),d=(x-a.x)*a.n;
  if(d>.025&&d<=2.55&&abs(z-a.z)<=5.25&&abs(y-a.y+1.55)<.6)return a
 }
}
function station(i){
 const a=sitePos(i);
 return [a.name,a.x+2.17*a.n,a.z,-a.angle]
}
function buildShutters(root,map,plane,texture){
 for(let [i,[id,n,name]] of sites.entries()){
  let h=map.homes[id],g=group(root,'Tor_'+i,h.x+n*h.w/2,h.Y,h.z);g.rotation.y=n*PI/2;
  let t=texture(1536,432,(c,w,b)=>{
   c.fillStyle='#211833';c.fillRect(0,0,w,b);
   let l=c.createLinearGradient(0,0,w,0);
   for(let [a,col] of [[0,'#34304e'],[.25,'#756385'],[.69,'#514d73'],[1,'#312946']])l.addColorStop(a,col);
   c.fillStyle=l;c.fillRect(18,34,w-36,b-45);
   for(let j=35;j<b-9;j+=12){c.fillStyle='#100f2266';c.fillRect(19,j,w-38,2);c.fillStyle='#ecdeff29';c.fillRect(19,j+2,w-38,2)}
   c.fillStyle=i%2?'#ff78b7':'#8df8ff';c.fillRect(32,14,391,4);c.fillRect(w-423,14,391,4);
   c.font='23px Display';c.textAlign='center';c.fillText(name.toUpperCase()+'     /     LIEFERUNG      0'+(i+1),w/2,25);
   c.fillStyle='#e6ddeb88';c.font='74px Display';c.fillText('0'+(i+1),w-121,148);
   c.lineWidth=3;c.strokeStyle='#ffe2ff69';c.strokeRect(68,79,132,72);
   c.font='38px Display';c.fillText('OPEN',134,127);
   c.fillStyle='#21192f';for(let x of [120,w-120])c.fillRect(x-34,b-46,68,11)
  });
  plane(g,t,11.58,3.03,0,1.39,.176).userData.receiver=true;
 }
}
function setupSupply(){
 let mat=new T.MeshBasicMaterial({vertexColors:true}),shade=0x17132b,chrome=0xd7e3ff;
 for(let i=0;i<sites.length;i++){
  let a=sitePos(i);
  for(let [type,u] of [['paint',-4.61],['burger',4.61],['energy',6.48]]){
   let x=a.x+a.n*1.95,z=a.z-u*a.n,y=townSurface(x,z,20).y;
   let g=group(town.root,'Kiosk_'+type,x,y+.54,z),m=batch(g,mat);
   function cyl(r,b,h,col,rt=r){m.part(new T.CylinderGeometry(rt,r,h,20),col,0,b,0)}
   if(type==='burger'){
    cyl(.269,-.127,.10,0xe68a30);cyl(.278,-.067,.065,0x622132);cyl(.291,-.018,.042,0xee402b);
    m.box(0,.018,0,.45,.033,.45,0xffd63a,0,.5);
    cyl(.294,.05,.039,0x7fdb35);cyl(.269,.112,.106,0xffa934,.23);cyl(.231,.178,.051,0xffc052,.152);
    for(let j=0;j<13;j++)m.box(.14*sin(j*12),.205,.115*cos(j*5),.04,.009,.016,0xffefd3,0,j)
   }else{
    let p=type==='paint';cyl(.145,0,.47,shade);cyl(.15,-.228,.04,chrome);cyl(.15,.217,.04,chrome);
    cyl(.146,.015,.338,p?0xea2876:0xffc427);
    if(p){cyl(.137,.264,.059,0xff3343,.086);cyl(.049,.324,.061,chrome);m.box(0,.325,.05,.03,.025,.02,shade)}
    else m.box(0,.242,.03,.065,.012,.11,shade);
    for(let s of [1,-1]){m.box(.018*s,.056,s*.148,.048,.145,.016,p?0xffffff:shade,-.55);m.box(-.011*s,-.05,s*.148,.048,.129,.016,p?0xffffff:shade,-.55);m.box(0,.004,s*.148,.097,.046,.017,p?0xffffff:shade)}
   }
   m.finish();supply.push({g,x,y,z,type,cool:0,site9:i})
  }
 }
}
/** What the pause menu lists as discoveries. */
const found16=['Farbe','Dächer','Einblick','Steg','Insel','Dachsprung','Aareschwumm','Drahtseil','Regenrohr','Schwungstange','Markise','Volltreffer'];
function supplyStep(p){
 if(p.race||!supply.length)return;
 bag.boost=max(0,bag.boost-H);
 for(let a of supply){
  if(a.cool){a.cool=max(0,a.cool-H);continue}
  if(p.mode||!p.ground||abs(p.y-a.y)>.43||hypot(p.x-a.x,-p.s-a.z)>.72)continue;
  let msg;
  if(a.type==='paint'&&bag.paint<12){bag.paint=12;msg='Spraydose  ·  Farbe voll'}
  if(a.type==='burger'&&bag.hp<life27.full){const plus=min(48,life27.full-bag.hp);msg='Burger  ·  +'+plus+' Leben';bag.hp+=plus}
  if(a.type==='energy'&&bag.boost<=0){bag.boost=10;msg='Energy  ·  10 s schneller und höher'}
  if(msg){a.cool=22;events('star');say(msg,1.55);saveInk()}
 }
}
/** quick: read before a way back to a safe place, that already ends a trial. */
function hardFall(v,quick=quick27(P)){
 if(P?.race?.id===2)return;
 const left=hurt27(bag.hp,v,quick),loss=bag.hp-left;if(!loss)return;
 bag.hp=left;
 if(bag.hp<=0){bag.hp=life27.back;returnSafe();say('Wieder auf den Beinen  ·  '+life27.back+' Leben',2)}
 else say('Harte Landung  ·  −'+loss+' Leben  ·  Burger am Tor',2);
 saveInk()
}
