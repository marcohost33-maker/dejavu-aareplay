import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rechne } from './laden.mjs';

const messe = atelier => rechne(['hero', atelier], () => {
 let original=[{v:[214,113,99,281,162,80,290,131,87],w:4},{v:[190,190,120,300,142,90],w:9}],a=original;
 let fehler=()=>Math.max(...a.flatMap((l,i)=>l.v.map((x,j)=>Math.abs(x-original[i].v[j]))));
 for(let j=0;j<24;j++)a=transformGroup8(a,0,0,PI/12);
 let gedreht=fehler();
 for(let j=0;j<50;j++)for(let factor of [1.12,1/1.12])a=transformGroup8(a,0,0,0,factor);
 assert.deepEqual(a.map(l=>l.v.filter((_,i)=>i%3===2)),[[99,80,87],[120,90]]);
 return {gedreht,gesamt:fehler()}
});
test('Atelier: wiederholtes Drehen und Skalieren verschiebt keinen Punkt', () => {
 assert.deepEqual(messe('atelier'), { gedreht: 0, gesamt: 0 });
});
test('Gegenprobe: das Verfahren aus R9 verschiebt Punkte', () => {
 assert(messe({ text: readFileSync(new URL('./atelier_r9.txt', import.meta.url), 'utf8') }).gedreht > 0);
});
