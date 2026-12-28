import json,os,time,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('BROWSER','/tmp/chromium'),args=['--no-sandbox']+(['--enable-unsafe-swiftshader','--use-angle=swiftshader'] if Path(sys.argv[0]).stem in ['gpu','loss','sketch','walls'] else ['--disable-webgl','--disable-gpu']))
t=b.new_page(viewport={'width':800,'height':456},has_touch=True)
errors=[];requests=[]
t.set_default_timeout(90000)
t.on('pageerror',lambda e:errors.append(str(e)))
t.on("console",lambda msg:errors.append(msg.text[:300]) if msg.type=="error" else None)
t.on("request",lambda r:requests.append(r.url[:80]) if r.url.startswith("http") else None)
t.add_init_script("window.requestAnimationFrame=f=>{if(f.name!=='frame')setTimeout(f,21)}")
t.goto(Path('out/DEJA_VU_Aareplay_R10.html').resolve().as_uri())
def wait9(predicate,timeout=15000,polling=30):
 end=time.monotonic()+timeout/1000
 while time.monotonic()<end:
  if t.evaluate(predicate):return
  if errors:raise AssertionError(errors)
  t.wait_for_timeout(polling if type(polling)==int else 30)
 raise AssertionError((predicate,errors))
wait9("typeof world!=='undefined'&&!!world",timeout=45000)
E=t.evaluate
results={'browser':b.version,'mesh':E('renderer.info.render'),'viewports':{}}
for w,h in [(320,568),(667,375),(390,844),(1366,768),(800,456)]:
 t.set_viewport_size({'width':w,'height':h})
 fail=E("""()=>{let nodes=[...document.querySelectorAll('#actions button')];let arr=nodes.map(e=>e.getBoundingClientRect());return nodes.filter((e,i)=>{let r=arr[i];return r.y<0||r.x<0||r.right>innerWidth||r.bottom>innerHeight||e!==document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(e=>e.id)}""")
 results['viewports'][str((w,h))]=fail
 assert not fail,fail
E("sound=false; $('show').click();$('next').click()")
assert E("mode==='studio' && $('anim').value==='takeoff'")
E("$('homeBtn').click();$('practice').click();$('start2').click()")
assert E("practice && P.s===34 && P.paint===1")
E("pause();$('sheet').querySelectorAll('button')[2].click();$('op2').checked=true;$('op2').dispatchEvent(new Event('change'));back();back()")
assert E("mode==='game'&&mobile")
t.keyboard.down("w");t.keyboard.down("Shift")
assert E("()=>{for(let j=0;j<20;j++)step(sample({}));return P.s>34.4}")
E('window.dispatchEvent(new Event("blur"))');assert E("mode==='pause'&&!keys.size")
E("back();begin();runLatch=false")
t.touchscreen.tap(*E("()=>{let r=$('leap').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"))
assert E('()=>{step(sample({}));return P.k==="takeoff"}')
t.keyboard.press('Escape')
assert E("mode==='pause'")
E("change('home');$('practice').click();$('autoRun').click()")
assert E("demo && mode==='game' && demoPath.length>3000")

# Verify commands at every stop, including wrong actions, long waits and a resume.
results['lessons']=[]
for path in [0,1]:
 E("change('home');$('practice').click()")
 if path:E("$('roofs').click()")
 E("$('lesson').click()")
 steps=E('lessonsByRoute[pathIndex].length')
 assert steps == [12,17][path],steps
 for i in range(steps):
  state=E('''()=>{for(let j=0;j<180&&!waitFor;j++)frame(last+125);return [frameNo,waitFor,P.time]}''')
  assert state[1] and E("frameNo===lessonsByRoute[pathIndex][lessonIndex][0]")
  t.keyboard.press('e' if state[1]!='act' else 'Space')
  E("()=>{for(let i=0;i<12;i++)frame(last+125)}")
  assert E("[frameNo,waitFor,P.time]")==state
  if i==0:
   t.keyboard.press('Escape')
   assert E("mode==='pause'")
   t.keyboard.press('Escape')
   assert E("mode==='game'&&waitFor==='jump'")
  if i%2:t.keyboard.press({'jump':'Space','low':'c','act':'e'}[state[1]])
  else:t.touchscreen.tap(*E("()=>{let b=$('teach').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}"))
  assert E("!waitFor && lessonIndex")==i+1
 E("()=>{for(let i=0;i<80&&mode==='game';i++)frame(last+125)}")
 assert E("mode==='finish' && P.done && P.paint===7 && !P.falls && !record")
 results['lessons'].append(E("({step:frameNo,stops:lessonIndex,t:P.time,marks:P.marks,coins:bits(P.coins),draws:renderer.info.render.frame})"))
# Pointer ownership, abort, dual contact.
E("begin();mobile=true;change('game');runLatch=false")
cdp=t.context.new_cdp_session(t)
point=lambda id,k:E("()=>{let b=$('"+id+"').getBoundingClientRect();return {id:"+str(k)+",x:b.x+b.width/2,y:b.y+b.height/2}}")
def touch(kind,*points):cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':list(points)})
one=point('stick',1);two=point('leap',2)
touch('touchStart',one);one['y']-=32;touch('touchMove',one);touch('touchStart',one,two)
assert E('stick.z>.3 && fingers.size===1')
touch('touchCancel')
wait9('owner===null&&!fingers.size&&!pressed.has("jump")&&stick.z===0',polling=10,timeout=700)
assert E('owner===null&&!fingers.size&&!pressed.has("jump")&&stick.z===0')
results['touchCancel']=True
E("begin(4);letPadTest()".replace("letPadTest()", '''window.pg={connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.pg]});padInput(.02);pg.axes[1]=-.8;padInput(.02)'''))
assert E("usingPad")
E("pg.connected=false;padInput(.02)")
assert E("mode==='pause'")
results['gamepad_simulated_disconnect']=True
E("back();begin(0,true,0,true);for(let j=0;j<24&&!waitFor;j++)frame(last+125);$('take').click()")
assert E("!waitFor&&practice&&!demo&&P.time>1&&mode==='game'")
# Correct ownership on startup, no accidental manual record for a demonstration.
E("change('home');draw()")
t.screenshot(path='finalhome.jpg',quality=94,timeout=90000)
E("begin(5);for(let i=0;i<110;i++)step({z:1});draw()")
t.screenshot(path='finalbridge.jpg',quality=95)
results.update(errors=errors,externalRequests=requests)
print(json.dumps(results,indent=1));assert not errors and not requests
b.close();p.stop()
