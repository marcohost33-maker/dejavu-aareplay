// Split times of the fastest run that has any. After every gate the next run shows how far ahead or behind it is, and the result lists
// all of them. Usually that is the best run. A best time from an older version, from another tab or from a file has none: then the fastest
// run since is the comparison, and the game says so. A list that is faster than the best time belongs to something else and never counts.
const splitKey23='dv.aareplay.r23.splits',gateCount23=[3,2,5];
const splitsOk23=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(id=>{
 const l=v[id];return ['0','1','2'].includes(id)&&Array.isArray(l)&&l.length===gateCount23[id]&&l.every((t,i)=>Number.isSafeInteger(t)&&t>(i?l[i-1]:0)&&t<86400/H)
});
/** Kept for this visit when the browser stores nothing. */
const loose23={};
/** Each trial counts for itself. A broken entry does not take the others with it. */
function readSplits23(){
 const out={};
 try{const v=JSON.parse(localStorage.getItem(splitKey23)||'{}');for(const id of ['0','1','2'])if(v&&Object.hasOwn(v,id)&&splitsOk23({[id]:v[id]}))out[id]=v[id]}catch{}
 return out
}
/** The split times that belong to this best time, or null. */
function best23(id,best){return best&&[loose23[id],readSplits23()[id]].find(l=>l?.[l.length-1]===best)||null}
/** The run to compare with: the best one, or the fastest slower one while the best time has no split times. */
function lap24(id,best){
 return best&&[loose23[id],readSplits23()[id]].filter(l=>l?.[l.length-1]>=best).sort((a,b)=>a[a.length-1]-b[b.length-1])[0]||null
}
/** stored: whether the best time itself could be written. If not, the split times stay in this visit too. */
function keepSplits23(id,list,stored){
 loose23[id]=list.slice();
 try{if(!stored||!mayWrite(splitKey23))return false;localStorage.setItem(splitKey23,JSON.stringify({...readSplits23(),[id]:list}));delete loose23[id];return true}catch{return false}
}
/** What goes into a backup: only what belongs to the best times in the same file. */
function allSplits23(times){const out={};times.forEach((t,id)=>{const l=best23(id,t);if(l)out[id]=l});return out}
/** The slower runs for comparison. They have a place of their own in the file, R23 reads only the others. */
function allLaps24(times){const out={};times.forEach((t,id)=>{const l=lap24(id,t);if(l&&l[l.length-1]>t)out[id]=l});return out}
/**
 * d: ticks more than the comparison had here. The sign and the word say it, the colour only helps.
 * other: it was not the best run. Being ahead of it does not mean a best time, so the text names it.
 */
function delta23(d,other){return '<em class="delta23 '+(d<0?'vorn':d>0?'nach':'gleich')+'">'+(d<0?'−':d>0?'+':'±')+(abs(d)*H).toFixed(2)+(other?' zum Vergleichslauf':d<0?' vorn':d>0?' zurück':' gleich')+'</em>'}
/** After a gate the difference stays for two and a half seconds of running time. */
function gate23(r){const l=r.ref,at=l?.[r.splits.length-1];if(at)r.gap={d:r.ticks-at,to:r.ticks+300,other:l[l.length-1]>r.best}}
const gap23=r=>r.gap&&r.ticks<r.gap.to?delta23(r.gap.d,r.gap.other):'';
/**
 * After a finished run: only the fastest run with split times stays. best: the best time, this run included. stored: whether it could be written.
 * Looked up again here, not taken from the start of the run: meanwhile another tab may have stored a faster one. If the storage was full
 * during the fastest run and works again, its split times follow now.
 */
function keepLap25(id,list,best,stored){
 const kept=lap24(id,best),own=!kept||list[list.length-1]<kept[kept.length-1];
 if(own||kept===loose23[id])keepSplits23(id,own?list:kept,stored);else delete loose23[id]
}
/** Two short sentences for the result: what it was compared with, and which part cost most. names: the gates. */
function words24(list,ref,best,names){
 if(!ref)return 'Ab jetzt zeigt jedes Tor den Abstand zu diesem Lauf.';
 const part=(l,i)=>l[i]-(l[i-1]||0),lost=list.map((_,i)=>part(list,i)-part(ref,i)),most=max(...lost),last=ref[ref.length-1];
 return [last>best?'Verglichen mit deinem schnellsten Lauf mit Zwischenzeiten, '+fmt(last*H)+'.':'',most*H>=.1?'Am meisten verloren bis '+names[lost.indexOf(most)]+': '+(most*H).toFixed(2)+' s.':''].filter(Boolean).join(' ')
}
/** One line of the result. ref: the split times of the best run before this one. */
function row23(name,ticks,ref){return '<div class="row"><span>'+name+'</span><span class="time23">'+(ref?delta23(ticks-ref):'')+'<b>'+fmt(ticks*H)+'</b></span></div>'}
