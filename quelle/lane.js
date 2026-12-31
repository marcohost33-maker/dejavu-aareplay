// On foot to the golden cans and to the people of Sechs Farben. The city is three pieces of land in a row, joined by two footbridges:
// west bank, bridge, island, bridge, east bank. The search goes from one end of a bridge to the next, so a place across the river never floods a whole bank with cells.
// Heights follow the feet: every cell keeps the floor it was reached on. So a way leads over a bridge, never through it.
/** Which piece a place lies on: 0 west bank, 1 first bridge, 2 island, 3 second bridge, 4 east bank. Below a bridge counts as land. */
function part23(x,z,y=town.map.ground(x,z)){
 const m=town.map,b=m.spanAt13(x,z);
 if(b&&y>m.deck13(b,x,z)-.9)return m.spans13.indexOf(b)*2+1;
 return m.inIsland(x,z)?2:x<m.flow(z)?0:4
}
/** Places between two pieces: both ends of every bridge on the way, a step before and behind the deck. */
function gates23(a,b){
 const out=[],dir=Math.sign(b-a);
 for(let k=a;dir&&k!==b+dir;k+=dir){
  if(k%2===0)continue;
  const s=town.map.spans13[(k-1)/2],end=e=>{const x=e<0?s.a-1.5:s.b+1.5;return {x,z:s.z,y:townSurface(x,s.z,town.map.ground(x,s.z)+.3).y,near:.8,high:.6}};
  if(k!==a)out.push(end(-dir));if(k!==b)out.push(end(dir))
 }
 return out
}
/** One stride at a time along a line, on the floor the feet stand on. Leaves the height at b. */
function segment23(a,b,r=.42){
 let y=a.y;const n=Math.ceil(dist9(a,b)/.26);
 for(let j=1;j<=n;j++){
  const x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n),g=townSurface(x,z,y+.3);
  if(!g||g.house||abs(g.y-y)>.22||blockTown(x,z,g.y,1.91,r))return false;
  y=g.y
 }
 b.y=y;return true
}
/** Where the feet have to be to get at a can. near: how close is close enough. tip: what comes next there. */
const by23={
 3:{near:2.6,tip:'rauf'},4:{near:1.7,tip:'rauf'},7:{x:69,z:174.9,near:.8,tip:'rand'},8:{x:-52,z:52.4,near:.8,tip:'satz'},10:{near:1.7,tip:'rauf'}
};
function goal23(c,pos){
 // A person is a solid cylinder. The way ends beside it, close enough to talk.
 if(people18.includes(c))return {x:c.x,z:c.z,y:c.y,near:1.66,high:.85,tip:''};
 const q=by23[c.i],roof=!q&&c.y-town.map.ground(c.x,c.z)>3?townSurface(c.x,c.z,60)?.house:null;
 if(roof?.pipes17?.length){
  // The downpipe of the house, on the side the figure comes from.
  const feet=roof.pipes17.map(p=>{const [x,z]=placeWall(p.w,p.w.u,1.0);return {x,z,y:p.low,near:.9,high:.6,tip:'rohr',exact:true}});
  return feet.reduce((a,b)=>dist9(b,pos)<dist9(a,pos)?b:a)
 }
 const x=q?.x??c.x,z=q?.z??c.z,deck=town.map.spanAt13(x,z);
 return {x,z,y:deck?town.map.deck13(deck,x,z):q?town.map.ground(x,z):c.y,near:q?.near??.9,high:1.2,tip:q?.tip||'',exact:!q||q.x!=null}
}
/** The whole way, piece by piece. Stops as soon as one piece has none. */
function* foot23(from,to){
 const line=[from],stops=[...gates23(part23(from.x,from.z,from.y),part23(to.x,to.z,to.y)),to];
 for(const stop of stops){
  const part=yield* street9(line.at(-1),stop,rule23);if(!part)return null;
  line.push(...part.slice(1))
 }
 to.close=dist9(line.at(-1),to)<.1?.6:to.near+.25;return line
}
/**
 * The last whole way to a can. Hardly anybody runs along a line, and a whole search takes long on a slow phone. So whoever leaves it
 * is led back onto it by a short search, further on rather than back to the same place. best: the least that was left of it so far.
 */
