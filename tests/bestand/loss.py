exec(open('test/browser.py').read().split('results=')[0])
E("sound=false;graphics='gpu';chooseRenderer();begin();step({z:1});draw(.016)")
assert E("!renderer.isCPU&&!lost&&renderer.info.render.calls>5")
before=E("JSON.stringify({...P,notice:null,show:null})")
E("window.ext=renderer.getContext().getExtension('WEBGL_lose_context');ext.loseContext()")
wait9("lost&&renderer.isCPU&&mode==='pause'")
assert E("JSON.stringify({...P,notice:null,show:null})")==before
E("back();draw(.016);pause()")
assert E("renderer.isCPU&&renderer.info.render.calls>5")
E("ext.restoreContext()")
wait9("!lost&&!renderer.isCPU")
E("back();draw(.016)")
assert E("JSON.stringify({...P,notice:null,show:null})")==before
assert E("mode==='game'&&!renderer.isCPU&&renderer.info.render.calls>5")
print(json.dumps(dict(restored=True,simulationPreservedExceptNotice=True,browser=b.version,errors=errors,network=requests)));assert not errors and not requests
b.close();p.stop()
