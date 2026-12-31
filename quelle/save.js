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
 let city=decode9({marks,print19,bag:pack27(bag),drafts,cool:supply.map(a=>a.cool),visits:[...visits]}),omitted=marks.length-city.marks.length,art={};
 city.bag=pack27(city.bag??bag);
 for(let k of ['Aare','Dach']){
  let l=readArt(k);if(!Array.isArray(l))l=[];
  art[k]=l.filter(validPlacement9).slice(-24);omitted+=l.length-art[k].length
 }
 for(let k of slots9){let q=readArt(k)??null;if(q!==null&&!slot9(k,q)){q=null;omitted++}art[k]=q}
 let mask=tour.mask&city.marks.reduce((n,m)=>m.site==null?n:n|(1<<m.site),0),target=tour.target;
 while(mask!==15&&mask&(1<<target))target=(target+1)%4;
 readRecord();readNights14();
 return {save:{format:'DV-Aareplay',version:1,city,mission:{...tour,mask,target},art,times:[record,trialBest(0),trialBest(1)],island21:trialBest(2),splits23:allSplits23([0,1,2].map(trialBest)),laps24:allLaps24([0,1,2].map(trialBest)),deeds:{...deeds,spot:null},nights:{...nights14}},omitted}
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
 b.bag=pack27(b.bag);let clean=JSON.stringify(b);need(clean.length<=5000000);out.set(book,clean);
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
 // R20 and older lack the island record. Such a file must not erase a newer local result.
 if(Object.hasOwn(v,'island21')){
  need(Number.isSafeInteger(v.island21)&&v.island21>=0&&v.island21<86400/H);
  out.set('dv.aareplay.r8.trial.2',String(v.island21))
 }
 // Files up to R22 know no split times. The local ones stay, and count only if they still fit the best time.
 // splits23 belongs to the best times in the file. laps24 holds slower runs for those best times that have none, R23 does not know it.
 if(Object.hasOwn(v,'splits23')||Object.hasOwn(v,'laps24')){
  const part=k=>Object.hasOwn(v,k)?v[k]:{},s=part('splits23'),l=part('laps24'),best=[t[1],t[2],v.island21],end=(q,id)=>q[id][gateCount23[id]-1];
  need(splitsOk23(s)&&splitsOk23(l)&&Object.keys(s).every(id=>end(s,id)===best[id])&&Object.keys(l).every(id=>!s[id]&&best[id]>0&&end(l,id)>best[id]));
  const all={...l,...s};out.set(splitKey23,Object.keys(all).length?JSON.stringify(all):null)
 }
 // Files up to R12.3 know no golden cans.
 if(v.deeds!=null)need(deedsOk13(v.deeds));
 out.set(flowKey,v.deeds!=null?JSON.stringify({cans:v.deeds.cans,best:v.deeds.best,spot:v.deeds.spot}):null);
 // Files up to R13.1 know no stars of the night jobs.
 if(v.nights!=null)need(nightsOk14(v.nights));
 out.set(nightKey14,v.nights!=null&&Object.keys(v.nights).length?JSON.stringify(v.nights):null);
 return {out,info:bits(m.mask)+' / 4 Tore · '+bits(v.deeds?.cans||0)+' / 12 goldene Dosen · '+Object.values(v.nights||{}).reduce((n,a)=>n+bits(a[1]),0)+' / '+3*posts14.length+' Sterne · '+'Tags '+(a.Aare.length+a.Dach.length)+' · Skizzen '+slots9.slice(2).filter(k=>a[k]).length+' · '+b.bag.paint+'/12 Farbe · '+b.print19.n+' / 6 Plakatfarben'+(Object.hasOwn(v,'island21')?' · Inselschwung '+(v.island21?fmt(v.island21*H):'ohne Zeit'):'')}
}
// Returns 'saved', 'conflict' (nothing touched), 'restored' (nothing changed) or 'partial' (some old values are not back yet).
// guarded=false skips the journal. Only for a player who has saved a file because old and new do not fit side by side.
function replace9(out,expected,guarded=true){
 if(held12(out))return 'conflict';
 const s=localStorage,changes=[],pending=s.getItem(journal12);
 for(let [k,v] of out){
  if(!targets12.has(k)||v!==null&&typeof v!=='string')return 'conflict';
  let old=s.getItem(k);
  if(expected&&expected.get(k)!==old)return 'conflict';
  if(old!==v)changes.push({k,v,old,d:(v?.length||0)-(old?.length||0)})
 }
 changes.sort((a,b)=>a.d-b.d);
 const done=[],write=(k,v)=>v===null?s.removeItem(k):s.setItem(k,v);
 const raw=guarded&&changes.length?JSON.stringify(changes.map(a=>[a.k,a.old,a.v])):pending,owns=()=>s.getItem(journal12)===raw;
 if(raw!==pending)try{write(journal12,raw)}catch{return 'restored'}
 try{
  for(let a of changes){
   if(!owns()||s.getItem(a.k)!==a.old)throw Error('Stand geändert');
   write(a.k,a.v);done.push(a)
  }
  for(let [k,v] of out)if(s.getItem(k)!==v)throw Error('Prüfung');
  if(!owns())throw Error('Protokoll');
  write(journal12,null);
  return 'saved'
 }catch{
  let stuck=0;
  for(let {k,old,v} of done.reverse())try{
   if(!owns()||s.getItem(k)!==v){stuck++;continue}
   write(k,old);if(s.getItem(k)!==old)stuck++}catch{stuck++}
  // What could not be put back stays in the journal, the next start tries again.
  if(stuck||!owns())return 'partial';
  try{write(journal12,pending)}catch{return 'partial'}
  return 'restored'
 }
}
// Unreadable saves without a stored copy and an unclear journal stay protected until the player has read back a file with
// exactly these contents. A click only requests a download, it does not prove one.
let released12=null;
function held12(out){
 if(outdated)return true;
 const s=localStorage,free=k=>!!released12&&Object.hasOwn(released12,k)&&released12[k]===s.getItem(k);
 return s.getItem(journal12)!==null&&!free(journal12)||[...out.keys()].some(k=>locked.has(k)&&!free(k))
}
// Raw text of unreadable saves, exactly as found. Downloaded as text, never parsed again here.
function rescued9(){
 const out=Object.create(null);
 try{
  const s=localStorage;
  for(const key of targets12){
   for(const k of [key+rescueMark,key+'.2'+rescueMark]){
    const v=s.getItem(k);if(v!==null)out[k]=v
   }
   if(locked.has(key))out[key]=s.getItem(key)
  }
  const j=s.getItem(journal12);if(j!==null)out[journal12]=j
 }catch{return null}
 return Object.keys(out).length?out:null
}
/**
 * Browsers clear the storage of pages when space runs out, Safari also after seven days without a visit. A page may ask to be
 * spared. Some browsers decide by themselves, Firefox asks the player, so this only happens on a tap.
 */
