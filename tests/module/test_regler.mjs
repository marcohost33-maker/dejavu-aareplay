import test from 'node:test';
import { rechne } from './laden.mjs';

// Ein nachgestelltes Geraet: Rechenzeit je Bild aus festem Anteil und Anteil je Bildpunkt und Effektstufe, danach wartet das Bild auf den Schirm.
const UMFELD = `let mode='game',effects='auto',mobile=true;const document={hidden:false},devicePixelRatio=2,ablage={};let last=0;
let renderer={isCPU:false,capabilities:{isWebGL2:true}};const localStorage={getItem:k=>ablage[k]??null,setItem:(k,v)=>{ablage[k]=v}};
function geraet({fest=3,stufen=[3,8,11],schirm=1/60}){
 let n=0;return ()=>{n++;const roh=aus15?.002:(fest+stufen[level13()]*dyn*dyn)/1000*(1+.06*Math.sin(n*1.7));return Math.ceil(roh/schirm-1e-9)*schirm}
}
let wechsel=0,licht=0,aus15=false,steh=0,zeit=0,luecken=0;const still15=()=>steh>0&&zeit%steh<2;
function spiele(g,sekunden,jede){let z=0,war=level13();while(z<sekunden){const dt=g();aus15=adapt(min(.125,dt));if(aus15)luecken++;z+=dt;zeit+=dt;if(level13()!==war){licht++;war=level13()}jede?.(z,dt)}}
function neu(m=true,e='auto',q='auto',r='auto'){mobile=m;effects=e;prefQuality=q;rate13=r;fresh12();wechsel=licht=luecken=zeit=0;aus15=false}
fitBuffer=()=>{wechsel++};`;
const lauf = pruefung => t => { t.diagnostic(JSON.stringify(rechne(['hero', 'river', 'pace', { text: UMFELD.slice(UMFELD.indexOf('function geraet')) }], pruefung, { vorspann: UMFELD.slice(0, UMFELD.indexOf('function geraet')) }))); };

test('Regler: jedes Geraet wird in Sekunden fluessig, mit dem besten Bild, das es haelt', lauf(() => {
 const aus={};
 for(const [name,m,stufen,fest] of [['Telefon stark',true,[2,6,8],3],['Telefon mittel',true,[5,16,20],3],['Telefon schwach',true,[9,30,38],4],['Laptop stark',false,[2,5,8],2],['Laptop alt',false,[8,24,34],4]]){
  neu(m);const g=geraet({fest,stufen});let fluessig=0;
  spiele(g,40,(z,dt)=>{if(dt>.0217)fluessig=z});
  const l=ladder13(),haelt=l.findIndex(([e,q])=>(fest+stufen[e]*q*q)*1.06<=1000/60);
  assert(rung13===haelt,name+': Stufe '+rung13+' statt '+haelt);aus[name]=[l[rung13],+fluessig.toFixed(1)];
  // Die ersten sieben Sekunden sind die Suche. Danach darf nur ein kurzer Versuch nach oben ruckeln.
  let holprig=0;spiele(g,300,(z,dt)=>{if(dt>.0217)holprig+=dt});assert(holprig<12,name+': '+holprig.toFixed(1)+' s holprig in fuenf Minuten');
 }
 assert(aus['Telefon stark'][0][1]===1&&aus['Telefon stark'][0][0]===1,'starkes Telefon behaelt alles');
 return aus
}));

test('Regler: sehr langsame Bilder senken schneller, ein einzelner Haenger senkt nichts', lauf(() => {
 const dauer={};
 for(const ms of [50,80,115,125,230,600]){
  neu();let z=0;while(!rung13&&z<60){adapt(min(.125,ms/1000));z+=ms/1000}
  assert(z<=max(1.3,ms*.009),ms+' ms je Bild: erste Stufe erst nach '+z.toFixed(1)+' s');dauer[ms]=+z.toFixed(2)
 }
 neu();for(let i=0;i<600;i++)adapt(i%30?.0167:.125);
 assert(rung13===0,'zwei Haenger je Sekunde senken nichts');
 return dauer
}));

