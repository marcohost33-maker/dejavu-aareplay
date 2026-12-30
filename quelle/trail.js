// Navigation in the original west-bank quarter. Same player clearance and ground as free roam.
const dist9=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function walk9(x,z,r=.44){
 if(x< -198||x> -81||z< -124||z>186)return false;
 let s=townSurface(x,z,town.map.ground(x,z)+.25);
 return !!s&&!s.house&&!blockTown(x,z,s.y,1.91,r)
}
function segment9(a,b,r=.44){
 const n=max(1,Math.ceil(dist9(a,b)/.27));
 for(let j=1;j<=n;j++)if(!walk9(mix(a.x,b.x,j/n),mix(a.z,b.z,j/n),r))return false;
 return true
}
// Yield on a fixed expansion budget. A changed target discards the entire search.
// visit: true for the people of Sechs Farben, or the rules of lane.js, where the line check itself finds the floor.
function* street9(from,to,visit=false){
 const lane=visit&&visit!==true?visit:null,walk=lane?()=>true:visit?walk20:walk9,segment=lane?lane.segment:visit?segment20:segment9;
 if(visit){
  if(!walk(from.x,from.z,.28))return null
 }else{
  if(!walk9(from.x,from.z,.276)||!walk9(to.x,to.z,.276))return null;
  if(segment9(from,to,.38))return [from,to];
 }
 let heap=[],seen=new Map(),key=(x,z)=>x*1000+z,steps=0;
 function push(a){
  let i=heap.length,p=(i-1)>>1;
  while(i&&heap[p].f>a.f){heap[i]=heap[p];i=p;p=(i-1)>>1}
  heap[i]=a
 }
 function pop(){
  let a=heap[0],b=heap.pop(),i=0,n=heap.length;
  while(i*2+1<n){
   let j=i*2+1;if(j+1<n&&heap[j+1].f<heap[j].f)j++;
   if(heap[j].f>=b.f)break;
   heap[i]=heap[j];i=j
  }
  if(n)heap[i]=b;return a
 }
 let dirs=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]];
 function offer(x,z,p,g){
  let k=key(x,z),prior=seen.get(k);
  if(prior===null||prior&&prior.g<=g)return;
  if(!prior&&!walk(x,z)){seen.set(k,null);return}
  const cell={x,z};if(!segment(p,cell,p===from?lane?.brush??.28:.41))return;
  // For long walks favour progress on the eight-neighbour grid. No shortest-path guarantee.
  const dx=abs(x-to.x),dz=abs(z-to.z);
  let q={x,z,y:cell.y,p,g,f:g+(visit?1.12*(max(dx,dz)+(Math.SQRT2-1)*min(dx,dz)):hypot(dx,dz))};seen.set(k,q);push(q)
 }
 for(let x=Math.floor(from.x)-1;x<=Math.ceil(from.x)+1;x++)
  for(let z=Math.floor(from.z)-1;z<=Math.ceil(from.z)+1;z++)offer(x,z,from,hypot(x-from.x,z-from.z));
 while(heap.length&&steps<(visit?14000:5000)){
  let q=pop();
  if(seen.get(key(q.x,q.z))!==q)continue;
  if(visit)seen.set(key(q.x,q.z),null); // Close once. Weighted priorities can otherwise reopen the same cell repeatedly.
  if(++steps%(visit?12:48)===0)yield;
  if(lane?dist9(q,to)<to.near&&abs(q.y-to.y)<to.high:visit?dist9(q,to)<1.68&&abs(floor20(q.x,q.z)-to.y)<.85:dist9(q,to)<2.1&&segment(q,to,.35)){
   let pts=visit?[]:[to];const last={x:to.x,z:to.z};if(lane&&to.exact&&dist9(q,to)>.05&&segment(q,last,.28))pts.push(last);
   while(q){pts.push(lane?{x:q.x,z:q.z,y:q.y}:{x:q.x,z:q.z});q=q.p}
   pts.reverse();
   let line=[from];
   for(let i=0,k;i<pts.length-1;i=k){
    k=i+1;
    while(k+1<pts.length&&k-i<(visit?14:24)&&segment(pts[i],pts[k+1],.42)){k++;if((k-i)%(visit?4:8)===0)yield}
    line.push(pts[k])
   }
   return line
  }
  for(let [dx,dz] of dirs)offer(q.x+dx,q.z+dz,q,q.g+(dx&&dz?Math.SQRT2:1))
 }
 return null
}
function stop9(i){const [,x,z]=station(i);return {x,z}}


