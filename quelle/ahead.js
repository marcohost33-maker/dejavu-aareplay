// The city ahead of time. While the menu is open it is built in slices of a few milliseconds, so entering it no longer
// freezes the picture. Who is quicker sees how far it is. Nothing of the saved game is read here, that happens on entering.
let ahead14=null;
// How long that took, for the device test: all of it, and the longest single step, which is what somebody feels.
const built15={ms:0,long:0};
// How many steps there are, for the progress only. A test counts along.
const steps14=422;
function* works14(){
 const t=yield* banksSteps14(scene);
 // Index, houses in the way and textures need the city under its usual name, for the length of one step.
 const under=fn=>{const old=town;town=t;try{return fn()}finally{town=old}};
 under(()=>townIndex(t.map));yield;
 for(const it=setupPipes17();!under(()=>it.next().done);)yield;
 t.root.updateWorldMatrix(true,true);
 for(const list of parts14(t.root.children,60)){under(()=>{for(const o of list)own13(o)});yield}
 const done=new Set();
 for(const list of parts14(t.root.children,60)){for(const o of list)upload13(o,done);yield}
 return t
}
function* parts14(list,n){const all=[...list];for(let i=0;i<all.length;i+=n)yield all.slice(i,i+n)}
/** Works for some milliseconds. True once the city stands. */
function slice14(ms){
 if(!ahead14)built15.ms=built15.long=0;
 const a=ahead14??={it:works14(),n:0,town:null};let now=performance.now();const end=now+ms;
 while(!a.town){const r=a.it.next(),was=now;now=performance.now();built15.ms+=now-was;built15.long=max(built15.long,now-was);a.n++;if(r.done)a.town=r.value;if(now>=end)break}
 return !!a.town
}
/** The finished city, or the rest of the work at once. */
function take14(){
 try{slice14(Infinity)}catch(e){drop14();throw e}
 const t=ahead14.town;ahead14=null;return t
}
function drop14(){ahead14=null;scene.getObjectByName('Aare')?.removeFromParent()}
/** Beside the menu and its windows. Never while something moves in the picture, and not in a hidden tab. */
function idle14(){
 if(town||ahead14?.town)return;
 let pause=9;
 if(document.hidden||!world||['game','studio','sketch','place'].includes(mode))pause=400;
 else try{slice14(8)}catch{drop14();return}
 setTimeout(idle14,pause)
}
/** Somebody wants in already: longer slices, and the button counts along. Who opens something else meanwhile has changed
 * their mind: the rest is built beside the menu again, and nobody is thrown into the city later. */
function hurry14(show,enter,quit,where='home'){
 if(mode!==where){quit();return}
 let ready=!!town;
 if(!ready)try{ready=slice14(30)}catch{drop14();ready=true}// then entering tries once more in one go
 if(ready){enter();return}
 show(min(99,Math.floor(100*ahead14.n/steps14)));setTimeout(()=>hurry14(show,enter,quit,where),0)
}
