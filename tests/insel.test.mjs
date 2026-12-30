import {starte,oeffne,BROWSER} from './spiel.mjs'
import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
let b
before(async()=>b=await starte());after(()=>b?.close())
async function run(fn){
 const a=await oeffne(b,{touch:true,breite:568,hoehe:320}),p=a.seite
 try{await p.evaluate(()=>{mobile=true;enterTown(10);learn13.mask=allSteps13;bild(2)});await fn(p);assert.deepEqual(a.probleme,[])}finally{await a.schliesse()}
}
test('Karte und Touch, fünf einzelne Impulse, kein Rekord oder Bonus',async t=>run(async p=>{
 await p.keyboard.press('m')
 await p.getByRole('button',{name:/Inselschwung/}).click()
 await p.getByRole('button',{name:'Mitmachen'}).click()
 const first=await p.evaluate(()=>{deeds.cans=4095;bag.paint=4;bag.hp=51;bild(3);return [P.race.ticks,visits.size,bag.hp,bag.paint]})
 const trace=[]
 for(let k=0;k<5;k++){
  await p.locator('#leap').tap()
  trace.push(await p.evaluate(()=>{
   bild(3)
   for(let j=0;j<3200&&P.race&&!cue21(P.race);j++){
    const r=P.race,i=drive21(r,{});exploreStep(i);raceStep(i)
   }
   if(mode==='game')bild(3)
   return P.race?.phase??mode
  }))
 }
 assert.deepEqual(trace,[3,6,8,11,'finish']);t.diagnostic(JSON.stringify(trace))
 assert.match(await p.locator('#sheet').textContent(),/Ohne Wertung/)
 await p.getByRole('button',{name:'Freilauf'}).click()
 const last=await p.evaluate(()=>{bild(5);return [trialBest(2),visits.size,bag.hp,bag.paint,P.flow?.n??0,P.surface]})
 assert.deepEqual(last,[...first,0,'Insel'])
}))
test('Selbst gesteuert über Tasteneingaben, neue Bestzeit, Speicherung und Gegenproben',async t=>run(async p=>{
 const r=await p.evaluate(()=>{
  const keys21=['KeyW','KeyA','KeyS','KeyD','Space'],send=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,cancelable:true,bubbles:true}))
  function attempt(late=0){
   startRace(2);const p=P,r=P.race;let distance=0,maxStep=0,pressed21=[]
   function part(n,list=[],jump=false,hold=false){
    for(const code of pressed21)if(!list.includes(code))send('keyup',code)
    for(const code of list)if(!pressed21.includes(code))send('keydown',code)
    pressed21=list
    if(jump){send('keydown','Space');if(!hold)send('keyup','Space')}
    for(let k=0;k<n&&P.race;k++){
     const before=[P.x,P.y,P.s],i=sample({}),from=P.launch;exploreStep(i);raceStep(i,from)
     const d=hypot(P.x-before[0],P.y-before[1],P.s-before[2]);distance+=d;maxStep=max(maxStep,d)
     if(P!==p)throw Error('Positionswechsel '+[r.ticks,r.splits,P.x,-P.s])
    }
    if(jump&&hold)send('keyup','Space')
   }
   part(63,[],true);part(158,['KeyW']);part(24+late);part(149,['KeyD'],true);part(66,['KeyD','KeyS']);part(76,['KeyD']);part(30)
   part(84,['KeyW']);part(102,['KeyW'],true,true);part(9,['KeyW']);part(113,['KeyW'],true,true);part(20);part(100,['KeyA','KeyW'],true,true);part(2000)
   for(const code of keys21)send('keyup',code)
   if(mode!=='finish'||r.splits.length!==5)throw Error('Ziel verfehlt '+[mode,r.splits,P.mode,P.x,-P.s,yaw])
   return {ticks:r.ticks,splits:r.splits,best:trialBest(2),distance,maxStep}
  }
  localStorage.setItem(trialKey(0),'944');localStorage.setItem(trialKey(1),'766')
  const first=attempt(),later=attempt(45),again=trialBest(2)
  enterTown(10)
  const v=snapshot9().save,valid=checkSave9(v).out.get(trialKey(2)),teile=v.splits23;delete v.island21;delete v.splits23;delete v.laps24
  const old=checkSave9(v).out.has(trialKey(2))
  let invalid=0;for(const n of [-1,1.5,null,86400/H,'30',true,{},[]]){v.island21=n;try{checkSave9(v)}catch{invalid++}}
  return {first,later,again,valid,old,invalid,teile,others:[trialBest(0),trialBest(1)]}
 })
 t.diagnostic(JSON.stringify(r));assert.equal(r.first.ticks,r.first.best);assert.ok(r.first.maxStep<.25&&r.first.distance>150)
 assert.equal(r.later.ticks,r.first.ticks+45);assert.equal(r.again,r.first.ticks);assert.equal(+r.valid,r.first.ticks);assert.deepEqual(r.others,[944,766]);assert.equal(r.old,false);assert.equal(r.invalid,8);assert.deepEqual(r.teile,{2:r.first.splits})
 await p.reload();await p.waitForFunction(()=>typeof world==='object'&&!!world)
 assert.equal(await p.evaluate(()=>trialBest(2)),r.first.ticks)
}))
test('Vorführung in der echten Taktschleife mit 30, 60, 90, 120 und 144 Hz, Pause und Neustart',async t=>run(async p=>{
 const info=await p.evaluate(()=>{
  const oldDraw=draw,stats=[]
  // Keep the real frame loop and interpolation. Skip WebGL pixels in this timing test only.
  try{
   draw=()=>{if(P.race)raceHud()}
   for(const hz of [30,60,90,120,144]){
    startRace(2,'show');const r=P.race
    bild(hz,1000/hz);pause();const at=r.ticks;bild(10,1000/hz)
    if(at!==r.ticks||mode!=='pause')throw Error('Pause')
    change('game')
    for(let j=0;j<40*hz&&P.race;j++)bild(1,1000/hz)
    stats.push({hz,t:r.ticks,steps:r.splits,mode,best:trialBest(2)})
   }
   startRace(2,'guide');bild(2);returnSafe();if(P.race.ticks||P.race.phase||P.race.style!=='guide')throw Error('Neustart')
  }finally{draw=oldDraw}
  return stats
 })
 t.diagnostic(JSON.stringify(info));for(const r of info){assert.deepEqual(r.steps,info[0].steps);assert.equal(r.steps.length,5);assert.equal(r.mode,'finish');assert.equal(r.best,0)}
}))
test('Grenzen, Abbruch, gedrückt halten, nur vollständige Seilfahrt und echte Landung',async()=>run(async p=>{
 const r=await p.evaluate(()=>{
  startRace(2,'guide')
  for(let j=0;j<330;j++){const ip=drive21(P.race,{jump:!j,hold:true});exploreStep(ip);raceStep(ip)}
  const idle=[P.race.phase,P.race.splits.length];pause();$('sheet').querySelector('.choices').children[1].click()
  const reset=[P.race.phase,P.race.ticks,P.race.splits.length]
  startRace(2);const r=P.race,q=cloths17[1];P.x=q.x;P.s=-q.z;P.y=clothY17(q,q.x);bounce17(P,10,false,false);raceStep({jump:true})
  const wrong=r.splits.length
  startRace(2);P.race.splits=[10,20,30];P.race.ticks=30
  const w=cables16[0];P.mode='wire';P.ground=false;P.cable={w,from:w.len-4,d:w.len-2};raceStep({})
  const late=P.race.splits.length;P.cable.from=1;raceStep({});const end=P.race.splits.length
  P.mode='';P.cable=null;P.ground=true;P.surface='Insel';P.x=30;P.s=-92;raceStep({})
  return {idle,reset,wrong,late,end,mode,rank:trialBest(2),lost:$('sheet').textContent.includes('Versuch beendet')}
 })
 assert.deepEqual(r,{idle:[3,1],reset:[0,0,0],wrong:0,late:3,end:4,mode:'finish',rank:0,lost:true})
}))
test('R21-Sicherung mit Zeit exportieren, älteren Stand laden, Sitzungsrekord, Import und Neustart',async t=>run(async p=>{
 const initial=await p.evaluate(()=>{
  const key=trialKey(2);localStorage.setItem(key,'3381')
  const v=snapshot9().save;delete v.island21
  const old=replace9(checkSave9(v).out),oldTime=trialBest(2)
  const set=Storage.prototype.setItem
  try{
   Storage.prototype.setItem=function(k,v){if(k===key)throw Error('Speicher voll');return set.call(this,k,v)}
   startRace(2);P.race.ticks=3100;P.race.splits=[62,389,856,3000];P.surface='Insel';P.ground=true;P.x=14;P.s=-92;raceStep({})
   return [old,oldTime,trialBest(2),$('sheet').innerText.includes('Nur Sitzung'),localStorage.getItem(key)]
  }finally{Storage.prototype.setItem=set}
 })
 assert.deepEqual(initial,['saved',3381,3101,true,'3381'])
 assert.equal(await p.evaluate(()=>snapshot9().save.island21),3101,'Inselzeit in der Sicherung')
 await p.evaluate(()=>{enterTown(10);backup9()})
 const down=p.waitForEvent('download');await p.getByRole('button',{name:'Datei sichern'}).click()
 const buffer=readFileSync(await(await down).path())
 assert.equal(JSON.parse(buffer).island21,3101)
 await p.setInputFiles('#file9',{name:'Insel.json',mimeType:'application/json',buffer})
 await Promise.all([p.waitForNavigation(),p.click('#restore9')]);await p.waitForFunction(()=>typeof world==='object'&&!!world)
 assert.equal(await p.evaluate(()=>trialBest(2)),3101)
 // Auch die Zwischenzeiten der Sitzung kommen ueber die Datei zurueck.
 assert.deepEqual(await p.evaluate(()=>best23(2,trialBest(2))),[62,389,856,3000,3101])
}))
test('Schmale Anzeigen, grosse Schrift und Platz beim Wechsel zwischen Spielarten',async t=>run(async p=>{
 for(const [width,height] of [[320,568],[568,320],[375,667],[667,375],[844,390],[1280,800]]){
  await p.setViewportSize({width,height})
  const issues=await p.evaluate(()=>{
   const errors=[]
   for(const big of [false,true]){
    document.documentElement.classList.toggle('gross13',big)
    brief21();const sheet=$('sheet');if(sheet.scrollWidth>sheet.clientWidth+1)errors.push('Menü')
    for(let style of ['guide','time','show']){
     startRace(2,style)
     for(let n=0;n<5;n++){
      P.race.ticks=12345;P.race.splits=Array(n).fill(1);P.race.phase=[0,3,6,11,13][n];raceHud()
      const e=$('trial'),r=e.getBoundingClientRect(),b=$('pause').getBoundingClientRect()
      if(e.scrollWidth>e.clientWidth+1||r.right>innerWidth||r.x<0||r.right>b.x&&r.left<b.right&&r.bottom>b.top)errors.push([big,style,n,r.right,b.x,e.scrollWidth,e.clientWidth])
     }
     endRace()
    }
   }
   return errors
  })
  assert.deepEqual(issues,[],width+'×'+height+JSON.stringify(issues))
 }
}))
