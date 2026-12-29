// More starting points for the sketch book. Every one is made of ordinary strokes on the four layers:
// background, outline, colour, highlights. So each can be changed, moved and erased like an own drawing.
function brush14(){
 const lines=[];
 /** Points of a soft curve through the given ones (Catmull-Rom), or of straight pieces. */
 function way(p,soft){
  const out=[],n=p.length/2,at=i=>{i=clamp(i,0,n-1);return [p[2*i],p[2*i+1]]};
  for(let i=0;i<n-1;i++){
   const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)],m=max(1,Math.ceil(hypot(c[0]-b[0],c[1]-b[1])/8));
   for(let j=0;j<m;j++){
    const t=j/m,u=t*t,w=u*t;
    out.push([0,1].map(k=>soft?.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*w):mix(b[k],c[k],t)))
   }
  }
  out.push(at(n-1));return out
 }
 /** press: one value, or values spread evenly along the stroke. */
 function add(layer,tool,tint,w,p,{soft=false,press=100,dx=0,dy=0}={}){
  const pts=way(p,soft),f=[press].flat(),v=[];
  pts.forEach(([x,y],i)=>{
   const t=pts.length>1?i/(pts.length-1)*(f.length-1):0,j=min(Math.floor(t),max(0,f.length-2)),q=f.length>1?mix(f[j],f[j+1],t-j):f[0];
   v.push(clamp(Math.round(x+dx),0,512),clamp(Math.round(y+dy),0,320),clamp(Math.round(q),28,145))
  });
  lines.push({layer,tool,color:inks[tint],w,v})
 }
 return {lines,add,
  star(x,y,s,tint=2){add(3,'round',tint,6,[x-s,y,x+s,y]);add(3,'round',tint,6,[x,y-s,x,y+s])}
 }
}
const loop14=(x,y,rx,ry=rx,n=14,a=0)=>Array.from({length:n+1},(_,i)=>[x+rx*cos(a+i/n*TAU),y+ry*sin(a+i/n*TAU)]).flat();
const stencils14=[
 ['Aareblitz',()=>example7().lines],
 ['Aare',()=>{
  const {lines,add,star}=brush14(),soft={soft:true};
  // Round letters, one stroke each and a bar for the A.
  const word=[[[60,232,74,170,98,102,112,88,126,102,146,170,158,232]],[[176,232,190,170,214,102,228,88,242,102,262,170,274,232]],[[304,232,304,160,304,96,340,88,372,104,370,140,338,158,308,160],[330,164,352,196,384,232]],[[462,96,424,94,414,120,414,160,414,204,426,232,464,230],[418,162,454,160]]],bars=[[84,186,136,186],[200,186,252,186]];
  add(0,'mist',5,44,[50,250,150,214,260,240,370,206,468,226],soft);add(0,'mist',0,40,[56,120,160,140,250,96,360,130,462,104],soft);
  for(const [t,w,layer,dy] of [[7,44,1,8],[7,44,1,0],[2,28,2,0]]){word.flat().forEach(p=>add(layer,'round',t,w,p,{soft:true,dy}));bars.forEach(p=>add(layer,'round',t,w*.7|0,p,{dy}))}
  for(const p of [[76,170,92,120,106,94],[192,170,208,120,222,94],[297,190,297,120,306,92],[407,180,408,122,420,98]])add(3,'round',6,6,p,{soft:true,press:[60,120,60]});
  for(const [y,t] of [[276,4],[292,4]])add(2,'round',t,9,[84,y,132,y-9,180,y+5,228,y-9,276,y+5,324,y-9,372,y+5,430,y-6],{soft:true,press:[40,120,120,40]});
  star(484,62,13);star(34,74,10);star(286,56,9);return lines
 }],
 ['Aarewelle',()=>{
  const {lines,add,star}=brush14();
  add(0,'mist',1,44,[372,84,398,70,420,92,404,116,378,108],{soft:true});add(0,'round',2,44,loop14(396,92,18),{soft:true,press:130});
  add(0,'mist',5,40,[52,214,120,120,200,70,280,60],{soft:true});
  const crest=[40,262,96,232,146,172,192,112,254,78,316,86,352,122,346,164,312,180,286,164,292,142],body=[70,262,130,224,176,162,226,122,276,116],low=[36,270,110,254,190,238,270,250,340,240,410,252,478,232];
  add(1,'round',7,44,crest,{soft:true,press:[80,130,145,130,90,70]});add(1,'round',7,44,low,{soft:true,press:[90,135,135,110]});add(1,'round',7,44,body,{soft:true,press:[100,145,145,100]});
  add(2,'round',4,34,body,{soft:true,press:[100,145,145,80]});add(2,'round',4,30,crest,{soft:true,press:[70,130,145,120,80,55]});add(2,'round',4,28,low,{soft:true,press:[90,140,140,100]});
  add(2,'round',5,16,[84,268,150,232,200,182,250,150],{soft:true,press:[60,130,60]});add(2,'round',5,13,[130,276,220,262,320,268,420,264],{soft:true,press:[50,120,50]});
  add(3,'round',6,12,[84,238,140,176,190,114,250,82,314,90,344,122],{soft:true,press:[30,90,140,120,50]});
  add(3,'round',6,8,[150,214,190,160,232,132,268,128],{soft:true,press:[30,120,40]});add(3,'round',6,7,[60,258,140,244,200,236,250,242],{soft:true,press:[40,120,40]});
  for(const [x,y,r] of [[372,176,7],[388,150,5],[362,200,5],[330,60,6],[352,76,4]])add(3,'round',6,r*2,[x,y,x+1,y]);
  star(462,60,12);star(92,86,10);return lines
 }],
 ['Krone',()=>{
  const {lines,add,star}=brush14();
  add(0,'mist',0,44,[70,226,150,160,256,120,362,160,442,226],{soft:true});add(0,'mist',5,40,[90,262,200,246,320,250,430,258],{soft:true});
  const rim=[128,232,98,112,186,172,256,74,326,172,414,112,384,232,128,232];
  add(1,'round',7,44,rim,{dy:7});add(1,'round',7,44,rim);
  for(const p of [[140,220,116,144,178,190,170,222],[186,218,198,186,256,102,314,186,326,218],[372,220,396,144,334,190,342,222],[142,206,200,196,256,140,312,196,370,206]])add(2,'round',2,30,p);
  add(2,'round',2,34,[140,214,372,214]);add(2,'round',2,40,[232,186,280,186]);add(2,'round',2,30,[256,150,256,190]);add(2,'round',2,22,[140,196,372,196]);add(2,'round',1,17,[134,232,378,232]);
  for(const [x,y] of [[98,104],[256,66],[414,104]]){add(1,'round',7,36,[x,y,x+1,y]);add(2,'round',0,22,[x,y,x+1,y]);add(3,'round',6,7,[x-4,y-5,x-3,y-5])}
  for(const [x,t] of [[190,4],[256,0],[322,4]]){add(3,'round',7,21,[x,204,x+1,204]);add(3,'round',t,14,[x,204,x+1,204])}
  add(3,'round',6,7,[122,146,136,200],{press:[60,120]});add(3,'round',6,7,[238,120,212,164],{press:[60,120]});add(3,'round',6,6,[150,224,214,224],{press:[120,40]});
  add(2,'pen',4,13,[104,276,250,268,408,280]);star(452,76,14);star(56,170,11);star(352,54,9);return lines
 }],
 ['Dose',()=>{
  const {lines,add,star}=brush14();
  // The cloud first, then a tilted can in front of it.
  add(0,'mist',5,44,[320,150,372,176,430,160,462,110],{soft:true});add(0,'mist',0,44,[214,72,268,78,330,92,396,104,440,96],{press:[34,60,110,145,120]});add(0,'mist',0,44,[330,116,380,136,428,124],{soft:true,press:145});add(0,'mist',0,44,[318,70,370,58,430,72],{soft:true,press:130});add(0,'mist',1,30,[340,84,384,88,420,92],{soft:true});
  const at=(x,y)=>{const a=-.2,c=cos(a),s=sin(a);return [176+x*c-y*s,190+x*s+y*c]},p=q=>{const o=[];for(let i=0;i<q.length;i+=2)o.push(...at(q[i],q[i+1]));return o};
  add(1,'round',7,44,p([-44,-52,-44,86,44,86,44,-52,-44,-52]));add(1,'round',7,40,p([-26,-78,26,-78]));add(1,'round',7,34,p([-4,-112,10,-112]));
  for(const x of [-34,-12,12,34])add(2,'round',4,30,p([x,-46,x,84]));add(2,'round',4,30,p([-36,86,36,86]));add(2,'round',4,30,p([-36,-46,36,-46]));
  add(2,'round',2,26,p([-40,26,40,26]));add(2,'round',2,26,p([-40,42,40,42]));add(2,'round',5,24,p([-28,-76,28,-76]));add(2,'round',6,20,p([-4,-108,10,-108]));add(3,'round',7,6,p([14,-108,15,-108]));
  add(2,'round',7,6,p([-46,-56,46,-56]));
  for(const x of [-17,17]){add(3,'round',6,24,p([x,-20,x,-12]));add(3,'round',7,12,p([x+4,-14,x+4,-10]))}
  add(3,'round',7,7,p([-16,12,-6,20,6,20,16,12]),{soft:true});add(3,'round',6,8,p([-40,-34,-40,8]),{press:[60,130,60]});add(3,'round',6,7,p([-38,58,-38,76]));
  add(3,'round',1,12,p([-22,40,-8,27,-2,41,12,27,22,38]));
  for(const [x,y,w] of [[300,48,8],[338,30,6],[462,52,9],[486,96,7],[300,136,7]])add(3,'round',0,w,[x,y,x+1,y]);
  star(420,232,13);star(72,86,11);add(2,'pen',2,13,[240,284,340,272,452,282]);return lines
 }],
 ['Dachkatze',()=>{
  const {lines,add,star}=brush14();
  add(0,'mist',5,44,[60,110,140,70,240,60],{soft:true});add(0,'mist',5,44,[250,210,360,220,460,180],{soft:true});
  for(const r of [16,40,60])add(0,'round',2,44,loop14(318,118,r),{soft:true,press:r>50?100:145});
  add(0,'round',1,10,loop14(292,96,11),{soft:true});add(0,'round',1,8,loop14(350,142,8),{soft:true});add(0,'round',1,7,loop14(340,86,5),{soft:true});
  // Roof with tiles.
  add(1,'round',7,44,[30,282,150,240,256,232,362,240,482,282],{press:135});add(2,'round',0,40,[36,284,152,248,256,240,360,248,476,284]);
  for(const y of [0,1])for(let i=0;i<9-y;i++){const x=(i-(8-y)/2)*42,q=v=>v-9+abs(x)*.17-max(0,58-abs(x))*.07;add(3,'round',7,5,[256+x-13,238+q(y*14),256+x,248+q(y*14),256+x+13,238+q(y*14)],{soft:true})}
  // Cat, seen from behind, looking over the shoulder.
  add(1,'round',7,44,[222,216,206,186,222,150,246,132],{soft:true,press:[140,145,130,110]});add(1,'round',7,44,[262,218,268,186,258,150,240,132],{soft:true,press:[140,145,120,110]});add(1,'round',7,44,[240,214,240,150],{press:145});
  add(1,'round',7,44,[226,108,250,108],{press:145});add(1,'round',7,13,[208,96,204,66,226,84],{press:[120,60,120]});add(1,'round',7,13,[252,84,274,66,270,98],{press:[120,60,120]});
  add(1,'round',7,18,[276,214,322,222,346,196,330,172,346,154],{soft:true,press:[120,110,100,80,50]});
  for(const x of [226,254]){add(3,'round',3,12,[x-3,106,x+3,106]);add(3,'round',7,5,[x,102,x,110])}
  add(3,'round',0,6,[238,118,242,118]);add(3,'round',4,5,[202,192,210,158,226,136],{soft:true,press:[40,120,40]});add(3,'round',4,4,[212,92,210,76],{press:[100,40]});
  star(92,68,12);star(156,142,8);star(438,72,13);star(462,214,8);return lines
 }],
 ['Reiher',()=>{
  const {lines,add,star}=brush14();
  add(0,'mist',1,44,[60,96,170,74,300,90,440,70],{soft:true});add(0,'mist',0,44,[60,156,190,144,330,150,450,140],{soft:true});add(0,'round',2,44,loop14(388,104,20),{soft:true,press:140});
  const neck=[236,176,204,152,214,120,244,98,238,66,212,60],body=[228,182,276,176,330,196,372,226],wing=[252,170,306,178,352,206,392,242];
  add(1,'round',7,34,neck,{soft:true,press:[145,110,90,90,110]});add(1,'round',7,44,body,{soft:true,press:[110,145,140,60]});add(1,'round',7,44,wing,{soft:true,press:[80,145,120,40]});
  add(1,'round',7,18,[212,60,166,72,132,84],{press:[145,90,34]});add(1,'round',7,14,[218,52,262,44,300,56],{soft:true,press:[120,90,34]});
  for(const [a,b] of [[274,262],[302,310]])add(1,'round',7,13,[a,204,a+4,238,b,286]);
  add(2,'round',6,20,neck,{soft:true,press:[145,100,80,80,110]});add(2,'round',6,30,body,{soft:true,press:[100,145,130,40]});
  add(2,'round',4,26,wing,{soft:true,press:[60,145,110,30]});add(2,'round',5,14,[276,186,322,200,372,236],{soft:true,press:[50,130,34]});add(2,'round',5,9,[262,196,306,208,350,232],{soft:true,press:[50,130,34]});
  add(2,'round',1,10,[204,63,166,73,140,82],{press:[145,90,34]});for(const [a,b] of [[274,262],[302,310]])add(2,'round',1,5,[a,206,a+4,238,b,284]);
  add(3,'round',7,8,[214,58,215,58]);add(3,'round',6,4,[262,166,310,176,346,198],{soft:true,press:[40,130,40]});
  for(const [y,t,o] of [[270,4,0],[290,4,30],[306,5,-10]])add(3,'round',t,9,[70+o,y,130+o,y-8,190+o,y+4,250+o,y-8,310+o,y+4,380+o,y-7,430+o,y],{soft:true,press:[34,110,130,110,34]});
  for(const [x,h] of [[84,120],[104,84],[440,110],[458,76]]){add(1,'round',7,9,[x,300,x+4,300-h/2,x-2,300-h],{soft:true});add(2,'round',3,5,[x,298,x+4,300-h/2,x-2,302-h],{soft:true})}
  star(64,60,10);star(470,58,11);return lines
 }],
 ['Dächer',()=>{
  const {lines,add,star}=brush14();
  add(0,'mist',0,44,[50,150,170,126,300,140,462,120],{soft:true});add(0,'mist',1,44,[56,200,190,186,330,194,456,184],{soft:true});add(0,'mist',5,44,[60,92,200,72,330,84,452,64],{soft:true});
  // One row of gables as a single dark line, then each house in its own colour.
  const row=[38,252,38,190,76,146,114,190,114,214,142,214,142,142,186,92,230,142,274,92,318,142,318,206,350,206,350,168,388,122,426,168,426,190,474,190,474,252];
  add(1,'round',7,36,row);add(1,'round',7,44,[40,246,472,246]);add(1,'round',7,44,[160,210,300,210]);add(1,'round',7,44,[160,176,300,176]);
  add(2,'round',4,30,[56,238,56,196,76,174,96,196,96,238]);add(2,'round',4,28,[70,236,82,200]);
  add(2,'round',2,32,[160,236,160,150,186,120,212,150,248,150,274,120,300,150,300,236]);for(const y of [172,200,228])add(2,'round',2,34,[176,y,284,y]);for(const x of [186,274])add(2,'round',2,26,[x,138,x,160]);
  add(2,'round',0,30,[368,238,368,176,388,152,408,176,408,238]);add(2,'round',0,28,[380,236,396,196]);
  add(2,'round',5,24,[128,236,128,234]);add(2,'round',5,26,[334,238,334,230]);add(2,'round',5,28,[442,240,442,214,458,214,458,240]);
  for(const [x,y] of [[76,206],[184,166],[230,184],[276,166],[184,206],[276,206],[388,184]]){add(3,'round',7,16,[x,y,x,y+12]);add(3,'round',6,8,[x,y,x,y+12])}
  add(3,'round',1,8,[136,136,186,82,230,132,274,82,324,136],{press:110});add(3,'round',6,5,[36,184,76,138,116,184]);add(3,'round',6,5,[348,162,388,114,430,164]);
  for(const [y,t] of [[276,4],[292,4]])add(2,'round',t,9,[44,y,110,y-8,176,y+4,242,y-8,308,y+4,374,y-8,468,y],{soft:true,press:[34,120,120,34]});
  star(112,60,11);star(236,40,9);star(440,56,13);return lines
 }]
].map(([name,make])=>({name,make:()=>({format:'DV-Skizze',version:2,name,...defaults7(),current:3,lines:make()})}));
