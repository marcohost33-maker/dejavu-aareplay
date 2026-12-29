// Optional courier contract. No saved locations or patrol logs.
let night=null,nightSet=null;
const jobs10=[{x:-128.6,z:83,name:'Nia'},{x:-118.04,z:83,name:'Kioskdach'},{x:-110.1,z:58,name:'Leo'}];
const bench10={x:-118,z:70.5,w:4.3,d:.64};
function patrol10(role,x,z,X,Z,range,half){
 return {role,x,z,ax:x,az:z,bx:X,bz:Z,side:1,range,half,angle:Math.atan2(X-x,Z-z),level:0,phase:0,watch:0,seen:false,heard:false,wait:0}
}
function officers10(){return [patrol10('Security',-130,73,-121,73,10.8,.86),patrol10('Polizei',-105.8,63,-105.8,73,12,.89)]}
function clearSight10(x,y,z,X,Y,Z){
 let n=Math.ceil(hypot(X-x,Z-z,Y-y)/.24);
 for(let j=1;j<n;j++){
  let t=j/n;if(blockTown(mix(x,X,t),mix(z,Z,t),mix(y,Y,t),.035,.025,true))return false
 }
 return true
}
function angle10(a){return Math.atan2(sin(a),cos(a))}
/** How far the figure is heard, in metres. */
function loud10(p){
 let speed=hypot(p.vx,p.v);
 return (typeof writing!=='undefined'&&writing)||p.mode==='ink'||p.k==='vault'||p.slide&&!p.hush?6.8:p.hush?p.land>.06?2:.65:p.land>.06?5.9:!p.ground?0:p.low?.65:speed>6?8.2:speed>1?2:0
}
function sense10(g,p,dt){
 let tx=p.x,tz=-p.s,dx=tx-g.x,dz=tz-g.z,d=hypot(dx,dz),head=town.map.ground(g.x,g.z)+1.64;
 let delta=angle10(Math.atan2(dx,dz)-g.angle);
 let low=p.low&&d>2.5,eye=p.y+(p.low?1.05:1.53),r=hypot(d,eye-head);
 let range=(g.range+(g.seen?1.4:0))*(low?.525:1);
 let fov=r<range&&(abs(delta)<g.half||d<1.35)&&abs(eye-head)<1.6+.72*d;
 let loud=loud10(p);
 let clear=(fov||r<loud)&&clearSight10(g.x,head,g.z,tx,eye,tz);
 g.seen=!!(fov&&clear);g.heard=!!(loud&&r<loud*(clear?1:.28));
 if(g.seen||g.heard){
  g.watch=g.seen?1.9:1.12;
  let gain=g.seen?(low?.225:.82)*(1.38-.62*r/range):.46;
  g.level=g.seen?min(1,g.level+dt*gain):max(g.level,min(.40,g.level+dt*gain))
 }else{
  g.watch=max(0,g.watch-dt);g.level=max(0,g.level-dt*(g.watch?.14:.5))
 }
 // Pursuit knows only a sensed position. A breadcrumb stack leads back around obstructions.
 if(g.seen||g.heard){
  g.lastX=tx;g.lastZ=tz;
  if(g.level>=.19&&!g.path){g.path=[];g.budget=4.2;g.wait=0}
  if(g.seen||g.for12&&hypot(tx-g.for12.x,tz-g.for12.z)>.8)g.way=g.look=g.for12=null
 }
 g.walk=false;
 let X=g.side>0?g.bx:g.ax,Z=g.side>0?g.bz:g.az;
 let investigate=g.watch>0&&g.path!=null,back=!g.watch&&g.path?.length;
 if(!g.watch&&g.path&&!back){g.path=null;g.wait=.28}
 if(g.watch){X=g.lastX;Z=g.lastZ}
 else if(back){let p=g.path.at(-1);X=p.x;Z=p.z}
 if(investigate&&!g.seen)detour10(g);
 // On a detour the next corner leads, the last trace still decides when the search is over.
 let there=hypot(X-g.x,Z-g.z);
 if(investigate&&g.way){
  while(g.way.length>1&&hypot(g.way[0].x-g.x,g.way[0].z-g.z)<.12)g.way.shift();
  X=g.way[0].x;Z=g.way[0].z
 }
 let D=hypot(X-g.x,Z-g.z),angle=Math.atan2(X-g.x,Z-g.z);
 let turn=angle10(angle-g.angle);
 g.angle+=clamp(turn,-3.22*dt,3.22*dt);
 g.state=g.watch?(investigate?(g.seen?'follow':'search'):'look'):back?'return':'patrol';
 if(g.watch&&!investigate||abs(turn)>.27)return;
 if(investigate&&(g.budget<=0||there<1.25||g.path.length>=64))return;
 if(!back&&!investigate){
  if(g.wait>0){g.wait=max(0,g.wait-dt);return}
  if(D<.14){g.side*=-1;g.wait=.72;return}
 }
 let travel=min(D,dt*(investigate?(g.seen?1.92:1.28):back?2.0:1.42),investigate?g.budget:Infinity);
 let f=travel/max(.00001,D),x=mix(g.x,X,f),z=mix(g.z,Z,f);
 if(!walk9(x,z,.275)){
  if(!investigate&&!back)g.side*=-1;
  return
 }
 if(investigate){g.path.push({x:g.x,z:g.z});g.budget=max(0,g.budget-travel)}
 if(back&&D<=travel+.00001)g.path.pop();
 g.x=x;g.z=z;g.phase+=travel*4.94;g.walk=travel>.00001;
}
// Contact is lost and a house or wall stands between the patrol and the last trace: go around it. The search runs a little per
// thought and knows only that trace. Time and distance of a search stay as they were. No way within twelve metres: straight on.
function detour10(g){
 if(g.way||g.look===false)return;
 if(!g.look){
  if(segment9({x:g.x,z:g.z},{x:g.lastX,z:g.lastZ},.275)){g.for12={x:g.lastX,z:g.lastZ};g.look=false;return}
  // The figure may have hugged a wall. A patrol needs more room, so it heads for free ground beside the trace.
  let to=g.for12={x:g.lastX,z:g.lastZ},near=[to];
  for(let r of [.45,.9])for(let j=0;j<8;j++)near.push({x:to.x+r*sin(j*PI/4),z:to.z+r*cos(j*PI/4)});
  near=near.filter(q=>walk9(q.x,q.z,.44)&&segment9(q,to,.2)).sort((a,b)=>dist9(a,to)-dist9(b,to))[0];
  if(!near){g.look=false;return}
  g.look={search:street9({x:g.x,z:g.z},near),left:16}
 }
 let s=g.look.search.next(),way=s.value;
 if(!s.done){if(!--g.look.left)g.look=false;return}
 g.look=false;
 if(way&&way.reduce((n,p,i)=>i?n+dist9(p,way[i-1]):0,0)<12)g.way=way.slice(1)
}
// Nia recommends a route. Mission validation always uses the real destination.
let assist11=true;
const legs11=[
 {x:-118,z:71.8,name:'Dachrand',tip:'Nia · Gerade über den First'},
 {x:-118,z:69.1,name:'Bank',tip:'Nia · Sprint + Sprung über die Bank'},
 {x:-114.4,z:68.45,name:'Ecke',tip:'Nia · Rechts um die Ecke'},
 {x:-111,z:68.4,name:'Mauer',tip:'Nia · Im Sprint über die Mauer'},
 {x:-110.2,z:58,name:'Leo',tip:'Nia · Leise zum grünen Ziel'}
];
function waypoint11(){
 if(!assist11||night.step!==2)return jobs10[night.step];
 let z=-P.s;
 if(P.x>-111.85&&z<72)return legs11[4];
 if(P.surface==='Dach'&&abs(P.x+118)<7&&abs(z-83)<9&&P.y>town.map.ground(P.x,z)+3)return legs11[0];
 if(z>70.5&&abs(P.x+118)<3.5)return legs11[1];
 if(z<=70.5&&z>66.9&&P.x< -113.35)return legs11[P.x< -115.05?2:3];
 return jobs10[2]
}
function guidance11(){
 let g=night.guards.reduce((a,b)=>b.level>a.level?b:a);
 if(P.mode==='hang')return 'Seitwärts hangeln · Vorwärts hoch';
 if(P.mode==='climb'||P.mode==='pull')return 'Vorwärts halten · Hochziehen';
 if(P.mode==='vault')return 'Schwung mitnehmen';
 if(night.step===0)return 'Zur pinken Kurierin';
 if(night.step===1)return P.surface==='Dach'?'Mappe auf dem First':'Zur Kioskwand + Sprung';
 if(!P.ground&&P.vy< -2)return P.vy< -11?'Jetzt Tief / C zum Abfedern':'Landung vorbereiten';
 if(assist11&&P.surface==='Dach'&&waypoint11()===legs11[0]&&-P.s<78){
  let a=night.guards[0];return a.x> -124?'Nia · Warte auf dem Dach':'Nia · Wache weiter weg · Landung mit Tief'
 }
 if(g.level>.56)return g.seen?'Sichtkontakt · Hinter die Ecke!':'Leise bleiben · Streife sucht';
 return waypoint11().tip||'Leise zu Leo bei Gelato'
}
function start10(){
 leave10();enterTown(10,true);clearTrail();
 night={step:0,ticks:0,caught:0,guards:officers10(),vaults:0,peak:0,soft:0,grace:0};
 if(!nightSet)nightSet=scene10();nightSet.root.visible=true;
 yaw=-2.996;pitch=.3;P.face=.63;P.show=0;draw(.05)
}
function leave10(){
 if(!night)return;
 night=null;nightSet.root.visible=false;
 $('job10').hidden=true;$('hud').classList.remove('on10');$('atlas').lastChild.textContent=' Karte'
}
function align10(){
 if(!night||P.mode||writing)return false;
 let o=waypoint11();yaw=Math.atan2(o.x-P.x,-P.s-o.z)+(night.step===0?-.27:0);
 pitch=night.step===1?.155:P.surface==='Dach'?.62:.26;return true
}
function caught10(){
 let n=night;if(writing)endWriting(false);if(P.mode==='ink')cancelPaint();if(typeof endFlow13==='function')endFlow13();
 let q=n.step===2?jobs10[1]:{x:-126.415,z:80.2};
 let s=townSurface(q.x,q.z,100);
 P={...blank(),x:q.x,y:s.y,s:-q.z,surface:s.type,ticks:P.ticks,time:P.time,wallT:0,safe:P.safe};
 let who=n.guards.find(g=>g.level>=1)?.role||'Streife';n.caught++;n.guards=officers10();n.grace=1.5;clear();align10();say(who+' · Entdeckt! Zurück am Kontrollpunkt',1.8)
}
function tick10(){
 let n=night;if(!n||mode!=='game')return;
 n.ticks++;n.grace=max(0,n.grace-H);
 if(n.ticks%6===0)for(let g of n.guards)g.was={x:g.x,z:g.z,angle:g.angle,phase:g.phase};
 if(n.ticks%6===0&&!n.grace){
  for(let g of n.guards){sense10(g,P,6*H);n.peak=max(n.peak,g.level);if(g.heard)n.noise=true}
  if(n.guards.some(g=>g.level>=1)){caught10();return}
 }
 if(!P.ground||P.mode||writing)return;
 let q=jobs10[n.step];
 if(hypot(P.x-q.x,-P.s-q.z)>(n.step===1?1.97:2.15))return;
 if(n.step===1?P.surface!=='Dach':abs(P.y-town.map.ground(q.x,q.z))>.7)return;
 if(n.step===0){n.step=1;say('Nia  ·  Hol die Mappe vom Kioskdach!',2.4)}
 else if(n.step===1){n.step=2;say(assist11?'Mappe dabei · Die Linie zeigt Nias Weg':'Mappe dabei · Bring sie zu Leo',1.25)}
 else finish10()
}
function finish10(){
 let n=night,s=fmt(n.ticks*H);leave10();clearTrail();
 dialog('finish','Bei Leo angekommen','<p>Leo hängt die Skizzen bei Gelato aus.</p><div class="row">Laufzeit<b>'+s+'</b></div><div class="row">Entdeckt<b>'+n.caught+' ×</b></div><div class="row">Hürden genommen<b>'+n.vaults+' ×</b></div><div class="row">Abgefedert<b>'+n.soft+' ×</b></div><div class="row">Höchste Aufmerksamkeit<b>'+Math.round(n.peak*100)+' %</b></div><p class="rank10">'+(!n.caught?(!n.noise&&n.peak<.4?'Lautlos':'Unentdeckt'):'Zugestellt')+'</p>',[['Freilauf',()=>change('game')],['Nochmal',start10],['Hauptmenü',()=>change('home')]])
}
function briefing10(){
 dialog('mission',night?'Nachtpost · Pause':'Nachtpost','<div id="brief10"><strong>01　Nia</strong><span>Am Kiosk die Kurierin in Pink treffen.</span><strong>02　Dach</strong><span>Zur Fassade laufen, springen und vorwärts halten. Die Mappe liegt auf dem First.</span><strong>03　Leo</strong><span>Zum grünen Ziel bei Gelato. Vor der Landung Tief oder C drücken. Im Sprint mit Sprung über die Bank und die Gartenmauer.</span></div><p>Streifen folgen dir auf Sicht und prüfen den letzten Kontakt. Nutze Deckung. Volle Anzeige bringt dich zum Kontrollpunkt zurück.</p><label class="radio11"><input type="checkbox" id="guide11" '+(assist11?'checked':'')+'> Nias Funk · Etappenziele auf dem Radar</label><p>Radar antippen oder F zum Ausrichten. Auftrag nur für diese Sitzung.</p>',
 night?[['Weiter',()=>change('game')],['Neustart',start10],['Optionen',()=>help(true)],['Auftrag verlassen',()=>{leave10();enterTown(10,true)}]]:[['Auftrag starten',start10],['Zurück',()=>change('home')]]);
 $('guide11').onchange=e=>{assist11=e.target.checked;if(night)night.radar=null}
}
function benchHit10(x,z,y,h,r){
 let a=bench10;
 return abs(x-a.x)<a.w/2+r&&abs(z-a.z)<a.d/2+r&&y<a.y+.74&&y+h>a.y
}
function vault10(p,x,z){
 if(p.surface==='Bank'||p.surface==='Mauer')return false;
 let bench=night&&abs(p.x-bench10.x)<bench10.w/2-.18&&abs(-p.s-bench10.z)<1.85;
 let b=bench?bench10:town.near(p.x,-p.s).find(o=>o.cap10&&abs(-p.s-o.z)<o.b-.18&&abs(p.x-o.x)<o.a+1.43);
 if(!b)return false;
 let s=bench?Math.sign(p.s+b.z):Math.sign(b.x-p.x);
 let near=bench?abs(p.s+b.z)-b.d/2:abs(p.x-b.x)-b.a;
 if(!s||near<.12||near>1.43||(bench?z*s>-.65||abs(x)>.55:x*s<.65||abs(z)>.55))return false;
 let Z=bench?b.z+s*1.36:-p.s-z*.32,X=bench?p.x+x*.32:b.x+s*1.32,g=townSurface(X,Z,p.y+.42);
 if(!g||abs(g.y-p.y)>.34||blockTown(X,Z,g.y,1.91))return false;
 let top=bench?b.y+.74:b.y,arc=max(1.16,top-min(p.y,g.y)+.38);
 if(arc>1.64||top-p.y>1.13)return false;
 for(let i=1;i<25;i++){
  let u=i/24,Y=mix(p.y,g.y,u)+arc*sin(PI*u);
  if(blockTown(mix(p.x,X,u),mix(-p.s,Z,u),Y,1.64,.22,false,bench?true:b))return false
 }
 action('vault',.41,X,g.y,-Z);p.face=bench?s>0?0:PI:PI/2*s;p.arc10=arc;p.phase=0;return true
}
function leap10(p){
 let u=clamp(p.age/p.dur);p.phase=u;p.x=mix(p.fx,p.tx,u);p.s=mix(p.fs,p.ts,u);
 p.y=mix(p.fy,p.ty,u)+p.arc10*sin(PI*u);
 if(u===1){p.mode='';p.ground=true;p.v=-cos(p.face)*6.1;p.vx=sin(p.face)*6.1;p.land=.15;p.coy=.10;move('land');if(night)night.vaults++}
}

