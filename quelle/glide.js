// The simulation keeps its 120 Hz ticks, the picture follows the display. Between two ticks the figure is drawn on the way
// from the last one to the current one, never ahead of it. Only draw() sees these places, no rule does.
const glide={p:null,at:null,share:1,exact:null};
const spot12=p=>[p.x,p.y,p.s,p.face,p.phase,p.t];
function put12(p,a){[p.x,p.y,p.s,p.face,p.phase,p.t]=a}
/** Call before every tick. */
function mark12(){glide.p=P;glide.at=spot12(P)}
/**
 * Some ticks put the figure somewhere at once: up the side of a ramp, onto an edge in a landing, off a bench. The rules need that,
 * the eye does not. What no speed explains becomes a distance that the picture makes up within a quarter of a second.
 * far: metres sideways, high: metres up or down that count as such a tick. most: longer ways are a cut, like map travel. rate: per second.
 */
const soft23={far:.2,high:.12,most:1,rate:13,p:null,x:0,y:0,s:0};
/** Call after every tick, with the place that mark12() has kept. */
function jolt23(){
 const o=soft23,p=P,a=glide.at;if(!a||glide.p!==p)return;
 const x=a[0]-p.x,y=a[1]-p.y,s=a[2]-p.s,side=hypot(x,s);
 if(side<=o.far&&abs(y)-abs(p.vy)*H*1.6-side*1.4<=o.high)return;
 if(o.p!==p)o.x=o.y=o.s=0;
 // The way between the two ticks is the distance itself now, not something to draw twice.
 [glide.at[0],glide.at[1],glide.at[2]]=[p.x,p.y,p.s];
 o.p=hypot(o.x+x,o.y+y,o.s+s)>o.most?null:p;o.x+=x;o.y+=y;o.s+=s
}
/** What is left of it for this picture, or null. */
function ease23(p,dt){
 const o=soft23;if(o.p!==p)return null;
 const k=Math.exp(-dt*o.rate);o.x*=k;o.y*=k;o.s*=k;
 if(hypot(o.x,o.y,o.s)<.002){o.p=null;return null}
 return o
}
/** Height the camera looks at, above the soles. Ducking and getting up again are movements, no cuts. */
const eye23={p:null,h:1.12};
function eyes23(p,dt){
 const o=eye23,to=p.low?.82:1.12;
 if(o.p!==p){o.p=p;o.h=to}else o.h+=(to-o.h)*(1-Math.exp(-dt*soft23.rate));
 return o.h
}
/** left: simulated time still open, 0 to one tick. dt: time since the last picture. */
function between12(left,show,dt=0){
 let p=P,a=glide.at,b=spot12(p),f=glide.share=clamp(left/H),o=ease23(p,dt);
 // Respawn, map travel and new figures have no way in between.
 if(!a||glide.p!==p||hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>.5){show();return}
 let turn=Math.atan2(sin(b[3]-a[3]),cos(b[3]-a[3])),still=i=>b[i]<a[i]||b[i]-a[i]>.1;
 glide.exact=b;
 put12(p,[mix(a[0],b[0],f)+(o?o.x:0),mix(a[1],b[1],f)+(o?o.y:0),mix(a[2],b[2],f)+(o?o.s:0),b[3]-turn*(1-f),still(4)?b[4]:mix(a[4],b[4],f),still(5)?b[5]:mix(a[5],b[5],f)]);
 try{show()}finally{put12(p,b);glide.exact=null}
}
/** Predictions start from the real tick. */
function exact12(f){
 let p=P,b=glide.exact;if(!b)return f();
 let shown=spot12(p);put12(p,b);
 try{return f()}finally{put12(p,shown)}
}
// Patrols think 20 times a second. They are drawn on the way between two thoughts, by the same rule.
function guard12(g,ticks){
 let w=g.was;if(!w)return g;
 let f=clamp((ticks%6+glide.share)/6);
 return {...g,x:mix(w.x,g.x,f),z:mix(w.z,g.z,f),angle:g.angle-angle10(g.angle-w.angle)*(1-f),phase:mix(w.phase,g.phase,f)}
}
