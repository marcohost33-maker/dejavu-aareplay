import test from 'node:test';
import { rechne } from './laden.mjs';

test('Haltungen: geduckt niedrig, Sohlen am Boden', t => {
 t.diagnostic(JSON.stringify(rechne(['hero'], () => {
  const a=writer(),q=new T.Box3(),res={};
  for(let k of ['idle','hide','sneak','tag','wink']){
   let hoch=-1,sohle=0;
   for(let i=0;i<72;i++){a.pose(k,i/72,i/72);a.root.updateMatrixWorld(true);q.setFromObject(a.root,true);hoch=max(hoch,q.max.y);sohle=max(sohle,abs(q.min.y))}
   assert(sohle<.001,k+' steht nicht am Boden');res[k]=hoch
  }
  assert(res.hide<1.44&&res.sneak<1.48);
  return res
 })));
});