test('Regler: ein Schirm mit 30 Bildern oder ein bremsender Prozessor kostet kein Bild', lauf(() => {
 const aus={};
 // Stromsparen auf dem iPhone: der Schirm selbst zeigt nur 30 Bilder. Ein Versuch ganz unten zeigt es, danach bleibt das volle Bild.
 for(const [name,g] of [['Schirm 30',geraet({schirm:1/30})],['Prozessor',geraet({fest:38,stufen:[.2,.5,.7],schirm:1/240})]]){
  neu();let voll=0;spiele(g,20,z=>{if(rung13)voll=z});
  assert(rung13===0,name+': bleibt auf Stufe '+rung13);assert(voll<9,name+': volles Bild erst nach '+voll.toFixed(1)+' s');aus[name]=+voll.toFixed(1);
  // Danach nur seltene kurze Blicke auf ein kleineres Bild, nie ohne Licht.
  licht=0;let klein=0;spiele(g,600,(z,dt)=>{if(rung13)klein+=dt});assert(licht===0,name+': '+licht+' Lichtwechsel');assert(klein<9,name+': '+klein.toFixed(1)+' s kleiner in zehn Minuten');aus[name+' klein']=+klein.toFixed(1)
 }
 assert(aus['Schirm 30']<3,'der Schirm verraet sich an gleichmaessigen 33 ms');
 // Ein Haenger beim Laden kommt dazu.
 neu();for(let i=0;i<14;i++)adapt(.125);assert(rung13>0,'Haenger senkt');spiele(geraet({schirm:1/30}),60);assert(rung13===0,'kommt zurueck: '+rung13);
 // Stockt es am Anfang lange, gilt das danach nicht als normal.
 neu();spiele(()=>.12,9);spiele(geraet({fest:3,stufen:[4,30,40]}),60);assert(1/pace13.now>46,'gewoehnt sich nicht an langsame Bilder: '+pace13.now);
 // Prozessor mal mehr, mal weniger beschaeftigt: die Suche wird seltener, nicht dauernd.
 neu();const voll=geraet({fest:38,stufen:[.2,.5,.7],schirm:1/240}),leer=geraet({fest:25,stufen:[.2,.5,.7],schirm:1/240});let unten=0;
 for(let i=0;i<20;i++){spiele(voll,15,(z,dt)=>{if(rung13)unten+=dt});spiele(leer,15,(z,dt)=>{if(rung13)unten+=dt})}
 assert(unten<40,'in zehn Minuten '+unten.toFixed(0)+' s kleiner als noetig');aus.unten=+unten.toFixed(0);
 return aus
}));

test('Regler: kein Flackern, Schatten gehen hoechstens einmal probeweise an, freie Leistung wird genutzt', lauf(() => {
 // Stufe 1 haelt nie, Stufe 0 immer.
 neu();spiele(geraet({fest:2,stufen:[6,60,70]}),600);assert(level13()===0,'Licht '+level13());assert(licht<=3,licht+' Wechsel des Lichts');const l=licht;
 // Volle Groesse zu langsam, eine Stufe darunter schnell.
 neu();spiele(geraet({fest:2,stufen:[4,16,20]}),300);assert(wechsel<=16,wechsel+' Wechsel in fuenf Minuten');const w=wechsel;
 // Last faellt weg.
 spiele(geraet({fest:2,stufen:[2,5,6]}),200);assert(rung13===0,'zurueck auf voll: '+rung13);
 return {licht:l,wechsel:w}
}));