const trace24={p:null,c:null,goal:null,path:[],best:1/0};
const length24=(pos,path)=>path.reduce((sum,p,i)=>sum+dist9(i?path[i-1]:pos,p),0);
/** Where to meet a way again, not further than 45 m from here: [index or -1, metres to go, roughly]. */
function join24(pos,path){
 let rest=0,k=-1,most=1/0;
 for(let i=path.length-1;i>=0;i--){if(path[i+1])rest+=dist9(path[i],path[i+1]);const d=dist9(pos,path[i]),v=1.4*d+rest;if(d<45&&v<most){most=v;k=i}}
 return [k,most]
}
function meet24(pos,c,n){
 const t=trace24;if(t.p!==P||t.c!==c||!t.path.length)return false;
 const [k]=join24(pos,t.path);if(k<0)return false;const q=t.path[k],on=t.path.slice(k+1);
 n.goal=t.goal;n.back=true;n.failed=false;n.path=[q,...on];
 n.search=(function*(){const part=yield* street9(pos,{x:q.x,z:q.z,y:q.y,near:.8,high:.6,exact:true,most:900},rule23);return part&&dist9(part.at(-1),q)<.1?[...part,...on]:null})();
 return true
}
/** The way grows by more than eight metres: somebody goes another way. Then a whole search runs beside it, and the better way wins. */
function watch24(pos,c,n){
 const t=trace24,left=length24(pos,n.path);if(t.p!==P||t.c!==c)return;
 t.best=min(t.best,left);
 if(!n.fresh){if(left<=t.best+8)return;n.next=goal23(c,pos);n.fresh=foot23(pos,n.next)}
 const end=performance.now()+1.65;
 for(let k=0;k<10;k++){
  const step=n.fresh.next();if(!step.done){if(performance.now()>=end)return;continue}
  n.fresh=null;t.best=left;
  if(step.value&&join24(pos,step.value)[1]<left+1){t.path=step.value;t.goal=n.next;t.best=1/0;meet24(pos,c,n)}
  return
 }
}
function keep24(c,n,line){Object.assign(trace24,{p:P,c,goal:n.goal,path:line,best:n.back?trace24.best:1/0})}
/** Rules of this search for street9() and route20(). A search that took long and found nothing is not repeated at every step. */
const rule23={
 segment:segment23,
 floor(pos){const g=townSurface(pos.x,pos.z,P.y+.3);return g&&!g.house&&!blockTown(pos.x,pos.z,g.y,1.91,.24)?g.y:null},
 search(pos,c,n){n.goal=goal23(c,pos);return foot23(pos,n.goal)},
 again:n=>n.work>30?12:.85
};
/** From a roof to a can: 'hier' on the same roof, 'satz' one jump away on the next one, 'rohr' down the pipe first. */
function roof23(pos,c){
 const a=townSurface(pos.x,pos.z,pos.y+.3)?.house,b=c.y-town.map.ground(c.x,c.z)>3?townSurface(c.x,c.z,60)?.house:null;
 if(!a||a===b)return 'hier';
 return b&&max(abs(a.x-b.x)-(a.w+b.w)/2,abs(a.z-b.z)-(a.d+b.d)/2)<4.5&&c.y>pos.y-5?'satz':'rohr'
}
/**
 * From a roof, a crate, a railing or a wall no way starts, they are higher than a stride. Then the compass first shows where to get
 * down: the head of the downpipe on a roof, otherwise a floor close by, better on the side of the goal and not so deep that it hurts.
 * From way27(P).drop on a landing hurts, there it names the key for a soft one. Looked for again after every half metre. What lies as high as the figure and near is a jump away and needs no way down.
 * The same for a gap between crates or bales, where no way starts either: n has failed at once, or there was no room to begin.
 */
