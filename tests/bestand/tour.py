exec(open('test/browser.py').read().split('results=')[0])
E("sound=false;mobile=true;prefQuality='1';$('badge').click()")
t.locator("#walls9").wait_for(state="attached",timeout=30000)
def shot(name):
 if os.getenv('CAPTURE'):t.screenshot(path='test9_'+name+'.jpg',quality=93)
def click(sel):E("s=>document.querySelector(s).click()",sel)
report={}
shot('tour')
for w,h in [(320,568),(568,320),(390,844),(667,375),(800,456),(1366,768),(844,390)]:
 t.set_viewport_size(dict(width=w,height=h))
 report[str((w,h))]=E("""()=>{let x=$('sheet');return [x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight]}""")
 if w in [320,568]:shot('tour'+str(w))
t.set_viewport_size(dict(width=960,height=540));click('#sheet .major')
E("draw(.05)");shot('way')
assert E("tour.active&&nav9.here&&!done9(0)")
for w,h in [(320,568),(568,320),(390,844),(667,375),(800,456),(1366,768),(844,390)]:
 t.set_viewport_size(dict(width=w,height=h))
 assert E("""()=>{let a=$('way9').getBoundingClientRect(),b=$('stats').getBoundingClientRect();return a.right<=b.left&&a.left>=0&&$('way9').contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))}"""),(w,h)
t.set_viewport_size(dict(width=960,height=540))
t.locator('#way9').tap(timeout=5000)
E("$('sheet').querySelector('.major').click();for(let j=0;j<170;j++)exploreStep();exploreStep({low:true})")
assert E("tour.mask===0&&drafts[0].progress>0&&bag.paint===12")
E("openPaint();$('sheet').querySelector('.major').click();for(let j=0;j<440;j++)exploreStep();draw(.08)")
assert E("tour.mask===1&&tour.target===1")
E("for(let j=0;j<400;j++)exploreStep();draw(.1);align9();for(let j=0;j<500&&nav9.search;j++)noteRoute9({x:P.x,z:-P.s});draw(.1)")
shot('route')
assert E('nav9.path.length&&decals9.visible&&Math.abs(Math.atan2(nav9.path[0].x-P.x,-P.s-nav9.path[0].z)-yaw)<.001')
report['routes']=E("""()=>{
 let runs=[];
 function follow(to){
  let pos={x:P.x,z:-P.s},route=solve9(pos,to);
  if(!route)throw Error('No path '+JSON.stringify([pos,to]));
  let ticks=0;
  for(let p of route.slice(1)){
   let n=0;while(hypot(p.x-P.x,p.z+P.s)>.21&&++n<9000){
    let dx=p.x-P.x,dz=p.z+P.s,d=hypot(dx,dz),speed=min(1,d/1.8);
    exploreStep({x:dx/d*speed,z:-dz/d*speed,sprint:true});ticks++
    if(n===8999)throw Error('Blocked '+JSON.stringify([route,p,P.x,-P.s,P.k]))
   }
  }
  for(let t=0;t<18;t++)exploreStep({});
  return {n:route.length,ticks}
 }
 for(let i=1;i<4;i++){
  let paint=supply[3*i];
  if(bag.paint<pieces[i%2].cost){paint.cool=0;noteRoute9({x:P.x,z:-P.s});if(!nav9.refill)throw Error('missing refill');follow(paint);if(bag.paint!==12)throw Error('pickup')}
  follow(stop9(i));
  openPaint();$('sheet').querySelector('.major').click();
  for(let j=0;j<580;j++)exploreStep();
  if(!done9(i))throw Error('missing stamp '+i)
 }
 if(tour.mask!==15)throw Error('chain');
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
  enterTown(10+i);let q=follow(stop9(j));
  if(nearSite(P.x,-P.s,P.y)?.site!==j)throw Error('Wrong gate');runs.push({i,j,...q})
 }
 draw(.08);return runs
}""")
assert E('scoreWalls()===4&&tour.mask===15')
E("openTour()");shot('finished')
with t.expect_download() as d:click('#sheet .major')
raw=d.value.path().read_bytes()
assert int.from_bytes(raw[16:20],'big')==1400 and int.from_bytes(raw[20:24],'big')==1760
report.update(poster=len(raw),stamp=True,aborted=True)
t.reload();wait9("!!world");E('enterTown(10);draw(.04)')
assert E("tour.mask===15&&tour.active&&scoreWalls()===4")
report['restored']=True
E("let bad=JSON.parse(localStorage.getItem(book));bad.marks=bad.marks.filter(k=>k.site!==1);localStorage.setItem(book,JSON.stringify(bad));free=false")
t.reload();wait9("!!world");E('enterTown(10);draw(.04)')
assert E("tour.mask===13&&tour.target===1")
report.update(reconciled=True,chain=True)
print(json.dumps(report,indent=1));assert not errors and not requests,(errors,requests)
b.close();p.stop()
