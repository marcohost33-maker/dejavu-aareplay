// Spielstand unter widrigen Umstaenden: zweiter Tab, Abbruch, voller Speicher, beschaedigte Eintraege.
import test, {after,before} from 'node:test';
import assert from 'node:assert/strict';
import {oeffne,starte} from './spiel.mjs';
import {readFileSync} from 'node:fs';
const book='dv.aareplay.r4.book', raw=readFileSync(new URL('./daten/spielstand_r10.json',import.meta.url));
let browser;
before(async()=>{browser=await starte()});
after(()=>browser?.close());
async function run(speicher,fn){
 const a=await oeffne(browser,{speicher});
 try{
  await a.seite.evaluate(()=>{enterTown(3);bild(2);backup9()});
  await fn(a.seite,a.kontext);assert.deepEqual(a.probleme,[]);
 }finally{await a.schliesse()}
}
async function select(p){
 await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});
 await p.waitForFunction(()=>!$('restore9').hidden);
}
test('Zwei Tabs – Import aus alter Vorschau lässt die neue Stadt stehen',()=>run({},async(p,kontext)=>{
 await select(p);const b=await oeffne(browser,{kontext});
 await b.seite.evaluate(()=>{enterTown(3);bag.paint=7;saveInk()});
 await p.waitForFunction(()=>outdated);
 await p.click('#restore9');
 assert.equal(await b.seite.evaluate(()=>JSON.parse(localStorage.getItem(book)).bag.paint),7);
 assert.deepEqual(b.probleme,[]);
}));
test('Abbruch einer zweiten Auswahl verwirft die erste Vorschau',()=>run({},async p=>{
 await select(p);await p.evaluate(()=>{const f=$('file9');f.dispatchEvent(new Event('cancel'))});
 assert.equal(await p.locator('#restore9').isVisible(),false);
}));
test('Zweiter defekter Stand lässt die erste Sicherung intakt',()=>run({[book]:'kaputt2',[book+'.sicherung']:'kaputt1'},async p=>{
 const result=await p.evaluate(()=>{saveInk();return [localStorage.getItem(book+'.sicherung'),Object.values(rescued9())]});
 assert.equal(result[0],'kaputt1');assert.ok(result[1].includes('kaputt2'));
}));
test('Nur beschädigte Besuchsliste wird ebenfalls gesichert',()=>{
 const s=JSON.stringify({...JSON.parse(raw).city,visits:['Unbekannt']});
 return run({[book]:s},async p=>assert.equal(await p.evaluate(()=>localStorage.getItem(book+'.sicherung')),s));
});
test('Vorschau erkennt eine Änderung auch vor dem storage-Ereignis',()=>run({},async p=>{
 await select(p);const result=await p.evaluate(()=>{
  const key='dv.aareplay.r3.time';localStorage.setItem(key,'17');$('restore9').click();return localStorage.getItem(key)
 });assert.equal(result,'17')
}));
test('Rücknahme überschreibt keine parallele Änderung',()=>run({},async p=>{
 const result=await p.evaluate(()=>{
  const a='dv.aareplay.r3.time',b='dv.aareplay.r8.trial.1',set=Storage.prototype.setItem;
  localStorage.setItem(a,'59');Storage.prototype.setItem=function(k,v){if(k===b){set.call(this,a,'19');throw Error('voll')}set.call(this,k,v)};
  try{return [replace9(new Map([[a,'52'],[b,'100']])),localStorage.getItem(a)]}finally{Storage.prototype.setItem=set}
 });assert.deepEqual(result,['partial','19'])
}));
test('Voller Speicher – Schreibfehler hinterlässt denselben Zustand',()=>run({},async p=>{
 const r=await p.evaluate(()=>{
  const keys=JSON.stringify(Object.entries(localStorage).sort());
  const result=replace9(new Map([['dv.aareplay.r3.time','45'],[book,'X'.repeat(12*1024*1024)]]));
  return [result,keys===JSON.stringify(Object.entries(localStorage).sort())]
 });assert.deepEqual(r,['restored',true])
}));
test('Geschlossener Dialog ignoriert verspätetes Lesen',()=>run({},async p=>{
 await p.evaluate(()=>{File.prototype.text=()=>new Promise(r=>{window.ende=r})});
 await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});
 await p.evaluate(s=>{townPause();backup9();ende(s)},raw.toString());
 assert.equal(await p.locator('#restore9').isVisible(),false)
}));
test('Belegte Sicherungsplätze sperren den Import nur, bis der Altstand gesichert ist',()=>run({[book]:'kaputt3',[book+'.sicherung']:'kaputt1',[book+'.2.sicherung']:'kaputt2'},async p=>{
 await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});
 await p.waitForFunction(()=>/Altstand/.test($('work9').textContent));assert.equal(await p.locator('#restore9').isVisible(),false);
 const [datei]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Unlesbaren Altstand sichern'}).click()]);
 assert.deepEqual(Object.values(JSON.parse(readFileSync(await datei.path(),'utf8'))).sort(),['kaputt1','kaputt2','kaputt3']);
 await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});
 await p.waitForFunction(()=>/zuerst den unlesbaren/.test($('work9').textContent));
 assert.equal(await p.locator('#restore9').isVisible(),false);
 await p.setInputFiles('#verify12',{name:'falsch.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await p.waitForFunction(()=>/passt nicht/.test($('work9').textContent));
 assert.equal(await p.evaluate(()=>held12(new Map([[book,null]]))),true);
 await p.setInputFiles('#verify12',{name:'ok.json',mimeType:'application/json',buffer:readFileSync(await datei.path())});
 await p.waitForFunction(()=>/Altstand geprüft/.test($('work9').textContent));
 await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});
 await p.waitForFunction(()=>!/Altstand geprüft/.test($('work9').textContent));
 assert.equal(await p.locator('#restore9').isVisible(),true);
 await Promise.all([p.waitForEvent('load'),p.click('#restore9')]);
 await p.waitForFunction(()=>typeof world==='object'&&!!world);
 assert.equal(await p.evaluate(()=>{enterTown(3);return bag.paint+' '+locked.size}),'9 0');
}));
test('Abbruch nach jedem Schreibschritt – der nächste Start hat den alten oder den neuen Stand, nie eine Mischung',()=>run({},async (p,kontext)=>{
 const r=await p.evaluate(text=>{
  saveInk();localStorage.setItem('dv.aareplay.r3.time','61');
  const s=localStorage,neu=checkSave9(JSON.parse(text)).out,P0=Storage.prototype,set=P0.setItem,del=P0.removeItem,staende=[];
  const voll=()=>Object.entries(s).sort(),nurSpiel=()=>JSON.stringify(voll().filter(([k])=>neu.has(k))),alt=nurSpiel();
  P0.setItem=function(...x){set.apply(this,x);staende.push(voll())};P0.removeItem=function(...x){del.apply(this,x);staende.push(voll())};
  const ende=replace9(neu);P0.setItem=set;P0.removeItem=del;const ziel=nurSpiel(),rest=s.getItem(journal12);let misch=0,zurueck=0;
  for(const stand of staende){s.clear();for(const [k,v] of stand)s.setItem(k,v);const roh=nurSpiel();if(roh!==alt&&roh!==ziel)misch++;if(undo12())zurueck++;const n=nurSpiel();if(n!==alt&&n!==ziel||s.getItem(journal12)!==null)return 'Mischstand'}
  const mitte=staende[5];s.clear();for(const [k,v] of mitte)s.setItem(k,v);outdated=true;return {ende,rest,schritte:staende.length,misch,zurueck}
 },raw.toString());
 assert.equal(r.ende,'saved');assert.equal(r.rest,null);assert.ok(r.schritte>=10&&r.misch>=7&&r.zurueck===r.schritte-1,JSON.stringify(r));
 const b=await oeffne(browser,{kontext});
 assert.deepEqual(await b.seite.evaluate(()=>[localStorage.getItem('dv.aareplay.r3.time'),localStorage.getItem(journal12),/brach ab/.test(rescueNote)]),['61',null,true]);assert.deepEqual(b.probleme,[]);
}));
test('Kaputtes oder fremdes Protokoll ändert nichts, gescheiterte Rücknahme sperrt das Speichern',()=>run({},async p=>{
 const r=await p.evaluate(()=>{
  const s=localStorage,stand=()=>JSON.stringify(Object.entries(s).filter(([k])=>k!==journal12).sort()),vor=stand(),aus=[];
  for(const roh of ['{','null','[["andere.seite","x"]]','[["dv.aareplay.r3.time",7]]','[["dv.aareplay.wechsel","x"]]']){s.setItem(journal12,roh);aus.push(undo12()===false&&stand()===vor)}
  s.setItem(journal12,JSON.stringify([['dv.aareplay.r3.time','61',s.getItem('dv.aareplay.r3.time')]]));const set=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('voll')};
  const ok=undo12();Storage.prototype.setItem=set;aus.push(ok===false&&locked.has('dv.aareplay.r3.time')&&s.getItem(journal12)!==null);locked.clear();aus.push(undo12()&&s.getItem('dv.aareplay.r3.time')==='61');return aus
 });assert.deepEqual(r,Array(7).fill(true))
}));
test('Passt das Protokoll nicht mehr in den Speicher, bleibt der Stand unverändert',()=>run({},async p=>{
 assert.deepEqual(await p.evaluate(text=>{
  const neu=checkSave9(JSON.parse(text)).out,set=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(k===journal12){n++;throw Error('voll')}set.call(this,k,v)};
  const vor=JSON.stringify(Object.entries(localStorage).sort());try{return [replace9(neu),n,vor===JSON.stringify(Object.entries(localStorage).sort())]}finally{Storage.prototype.setItem=set}
 },raw.toString()),['restored',1,true])
}));
async function altstand(p,wer=()=>true){
 const [datei]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Unlesbaren Altstand sichern'}).click()]),roh=readFileSync(await datei.path());
 await p.setInputFiles('#verify12',{name:'altstand.json',mimeType:'application/json',buffer:roh});
 await p.waitForFunction(()=>/Altstand geprüft/.test($('work9').textContent));return JSON.parse(roh)
}
const zeit='dv.aareplay.r3.time',protokoll='dv.aareplay.wechsel',unklar=JSON.stringify([[zeit,'61','44'],['dv.aareplay.r8.trial.0','900',null]]);
test('Unklares Protokoll: nichts wird angefasst, der Spieler kommt mit beiden Wegen wieder heraus',async()=>{
 for(const weg of ['behalten','laden'])await run({[zeit]:'50',[protokoll]:unklar},async p=>{
  assert.deepEqual(await p.evaluate(()=>{bag.paint=4;saveInk();return [townSaved,localStorage.getItem(book),localStorage.getItem('dv.aareplay.r3.time')]}),[false,null,'50'],'gesperrt und unverändert');
  await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});await p.waitForFunction(()=>/zuerst den unlesbaren/.test($('work9').textContent));
  assert.equal((await altstand(p))[protokoll],unklar);
  assert.equal(await p.locator('#keep12').isVisible(),true,'Ausgang ist sichtbar');
  if(weg==='laden')await select(p);
  await Promise.all([p.waitForEvent('load'),p.click(weg==='laden'?'#restore9':'#keep12')]);await p.waitForFunction(()=>typeof world==='object'&&!!world);
  const r=await p.evaluate(()=>{enterTown(3);bild(2);const farbe=bag.paint;saveInk();return [localStorage.getItem('dv.aareplay.wechsel'),localStorage.getItem('dv.aareplay.r3.time'),farbe,townSaved]});
  assert.equal(r[0],null);assert.equal(r[3],true,'speichert wieder');assert.equal(weg==='laden'?r[2]:r[1],weg==='laden'?9:'50');
 })
});
const voll=p=>p.evaluate(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===journal12)throw Error('voll');set.call(this,k,v)}});
async function sichern(p){const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Datei sichern'}).click()]);return readFileSync(await d.path())}
const zeige=(p,buffer)=>p.setInputFiles('#proof14',{name:'stand.json',mimeType:'application/json',buffer});
test('Zu wenig Platz für die Absicherung: ersetzt wird erst, wenn die gesicherte Datei zurückgelesen ist',()=>run({},async p=>{
 await select(p);await voll(p);
 await p.click('#restore9');assert.match(await p.textContent('#work9'),/unverändert.*Datei sichern/s);assert.equal(await p.locator('#restore9').isVisible(),false,'ohne Sicherung kein zweiter Versuch');
 const datei=await sichern(p);
 assert.deepEqual([await p.locator('#restore9').isVisible(),await p.locator('#check14').isVisible()],[false,true],'ein angeforderter Download beweist nichts');
 const falsch=Buffer.from(datei);falsch[falsch.length-3]^=1;await zeige(p,falsch);
 await p.waitForFunction(()=>/nicht die eben gesicherte/.test($('work9').textContent));assert.equal(await p.locator('#restore9').isVisible(),false,'gleich lang, aber anders');
 await zeige(p,datei);await p.waitForFunction(()=>!$('restore9').hidden);
 assert.equal(await p.textContent('#restore9'),'Ohne Absicherung ersetzen');
 await Promise.all([p.waitForEvent('load'),p.click('#restore9')]);await p.waitForFunction(()=>typeof world==='object'&&!!world);
 assert.equal(await p.evaluate(()=>{enterTown(3);return bag.paint}),9)
}));
test('Ändert sich der Stand nach der Sicherung, wird ohne Absicherung nichts ersetzt',()=>run({},async p=>{
 await select(p);await voll(p);await p.click('#restore9');await zeige(p,await sichern(p));await p.waitForFunction(()=>!$('restore9').hidden);
 assert.deepEqual(await p.evaluate(()=>{const vor=JSON.stringify(Object.entries(localStorage).sort());bag.paint=bag.paint===7?6:7;$('restore9').click();
  return [$('restore9').hidden,/seit der Sicherung/.test($('work9').textContent),JSON.stringify(Object.entries(localStorage).sort())===vor]}),[true,true,true])
}));
test('Schreibt jemand während des Lesens der Datei, bleibt dessen Stand stehen',()=>run({},async p=>{
 await p.evaluate(()=>{const lies=File.prototype.text;File.prototype.text=async function(){const t=await lies.call(this);localStorage.setItem('dv.aareplay.r3.time','18');return t}});
 await p.setInputFiles('#file9',{name:'alt.json',mimeType:'application/json',buffer:raw});
 await p.waitForFunction(()=>!$('restore9').hidden||/während des Lesens/.test($('work9').textContent));
 assert.deepEqual(await p.evaluate(()=>[$('restore9').hidden,localStorage.getItem('dv.aareplay.r3.time')]),[true,'18'])
}));
test('Altes Protokoll ohne Zielwert überschreibt keine neuere Bestzeit',()=>run({},async p=>{
 assert.deepEqual(await p.evaluate(()=>{const k='dv.aareplay.r3.time',alt=JSON.stringify([[k,'61']]);localStorage.setItem(k,'19');localStorage.setItem(journal12,alt);
  return [undo12(),locked.has(k),localStorage.getItem(k),localStorage.getItem(journal12)===alt]}),[false,true,'19',true])
}));
test('Ein Tab im Menü übernimmt den neuen Stand und speichert danach selbst',async()=>{
 const a=await oeffne(browser),b=await oeffne(browser,{kontext:a.kontext});
 try{
  await b.seite.evaluate(()=>{enterTown(3);bild(2);bag.paint=7;saveInk();backup9();$('sheet');replace9(checkSave9(snapshot9().save).out)});await a.seite.waitForTimeout(250);await b.seite.close();
  assert.deepEqual(await a.seite.evaluate(()=>{enterTown(3);bild(2);const da=bag.paint;bag.paint=5;saveInk();return [da,JSON.parse(localStorage.getItem(book)).bag.paint,outdated]}),[7,5,false]);
  assert.deepEqual([...a.probleme,...b.probleme],[])
 }finally{await a.schliesse()}
});
test('Nicht gespeicherte Bestzeiten gelten bis zum Schliessen, kommen in die Datei und werden nachgeholt',()=>run({},async p=>{
 const r=await p.evaluate(()=>{
  const zeit='dv.aareplay.r3.time',ring='dv.aareplay.r8.trial.0',echt=Storage.prototype.setItem,liest=()=>[localStorage.getItem(zeit),localStorage.getItem(ring)],aus={};
  const dach=t=>{begin();P.time=t;finish();return $('sheet').textContent},stadt=ticks=>{startRace(0);Object.assign(P,{x:22,s:-54,y:townSurface(22,54,100).y,ground:true});Object.assign(P.race,{ticks:ticks-1,splits:[10,20]});raceStep({x:1},null);return $('sheet').textContent};
  localStorage.setItem(zeit,'60');localStorage.setItem(ring,'9000');
  Storage.prototype.setItem=function(k,v){if(k===zeit||k===ring)throw new DOMException('voll','QuotaExceededError');return echt.call(this,k,v)};
  aus.gesagt=[dach(40.12),stadt(6000)].map(x=>/Nur Sitzung/.test(x));change('home');aus.menue=$('watchNote13').textContent;enterTown(3);bild(1);aus.datei=snapshot9().save.times;aus.voll=liest();
  // Langsamer als die Sitzung, schneller als der Speicher: keine Bestzeit, und die ungespeicherte bleibt die gueltige.
  aus.langsamer=[dach(50),stadt(7000)].map(x=>[/Neue Bestzeit|　Bestzeit/.test(x),/Nur Sitzung/.test(x)]);
  Storage.prototype.setItem=echt;aus.nachher=[dach(55),stadt(8000)].map(x=>/Nur Sitzung/.test(x));aus.platz=liest();
  // Hat inzwischen ein anderer Tab eine schnellere gespeichert, gilt die.
  Storage.prototype.setItem=function(k,v){if(k===zeit||k===ring)throw new DOMException('voll','QuotaExceededError');return echt.call(this,k,v)};dach(35);stadt(5000);
  Storage.prototype.setItem=echt;localStorage.setItem(zeit,'30');localStorage.setItem(ring,'4000');dach(70);stadt(9000);aus.fremd=liest();return aus
 });
 assert.deepEqual(r,{gesagt:[true,true],menue:'Bestzeit 0:40.12',datei:[40.12,6000,0],voll:['60','9000'],langsamer:[[false,true],[false,true]],nachher:[false,false],platz:['40.12','6000'],fremd:['30','4000']})
}));
test('Eine bessere Bestzeit aus einem anderen Tab bleibt stehen',()=>run({},async p=>{
 assert.deepEqual(await p.evaluate(()=>{
  localStorage.setItem('dv.aareplay.r3.time','40');begin();P.time=90;finish();const dach=[localStorage.getItem('dv.aareplay.r3.time'),/Neue Bestzeit/.test($('sheet').textContent)];
  P.time=30;finish();return [...dach,localStorage.getItem('dv.aareplay.r3.time')]
 }),['40',false,'30'])
}));
