function download9(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}

// A backup can only address the local game and art keys listed here.
const slots9=['draft','template',...Array.from({length:6},(_,i)=>'slot'+i)];
function slot9(k,q){
 if(k==='template'&&Array.isArray(q))q={format:'DV-Skizze',version:1,name:'Vorlage',lines:q};
 return parseProject(q,k==='draft'||k==='template')
}
// Only entries that a later import accepts are written. Everything left out is counted and reported.
function snapshot9(){
 if(P.mode==='ink')recordDraft();
 let city=decode9({marks,bag,drafts,cool:supply.map(a=>a.cool),visits:[...visits]}),omitted=marks.length-city.marks.length,art={};
 city.bag??=bag;
 for(let k of ['Aare','Dach']){
  let l=readArt(k);if(!Array.isArray(l))l=[];
  art[k]=l.filter(validPlacement9).slice(-24);omitted+=l.length-art[k].length
 }
 for(let k of slots9){let q=readArt(k)??null;if(q!==null&&!slot9(k,q)){q=null;omitted++}art[k]=q}
 let mask=tour.mask&city.marks.reduce((n,m)=>m.site==null?n:n|(1<<m.site),0),target=tour.target;
 while(mask!==15&&mask&(1<<target))target=(target+1)%4;
 return {save:{format:'DV-Aareplay',version:1,city,mission:{...tour,mask,target},art,times:[record,trialBest(0),trialBest(1)]},omitted}
}
function checkSave9(v){
 function need(ok){if(!ok)throw Error('Format')}
 need(v?.format==='DV-Aareplay'&&v.version===1&&missionValid(v.mission));
 let m=v.mission,c=v.city,a=v.art,t=v.times,out=new Map();
 need(c&&a&&Array.isArray(c.cool)&&c.cool.length===supply.length&&Array.isArray(c.visits)&&c.drafts&&typeof c.drafts==='object'&&!Array.isArray(c.drafts));
 let b=decode9(c);
 need(b.bag&&b.marks.length===c.marks.length&&c.visits.length===b.visits.length&&c.cool.every((x,i)=>x===b.cool[i])&&Object.keys(c.drafts).length===Object.keys(b.drafts).length);
 need(!(m.mask&(1<<m.target))||m.mask===15);
 for(let i=0;i<4;i++)if(m.mask&(1<<i))need(b.marks.some(o=>o.site===i));
 let clean=JSON.stringify(b);need(clean.length<=5000000);out.set(book,clean);
 out.set(missionKey,JSON.stringify({active:m.active,roof:m.roof,mask:m.mask,target:m.target}));
 for(let key of ['Aare','Dach']){
  let list=a[key];need(Array.isArray(list)&&list.length<=24&&list.every(validPlacement9));
  let raw=JSON.stringify(list.map(({p,n,r,w,floor,lines})=>({p,n,r,w,floor,lines:lines.map(({v,layer,tool,w,color})=>({v,layer,tool,w,color}))})));
  need(raw.length<=1800000);out.set(book5+key,raw)
 }
 for(let k of slots9){
  let q=a[k];if(q===null){out.set(book5+k,null);continue}
  let art=slot9(k,q);need(art);out.set(book5+k,JSON.stringify(art))
 }
 need(Array.isArray(t)&&t.length===3&&t.every((x,i)=>Number.isFinite(x)&&x>=0&&(i?Number.isSafeInteger(x)&&x<86400/H:x<86400)));
 t.forEach((x,i)=>out.set(i?'dv.aareplay.r8.trial.'+(i-1):'dv.aareplay.r3.time',String(x)));
 return {out,info:bits(m.mask)+' / 4 Tore · Tags '+(a.Aare.length+a.Dach.length)+' · Skizzen '+slots9.slice(2).filter(k=>a[k]).length+' · '+b.bag.paint+'/12 Farbe'}
}
// Returns 'saved', 'restored' (nothing changed) or 'partial' (some old values could not be put back).
function replace9(out,expected,journal=true){
 if(held12(out))return 'conflict';
 const s=localStorage,changes=[];
 for(let [k,v] of out){
  let old=s.getItem(k);
  if(expected&&expected.get(k)!==old)return 'conflict';
  if(old!==v)changes.push({k,v,old,d:(v?.length||0)-(old?.length||0)})
 }
 changes.sort((a,b)=>a.d-b.d);
 const done=[],write=(k,v)=>v===null?s.removeItem(k):s.setItem(k,v);
 if(journal)try{write(journal12,JSON.stringify(changes.map(a=>[a.k,a.old])))}catch{journal=false}
 try{
  for(let a of changes){
   if(s.getItem(a.k)!==a.old)throw Error('Stand geändert');
   write(a.k,a.v);done.push(a)
  }
  for(let {k,v} of done)if(s.getItem(k)!==v)throw Error()
 }catch{
  let stuck=0,foreign=0;
  for(let {k,old,v} of done.reverse())try{
   if(s.getItem(k)!==v){foreign++;continue}
   write(k,old);if(s.getItem(k)!==old)stuck++}catch{stuck++}
  // The journal stays only if the next start can still help and no other tab has written since.
  if(journal&&(foreign||!stuck))write(journal12,null);
  if(stuck||foreign)return 'partial';
  // The journal itself needs room. Without it the file may still fit.
  return journal?replace9(out,expected,false):'restored'
 }
 if(journal)write(journal12,null);
 return 'saved'
}
// Unreadable saves without a stored copy stay protected until the player has downloaded their raw text.
let released12=false;
function held12(out){return outdated||!released12&&[...out.keys()].some(k=>locked.has(k))}
// Raw text of unreadable saves, exactly as found. Downloaded as text, never parsed again here.
function rescued9(){
 let out={};
 try{for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k.startsWith('dv.aareplay.')&&(k.endsWith(rescueMark)||locked.has(k)))out[k]=localStorage.getItem(k)}}catch{}
 return Object.keys(out).length?out:null
}
function backup9(){
 let next=null,epoch=0;
 function cancelSelection(){epoch++;next=null;ok.hidden=true;status.textContent='Auswahl abgebrochen. Dein Spielstand bleibt erhalten.'}
 dialog('backup','Spielstand','<div id="save9"><strong>Tour, Bilder, Atelier, Vorräte und Bestzeiten</strong><p>Sichere deinen Fortschritt als Datei. Position und Optionen bleiben ausgenommen. Browser räumen ihren Speicher manchmal selbst auf, die Datei bleibt dir.</p><input id="file9" hidden type="file" accept=".json,application/json"><div id="work9" role="status">Beim Laden kannst du den Inhalt zuerst prüfen.</div><button id="restore9" hidden>Ersetzen und neu starten</button></div>',[
  ['Datei sichern',()=>{
   try{
    let {save:v,omitted}=snapshot9(),{info}=checkSave9(v),blob=new Blob([JSON.stringify(v)],{type:'application/json'});
    if(blob.size>6000000)throw Error();
    download9(blob,'DejaVu_Aareplay_Spielstand.json');if(!next)status.textContent='Download angefordert · '+info+(omitted?' · '+omitted+' ungültige Einträge ausgelassen':'')
   }catch{status.textContent='Spielstand konnte nicht vollständig gesichert werden.'}
  }],['Datei öffnen',()=>{cancelSelection();status.textContent='Wähle einen Spielstand aus.';input.value='';input.click()}],
  ...(rescued9()?[['Unlesbaren Altstand sichern',()=>{download9(new Blob([JSON.stringify(rescued9())],{type:'application/json'}),'DejaVu_Aareplay_Altstand.json');released12=true;status.textContent='Rohtext des unlesbaren Stands · Download angefordert.'}]]:[]),['Zurück',townPause]]);
 const blocked12=()=>outdated||released12||!locked.size?'Ein anderer Tab hat gespeichert. Sichere diese Sitzung als Datei und lade die Seite neu.':'Sichere zuerst den unlesbaren Altstand. Danach kannst du die Datei laden.';
 const input=$('file9'),status=$('work9'),ok=$('restore9');
 input.oncancel=cancelSelection;
 input.onchange=async()=>{
  let n=++epoch,f=input.files[0];next=null;ok.hidden=true;
  try{
   if(!f||f.size>6000000)throw Error();
   let v=checkSave9(JSON.parse(await f.text()));
   if(epoch!==n||!input.isConnected)return;
   if(held12(v.out)){status.textContent=blocked12();return}
   try{next={out:v.out,expected:new Map([...v.out.keys()].map(k=>[k,localStorage.getItem(k)]))}}
   catch{status.textContent='Speicher gesperrt. Bitte sichere die Sitzung als Datei.';return}
   status.textContent=v.info+' · Der aktuelle Stand wird ersetzt. Sichere ihn vorher als Datei.';ok.hidden=false
  }catch{if(epoch===n)status.textContent='Ungültige oder zu grosse Datei. Der Spielstand bleibt erhalten.'}
 };
 ok.onclick=()=>{
  if(!next||!ok.isConnected||mode!=='backup')return;
  try{
   let result=replace9(next.out,next.expected);
   if(result==='conflict'){
    next=null;ok.hidden=true;
    status.textContent='Nichts ersetzt. '+blocked12();return
   }
   if(result==='restored'){status.textContent='Schreiben fehlgeschlagen. Alter Stand wiederhergestellt.';return}
   if(result==='partial'){outdated=true;townSaved=tourSaved=styleSaved=false;next=null;ok.hidden=true;status.textContent='Schreiben fehlgeschlagen. Der alte Stand ist nur teilweise zurück. Bitte jetzt „Datei sichern“ und dieses Fenster offen lassen.';return}
  }catch{status.textContent='Speicher gesperrt oder nicht überprüfbar. Bitte sichere die aktuelle Sitzung.';return}
  next=null;ok.disabled=true;free=false;location.reload()
 }
}
