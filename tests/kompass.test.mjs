import {starte,oeffne} from './spiel.mjs'
import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
let b
before(async()=>b=await starte());after(()=>b?.close())
async function run(fn){
 const a=await oeffne(b,{touch:true,breite:768,hoehe:432}),s=a.seite
 try{await s.evaluate(()=>{mobile=true;enterTown(10,true);P.show=0;bild(3);learn13.mask=allSteps13;townMap();$('print19').click();$('sheet').querySelector('.major').click()});await fn(s);assert.deepEqual(a.probleme,[])}finally{await a.schliesse()}
}
test('Kompass allein führt zu sechs Farben, ohne Schnellreise oder externen Wegplaner',async t=>run(async s=>{
 const r=await s.evaluate(()=>{
  const p=P,legs=[],ms=[];let metres=0
  function step(i){
   const x=P.x,z=-P.s;exploreStep(i);const d=hypot(P.x-x,P.s+z)
   if(P!==p||d>.12||P.mode)throw Error('Unterbruch '+[P.mode,d,P.x,-P.s])
   metres+=d
  }
  for(let k=0;k<12;k++)step({})
  for(let n=0;n<6;n++){
   const q=target19(),start=metres;let wait=0,turns=0,prev,miss=0
   for(let k=0;k<3600;k++){
    const start=performance.now();compass13();ms.push(performance.now()-start)
    if(aim18===q&&choose18(P)===q)break
    if(!nav20?.path.length){
     if(!nav20?.search&&++miss>3||++wait>600)throw Error('Keine Route '+[q.name,P.x,P.y,-P.s,P.surface,k,nav20?.failed,miss,wait,JSON.stringify(legs)])
     step({});step({});continue
    }
    if(nav20.path[0]!==prev){turns++;prev=nav20.path[0]}
    const rot=parseFloat($('needle9').style.transform.slice(7))
    if(!isFinite(rot)||$('needle9').hidden)throw Error('Kein Pfeil')
    const angle=yaw+rot
    for(let j=0;j<4;j++)step({x:sin(angle),z:cos(angle)})
   }
   if(choose18(P)!==q)throw Error('Blockiert '+[q.name,P.x,-P.s,JSON.stringify(nav20?.path),JSON.stringify(legs)])
   step({do:true});if(print19.n!==n+1)throw Error('Falsche Aktion')
   legs.push({id:q.id,metres:+(metres-start).toFixed(2),wait,turns,miss})
  }
  ms.sort((a,b)=>a-b)
  return {legs,metres:+metres.toFixed(2),ticks:P.ticks,time:P.time,done:print19.n,samples:ms.length,p95ms:ms[Math.floor(ms.length*.95)],maxms:ms.at(-1)}
 })
 t.diagnostic(JSON.stringify(r));assert.equal(r.done,6);assert.ok(r.metres>400&&r.time<240)
}))
test('Kamera, Karte, neue Position, Dach, andere Aufgabe und Suche mit geändertem Ziel',async t=>run(async s=>{
 const r=await s.evaluate(()=>{
  print19.n=3;compass13();const old=nav20;print19.n=5;compass13()
  if(nav20===old||nav20.who!==target19())throw Error('Altes Ziel blieb aktiv')
  function route(){
   for(let j=0;j<700;j++){compass13();if(nav20?.path.length)return nav20}
   throw Error('Suche ohne Ergebnis '+[P.x,-P.s,P.surface])
  }
  const a=route(),p=a.path[0]
  if(!a.path.every((v,i)=>segment23(i?{...a.path[i-1]}:{x:P.x,z:-P.s,y:P.y},{...v},.28)))throw Error('Weg durch Hindernis')
  yaw=-.4;tapTour9()
  const delta=abs(turn13(yaw-Math.atan2(p.x-P.x,-P.s-p.z)))
  townMap();const cv=$('plan'),data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data
  let cyan=0;for(let j=0;j<data.length;j+=4)if(data[j]===51&&data[j+1]===249&&data[j+2]===255)cyan++
  change('game');P.surface='Dach';compass13();const roof=!nav20&&$('navNote9').textContent==='Luftlinie'
  enterTown(11);for(let k=0;k<8;k++)exploreStep({});const b=route()
  const wer=b.who;print19.on=false;compass13()
  // Ohne Sechs Farben fuehrt der Weg zur naechsten Dose, nicht mehr zu der Person.
  return {delta,cyan,roof,replan:a!==b&&b.player===P,clear:nav20?.who!==wer&&nav20?.who===pick23.c&&!!pick23.c}
 })
 t.diagnostic(JSON.stringify(r));assert.ok(r.delta<1e-7&&r.cyan>0&&r.roof&&r.replan&&r.clear)
}))
test('Zwei baugleiche Controller, Neutralstellung je Anschluss, Kreis und Zeitlücke',async()=>run(async s=>{
 const r=await s.evaluate(()=>{
  const pad=index=>({index,id:'Zwei',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))})
  const a=pad(0),b=pad(1),t={},u={}
  let list=[a,b];Object.defineProperty(navigator,'getGamepads',{value:()=>list})
  const x=()=>padInput(.016).x||0
  b.axes[0]=1;const out=[x(),x()];b.axes[0]=0;x();b.axes[0]=1;out.push(x());a.axes[0]=-1;out.push(x())
  list=[a,null];out.push(x(),mode);change('game');out.push(x());a.axes[0]=0;x();a.axes[0]=-1;out.push(x())
  for(let k=0;k<64;k++){a.axes=[0,0,.3*sin(k*.1),.3*cos(k*.1)];grip15(t,a,k*16)}
  grip15(u,a,0);grip15(u,a,900);out.push(t.rest,u.rest)
  a.axes=[0,0,.06,.08];for(let k=0;k<8;k++)grip15(t,a,1100+k*100)
  return [...out,Math.round(t.rest*100)]
 });assert.deepEqual(r,[0,0,1,1,0,'pause',0,-1,null,null,10])
}))
