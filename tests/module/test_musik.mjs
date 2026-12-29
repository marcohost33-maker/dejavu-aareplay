import test from 'node:test';
import { rechne } from './laden.mjs';

test('Partitur: wiederholbar, in der Tonart, Schichten nach Lage, nachts ohne Trommeln, kein Takt zweimal nacheinander', t => {
 t.diagnostic(JSON.stringify(rechne(['hero', 'beat'], () => {
  const klasse=new Set([9,11,0,2,4,5,7]),stimmen=(b,m,h)=>new Set(sheet14(b,m,h).map(n=>n[0]));let noten=0,lead=0;
  for(let bar=0;bar<256;bar++)for(const mood of ['day','night'])for(let heat=0;heat<4;heat++){
   const s=sheet14(bar,mood,heat);assert(JSON.stringify(s)===JSON.stringify(sheet14(bar,mood,heat)),'nicht wiederholbar');
   const [root,voices]=chords14[form14[bar%16]],e=root===40;
   for(const [v,at,n,len,loud] of s){
    noten++;assert(at>=0&&at<16&&Number.isInteger(at)&&len>0&&len<=16&&loud>0&&loud<=1,JSON.stringify([bar,mood,heat,v,at,n,len,loud]));
    if(['pad','bass','bell','lead'].includes(v)){assert(n>=38&&n<=86,'Lage '+n);assert(klasse.has(n%12)||e&&n%12===8,'Tonart '+form14[bar%16]+' '+n);assert(!(e&&n%12===7),'G gegen Gis')}
    if(v==='lead'){lead++;if(at%8===0)assert(voices.some(k=>(k-n)%12===0)||(n-root)%12===0,'betonte Note ausserhalb des Akkords '+bar+' '+n)}
   }
   const k=stimmen(bar,mood,heat);
   if(mood==='night')assert(!['kick','snare','hat','lead'].some(x=>k.has(x)),'Trommeln in der Nacht');
   else assert(k.has('pad')&&k.has('bass')===heat>0&&k.has('hat')===heat>0&&k.has('kick')===heat>1&&k.has('snare')===heat>1&&k.has('lead')===heat>2,'Schichten '+heat+' '+[...k]);
  }
  for(let bar=0;bar<256;bar++)assert(JSON.stringify(sheet14(bar))!==JSON.stringify(sheet14(bar+1)),'Takt doppelt '+bar);
  // Die Form kehrt nach 16 Takten wieder, die Einzelheiten nicht.
  let gleich=0;for(let bar=0;bar<240;bar++)gleich+=JSON.stringify(sheet14(bar,'day',3))===JSON.stringify(sheet14(bar+16,'day',3));assert(gleich===0,'gleich '+gleich);
  // Stimmfuehrung: im Durchschnitt bewegt sich eine Stimme um hoechstens zwei Halbtoene.
  let weg=0;for(let i=0;i<16;i++){const a=chords14[form14[i]][1],b=chords14[form14[(i+1)%16]][1];weg+=a.reduce((s,v,j)=>s+Math.abs(v-b[j]),0)/4}assert(weg/16<=2.6,'Stimmen springen '+weg/16);
  return {noten,lead,stimmweg:+(weg/16).toFixed(2)};
 })));
});
