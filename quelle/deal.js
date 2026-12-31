// The key for actions: people, doorbells, lamps, benches, empty cans. One key, one target. It is chosen by how near it is and
// whether the figure looks at it, keeps its place until something else is clearly better, and is marked in the picture, on the key
// and in the hint, so nobody has to guess what will happen. Without a target the key throws an empty can.
// body: how thick a person is. again: seconds a door stays the target after it has rung at night. glow: how far a lamp going out is noticed.
// keep: metres a chosen target stays ahead of others. front: how much looking at it counts. high: difference in height.
const deal18={keep:.35,front:.75,high:1.3,offer:8,rest:8,body:.24,again:4,glow:24};
let deals18=[],bins18=[],lamps18=[],aim18=null,offer18=null;
// Benches on the bank, each with a bin. lamp: the lamp beside which it stands, as its number along the bank.
const seats18=[[15,2.3],[16,2.3],[17,2.3],[18,2.3],[20,2.3],[43,2.3],[46,2.3],[47,2.3]];
/** Called once the ground exists: places, and what is solid about them. */
function layDeals18(m,put){
 deals18=[];bins18=[];people18=[];aim18=offer18=null;
 lamps18=town.lampPosts;
 lamps18.forEach((l,i)=>deals18.push({kind:'lampe',i,x:l[0],z:l[1],y:m.ground(l[0],l[1]),r:1.35,top:2.3}));
 for(const h of m.homes)if(!h.hero&&!h.yard){const z=h.z+h.d/2,g=townSurface(h.x,z+.8,h.Y+1.2);if(g&&!g.house)deals18.push({kind:'tuer',i:h.id,x:h.x,z:z+.25,y:g.y,r:1.55,top:2.75,n:0,wait:0})}
 seats18.forEach(([i,far],k)=>{
  const l=lamps18[i];if(!l)return;const side=l[0]<m.flow(l[1])?1:-1,x=l[0],z=l[1]+far,y=m.ground(x,z),turn=side*PI/2;
  put({x,z,a:.26,b:.92,c:1,s:0,lo:y-.3,y:y+.46,kind:'sitz',prop:true},2);put({x:x-side*.27,z,a:.07,b:.92,c:1,s:0,lo:y-.3,y:y+.93,kind:'lehne',prop:true},2);
  for(const s of [-1,1])deals18.push({kind:'bank',i:k*2+(s>0?1:0),x:x+side*.30,z:z+s*.45,y,r:1.25,top:1.5,seat:{x:x+side*.03,z:z+s*.45,y:y+.46,face:turn,ox:x+side*.72}});
  const b={x:x-side*.05,z:z+1.75,y:m.ground(x,z+1.75),r:.34,i:k};bins18.push(b);put({x:b.x,z:b.z,a:.24,b:.24,c:1,s:0,lo:b.y-.3,y:b.y+.86,kind:'kuebel',prop:true},2);
  seatArt18[k]={x,y,z,side,bin:b}
 });
 // The tables of the resting places have two benches each.
 m.tops.filter(t=>t.kind==='tisch').forEach((t,k)=>{for(const s of [-1,1]){
  const at=d=>[t.x-t.s*d*s,t.z+t.c*d*s],[x,z]=at(.92),[X,Z]=at(1.5),y=m.ground(t.x,t.z),face=Math.atan2(t.s*s,-t.c*s);
  deals18.push({kind:'bank',i:100+k*2+(s>0?1:0),x:at(1.12)[0],z:at(1.12)[1],y,r:1.2,top:1.6,seat:{x,z,y:y+.46,face,ox:X,oz:Z}})
 }});
 folk18.forEach((f,i)=>{const [x,z]=f.at,y=townSurface(x,z,m.ground(x,z)+1.2)?.y??m.ground(x,z),q={...f,i,kind:'mensch',x,z,y,r:2.1,top:2.35,wait:0};people18.push(q);deals18.push(q);put({x,z,r:deal18.body,tall:1.75,folk:true},2)})
}
const seatArt18=[];
/** Benches, bins and people get their shapes. The marker above the target belongs to the figure's hand, not to the city. */
let mark18=null;
function setupDeals18(){
 const root=group(town.root,'Begegnungen'),mat=relight13(new T.MeshBasicMaterial({vertexColors:true}),'wall'),plain=new T.MeshBasicMaterial({vertexColors:true}),ink=0x17112f,wood=0xc26848,light=0xffbb65,cold=0x46dfea;
 seatArt18.forEach((a,k)=>{
  const g=group(root,'Uferbank'+k,a.x,a.y,a.z);g.rotation.y=a.side*PI/2;let m=batch(g,mat);
  for(const z of [-.17,0,.17]){m.box(0,.43,z,1.84,.07,.145,wood);m.box(0,.467,z,1.84,.012,.143,light)}
  for(const [y,z] of [[.66,-.27],[.84,-.31]]){m.box(0,y,z,1.84,.14,.06,wood);m.box(0,y+.071,z,1.84,.012,.058,light)}
  for(const s of [-1,1]){m.box(s*.70,.20,0,.09,.42,.44,ink);m.box(s*.70,.62,-.31,.09,.66,.07,ink)}m.finish();
  const b=group(root,'Kuebel'+k,a.bin.x,a.bin.y,a.bin.z);m=batch(b,mat);
  m.part(new T.CylinderGeometry(.25,.21,.80,14,1,true),0x2f6f78,0,.42,0,0,.014);m.part(new T.CylinderGeometry(.262,.262,.07,14,1,true),cold,0,.80,0,0,.010);m.part(new T.CylinderGeometry(.23,.23,.02,14),ink,0,.70,0);m.part(new T.CylinderGeometry(.254,.246,.10,14,1,true),0xfff2ce,0,.55,0);m.finish()
 });
 for(const q of people18)q.art=citizen18(root,plain,'Mensch_'+q.id,q),q.art.g.position.set(q.x,q.y,q.z),q.art.g.rotation.y=q.face;
 mark18=group(root,'Marke');const m=batch(mark18,plain);
 m.part(new T.ConeGeometry(.13,.19,4).rotateX(PI),0x22e4fa,0,0,0,0,.022,0,PI/4);m.part(new T.TorusGeometry(.115,.026,6,16).rotateX(PI/2),0xfff2ce,0,.17,0,0,.012);m.finish();mark18.visible=false
}
/** What can be done with this target now, or null. name: for the key, eight letters at most. text: for the hint. */
function deed18(q){
 if(!q)return null;
 if(offer18&&offer18.q===q)return {name:offer18.name,text:offer18.text,icon:'los'};
 switch(q.kind){
  case 'mensch':return typeof target19==='function'&&q===target19()?{name:'Farbe',text:'Farbe von '+q.name+' holen',icon:'reden'}:night?null:{name:'Reden',text:'mit '+q.name+' reden',icon:'reden'};
  case 'tuer':return night?.bells?.has(q.i)?q.wait>0?{name:'Klingeln',text:'hier hast du schon geklingelt',icon:'glocke',done:true}:null:{name:'Klingeln',text:night?'klingeln lockt Streifen her':'an der Tür klingeln',icon:'glocke'};
  case 'lampe':return lamps18[q.i][3]?{name:'Licht an',text:'Laterne einschalten',icon:'licht'}:{name:'Licht aus',text:!night?'Laterne ausschalten':night.dark?.has(q.i)?'Laterne aus gibt Schatten':'Licht aus lockt Streifen her',icon:'licht'};
  case 'bank':return night?null:{name:'Setzen',text:'hinsetzen und erholen',icon:'bank'};
  case 'dose':return {name:'Nehmen',text:'leere Dose aufheben',icon:'dose'}
 }
 return null
}
/** The target the figure means. Looked for some times a second. */
function choose18(p){
 if(p.race||p.mode||!p.ground||p.toss18||typeof writing!=='undefined'&&writing)return null;
 const o=deal18,X=p.x,Z=-p.s,fx=sin(p.face),fz=cos(p.face);let best=null,most=1/0;
 const look=q=>{
  const dx=q.x-X,dz=q.z-Z,d=hypot(dx,dz),own=q===aim18;
  if(d>q.r+(own?.2:0)||abs(q.y-p.y)>o.high)return;
  const v=d-o.front*(d>.3?(dx*fx+dz*fz)/d:1)-(own?o.keep:0)-(q.kind==='mensch'?.3:0);
  if(v<most&&deed18(q)){most=v;best=q}
 };
 for(const q of deals18)if(abs(q.x-X)<2.5)look(q);
 for(const c of cans18)if(c.rest)look(Object.assign(c.deal??={kind:'dose',c,r:1.15,top:.62},{x:c.x,y:c.y,z:c.z}));
 return best
}
/** Hands and eyes are taken: whatever the key was about to do is over. */
function busy18(p){p.toss18=aim18=offer18=null}
/** A tick in the city. True when the key has started something that takes over the figure. */
function dealStep18(p,i){
 for(const q of deals18)if(q.wait>0&&q.kind==='tuer')q.wait-=H;
 if(offer18&&((offer18.t-=H)<=0||hypot(offer18.q.x-p.x,offer18.q.z+p.s)>3.4))offer18=null;
 if(p.hand18&&(p.hand18.t+=H)>=p.hand18.dur)p.hand18=null;
 if(p.ticks%6===0||i.do)aim18=choose18(p);
 if(p.race){p.toss18=null;return false}
 if(p.toss18){
  if(!p.ground||i.jump||i.low&&!i.softLow){p.toss18=null;return false}
  p.toss18.t+=H;p.face+=clamp(angle10(PI-yaw-p.face),-.16,.16);
  if(!i.doHold){p.toss18=null;toss18go(p)}
  return false
 }
 if(!i.do||!p.ground)return false;
 if(aim18){const q=aim18;did13('aktion');return act18(p,q)}
 if(stock18>0)p.toss18={t:0};else say(night?'Keine leere Dose mehr':'Keine leere Dose mehr  ·  Heb eine auf',1.4);
 return false
}
function act18(p,q){
 const way={tuer:'klingel',lampe:'griff',dose:'heben',mensch:'gruss'}[q.kind];if(way)hand18(p,way,q.x,q.kind==='dose'?q.y:q.y+1.2,q.z);
 // An offer that opens something takes the thumbs off the sticks. One that only shows something leaves them alone.
 if(offer18&&offer18.q===q){const o=offer18;offer18=null;if(!o.still)clear();o.go();return !o.still}
 if(q.kind==='mensch'){
  q.speak=2.8;q.wave=0;if(typeof target19==='function'&&q===target19()){take19(q);return false}say(q.name+'  ·  '+q.talk(q),3.4);events('talk');const o=q.offer?.();offer18=o?{...o,q,t:deal18.offer}:null
 }else if(q.kind==='tuer')ring18(q);
 else if(q.kind==='lampe'){
  const off=!lamps18[q.i][3];switch18(q.i,off);events('switch');let more='';
  // A light that goes out is noticed, once a night for every lamp.
  if(night&&off&&!(night.dark??=new Set()).has(q.i)){night.dark.add(q.i);more=who18(noise18(q.x,q.z,deal18.glow))}
  say((off?'Laterne aus':'Laterne an')+(more&&'  ·  '+more),more?1.7:1)
 }
 else if(q.kind==='dose'){q.c.g?.removeFromParent();cans18=cans18.filter(c=>c!==q.c);stock18++;aim18=null;events('grab');say('Leere Dose  ·  '+stock18+' von '+toss18.stock,1)}
 else if(q.kind==='bank'){sit18(p,q.seat);return true}
 return false
}
// Doorbells. By day somebody answers. At night a patrol in earshot comes to look, and at every door that works once.
const answers18=['Ja, hallo?  Hallo?','Wir kaufen nichts.','Moment, ich bin in der Badewanne!','Falsche Klingel. Eins weiter.','Pizza? Endlich!','Psst, das Grosi schläft.','Kommst du mit in die Aare?','Der Schlüssel liegt unter der Matte. Ach nein.','Wer sprayt eigentlich diese schönen Tore?','Ich komme, ich komme! In fünf Minuten.','Miau.'];
function ring18(q){
 if(!night?.bells?.has(q.i))events('bell');
 if(night){
  const old=(night.bells??=new Set()).has(q.i);night.bells.add(q.i);q.wait=deal18.again;if(old){say('Hier hast du schon geklingelt',1.2);return}
  say('Ding, dong!  ·  '+(who18(noise18(q.x,q.z+1.1,18))||'Keine Streife in der Nähe'),1.7);return
 }
 const c=nextGold13(q.x,q.z),n=q.n++;let word;
 if(q.wait>0)word=n%2?'Ich hole gleich den Hauswart!':'Schon wieder ein Klingelstreich …';
 // Somebody at home knows what rattles on the own roof.
 else if(c&&c.d<13&&c.y-q.y>3)word='Auf meinem Dach klappert etwas Goldenes.';
 else word=answers18[(q.i*7+n*3)%answers18.length];
 q.wait=deal18.rest;say('Nr. '+(q.i+1)+'  ·  '+word,2.6)
}
/** A lamp goes out or on: its glow, its light on the street, and whether one can hide there. */
function switch18(i,off){
 const l=lamps18[i],halo=l[2];l[3]=off;if(!halo)return;
 halo.visible=!off;let hood=halo.parent.getObjectByName('Aus');
 if(!hood){hood=group(halo.parent,'Aus');const m=batch(hood,new T.MeshBasicMaterial({vertexColors:true}));m.box(0,3.87,0,.375,.51,.375,0x4a4270);m.finish()}
 hood.visible=off
}
const allLamps18=()=>{lamps18.forEach((l,i)=>{if(l[3])switch18(i,false)})};
// A break on a bench. Life comes back slowly, and any wish to move ends it.
function sit18(p,s){
 action('sit',.34,s.x,s.y,-s.z);p.seat18=s;p.rest18=0;p.hand18=null;move('idle');say('Kurze Pause  ·  Leben kommt zurück',1.6)
}
function sitStep18(p,i){
 const s=p.seat18,u=smooth(clamp(p.age/p.dur));p.x=mix(p.fx,p.tx,u);p.s=mix(p.fs,p.ts,u);p.y=mix(p.fy,p.ty-.46,u);p.face+=angle10(s.face-p.face)*.12;
 if(bag.hp<life27.full&&(p.rest18+=15*H)>=1){p.rest18--;bag.hp++;if(bag.hp===life27.full){events('star');saveInk()}}
 if(p.age<.4||!(i.jump||i.do||i.grip||i.act||i.low&&!i.softLow||hypot(i.x||0,i.z||0)>.45))return;
 const x=s.ox,z=s.oz??s.z,g=townSurface(x,z,p.ty+.6);
 Object.assign(p,{mode:'',seat18:null,ground:true,coy:.1,x,s:-z,y:g?.y??p.y,vy:0,land:.06});if(bag.hp<life27.full)saveInk();move('idle')
}
/** What the arms do beside the walk: ring, switch, lift, greet, throw. */
function hand18(p,way,x,y,z){p.hand18={way,x,y,z,t:0,dur:{klingel:.62,griff:.6,heben:.5,gruss:.8,wurf:.42}[way]||.5}}
function dealPose18(a,p){
 const {hip,chest,head,sides}=a.body14,r=a.root.rotation.y;
 if(p.mode==='sit'&&p.seat18){
  const on=smooth(clamp(p.age/p.dur)),b=calm?0:sin(clock*1.6),set=(j,x,y,z)=>j.quaternion.slerp(turn14(x,y,z),on);
  hip.position.lerp(V(0,.60,-.05),on);set(hip,-.10,0,0);set(chest,-.02+.012*b,0,0);set(head,.02,0,0);
  for(const s of sides){set(s.thigh,-1.38,0,s.a*.10);set(s.shin,1.32,0,0);set(s.foot,.14,s.a*.1,0);set(s.arm,.10,0,s.a*.34);set(s.elbow,-.5,0,0);set(s.hand,0,0,0);a.reach14(s,V(s.a*.36,.53,.0),V(s.a,.2,-1),on)}
  return
 }
 const w=p.toss18,h=p.hand18;if(!w&&!h||p.mode)return;
 const arm=sides.find(s=>s.a>0),place=(x,y,z)=>{const X=x-a.root.position.x,Z=z-a.root.position.z,d=hypot(X,Z)||1,k=min(1,.52/d);return V((cos(r)*X-sin(r)*Z)*k,y-a.root.position.y,(sin(r)*X+cos(r)*Z)*k)};
 if(w){
  const on=smooth(clamp(w.t/.16));chest.quaternion.multiply(turn14(-.10*on,-.38*on,0));a.reach14(arm,V(.36,1.42,-.30),V(1,-.2,-.6),on);return
 }
 const u=clamp(h.t/h.dur),on=smooth(clamp(u/.3))*(1-smooth(clamp((u-.62)/.38)));
 if(h.way==='wurf'){const q=smooth(clamp(u/.42)),k=1-smooth(clamp((u-.5)/.5));chest.quaternion.multiply(turn14(.22*q*k,mix(-.38,.34,q)*k,0));a.reach14(arm,V(mix(.36,.10,q),mix(1.42,1.36,q),mix(-.30,.48,q)),V(1,-.2,-.5),k);return}
 if(h.way==='gruss'){a.reach14(arm,V(.56+.07*sin(h.t*17),1.50,.16),V(1,-.5,-.2),on);return}
 if(h.way==='heben'){hip.position.y-=.20*on;chest.quaternion.multiply(turn14(.75*on,0,0));a.reach14(arm,place(h.x,h.y+.25,h.z),V(1,.2,-.5),on);return}
 a.reach14(arm,place(h.x,h.y+.05*sin(h.t*20)*(h.way==='klingel'?1:0),h.z),V(1,-.4,-.4),on)
}
/** Once per picture: people, cans, the marker. */
function drawDeals18(dt){
 if(!mark18)return;animateFolk18(dt);drawCans18();
 const q=aim18&&!P.mode&&mode==='game'?aim18:null;mark18.visible=!!q&&(q.kind!=='mensch'||!(q.speak>0));if(!q)return;
 mark18.position.set(q.x,q.y+q.top+(calm?0:.05*sin(clock*4)),q.z);mark18.rotation.y=calm?0:clock*1.4
}
// The keys say what they do. Pictures are single lines on a field of 24 by 24.
const icons18={
 hand:'M8 13V5.500a1.500 1.500 0 0 1 3 0V11m0-1.500V4.500a1.500 1.500 0 0 1 3 0V11m0-4.500a1.500 1.500 0 0 1 3 0V15c0 4-2 6-5.500 6S7 19 5.500 16.500L4 13.500a1.500 1.500 0 0 1 2.500-1.300L8 14',
 reden:'M4 4h16v11h-8l-5 5v-5H4zM8 8h8M8 11h5',glocke:'M6 17v-6a6 6 0 0 1 12 0v6M4 17h16M10 20.500h4M12 5V3',licht:'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-.8.8-1 1.500-1 2.500H9c0-1-.2-1.700-1-2.500',
 bank:'M4 5v8M4 9h16V5M20 9v4M3 13h18M6 13v6M18 13v6',dose:'M8 8h8v13H8zM10 4h4v4h-4zM8 13h8',wurf:'M4 20C5 10 12 6 19 9M15 4.500l4.500 4.500-6 2M3 14l1 .5M7 8l.8.8',los:'M5 4l14 8-14 8z',
 hoch:'M4 3h16M12 21V8M6 13l6-6 6 6',halt:'M3 5h18M8 5v5a4 4 0 0 0 8 0V5M12 14v7',ab:'M4 21h16M12 3v13M6 11l6 6 6-6',rutsch:'M3 6l10 9M13 8v7H6M4 20h17'
};
/** Writes name and picture of a key, and whether there is something to do. */
function key18(id,name,icon,ready,off=false){
 const e=$(id),t=e.lastElementChild,p=e.firstElementChild.firstElementChild;
 if(t.textContent!==name){t.textContent=name}if(e.dataset.icon!==icon){e.dataset.icon=icon;p.setAttribute('d',icons18[icon])}
 e.classList.toggle('ready13',!!ready);e.classList.toggle('still18',!!off)
}
const hud18={at:0,h:null};
/** What the key for climbing would take now. The hands look for a hold ten times a second. */
function reach18(){if(clock>hud18.at||clock<hud18.at-1){hud18.at=clock+.1;hud18.h=P.mode==='swim'?nearBank18(P):P.mode?null:hands18(P)}return hud18.h}
/** Names of the four keys above the right stick. */
function dealHud18(){
 if($('touch').hidden&&!aim18&&!P.mode)return;
 nameDash27();
 if(!free){
  // The roof race: spray lights up at a picture, the action key takes the ladder and the train.
  const s=P.s,go=s>25.5&&s<28&&abs(P.x)<1.3?'Leiter':s>136.6&&abs(P.x)<1.92?'Einstieg':'',n=names18(P);$('use').classList.toggle('ready13',!P.mode&&tagNear()>=0);
  key18('do18',go||'Aktion',go?'hoch':'hand',go&&!P.mode);key18('grip18',P.mode==='hang'?'Hoch':'Klettern','hoch',P.mode==='hang');key18('duck18',n.down,n.down==='Rutschen'?'rutsch':'ab',false);return
 }
 const n=names18(P),d=P.mode==='sit'?{name:'Weiter',icon:'los'}:deed18(aim18),h=reach18();
 // By day the key keeps its own name while nothing is near. At night the number of cans left matters.
 const idle=!P.toss18&&!night;
 key18('do18',d?d.name:idle?'Aktion':'Werfen '+stock18,d?d.icon:idle?'hand':'wurf',d&&!d.done,!d&&(!stock18||['climb','hang','pipe','wire','bar','swim','ink'].includes(P.mode)));
 key18('grip18',n.up,n.up==='Halten'?'halt':'hoch',h||P.mode==='hang'||P.mode==='pipe');key18('duck18',n.down,n.down==='Rutschen'?'rutsch':'ab',false)
}
/** One line for whoever stands beside something. */
const word18=()=>{const d=deed18(aim18);return d?key13('Aktion','G','Kreuz')+': '+d.text:P.toss18?'Ziehen: zielen  ·  Loslassen: werfen':P.mode==='sit'?'Pause  ·  Loslaufen steht auf':''};
