// Deterministic storage faults in the actual modules, no browser timing assumptions.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const src=['ink','save'].map(n=>readFileSync(new URL('../../quelle/'+n+'.js',import.meta.url),'utf8')).join('\n');
const A='dv.aareplay.r3.time',B='dv.aareplay.r8.trial.0',J='dv.aareplay.wechsel',C='dv.aareplay.r4.book';
function setup(){
 const m=new Map([[A,'58'],[B,'13']]),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const h=runInNewContext(src+'\n;({replace9,undo12,mayWrite,locked,rescued9})',{localStorage:s});
 return {...h,m,s};
}
const values=new Map([[A,'44'],[B,'29']]);
test('Kein Import ohne Rücknahmeplatz',()=>{
 const {m,s,replace9}=setup(),before=[...m];
 s.setItem=(k,v)=>{if(k===J)throw Error('Quota');m.set(k,v)};
 assert.notEqual(replace9(values),'saved');assert.deepEqual([...m],before);
});
test('Kein ungeschützter zweiter Schreibversuch',()=>{
 const {m,s,replace9}=setup(),before=[...m];
 s.setItem=(k,v)=>{if(k===B&&v==='29'&&m.has(J))throw Error('Quota');m.set(k,v)};
 assert.equal(replace9(values),'restored');assert.deepEqual([...m],before);
});
test('Rohsicherungen sind keine Spielstandziele',()=>{
 const {m,undo12}=setup();m.set(C+'.sicherung','früh');m.set(J,JSON.stringify([[A,'16','58'],[C+'.sicherung',null,'früh']]));
 assert.equal(undo12(),false);assert.equal(m.get(A),'58');assert.equal(m.get(C+'.sicherung'),'früh');
});
test('Doppelte Ziele werden vor der ersten Änderung abgewiesen',()=>{
 const {m,undo12}=setup();m.set(J,JSON.stringify([[A,'43','58'],[A,'48','58']]));
 assert.equal(undo12(),false);assert.equal(m.get(A),'58');
});
test('Dieselben Einträge mit erlaubten Zielen werden zurückgenommen',()=>{
 const {m,undo12}=setup();m.set(C,'neu');m.set(J,JSON.stringify([[A,'16','58'],[C,null,'neu']]));
 assert.equal(undo12(),true);assert.equal(m.get(A),'16');assert.equal(m.has(C),false);assert.equal(m.has(J),false);
});
test('Ein noch ausstehender Wechsel darf nicht verdrängt werden',()=>{
 const {m,replace9}=setup();m.set(J,JSON.stringify([[A,'21']]));const before=[...m];
 assert.equal(replace9(values),'conflict');assert.deepEqual([...m],before);
});
test('Eine spätere fremde Änderung bleibt bei einem Neustart stehen',()=>{
 const {m,s,replace9,undo12}=setup();let journal;
 s.setItem=(k,v)=>{if(k===J)journal=v;m.set(k,v)};
 assert.equal(replace9(values),'saved');m.set(J,journal);m.set(A,'17');
 assert.equal(undo12(),false);assert.equal(m.get(A),'17');assert.equal(m.get(B),'29');
});
test('Fehlgeschlagene Rücknahme sperrt auch automatische Speicherungen',()=>{
 const {s,m,mayWrite,undo12}=setup();m.set(J,JSON.stringify([[A,'21']]));s.setItem=()=>{throw Error('voll')};
 assert.equal(undo12(),false);assert.equal(mayWrite(C),false);
});
test('Regulärer Wechsel und erneuter Aufruf ohne Änderungen',()=>{
 const {replace9,m}=setup();assert.equal(replace9(values),'saved');assert.equal(replace9(values),'saved');assert.deepEqual([...m],[...values]);
});
test('Fehlende Teilwerte bei unterbrochener Löschung bleiben exportierbar',()=>{
 const {m,undo12,rescued9}=setup(),raw=JSON.stringify([[A,'58',null],[B,'13','29']]);
 m.set(J,raw);m.delete(A);m.set(B,'20');assert.equal(undo12(),false);
 const record=rescued9();assert.equal(record[J],raw);assert.equal(record[A],null);assert.equal(record[B],'20');
});
test('Lesefehler darf keine automatische Speicherung erlauben',()=>{
 const {s,mayWrite}=setup();s.getItem=()=>{throw Error('gesperrt')};assert.equal(mayWrite(A),false);
});
test('Gemischte Protokollversionen und unbekannte Ziele ändern nichts',()=>{
 for(const items of [[[A,'28'],[B,'17','13']],[[A,'29'],['dv.aareplay.settings','1']]]){
  const {m,undo12}=setup();m.set(J,JSON.stringify(items));const before=[...m];
  assert.equal(undo12(),false);assert.deepEqual([...m],before);
 }
});
test('Freigabe erlischt, wenn sich der belegte Speicher verändert',()=>{
 const m=new Map([[A,'vorher']]),s={getItem:k=>m.get(k)??null};
 const h=runInNewContext(src+'\n;locked.add("'+A+'");released12=rescued9();({held12})',{localStorage:s});
 assert.equal(h.held12(values),false);m.set(A,'neuer');assert.equal(h.held12(values),true);
});
test('Leeres Protokoll aus R12.1 sperrt nichts',()=>{
 const {m,undo12,mayWrite}=setup();m.set(J,'[]');assert.equal(undo12(),false);assert.equal(m.has(J),false);assert.equal(mayWrite(C),true);
});
