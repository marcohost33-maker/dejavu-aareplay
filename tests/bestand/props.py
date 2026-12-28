# Examine real values in the exported binary channels.
from pathlib import Path
import contextlib,io,sys
src=Path("test/check_asset.py").read_text().split('html=Path')[0]
if len(sys.argv)>1:src=src.replace('out/DEJA_VU_Writer_R6.glb',sys.argv[1])
exec(src)
report={}
for anim in obj['animations']:
 name=anim['name'];tracks={}
 for ch in anim['channels']:
  t=ch['target']
  tracks[(obj['nodes'][t['node']]['name'],t['path'])]=read(anim['samplers'][ch['sampler']]['output'])
 row={}
 for n in ('Spray','Marker','Eye_R','Eye_L','Iris_R','Iris_L'):
  a=tracks.get((n,'scale'))
  if a is None:
   a=[next(v.get('scale',[1,1,1]) for v in obj['nodes'] if v.get('name')==n)] if n in ['Spray','Marker'] else [[1,1,1]]
  row[n]=[round(f(v[1] for v in a),5) for f in [min,max]]
 report[name]=row
 if len(sys.argv)==1:
  for n,shown in [('Marker',name in ('pen','penLow')),('Spray',name in ('spray','tag','wink','pose'))]:
   assert row[n]==([1,1] if shown else [.0001,.0001]),(name,n,row)
  if name in ('pose','idle','wink'):
   assert row['Eye_L'][0]<.19 and row['Iris_L'][0]<.02
   assert (row['Eye_R'][0]>.95)==(name=='wink')
   if name!='wink':
    a=tracks[('Iris_R','translation')];assert max(v[0] for v in a)-min(v[0] for v in a)>.005
print(json.dumps(report,indent=1))
