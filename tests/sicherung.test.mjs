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
 await p.waitForFunction(()=>!/zuerst den Inhalt|zuerst prüfen|Rohtext/.test($('work9').textContent));
 assert.equal(await p.locator('#restore9').isVisible(),true,'nach der Sicherung ist der Weg frei');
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
  s.setItem(journal12,JSON.stringify([['dv.aareplay.r3.time','61']]));const set=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('voll')};
  const ok=undo12();Storage.prototype.setItem=set;aus.push(ok===false&&locked.has('dv.aareplay.r3.time')&&s.getItem(journal12)!==null);locked.clear();aus.push(undo12()&&s.getItem('dv.aareplay.r3.time')==='61');return aus
 });assert.deepEqual(r,Array(7).fill(true))
}));
test('Passt das Protokoll nicht mehr in den Speicher, lädt die Datei trotzdem',()=>run({},async p=>{
 assert.deepEqual(await p.evaluate(text=>{
  const neu=checkSave9(JSON.parse(text)).out,set=Storage.prototype.setItem;let n=0;Storage.prototype.setItem=function(k,v){if(k===journal12){n++;throw Error('voll')}set.call(this,k,v)};
  try{return [replace9(neu),n,JSON.parse(localStorage.getItem('dv.aareplay.r4.book')).bag.paint]}finally{Storage.prototype.setItem=set}
 },raw.toString()),['saved',1,9])
}));
