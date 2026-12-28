exec(open('test/browser.py').read().split('results=')[0])
def snap(s):t.screenshot(path=s+'.jpg',quality=92)
r={}
E("sound=false;mobile=true;change('home');draw(.04)")
snap('start10')
t.locator('#courier').click()
snap('brief10')
E("$('sheet').querySelector('.major').click()")
assert E("night.step===0&&mode==='game'")
snap('nia')
for w,h in [(320,568),(360,780),(390,844),(568,320),(667,375),(800,456),(1366,768)]:
 t.set_viewport_size({'width':w,'height':h})
 E('resize();draw(.02)')
 r[str((w,h))]=E("""()=>{let a=$('job10').getBoundingClientRect(),b=$('stats').getBoundingClientRect();return [a.right,b.left,...['job10','atlas','pause','quiet','use','stick','viewStick','leap'].filter(id=>{let b=$(id).getBoundingClientRect();return !$(id).contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))})]}""")
 if w==320:snap('tiny')
assert all(len(v)==2 and v[0]<v[1] for v in r.values()),r
t.set_viewport_size(dict(width=960,height=540))
E("""()=>{
 window.go=(count,i={})=>{for(let j=0;j<count&&mode==='game';j++){exploreStep(i);tick10()}if(mode==='game')draw(.06)};
 window.walkTo=(x,z,fast=false,limit=1100,low=false)=>{
  for(let j=0;j<limit&&mode==='game';j++){
   let dx=x-P.x,dz=-z-P.s,d=hypot(dx,dz);
   if(d<.21)break;
   let k=1/max(fast?1.8:1,d);exploreStep({x:dx*k,z:dz*k,sprint:fast,low,softLow:low});tick10()
  }
  go(14)
 };
 window.status10=()=>[mode,P.x,-P.s,P.y,P.mode,P.k,P.surface,night?.step,night?.caught,night?.peak,night?.soft,night?.vaults];
 walkTo(-128.5,83);align10();draw(.05)
}""")
assert E("night.step===1"),E('status10()')
E("walkTo(-125,83);go(1,{x:1,jump:true});go(390,{x:1})")
r['climb']=E("status10()");snap('climb10')
E("walkTo(-118,83);align10();draw(.1)")
r['roof']=E("status10()")
assert E("night.step===2"),r
snap('roof10')
E("pause()");assert E("mode==='mission'");t.keyboard.press('Escape')
assert E("mode==='game'&&night.step===2")
E("walkTo(-118,76);go(240);yaw=0;pitch=.35;go(41,{z:1});go(78);go(32,{low:true});go(18)")
r['drop']=E('status10()');snap('street10')
E("walkTo(-118,71.6);go(1,{z:1,jump:true,sprint:true});go(24,{z:1,sprint:true})")
r['vault']=E("status10()");snap('vault10')
E("go(40);walkTo(-114.4,68.45,false,400,true);go(1,{x:1,jump:true,sprint:true});go(57);walkTo(-110.8,68.4,false,300,true);walkTo(-110.2,58,false,1100,true)")
r['end']=E('status10()');r["result"]=E("$('sheet').textContent");snap('end10')
assert r['drop'][10]==1 and r['vault'][4]=='vault' and r['end'][0]=='finish' and 'Entdeckt0 ×' in r['result'],r
assert E("!night&&!nightSet.root.visible&&bag.hp===100")
E("start10();night.step=2;let g=night.guards[0];P.x=g.x+1;P.s=-g.z;P.y=town.map.ground(P.x,g.z);go(155)")
assert E("night.caught===1&&night.step===2&&P.surface==='Dach'")
E("go(20);pause();$('sheet').querySelector('.choices').lastChild.click();draw(.04)")
assert E("!night&&!nightSet.root.visible&&mode==='game'&&$('job10').hidden")
r['caughtAndExit']=True
print(json.dumps(r,indent=1,ensure_ascii=False))
assert not errors and not requests
b.close();p.stop()