test('Regler: nach dem Stromsparen kommt das fluessige Bild von selbst zurueck, nach einer Pause sofort', lauf(() => {
 const aus={},spar=geraet({fest:4,stufen:[4,14,18],schirm:1/30}),frei=geraet({fest:4,stufen:[4,14,18]});
 neu();spiele(spar,30);assert(rung13===0&&pace13.cap>.03,'30 Bilder angenommen');licht=0;let ab=0;spiele(frei,300,(z,dt)=>{if(dt>.0217)ab=z});
 assert(1/pace13.now>55,'bleibt bei '+(1/pace13.now).toFixed(0)+' Bildern');assert(licht===0,'Licht bleibt an');aus.rung=rung13;aus.ab=+ab.toFixed(0);
 neu();spiele(spar,30);for(let i=0;i<30;i++)rest13(1/30);assert(pace13.cap>0,'der Schirm spart noch');for(let i=0;i<30;i++)rest13(1/60);assert(pace13.cap===0,'die Pause zeigt den schnellen Schirm');
 ab=0;spiele(frei,20,(z,dt)=>{if(dt>.0217)ab+=dt});assert(ab<6&&1/pace13.now>55,'nach der Pause: '+ab.toFixed(1));aus.pause=+ab.toFixed(1);
 return aus
}));

test('Regler: nach dem Stromsparen zaehlt der Schirm, sobald die Figur kurz steht, und wer nur rennt, wartet hoechstens gut zwei Minuten', lauf(() => {
 // Bis zum Beginn der ersten zehn Sekunden ohne ein langsames Bild, das Sparen endet an vielen verschiedenen Stellen.
 const messe=(stehen,stufen)=>{let schlimm=0,summe=0,n=0;for(let t0=20;t0<=620;t0+=17){
  neu();steh=stehen;spiele(geraet({fest:4,stufen,schirm:1/30}),t0);let z0=0,ok=null;spiele(geraet({fest:4,stufen}),600,(z,dt)=>{if(ok!=null)return;if(dt>.0217&&!aus15)z0=z;else if(z-z0>=10)ok=z0});
  ok??=600;schlimm=max(schlimm,ok);summe+=ok;n++}steh=0;return [Math.round(schlimm),Math.round(summe/n)]};
 const aus={};
 for(const [name,stufen] of [['mittel',[4,14,18]],['schwer',[9,30,38]]]){
  const mit=messe(20,stufen),ohne=messe(0,stufen);aus[name]={mit,ohne};
  assert(mit[0]<=45&&mit[1]<=30,name+', steht alle 20 s: '+mit);assert(ohne[0]<=150&&ohne[1]<=90,name+', rennt immer: '+ohne)
 }
 // Der Blick kostet fast nichts: je Halt hoechstens fuenf ausgelassene Bilder, und nur, solange der Schirm spart.
 neu();steh=20;spiele(geraet({schirm:1/30}),600);aus.luecken=luecken;assert(luecken>5&&luecken<=31*6,'ausgelassene Bilder '+luecken);assert(rung13===0);
 neu();steh=5;spiele(geraet({fest:3,stufen:[2,6,8]}),600);assert(luecken===0,'fluessiges Bild wird nicht unterbrochen');
 // Bremst der Prozessor und nicht der Schirm, hilft der Blick nicht. Er bleibt einmalig.
 neu();steh=5;spiele(geraet({fest:29,stufen:[.2,.5,.7],schirm:1/240}),600);aus.prozessor=luecken;assert(luecken<=30,'Prozessor: '+luecken);steh=0;
 return aus
}));

test('Regler: wechselnde Last laesst das Licht nicht flackern, eine kurze Stoerung kostet es nicht fuer immer', lauf(() => {
 let schlimm=0,summe=0,n=0;
 for(const m of [true,false])for(const stufen of [[4,9,11],[4,12,16],[6,16,22]])for(const alle of [10,20,45])for(const f of [1.2,1.4,1.6]){
  neu(m);const ruhig=geraet({fest:3,stufen}),voll=geraet({fest:3,stufen:stufen.map(v=>v*f)});
  for(let t=0;t<600;t+=2*alle){spiele(ruhig,alle);spiele(voll,alle)}
  schlimm=max(schlimm,licht);summe+=licht;n++
 }
 assert(schlimm<=5,schlimm+' Lichtwechsel in zehn Minuten');
 // Starkes Telefon, gemerkt ist die unterste Stufe, dazu eine Stoerung kurz nach dem Start.
 const stark=geraet({fest:3,stufen:[2,5,8]}),spaet={};
 for(const t of [4,8,10,11,12,16]){neu();ablage[paceKey]='[6,5]';recall13();spiele(stark,t);spiele(()=>.05,1.6);let ohne=0;spiele(stark,600,(z,dt)=>{if(!level13())ohne+=dt});assert(rung13===0,'Stoerung bei '+t+': Stufe '+rung13);assert(ohne<60,'Stoerung bei '+t+': '+ohne.toFixed(0)+' s ohne Licht');spaet[t]=+ohne.toFixed(0)}
 return {schlimm,mittel:+(summe/n).toFixed(1),spaet}
}));