// The tour is a progress overlay on free roam. Paint only counts at commit.
const missionKey='dv.aareplay.tour9';
let tour={mask:0,target:0,active:false,roof:false},nav9=null,decals9=null;
function missionValid(v){
 return v&&Number.isInteger(v.mask)&&v.mask>=0&&v.mask<=15&&Number.isInteger(v.target)&&v.target>=0&&v.target<4&&typeof v.active==='boolean'&&typeof v.roof==='boolean'
}
let tourSaved=true;
function storeTour(){
 if(!mayWrite(missionKey)){tourSaved=false;return}
 try{localStorage.setItem(missionKey,JSON.stringify(tour));tourSaved=true}catch{tourSaved=false}
}
function readTour(){
 const raw=rawSave(missionKey);if(raw===null)return;
 try{let v=JSON.parse(raw);if(!missionValid(v))throw Error('Format');else{
   const mask=marks.reduce((n,m)=>m.site==null?n:n|(1<<m.site),0)&v.mask;
   let target=v.target;
   if(mask!==15)while(mask&(1<<target))target=(target+1)%4;
   tour={mask,target,active:v.active,roof:v.roof}
  }}catch{rescue(missionKey,raw)}
}
function done9(i){return !!(tour.mask&(1<<i))}
function goal9(i){
 tour.target=i;tour.active=true;nav9=null;storeTour()
}
function stamp9(i){
 if(!tour.active||i==null||done9(i))return;
 tour.mask|=1<<i;
 for(let j=1;j<=4;j++){let n=(i+j)%4;if(!done9(n)){tour.target=n;break}}
 nav9=null;storeTour();
 say(tour.mask===15?'Tour geschafft!  ·  Öffne dein Plakat':bits(tour.mask)+' / 4   ·   Weiter zu '+sites[tour.target][2],2.2)
}
function clearTrail(){
 $('way9').hidden=true;$('hud').classList.remove('tour9');if(decals9)decals9.visible=false;nav9=null
}
function noteRoute9(pos){
 let i=tour.target,s=stop9(i),d=drafts[i],cost=pieces[d?.pic??i%2].cost;
 let paint=supply.find(a=>a.site9===i&&a.type==='paint')||supply[3*i];
 let refill=bag.paint<cost&&!!paint;
 let goal=refill?{x:paint.x,z:paint.z}:s;
 let roof=P.surface==='Dach'||P.mode==='hang'||P.mode==='climb'||P.mode==='pull';
 if(roof&&P.ground&&P.surface==='Dach'&&!tour.roof){tour.roof=true;storeTour();say('Bonus  ·  Über den Dächern')}
 let key=i+':'+refill+':'+roof;
 if(!nav9||key!==nav9.key)nav9={key,goal,roof,refill,path:[],search:null,at:null,stamp:-3};
 let n=nav9;n.cool=paint?.cool||0;
 n.here=refill?dist9(goal,pos)<.7:nearSite(pos.x,pos.z,P.y)?.site===i;
 if(roof||n.here||tour.mask===15){n.path=[];n.search=n.at=null;return n}
 if(n.path.length){
  while(n.path.length>1&&dist9(pos,n.path[0])<.83)n.path.shift()
 }
 if(n.at&&P.time<n.stamp)n.at=null;
 let off=!n.at||dist9(pos,n.at)>3.8||(!n.path.length&&!n.search&&dist9(pos,n.at)>.85);
 if(!n.search&&off&&(!n.at||P.time-n.stamp>.5)){
  n.at=pos;n.stamp=P.time;n.search=street9(pos,goal)
 }
 if(n.search){
  let start=performance.now();
  do{
   let step=n.search.next();
   if(step.done){n.path=step.value?.slice(1)||[];n.search=null;if(n.align){n.align=false;align9()}break}
  }while(performance.now()-start<1.4)
 }
 return n
}
function paintPath9(pos,n){
 if(!decals9){
  decals9=group(town.root,'Wegweiser');
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.35,.47,0,.08,.39,0,.26,0,0,-.07,-.39,0,.26,-.47,0,.08],3));
  geo.setIndex([0,1,2,0,2,3,3,4,5,3,5,0]);
  let color=new T.MeshBasicMaterial({color:0x58fffa,side:T.DoubleSide}),under=new T.MeshBasicMaterial({color:0x251546,side:T.DoubleSide});
  for(let j=0;j<8;j++){
   let q=group(decals9,'Richtung');mesh(q,geo,under).scale.set(1.24,1,1.35);mesh(q,geo,color,0,.022,0)
  }
 }
 decals9.visible=!!n.path.length&&!n.here&&!P.mode&&!writing&&P.after<=0;
 if(!decals9.visible)return;
 let a=pos,step=2.8,count=0;
 for(let b of n.path){
  let d=dist9(a,b);
  while(step<d&&count<8){
   let f=step/d,x=mix(a.x,b.x,f),z=mix(a.z,b.z,f),o=decals9.children[count++];
   o.visible=true;o.position.set(x,town.map.ground(x,z)+.141,z);o.scale.set(1.25,1,1.28);
   o.rotation.y=-Math.atan2(b.x-a.x,a.z-b.z);step+=3.1
  }
  step-=d;a=b;if(count>=8)break
 }
 for(;count<8;count++)decals9.children[count].visible=false
}
function map9(pos,n){
 let g=$('radar9').getContext('2d'),scale=4.45;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#181337';g.fillRect(0,0,240,240);
 g.translate(120,137);g.scale(scale,scale);g.rotate(-yaw);g.translate(-pos.x,-pos.z);
 for(let h of town.map.homes)if(dist9(h,pos)<63){
  let x=h.x-h.w/2,z=h.z-h.d/2;
  g.fillStyle='#534679';g.fillRect(x,z,h.w,h.d);g.fillStyle='#9176ab';g.fillRect(x,z,h.w,.43);
  g.fillStyle='#6c558a';g.fillRect(h.x-.28,z,.56,h.d)
 }
 g.lineCap='round';g.lineJoin='round';
 if(n.path.length){
  g.beginPath();g.moveTo(pos.x,pos.z);for(let p of n.path)g.lineTo(p.x,p.z);
  g.strokeStyle='#0c0c27';g.lineWidth=2;g.stroke();g.strokeStyle='#33f9ff';g.lineWidth=.92;g.stroke()
 }
 for(let a of supply){
  if(a.cool||dist9(a,pos)>39)continue;
  g.fillStyle={energy:'#ffb166',burger:'#91fa97',paint:'#ff418a'}[a.type];g.fillRect(a.x-.68,a.z-.68,1.36,1.36)
 }
 let q=n.goal;
 g.fillStyle='#ffdf43';g.beginPath();g.arc(q.x,q.z,1.9,0,TAU);g.fill();g.fillStyle='#190d33';g.beginPath();g.arc(q.x,q.z,.82,0,TAU);g.fill();
 g.setTransform(1,0,0,1,120,137);
 g.beginPath();g.moveTo(0,-18);g.lineTo(13,12);g.lineTo(0,7);g.lineTo(-13,12);g.closePath();g.lineWidth=5;g.strokeStyle='#14102b';g.stroke();g.fillStyle='white';g.fill()
}
function align9(){
 if(P.race?.id===2){aim21(P.race);return true}
 if(night)return align10();
 if(free&&typeof target19==='function'&&target19()&&!writing&&!P.mode)return lookGold13();
 if(!free||!tour.active||P.race||!nav9||P.mode)return false;
 if(tour.mask===15){openTour();return true}
 if(!nav9.path.length&&nav9.search){nav9.align=true;return true}
 P.after=0;
 let p=nav9.here&&!nav9.refill?sitePos(tour.target):nav9.path[0]||nav9.goal;
 yaw=Math.atan2(p.x-P.x,-P.s-p.z);pitch=nav9.here?.18:.485;return true
}
function trailHud9(){
 if(night||!tour.active||P.race||writing||mode!=='game'){if(!compass13()&&!$('way9').hidden)clearTrail();else if(decals9)decals9.visible=false;$('hud').classList.remove('tour9');return}
 $('hud').classList.remove('gold13');
 const p={x:P.x,z:-P.s},i=tour.target,finished=tour.mask===15;
 $('hud').classList.add('tour9');$('way9').hidden=false;name13('Spraytour, Kamera zum Ziel drehen');
 let n=noteRoute9(p),q=n.path[0]||n.goal,d=0,a=p;
 if(finished){n.path=[];n.here=true}
 if(n.path.length){for(let b of n.path){d+=dist9(a,b);a=b}}else d=dist9(n.goal,p);
 let text=n.here?(n.refill?'Nachschub in '+Math.ceil(n.cool)+' s':(mobile?'Spray':'E')+'  ·  Motiv wählen'):n.roof?'Luftlinie vom Dach':n.path.length?'Fussweg':n.search?'Suche Weg …':'Luftlinie';
 if(P.mode==='ink')text='Spray  ·  '+Math.floor(coverage()*100)+' %';
 let title=finished?'Vier Tore!':(n.refill?'Spraydose':sites[i][2])+(n.here?'':'   '+Math.ceil(d)+' m');
 $('navName9').textContent=title;$('navNote9').textContent=finished?'Plakat öffnen':text;
 $('needle9').style.transform='rotate('+(Math.atan2(q.x-p.x,p.z-q.z)-yaw)+'rad)';
 $('needle9').hidden=n.here;$('steps9').dataset.mask=tour.mask;
 for(let [k,el] of Array.from($('steps9').children).entries())el.classList.toggle('lit',done9(k));
 if(!n.drawn||P.time-n.drawn>.07||P.time<n.drawn||n.yaw!==yaw||n.first!==q){map9(p,n);n.drawn=P.time;n.yaw=yaw;n.first=q}
 paintPath9(p,n)
}
function tapTour9(){
 if(writing||P.mode&&(P.mode!=='swim'||tour.active))return;
 if(!tour.active){lookGold13();return}
 if(tour.mask===15)openTour();else if(nav9?.here&&!nav9.refill&&P.ground)openPaint();else align9()
}
function openTour(){
 if(P.mode==='ink'||writing||P.race)return;
 let first=tour.mask===15,number=bits(tour.mask);
 let grid=sites.map(([,n,name],i)=>'<button data-go="'+i+'" class="wall9" aria-pressed="'+(tour.target===i&&tour.active&&!done9(i))+'"><img alt="" src="'+pieces[marks.find(m=>m.site===i)?.pic??drafts[i]?.pic??i%2].url+'"><b>0'+(i+1)+'　'+name+'</b><small>'+(done9(i)?'✓ Fertig':drafts[i]?Math.floor(drafts[i].progress*100)+' %':'Ziel wählen')+'</small></button>').join('');
 dialog('tour',first?'Tour geschafft!':'Spraytour　'+number+' / 4','<div id="walls9">'+grid+'</div><p id="tourGuide9">'+(first?'Alle vier Rolltore sind fertig. Dein Plakat enthält die gesprühten Motive.':'Sprühe an jedem Tor ein Original. Die Pfeile führen durch die Gassen. Tippe die Richtungsanzeige an oder drücke F, um die Kamera auszurichten.')+'</p><div id="bonus9">'+(tour.roof?'✓ Dachbonus':'Bonus · Erreiche ein Hausdach')+'</div>',[first?['Plakat sichern',poster9]:[tour.active?'Zum aktuellen Ziel':'Tour starten',()=>{goal9(tour.target);change('game')}],...(tour.active?[[first?'Freilauf':'Tour pausieren',()=>{tour.active=false;clearTrail();storeTour();change('game')}]]:[]),['Zurück',()=>change('game')]]);
 for(let b of $('walls9').children){
  let i=+b.dataset.go;b.disabled=done9(i);b.onclick=()=>{goal9(i);change('game')}
 }
}
function poster9(){
 if(tour.mask!==15)return;
 let c=document.createElement('canvas');c.width=1400;c.height=1760;let g=c.getContext('2d');
 g.fillStyle='#130d2b';g.fillRect(0,0,1400,1760);
 g.fillStyle='#54f8ff';g.font='46px Display';g.fillText('A–TOWN    /    SPRAYTOUR',63,86);g.textAlign='right';g.fillText((tour.roof?'DACHBONUS    +    ':'')+'04 VON 04',1337,86);g.textAlign='left';
 g.fillStyle='#ffe439';g.font='italic 127px Display';g.fillText('DÉJÀ VU    /    AAREPLAY',53,227);
 for(let i=0;i<4;i++){
  let id=marks.find(m=>m.site===i)?.pic;if(id==null)return;
  let image=original(id).image;if(!image?.naturalWidth){$('tourGuide9').textContent='Bilder laden noch. Bitte nochmals tippen.';return}
  let y=285+i*359,w=min(1270,303*pieces[id].ratio),h=w/pieces[id].ratio;
  g.fillStyle=i%2?'#253957':'#412451';g.fillRect(60,y,1280,313);
  g.drawImage(image,(1400-w)/2,y+(313-h)/2,w,h);g.fillStyle='#ffffff';g.font='28px Display';g.fillText('0'+(i+1)+'   /   '+sites[i][2].toUpperCase()+'      ·      '+pieces[id].name.toUpperCase(),61,y+343)
 }
 c.toBlob(b=>{if(b)download9(b,'Aareplay_Spraytour.png')},'image/png')
}