function scene10(){
 const root=group(town.root,'Nachtpost'),mat=new T.MeshBasicMaterial({vertexColors:true});
 const ink=0x15132e,white=0xfff2ce;
 function citizen(id,color,skin,hair){
  const g=group(root,'Figur'+id),body=group(g,'Jacke',0,.8),hands=[],legs=[],guard=id>1;
  let m=batch(body,mat);
  function oval(c,x,y,z,w,h,d){m.part(new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z,0,.011)}
  m.part(new T.CylinderGeometry(.242,.203,.54,10),guard?ink:color,0,.27,0,0,.017);
  m.box(0,.21,-.01,.463,.126,.432,guard?color:ink);
  m.box(0,.31,.232,.027,.46,.028,white);
  m.box(.127,.406,.209,.104,.084,.06,id===3?0xffda55:white);
  m.box(0,.23,-.24,.37,.38,.14,guard?ink:0x473064);
  m.box(0,.4,-.307,.32,.055,.028,color);m.box(0,.024,0,.46,.087,.44,ink);
  oval(skin,0,.785,.021,.26,.272,.245);oval(hair,0,.867,-.042,.274,.233,.249);
  for(let s of [-1,1]){
   oval(skin,s*.24,.75,.04,.071,.08,.062);
   oval(white,s*.10,.789,.244,.062,.061,.03);oval(ink,s*.1,.79,.274,.03,.043,.014);
   m.box(.096*s,.867,.257,.113,.021,.024,s*.1);m.box(.039*s,.664,.241,.083,.015,.016,guard?0:s*.20)
  }
  if(!id){
   oval(hair,-.172,1.04,-.14,.149,.154,.15);m.box(0,.958,.034,.527,.083,.426,color);
   for(let s of [-1,1])oval(color,s*.284,.792,.01,.052,.113,.09)
  }else{
   m.part(new T.CylinderGeometry(.235,.294,.169,14),guard?ink:color,0,1,.01,0,.011);
   m.box(0,.936,.224,.51,.029,.282,color);m.box(0,1,.284,.103,.076,.041,white)
  }
  m.finish();
  for(let s of [-1,1]){
   let leg=group(g,'Bein',s*.116,.82),arm=group(body,'Arm',s*.285,.46);hands.push(arm);legs.push(leg);
   m=batch(leg,mat);m.part(new T.CylinderGeometry(.109,.09,.66,8),0x253454,0,-.343,0,0,.016);
   m.box(0,-.734,.058,.207,.135,.35,ink);m.box(0,-.787,.059,.21,.055,.354,white);m.box(0,-.715,.17,.202,.042,.13,color);m.finish();
   m=batch(arm,mat);m.part(new T.CylinderGeometry(.087,.072,.434,9),guard?0x273453:color,0,-.18,0,0,.013);
   m.box(0,-.32,0,.17,.067,.166,guard?color:white);oval(skin,0,-.46,.037,.084,.096,.084);m.finish()
  }
  let alert;
  if(guard){
   alert=group(g,'Aufmerksamkeit',0,2.18);
   let sign=batch(alert,mat);sign.box(0,.15,0,.086,.29,.086,0xffd443);sign.box(0,-.093,0,.093,.093,.093,0xffd443);sign.finish();
  }
  return {g,body,legs,hands,alert}
 }
 const crew=[citizen(0,0xff4284,0xa96040,0x361945),citizen(1,0x45f7b6,0xffc285,0x432631),citizen(2,0xffac32,0xf8b480,0x30202a),citizen(3,0x438bff,0xb8774c,0x252441)];
 let a=bench10;a.y=town.map.ground(a.x,a.z);
 let m=batch(group(root,'Sitzbank',a.x,a.y,a.z),mat);
 for(let z of [-.245,0,.245]){m.box(0,.654,z,4.3,.113,.205,0xc26848);m.box(0,.713,z,4.3,.015,.203,0xffbb65)}
 for(let s of [-1,1]){m.box(1.68*s,.32,0,.16,.64,.61,ink);m.box(1.68*s,.518,0,.18,.06,.63,0x46fafa)}
 m.box(0,.57,0,4.26,.062,.63,ink);m.finish();
 const parcel=group(root,'Skizzenmappe');
 m=batch(parcel,mat);m.box(0,0,0,.61,.438,.094,ink);m.box(0,.015,0,.56,.378,.101,0xffcd3a);
 for(let z of [-.061,.061]){m.box(0,0,z,.19,.19,.026,ink,PI/4);m.box(0,0,z,.095,.095,.035,0x70ffff,PI/4)}m.finish();
 let q=jobs10[1];parcel.position.set(q.x,townSurface(q.x,q.z,100).y+.62,q.z);
 let arrow=group(root,'Auftrag');
 m=batch(arrow,mat);m.part(new T.CylinderGeometry(.23,0,.34,4),0xfaff56,0,0,0,0,.028);m.part(new T.CylinderGeometry(.139,.139,.16,6),white,0,.34,0);m.finish();
 return {root,crew,arrow,parcel}
}
function animate10(){
 let n=night,{crew,arrow,parcel}=nightSet,t=n.ticks*H;
 for(let i=0;i<4;i++){
  let {g,body,hands,legs}=crew[i],guard=i>=2,a=guard?guard12(n.guards[i-2],n.ticks):jobs10[i*2],phase=a.walk?sin(a.phase):0;
  g.position.set(a.x,town.map.ground(a.x,a.z),a.z);
  if(guard)crew[i].alert.visible=!!(a.watch&&a.level>.19);
  g.rotation.y=guard?a.angle:Math.atan2(P.x-a.x,-P.s-a.z);
  body.position.y=.8+.037*abs(phase)+.011*sin(t*3+i);
  for(let j=0;j<2;j++){
   let d=j?1:-1;legs[j].rotation.x=.47*phase*d;
   hands[j].rotation.x=-.34*phase*d-.12;
   hands[j].rotation.z=!guard&&n.step===i*2&&j===1?2.44+.31*sin(t*4):d*.11
  }
 }
 parcel.visible=n.step===1;parcel.rotation.y=calm?0:t*1.65;
 let a=jobs10[n.step];arrow.position.set(a.x,n.step===1?parcel.position.y+.77:town.map.ground(a.x,a.z)+2.32,a.z);
 if(!calm)arrow.position.y+=.068*sin(t*3.7)
}
function radar10(){
 let c=$('scope10').getContext('2d'),n=night,p={x:P.x,z:-P.s},a=waypoint11();
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#13102c';c.fillRect(0,0,256,256);
 c.translate(128,128);c.scale(4,4);c.rotate(-yaw);c.translate(-p.x,-p.z);
 for(let h of town.map.homes)if(dist9(h,p)<56){c.fillStyle='#514179';c.fillRect(h.x-h.w/2,h.z-h.d/2,h.w,h.d);c.strokeStyle='#948cbe';c.lineWidth=.32;c.strokeRect(h.x-h.w/2,h.z-h.d/2,h.w,h.d)}
 c.fillStyle='#ffc973';c.fillRect(bench10.x-2.15,bench10.z-.4,4.3,.8);
 function dot(q,r,color){c.beginPath();c.arc(q.x,q.z,r,0,TAU);c.fillStyle=color;c.fill()}
 for(let g of n.guards){
  let color=g.level>.6?'#ff385e':g.role==='Polizei'?'#509fff':'#ffc24f';
  let r=(g.range+(g.seen?1.4:0))*(P.low?.525:1),y=town.map.ground(g.x,g.z)+1.64;
  c.beginPath();c.moveTo(g.x,g.z);
  for(let j=-9;j<=9;j++){
   let ang=g.angle+g.half*j/9,dx=sin(ang),dz=cos(ang),d=.28;
   while(d<r&&!blockTown(g.x+d*dx,g.z+d*dz,y,.04,.05,true))d+=.42;
   c.lineTo(g.x+d*dx,g.z+d*dz)
  }
  c.closePath();c.fillStyle=color+'61';c.fill();dot(g,1.23,color)
 }
 let d=dist9(a,p),k=min(1,27/max(.01,d)),q={x:mix(p.x,a.x,k),z:mix(p.z,a.z,k)};
 dot(q,2.15,'#0b0b18');dot(q,1.57,'#e3ff52');
 if(assist11&&n.step===2){
  let goal=jobs10[2];dot(goal,1.12,'#61ffbf');
  c.strokeStyle='#76fff1';c.lineWidth=.46;c.setLineDash([1.1,1]);c.beginPath();c.moveTo(p.x,p.z);
  let j=legs11.indexOf(a);
  for(let i=j<0?4:j;i<legs11.length;i++)c.lineTo(legs11[i].x,legs11[i].z);
  c.stroke();c.setLineDash([])
 }
 c.setTransform(1,0,0,1,128,128);c.beginPath();c.moveTo(0,-13);c.lineTo(10,9);c.lineTo(0,6);c.lineTo(-10,9);c.closePath();c.lineWidth=4;c.strokeStyle='#100620';c.stroke();c.fillStyle='white';c.fill()
}
function hud10(){
 if(!night)return;
 let n=night,q=waypoint11(),d=hypot(q.x-P.x,q.z+P.s),g=n.guards.reduce((a,b)=>b.level>a.level?b:a);
 animate10();$('hud').classList.add('on10');$('job10').hidden=false;$('atlas').lastChild.textContent=' Auftrag';
 $('goal10').textContent=(n.step+1)+'/3 · '+q.name+' '+Math.ceil(d)+' m';
 $('heat10').style.transform='scaleX('+g.level+')';
 $('job10').dataset.kind=g.level>.64?'hot':g.level>.04?'warm':'ok';
 let focus=n.guards.find(a=>a.seen&&a===g)||n.guards.find(a=>a.seen)||n.guards.find(a=>a.heard)||n.guards.find(a=>a.watch);
 $('notice10').textContent=focus?focus.role+' · '+(focus.seen?'Sicht':focus.heard?'Hört':'Sucht'):g.state==='return'?'Rückweg':P.low?'Leise':'Ausser Sicht';
 if(P.mode!=='ink'&&!writing){
  let hint=guidance11();
  $('hint').hidden=false;hint13(hint)
 }
 if(n.radar==null||n.ticks-n.radar>=9||n.yaw!==yaw||n.last!==n.step||n.wp!==q){radar10();n.radar=n.ticks;n.yaw=yaw;n.last=n.step;n.wp=q}
}