const off23={p:null,c:null,x:0,z:0,to:null},high23=['Absatz','Mauer','Geländer','Bank','Markise','Balkon'];
function down23(pos,c,n){
 const o=off23,roof=P.surface==='Dach',high=high23.includes(P.surface);
 // In the air the place stays, or the arrow would turn away in the middle of the jump.
 if(!P.ground&&!P.mode)return o.p===P&&o.c===c&&hypot(o.x-pos.x,o.z-pos.z)<6?o.to:null;
 if(P.mode||!roof&&dist9(c,pos)<(high?9:3)&&c.y>pos.y-.6&&c.y<pos.y+2.6)return null;
 if(!roof&&!high){const y=n?0:rule23.floor(pos);if(n?n.work>3:y!==null&&abs(y-pos.y)<=.36)return null}
 if(o.p===P&&o.c===c&&hypot(o.x-pos.x,o.z-pos.z)<.5)return o.to;
 Object.assign(o,{p:P,c,x:pos.x,z:pos.z,to:null});let most=1/0;
 if(roof){
  const how=roof23(pos,c);if(how==='hier')return null;
  if(how==='satz')return o.to={x:c.x,z:c.z,y:c.y,tip:'satz'};
  for(const q of townSurface(pos.x,pos.z,pos.y+.3)?.house?.pipes17||[]){
   const [x,z]=placeWall(q.w,q.w.u,-.35),v=dist9({x,z},pos)+.4*reckon23({x,z,y:q.low},c);if(v<most){most=v;o.to={x,z,y:q.eave,pipe:true}}
  }
  return o.to
 }
 for(let k=0;k<16;k++){
  // Straight ahead at the height of the feet. What stands in between, a railing or the next bale, has to be jumped over.
  let over=0;
  for(let r=.5;r<=8;r+=.5){
   const x=pos.x+r*sin(k*PI/8),z=pos.z+r*cos(k*PI/8),g=townSurface(x,z,pos.y+.3),drop=g&&pos.y-g.y;if(blockTown(x,z,pos.y,1.8)){if(blockTown(x,z,pos.y+1.5,.4))break;over=6}
   if(!g||g.house||high23.includes(g.type)||drop>5)continue;
   const v=r+over+.2*reckon23({x,z,y:g.y},c)+(drop>way27(P).drop+.1?9:0);if(v<most&&!blockTown(x,z,g.y,1.91,.9)){most=v;o.to={x,z,y:g.y,tip:!high?'raus':over||drop<.25?'satz':drop>way27(P).drop?'weich':''}}
  }
 }
 return o.to
}
/** Seconds of calm strokes from a to b in the current. In the middle the river is faster than a swimmer: upstream takes for ever there. */
function swim23(a,b){
 const d=dist9(a,b)||.01;let sum=0;
 for(const u of [.08,.4,.75]){
  const w=drift16(mix(a.x,b.x,u),mix(a.z,b.z,u)),along=((b.x-a.x)*w.x+(b.z-a.z)*w.z)/d,rest=along*along-w.x*w.x-w.z*w.z+river16.calm**2;
  sum+=d/3/max(.04,rest>0?along+Math.sqrt(rest):0)
 }
 return sum
}
/**
 * In the river the way starts at the bank: a place where one can climb out, in a straight line through the water, better on the side of
 * the goal. Banks are looked at up to 60 m up and down the river, the best first.
 */
