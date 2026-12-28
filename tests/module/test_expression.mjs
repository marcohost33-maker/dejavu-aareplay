import test from 'node:test';
import { rechne } from './laden.mjs';

test('Gesicht: Augengroesse, Blinzeln, Zwinkern und gemeinsamer Blick', t => {
 t.diagnostic(JSON.stringify(rechne(['hero'], () => {
  let h=writer(),get=n=>h.root.getObjectByName(n);
  h.pose('idle',0);let eye=get('Eye_L');
  eye.children[0].geometry.computeBoundingBox();
  const b=eye.children[0].geometry.boundingBox.getSize(V());
  let close=k=>{
   let l=0,r=0;
   for(let j=0;j<240;j++){h.pose(k,j/240,j/240);if(eye.scale.y<.25)l++;if(get('Eye_R').scale.y<.25)r++}
   return l&&r?'beide':l?'links':r?'rechts':'keins'
  };
  let a=[],d=[];
  for(let i=0;i<241;i++){h.pose('idle',i/240,i/240);let x=get('Iris_L').position.x;a.push(x);d.push(x-get('Iris_R').position.x)}
  let res={breite:b.x,hoehe:b.y,pose:close('pose'),zwinkern:close('wink'),weg:max(...a)-min(...a),schielen:max(...d)-min(...d)};
  assert(res.breite<.16&&res.hoehe<.12);assert.equal(res.pose,'beide');assert.equal(res.zwinkern,'links');
  assert(res.schielen<.0001&&res.weg>.005);
  return res
 })));
});
