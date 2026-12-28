// Reproduce the static street-lamp locations from banks.js without rendering.
const fs=require('fs'),THREE=require('../src/three.min.js'),assert=require('node:assert/strict');
let yaw=0;
eval(['hero','course','pieces','aare','banks','roam','ink','trail'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n')+'\n('+test.toString()+')()')
function test(){
 const map=aareSource(()=>{}),lampPosts=[],pairs=[];
 for(let side of [-1,1])for(let z=-319;z<354;z+=23){
  let x=map.flow(z)+side*(map.half(z)+(side<0?39:40));
  if(map.homes.some(h=>abs(h.x-x)<h.w/2+2&&abs(h.z-z)<h.d/2+3)||map.spanAt13(x,z,2)||abs(z-32)<13||abs(z-95)<4)continue;
  lampPosts.push([x,z])
 }
 town={map,lampPosts};townIndex(map);
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
  let a=stop9(i),b=stop9(j),it=street9(a,b),p,yields=0;
  do{p=it.next();yields++}while(!p.done);
  assert(p.value);let total=0;
  for(let [k,q] of p.value.entries())if(k){
   let prev=p.value[k-1];total+=dist9(prev,q);assert(segment9(prev,q,.28))
  }
  assert(total+.001>=dist9(a,b));
  pairs.push({i,j,yields:yields-1,metres:+total.toFixed(2),direct:+dist9(a,b).toFixed(2)})
 }
 let h=map.homes[35],x=h.x,z=157,y=townSurface(x,z,100).y;
 P={...blank(),x,s:-z,y,wallT:0,safe:[x,y,-z]};goal9(1);
 function go(n,i={}){while(n-->0)exploreStep(i)}
 function refresh(){let p={x:P.x,z:-P.s};for(let i=0;i<400;i++)if(!noteRoute9(p).search)return;throw Error('timeout')}
 go(70,{z:1});exploreStep({jump:true,z:1});go(440,{z:1});go(18);refresh();
 assert(tour.roof&&nav9.roof&&!nav9.path.length);
 go(221,{z:1,sprint:true});go(260);refresh();
 assert(P.ground&&!nav9.roof&&nav9.path.length);
 assert.equal(solve9({x:256,z:-262},stop9(0)),null);
 supply=[{site9:1,x:stop9(1).x,z:stop9(1).z,type:'paint',cool:6}];
 bag.paint=3;refresh();assert(nav9.refill&&nav9.cool===6);
 bag.paint=4;refresh();assert(!nav9.refill);
 console.log(JSON.stringify({pairs,lamps:lampPosts.length,climbAndReturn:true,offMap:true,stock:true},null,1))
}