const shore23={p:null,c:null,x:0,z:0,to:null};
function bank23(pos,c){
 const o=shore23,m=town.map,r=river16;if(P.mode!=='swim')return null;
 if(o.p===P&&o.c===c&&(o.to?.way?dist9(o.to,pos)>1.2&&hypot(o.x-pos.x,o.z-pos.z)<14:hypot(o.x-pos.x,o.z-pos.z)<2))return o.to;
 Object.assign(o,{p:P,c,x:pos.x,z:pos.z,to:null});const list=[];
 for(let k=-22;k<=22;k++){
  const z=pos.z+(abs(k)<3?k:k*3-6*Math.sign(k)),f=m.flow(z),h=m.half(z),i=m.islandCenter(z),w=m.islandWidth(z);
  for(const [edge,dir] of [[f-h,-1],[f+h,1],...(w>1?[[i-w,1],[i+w,-1]]:[])])for(const far of [.6,1,1.4]){
   const x=edge+dir*far,g=wet16(x,z)?null:townSurface(x,z,r.top+r.high);if(!g||g.y>r.top+r.high)continue;
   const q={x,z,y:g.y,from:{x:edge-dir*.5,z}};q.v=5*swim23(pos,q.from)+reckon23(q,c);list.push(q);break
  }
 }
 list.sort((a,b)=>a.v-b.v);
 const free=(a,b)=>{
  const n=Math.ceil(dist9(a,b)/1.2);
  for(let j=1;j<=n;j++){const x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n);if(!wet16(x,z)||blockTown(x,z,P.y,1.35,j>1?.32:.25))return false}
  return true
 },dry=list.filter(q=>!blockTown(q.x,q.z,q.y,1.9,.42)),first=dry.find(q=>free(pos,q.from));
 if(!first||first.z<pos.z-3){
  // Behind a pier: first out of its shadow, to the side or with the river, and from there to the bank. That place stays until it is reached.
  let most=first?first.v:1/0;
  for(const r of [3,6,10])for(let k=-4;k<=4;k++){
   const w={x:pos.x+r*cos(k*PI/8),z:pos.z+r*abs(sin(k*PI/8))};if(k<0)w.x=2*pos.x-w.x;if(!free(pos,w))continue;
   const q=dry.find(q=>q.z>w.z-3&&free(w,q.from));if(q&&r+q.v<most){most=r+q.v;o.to={...w,y:0,way:true}}
  }
  if(o.to)return o.to
 }
 return o.to=first||null
}
/** Metres on foot, roughly: straight lines from bridge to bridge. */
function reckon23(pos,c){
 let d=0,at=pos;for(const g of [...gates23(part23(pos.x,pos.z,pos.y),part23(c.x,c.z,c.y)),c]){d+=dist9(at,g);at=g}
 return d
}
/**
 * The can the compass leads to. Nearest on foot, not through the river. It stays the goal until it is taken, the figure is put
 * somewhere else, or somebody walks clearly away from it. Otherwise a detour to a bridge would change the goal halfway, and back again.
 */
const pick23={c:null,p:null,best:1/0};
const away23=25;
function gold23(pos){
 const o=pick23,open=c=>!(deeds.cans&1<<c.i);
 if(o.c&&o.p===P&&open(o.c)&&cans13?.includes(o.c))return o.c;
 o.p=P;o.best=1/0;o.c=null;let d=1/0;
 for(const c of cans13||[]){if(!open(c))continue;const e=reckon23(pos,c);if(e<d){d=e;o.c=c}}
 return o.c
}
/** Tells how far it still is. left: metres of the way, or 0 while there is none. */
function keep23(pos,left){
 const o=pick23;if(!o.c)return;
 if(left){o.best=min(o.best,left);if(left>o.best+away23)o.c=null;return}
 // On a roof or in the water there is no way to measure. A can that is far nearer takes over there.
 const n=nextGold13(pos.x,pos.z);if(n&&n.i!==o.c.i&&n.d<dist9(pos,o.c)*.5){o.c=cans13[n.i];o.best=1/0}
}
/** What to do at the end of the way. */
const tips23={rohr:()=>key13('Klettern','V','LT')+' · Regenrohr',rauf:()=>key13('Sprung','Leertaste','A')+' · hinauf',rand:()=>key13('Sprung','Leertaste','A')+' · Geländer',satz:()=>key13('Sprung','Leertaste','A')+' · hinüber',raus:()=>key13('Sprung','Leertaste','A')+' · heraus',kopf:()=>key13('Bücken','C','B')+' · Rohr hinunter',weich:()=>key13('Tief','C','B')+' · weich landen'};
/** At the end of the way, until somebody walks off again: the step towards the wall or the crate belongs to it. */
function there23(pos,n){
 const g=n?.goal;if(!g||n.failed||n.search&&!n.back)return false;
 return n.there=dist9(pos,g)<(n.there?3:g.close)&&abs(pos.y-g.y)<(n.there?3:g.high)
}
