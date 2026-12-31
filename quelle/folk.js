// People of the city. Everybody knows one thing worth a stop: the night post, the next golden can, something to eat, a time
// trial, or what there is still to discover. Whoever says something more than once says it differently.
// at: place. face: where they look while nobody is near. wear: hair or hat. holds: what is in their hands.
const folk18=[
 {id:'nia',name:'Nia',at:[-136.7,80.3],face:1.1,color:0xff4284,skin:0xa96040,hair:0x361945,wear:'dutt',
  talk(){const n=count15();return n===5?'Das Morgenbild steht. Lauf die Nächte ruhig nochmals.':n?'Nacht '+(posts14.findIndex(p=>open15(p)&&!nights14[p.key])+1||n+1)+' wartet. Die Wand ist erst '+n+' von 5 fertig.':'Nachts tragen wir Skizzen zur Wand. Bist du dabei?'},
  offer:()=>({name:'Los',text:'Nachtpost öffnen',go:()=>briefing10()})},
 {id:'leo',name:'Leo',at:[-128.6,88.6],face:-1.2,color:0x45f7b6,skin:0xffc285,hair:0x432631,wear:'cap',
  talk(){const at={x:P.x,z:-P.s,y:P.y},c=gold23(at);return c?'Da glänzt etwas: '+c.name+', '+Math.ceil(dist9(c,at))+' m.':'Alle zwölf Dosen? Du kennst die Dächer besser als ich.'},
  offer(){const c=gold23({x:P.x,z:-P.s,y:P.y});return c&&{name:'Zeigen',text:'zur goldenen Dose schauen',still:true,go(){yaw=Math.atan2(c.x-P.x,-P.s-c.z);pitch=.13;say(c.y-P.y>1.6?'Dort, weiter oben':'Dort drüben',1.4)}}}},
 {id:'rosa',name:'Rosa',at:[-132,-60.6],face:1.57,color:0xffc94d,skin:0xf0b48a,hair:0x6b3a26,wear:'haube',holds:'korb',rest:40,
  talk(q){
   if(q.wait>0)return 'Das nächste Blech ist gleich fertig.';
   if(bag.hp>=life27.full)return 'Du siehst fit aus. Komm wieder, wenn du gefallen bist.';
   const plus=life27.full-bag.hp;bag.hp=life27.full;q.wait=q.rest;events('star');saveInk();return 'Ein Gipfeli, frisch aus dem Ofen!  ·  +'+plus+' Leben'}},
 {id:'beat',name:'Beat',at:[-66.5,51.2],face:-.9,color:0x4fa8ff,skin:0xd99a6c,hair:0x2b2233,wear:'band',holds:'uhr',
  talk(){const b=trialBest(0);return b?'Deine Zeit steht bei '+fmt(b*H)+'. Da geht noch etwas.':'Über die Brücke, durch drei Ringe. Traust du dich?'},
  offer:()=>({name:'Start',text:'Zeitlauf starten',go:()=>startRace(0)})},
 {id:'mira',name:'Mira',at:[-113,154],face:-2.4,color:0xb06bff,skin:0x8a5236,hair:0x1c1426,wear:'locken',holds:'uhr',
  talk(){const b=trialBest(1);return b?fmt(b*H)+' über zwei Dächer. Ich stoppe gern nochmals.':'Aufs Dach und hinüber zum Nachbarn. Ich stoppe.'},
  offer:()=>({name:'Start',text:'Zeitlauf starten',go:()=>startRace(1)})},
 {id:'toni',name:'Toni',at:[-74,137],face:1.3,color:0x3c8f6a,skin:0xf3c39a,hair:0xd8d2c8,wear:'hut',holds:'rute',
  talk(){const s=found16.find(s=>!visits.has(s));return s?tips18[s]:'Du hast alles gesehen. Jetzt zeig es den anderen.'}}
];
/** What Toni says about the first thing that is still open in the list of discoveries. */
const tips18={
 Farbe:'Am Rolltor auf Spray tippen und ein Motiv wählen.','Dächer':'Stell dich an eine Hauswand und halte Klettern.',
 Einblick:'Zwei Häuser stehen offen. Geh ruhig hinein.',Steg:'Geh einmal über eine Brücke, mitten über die Aare.',
 Insel:'Von der Brücke kommst du auf die Vogelinsel.',Dachsprung:'Von First zu First: Anlauf nehmen, Sprung halten.',
 Aareschwumm:'Spring in die Aare. Sie trägt dich ein Stück.',Drahtseil:'Unter dem gelben Rahmen: Klettern. Dann gleitest du.',
 Regenrohr:'Gelbe Schellen am Haus? Klettern halten, schon bist du oben.',Schwungstange:'Beim Sportplatz hängen Stangen. Spring hinein.',
 Markise:'Spring von oben auf eine Markise. Sie wirft dich zurück.',Volltreffer:'Wirf eine leere Dose in einen Kübel am Ufer.'
};
/**
 * A person of simple parts: jacket with body, head and hat, two legs, two arms. The patrols of the night are the same people in uniform.
 * wear: dutt, cap, band, haube, locken or hut. badge: colour of the sign on the chest.
 */
