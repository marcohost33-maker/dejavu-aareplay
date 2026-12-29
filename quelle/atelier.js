// Four fixed layer identities. The stack is ordered from bottom to top.
// Edits replace strokes; undo history shares immutable point arrays.
const draftVersion=2,levels7=[0,1,2,3];
function defaults7(){return {order:[0,1,2,3],hide:0,lock:0,current:0}}
function snapshot(a){return {lines:a.lines.slice(),order:a.order.slice(),hide:a.hide,lock:a.lock,current:a.current,name:a.name}}
function prepare7(a){
 a.undo.push(snapshot(a));if(a.undo.length>72)a.undo.shift();a.redo=[]
}
function visibleLines(a){
 return a.order.flatMap(i=>a.hide&(1<<i)?[]:a.lines.filter(l=>(l.layer??0)===i))
}
function parseProject(q,empty=false){
 if(!q||q.format!=='DV-Skizze'||![1,2].includes(q.version)||typeof q.name!=='string'||(!empty&&!q.name.trim())||q.name.length>32||
    /[\u0000-\u001f\u007f]/.test(q.name)||!validInk(q.lines)||(!empty&&!q.lines.length))return null;
 let layers=defaults7();
 if(q.version===2){
  if(!Array.isArray(q.order)||q.order.length!==4||!levels7.every(i=>q.order.includes(i))||
   !levels7.includes(q.current)||![q.hide,q.lock].every(x=>Number.isInteger(x)&&x>=0&&x<=15)||
   !q.lines.every(l=>levels7.includes(l.layer)))return null;
  layers={order:q.order.slice(),hide:q.hide,lock:q.lock,current:q.current}
 }
 return {format:'DV-Skizze',version:draftVersion,name:q.name.trim(),...layers,
  lines:q.lines.map(({tool,color,w,v,layer})=>({tool,color,w,v:v.slice(),layer:q.version===1?0:layer}))}
}
function file7(a){return {format:'DV-Skizze',version:draftVersion,...snapshot(a)}}
function load7(a,item){
 let p=parseProject(item,true);if(!p)return false;
 Object.assign(a,snapshot(p));a.picked=-1;return true
}
// Each eraser works on a transparent layer before compositing. Keep the
// workspace bounded even when textures for multiple placed tags coexist.
let layerBuffer;
function paintLines(g,lines,progress=1){
 for(let _ of layerSteps(g,lines,progress,layerBuffer??=document.createElement('canvas')));
}
function* layerSteps(g,lines,progress,c){
 if(!lines.length||lines.every(l=>l.layer===lines[0].layer)){yield* inkSteps(g,lines,progress);return}
 const {width,height}=g.canvas;
 if(c.width!==width||c.height!==height){c.width=width;c.height=height}
 let ctx=c.getContext('2d',{willReadFrequently:true});ctx.setTransform(width/512,0,0,height/320,0,0);
 g.clearRect(0,0,512,320);
 let left=Math.ceil(lines.reduce((n,l)=>n+l.v.length/3,0)*progress);
 for(let i of new Set(lines.map(l=>l.layer))){
  if(left<=0)break;
  let group=lines.filter(l=>l.layer===i),n=group.reduce((sum,l)=>sum+l.v.length/3,0);
  yield* inkSteps(ctx,group,clamp(left/n));g.drawImage(c,0,0,512,320);left-=n
 }
}
function bounds7(line){
 let x=512,y=320,r=0,b=0,v=line.v;
 for(let i=0;i<v.length;i+=3){x=min(x,v[i]);y=min(y,v[i+1]);r=max(r,v[i]);b=max(b,v[i+1])}
 return {x,y,r,b,cx:(x+r)/2,cy:(y+b)/2}
}
function transform7(line,dx,dy,angle=0,factor=1){
 const {cx,cy}=bounds7(line),c=cos(angle)*factor,s=sin(angle)*factor;
 let v=line.v.slice();
 for(let j=0;j<v.length;j+=3){
  let x=v[j]-cx,y=v[j+1]-cy;
  v[j]=Math.round(cx+x*c-y*s);v[j+1]=Math.round(cy+x*s+y*c)
 }
 let l={...line,v,w:clamp(Math.round(line.w*factor),3,44)},q=bounds7(l);
 if(q.r-q.x>512||q.b-q.y>320)return null;
 dx=clamp(Math.round(dx),-q.x,512-q.r);dy=clamp(Math.round(dy),-q.y,320-q.b);
 for(let j=0;j<v.length;j+=3){v[j]+=dx;v[j+1]+=dy}
 return l
}
function hit7(a,x,y,tolerance){
 for(let i=a.lines.length-1;i>=0;i--){
  let l=a.lines[i];if(l.layer!==a.current)continue;
  let v=l.v;
  for(let j=0;j<v.length;j+=3){
   let k=max(0,j-3),dx=v[j]-v[k],dy=v[j+1]-v[k+1],u=x-v[k],w=y-v[k+1];
   let t=clamp((dx*u+dy*w)/(dx*dx+dy*dy||1));
   if(hypot(u-t*dx,w-t*dy)<tolerance+l.w*mix(v[k+2],v[j+2],t)/200)return i
  }
 }
 return -1
}
function options7(){
 return '<div id="tabs7"><button id="draw7">Zeichnen</button><button id="sel7">Auswahl</button><button id="stack7">Ebenen</button></div>'+
 '<div id="panel7"></div><div id="zoom7"><button id="less7" aria-label="Verkleinern">−</button><button id="fit7" aria-label="Ansicht einpassen">100 %</button><button id="more7" aria-label="Vergrössern">+</button><button id="hand7">Hand</button></div>'
}

