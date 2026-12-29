// The chase. A full display used to end the run on the spot. Now the patrol runs after the figure, and only an arm's length catches.
// It is faster than a jog and slower than a sprint, it cannot climb, jump or swim, and it knows nothing but what it sees and hears.
// shock: the moment before it starts. lose: seconds without sight until it gives up. grab: how close it has to come.
// view, half, turn: a patrol that runs looks further, wider and turns quicker. join: pace of the one that was called.
const chase16={shock:.6,speed:5.8,lose:4.5,grab:1.15,view:1.5,half:1.2,turn:6.2,join:3.3,reach:44};
/** Every thought of the patrols. Returns the one that has caught the figure. */
function hunt16(n,dt){
 const c=chase16,sure=n.guards.filter(g=>g.level>=1&&!g.hunt);
 if(sure.length&&!n.hunt){
  n.hunt={t:0,gap:0};n.spotted=(n.spotted||0)+1;say(sure[0].role+' · Halt! Häng sie ab',1.7);events('spot')
 }
 for(const g of sure)Object.assign(g,{hunt:true,shock:c.shock,order:null,call:null,way:null,look:null,for12:null,path:g.path||[],far:900,budget:999,gap17:0});
 const h=n.hunt;if(!h)return null;
 const team=n.guards.filter(g=>g.hunt);
 h.t+=dt;h.gap=team.some(g=>g.seen)?0:h.gap+dt;
 for(const g of team){
  g.shock=max(0,g.shock-dt);g.gap17=g.seen?0:(g.gap17??0)+dt;g.level=1-.5*h.gap/c.lose;g.watch=max(g.watch,2);g.budget=999;
  if(!g.shock&&g.seen&&hypot(P.x-g.x,-P.s-g.z)<c.grab&&abs(P.y-town.map.ground(g.x,g.z))<1.25)return g
 }
 if(h.gap<c.lose-1e-6)return null;
 // Shaken off. They search the corners around the last trace, each its own, and go back to their rounds.
 const crew=split17(n);
 n.hunt=null;n.shaken=(n.shaken||0)+1;say('Abgeschüttelt! · '+(crew>1?'Sie suchen jetzt getrennt':'Bleib noch ausser Sicht'),2);events('free');return null
}
/** What the patrols still do at the end of a run or a caught figure: nothing. */
function calm16(n){n.hunt=null;for(const g of n.guards)g.hunt=false}
/** Metres per second of a patrol that follows a trace. */
const pace16=g=>g.hunt?g.shock?0:chase16.speed:night?.hunt&&g.order?chase16.join:g.order?.seek?seek17.speed:g.seen?1.92:1.28;
const flee16=n=>n.guards.some(g=>g.hunt&&g.seen)?'Weg hier! · Um die Ecke, über Mauern, aufs Dach':'Ausser Sicht bleiben · noch '+Math.ceil(chase16.lose-n.hunt.gap)+' s';
