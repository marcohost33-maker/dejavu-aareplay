from playwright.sync_api import expect
import sys
old='--r5' in sys.argv
setup=open('test/browser.py').read().split('results=')[0]
if old:setup=setup.replace('_R10.html','_R5.html')
exec(setup)
E("sound=false;begin(0);openSketch()")
def button(i): t.locator('#'+i).click(timeout=4000)
def point(x,y):
 r=t.locator('#sketch').bounding_box()
 return r['x']+x*r['width']/512,r['y']+y*r['height']/320
def start(x,y):
 t.mouse.move(*point(x,y));t.mouse.down()
def alpha(x,y):
 return E("([x,y])=>$('sketch').getContext('2d').getImageData(1.5*x,1.5*y,1,1).data[3]",[x,y])
start(120,76);t.mouse.move(*point(190,76));t.mouse.up()
r={'first':alpha(150,76)}
start(300,200);t.mouse.move(*point(350,210));t.wait_for_timeout(115)
r['during']=alpha(150,76)
t.mouse.up();r['after']=alpha(150,76)
if old:
 assert r==dict(first=255,during=0,after=255),r
else:
 assert r==dict(first=255,during=255,after=255),r
 E("$('nibs').lastElementChild.click()"); start(150,56);t.mouse.move(*point(150,96));t.wait_for_timeout(100)
 r['rub']=[alpha(150,76),alpha(320,204)]
 assert r['rub']==[0,255],r
 t.mouse.up();button('undo');assert alpha(150,76)==255
 start(280,50);t.mouse.move(*point(311,65));E("dispatchEvent(new Event('blur'))");t.mouse.up()
 assert E("!artBoard.busy&&artBoard.lines.length===3")
 button('undo')
 before=E('artBoard.lines')
 button('projects')
 layouts=[]
 for w,h in [(320,568),(568,320),(667,375),(390,844),(844,390),(800,456)]:
  t.set_viewport_size(dict(width=w,height=h))
  a=E("()=>[document.body.scrollWidth,$('sheet').scrollWidth-$('sheet').clientWidth,$('sheet').scrollHeight-$('sheet').clientHeight]")
  layouts.append([w,h,*a]);assert a[0]<=w+1 and a[1]<=1,a
 r['layouts']=layouts
 t.locator('#titleArt').fill('Papier 06')
 for i in range(6):
  t.locator('#libraryArt>div').nth(i).locator('button').last.click()
 assert E("Array.from({length:6},(_,i)=>readArt('slot'+i).name).every(n=>n==='Papier 06')")
 with t.expect_download(timeout=5000) as download:button('saveFile')
 data=download.value.path().read_bytes();q=json.loads(data);assert q['lines']==before and q['version']==2
 t.keyboard.press('Escape');button('wipe');button('projects')
 def loadfile(data):
  t.locator('#fileArt').set_input_files(dict(name="Probe.json",mimeType="application/json",buffer=data))
 for bad in [b'bad',b'0'*100001,json.dumps(dict(q,version=0)).encode(),json.dumps(dict(q,lines=[dict(before[0],v=[1,-7,32])])).encode()]:
  E("$('projectInfo').textContent=''");loadfile(bad)
  expect(t.locator('#projectInfo')).to_contain_text('Ungültig',timeout=5000)
  assert E("artBoard.lines.length===0")
 loadfile(data);wait9("!!$('sketch')")
 assert before==E("artBoard.lines")
 button('undo');assert E('artBoard.lines.length===0')
 button('projects');t.locator('#libraryArt button').first.click();assert before==E("artBoard.lines")
 r.update(slots=6,badFiles=4,roundTrip=True)
 E("Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};void 0")
 button('wipe');t.keyboard.press('Escape');E("openSketch()")
 assert E("artBoard.lines.length===0")
 start(150,76);t.mouse.up();t.keyboard.press('Escape');E("openSketch()")
 assert len(E("artBoard.lines"))==1 and alpha(150,76)>130
 r['quotaSession']=True
 t.keyboard.press('Escape');E("mobile=true;change('game');draw(0)")
 t.mouse.move(350,150);t.mouse.down()
 assert E("!!drag")
 t.locator('#viewStick').tap();assert E("drag===null&&viewOwner===null")
 y=E("yaw");t.mouse.move(625,260);t.mouse.up();assert E("yaw") == y
 r['takeover']=True
if not old:
 r['coverage']=E('''()=>{let c=document.createElement('canvas');c.width=512;c.height=320;let g=c.getContext('2d'),geo=new T.PlaneGeometry(1,1),o={geometry:geo,material:{map:{image:c}}};g.fillRect(0,0,512,320);let full=inkCoverage(o);let uv=geo.attributes.uv;for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*.5);let half=inkCoverage(o);g.clearRect(0,0,512,320);g.fillRect(364,62,32,32);return [full,half,inkCoverage(o)]}''')
 assert r['coverage'][0]>.99 and abs(r['coverage'][1]-.5)<.01 and r['coverage'][2]==0
assert not errors and not requests,(errors,requests)
print(json.dumps(r))
b.close();p.stop()
