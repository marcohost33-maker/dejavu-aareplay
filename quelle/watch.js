// Night jobs: patrols, their senses, the scene and the display. The jobs themselves are in jobs.js. A run in progress is never saved.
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
 if(p.mode==='swim')return loud16(p);
 if(p.mode==='pipe'){const v=abs(p.pipe.v);return v>3.6&&p.pipe.v<0?4.6:v>.4?2:0}
 if(p.mode==='bar')return 2;
 return (typeof writing!=='undefined'&&writing)||typeof working15==='function'&&working15(p)||p.mode==='ink'||p.k==='vault'||p.mode==='wire'||p.slide&&!p.hush?6.8:p.hush?p.land>.06?2:.65:p.land>.06?5.9:!p.ground?0:p.low?.65:speed>6?8.2:speed>1?2:0
}
function sense10(g,p,dt){
 let tx=p.x,tz=-p.s,dx=tx-g.x,dz=tz-g.z,d=hypot(dx,dz),head=town.map.ground(g.x,g.z)+1.64;
 let delta=angle10(Math.atan2(dx,dz)-g.angle);
 let low=p.low&&d>2.5,eye=p.y+(p.low?1.05:1.53),r=hypot(d,eye-head);
 const dark=d>2.5&&cover17(p),range=sight17(g,low,dark);
 let fov=r<range&&(abs(delta)<(g.hunt?chase16.half:g.half)||d<1.35)&&abs(eye-head)<1.6+.72*d;
 let loud=loud10(p);
 let clear=(fov||r<loud)&&clearSight10(g.x,head,g.z,tx,eye,tz);
 g.seen=!!(fov&&clear);g.heard=!!(loud&&r<loud*(clear?1:.28));
 if(g.seen||g.heard){
  // Own senses beat an order. The search then starts from here with the usual reach.
  if(g.order){g.order=null;g.budget=4.2}
  g.watch=g.seen?1.9:1.12;
  let gain=g.seen?(low?.225:.82)*(1.38-.62*r/range):.46;
  g.level=g.seen?min(1,g.level+dt*gain):max(g.level,min(.40,g.level+dt*gain))
 }else{
  g.watch=max(0,g.watch-dt);g.level=max(0,g.level-dt*(g.watch?.14:.5))
 }
 // Pursuit knows only a sensed position. A breadcrumb stack leads back around obstructions.
 if(g.seen||g.heard){
  g.lastX=tx;g.lastZ=tz;const run=hypot(p.vx,p.v);if(g.seen&&run>1)g.run17=[p.vx/run,-p.v/run];
  if(g.level>=.19&&!g.path){g.path=[];g.budget=4.2;g.wait=0}
  // Whoever runs keeps a way until the trace has moved on by some metres. A search in progress may finish.
  if(g.hunt?g.for12&&!g.look?.search&&hypot(tx-g.for12.x,tz-g.for12.z)>1.8:g.seen||g.for12&&hypot(tx-g.for12.x,tz-g.for12.z)>.8)g.way=g.look=g.for12=null
 }
 g.walk=false;
 let {x:X,z:Z}=goal14(g);
 let investigate=g.watch>0&&g.path!=null,back=!g.watch&&g.path?.length;
 if(!g.watch){g.order=null;if(g.path&&!back){g.path=null;g.far=false;g.wait=.28}}
 if(g.watch){X=g.lastX;Z=g.lastZ}
 else if(back){let p=g.path.at(-1);X=p.x;Z=p.z}
 if(investigate&&(g.hunt||!g.seen))detour10(g);
 // On a detour the next corner leads, the last trace still decides when the search is over.
 let there=hypot(X-g.x,Z-g.z);
 if(investigate&&g.way){
  while(g.way.length>1&&hypot(g.way[0].x-g.x,g.way[0].z-g.z)<.12)g.way.shift();
  X=g.way[0].x;Z=g.way[0].z
 }
 let D=hypot(X-g.x,Z-g.z),angle=Math.atan2(X-g.x,Z-g.z);
 // Sent and arrived: look around. After a chase they look behind the corner they were sent to.
 const near=g.hunt?.6:g.order?.seek?.3:1.25;if(g.order&&there<near)angle=(g.order.side??angle)+1.1*sin(g.watch*2.6);
 let turn=angle10(angle-g.angle);
 const quick=g.hunt?chase16.turn:3.22;g.angle+=clamp(turn,-quick*dt,quick*dt);
 g.state=g.watch?(investigate?(g.seen?'follow':'search'):'look'):back?'return':'patrol';
 if(g.call&&!g.hunt||g.watch&&!investigate||abs(turn)>(g.hunt?1:.27))return;
 if(g.order?.wait>0){g.order.wait-=dt;return}
 if(investigate&&(g.budget<=0||there<near||g.path.length>=(g.far===true?320:g.far||64)))return;
 if(!back&&!investigate){
  if(g.wait>0){g.wait=max(0,g.wait-dt);return}
  if(D<.14){turn14g(g);g.wait=.72;return}
 }
 let travel=min(D,dt*(investigate?pace16(g):back?g.far===900?2.6:2.0:1.42),investigate?g.budget:Infinity);
 let f=travel/max(.00001,D),x=mix(g.x,X,f),z=mix(g.z,Z,f);
 if(!walk9(x,z,.275)){
  if(!investigate&&!back)turn14g(g,true);
  return
 }
 if(investigate){g.path.push({x:g.x,z:g.z});g.budget=max(0,g.budget-travel)}
 if(back&&D<=travel+.00001)g.path.pop();
 g.x=x;g.z=z;g.phase+=travel*4.94;g.walk=travel>.00001;
}
// Contact is lost and a house or wall stands between the patrol and the last trace: go around it. The search runs a little per
// thought and knows only that trace. Time and distance of a search stay as they were. No way within twelve metres: straight on.
// A patrol that was called has further to go and may look longer for its way.
function detour10(g){
 if(g.way||g.look===false)return;
 if(!g.look){
  if(segment9({x:g.x,z:g.z},{x:g.lastX,z:g.lastZ},.275)){g.for12={x:g.lastX,z:g.lastZ};g.look=false;return}
  // The figure may have hugged a wall. A patrol needs more room, so it heads for free ground beside the trace.
  let to=g.for12={x:g.lastX,z:g.lastZ},near=[to];
  for(let r of [.45,.9])for(let j=0;j<8;j++)near.push({x:to.x+r*sin(j*PI/4),z:to.z+r*cos(j*PI/4)});
  near=near.filter(q=>walk9(q.x,q.z,.44)&&segment9(q,to,.2)).sort((a,b)=>dist9(a,to)-dist9(b,to))[0];
  if(!near){g.look=false;return}
  g.look={search:street9({x:g.x,z:g.z},near),left:g.hunt?90:g.order?60:16}
 }
 let s=g.look.search.next(),way=s.value;
 if(!s.done){if(!--g.look.left)g.look=false;return}
 g.look=false;
 if(way&&way.reduce((n,p,i)=>i?n+dist9(p,way[i-1]):0,0)<(g.hunt?chase16.reach:g.order?26:12))g.way=way.slice(1)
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
 if(!assist11||night.step!==2||post14()!==posts14[0])return next14();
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
 if(P.over17)return 'Über die Traufe ans Rohr';
 if(P.mode==='climb'||P.mode==='pull')return 'Vorwärts halten · Hochziehen';
 if(P.mode==='vault')return 'Schwung mitnehmen';
 if(P.mode==='pipe'||P.mode==='bar')return ways17(P);
 if(night.hunt)return flee16(night);
 const caller=night.guards.find(g=>g.call),q=waypoint11(),step=post14().steps[night.step],near=night.guards.reduce((n,g)=>min(n,hypot(g.x-P.x,g.z+P.s)),99);
 if(caller)return 'Raus aus der Sicht · Funkspruch stören!';
 if(working15(P))return near<8.5?'Streife hört dich · Geh in Deckung!':'Sprüht · Stehen bleiben';
 if(step.thing==='mappe')return P.surface==='Dach'?'Mappe auf dem First':step.tip;
 if(!P.ground&&P.vy< -2)return P.vy< -11?'Jetzt Tief / C zum Abfedern':'Landung vorbereiten';
 if(q===legs11[0]&&-P.s<78){
  let a=night.guards[0];return a.x> -124?'Nia · Warte auf dem Dach':'Nia · Wache weiter weg · Landung mit Tief'
 }
 if(g.level>.56)return g.seen?'Sichtkontakt · Hinter die Ecke!':'Leise bleiben · Streife sucht';
 if(q.roof&&P.surface==='Dach')return hypot(q.x-P.x,q.z+P.s)<14?q.name+' · Auf den First':q.tip;
 return q.tip||step.tip
}
function start10(key){
 const p=posts14.find(p=>p.key===key&&open15(p))||posts14.find(p=>p.key===night?.post)||posts14[0],s=p.start;
 leave10();enterTown(10,true);clearTrail();
 night={post:p.key,step:0,got:0,ticks:0,caught:0,guards:p.guards(),vaults:0,peak:0,soft:0,grace:0,check:null,calls:0,broken:0,hush14:0};
 wallNow15();
 // Whoever takes a job sets out rested. Otherwise an old fall would decide over a star.
 bag.hp=100;if(!nightSet)nightSet=scene10();nightSet.root.visible=true;
 if(s){const g=base14(s);P={...blank(),x:s.x,s:-s.z,y:g.y,wallT:0,surface:g.type,safe:[s.x,g.y,-s.z]}}
 yaw=s?s.yaw:-2.996;pitch=s?s.pitch:.3;P.face=s?s.face:.63;P.show=0;draw(.05)
}
function leave10(){
 if(!night)return;
 night=null;wallNow15();nightSet.root.visible=false;
 $('job10').hidden=true;$('hud').classList.remove('on10','view15');$('atlas').lastChild.textContent=' Karte'
}
function align10(){
 if(!night||P.mode||writing)return false;
 let o=waypoint11();yaw=Math.atan2(o.x-P.x,-P.s-o.z)+(night.step===0?-.27:0);
 pitch=o.roof&&P.surface!=='Dach'?.155:P.surface==='Dach'?.62:.26;return true
}
function caught10(){
 let n=night;if(writing)endWriting(false);if(P.mode==='ink')cancelPaint();if(typeof endFlow13==='function')endFlow13();
 const q=n.check||post14(n).check,s=base14(q);
 P={...blank(),x:q.x,y:s.y,s:-q.z,surface:s.type,ticks:P.ticks,time:P.time,wallT:0,safe:P.safe};
 let who=n.guards.find(g=>g.hunt)?.role||'Streife';n.caught++;calm16(n);n.guards=post14(n).guards();n.grace=1.5;n.hush14=0;clear();align10();say(who+' · Erwischt! Zurück am Kontrollpunkt',1.8)
}
function tick10(){
 let n=night;if(!n||mode!=='game')return;
 n.ticks++;n.grace=max(0,n.grace-H);
 if(n.ticks%6===0)for(let g of n.guards)g.was={x:g.x,z:g.z,angle:g.angle,phase:g.phase};
 if(n.ticks%6===0)dusk17(P);
 if(n.ticks%6===0&&!n.grace){
  const p=n.view?{x:P.x,y:P.y,s:-1e4,vx:0,v:0,ground:true}:P;// the last look is undisturbed
  for(let g of n.guards){sense10(g,p,6*H);n.peak=max(n.peak,g.level);if(g.heard)n.noise=true}
  radio14(n,6*H);
  if(!n.view&&hunt16(n,6*H)){caught10();return}
 }
 if(!P.ground||P.mode||writing)return;
 if(advance14(n))finish10()
}
function finish10(){
 const n=night,p=post14(n),t=n.ticks*H,stars=stars14(p,n.ticks,n.caught+(n.spotted||0)),old=(readNights14(),nights14[p.key]),best=!old||n.ticks<old[0],kept=keep14(p,n.ticks,stars);
 const after=posts14.find(q=>open15(q)&&!nights14[q.key])||posts14.slice(posts14.indexOf(p)+1).find(open15),count=count15(),row=(a,b)=>'<div class="row">'+a+'<b>'+b+'</b></div>';
 leave10();clearTrail();dawn15();if(p.key==='morgen')yaw=Math.atan2(wall15.x-P.x,-P.s-wall15.z);
 dialog('finish',p.end[0],wallView15(count)+'<p>'+p.end[1]+'</p>'+said15(word15(n,stars))+'<p class="stars14" role="img" aria-label="'+bits(stars)+' von 3 Sternen">'+row14(stars)+'</p>'+
  row('Laufzeit',fmt(t)+(best&&old?' · Bestzeit':''))+row('Unter '+fmt(p.goal).slice(0,-3),stars&4?'✓':'–')+row('Entdeckt',(n.spotted||0)+' × · abgehängt '+(n.shaken||0)+' ×')+row('Funkrufe',n.calls+' · gestört '+n.broken)+row('Hürden und Landungen',n.vaults+' · '+n.soft)+row('Höchste Aufmerksamkeit',Math.round(n.peak*100)+' %')+
  '<p class="rank10">'+(!n.caught&&!n.spotted?(!n.noise&&n.peak<.4?'Lautlos':'Unentdeckt'):n.caught?'Zugestellt':'Abgehängt')+(kept?'':' · Speicher blockiert, gilt nur jetzt')+'</p>',
  [after?['Nacht '+(posts14.indexOf(after)+1)+': '+after.title,()=>briefing10(after.key)]:['Freilauf',()=>change('game')],['Nochmal',()=>start10(p.key)],['Alle Nächte',()=>briefing10(p.key)],['Hauptmenü',()=>change('home')]]);showWall15()
}
let pick14='post';
const said15=([who,text])=>'<p class="said15"><b class="'+who.toLowerCase()+'15">'+who+'</b>'+text+'</p>';
/** One line that fits this run. */
function word15(n,stars){
 if(n.caught>1)return ['Nia','Halb so wild. Morgen erinnert sich keiner mehr an dich.'];
 if(n.broken)return ['Leo','Du bist ihnen glatt in den Funk gelaufen. Gut so.'];
 if(stars===7&&!n.noise)return ['Nia','Dich hat niemand gesehen und niemand gehört. Nicht einmal ich.'];
 if(stars===7)return ['Leo','Schon da? Ich habe noch nicht einmal die Dosen geschüttelt.'];
 if(n.spotted&&!n.caught)return ['Leo','Sie waren dir auf den Fersen, und du bist trotzdem da. Sauber abgehängt.'];
 if(!n.caught)return ['Nia','Unentdeckt. Lass dir ruhig Zeit, das Bild läuft nicht weg.'];
 return ['Leo','Einmal erwischt, trotzdem angekommen. Zählt.']
}
/** The open wall as it stands, above the text. */
const wallView15=n=>'<figure id="wall15"><canvas width="900" height="300" role="img" aria-label="Die Freie Wand nach '+n+' von 5 Nächten"></canvas><figcaption>Freie Wand · '+(n===5?'Das Morgenbild ist fertig':n+' / 5 Nächte')+'</figcaption></figure>';
function showWall15(){
 const c=$('wall15')?.firstChild;if(!c)return;
 drawMural15(c.getContext('2d'),done15(),c.width,c.height)
}
function brief14(){
 const p=posts14.find(p=>p.key===pick14),b=nights14[p.key],shut=!open15(p),go=$('sheet').querySelector('.major'),nr=q=>'Nacht '+(posts14.indexOf(q)+1);
 if(!night){go.disabled=shut;go.textContent=shut?'Noch zu':nr(p)+' starten'}
 // Under way only the way matters. A closed night says what it waits for.
 $('talk15').innerHTML=night?'':'<h2>'+nr(p)+' · '+p.title+'<small>'+p.note+'</small></h2>'+(shut?'<p>Öffnet nach '+posts14.filter(q=>p.needs.includes(q.key)&&!nights14[q.key]).map(q=>nr(q)+' · '+q.title).join(', ')+'.</p>':p.talk.map(said15).join(''));
 $('brief10').hidden=$('aim14').hidden=shut;
 $('brief10').innerHTML=p.brief.map(([a,b],i)=>'<strong>0'+(i+1)+'　'+a+'</strong><span>'+b+'</span>').join('');
 $('aim14').textContent='★\xa0Zustellen　★\xa0Nie\xa0entdeckt　★\xa0Unter\xa0'+fmt(p.goal).slice(0,-3)+(b?'　·　Bestzeit '+fmt(b[0]*H):'')
}
function briefing10(key){
 const now=night&&post14();readNights14();if(now)pick14=now.key;else if(typeof key==='string')pick14=key;
 // Without a choice of one's own: the first night that is still open.
 else pick14=(posts14.find(p=>open15(p)&&!nights14[p.key])||posts14.find(p=>p.key===pick14)).key;
 const cards=now?'':'<div id="posts14" role="radiogroup" aria-label="Nacht wählen">'+posts14.map((p,i)=>{const n=nights14[p.key]?.[1]||0,shut=!open15(p);return '<label'+(shut?' class="shut15"':'')+'><input type="radio" name="post14" value="'+p.key+'"'+(p.key===pick14?' checked':'')+'><b><em>'+(i+1)+'</em><span>'+p.title+'</span></b>'+(shut?'<i>Noch zu</i>':'<i role="img" aria-label="'+bits(n)+' von 3 Sternen">'+row14(n)+'</i>')+'</label>'}).join('')+'</div>';
 dialog('mission',now?now.title+' · Pause':'Nachtpost',(now?'':'<div id="nights15">'+wallView15(count15())+cards+'</div>')+'<div id="talk15"></div><div id="brief10"></div><p id="aim14"></p><p>Streifen folgen dir auf Sicht und prüfen den letzten Kontakt. Wer dich zu lange sieht, <b>ruft per Funk Hilfe</b>: Verschwinde vorher, dann bricht der Ruf ab. Volle Anzeige heisst: Sie <b>rennen dir nach</b>. Häng sie im Sprint ab, um die Ecke, über Mauern oder aufs Dach. Danach suchen sie getrennt. Nur wer gegriffen wird, landet am Kontrollpunkt.</p><p>Im <b>Schatten der Häuser</b> sehen sie dich erst ab gut der halben Weite, solange du nicht rennst. Auf dem Radar ist er dunkel.</p><label class="radio11"><input type="checkbox" id="guide11" '+(assist11?'checked':'')+'> Nias Funk · Etappenziele auf dem Radar</label><p class="fine14">Radar antippen oder F zum Ausrichten. Sterne und Bestzeiten bleiben, ein angefangener Auftrag nicht.</p>',
 now?[['Weiter',()=>change('game')],['Neustart',()=>start10(now.key)],['Optionen',()=>help(true)],['Auftrag verlassen',()=>{leave10();enterTown(10,true)}]]:[['Auftrag starten',()=>start10(pick14)],['Zurück',()=>change('home')]]);
 brief14();showWall15();
 for(const e of document.getElementsByName('post14'))e.onchange=()=>{pick14=e.value;brief14()};
 $('guide11').onchange=e=>{assist11=e.target.checked;if(night)night.radar=null}
}
function benchHit10(x,z,y,h,r){
 let a=bench10;
 return abs(x-a.x)<a.w/2+r&&abs(z-a.z)<a.d/2+r&&y<a.y+.74&&y+h>a.y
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
  let alert,radio,waves;
  if(guard){
   alert=group(g,'Aufmerksamkeit',0,2.18);
   let sign=batch(alert,mat);sign.box(0,.15,0,.086,.29,.086,0xffd443);sign.box(0,-.093,0,.093,.093,.093,0xffd443);sign.finish();
   // The call: three waves above a radio in the raised hand. They light up one after the other until it is through.
   radio=group(g,'Funk',0,2.12);waves=[.16,.29,.42].map((r,i)=>{
    const wave=group(radio,'Welle'+i),b=batch(wave,mat);for(const s of [0,PI])b.part(new T.TorusGeometry(r,.03,5,12,1.5).rotateZ(-.75+s),0xff5b7d,0,.1,0,0,.012);b.finish();return wave});
   sign=batch(radio,mat);sign.part(new T.SphereGeometry(.07,8,6),white,0,.1,0,0,.012);sign.finish();
   sign=batch(hands[1],mat);sign.box(0,-.52,.09,.09,.2,.07,ink);sign.box(.028,-.66,.09,.018,.13,.018,ink);sign.finish()
  }
  return {g,body,legs,hands,alert,radio,waves}
 }
 const crew=[citizen(0,0xff4284,0xa96040,0x361945),citizen(1,0x45f7b6,0xffc285,0x432631),citizen(2,0xffac32,0xf8b480,0x30202a),citizen(3,0x438bff,0xb8774c,0x252441)];
 let a=bench10;a.y=town.map.ground(a.x,a.z);
 let m=batch(group(root,'Sitzbank',a.x,a.y,a.z),mat);
 for(let z of [-.245,0,.245]){m.box(0,.654,z,4.3,.113,.205,0xc26848);m.box(0,.713,z,4.3,.015,.203,0xffbb65)}
 for(let s of [-1,1]){m.box(1.68*s,.32,0,.16,.64,.61,ink);m.box(1.68*s,.518,0,.18,.06,.63,0x46fafa)}
 m.box(0,.57,0,4.26,.062,.63,ink);m.finish();
 const things=new Map(),shapes={
  mappe(m){m.box(0,0,0,.61,.438,.094,ink);m.box(0,.015,0,.56,.378,.101,0xffcd3a);
   for(let z of [-.061,.061]){m.box(0,0,z,.19,.19,.026,ink,PI/4);m.box(0,0,z,.095,.095,.035,0x70ffff,PI/4)}},
  dose(m,i){const c=[0xff4f9a,0x47f0ff,0xe2ff52][i];
   m.part(new T.CylinderGeometry(.15,.15,.44,12),c,0,0,0,0,.02);m.part(new T.CylinderGeometry(.152,.152,.13,12),white,0,-.02,0);
   m.part(new T.CylinderGeometry(.09,.145,.08,12),0xdfe4ff,0,.26,0,0,.014);m.part(new T.CylinderGeometry(.055,.055,.09,8),ink,0,.34,0,0,.01)},
  kasten(m){m.box(0,-.33,0,.09,.62,.09,ink);m.box(0,.12,0,.46,.42,.3,0xffd23a);m.box(0,.34,0,.5,.05,.34,ink);
   for(const z of [-.155,.155]){m.box(0,.2,z,.3,.05,.012,ink);m.box(0,.06,z,.15,.1,.012,white)}m.box(.25,.2,0,.035,.24,.05,0xff4f6d)},
  // An unlit lantern. Its light is a second object, see glow below.
  laterne(m){m.box(0,-.33,0,.07,.62,.07,ink);for(const s of [-1,1])for(const t of [-1,1])m.box(s*.13,.14,t*.13,.035,.34,.035,ink);m.box(0,-.03,0,.34,.05,.34,ink);
   m.part(new T.ConeGeometry(.27,.17,4),0x3a2a5e,0,.4,0,0,.012,0,PI/4);m.box(0,.51,0,.05,.07,.05,ink);m.box(0,.12,0,.2,.26,.2,0x5c4c80)},
  // Where to stand: a ring on the ground and a can above it.
  feld(m,i){const c=[0xff4f9a,0x47f0ff,0xe2ff52][i];m.part(new T.RingGeometry(.62,.8,28).rotateX(-PI/2),c,0,-.585,0);m.part(new T.RingGeometry(.8,.85,28).rotateX(-PI/2),ink,0,-.585,0);
   m.part(new T.CylinderGeometry(.11,.11,.34,12),c,0,.86,0,0,.018);m.part(new T.CylinderGeometry(.06,.1,.07,12),0xdfe4ff,0,1.07,0,0,.012)},
  blick(m){m.part(new T.TorusGeometry(.34,.05,6,24),0xffe95c,0,.1,0,0,.014);for(let k=0;k<8;k++){const a=k*PI/4;m.box(.52*cos(a),.1+.52*sin(a),0,.13,.045,.045,0xff8f3a,a)}}
 };
 for(const p of posts14)p.steps.forEach((step,s)=>step.thing&&step.spots.forEach((q,i)=>{
  const g=group(root,step.thing+i);m=batch(g,mat);shapes[step.thing](m,i);m.finish();
  if(step.thing==='laterne'){const lit=group(g,'Licht');m=batch(lit,mat);m.box(0,.12,0,.215,.27,.215,0xffe66a);m.finish();
   mesh(lit,new T.SphereGeometry(.62,14,10),new T.MeshBasicMaterial({color:0xffb52e,transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending}),0,.12,0);lit.visible=false;g.lit=lit}
  g.position.set(q.x,base14(q).y+(step.thing==='kasten'||step.thing==='laterne'?.64:.62),q.z);things.set(p.key+s+i,g)
 }));
 let arrow=group(root,'Auftrag');
 m=batch(arrow,mat);m.part(new T.CylinderGeometry(.23,0,.34,4),0xfaff56,0,0,0,0,.028);m.part(new T.CylinderGeometry(.139,.139,.16,6),white,0,.34,0);m.finish();
 return {root,crew,arrow,things}
}
function animate10(){
 let n=night,{crew,arrow,things}=nightSet,t=n.ticks*H,step=post14(n).steps[n.step];
 for(let i=0;i<4;i++){
  let {g,body,hands,legs}=crew[i],guard=i>=2,a=guard?guard12(n.guards[i-2],n.ticks):post14(n)[i?'leo':'nia'],phase=a.walk?sin(a.phase):0;
  g.position.set(a.x,town.map.ground(a.x,a.z),a.z);
  if(guard){
   const c=a.call,{alert,radio,waves}=crew[i];alert.visible=!!(a.watch&&a.level>.19&&!c);radio.visible=!!(c||a.order);
   waves.forEach((w,j)=>{w.visible=c?c.t>=call14.takes*j/3:j===(calm?1:Math.floor(t*3)%3)})
  }
  g.rotation.y=guard?a.angle:Math.atan2(P.x-a.x,-P.s-a.z);
  body.position.y=.8+.037*abs(phase)+.011*sin(t*3+i);
  // Whoever runs leans into it.
  const fast=guard&&a.hunt&&a.walk;body.rotation.x=fast?.24:0;
  for(let j=0;j<2;j++){
   let d=j?1:-1;legs[j].rotation.x=(fast?.92:.47)*phase*d;
   hands[j].rotation.x=-(fast?1.05:.34)*phase*d-(fast?.35:.12);
   hands[j].rotation.z=!guard&&step.who===['Nia','Leo'][i]&&j===1?2.44+.31*sin(t*4):d*.11;
   if(guard&&a.call&&j===1){hands[j].rotation.x=-2.3;hands[j].rotation.z=-.62}
  }
 }
 // Boxes stay on their roofs once a letter is in. Everything else disappears with the find.
 for(const [k,g] of things){
  const s=k.slice(n.post?.length??4),mine=k.startsWith(n.post||'post'),kind=mine&&step?post14(n).steps[+s[0]].thing:'',box=kind==='kasten'||kind==='laterne',found=+s[0]<n.step||+s[0]===n.step&&!!((n.got||0)>>+s[1]&1);
  g.visible=mine&&!n.view&&(box||+s[0]===n.step&&!found);g.rotation.y=box?.6:calm?0:t*1.65;if(g.lit)g.lit.visible=found
 }
 const a=next14(n),thing=things.get((n.post||'post')+n.step+step.spots.indexOf(a));
 arrow.position.set(a.x,thing?thing.position.y+(step.hold?1.5:.86):town.map.ground(a.x,a.z)+2.32,a.z);
 arrow.visible=!n.view;
 if(!calm)arrow.position.y+=.068*sin(t*3.7)
}
function radar10(){
 let c=$('scope10').getContext('2d'),n=night,p={x:P.x,z:-P.s},a=waypoint11();
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#2d2757';c.fillRect(0,0,256,256);
 c.translate(128,128);c.scale(4,4);c.rotate(-yaw);c.translate(-p.x,-p.z);
 // Dark ground is the shade of the houses at the height of the street. There they see less far.
 c.fillStyle='#0b0820';for(const s of shadows17(p.x,p.z,town.map.ground(p.x,p.z)+shade17.high,46)){c.beginPath();for(const q of s)c.lineTo(...q);c.fill()}
 // Around a lamp nobody hides.
 c.fillStyle='#2d2757';for(const [x,z] of town.lampPosts)if(hypot(x-p.x,z-p.z)<46+shade17.lamp){c.beginPath();c.arc(x,z,shade17.lamp,0,TAU);c.fill()}
 for(let h of town.map.homes)if(dist9(h,p)<56){c.fillStyle='#6a5a96';c.fillRect(h.x-h.w/2,h.z-h.d/2,h.w,h.d);c.strokeStyle='#948cbe';c.lineWidth=.32;c.strokeRect(h.x-h.w/2,h.z-h.d/2,h.w,h.d)}
 c.fillStyle='#ffc973';c.fillRect(bench10.x-2.15,bench10.z-.4,4.3,.8);
 function dot(q,r,color){c.beginPath();c.arc(q.x,q.z,r,0,TAU);c.fillStyle=color;c.fill()}
 for(let g of n.guards){
  let color=g.level>.6?'#ff385e':g.role==='Polizei'?'#509fff':'#ffc24f';
  let half=g.hunt?chase16.half:g.half,r=sight17(g,P.low,cover17(P)),y=town.map.ground(g.x,g.z)+1.64;
  c.beginPath();c.moveTo(g.x,g.z);
  for(let j=-9;j<=9;j++){
   let ang=g.angle+half*j/9,dx=sin(ang),dz=cos(ang),d=.28;
   while(d<r&&!blockTown(g.x+d*dx,g.z+d*dz,y,.04,.05,true))d+=.42;
   c.lineTo(g.x+d*dx,g.z+d*dz)
  }
  c.closePath();c.fillStyle=color+'61';c.fill();dot(g,1.23,color);
  if(g.call){c.strokeStyle='#ff5b7d';c.lineWidth=.7;c.beginPath();c.arc(g.x,g.z,2.1+4*(g.call.t/call14.takes),0,TAU);c.stroke()}
  // Where a called patrol is going. It is the place of the last sight, so staying away from it is enough.
  if(g.order){c.strokeStyle='#ff9bb0';c.lineWidth=.6;c.setLineDash([1,.8]);c.beginPath();c.moveTo(g.x,g.z);c.lineTo(g.order.x,g.order.z);c.stroke();c.setLineDash([]);c.beginPath();c.arc(g.order.x,g.order.z,1.5,0,TAU);c.stroke()}
 }
 for(const o of open14(n))if(o!==a){const d=dist9(o,p),k=min(1,27/max(.01,d));dot({x:mix(p.x,o.x,k),z:mix(p.z,o.z,k)},1.05,'#b7cc55')}
 let d=dist9(a,p),k=min(1,27/max(.01,d)),q={x:mix(p.x,a.x,k),z:mix(p.z,a.z,k)};
 dot(q,2.15,'#0b0b18');dot(q,1.57,'#e3ff52');
 if(assist11&&n.step===2&&post14(n)===posts14[0]){
  let goal=jobs10[2];dot(goal,1.12,'#61ffbf');
  c.strokeStyle='#76fff1';c.lineWidth=.46;c.setLineDash([1.1,1]);c.beginPath();c.moveTo(p.x,p.z);
  let j=legs11.indexOf(a);
  for(let i=j<0?4:j;i<legs11.length;i++)c.lineTo(legs11[i].x,legs11[i].z);
  c.stroke();c.setLineDash([])
 }
 c.setTransform(1,0,0,1,128,128);c.beginPath();c.moveTo(0,-13);c.lineTo(10,9);c.lineTo(0,6);c.lineTo(-10,9);c.closePath();c.lineWidth=4;c.strokeStyle='#100620';c.stroke();c.fillStyle=cover17(P)?'#b79bff':'white';c.fill()
}
function hud10(){
 if(!night)return;
 let n=night,q=waypoint11(),d=hypot(q.x-P.x,q.z+P.s),fill15=post14(n).steps[n.step].hold&&n.fill?.[post14(n).steps[n.step].spots.indexOf(q)]||0,g=n.guards.reduce((a,b)=>b.level>a.level?b:a);
 animate10();$('hud').classList.add('on10');$('hud').classList.toggle('view15',!!night.view);$('job10').hidden=false;$('atlas').lastChild.textContent=' Auftrag';
 $('goal10').textContent=(n.step+1)+'/'+post14(n).steps.length+' · '+q.name+' '+(fill15?Math.floor(fill15*100)+' %':Math.ceil(d)+' m');
 $('heat10').style.transform='scaleX('+g.level+')';$('job10').dataset.dark=cover17(P)?'1':'';
 const caller=n.guards.find(a=>a.call),sent=n.guards.find(a=>a.order);
 $('job10').dataset.kind=n.hunt||caller?'call':g.level>.64?'hot':g.level>.04?'warm':'ok';
 let focus=n.guards.find(a=>a.seen&&a===g)||n.guards.find(a=>a.seen)||n.guards.find(a=>a.heard)||n.guards.find(a=>a.watch);
 $('notice10').textContent=(n.hunt?(n.guards.find(a=>a.hunt&&a.seen)||n.guards.find(a=>a.hunt)).role+(n.hunt.gap?' sucht dich':' jagt dich'):caller?caller.role+' ruft Hilfe':sent&&!focus?.seen?(!sent.order.seek?sent.role+' kommt nachsehen':n.guards.filter(a=>a.order?.seek).length>1?'Sie suchen getrennt':sent.role+' sucht weiter'):focus?focus.role+' · '+(focus.seen?'Sicht':focus.heard?'Hört':'Sucht'):cover17(P)?'Im Schatten':g.state==='return'?'Rückweg':P.low?'Leise':'Ausser Sicht')+' · '+fmt(n.ticks*H).slice(0,-3);
 if(P.mode!=='ink'&&!writing){
  let hint=guidance11();
  $('hint').hidden=false;hint13(hint)
 }
 if(n.radar==null||n.ticks-n.radar>=9||n.yaw!==yaw||n.last!==n.step||n.wp!==q){radar10();n.radar=n.ticks;n.yaw=yaw;n.last=n.step;n.wp=q}
}
