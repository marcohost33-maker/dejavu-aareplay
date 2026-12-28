import hashlib,base64,pathlib
P=pathlib.Path
b64=lambda b:base64.b64encode(b).decode()
def data(f):return b64(P("src/"+f).read_bytes())
js='/*\n'+P('src/Three-LICENSE.txt').read_text()+P('src/OFL.txt').read_text()+'\n*/\n'+';\n'.join(P('src/'+f+'.js').read_text() for f in ['three.min','hero','course','pieces','city','raster','aare','banks','roam','ink','pads','atelier','sketch','river','trail','save','watch','play'])
for j in ['1','2','3']:js=js.replace('#IMG'+j+'#','data:image/webp;base64,'+data('mural'+j+'.webp'))
import json,itertools
demo=[[len(list(g)),k] for k,g in itertools.groupby(json.loads(P('test/route.json').read_text()))]
alt=[[len(list(g)),k] for k,g in itertools.groupby(json.loads(P('test/alt.json').read_text()))]
js=js.replace('#DEMO#',json.dumps(demo,separators=(',',':'))).replace('#ALTPATH#',json.dumps(alt,separators=(',',':')))
assert '</script' not in js
page=P('src/index.html').read_text().replace('#STYLE#',P('src/river.css').read_text()+P('src/trail.css').read_text()+P('src/watch.css').read_text()).replace('#FONT#',data('BarlowCondensed_700Bold.ttf')).replace('#JS#',js).replace('#HASH#',"'sha256-"+b64(hashlib.sha256(js.encode()).digest())+"'")
P('out').mkdir(exist_ok=True)
P('out/DEJA_VU_Aareplay_R10.html').write_text(page)

