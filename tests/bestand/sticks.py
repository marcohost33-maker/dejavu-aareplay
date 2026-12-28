exec(open('test/roam.py').read().split("r={'map'")[0])
exec("cdp="+open('test/roam.py').read().split('cdp=')[1].split("a=point")[0])
E("mobile=true;enterTown(7);draw(.1)")
r={'sizes':[]}
for w,h in [(320,568),(568,320),(667,375),(375,667),(390,844),(844,390),(1024,768),(812,375)]:
 t.set_viewport_size(dict(width=w,height=h))
 failed=E("""()=>{
 let ids=['stick','viewStick','leap','quiet','pen','dash','down','use','pause','atlas'];
 return ids.filter(k=>{let a=$(k),b=a.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
 return b.x<0||b.right>innerWidth||b.bottom>innerHeight||b.y<0||!a.contains(hit)})
 }""")
 assert not failed,(w,h,failed)
 r['sizes'].append([w,h])
t.set_viewport_size(dict(width=667,height=375))
tick(4)
a=point('stick',1);v=point('viewStick',2);jump=point('leap',3)
radius=E("$('stick').getBoundingClientRect().width*.4")
o=a['y']
def shift(x):
 a['y']=o-x*radius;send('touchMove',a,v)
def until(q):
 wait9(q,polling=10,timeout=1100)
send('touchStart',a);send('touchStart',a,v)
v['x']+=radius*.75;v['y']+=radius*.18
shift(.095);until("viewOwner!==null&&viewStick.x>.5&&owner!==null");tick(6)
assert E("gait==='idle'&&stick.z===0")
base=E('yaw')
shift(.34);until("gait==='quiet'");tick(28)
r['slow']=E('({k:P.k,v:hypot(P.v,P.vx),yaw,pitch})')
assert E("P.k==='sneak'&&P.low&&P.slide===0") and r['slow']['yaw']>base
shift(.65);until("gait==='walk'");tick(32)
assert E("P.k==='walk'&&!P.low")
r['walk']=E('hypot(P.v,P.vx)')
shift(1.16);until("gait==='fast'");tick(38)
r['sprint']=E("({v:hypot(P.v,P.vx),yaw,pitch})")
assert E("P.k==='run'&&hypot(P.v,P.vx)>8")
snap('duo')
send('touchStart',a,v,jump);until("pressed.has('jump')");tick(7)
assert E('!P.ground&&P.vy>0&&owner!==null&&viewOwner!==null')
send('touchCancel');until('owner===null&&viewOwner===null&&stick.z===0&&viewStick.x===0&&!fingers.size')
tick(132)
y=E('yaw');tick(10);assert E('yaw')==y
touch('quiet');assert E("sneakLock")
a=point('stick',1);send('touchStart',a);a['y']-=radius;send('touchMove',a)
until("gait==='quiet'");tick(26)
assert E("P.k==='sneak'&&P.low&&P.slide===0")
send('touchCancel');until("owner===null")
touch('quiet');assert E("!sneakLock")
r['sneakLock']=True
r['camera']=E("""()=>{
 let arr=[];
 for(let hz of [30,60,120]){viewOwner=99;viewStick.x=.49;viewStick.z=-.18;yaw=0;pitch=.2;
 for(let j=0;j<hz;j++)aimStick(1/hz);arr.push([yaw,pitch])}
 viewOwner=null;clear();return arr
}""")
for x,y in r['camera']:assert abs(x-r['camera'][0][0])+abs(y-r['camera'][0][1])<1e-9
r['threeTouches']=True
r.update(errors=errors,network=requests)
assert not errors and not requests
print(json.dumps(r,indent=2))
b.close();p.stop()
