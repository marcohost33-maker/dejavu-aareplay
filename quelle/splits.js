// Split times of the best run. After every gate the next run shows how far ahead or behind it is, and the result lists all of them.
// They belong to one best time and count only while their last entry is that time. So a best time from an older version, from another
// tab or from a file without split times simply has no comparison, never a wrong one.
const splitKey23='dv.aareplay.r23.splits',gateCount23=[3,2,5];
const splitsOk23=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(id=>{
 const l=v[id];return ['0','1','2'].includes(id)&&Array.isArray(l)&&l.length===gateCount23[id]&&l.every((t,i)=>Number.isSafeInteger(t)&&t>(i?l[i-1]:0)&&t<86400/H)
});
/** Kept for this visit when the browser stores nothing. */
const loose23={};
function readSplits23(){try{const v=JSON.parse(localStorage.getItem(splitKey23)||'{}');return splitsOk23(v)?v:{}}catch{return {}}}
/** The split times that belong to this best time, or null. */
function best23(id,best){return best&&[loose23[id],readSplits23()[id]].find(l=>l?.[l.length-1]===best)||null}
/** stored: whether the best time itself could be written. If not, the split times stay in this visit too. */
function keepSplits23(id,list,stored){
 loose23[id]=list.slice();
 try{if(!stored||!mayWrite(splitKey23))return false;localStorage.setItem(splitKey23,JSON.stringify({...readSplits23(),[id]:list}));delete loose23[id];return true}catch{return false}
}
/** What goes into a backup: only what belongs to the best times in the same file. */
function allSplits23(times){const out={};times.forEach((t,id)=>{const l=best23(id,t);if(l)out[id]=l});return out}
/** d: ticks more than the best run had here. The sign and the word say it, the colour only helps. */
function delta23(d){return '<em class="delta23 '+(d<0?'vorn':d>0?'nach':'gleich')+'">'+(d<0?'−':d>0?'+':'±')+(abs(d)*H).toFixed(2)+(d<0?' vorn':d>0?' zurück':' gleich')+'</em>'}
/** After a gate the difference stays for two and a half seconds of running time. */
function gate23(r){const at=r.ref?.[r.splits.length-1];if(at)r.gap={d:r.ticks-at,to:r.ticks+300}}
const gap23=r=>r.gap&&r.ticks<r.gap.to?delta23(r.gap.d):'';
/** One line of the result. ref: the split times of the best run before this one. */
function row23(name,ticks,ref){return '<div class="row"><span>'+name+'</span><span class="time23">'+(ref?delta23(ticks-ref):'')+'<b>'+fmt(ticks*H)+'</b></span></div>'}
