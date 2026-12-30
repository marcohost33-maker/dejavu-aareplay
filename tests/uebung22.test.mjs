import {starte,oeffne} from './spiel.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
test('Vier Übungen mit Führung und vier mit eigener Steuerung, keine falschen Zeiten',async t=>{
 const b=await starte()
 try{
  const a=await oeffne(b,{breite:568,hoehe:320,touch:true}),p=a.seite
  const out=await p.evaluate(()=>{
   enterTown(10);mobile=true;learn13.mask=allSteps13;const logs=[]
   localStorage.setItem(trialKey(2),'2777')
   for(const style of ['guide','solo']) for(let d=0;d<4;d++){
    start21(style,d)
    if(!P.race)throw Error('Start '+d+' '+$('sheet').innerText)
    const r=P.race,p=P,first=[p.x,p.y,-p.s,p.surface]
    let taps=0,ct=0,trace=[]
    for(let j=0;j<2800&&P.race;j++){
     let ip={}
     if(style==='guide'){
      const jump=cue21(r)?++ct>20:(ct=0,false)
      if(jump)taps++
      ip=drive21(r,{jump})
     }else{
      function key(code){keys.add(code)}
      function jump(){pressed.add('jump');key('Space');taps++}
      keys.clear()
      if(d===0&&!j)jump()
      if(d===1){key('KeyW');key('KeyV');if(!j)pressed.add('grip')}
      if(d===2){
       key('KeyW')
       if(j===84||j===195)jump()
       if(j>=84&&j<186||j>=195)key('Space')
      }
      if(d===3&&j<90){key('KeyW');if(!j)jump();key('Space')}
      ip=sample({})
     }
     exploreStep(ip);raceStep(ip)
     if(trace.at(-1)!==p.mode)trace.push(p.mode)
    }
    logs.push({style,d,taps,mode,trace,first,ok:$('heading')?.textContent?.startsWith('Geschafft')&&mode==='finish',best:trialBest(2),splits:r.splits,last:[p.x,-p.s,p.surface]})
   }
   return logs
  })
  t.diagnostic(JSON.stringify(out))
  for(const row of out){
   assert.ok(row.ok,JSON.stringify(row));assert.equal(row.best,2777)
   assert.equal(row.splits.length,row.d===3?2:1)
   if(row.style==='guide')assert.equal(row.taps,row.d===2?2:1)
  }
  assert.deepEqual(a.probleme,[])
 }finally{await b.close()}
})
