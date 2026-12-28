exec(open('test/browser.py').read().split("results=")[0])
E("sound=false;begin(0);openSketch()")
C=lambda q:E("(q)=>document.getElementById(q).click()",q)
r={}
layouts=[]
for w,h in [(320,568),(568,320),(667,375),(390,844),(844,390),(800,456),(1366,768),(375,667),(1024,768)]:
 t.set_viewport_size(dict(width=w,height=h))
 for tab in ['draw','stack','sel']:
  C(tab+'7')
  m=E("""()=>{
   let s=$('sheet'),v=[...s.querySelectorAll('button,input,#sketch')].filter(o=>o.getClientRects().length);
   let bad=v.filter(e=>{let b=e.getBoundingClientRect();return !e.contains(document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5))}).map(b=>b.id||b.textContent)
   return [s.scrollWidth-s.clientWidth,s.scrollHeight-s.clientHeight,bad]
  }""")
  if w in [568,320,800] and tab in ['draw','stack']:t.screenshot(path='layout%d%s.jpg'%(w,tab))
  layouts.append([w,h,tab,*m])
r['layout']=layouts
assert all(not (w or h or bad) for _,_,_,w,h,bad in layouts),layouts
t.set_viewport_size(dict(width=900,height=550));C('draw7')
def stroke(x,y,X,Y):
 q=t.locator('#sketch').bounding_box()
 at=lambda x,y:(q['x']+q['width']*x/512,q['y']+q['height']*y/320)
 t.mouse.move(*at(x,y));t.mouse.down();t.mouse.move(*at(X,Y),steps=5);t.mouse.up()
def color(x=256,y=160):
 return E("([x,y])=>Array.from($('sketch').getContext('2d').getImageData(x*1.5,y*1.5,1,1).data)",[x,y])
blue=[41,237,255,255];pink=[255,56,133,255]
E("$('nibs').children[1].click()");stroke(100,160,400,160);assert color()==blue,color()
C('stack7');C('layer1');C('draw7')
E("$('tones').firstChild.click()");stroke(256,85,256,230);assert color()==pink,color()
C('stack7');C('dn1');assert color()==blue
C('undo');assert color()==pink
C('redo');assert color()==blue
C('up1');assert color()==pink
C('vis1');assert color()==blue
C('vis1');C('lock1');C('draw7');stroke(110,90,300,100);assert E('artBoard.lines.length')==2
C('stack7');C('lock1');C('draw7')
E("$('nibs').lastElementChild.click()");stroke(224,160,280,160)
assert color()==blue and color(256,116)==pink,(color(),color(256,116))
r['isolatedRubber']=True
C('undo');C('sel7')
stroke(256,130,316,165)
assert E('artBoard.picked===1&&Math.abs(artBoard.lines[1].v[0]-316)<2')
after=E('JSON.stringify(artBoard.lines[1])')
C('cw7');C('grow7');C('copy7');assert E('artBoard.lines.length===3')
C('del7');C('undo');assert E('artBoard.lines.length===3');C('undo');C('undo');C('undo')
assert E('JSON.stringify(artBoard.lines[1])')==after
r['transformHistory']=True
C('draw7');C('more7')
assert E("$('fit7').textContent==='200 %'")
C('hand7');stroke(216,145,280,160);C('hand7')
E("$('nibs').children[1].click()")
stroke(180,137,220,150)
line=E('artBoard.lines.at(-1).v');assert abs(line[0]-180)<=1 and abs(line[-2]-150)<=1,line
C('fit7');C('stack7');C('vis1');C('lock1')
r['zoom']=line
q=E('file7(artBoard)');assert q['hide']==2 and q['lock']==2
C('projects')
with t.expect_download(timeout=10000) as download:C('saveFile')
data=download.value.path().read_bytes();file=json.loads(data)
assert file['order']==[0,1,2,3] and file['lock']==2 and file['hide']==2 and file['lines']==q['lines']
t.keyboard.press('Escape');C('wipe');C('projects')
def loadfile(data):
 t.locator('#fileArt').set_input_files(dict(name="Probe.json",mimeType="application/json",buffer=data))
loadfile(data);t.locator("#sketch").wait_for(state="attached")
assert E("artBoard.lock===2&&artBoard.hide===2&&artBoard.current===1&&visibleLines(artBoard).length===1")
E("$('sheet').querySelector('.major').click()")
assert E('ghost!==null')
C('signNow')
E('for(let i=0;i<180;i++)if(writing)writeTick(1/120)')
assert E("tattoos.length===1&&tattoos[0].a.lines.length===1")
E('openSketch()');C('projects')
loadfile(json.dumps(dict(format="DV-Skizze",version=1,name="R6",lines=[dict(tool='pen',color='#29edff',w=12,v=[5,5,100,120,40,80])])).encode())
t.locator("#sketch").wait_for(state="attached")
assert E("artBoard.lines[0].layer===0&&artBoard.current===0&&!artBoard.lock&&!artBoard.hide")
C('undo');assert E("artBoard.lock===2&&artBoard.lines.length===3")
r.update(legacy=True,visibleOnly=True,project=True)
assert E("()=>{let q=file7(artBoard);return !parseProject({...q,order:[1,1,2,3]})&&!parseProject({...q,lock:-3})&&!parseProject({...q,current:5})&&!parseProject({...q,lines:[{...q.lines[0],layer:4}]})}")
assert not requests and not errors,(requests,errors)
r.update(network=requests,errors=errors)
print(json.dumps(r))
b.close();p.stop()
