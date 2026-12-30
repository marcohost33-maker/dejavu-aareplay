import {starte,oeffne} from './spiel.mjs'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'
test('Einzelübungen, grosse Schrift, Bedienfelder, Fokus und Pause',async t=>{
 const b=await starte()
 try{
  const a=await oeffne(b,{breite:320,hoehe:568,touch:true}),p=a.seite
  await p.evaluate(readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8'))
  await p.evaluate(()=>{mobile=true;enterTown(10);learn13.mask=allSteps13;choose22()})
  const inspect=()=>p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
  assert.deepEqual(await inspect(),[])
  await p.keyboard.press('Enter')
  assert.deepEqual(await inspect(),[])
  for(const [width,height] of [[320,568],[568,320],[375,667],[667,375],[844,390],[1280,800]]){
   await p.setViewportSize({width,height})
   const errors=await p.evaluate(()=>{
    const err=[]
    for(const big of [false,true]){
     document.documentElement.classList.toggle('gross13',big)
     for(const menu of [brief21,choose22,...[0,1,2,3].map(d=>()=>lesson22(d))]){
      menu()
      if(!$('sheet').contains(document.activeElement)||$('sheet').scrollWidth>$('sheet').clientWidth+1)err.push(['Fokus',big])
      for(const btn of $('sheet').querySelectorAll('button')){
       const r=btn.getBoundingClientRect()
       if(r.width<44||r.height<44||r.x<0||r.right>innerWidth)err.push([btn.innerText,r.width,r.height])
      }
     }
     for(const d of [0,1,2,3])for(const style of ['guide','solo']){
      start21(style,d)
      const e=$('trial'),u=e.getBoundingClientRect(),v=$('pause').getBoundingClientRect()
      if(e.scrollWidth>e.clientWidth+1||u.right>v.left||u.x<0||!$('pause').querySelector('svg'))err.push([style,d,big,u.right,v.left])
     }
    }
    return err
   })
   assert.deepEqual(errors,[],width+'×'+height+JSON.stringify(errors))
  }
  await p.evaluate(()=>{start21('guide',2);bild(3)})
  await p.keyboard.down('Space')
  const state=await p.evaluate(()=>{const dr=draw;draw=()=>{};try{bild(150);window.dispatchEvent(new Event('blur'));const before=P.race.ticks;bild(8);return [mode,P.race.phase,P.race.ticks-before,keys.size]}finally{draw=dr}})
  assert.deepEqual(state,['pause',8,0,0])
  await p.keyboard.up('Space');await p.keyboard.press('Escape')
  await p.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',repeat:true}));bild(3)})
  assert.equal(await p.evaluate(()=>P.race.armed===true),false)
  assert.deepEqual(a.probleme,[])
  t.diagnostic('6 Formate × 2 Schriftgrössen × 8 Übungsstarts, zwei axe-Prüfungen, Fokusverlust und automatische Wiederholung')
 }finally{await b.close()}
})
