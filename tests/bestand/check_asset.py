from pathlib import Path
import hashlib,base64,re,struct,math,json
raw=Path('out/DEJA_VU_Writer_R6.glb').read_bytes()
magic,v,L,n,s=struct.unpack('<4s4I',raw[:20])
assert magic==b'glTF' and v==2 and L==len(raw)
obj=json.loads(raw[20:20+n]);bin=raw[28+n:]
def read(i):
 a=obj['accessors'][i];b=obj['bufferViews'][a['bufferView']]
 c={'VEC3':3,'SCALAR':1,'VEC4':4}[a['type']]
 start=b.get('byteOffset',0)+a.get('byteOffset',0)
 return list(struct.iter_unpack('<'+str(c)+'f',bin[start:start+a['count']*4*c]))
counts={};names=set()
for anim in obj['animations']:
 assert anim['name'] not in names
 names.add(anim['name'])
 maxT=0
 for channel in anim['channels']:
  k=anim['samplers'][channel['sampler']]
  times=[x[0] for x in read(k['input'])];arr=read(k['output'])
  assert len(times)==len(arr) and all(b>a for a,b in zip(times,times[1:])) and all(math.isfinite(x) for q in arr for x in q)
  if channel['target']['path']=='rotation':assert max(abs(math.hypot(*q)-1) for q in arr)<1e-5
  maxT=max(maxT,times[-1])
 counts[anim['name']]=round(maxT,4)
assert len(counts)==25
html=Path('out/DEJA_VU_Aareplay_R10.html').read_bytes()
js=re.search(b'<script>(.*?)</script>',html,re.S)[1]
assert b'sha256-'+base64.b64encode(hashlib.sha256(js).digest()) in html
print(json.dumps({'clips':counts,'nodes':len(obj['nodes']),'meshes':len(obj['meshes']),'triangles':sum(obj['accessors'][p['indices']]['count']//3 for m in obj['meshes'] for p in m['primitives']),'sockets':[n['name'] for n in obj['nodes'] if n.get('name','').startswith('S_') and 'mesh' not in n],'CSP':'ok'},indent=2))
