import {routeTest} from './weg.mjs'
import {starte,oeffne,BROWSER} from './spiel.mjs'
import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
let b;
before(async()=>b=await starte());after(()=>b?.close())
async function run(fn){
 const a=await oeffne(b,{touch:true,breite:768,hoehe:432}),s=a.seite
 try{await s.evaluate(()=>{mobile=true;enterTown(10);P.show=0;bild(2);learn13.mask=allSteps13});await fn(s);assert.deepEqual(a.probleme,[])}finally{await a.schliesse()}
}
const pic=async(s,k)=>{if(process.env.BILDER)await s.screenshot({path:BROWSER+'-'+k+'.png'})}
test('Farbweg, echte Karte, Radar, sechs gültige Interaktionen, Pause, Neuladen, Export',async t=>run(async s=>{
 await s.keyboard.press('m');await pic(s,'karte');await s.locator('#print19').click();await pic(s,'start')
 await s.locator('#sheet .major').click()
 await s.evaluate(()=>{bild(4)})
 assert.equal(await s.evaluate(()=>target19()?.name),'Nia')
 const seen=[]
 for(const id of ['nia','leo','beat','rosa','mira','toni']){
  const a=await s.evaluate(id=>{
   const q=target19();if(q?.id!==id)throw Error('Falsches Ziel '+q?.id)
   // Leave target selection, collision checks and the actual input path in the game.
   let cnt=0,candidate;
   for(let i=0;i<24;i++){
    const a=i*Math.PI/12,x=q.x+1.5*Math.sin(a),z=q.z+1.5*Math.cos(a),g=townSurface(x,z,q.y+.6)
    if(!g||blockTown(x,z,g.y,1.89))continue;
    const p={...blank(),x,s:-z,y:g.y,wallT:0,safe:[x,g.y,-z],face:a+PI,ground:true}
    if(choose18(p)===q){cnt++;candidate=p}
   }
   if(!cnt)throw Error(id+' ohne Zugang')
   P=candidate;P.show=0;learn13.mask=allSteps13;lookGold13();bild(8)
   return [cnt,aim18?.id,$('do18').textContent,$('navName9').textContent]
  },id);assert.equal(a[1],id);assert.equal(a[2],'Farbe');seen.push(a)
  if(id==='nia')await pic(s,'nia')
  if(id==='leo')await s.keyboard.press('g');else await s.locator('#do18').tap()
  await s.evaluate(()=>bild(4))
  const state=await s.evaluate(()=>[print19.n,print19.on,townSaved,stock18]);assert.deepEqual(state,[seen.length,seen.length<6,true,3])
  if(id==='beat'){
   await s.evaluate(()=>{townMap();$('print19').click()});await s.locator('#sheet .choices button').nth(1).click()
   assert.equal(await s.evaluate(()=>target19()),null)
   await s.reload();await s.waitForFunction(()=>typeof world==='object'&&!!world)
   assert.deepEqual(await s.evaluate(()=>{mobile=true;enterTown(10);bild(3);townMap();$('print19').click();return print19}),{n:3,on:false})
   await pic(s,'halb');await s.locator('#sheet .major').click()
  }
 }
 t.diagnostic(JSON.stringify(seen));await s.evaluate(()=>{townMap();$('print19').click()});await pic(s,'ende')
 const d=s.waitForEvent('download');await s.locator('#sheet .major').click();const dl=await d
 const raw=readFileSync(await dl.path());assert.equal(raw.readUInt32BE(16),1440);assert.equal(raw.readUInt32BE(20),810);assert.equal(dl.suggestedFilename(),'Aare_Sechs_Farben.png')
 assert.deepEqual(await s.evaluate(()=>{const x=snapshot9().save;return JSON.parse(checkSave9(x).out.get(book)).print19}),{n:6,on:false})
}))
test('Sicherung, alte Dateien, fehlerhafte Felder und alle 13 erlaubten Zustände',async()=>run(async s=>{
 const a=await s.evaluate(()=>{
  let ok=0,bad=0;const v=snapshot9().save
  delete v.city.print19;const old=JSON.parse(checkSave9(v).out.get(book)).print19
  for(let n=0;n<=6;n++)for(const on of [true,false]){
   if(n===6&&on)continue;v.city.print19={n,on};const r=JSON.parse(checkSave9(v).out.get(book)).print19;if(r.n===n&&r.on===on)ok++
  }
  for(let state of [null,{},false,{n:6,on:true},{n:-1,on:false},{n:1.2,on:false},{n:7,on:false},{n:0,on:1},{n:'0',on:true}]){
   v.city.print19=state;try{checkSave9(v)}catch{bad++}
  }
  return [old,ok,bad]
 });assert.deepEqual(a,[{n:0,on:false},13,9])
}))
test('Keine Nebenwirkung in Tour, Nacht, Zeitlauf oder beim falschen Gegenüber',async()=>run(async s=>{
 const r=await s.evaluate(()=>{
  print19={n:1,on:true};const q=target19();act18(P,people18[0]);let a=[print19.n,q.id];offer18=null
  tour.active=true;a.push(!target19());tour.active=false
  startRace(0);a.push(!target19());endRace();enterTown(10);start10();a.push(!target19());leave10();enterTown(10)
  a.push(target19()?.id,print19.n);return a
 });assert.deepEqual(r,[1,'leo',true,true,true,'leo',1])
}))
test('Gleicher Controllername, verschiedene Anschlüsse und Wiederanschluss unter Last',async()=>run(async s=>{
 const r=await s.evaluate(()=>{
  const pad=(index,x)=>({index,id:'Twin',mapping:'standard',connected:true,axes:[x,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))})
  const g=pad(1,0),h=pad(0,-1);let slots=[null,g];Object.defineProperty(navigator,'getGamepads',{value:()=>slots})
  const read=()=>padInput(.016).x??0;read();g.axes[0]=1;const a=[read()];slots=[h,g];a.push(read());slots=[h,null];a.push(read(),mode);change('game');a.push(read(),read());h.axes[0]=0;read();h.axes[0]=-1;a.push(read())
  window.dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:h}));a.push(mode);change('game');a.push(read())
  const t={};g.buttons[1].pressed=true;grip15(t,g,0);grip15(t,h,50);a.push(t.down.size);return a
 });assert.deepEqual(r,[1,1,0,'pause',0,0,-1,'pause',0,0])
}))
test('Gerätetest zählt verlorene Berührung genau einmal und ohne Geisterfinger',async()=>run(async s=>{
 const r=await s.evaluate(()=>{
  const t={},e=(type,id)=>feel15(t,{type,pointerType:'touch',pointerId:id,timeStamp:1},2)
  e('pointerdown',1);e('lostpointercapture',1);e('pointerdown',2);e('pointercancel',2);e('lostpointercapture',2);e('pointerdown',3);e('pointerup',3);e('lostpointercapture',3)
  return [t.touch.on.size,t.touch.lost,t.touch.most]
 });assert.deepEqual(r,[0,2,1])
}))
test('Querformat, Hochformat, schmale und grosse Geräte, 2 Schriftgrössen',async()=>run(async s=>{
 await s.evaluate(()=>{print19={n:4,on:true};townMap();$('print19').click()})
 for(const [w,h] of [[320,568],[375,667],[568,320],[667,375],[844,390],[960,540],[1440,900]]){
  await s.setViewportSize({width:w,height:h})
  for(const large of [false,true]){
   const width=await s.evaluate(v=>{document.documentElement.classList.toggle('gross13',v);const e=$('sheet');return [e.scrollWidth-e.clientWidth,...[...e.querySelectorAll('button,li')].map(x=>x.scrollWidth-x.clientWidth)]},large)
   assert.ok(Math.max(...width)<=1,[w,h,large,width].join(' '))
  }
  if(w===568||w===320)await pic(s,w)
 }
}))
test('Sechs Farben am Stück mit Laufrichtung und Aktion, ohne Versetzen',async t=>run(async s=>{
 await s.evaluate(()=>{enterTown(10,true);townMap();$('print19').click();$('sheet').querySelector('.major').click()})
 const r=await s.evaluate(routeTest);t.diagnostic(JSON.stringify(r));assert.equal(r.done,6);assert.equal(r.stock,3);assert.equal(r.out.length,6);assert.ok(r.meters>500&&r.time<240)
}))
test('Beschädigter lokaler Zusatz bleibt gesichert, übrige Stadt lädt',async()=>run(async s=>{
 await s.evaluate(()=>{bag.paint=7;saveInk();change("home");const d=JSON.parse(localStorage.getItem(book));d.print19={n:99,on:true};localStorage.setItem(book,JSON.stringify(d))})
 await s.reload();await s.waitForFunction(()=>typeof world==='object'&&!!world)
 assert.deepEqual(await s.evaluate(()=>{enterTown(10);return [bag.paint,print19,JSON.parse(localStorage.getItem(book+'.sicherung'))?.print19.n]}),[7,{n:0,on:false},99])
}))
