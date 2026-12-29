import test from 'node:test';
import { rechne, STADT } from './laden.mjs';

test('Wegsuche: alle Torpaare, Dach und Rueckkehr, Nachschub', () => {
 rechne([...STADT, 'trail'], () => {
  // Standorte der Strassenlampen wie in banks.js, ohne zu zeichnen.
  const map=aareSource(()=>{}),lampPosts=[];
  for(let side of [-1,1])for(let z=-319;z<354;z+=23){
   let x=map.flow(z)+side*(map.half(z)+(side<0?39:40));
   if(map.homes.some(h=>abs(h.x-x)<h.w/2+2&&abs(h.z-z)<h.d/2+3)||map.spanAt13(x,z,2)||abs(z-32)<13||abs(z-95)<4)continue;
   lampPosts.push([x,z])
  }
  town={map,lampPosts};townIndex(map);
  let paare=0;
  function suche(a,b){let it=street9(a,b),r;do{r=it.next()}while(!r.done);return r.value}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
   let a=stop9(i),b=stop9(j),path=suche(a,b),total=0;
   assert(path,'kein Weg '+i+' nach '+j);
   for(let k=1;k<path.length;k++){total+=dist9(path[k-1],path[k]);assert(segment9(path[k-1],path[k],.28),'Weg schneidet ein Hindernis')}
   assert(total+.001>=dist9(a,b));paare++
  }
  assert.equal(paare,12);
  let h=map.homes[35],x=h.x,z=157,y=townSurface(x,z,100).y;
  P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z]};goal9(1);
  function go(n,i={}){while(n-->0)exploreStep(i)}
  function refresh(){let p={x:P.x,z:-P.s};for(let i=0;i<400;i++)if(!noteRoute9(p).search)return;throw Error('Wegsuche endet nicht')}
  go(70,{z:1});exploreStep({jump:true,z:1});go(440,{z:1});go(18);refresh();
  assert(tour.roof&&nav9.roof&&!nav9.path.length);
  go(221,{z:1,sprint:true});go(260);refresh();
  assert(P.ground&&!nav9.roof&&nav9.path.length);
  assert.equal(suche({x:256,z:-262},stop9(0)),null);
  supply=[{site9:1,x:stop9(1).x,z:stop9(1).z,type:'paint',cool:6}];
  bag.paint=3;refresh();assert(nav9.refill&&nav9.cool===6);
  bag.paint=4;refresh();assert(!nav9.refill)
 }, { vorspann: 'let yaw=0;' });
});
