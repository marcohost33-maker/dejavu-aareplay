import {starte,oeffne} from './spiel.mjs'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import test from 'node:test'
import assert from 'node:assert/strict'
test('Mit Tastatur ab Karte, axe-Prüfung und Controller vom Start bis zur Insel',async t=>{
 const b=await starte()
 try{
  const a=await oeffne(b),p=a.seite
  await p.evaluate(readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8'))
  await p.evaluate(()=>{enterTown(10);bild(3)})
  await p.keyboard.press('m')
  await p.getByRole('button',{name:/Inselschwung/}).focus();await p.keyboard.press('Enter')
  const check=async()=>await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])))
  const menu=await check()
  await p.keyboard.press('Enter')
  assert.equal(await p.evaluate(()=>P.race?.style),'guide')
  const r=await p.evaluate(()=>{
   const g={id:'Prüfung',index:0,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[g]})
   let n=0
   for(let j=0;j<5400&&P.race;j++){
    const press=j>10&&cue21(P.race)&&j%32===0;g.buttons[0].pressed=press;if(press)n++
    const pad=padInput(1/120),i=drive21(P.race,sample(pad))
    exploreStep(i);raceStep(i)
   }
   return [n,mode,P.surface,trialBest(2)]
  })
  const finish=await check()
  t.diagnostic(JSON.stringify({menu,r,finish}));assert.deepEqual(r,[5,'finish','Insel',0])
  assert.deepEqual(menu,[]);assert.deepEqual(finish,[]);assert.deepEqual(a.probleme,[])
 }finally{await b.close()}
})
