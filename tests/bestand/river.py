exec(open('test/roam.py').read().split("r={'map'")[0])
exec("cdp="+open('test/roam.py').read().split('cdp=')[1].split("a=point")[0])
r={}
E("mobile=true;change('game');draw(0)")
key('m')
assert E("mode==='map'")
snap('map8')
E("$('sheet').querySelectorAll('.choices button')[1].click()")
tick(6);assert E("P.race?.id===0&&!P.race.ticks")
snap('rings8')
t.keyboard.down('w');t.keyboard.down('Shift');tick(355);key('Escape')
assert E("mode==='pause'&&P.race.ticks===355"),state()
tm=E('P.race.ticks');tick(80);assert E('P.race.ticks')==tm
t.keyboard.up('w');t.keyboard.up('Shift');key('Escape')
t.keyboard.down('w');t.keyboard.down('Shift');tick(1030)
t.keyboard.up('w');t.keyboard.up('Shift')
assert E("mode==='finish'&&P.surface==='Insel'&&trialBest(0)>0"),state()
r['river']=E('[trialBest(0),P.x,P.surface,$("sheet").textContent]');snap('goal8')
E("startRace(0);bag.boost=7")
t.keyboard.down('Shift');hold('w',1320);t.keyboard.up('Shift')
assert E("mode==='finish'&&trialBest(0)==="+str(r['river'][0])+"&&bag.boost===7")
E("startRace(1)");tick(4)
t.keyboard.down('w');tick(70);key('Space');tick(440);t.keyboard.up('w');tick(18)
assert E("P.race?.splits.length===1&&P.surface==='Dach'"),state()
snap('tile8')
t.keyboard.down('Shift');t.keyboard.down('a');tick(53);t.keyboard.down('Space');tick(144)
for k in ['Space','Shift','a']:t.keyboard.up(k)
assert E("mode==='finish'&&trialBest(1)>0"),state()
r['roof']=E('[trialBest(1),P.x,P.surface,$("sheet").textContent]')
E('startRace(1)');hold('w',15);key('r');assert E("!P.race&&mode==='game'")
E('startRace(0);enterTown(9)');assert E("!P.race&&!hoop.visible&&!$('use').disabled")
r.update(resetAndTravel=True,boostSuppressed=True,pauseResume=True)
E('mobile=true;enterTown(7);dyn=1;slowFrames=fastFrames=0;fitBuffer();draw(0)')
a=point('stick',1);v=point('viewStick',2)
send('touchStart',a);send('touchStart',a,v)
a['y']-=44;v['x']+=25;send('touchMove',a,v)
wait9("owner!==null&&viewOwner!==null&&stick.z>.5")
r['adaptive']=E("""()=>{
 let row=()=>[owner,viewOwner,stick.z,viewStick.x,renderer.domElement.width],x=[row()];
 for(let i=0;i<18;i++)adapt(.064);x.push(row());for(let i=0;i<135;i++)adapt(.016);x.push(row());return x
}""")
send('touchCancel')
a,b1,c=r['adaptive']
assert a==c and a[:-1]==b1[:-1] and a[-1]>b1[-1],r
t.set_viewport_size(dict(width=1920,height=1080))
r['buffers']=E("""()=>{resize();pause();help(true);return ['auto','0.75','1','1.35','2'].map(v=>{let e=$('quality');e.value=v;e.dispatchEvent(new Event('change'));return [v,$('cpu').width,$('cpu').height]})}""")
assert r['buffers'][3][1:]==[1920,1080],r['buffers']
E("""()=>{let set=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('change'))};set('quality','0.75');set('camRate','0.65');$('op5').click();set('opacity','0.8');back();back();pause();help(true)}""")
assert E("!!$('quality').value&&!!$('camRate').value&&$('touch').classList.contains('mirror')")
for i in range(14):
 t.keyboard.press('Tab')
 assert E("$('sheet').contains(document.activeElement)")
t.reload();wait9("typeof world!=='undefined'&&!!world")
assert E("prefQuality==='0.75'&&lookSpeed===.65&&mirror&&padOpacity===.8")
E('enterTown(0)')
r['mirrored']=[]
for w,h in [(320,568),(568,320),(667,375),(390,844),(1366,768)]:
 t.set_viewport_size(dict(width=w,height=h))
 assert E("""()=>{let nodes=['stick','viewStick','down','leap','dash','use','pen','quiet','atlas','pause'].map($);
 return nodes[0].getBoundingClientRect().x>nodes[1].getBoundingClientRect().x&&nodes.every(e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})}"""),(w,h)
 r['mirrored'].append([w,h])
r.update(tab=True,saved=True,errors=errors,network=requests)
assert not errors and not requests
print(json.dumps(r,indent=1,ensure_ascii=False))
b.close();p.stop()
