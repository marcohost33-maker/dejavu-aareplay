// Independent walking check. Find walkable cells by breadth-first search, drive the unmodified game via its per-tick input.
export function routeTest(){
 const grid=new Map(),key=(x,z)=>x*1000+z,ground=(x,z)=>{
  const g=townSurface(x,z,town.map.ground(x,z)+.22)
  return g&&!g.house&&!blockTown(x,z,g.y,1.91,.48)?g.y:null
 }
 function cell(x,z){
  if(x< -205||x> -48||z< -110||z>184)return null
  const k=key(x,z);if(!grid.has(k))grid.set(k,ground(x,z));return grid.get(k)
 }
 function path(q){
  const open=[{x:P.x,z:-P.s,y:P.y}],seen=new Set()
  for(let j=0;j<open.length;j++){
   const a=open[j]
   if(hypot(a.x-q.x,a.z-q.z)<1.62&&abs(q.y-a.y)<.9){
    let r=[];for(let t=a;t.p;t=t.p)r.push(t);return r.reverse()
   }
   const X=Math.round(a.x),Z=Math.round(a.z)
   for(let x=X-1;x<=X+1;x++)for(let z=Z-1;z<=Z+1;z++){
    const k=key(x,z);if(seen.has(k))continue
    const y=cell(x,z);if(y===null||abs(y-a.y)>.23)continue
    const mid=ground((x+a.x)/2,(z+a.z)/2)
    if(mid===null||abs(mid-y)>.2)continue
    open.push({x,y,z,p:a});seen.add(k)
   }
  }
  throw Error('Kein Weg zu '+q.name+' von '+[P.x,-P.s]+' Zellen '+open.length)
 }
 const out=[],p=P;let meters=0
 function step(i){
  const x=P.x,s=P.s;exploreStep(i);const d=hypot(P.x-x,P.s-s)
  if(P!==p||d>.12||P.mode)throw Error('Unterbruch '+[P.mode,d,P.x,-P.s])
  meters+=d
 }
 for(let i=0;i<12;i++)step({})
 for(let n=0;n<6;n++){
  const q=target19(),start=meters,pts=path(q)
  for(const a of pts){
   for(let k=0;k<100;k++){
    const x=a.x-P.x,z=a.z+P.s,d=hypot(x,z);if(d<.16)break
    if(k===99)throw Error('Blockiert '+[q.name,P.x,-P.s,a.x,a.z])
    const ratio=Math.min(1/d,1.6);step({x:x*ratio,z:-z*ratio})
   }
  }
  for(let k=0;k<22;k++)step({})
  if(choose18(P)!==q)throw Error('Falsche Auswahl '+[q.name,choose18(P)?.kind,P.x,-P.s])
  step({do:true});if(print19.n!==n+1)throw Error('Fehlende Farbe')
  out.push([q.id,+(meters-start).toFixed(2),P.ticks])
 }
 return {out,meters:+meters.toFixed(2),time:P.time,stock:stock18,done:print19.n}
}
