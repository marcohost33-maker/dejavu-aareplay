// Flow: a chain of different moves pays back in paint, life and energy. Twelve golden cans wait on roofs, piles and islands.
// Nothing here changes how the figure runs or jumps. Time trials stay untouched.
const flowKey='dv.aareplay.r13.flow';
const golden13=[
 ['Erster First',-116,148],['Zweiter First',-130.4,142],['Werftdach',-140,-67],['Strohturm',-85,138.3],
 ['Holzstoss auf der Insel',-4.65,-77.67],['Zwischen den Felsen',13.4,-40.7],['Südspitze',33,160],['Geländer am Fusssteg',69,173.38],
 ['Kraftwerkblock',-52,46.5],['Bootshalle',-143.72,-96,4],['Holzstoss im Garten',-191.46,254.85],['Elfmeterpunkt',222.4,-262]
];
let deeds={cans:0,best:0,spot:null},deedsSaved=true,cans13=null;
const count13=()=>[...Array(12).keys()].filter(i=>deeds.cans&1<<i).length;
/** Accepts only what this game can have written. The angle is stored with three digits, half a turn is 3.142 there. */
const spotOk13=s=>s===null||Array.isArray(s)&&s.length===4&&s.every(Number.isFinite)&&abs(s[0])<=394&&abs(s[2])<=374&&s[1]>-8&&s[1]<65&&abs(s[3])<=3.142;
const countsOk13=v=>!!v&&Number.isInteger(v.cans)&&v.cans>=0&&v.cans<4096&&Number.isInteger(v.best)&&v.best>=0&&v.best<100000;
const deedsOk13=v=>countsOk13(v)&&spotOk13(v.spot);
function readDeeds13(){
 const raw=rawSave(flowKey);if(raw===null)return;
 // A bad place costs only the place, never the cans.
 try{const v=JSON.parse(raw);if(!countsOk13(v))throw Error('Format');deeds={cans:v.cans,best:v.best,spot:spotOk13(v.spot)?v.spot:null}}catch{rescue(flowKey,raw)}
}
function storeDeeds13(){
 if(!mayWrite(flowKey)){deedsSaved=false;return}
 try{localStorage.setItem(flowKey,JSON.stringify(deeds));deedsSaved=true}catch{deedsSaved=false}
}
/** Remember a quiet place to go on from. Not during a mission or a trial. */
function keepSpot13(){
 if(!free||!town||P.race||typeof night!=='undefined'&&night)return;
 const [x,y,s]=P.safe||[];if(![x,y,s].every(Number.isFinite))return;
 deeds.spot=[x,y,-s,Math.atan2(sin(yaw),cos(yaw))].map(v=>Math.round(v*1000)/1000);storeDeeds13()
}
function resume13(){
 if(!deeds.spot)return false;
 const [x,y,z,a]=deeds.spot,g=townSurface(x,z,y+.4);
 if(!g||abs(g.y-y)>.4||blockTown(x,z,g.y,1.9))return false;
 P={...blank(),x,s:-z,y:g.y,wallT:0,face:PI-a,safe:[x,g.y,-z],surface:g.type,ticks:P.ticks,time:P.time,notice:P.notice,show:P.show};
 yaw=a;pitch=.223;return true
}
function setupGold13(){
 readDeeds13();cans13=[];
 const mat=new T.MeshBasicMaterial({vertexColors:true}),glow=new T.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 for(const [i,[name,x,z,under=60]] of golden13.entries()){
  const y=townSurface(x,z,under).y,g=group(town.root,'Gold_'+i,x,y+.62,z),can=group(g,'Dose'),m=batch(can,mat);
  const cyl=(r,b,h,col,rt=r)=>m.part(new T.CylinderGeometry(rt,r,h,20),col,0,b,0);
  cyl(.15,0,.47,0xffc22a);cyl(.156,-.228,.04,0xfff3b0);cyl(.156,.217,.04,0xfff3b0);cyl(.139,.264,.059,0xff9d1f,.086);cyl(.049,.324,.061,0xfff8d8);
  for(const s of [1,-1]){m.box(.018*s,.056,s*.153,.048,.145,.016,0x5b2a0a,-.55);m.box(-.011*s,-.05,s*.153,.048,.129,.016,0x5b2a0a,-.55);m.box(0,.004,s*.153,.097,.046,.017,0x5b2a0a)}
  m.finish();
  const beam=mesh(g,new T.CylinderGeometry(.05,.3,9,12,1,true),glow,0,4.3,0);
  cans13.push({i,name,x,y,z,g,can,beam})
 }
}
/** Nearest golden can that is still missing. */
function nextGold13(x,z){
 let best=null,d=1/0;
 for(const c of cans13||[]){if(deeds.cans&1<<c.i)continue;const e=hypot(c.x-x,c.z-z);if(e<d){d=e;best=c}}
 return best&&{...best,d}
}
function animateGold13(){
 for(const c of cans13||[]){
  const open=!(deeds.cans&1<<c.i),d=hypot(c.x-P.x,c.z+P.s);
  c.g.visible=open&&!P.race&&d<130;if(!c.g.visible)continue;
  c.can.rotation.y=calm?.6:clock*1.6;c.can.position.y=calm?0:.07*sin(clock*2.4+c.i);c.can.visible=d<75;
  c.beam.visible=!renderer.isCPU&&d>1.6
 }
}
function takeGold13(p){
 if(!cans13||p.race)return;
 for(const c of cans13){
  if(deeds.cans&1<<c.i||abs(p.x-c.x)>.95||abs(-p.s-c.z)>.95||p.y<c.y-.6||p.y>c.y+1.3)continue;
  deeds.cans|=1<<c.i;bag.paint=12;storeDeeds13();saveInk();events('star');events('cp');
  const n=count13();say(n===12?'Alle zwölf goldenen Dosen!  ·  Deine Farbe füllt sich jetzt von selbst':'Goldene Dose  ·  '+n+' von 12  ·  '+c.name,2.6)
 }
}
const flowTime13=4.5;
function link13(p,name,base,kind=name){
 const f=p.flow;
 // A move counts again after three others. Two keys alone cannot feed a chain, nor can one bench with three ways over it.
 if(f.past.includes(kind))return;
 f.past=[...f.past,kind].slice(-3);
 f.last=name;f.n++;f.t=flowTime13;f.points=min(99999,f.points+base*min(10,f.n));f.end=0;
 if(f.n<2)return;
 events('flow');
 if(typeof night!=='undefined'&&night)return;
 if(f.n===3){bag.paint=min(12,bag.paint+2);f.gift='+2 Farbe'}
 else if(f.n===5){const plus=min(20,life27.full-bag.hp);bag.hp+=plus;f.gift=plus?'+'+plus+' Leben':'Leben voll'}
 else if(f.n===7){bag.boost=max(bag.boost,6);f.gift='6 s Energy'}
 else if(f.n>7){bag.paint=min(12,bag.paint+1);f.gift='+1 Farbe'}
 else f.gift=''
}
function breakFlow13(f){
 if(f.n>1){
  f.end=2.2;f.shown=f.n;f.sum=f.points;f.record=f.points>deeds.best;
  if(f.record){deeds.best=f.points;storeDeeds13()}
 }
 f.n=f.points=0;f.last=f.gift='';f.past=[];f.t=0
}
/** The figure is about to be put somewhere else. What the chain has earned stays. */
function endFlow13(){if(free&&P?.flow)breakFlow13(P.flow)}
/** Runs once per tick before the movement and looks at what the last tick has done. */
function flowStep13(p){
 if(p.race?.id===2)return;
 takeGold13(p);
 if(count13()===12&&bag.paint<12&&p.ticks%600===0&&p.mode!=='ink')bag.paint++;
 const f=p.flow??={n:0,t:0,points:0,last:'',past:[],gift:'',end:0,hp:bag.hp,ground:p.ground,x:p.x,s:p.s,from:p.surface,house:null,wall:0,beam:0,hang:0,slide:0,mode:p.mode,k:p.k};
 if(p.race)return;
 f.end=max(0,f.end-H);
 if(bag.hp<f.hp)breakFlow13(f);f.hp=bag.hp;
 if(f.mode==='vault'&&!p.mode)link13(p,hopNames16[p.hopped16]??'Flanke',30,'Überwinden');
 if(f.mode==='pull'&&!p.mode)link13(p,'Hochzug',40);
 if(p.ride16){p.ride16='';link13(p,'Drahtseil',50)}
 if(p.pipe17){if(p.pipe17>2.2)link13(p,'Regenrohr',35);p.pipe17=0}
 if(p.swung17){link13(p,p.swung17>1?'Voller Schwung':'Schwungstange',p.swung17>1?60:35,'Schwungstange');p.swung17=0}
 if(p.bin18){p.bin18=false;link13(p,'Volltreffer',45)}
 if(p.cloth17){p.cloth17=false;link13(p,'Markise',30)}
 if(p.dive16){p.dive16=false;link13(p,'Kopfsprung',60)}
 if(p.k==='kick'&&f.k!=='kick')link13(p,'Wandkick',50);
 if(p.slide>0&&!f.slide)link13(p,p.hush?'Weiche Landung':'Rutschen',p.hush?40:15);
 if(p.wall){f.wall+=H;if(f.wall>=.28&&f.wall-H<.28)link13(p,'Wandlauf',40)}else f.wall=0;
 if(p.shimmy11&&p.mode==='hang'){f.hang+=H;if(f.hang>=.8&&f.hang-H<.8)link13(p,'Hangeln',20)}else if(p.mode!=='hang')f.hang=0;
 const v=hypot(p.vx,p.v);
 if(p.k==='balance'&&v>1){const old=f.beam;f.beam+=v*H;if(f.beam>=2.4&&old<2.4)link13(p,'Balance',25)}else if(p.k!=='balance')f.beam=0;
 // Letting go of an edge starts a new flight. Otherwise a drop after a shimmy would be a long jump.
 if(f.mode&&!p.mode&&!p.ground){f.x=p.x;f.s=p.s}
 if(f.ground&&!p.ground&&!p.mode){f.x=p.x;f.s=p.s;f.house=p.launch??null;f.y=p.y}
 if(!p.ground&&p.launch!=null)f.house=p.launch;
 if(!f.ground&&p.ground&&!p.mode&&!p.hush){
  const far=hypot(p.x-f.x,p.s-f.s),house=p.surface==='Dach'?townSurface(p.x,-p.s,p.y+.2)?.house?.id:null;
  if(house!=null&&f.house!=null&&house!==f.house)link13(p,'Dachsprung',80);else if(far>4.6)link13(p,'Weitsprung',20)
 }
 f.ground=p.ground;f.mode=p.mode;f.k=p.k;f.slide=p.slide;
 if(f.n&&(p.ground&&!p.mode||p.mode==='swim'||p.mode==='sit')){f.t-=H;if(f.t<=0)breakFlow13(f)}
}