// A person occupies a solid cylinder. Stop on a reachable cell inside the interaction radius.
// Restrict this policy to Sechs Farben. The guards and the spray tour keep their original graph.
function floor20(x,z,r=.46){
 if(x< -210||x> -46||z< -128||z>190)return null;
 const g=townSurface(x,z,town.map.ground(x,z)+.22);
 return g&&!g.house&&!blockTown(x,z,g.y,1.91,r)?g.y:null
}
function walk20(x,z,r){return floor20(x,z,r)!==null}
function segment20(a,b,r=.42){
 let y=floor20(a.x,a.z,.28);if(y===null)return false;
 const count=Math.ceil(dist9(a,b)/.26);
 for(let j=1;j<=count;j++){
  const v=floor20(mix(a.x,b.x,j/count),mix(a.z,b.z,j/count),r);
  if(v===null||abs(y-v)>.22)return false;
  y=v
 }
 return true
}
let nav20=null;
function current20(pos,q){
 return q&&nav20?.who===q&&nav20.player===P&&dist9(nav20.checked,pos)<.85?nav20:null
}
const rule20={
 segment:segment20,brush:.28,floor:pos=>floor20(pos.x,pos.z,.28),search:(pos,q)=>street9(pos,q,true),again:()=>.85
};
/** The way to a person, or with the rules of lane.js to a golden can. pos needs its height y for those. */
function route20(pos,q,rule=rule20){
 if(!q||P.mode||P.surface==='Dach'||aim18===q)return nav20=null;
 let n=nav20;
 // A jump on the way keeps the way. After the landing it is checked again.
 if(!P.ground){if(n?.who!==q||n.player!==P)return nav20=null;n.checked=pos;return n}
 if(!n||n.who!==q||n.player!==P||dist9(n.checked,pos)>3||n.failed&&dist9(n.start,pos)>rule.again(n))n=null;
 if(!n){
  const y=rule.floor(pos);
  if(y===null||abs(y-P.y)>.36)return nav20=null;
  n=nav20={who:q,player:P,start:pos,checked:pos,path:[],work:0};n.search=rule.search(pos,q,n)
 }
 if(n.search){
  // Never exhaust the generator in one frame. The time target is soft, the iteration cap is hard.
  const end=performance.now()+1.65;n.work++;
  for(let k=0;k<10;k++){
   const step=n.search.next();
   if(step.done){
    n.search=null;n.path=step.value?.slice(1)||[];n.failed=!n.path.length;
    n.checkNow=true;break
   }
   if(performance.now()>=end)break
  }
  if(n.search){n.checked=pos;return n}
 }
 const path=n.path;
 if(path.length&&(n.checkNow||dist9(n.checked,pos)>.32||dist9(pos,path[0])<.52)){
  n.checkNow=false;
  // Check the join from the actual position, including when motion continued during search.
  while(path.length>1&&dist9(pos,path[0])<1.1&&rule.segment(pos,path[1],.39))path.shift();
  if(dist9(pos,path[0])>24||!rule.segment(pos,path[0],rule.brush))return nav20=null;

 }
 if(!path.length||dist9(n.checked,pos)>.32)n.checked=pos;
 return n
}
