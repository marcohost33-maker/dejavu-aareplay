import {starte,oeffne} from './spiel.mjs'
import {dosenLauf} from './dosenweg.mjs'
import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
let b
before(async()=>b=await starte());after(()=>b?.close())
async function run(fn,optionen={}){
 const a=await oeffne(b,{breite:768,hoehe:432,...optionen}),s=a.seite
 try{await s.evaluate(()=>{enterTown(10);P.show=0;bild(3);learn13.mask=allSteps13});await fn(s,a);assert.deepEqual(a.probleme,[])}finally{await a.schliesse()}
}
// Der Laeufer rechnet nur. Bilder kosten in der Software-Darstellung ein Vielfaches davon.
const still=s=>s.evaluate(()=>{draw=()=>{};map9=()=>{}})

test('Kompass allein fuehrt zu allen zwoelf Dosen, ueber beide Bruecken und auf drei Daecher',async t=>run(async s=>{
 await still(s);const r=await s.evaluate(dosenLauf,{})
 t.diagnostic(JSON.stringify(r));assert.ok(r.ok&&r.dosen===12,'stehen geblieben: '+JSON.stringify(r));assert.equal(r.leben,160,'Weg kostet Leben: '+r.leben);assert.ok(r.metres>2000)
}))
test('Luftlinie allein bleibt an der ersten Hauswand stehen',async()=>run(async s=>{
 await still(s);const r=await s.evaluate(dosenLauf,{luftlinie:true});assert.equal(r.fehler,undefined);assert.equal(r.ok,false);assert.equal(r.dosen,0)
}))
test('Aus dem Wasser, von Daechern, Balkonen, Ballen und Gelaendern findet der Kompass einen Weg',async t=>run(async s=>{
 await still(s)
 // Jeder Ort blieb in einer Fassung waehrend der Entwicklung haengen. c: die einzige Dose, die noch fehlt.
 const orte=[[-24,12.1,5,true],[-46.5,15.5,2,true],[-42.2,5.8,8,true],[74.7,163.6,6,true],[88.1,128,5,true],[-85.31,138.74,8],[-64.8,189.2,3],[74.4,173.4,5],[-240.4,285.4,10],[-25.2,46.4,8],[-78.2,48.2,8],[-140.9,-58.5,2],[-146.2,-81.9,2],[-91.4,143,0],[-117,148,3],[-130,143,0]]
 await s.evaluate('window.lauf='+dosenLauf)
 const r=await s.evaluate(orte=>orte.map(([x,z,c,nass=false])=>{
  const tief=c===8&&x===-85.31,g=nass?{y:0,type:'Aare'}:townSurface(x,z,tief?town.map.ground(x,z)+.3:60)
  deeds.cans=4095&~(1<<c);bag.hp=100;pick23.c=null;nav20=null;P={...blank(),x,s:-z,y:g.y,wallT:0,safe:[x,g.y,-z],surface:g.type,ground:!nass};if(nass)dive16(P)
  let e;try{e=lauf({takte:24000})}catch(f){e={ok:false,fehler:f.message}}
  return {ort:[x,z,g.type],ok:e.ok,sekunden:e.sekunden,leben:bag.hp,fehler:e.fehler,ziel:e.ziel,at:e.at,note:e.note}
 }),orte)
 // Die geschaetzte Schwimmzeit gegen die geschwommene: mit dem Strom und dagegen. Gegen den Strom kommt ruhiges Schwimmen nicht an.
 const strom=await s.evaluate(()=>[[0,12],[0,-12]].map(([dx,dz])=>{
  const z=100,m=town.map,x=(m.flow(z)-m.half(z)+m.islandCenter(z)-m.islandWidth(z))/2;P={...blank(),x,s:-z,y:0,wallT:0,safe:[x,0,-z]};dive16(P)
  for(let k=0;k<120;k++)exploreStep({});const a={x:P.x,z:-P.s},b={x:a.x+dx,z:a.z+dz},soll=swim23(a,b);let k=0,d=12
  for(;k<3600&&d>.8;k++){const X=b.x-P.x,Z=-(b.z+P.s);d=hypot(X,Z);exploreStep({x:X/d,z:Z/d})}
  return [+soll.toFixed(1),+(k*H).toFixed(1),+d.toFixed(1)]
 }))
 t.diagnostic(JSON.stringify(strom));assert.ok(Math.abs(strom[0][0]-strom[0][1])<1,'mit dem Strom '+strom[0]);assert.ok(strom[1][0]>30&&strom[1][2]>10,'gegen den Strom '+strom[1])
 t.diagnostic(JSON.stringify(r.map(x=>[...x.ort,x.sekunden,x.leben])));assert.deepEqual(r.filter(x=>!x.ok),[]);assert.equal(r.filter(x=>x.ort[2]==='Aare').length,5)
}))
test('Jeder Weg ist begehbar, quert die Aare nur auf den Bruecken und kostet je Bild wenig',async t=>run(async s=>{
 await still(s)
 const r=await s.evaluate(()=>{
  let max=0,summe=0,wege=0,bruecke=0;const fehlt=[],falsch=[],ms=[]
  for(const ort of [10,7,2,5]){enterTown(ort);learn13.mask=allSteps13;for(let k=0;k<30;k++)exploreStep({})
   for(let c=0;c<12;c++){
    deeds.cans=4095&~(1<<c);pick23.c=null;nav20=null;let zeit=0,k=0
    do{const t=performance.now();compass13();const d=performance.now()-t;ms.push(d);zeit+=d}while(nav20?.search&&++k<4000)
    const path=nav20?.path;if(!path?.length){fehlt.push([ort,cans13[c].name]);continue}
    wege++;max=Math.max(max,zeit);summe+=zeit;let a={x:P.x,z:-P.s,y:P.y},steg=false
    for(const p of path){
     const q={x:p.x,z:p.z};if(!segment23(a,q,.28)){falsch.push(['Hindernis',ort,cans13[c].name,a.x,a.z,p.x,p.z]);break}
     let y=a.y;for(let u=0,n=Math.ceil(dist9(a,q)/.2);u<=n;u++){const x=mix(a.x,q.x,u/n),z=mix(a.z,q.z,u/n);y=townSurface(x,z,y+.3)?.y??y;if(wet16(x,z)){const e=town.map.spanAt13(x,z);if(!e||y<town.map.deck13(e,x,z)-.05)falsch.push(['Aare',ort,cans13[c].name,x,z]);steg=true}}
     a=q
    }
    if(steg)bruecke++
   }}
  ms.sort((a,b)=>a-b);return {wege,bruecke,fehlt,falsch:falsch.slice(0,9),max:Math.round(max),mittel:Math.round(summe/wege),p95:+ms[Math.floor(ms.length*.95)].toFixed(2)}
 })
 t.diagnostic(JSON.stringify(r));assert.deepEqual(r.fehlt,[]);assert.deepEqual(r.falsch,[]);assert.equal(r.wege,48);assert.ok(r.bruecke>=20,'Bruecken: '+r.bruecke);assert.ok(r.p95<12,'Suche haelt das Bild auf: '+r.p95)
}))
test('Pfeil, Blick und Karte zeigen denselben Weg, das Ziel wechselt nicht unterwegs',async t=>run(async s=>{
 const r=await s.evaluate(()=>{
  const blick=()=>{compass13();const a=parseFloat($('needle9').style.transform.slice(7));tapTour9();compass13();return [Math.abs(turn13(a))>.02,+Math.abs(turn13(parseFloat($('needle9').style.transform.slice(7)))).toFixed(6),$('navNote9').textContent]}
  const hin=(x,z,y,art,c)=>{deeds.cans=4095&~(1<<c);pick23.c=null;nav20=null;off23.p=shore23.p=null;P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z],surface:art,ground:art!=='Aare'};if(art==='Aare')dive16(P);yaw=.7;for(let k=0;k<4000;k++){compass13();if(!nav20?.search)break}}
  const out={};let g=townSurface(-60,150,3);hin(-60,150,g.y,g.type,5);out.weg=blick();
  townMap();const cv=$('plan'),q=cv.getContext('2d'),box=cv.width/720*.89,spanne=town.map.spans13[0],mitte=(spanne.a+spanne.b)/2
  const px=q.getImageData(Math.round(cv.width/2+mitte*box)-4,Math.round(cv.height/2+spanne.z*box)-6,9,13).data;out.karte=[...Array(px.length/4).keys()].some(i=>px[i*4]===51&&px[i*4+1]===249&&px[i*4+2]===255);change('game')
  g=townSurface(-117,148,60);hin(-117,148,g.y,g.type,3);out.dach=blick();hin(-20,100,0,'Aare',5);out.wasser=blick()
  // Zwei Dosen fehlen. Die naehere zu Fuss bleibt das Ziel, auch wenn die andere unterwegs in der Luftlinie naeher liegt.
  g=townSurface(-60,60,3);hin(-60,60,g.y,g.type,5);deeds.cans=4095&~(1<<5)&~(1<<3);pick23.c=null;compass13();const ziel=pick23.c,namen=new Set
  for(let k=0;k<1500;k++){compass13();namen.add(pick23.c?.name);const u=yaw+parseFloat($('needle9').style.transform.slice(7));exploreStep(nav20?.search?{}:{x:sin(u),z:cos(u)})}
  out.ziele=[...namen];out.weiter=ziel.name
  // Auch wer kurz neben einer anderen Dose steht, behaelt sein Ziel.
  const nah=cans13[deeds.cans&8?5:deeds.cans&32?3:pick23.c.i===3?5:3];out.bleibt=gold23({x:nah.x,z:nah.z,y:nah.y})===pick23.c&&nah!==pick23.c
  // Wer deutlich weggeht, bekommt die Dose, die jetzt naeher liegt.
  const o=pick23;o.best=10;keep23({x:P.x,z:-P.s},10+away23+1);out.los=o.c===null
  return out
 })
 t.diagnostic(JSON.stringify(r))
 assert.ok(r.weg[0]&&r.weg[1]<1e-5&&/^Weg · 11 von 12$/.test(r.weg[2]));assert.ok(r.karte,'kein Weg auf der Bruecke der Karte')
 assert.ok(r.dach[1]<1e-5&&r.dach[2]==='Erst hinunter');assert.ok(r.wasser[1]<1e-5&&r.wasser[2]==='Ans Ufer');assert.deepEqual(r.ziele,[r.weiter]);assert.equal(r.bleibt,true);assert.equal(r.los,true)
}))
test('Zwischenzeiten: Vergleich je Tor, nur zur passenden Bestzeit, Sicherung und Import',async t=>run(async(s,a)=>{
 const r=await s.evaluate(()=>{
  const uferlauf=(sprint,bis)=>{startRace(0);let n=0,vor='';const r=P.race;while(mode==='game'&&n++<4000){const i={x:1,z:clamp((54+P.s)*2,-1,1),sprint};exploreStep(i);raceStep(i);if(P.race){raceHud();const e=$('trial').querySelector('.delta23');if(e)vor=e.textContent+'|'+e.className}if(bis&&r.splits.length===bis)break}return {ticks:r.ticks,splits:r.splits,vor,ref:r.ref,zeilen:mode==='finish'?[...$('sheet').querySelectorAll('.row')].map(e=>e.textContent):null}}
  const out={};out.erster=uferlauf(false);out.gespeichert=localStorage.getItem(splitKey23)
  out.schneller=uferlauf(true);out.langsamer=uferlauf(false)
  // Nach zweieinhalb Sekunden ist der Vergleich wieder weg.
  const l=uferlauf(true,1),z=P.race;z.ticks=z.splits[0]+299;raceHud();out.da=!!$('trial').querySelector('.delta23');z.ticks++;raceHud();out.weg=!$('trial').querySelector('.delta23');endRace()
  const v=snapshot9().save;out.datei=v.splits23;out.neu=checkSave9(JSON.parse(JSON.stringify(v))).out.get(splitKey23)
  const alt=JSON.parse(JSON.stringify(v));delete alt.splits23;delete alt.laps24;out.alt=checkSave9(alt).out.has(splitKey23)
  out.falsch=[[],null,{0:[1,2]},{0:[3,2,1]},{0:[1,2,3]},{3:[1,2,3]},{0:[1,2,'3']},{0:[0,1,v.times[1]]},{2:[1,2,3,4,5]}].filter(q=>{try{checkSave9({...v,splits23:q});return true}catch{return false}}).length
  // Eine fremde Bestzeit gibt keine Zwischenzeiten als ihre eigenen aus, auch kaputter Text schadet nicht.
  localStorage.setItem(trialKey(0),String(v.times[1]-5));out.fremd=[best23(0,trialBest(0)),Object.keys(snapshot9().save.splits23).length]
  localStorage.setItem(splitKey23,'{"0":[');out.kaputt=[JSON.stringify(readSplits23()),uferlauf(true,1).vor];endRace()
  localStorage.setItem(trialKey(0),String(v.times[1]));localStorage.setItem(splitKey23,out.neu);return out
 })
 t.diagnostic(JSON.stringify(r))
 assert.equal(r.erster.vor,'');assert.deepEqual(JSON.parse(r.gespeichert),{0:r.erster.splits});assert.equal(r.erster.zeilen.length,3)
 assert.match(r.schneller.vor,/^−\d+\.\d\d vorn\|delta23 vorn$/);assert.match(r.langsamer.vor,/^\+\d+\.\d\d zurück\|delta23 nach$/)
 const soll=((r.erster.splits[2]-r.schneller.splits[2])/120).toFixed(2);assert.ok(r.schneller.zeilen[2].includes('−'+soll+' vorn'),r.schneller.zeilen[2])
 assert.deepEqual(r.langsamer.ref,r.schneller.splits,'langsamer Lauf aendert den Vergleich');assert.deepEqual([r.da,r.weg],[true,true])
 assert.deepEqual(r.datei,{0:r.schneller.splits});assert.deepEqual(JSON.parse(r.neu),r.datei);assert.equal(r.alt,false);assert.equal(r.falsch,0)
 assert.deepEqual(r.fremd,[null,0]);assert.deepEqual(r.kaputt,['{}',''])
 await s.reload();await s.waitForFunction(()=>typeof world==='object'&&!!world)
 assert.deepEqual(await s.evaluate(()=>best23(0,trialBest(0))),r.schneller.splits)
}))
test('Vergleichslauf: Bestzeit ohne Zwischenzeiten, benannter Vergleich, groesster Verlust, Sicherung',async(t)=>run(async(s,a)=>{
 const r=await s.evaluate(()=>{
  // tempo: ab welcher Stelle gesprintet wird. So verliert ein Lauf nur auf einem Abschnitt.
  const lauf=tempo=>{startRace(0);let n=0,vor='';const r=P.race;while(mode==='game'&&n++<4000){const i={x:1,z:clamp((54+P.s)*2,-1,1),sprint:tempo(P.x)};exploreStep(i);raceStep(i);if(P.race){raceHud();vor=$('trial').querySelector('.delta23')?.textContent||vor}}return {ticks:r.ticks,splits:r.splits,vor,ref:r.ref,satz:$('words24')?.textContent,titel:$('sheet').querySelector('h2').textContent}}
  const out={};localStorage.setItem(trialKey(0),'600')
  out.erster=lauf(()=>false);out.best=trialBest(0);out.eigene=best23(0,600)
  out.gleich=lauf(()=>false);out.mitte=lauf(x=>x<-39||x>-9);out.langsam=lauf(()=>false)
  const v=snapshot9().save;out.datei=[v.splits23,v.laps24];const neu=q=>checkSave9(JSON.parse(JSON.stringify(q))).out.get(splitKey23);out.neu=neu(v)
  // Eine Datei aus R23 kennt laps24 nicht, eine aelteste kennt beides nicht.
  const alt={...v};delete alt.laps24;out.r23=neu(alt);delete alt.splits23;out.r22=checkSave9(alt).out.has(splitKey23)
  const l=out.mitte.splits;out.falsch=[[],null,{0:[1,2,600]},{0:[1,2,599]},{0:[1,2]},{1:[900,1000]},{0:l,1:[900,1000]}].filter(q=>{try{checkSave9({...v,laps24:q});return true}catch{return false}}).length
  const doppelt={...v,times:[...v.times]};doppelt.times[1]=l[2];doppelt.splits23={0:l};out.doppelt=0;try{checkSave9(doppelt);out.doppelt=1}catch{}
  // Schneller als die Bestzeit: gehoert zu etwas anderem und zaehlt nie.
  out.fremd=lap24(0,l[2]+1);out.ohne=lap24(0,0)
  // Jetzt die Bestzeit schlagen: Ab da ist sie selbst der Vergleich.
  localStorage.setItem(trialKey(0),String(l[2]-1));out.sieg=lauf(()=>true);out.danach=lauf(()=>false)
  // Voller Speicher beim besten Lauf, danach geht er wieder: Bestzeit und Zwischenzeiten kommen zusammen nach.
  localStorage.removeItem(trialKey(0));localStorage.removeItem(splitKey23);delete loose23[0];const setze=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('voll')}
  const voll=lauf(()=>true);out.voll=[localStorage.getItem(trialKey(0)),localStorage.getItem(splitKey23)];Storage.prototype.setItem=setze;lauf(()=>false)
  out.wieder=[localStorage.getItem(trialKey(0))===String(voll.ticks),JSON.stringify(readSplits23()[0])===JSON.stringify(voll.splits),Object.keys(loose23).length]
  // Zwei Tabs: Hier liegt ein Lauf, der sich nicht speichern liess, der andere Tab hat inzwischen einen schnelleren abgelegt. Der schnellere bleibt.
  const zwei=(best,dort,lose,waehrend)=>{const legt=l=>localStorage.setItem(splitKey23,JSON.stringify({0:l}));localStorage.setItem(trialKey(0),String(best));legt(dort);if(lose)loose23[0]=lose;let n=0;const l=lauf(()=>{if(waehrend&&++n===60)legt(waehrend);return false});return [l.ref,readSplits23()[0],Object.keys(loose23).length,l.ticks]}
  out.zwei=[zwei(600,[300,600,900],[350,700,1000]),zwei(600,[200,400,600],[350,700,1000]),zwei(600,[350,700,1000],[300,600,900]),zwei(600,[700,1400,86000],null,[300,600,900])]
  // Ein kaputter Eintrag nimmt die anderen nicht mit.
  localStorage.setItem(splitKey23,JSON.stringify({0:voll.splits,1:[5,3],7:[1]}));out.einzeln=JSON.stringify(readSplits23())===JSON.stringify({0:voll.splits});return out
 })
 t.diagnostic(JSON.stringify(r))
 assert.equal(r.best,600);assert.equal(r.eigene,null);assert.equal(r.erster.ref,null);assert.equal(r.erster.vor,'');assert.match(r.erster.satz,/^Ab jetzt zeigt jedes Tor/);assert.ok(!r.erster.titel.includes('Bestzeit'))
 assert.deepEqual(r.gleich.ref,r.erster.splits);assert.equal(r.gleich.vor,'±0.00 zum Vergleichslauf');assert.match(r.gleich.satz,/^Verglichen mit deinem schnellsten Lauf mit Zwischenzeiten, 0:\d\d\.\d\d\.$/)
 assert.match(r.mitte.vor,/^−\d+\.\d\d zum Vergleichslauf$/);assert.deepEqual(r.langsam.ref,r.mitte.splits,'schnellster Lauf ist der Vergleich')
 const teil=(l,i)=>l[i]-(l[i-1]||0),verlust=[0,1,2].map(i=>teil(r.langsam.splits,i)-teil(r.mitte.splits,i)),gross=Math.max(...verlust)
 assert.ok(r.langsam.satz.endsWith('Am meisten verloren bis '+['Westufer','Flussmitte','Insel'][verlust.indexOf(gross)]+': '+(gross/120).toFixed(2)+' s.'),r.langsam.satz)
 assert.deepEqual(r.datei,[{},{0:r.mitte.splits}]);assert.deepEqual(JSON.parse(r.neu),{0:r.mitte.splits});assert.equal(r.r23,null);assert.equal(r.r22,false);assert.deepEqual([r.falsch,r.doppelt],[0,0])
 assert.deepEqual([r.fremd,r.ohne],[null,null]);assert.ok(r.sieg.titel.includes('Bestzeit'));assert.match(r.danach.vor,/ zurück$/);assert.ok(!r.danach.satz.startsWith('Verglichen'))
 const l9=[300,600,900],l6=[200,400,600];assert.ok(r.zwei.every(z=>z[3]>1000&&z[3]<86000));assert.deepEqual(r.zwei.map(z=>z.slice(0,3)),[[l9,l9,0],[l6,l6,0],[l9,l9,0],[[700,1400,86000],l9,0]],'schnellster Lauf bleibt')
 assert.deepEqual(r.voll,[null,null]);assert.deepEqual(r.wieder,[true,true,0]);assert.equal(r.einzeln,true)
}))
test('Freier Lauf auf langsamem Geraet: Pfeil immer da, Weg schliesst an, Ecke und andere Ufer',async t=>run(async s=>{
 await still(s);const r=await s.evaluate(()=>{
  // Jede Abfrage der Uhr kostet zwei Millisekunden. So bekommt die Suche je Bild genau zwoelf Schritte, auf jedem Rechner gleich viele.
  const uhr=performance.now.bind(performance);let mehr=0;performance.now=()=>uhr()+(mehr+=2)
  let seed=5;const rnd=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const len=(p,l)=>l.reduce((s,q,i)=>s+dist9(i?l[i-1]:p,q),0),frisch=(pos,c)=>{const it=foot23(pos,goal23(c,pos));let r;do r=it.next();while(!r.done);return r.value},hier=()=>({x:P.x,z:-P.s,y:P.y})
  const zeigt=()=>yaw+parseFloat($('needle9').style.transform.slice(7)),out={bilder:0,ohne:0,weg:0,danach:0,umweg:[],bruecke:[],ecke:[],leute:null}
  for(const [ort,c] of [[2,6],[10,5],[10,0],[5,5],[3,5]]){
   enterTown(ort);learn13.mask=allSteps13;deeds.cans=4095&~(1<<c);pick23.c=null;nav20=null;let u=rnd()*6.28,da=false
   for(let k=0;k<330;k++){
    compass13();const w=!!nav20?.path.length;if(dist9(cans13[c],hier())>1.6){out.bilder++;if($('needle9').hidden)out.ohne++}
    if(k===1&&nav20?.search&&part23(P.x,-P.s,P.y)!==part23(cans13[c].x,cans13[c].z,cans13[c].y)){const g=gates23(part23(P.x,-P.s,P.y),part23(cans13[c].x,cans13[c].z,cans13[c].y)).find(g=>dist9(g,hier())>3);out.bruecke.push(+abs(turn13(zeigt()-Math.atan2(g.x-P.x,-P.s-g.z))).toFixed(4))}
    da||=w;if(da){out.danach++;if(w)out.weg++}
    const x0=P.x,s0=P.s;for(let j=0;j<4;j++)exploreStep({x:sin(u),z:cos(u),sprint:true});if(P.mode)break;if(hypot(P.x-x0,P.s-s0)<.08)u+=1+rnd()*2
   }
   // Stehen bleiben: Nach kurzer Zeit ist der gezeigte Weg so kurz wie einer, der hier neu beginnt.
   if(P.mode)continue;for(let k=0;k<30;k++){compass13();for(let j=0;j<4;j++)exploreStep({})}
   for(let k=0;k<900&&(nav20?.search||nav20?.fresh);k++)compass13();const neu=frisch(hier(),cans13[c]);if(neu&&nav20?.path.length)out.umweg.push(+(len(hier(),nav20.path)/len(hier(),neu.slice(1))).toFixed(3))
  }
  // Wer in weitem Bogen woandershin geht, bekommt unterwegs den besseren Weg. Sonst fuehrte die alte Linie im Bogen zurueck.
  enterTown(10);learn13.mask=allSteps13;deeds.cans=4095&~(1<<10);pick23.c=null;nav20=null;const bogen=frisch(hier(),cans13[3]);for(let k=0;k<900;k++){compass13();if(!nav20?.search)break}
  let at=hier();for(const q of bogen.slice(1)){const n=Math.ceil(dist9(at,q)/.3);for(let j=1;j<=n;j++){const x=mix(at.x,q.x,j/n),z=mix(at.z,q.z,j/n),g=townSurface(x,z,P.y+.3);P.x=x;P.s=-z;P.y=g.y;P.surface=g.type;P.ground=true;compass13()}at=q}
  for(let k=0;k<900&&(nav20?.search||nav20?.fresh);k++)compass13();out.bogen=+(len(hier(),nav20.path)/len(hier(),frisch(hier(),cans13[10]).slice(1))).toFixed(3)
  const hin=(x,z)=>{const g=townSurface(x,z,town.map.ground(x,z)+.3);nav20=null;pick23.c=null;P={...blank(),x,s:-z,y:g.y,wallT:0,safe:[x,g.y,-z],surface:g.type,ground:true}}
  for(const [x,z,c] of [[-163,-305,7],[-315,-262,6]]){hin(x,z);deeds.cans=4095&~(1<<c);for(let k=0;k<3000;k++){compass13();if(!nav20?.search)break}out.ecke.push(nav20?.path.length>5&&!nav20.failed)}
  // Der Farbweg nimmt denselben Weg, auch vom anderen Ufer.
  hin(100,150);print19={...print19,on:true,n:0};for(let k=0;k<3000;k++){compass13();if(!nav20?.search)break}out.leute=[nav20?.who===target19(),nav20.path.some(q=>town.map.spanAt13(q.x,q.z)),dist9(nav20.path.at(-1),target19())<1.7]
  // Die Meter im Namen des Knopfs sind gerundet. Sonst liest eine Sprachausgabe jeden Schritt vor.
  out.name=$('way9').getAttribute('aria-label');print19={...print19,on:false};performance.now=uhr;return out
 })
 t.diagnostic(JSON.stringify(r))
 assert.ok(r.bilder>1200);assert.equal(r.ohne,0,'Pfeil fehlt');assert.ok(r.weg/r.danach>.93,'Weg fehlt nach der ersten Suche zu oft: '+r.weg+' von '+r.danach);assert.ok(r.bruecke.length>=3&&r.bruecke.every(v=>v<.01),'waehrend der Suche nicht zur Bruecke')
 assert.ok(r.umweg.length>=3&&r.umweg.every(v=>v<1.12),'Umweg '+r.umweg);assert.ok(r.bogen<1.1,'Umweg nach dem Bogen '+r.bogen);assert.deepEqual(r.ecke,[true,true]);assert.deepEqual(r.leute,[true,true,true]);assert.match(r.name,/^Nia, Weg · 1\/6, rund \d+0 Meter\. Blick ausrichten$/)
}))
test('Taste F und rechter Stick: zuerst hinter die Figur, dann zum Pfeil, im Wasser sofort',async t=>run(async s=>{
 const pfeil=()=>s.evaluate(()=>{for(let k=0;k<4000&&(!k||nav20?.search);k++)compass13();return +Math.abs(turn13(parseFloat($('needle9').style.transform.slice(7)))).toFixed(5)}),hinten=()=>s.evaluate(()=>+Math.abs(turn13(yaw-Math.PI+P.face)).toFixed(5))
 await still(s);await s.evaluate(()=>{const g=townSurface(-60,150,3);P={...blank(),x:-60,s:-150,y:g.y,wallT:0,face:2.2,safe:[-60,g.y,-150],surface:g.type,ground:true};yaw=1.9});const r={}
 r.vorher=[await pfeil(),await hinten()];await s.keyboard.press('f');r.eins=[await pfeil(),await hinten()];await s.keyboard.press('f');r.zwei=[await pfeil(),await hinten()];await s.keyboard.press('f');r.drei=[await pfeil(),await hinten()]
 await s.evaluate(()=>{window.pad={id:'P',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.pad];document.hasFocus=()=>true;padInput(1/60);padInput(1/60);window.pad.buttons[11]={pressed:true,value:1};padInput(1/60)});r.stick=[await pfeil(),await hinten()]
 await s.evaluate(()=>{navigator.getGamepads=()=>[];padInput(1/60);change('game');P={...blank(),x:-20,s:-100,y:0,wallT:0,safe:[-20,0,-100]};dive16(P);nav20=null;yaw=2});r.nass=await pfeil();await s.keyboard.press('f');r.wasser=await pfeil()
 // Ohne offene Dose bleibt es beim alten Verhalten.
 await s.evaluate(()=>{const g=townSurface(-60,150,3);P={...blank(),x:-60,s:-150,y:g.y,wallT:0,face:2.2,safe:[-60,g.y,-150],surface:g.type,ground:true};deeds.cans=4095;pick23.c=null;yaw=Math.PI-2.2});await s.keyboard.press('f');r.fertig=await hinten()
 t.diagnostic(JSON.stringify(r))
 assert.ok(r.vorher[0]>.2&&r.vorher[1]>.2,'Ausgangslage');assert.equal(r.eins[1],0);assert.ok(r.eins[0]>.05);assert.equal(r.zwei[0],0);assert.equal(r.drei[1],0);assert.equal(r.stick[0],0);assert.ok(r.nass>.05);assert.equal(r.wasser,0);assert.equal(r.fertig,0)
}))
test('Kamera und Figur bleiben ruhig: Buecken, Rampe und Aufstehen von der Bank',async t=>run(async s=>{
 const r=await s.evaluate(()=>{
  paint13=()=>{};music=false;const out={},taste=(c,an)=>an?keys.add(c):keys.delete(c)
  const hin=(x,z,face)=>{const g=townSurface(x,z,town.map.ground(x,z)+1.2);keys.clear();pressed.clear();change('game');P={...blank(),x,s:-z,y:g.y,wallT:0,face:PI-face,safe:[x,g.y,-z],surface:g.type};yaw=face;pitch=.223;bild(40)}
  // Groesster Schritt je Bild bei 60 Bildern: Kamerahoehe, Hoehe der Figur und ihr Weg im Raum.
  const messe=(n,je)=>{let kamera=0,figur=0,weit=0,war=null;const ort=V();for(let k=0;k<n;k++){je?.(k);bild(1);const ist=[camera.position.y,actor.root.position.y];if(war){kamera=max(kamera,abs(ist[0]-war[0]));figur=max(figur,abs(ist[1]-war[1]));weit=max(weit,ort.distanceTo(actor.root.position))}war=ist;ort.copy(actor.root.position)}return [+kamera.toFixed(3),+figur.toFixed(3),+weit.toFixed(3)]}
  hin(-126,90,0);const oben=camera.position.y;out.buecken=messe(40,k=>k===5&&taste('KeyC',true));out.tiefer=+(oben-camera.position.y).toFixed(2);out.aufrichten=messe(40,k=>k===5&&taste('KeyC',false))
  hin(-150.2,-83.8,PI/2);const y=P.y;out.rampe=messe(60,k=>!k&&taste('KeyW',true));out.gestiegen=+(P.y-y).toFixed(2);keys.clear()
  const q=deals18.find(q=>q.kind==='bank'&&q.i<16);hin(q.seat.ox,q.z,0);P.face=0;aim18=q;act18(P,q);bild(50);out.sitzt=P.mode;out.aufstehen=messe(40,k=>{if(k===8)taste('KeyW',true)});out.steht=P.mode;keys.clear()
  // In der Pause steht das Bild. Danach geht die Bewegung dort weiter, wo sie war. Das Malen an der Wand dagegen ist ein Schnitt.
  hin(-126,90,0);mark12();P.x+=.6;jolt23();const rest=soft23.x;pause();bild(30);change('game');out.rest=[soft23.p===P&&soft23.x===rest];writing=true;try{bild(1)}catch{}writing=false;out.rest.push(soft23.p===null)
  // Der Kompass rechnet mit dem wirklichen Ort, nicht mit dem weichen Bild.
  hin(-126,90,0);const anzeige=trailHud9;let ort=null;trailHud9=()=>{ort=[P.x,P.y]};mark12();P.x+=.4;jolt23();const gleitet=soft23.p===P;bild(1);trailHud9=anzeige;out.rest.push(gleitet&&ort[0]===P.x&&ort[1]===P.y)
  return out
 })
 t.diagnostic(JSON.stringify(r));assert.deepEqual(r.rest,[true,true,true])
 assert.ok(r.tiefer>.2,'Blick bleibt oben');for(const k of ['buecken','aufrichten'])assert.ok(r[k][0]<.1,k+' ruckt um '+r[k][0])
 assert.ok(r.gestiegen>.3,'Rampe verfehlt');assert.ok(r.rampe[0]<.2&&r.rampe[1]<.2,'Rampe ruckt um '+r.rampe)
 assert.equal(r.sitzt,'sit');assert.equal(r.steht,'');assert.ok(r.aufstehen[2]>.05&&r.aufstehen[2]<.25,'Aufstehen ruckt um '+r.aufstehen)
}))
