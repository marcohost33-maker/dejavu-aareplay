exec(open('test/browser.py').read().split('results=')[0])
E('sound=false;mobile=false;quality=1;resize();$("play").click()')
t.wait_for_timeout(150);assert E("free&&town!==null")
def state():return E("({x:P.x,z:-P.s,y:P.y,mode,k:P.k,act:P.mode,s:P.surface,c:town.len,marks:marks.length})")
def snap(name):
 if E("mode==='game'"):E("draw(.1)")
 t.screenshot(path='qa_'+name+'.jpg',quality=93)
def tick(n):
 E('n=>{if(!last)frame(100);while(n>0){let d=Math.min(12,n);frame(last+d*1000/120);n-=d}}',n)
def key(k):t.keyboard.press(k)
def hold(k,n):
 t.keyboard.down(k);tick(n);t.keyboard.up(k)
def touch(id):
 q=E("()=>{let a=$('"+id+"').getBoundingClientRect();return [a.x+a.width/2,a.y+a.height/2]}")
 t.touchscreen.tap(*q)
r={'map':E('({buildings:town.map.homes.length,triangles:town.count,spans:town.map.spans13.length})')}
E("enterTown(0)");tick(12);assert E("P.ground&&P.surface==='Weg'")
hold('w',151);tick(15);r['atWall']=state();assert E('!!wallAt(P.x,-P.s,P.y)&&!markSite().floor'),state()
key('e');tick(3);assert E("mode==='paint'"),state();snap('panel')
E("$('motifs').children[2].click();$('swatches').children[2].click();$('sheet').querySelector('.major').click()")
tick(95);snap('spray');tick(53);r['wallTag']=state();assert E('marks.length===1&&!marks[0].floor&&marks[0].color===palette[2]')
hold('s',31);tick(22);snap('mural')
t.keyboard.down('w');tick(35);key('Space');tick(72);t.keyboard.up('w');snap('climb')
tick(220);snap('ledge');assert E("P.mode==='hang'"),state()
hold('d',22);hold('w',105);tick(22);snap('roof');assert E("P.surface==='Dach'"),state();r['roof']=state()
key('m');snap('map');assert E("mode==='map'")
E("$('stations').children[3].click()")

t.keyboard.down('Shift');hold('w',1370);t.keyboard.up('Shift');tick(30);r['bridge']=state();assert E("P.surface==='Insel'"),state()
E("enterTown(0);mobile=true;change('game')")
t.set_viewport_size(dict(width=667,height=375))
tick(30);snap('mobile')
# drag on the right side while controlling the left stick
cdp=t.context.new_cdp_session(t)
def point(id,k):return E("()=>{let b=$('"+id+"').getBoundingClientRect();return {id:"+str(k)+",x:b.x+b.width/2,y:b.y+b.height/2}}")
def send(kind,*pts):cdp.send("Input.dispatchTouchEvent",dict(type=kind,touchPoints=list(pts)))
a=point('stick',1);d={'x':482,'y':142,'id':2}
send('touchStart',a);send('touchStart',a,d);a['y']-=27;d['x']-=65;send('touchMove',a,d)
r['touch']=E('({yaw,forward:stick.z})');assert r['touch']['yaw']>.6 and r['touch']['forward']>.35,r
send('touchCancel')
wait9('owner===null&&drag===null&&stick.z===0',polling=10,timeout=700)
touch('use');tick(2);assert E("mode==='paint'"),state()
E("$('motifs').children[1].click()")
snap('mobile_ink')
c=point('sketch',1);c['x']-=56;send('touchStart',c)
for j in range(8):
 c['x']+=13;c['y']+=(-1)**j*24;send('touchMove',c)
send('touchEnd')
E("$('sheet').querySelector('.major').click()");E("$('signNow').click()");tick(68);snap('tag');tick(90);assert E("marks.length===1&&tattoos.length===1&&tattoos[0].a.floor&&tattoos[0].a.lines[0].v.length>=9"),state()
touch('use');tick(2);E("$('sheet').querySelector('.major').click()");tick(45);touch('leap');tick(20)
assert E("P.mode===''&&marks.length===1&&town.apply.size===1&&tattoos.length===1&&tattoos[0].a.lines.length===1")
r['undoBeforeCommit']=True
t.reload();wait9("typeof world!=='undefined'&&!!world")
E("enterTown();draw(.1)")
assert E("marks.length===1&&town.apply.size===1&&tattoos.length===1&&tattoos[0].a.lines.length===1")
r['persist']=True
r['visiblePigment']=E('''()=>{
 mobile=false;let frames=[];
 for(let i of [1,0]){
  enterTown(0);yaw=1.3;pitch=.86;
  let a=i?tattoos[0].a:marks[i],m=i?tattoos[0].o:town.apply.get(a.key);
  if(!i){P.x=a.x;P.s=-a.z-2.7;yaw=.44;pitch=.15;P.y=townSurface(P.x,-P.s,10).y}
  draw(.12);
  let g=renderer.domElement.getContext('2d'),read=()=>g.getImageData(0,0,g.canvas.width,g.canvas.height).data;
  let x=read();m.visible=false;renderer.render(scene,camera);let y=read();m.visible=true;
  let pixels=0;for(let q=0;q<x.length;q+=4)if(Math.abs(x[q]-y[q])+Math.abs(x[q+1]-y[q+1])+Math.abs(x[q+2]-y[q+2])>23)pixels++;
  frames.push(pixels)
 }return frames
}''')
assert min(r['visiblePigment'])>10,r
r['entries']=E('''()=>districts.map((d,i)=>{enterTown(i);for(let j=0;j<35;j++)exploreStep();draw(.1);return [d[0],P.ground,actor.root.visible,renderer.info.render.triangles]})''')
assert all(g and v and n>100 for _,g,v,n in r['entries']),r

E("pause();$('sheet').querySelector('.choices').lastChild.click();$('watch').click();draw(.1)")
assert E("!free&&!town.root.visible&&world.env.visible&&mode==='game'")
r['returnToTraining']=True
r.update(errors=errors,external=requests)
print(json.dumps(r,indent=2));assert not errors and not requests
b.close();p.stop()