test('Regler: feste Wahl bleibt fest, gemerkter Stand kommt wieder, CPU regelt nur die Aufloesung', lauf(() => {
 const lahm=()=>.07;
 neu(true,'2','1');assert(ladder13().length===1);spiele(lahm,20);assert(level13()===2&&rung13===0,'beides fest');
 neu(true,'2','auto');spiele(geraet({stufen:[5,20,30]}),30);assert(level13()===2&&dyn<1,'Effekte fest, Aufloesung gibt nach');
 neu(false,'auto','1');spiele(geraet({fest:2,stufen:[4,11,30]}),30);assert(dyn===1&&level13()===1,'Aufloesung fest, Leuchten geht: '+level13());
 neu(true);spiele(geraet({fest:4,stufen:[9,30,38]}),30);const r=rung13;assert(r>0);rung13=0;dyn=1;recall13();assert(rung13===r&&dyn===ladder13()[r][1],'gemerkt '+rung13);
 for(const v of ['','[]','[6,99]','[6,-1]','[4,2]','{"a":1}','[6,1.5]']){ablage[paceKey]=v;rung13=0;dyn=1;recall13();assert(rung13===0&&dyn===1,'kaputt: '+v)}
 // Rechnet die CPU, sind 25 Bilder noch kein Grund zu verkleinern. Mitten im Lauf gewechselt bleibt der Regler heil.
 neu(false);spiele(lahm,3);renderer.isCPU=true;assert(level13()===0);adapt(.05);spiele(()=>.04,10);
 fresh12();spiele(()=>.04,20);assert(dyn===1,'25 Bilder reichen');spiele(()=>.02+.1*dyn*dyn,20);assert(dyn===.625,'langsame CPU: '+dyn);
 renderer.isCPU=false;return {r}
}));

test('Bildrate: Telefone zeichnen hoechstens rund 60 Bilder, auf Wunsch 30, am Schirm mit 60 oder 90 faellt keines aus', lauf(() => {
 const zaehle=(hz,runde)=>{let n=0;last=0;for(let i=1;i<=hz*4;i++){let ms=1000+i*1000/hz;if(runde)ms=Math.round(ms);if(due13(ms)){n++;last=ms}}return Math.round(n/4)};
 const aus={};
 for(const [m,r,hz,soll] of [[true,'auto',60,60],[true,'auto',90,90],[true,'auto',120,60],[true,'auto',144,72],[true,'max',120,120],[false,'auto',144,144],[true,'30',60,30],[false,'30',144,29],[true,'30',120,30],[true,'30',90,30]]){
  mobile=m;rate13=r;for(const runde of [false,true]){const n=zaehle(hz,runde);assert(Math.abs(n-soll)<=2,[m,r,hz,runde]+': '+n);aus[r+hz+(m?'T':'')]=n}
 }
 last=5000;assert(due13(20),'neue Zeitrechnung');rate13='30';mobile=true;neu(true,'auto','auto','30');spiele(()=>1/30,20);assert(rung13===0,'gewollte 30 Bilder gelten nicht als langsam');
 return aus
}));

test('Geraetetest: Empfehlung laesst dem Spiel ein Viertel der Zeit', lauf(() => {
 assert(advice13([2,6,9])===2);assert(advice13([2,6,13])===1);assert(advice13([12,14,20])===0);assert(advice13([13,20,30])===-1);assert(advice13([4])===0);
 assert(mid13([5,1,9,2,3])===3);return 'ok'
}));
