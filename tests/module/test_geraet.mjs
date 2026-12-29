import test from 'node:test';
import { rechne } from './laden.mjs';

const rohr = `let sound=true,audioCtx=null,free=false,town=null,dyn=1,built15={ms:0,long:0},pace13={now:0},rung13=0,stufe=2;const PI=Math.PI,TAU=2*PI,max=Math.max,min=Math.min,abs=Math.abs,hypot=Math.hypot,document={title:'Deja Vu Aareplay R16 · Test'},navigator={userAgent:'Mozilla/5.0 (Probe)',maxTouchPoints:5};
 const lightNames13=['Ohne','Schatten','Leuchten'],mid13=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],level13=()=>stufe,advice13=()=>1,innerWidth=800,innerHeight=360,devicePixelRatio=2.75,fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.00',lean15=e=>e.altitudeAngle??null,cos15=Math.cos,performance={now:()=>0};
 const run15={ms:new Uint32Array(126),time:0,level:[0,0,0],moves:0,rung:-1};`;
const ALLE = { vorspann: rohr };
const pruefe = f => rechne(['bench'], `()=>(${f})()`, ALLE);

test('Geraetetest: Finger zaehlen, Takt aus den echten Zeitpunkten, Druck und Winkel des Stifts', () => pruefe(() => {
 const t={},e=(type,id,ms,m={})=>({type,pointerId:id,pointerType:'touch',timeStamp:ms,...m});
 for(const id of [1,2,3])feel15(t,e('pointerdown',id,100),104);assert.equal(t.touch.most,3);
 // Ein Ereignis traegt mehrere Meldungen im Abstand von 8 ms: 125 je Sekunde, nicht 62.
 for(let k=0;k<20;k++){const ms=100+16*(k+1),teile=[e('pointermove',1,ms-8),e('pointermove',1,ms)];feel15(t,{...e('pointermove',1,ms),getCoalescedEvents:()=>teile},ms+5)}
 assert.equal(rate15(t.touch),125);assert.equal(mid13(t.touch.wait),5);
 feel15(t,e('pointercancel',2,500),501);feel15(t,e('pointerup',3,500),501);assert.equal(t.touch.lost,1);assert.equal(t.touch.on.size,1);feel15(t,e('pointerup',1,500),501);feel15(t,e('pointerdown',4,900),901);assert.equal(t.touch.most,3,'nacheinander ist nicht gleichzeitig');
 // Aeltere Browser: gesammelte Meldungen ohne eigene Zeit. Dann gilt das Ereignis selbst, eine Pause zaehlt nicht mit.
 const u={};feel15(u,e('pointerdown',1,0.5),1);for(let k=1;k<=10;k++)feel15(u,{...e('pointermove',1,10*k),getCoalescedEvents:()=>[e('pointermove',1,0),e('pointermove',1,0)]},10*k);feel15(u,e('pointermove',1,900),900);assert(abs(rate15(u.touch)-100)<=6,'Takt '+rate15(u.touch));
 const s={};for(let k=0;k<=10;k++)feel15(s,{...e(k?'pointermove':'pointerdown',7,10*k),pointerType:'pen',pressure:k/20,altitudeAngle:PI/2-k*.08},10*k);
 assert.deepEqual([s.pen.lo,s.pen.hi,s.pen.press.size],[.05,.5,10]);assert(abs(s.pen.flat-(PI/2-.8))<1e-9&&s.pen.steep===PI/2);
 check15.touch={...t,...s};const zeilen=report13().join('|');assert.match(zeilen,/Finger: 3 gleichzeitig \(Gerät nennt 5\) · 125 Meldungen\/s · 5,0 ms bis zum Spiel · 1 × vom System abgebrochen/);assert.match(zeilen,/Stift: 100 Meldungen\/s .*Druck 0,05 bis 0,50 in 10 Stufen · Winkel 44° bis 90°/);assert.doesNotMatch(zeilen,/NaN|undefined|Infinity/)
}));

test('Geraetetest: Controller in Ruhe und in Bewegung, Wechsel des Controllers beginnt von vorn', () => pruefe(() => {
 const t={},g={id:'A',mapping:'standard',axes:[.05,.02,0,0],buttons:[{pressed:false},{pressed:false}]};
 // Ein Stick ohne Drift, langsam einmal ganz herum gedreht: Unterwegs hat er jeden Wert, in Ruhe nur seinen.
 let ms=0;const bild=(axes,druck=false,n=1)=>{while(n--){g.axes=axes;g.buttons[1].pressed=druck;grip15(t,g,ms+=16)}};
 bild([.05,.02,0,0],false,60);for(let k=0;k<=40;k++)bild([.05+.95*k/40,.02,0,0],k===20);for(let k=0;k<60;k++)bild([cos15(k/60*TAU),Math.sin(k/60*TAU),0,0]);for(let k=40;k>=0;k--)bild([.05+.95*k/40,.02,0,0]);bild([.05,.02,0,0],false,60);
 assert(t.std&&t.down.size===1&&abs(t.rest-hypot(.05,.02))<1e-9&&t.reach>=1,'Ruhe '+t.rest);
 bild([0,0,0,.12],false,60);assert(abs(t.rest-.12)<1e-9,'Drift nicht erkannt: '+t.rest);
 grip15(t,{id:'B',mapping:'',axes:[1,0,0,0],buttons:[]});assert.deepEqual([t.std,t.down.size,t.rest],[false,0,null]);check15.pad=t;assert.match(report13().join('|'),/Controller: B · Belegung unbekannt · 0 von 0 Tasten gedrückt · Stick bis 1,00, in Ruhe –/)
}));

test('Geraetetest: Anteile der Bildzeiten, und ohne Messung bleibt der Text kurz', () => pruefe(() => {
 const l=new Uint32Array(126);l[16]=95;l[33]=4;l[80]=1;assert.deepEqual([share15(l,.5),share15(l,.95),share15(l,.99),share15(l,1)],[16,16,33,80]);
 assert.equal(report13().length,2);run15.time=120;run15.ms.set(l);run15.level=[0,30,90];run15.moves=2;
 assert.match(report13().at(-1),/^Gespielt: 2:00 · .*95 % unter 17 ms, 99 % unter 34 ms · Ohne 0 %, Schatten 25 %, Leuchten 75 % · 2 Wechsel$/);
 assert.equal(big15(1234567),'1 234 567');assert.equal(big15(999),'999');assert.equal(de15(2.345,2),'2,35')
}));

test('Geraetetest: halbe Aufloesung zeigt, was das Geraet bremst', () => rechne(['hero', 'river', 'pace'], () => {
 // Drei Viertel der Bildpunkte fallen weg. Bleibt die Zeit gleich, liegt es nicht an ihnen.
 assert.deepEqual([[20,5],[20,8],[20,12.5],[20,17],[20,20],[20,23],[0,0]].map(a=>choke16(...a).kind),['Bildpunkte','Bildpunkte','beides etwa gleich','Stadt und Aufrufe','Stadt und Aufrufe','Stadt und Aufrufe','Stadt und Aufrufe']);
 assert.equal(choke16(20,5).fill,1);assert.equal(choke16(20,24).fill,0)
}, { vorspann: 'let mode="home",mobile=false,renderer=null,camera=null,scene=null;' }));