// Editable example. Four passes: spray, outline, lettering, glints.
function example7(){
 const lines=[];
 function add(layer,tool,tint,w,points,dx=0,dy=0){
  const v=[];
  for(let j=0;j<points.length;j+=2){
   let x=points[j],y=points[j+1],x0=points[j-2],y0=points[j-1],n=j?Math.ceil(hypot(x-x0,y-y0)/8):1;
   for(let i=1;i<=n;i++)v.push(Math.round(j?mix(x0,x,i/n):x)+dx,Math.round(j?mix(y0,y,i/n):y)+dy,100)
  }
  lines.push({layer,tool,color:inks[tint],w,v})
 }
 let letters=[[97,103,150,85,204,75,229,80,244,95,247,115,235,141,203,171,177,189,111,219,143,103],
 [261,91,286,76,301,193,326,148,374,84,422,46,445,43,427,75],
 [75,256,131,236,231,217,331,207,427,211,386,228]];
 add(0,'mist',0,41,[61,222,112,184,177,165,239,135,332,104,402,86,448,78]);
 add(0,'mist',0,32,[64,153,114,132,214,116,317,111,410,99,435,96,397,127,297,166,178,194,129,205,251,203,371,165,423,149]);
 add(0,'mist',5,24,[78,246,214,223,372,203,432,215,377,230]);
 for(let [layer,tool,t,w,x,y] of [[1,'round',7,43,0,9],[1,'round',7,43,0,0],[2,'round',4,27,0,0],[2,'pen',6,9,-3,-5]]){
  for(let [j,p] of letters.entries())add(layer,tool,j===2&&t===4?2:t,j===2?Math.round(w*.73):w,p,x,y)
 }
 for(let [x,y,size] of [[71,111,15],[259,179,13],[381,145,19],[452,190,10],[167,49,10]]){
  add(3,'round',2,6,[x-size,y,x+size,y]);add(3,'round',2,6,[x,y-size,x,y+size])
 }
 add(3,'round',6,6,[109,97,142,86,172,80]);add(3,'round',6,6,[381,74,416,47]);
 add(3,'round',4,7,[135,215,135,252,135,260]);add(3,'round',4,5,[145,215,145,231]);
 return {format:'DV-Skizze',version:2,name:'Aareblitz',...defaults7(),current:3,lines}
}

// Applying a single matrix to concatenated coordinates keeps the pivot and edge correction shared.
// Group transforms accumulate from the same original points until the selection changes.
// The weak cache is never saved, copied into the JSON format or kept alive by itself.
const precise10=new WeakMap();
function transformGroup8(lines,dx,dy,angle=0,factor=1){
 if(!lines.length||![dx,dy,angle,factor].every(Number.isFinite)||factor<=0)return null;
 let a=precise10.get(lines[0]);
 if(!a||a.output.length!==lines.length||!lines.every((l,i)=>l===a.output[i])){
  a={source:lines.map(l=>({v:l.v,w:l.w})),angle:0,scale:1,x:0,y:0}
 }
 let scale=a.scale*factor,turn=angle10Art(a.angle+angle);
 if(!Number.isFinite(scale)||scale<.00001||scale>10000)return null;
 const v=a.source.flatMap(l=>l.v);
 const q=transform7({w:3,v},a.x+dx,a.y+dy,turn,scale);
 if(!q)return null;
 let end=0,output=lines.map((l,i)=>({...l,w:clamp(Math.round(a.source[i].w*scale),3,44),v:q.v.slice(end,end+=l.v.length)}));
 let {cx,cy}=bounds7({v}),x=v[0]-cx,y=v[1]-cy;
 let state={source:a.source,output,scale,angle:turn,
  x:q.v[0]-Math.round(cx+scale*(x*cos(turn)-y*sin(turn))),
  y:q.v[1]-Math.round(cy+scale*(x*sin(turn)+y*cos(turn)))};
 for(let l of output)precise10.set(l,state);
 return output
}
function angle10Art(x){return Math.atan2(sin(x),cos(x))}