const canKeep16=()=>typeof navigator!=='undefined'&&!!navigator.storage?.persist&&!!navigator.storage?.persisted;
const iosTab16=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)&&navigator.standalone!==true;
async function keep16(ask=false){
 if(!canKeep16())return 'fehlt';
 try{if(await navigator.storage.persisted())return 'fest';if(!ask)return 'offen';return await navigator.storage.persist()?'fest':'nein'}catch{return 'fehlt'}
}
const keepText16={fest:'Der Browser bewahrt den Spielstand dauerhaft auf.',offen:'Der Browser darf den Spielstand noch aufräumen.',nein:'Der Browser sagt es nicht zu. Die Datei ist der sichere Weg.',fehlt:'Dieser Browser kennt keinen Schutz. Die Datei ist der sichere Weg.'};
/** The line about it in the backup window. */
function showKeep16(state){
 const box=$('keep16'),b=$('ask16');if(!box)return;
 box.textContent=keepText16[state]+(state!=='fest'&&iosTab16()?' Safari löscht nach sieben Tagen ohne Besuch. Vom Home-Bildschirm gestartet zählt das Spiel für sich.':'');b.hidden=state!=='offen'
}
function backup9(){
 let next=null,epoch=0,tight=false,guarded=true,proof=null;
 function cancelSelection(){epoch++;next=proof=null;check.hidden=true;ok.hidden=true;keep.hidden=true;guarded=true;tight=false;ok.textContent='Ersetzen und neu starten';status.textContent='Auswahl abgebrochen. Dein Spielstand bleibt erhalten.'}
 const gate=locked.size>0||rawSave(journal12)!==null;
 dialog('backup','Spielstand','<div id="save9"><strong>Tour, goldene Dosen, Bilder, Atelier, Vorräte und Bestzeiten</strong><p>Sichere deinen Fortschritt als Datei. Position und Optionen bleiben ausgenommen. Browser räumen ihren Speicher manchmal selbst auf, die Datei bleibt dir.</p><input id="file9" hidden type="file" accept=".json,application/json"><input id="verify12" type="file" hidden accept=".json,application/json"><input id="proof14" type="file" hidden accept=".json,application/json"><button id="check14" hidden>Gesicherte Datei prüfen</button><div id="work9" role="status">Beim Laden kannst du den Inhalt zuerst prüfen.</div><div id="shield16"><span id="keep16" role="status"></span><button id="ask16" hidden>Schutz anfragen</button></div><button id="restore9" hidden>Ersetzen und neu starten</button><button id="keep12" hidden>Jetzigen Stand behalten</button></div>',[
  ['Datei sichern',()=>{
   try{
    let {save:v,omitted}=snapshot9(),{info}=checkSave9(v),json=JSON.stringify(v),blob=new Blob([json],{type:'application/json'});
    if(blob.size>6000000)throw Error();
    if(tight&&omitted){status.textContent='Die Sicherung wäre unvollständig. Nichts ersetzt.';return}
    download9(blob,'DejaVu_Aareplay_Spielstand.json');
    if(tight){
     epoch++;guarded=true;ok.hidden=true;proof=json;check.hidden=false;
     status.textContent='Download angefordert. Wähle jetzt „Gesicherte Datei prüfen“ und öffne genau diese Datei. Bis dahin bleibt dein Stand unverändert.'
    }
    else if(!next)status.textContent='Download angefordert · '+info+(omitted?' · '+omitted+' ungültige Einträge ausgelassen':'')
   }catch{status.textContent='Spielstand konnte nicht vollständig gesichert werden.'}
  }],['Datei öffnen',()=>{cancelSelection();status.textContent='Wähle einen Spielstand aus.';input.value='';input.click()}],
  ...(rescued9()?[['Unlesbaren Altstand sichern',()=>{
   cancelSelection();
   try{
    const data=rescued9();if(!data)throw Error();
    download9(new Blob([JSON.stringify(data)],{type:'application/json'}),'DejaVu_Aareplay_Altstand.json');
    status.textContent='Download angefordert.'+(gate?' Wähle die Datei jetzt unter „Sicherung prüfen“ aus.':'')
   }catch{status.textContent='Rohdaten unvollständig. Bitte erneut versuchen.'}
  }]]:[]),
  ...(gate?[['Sicherung prüfen',()=>{cancelSelection();released12=null;verify.value='';verify.click()}]]:[]),['Zurück',townPause]]);
 keep16().then(showKeep16);$('ask16').onclick=()=>keep16(true).then(showKeep16);
 const blocked12=()=>outdated?'Ein anderer Tab hat gespeichert. Sichere diese Sitzung als Datei und lade die Seite neu.':'Sichere zuerst den unlesbaren Altstand und prüfe die Datei.';
 const verify=$('verify12'),keep=$('keep12'),input=$('file9'),status=$('work9'),ok=$('restore9');
 // Without the journal nothing can be put back. So the saved file has to be read back first, letter for letter.
 const proofFile=$('proof14'),check=$('check14');
 check.onclick=()=>{epoch++;guarded=true;ok.hidden=true;proofFile.value='';proofFile.click()};
 proofFile.oncancel=()=>{epoch++;status.textContent='Prüfung abgebrochen. Nichts ersetzt.'};
 proofFile.onchange=async()=>{
  const n=++epoch,f=proofFile.files[0],want=proof;guarded=true;ok.hidden=true;
  try{
   if(!next||!want||!f||f.size>6000000)throw Error();
   const text=await f.text();
   if(n!==epoch||!check.isConnected||mode!=='backup')return;
   if(text!==want)throw Error();
   guarded=false;ok.textContent='Ohne Absicherung ersetzen';ok.hidden=false;
   status.textContent='Datei geprüft, dein Stand liegt sicher darin. Beim Ersetzen gibt es keine automatische Rücknahme. Schliesse den Browser dabei nicht.'
  }catch{if(n===epoch)status.textContent='Diese Datei ist nicht die eben gesicherte. Nichts ersetzt.'}
 };
 verify.oncancel=cancelSelection;
 verify.onchange=async()=>{
  cancelSelection();released12=null;
  const n=epoch,f=verify.files[0];
  try{
   if(!f||f.size>64*1024*1024)throw Error();
   const data=JSON.parse(await f.text());
   if(n!==epoch||!verify.isConnected)return;
   const actual=rescued9();
   if(!actual||!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).length!==Object.keys(actual).length||
     Object.keys(actual).some(k=>data[k]!==actual[k]))throw Error();
   released12=actual;
   keep.hidden=!Object.hasOwn(actual,journal12);
   status.textContent='Altstand geprüft. '+(keep.hidden?'Öffne jetzt den gewünschten Spielstand.':'Behalte den jetzigen Stand oder öffne einen gesicherten.')
  }catch{if(n===epoch)status.textContent='Datei passt nicht zum Altstand. Import bleibt gesperrt.'}
 };
 // The file is safe, so the unclear journal may go. The state stays as it is now.
 keep.onclick=()=>{
  if(!keep.isConnected||mode!=='backup')return;
  try{if(held12(new Map()))throw Error();localStorage.removeItem(journal12)}catch{status.textContent='Nichts geändert. '+blocked12();return}
  free=false;location.reload()
 };
 input.oncancel=cancelSelection;
 input.onchange=async()=>{
  cancelSelection();let n=epoch,f=input.files[0];
  try{
   if(!f||f.size>6000000)throw Error();
   // The state the player decides about is the one before reading, not whatever another tab writes meanwhile.
   let expected;
   try{expected=new Map([...targets12].map(k=>[k,localStorage.getItem(k)]))}
   catch{status.textContent='Speicher gesperrt. Bitte sichere die Sitzung als Datei.';return}
   let v=checkSave9(JSON.parse(await f.text()));
   if(epoch!==n||!input.isConnected)return;
   if(held12(v.out)){status.textContent=blocked12();return}
   if([...expected].some(([k,x])=>rawSave(k)!==x)){status.textContent='Dein Stand hat sich während des Lesens geändert. Bitte öffne die Datei noch einmal.';return}
   next={out:v.out,expected};
   status.textContent=v.info+' · Der aktuelle Stand wird ersetzt. Sichere ihn vorher als Datei.';ok.hidden=false
  }catch{if(epoch===n)status.textContent='Ungültige oder zu grosse Datei. Der Spielstand bleibt erhalten.'}
 };
 ok.onclick=()=>{
  if(!next||ok.hidden||!ok.isConnected||mode!=='backup')return;
  try{
   if(!guarded){
    const now=snapshot9();
    if(!proof||now.omitted||JSON.stringify(now.save)!==proof){cancelSelection();status.textContent='Dein Stand hat sich seit der Sicherung geändert. Nichts ersetzt.';return}
   }
   let result=replace9(next.out,next.expected,guarded);
   if(result==='conflict'){
    next=null;ok.hidden=true;
    status.textContent='Nichts ersetzt. '+blocked12();return
   }
   if(result==='restored'){
    ok.hidden=true;tight=guarded;proof=null;check.hidden=true;
    status.textContent=guarded?'Nicht geladen, dein Stand ist unverändert. Alter und neuer Stand passen nicht zugleich in den Speicher. Wähle „Datei sichern“, dann geht es ohne Absicherung.':'Nicht geladen, dein Stand ist unverändert. Die Datei passt nicht in den Speicher dieses Browsers.';return
   }
   if(result==='partial'){outdated=true;townSaved=tourSaved=styleSaved=false;next=null;ok.hidden=true;status.textContent='Schreiben fehlgeschlagen. Der alte Stand ist nur teilweise zurück. Wähle jetzt „Datei sichern“ und lade danach die Seite neu.';return}
  }catch{status.textContent='Speicher gesperrt oder nicht überprüfbar. Bitte sichere die aktuelle Sitzung.';return}
  next=null;ok.disabled=true;free=false;location.reload()
 }
}