function citizen18(root,mat,name,{color,skin,hair,wear='cap',guard=false,badge=0xfff2ce,holds=''}){
 const ink=0x15132e,white=0xfff2ce,g=group(root,name),body=group(g,'Jacke',0,.8),hands=[],legs=[];
 let m=batch(body,mat);
 function oval(c,x,y,z,w,h,d){m.part(new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z,0,.011)}
 m.part(new T.CylinderGeometry(.242,.203,.54,10),guard?ink:color,0,.27,0,0,.017);
 m.box(0,.21,-.01,.463,.126,.432,guard?color:ink);
 m.box(0,.31,.232,.027,.46,.028,white);
 if(holds==='korb'){m.box(0,.17,.235,.35,.42,.03,white);m.box(0,.36,.25,.2,.05,.02,color)}else m.box(.127,.406,.209,.104,.084,.06,badge);
 if(!['korb','rute'].includes(holds)){m.box(0,.23,-.24,.37,.38,.14,guard?ink:0x473064);m.box(0,.4,-.307,.32,.055,.028,color)}
 m.box(0,.024,0,.46,.087,.44,ink);
 oval(skin,0,.785,.021,.26,.272,.245);oval(hair,0,.867,-.042,.274,.233,.249);
 for(let s of [-1,1]){
  oval(skin,s*.24,.75,.04,.071,.08,.062);
  oval(white,s*.10,.789,.244,.062,.061,.03);oval(ink,s*.1,.79,.274,.03,.043,.014);
  m.box(.096*s,.867,.257,.113,.021,.024,s*.1);m.box(.039*s,.664,.241,.083,.015,.016,guard?0:s*.20)
 }
 if(wear==='dutt'){
  oval(hair,-.172,1.04,-.14,.149,.154,.15);m.box(0,.958,.034,.527,.083,.426,color);
  for(let s of [-1,1])oval(color,s*.284,.792,.01,.052,.113,.09)
 }else if(wear==='band'){
  m.part(new T.CylinderGeometry(.268,.272,.07,14),color,0,.95,-.012,0,.008);for(const s of [-1,0,1])oval(hair,s*.12,1.05,-.03,.11,.09,.13)
 }else if(wear==='haube'){
  m.part(new T.CylinderGeometry(.262,.258,.10,14),white,0,.99,-.02,0,.011);oval(white,0,1.09,-.03,.29,.15,.27);oval(hair,0,.80,-.25,.10,.12,.09)
 }else if(wear==='locken'){
  for(const [x,y,z,r] of [[0,1.06,-.04,.17],[-.19,.98,-.05,.14],[.19,.98,-.05,.14],[-.25,.82,-.10,.12],[.25,.82,-.10,.12],[0,.90,-.24,.17],[-.1,1.04,.10,.11],[.12,1.03,.10,.11]])oval(hair,x,y,z,r,r,r)
 }else if(wear==='hut'){
  m.part(new T.CylinderGeometry(.22,.265,.15,14),0xc9b06a,0,1.03,-.01,0,.011);m.part(new T.CylinderGeometry(.29,.40,.06,16),0xc9b06a,0,.945,0,0,.011);m.part(new T.CylinderGeometry(.268,.272,.04,14),color,0,.985,-.01)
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
  m.box(0,-.32,0,.17,.067,.166,guard?color:white);oval(skin,0,-.46,.037,.084,.096,.084);
  if(s===1&&holds==='uhr'){m.part(new T.CylinderGeometry(.075,.075,.035,14),0xffd23a,0,-.52,.10,0,.01,PI/2);m.part(new T.CylinderGeometry(.056,.056,.04,14),white,0,-.52,.102,0,0,PI/2);m.box(0,-.437,.10,.03,.04,.03,ink)}
  if(s===-1&&holds==='korb'){m.part(new T.CylinderGeometry(.17,.13,.13,12),0xb87b3d,.06,-.58,.14,0,.012);for(const [x,z,r] of [[-.02,.12,.4],[.10,.19,-.5],[.11,.08,1.2]])m.part(new T.TorusGeometry(.055,.03,6,9,3.6).rotateX(PI/2).rotateY(r),0xe9a53f,x,-.50,z,0,.008)}
  if(s===1&&holds==='rute'){m.part(new T.CylinderGeometry(.008,.018,1.9,6),0x6b4a2c,0,-.15,.72,0,.006,.95);m.part(new T.CylinderGeometry(.034,.034,.05,10),0xd8dde8,.03,-.55,.16,PI/2,.006)}
  m.finish()
 }
 return {g,body,legs,hands}
}
let people18=[];
/** They stand still, breathe, turn to whoever comes near, wave once and talk with their hands. At night the streets belong to others. */
function animateFolk18(dt){
 for(const q of people18){
  const {g,body,hands,legs}=q.art,d=hypot(q.x-P.x,q.z+P.s);g.visible=!night&&d<64;q.wait=max(0,(q.wait||0)-dt);
  if(!g.visible){q.met=0;continue}
  const near=d<7.5&&abs(P.y-q.y)<3,t=clock+q.i*1.7,want=near?Math.atan2(P.x-q.x,-P.s-q.z):q.face;
  g.rotation.y+=angle10(want-g.rotation.y)*(1-Math.exp(-dt*6));
  if(near&&!q.met){q.met=1;q.wave=calm?0:1.5}if(d>13)q.met=0;
  q.wave=max(0,(q.wave||0)-dt);q.speak=max(0,(q.speak||0)-dt);
  const talk=q.speak>0&&!calm,w=smooth(clamp(q.wave/.25)),breath=calm?0:sin(t*1.9);
  body.position.y=.8+.009*breath;body.rotation.x=talk?.05+.03*sin(t*5):0;body.rotation.z=calm?0:.018*sin(t*.8);
  legs[0].rotation.x=.05;legs[1].rotation.x=-.05;
  const rod=q.holds==='rute',basket=q.holds==='korb',L=hands[0],R=hands[1];
  L.rotation.set(basket?-1.1:talk?-.75-.35*sin(t*6.1):-.12-.03*breath,0,basket?.1:talk?-.25:-.13);
  R.rotation.set(rod?-1.0+.04*breath:talk?-.95+.4*sin(t*5.3):-.12+.03*breath,0,rod?.05:mix(talk?.25:.13,2.45+.35*sin(t*9),rod?0:w))
 }
}
