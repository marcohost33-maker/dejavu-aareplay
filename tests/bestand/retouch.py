exec(open('test/roam.py').read().split("r={'map'")[0])
def click(q):E("q=>document.querySelector(q).click()",q)
E("mobile=true;enterTown(10);draw(0);openSketch()")
click('#projects');click('#example7');click('#sheet .major')
assert E("mode==='place'&&!!ghost")
click('#signNow');tick(320)
assert E("!writing&&tattoos.length===1&&!!nearDrawing()"),state()
base=E("JSON.stringify(tattoos[0].a)")
def edit():
 key('t');click('#projects')
 assert E("!!$('retouch8')")
 click('#retouch8');click('#sel7');click('#all8');click('#shrink7')
 click('#sheet .major')
 assert E("!tattoos[0].o.visible&&$('signNow').textContent==='Ersetzen'")
edit();key('Escape');assert E('tattoos[0].o.visible');key('Escape')
assert E("JSON.stringify(tattoos[0].a)")==base
edit();click('#signNow');tick(20);key('c');tick(8)
assert E("tattoos[0].o.visible&&!writing") and E("JSON.stringify(tattoos[0].a)")==base
edit();click('#signNow');tick(260)
assert E('tattoos.length===1&&tattoos[0].o.visible')
new=E("JSON.stringify(tattoos[0].a)")
assert json.loads(base)['p']==json.loads(new)['p'] and json.loads(base)['lines']!=json.loads(new)['lines']
t.reload();wait9("typeof world!=='undefined'&&!!world");E("enterTown(10);draw(.05)")
assert E("JSON.stringify(tattoos[0].a)")==new
E("enterTown(7);openSketch();projectShelf()");assert E("!$('retouch8')")
assert not errors and not requests
print(json.dumps(dict(back=True,interrupted=True,replaced=True,keptPosition=True,originalLines=len(json.loads(base)['lines']),loadedAgain=True,distantExcluded=True,network=requests,errors=errors)))
b.close();p.stop()
