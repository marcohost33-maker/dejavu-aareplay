// The simulation keeps its 120 Hz ticks, the picture follows the display. Between two ticks the figure is drawn on the way
// from the last one to the current one, never ahead of it. Only draw() sees these places, no rule does.
const glide={p:null,at:null,share:1,exact:null};
const spot12=p=>[p.x,p.y,p.s,p.face,p.phase,p.t];
function put12(p,a){[p.x,p.y,p.s,p.face,p.phase,p.t]=a}
/** Call before every tick. */
function mark12(){glide.p=P;glide.at=spot12(P)}
/** left: simulated time still open, 0 to one tick. */
function between12(left,show){
 let p=P,a=glide.at,b=spot12(p),f=glide.share=clamp(left/H);
 // Respawn, map travel and new figures have no way in between.
 if(!a||glide.p!==p||hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>.5){show();return}
 let turn=Math.atan2(sin(b[3]-a[3]),cos(b[3]-a[3])),still=i=>b[i]<a[i]||b[i]-a[i]>.1;
 glide.exact=b;
 put12(p,[mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f),b[3]-turn*(1-f),still(4)?b[4]:mix(a[4],b[4],f),still(5)?b[5]:mix(a[5],b[5],f)]);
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
