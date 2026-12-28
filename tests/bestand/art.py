from pathlib import Path as P
import re,sys,hashlib,json,base64
sha=lambda b:hashlib.sha256(b).hexdigest()
html=P('out/DEJA_VU_Aareplay_R10.html').read_text()
imgs=[P('src/mural%d.webp'%i).read_bytes() for i in (1,2,3)]
assert all(('data:image/webp;base64,'+base64.b64encode(b).decode()) in html for b in imgs)
assert sha(imgs[2])=='4be77ab3ae95c9f38c20df222d4be7f5ce625e1e6ac57b6930e3acf200560d9a'
for k in ['Krone','♛','♕','👑','M103 71L88','[-.102,.31,-.134]','[-.048,.062,.061]','[114,233,60,65','function crown(g']:
 assert k not in html,k
report={'art':[sha(b) for b in imgs],'embedded':True,'removedGraphics':True}
if len(sys.argv)>1:
 data=P(sys.argv[1]).read_bytes()
 assert sha(data)=='ff2760df9b263f46c742dcaf1a557e89da353afe1b1e0702fdb3e6616c33cd02'
 book=[base64.b64decode(q) for q in re.findall(rb'data:image/webp;base64,([a-zA-Z0-9+/=]+)',data)]
 assert all(b in book for b in imgs[:2])
 report.update(reference=sha(data),matches=2)
print(json.dumps(report,indent=2))
