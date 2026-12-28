function download9(blob,name){
 const a=document.createElement('a'),url=URL.createObjectURL(blob);a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}

// A backup can only address the local game and art keys listed here.
const slots9=['draft','template',...Array.from({length:6},(_,i)=>'slot'+i)];
function snapshot9(){
 if(P.mode==='ink')recordDraft();
 let art={};
 for(let k of ['Aare','Dach',...slots9])art[k]=readArt(k)??(slots9.includes(k)?null:[]);
 return {format:'DV-Aareplay',version:1,city:{marks,bag,drafts,cool:supply.map(a=>a.cool),visits:[...visits]},mission:tour,art,times:[record,trialBest(0),trialBest(1)]}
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
  if(k==='template'&&Array.isArray(q))q={format:'DV-Skizze',version:1,name:'Vorlage',lines:q};
  let art=parseProject(q,k==='draft');need(art);out.set(book5+k,JSON.stringify(art))
 }
 need(Array.isArray(t)&&t.length===3&&t.every((x,i)=>Number.isFinite(x)&&x>=0&&(i?Number.isSafeInteger(x)&&x<86400/H:x<86400)));
 t.forEach((x,i)=>out.set(i?'dv.aareplay.r8.trial.'+(i-1):'dv.aareplay.r3.time',String(x)));
 return {out,info:bits(m.mask)+' / 4 Tore · Tags '+(a.Aare.length+a.Dach.length)+' · Skizzen '+slots9.slice(2).filter(k=>a[k]).length+' · '+b.bag.paint+'/12 Farbe'}
}
function replace9(out){
 const s=localStorage,changes=[];
 for(let [k,v] of out){
  let old=s.getItem(k);if(old!==v)changes.push({k,v,old,d:(v?.length||0)-(old?.length||0)})
 }
 changes.sort((a,b)=>a.d-b.d);
 const done=[],write=(k,v)=>v===null?s.removeItem(k):s.setItem(k,v);
 try{
  for(let a of changes){write(a.k,a.v);done.push(a)}
  for(let {k,v} of done)if(s.getItem(k)!==v)throw Error()
 }catch{
  for(let {k,old} of done.reverse())write(k,old);
  return false
 }
 return true
}
function backup9(){
 let next=null,epoch=0;
 dialog('backup','Spielstand','<div id="save9"><strong>Tour, Bilder, Atelier, Vorräte und Bestzeiten</strong><p>Sichere deinen Fortschritt als Datei. Position und Optionen bleiben ausgenommen.</p><input id="file9" hidden type="file" accept=".json,application/json"><div id="work9" role="status">Beim Laden kannst du den Inhalt zuerst prüfen.</div><button id="restore9" hidden>Ersetzen und neu starten</button></div>',[
  ['Datei sichern',()=>{
   try{
    let v=snapshot9(),{info}=checkSave9(v),blob=new Blob([JSON.stringify(v)],{type:'application/json'});
    if(blob.size>6000000)throw Error();
    download9(blob,'DejaVu_Aareplay_Spielstand.json');if(!next)status.textContent='Download angefordert · '+info
   }catch{status.textContent='Spielstand konnte nicht vollständig gesichert werden.'}
  }],['Datei öffnen',()=>{input.value='';input.click()}],['Zurück',townPause]]);
 const input=$('file9'),status=$('work9'),ok=$('restore9');
 input.onchange=async()=>{
  let n=++epoch,f=input.files[0];next=null;ok.hidden=true;
  try{
   if(!f||f.size>6000000)throw Error();
   let v=checkSave9(JSON.parse(await f.text()));
   if(epoch!==n||!input.isConnected)return;
   next=v.out;status.textContent=v.info+' · Der aktuelle Stand wird ersetzt. Sichere ihn vorher als Datei.';ok.hidden=false
  }catch{if(epoch===n)status.textContent='Ungültige oder zu grosse Datei. Der Spielstand bleibt erhalten.'}
 };
 ok.onclick=()=>{
  if(!next||!ok.isConnected||mode!=='backup')return;
  try{
   if(!replace9(next)){status.textContent='Schreiben fehlgeschlagen. Alter Stand wiederhergestellt.';return}
  }catch{status.textContent='Speicher gesperrt oder nicht überprüfbar. Bitte sichere die aktuelle Sitzung.';return}
  next=null;ok.disabled=true;free=false;location.reload()
 }
}
