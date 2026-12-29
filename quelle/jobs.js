// The night jobs. Each one is a list of steps: a person to meet, or spots to reach in any order.
// roof: only from the top of the house. Everything else is reached on foot, in the street or in a room.
const nia14={x:-128.6,z:83},leo14={x:-110.1,z:58};
const posts14=[
 {key:'post',title:'Nachtpost',note:'Leise über Kioskdach und Mauern',goal:45,bench:true,nia:nia14,leo:leo14,start:null,check:{x:-126.415,z:80.2},guards:()=>officers10(),
  steps:[{who:'Nia',spots:[jobs10[0]],tip:'Zur pinken Kurierin',done:()=>'Nia  ·  Hol die Mappe vom Kioskdach!'},
   {thing:'mappe',spots:[{...jobs10[1],roof:true,near:1.97}],tip:'Zur Kioskwand + Sprung',done:()=>assist11?'Mappe dabei · Die Linie zeigt Nias Weg':'Mappe dabei · Bring sie zu Leo'},
   {who:'Leo',spots:[jobs10[2]],tip:'Leise zu Leo bei Gelato'}],
  brief:[['Nia','Am Kiosk die Kurierin in Pink treffen.'],['Dach','Zur Fassade laufen, springen und vorwärts halten. Die Mappe liegt auf dem First.'],['Leo','Zum grünen Ziel bei Gelato. Vor der Landung Tief oder C drücken. Im Sprint mit Sprung über die Bank und die Gartenmauer.']],
  end:['Bei Leo angekommen','Leo hängt die Skizzen bei Gelato aus.']},
 {key:'farben',title:'Farbrunde',note:'Drei Dosen, Reihenfolge frei',goal:90,nia:nia14,leo:leo14,start:{x:-111.6,z:54.4,yaw:-2.75,pitch:.24,face:.4},check:{x:-111.6,z:54.4},
  guards:()=>[tour14('Security',[[-126.2,72.6],[-126.2,97.4],[-108,97.4],[-108,72.6]],true,10.8,.86),tour14('Polizei',[[-139,130.4],[-106.5,129.6]],false,12,.89)],
  steps:[{who:'Leo',spots:[{...leo14,name:'Leo'}],tip:'Zu Leo mit der grünen Jacke',done:()=>'Leo  ·  Nia braucht meine drei Dosen!'},
   {thing:'dose',spots:[{x:-119.9,z:58,name:'Gelato-Dach',roof:true,tip:'An der Fassade hoch, auf den First'},{x:-117.65,z:107.4,name:'Wohnhaus',tip:'Durch die offene Tür, Seite Uferweg'},{x:-124.2,z:147,name:'Gässchen',tip:'Zwischen die zwei Giebel'}],tip:'Drei Dosen, Reihenfolge frei',done:left=>left?'Dose dabei · Noch '+left:'Alle Dosen dabei · Zu Nia am Kiosk'},
   {who:'Nia',spots:[{...nia14,name:'Nia'}],tip:'Zu Nia am Kiosk'}],
  brief:[['Leo','Bei Gelato die grüne Jacke treffen.'],['Dosen','Auf dem Gelato-Dach, im Wohnhaus und im Gässchen zwischen den zwei Giebeln. Fang an, wo gerade niemand schaut.'],['Nia','Mit allen drei Dosen zum Kiosk.']],
  end:['Alle Farben bei Nia','Nia mischt daraus den Himmel für das nächste Bild.']},
 {key:'dach',title:'Dachpost',note:'Vier Briefkästen gegen die Uhr',goal:90,nia:nia14,leo:leo14,start:null,check:{x:-131.5,z:85.5},
  guards:()=>[tour14('Security',[[-139,130.4],[-106.5,129.6]],false,10.8,.86),patrol10('Polizei',-105.8,63,-105.8,73,12,.89)],
  steps:[{who:'Nia',spots:[{...nia14,name:'Nia'}],tip:'Zur pinken Kurierin',done:()=>'Nia  ·  Vier Dächer, dann zu Leo. Los!'},
   {thing:'kasten',spots:[{x:-150,z:117.4,name:'Hofdach',roof:true,tip:'Das breite Dach im Westen'}],tip:'Das breite Dach im Westen',done:()=>'Eingeworfen · Weiter zum Doppelgiebel'},
   {thing:'kasten',spots:[{x:-130.43,z:149,name:'Linker Giebel',roof:true,tip:'Auf den langen First'}],tip:'Auf den langen First',done:()=>'Eingeworfen · Spring übers Gässchen!'},
   {thing:'kasten',spots:[{x:-116.03,z:145,name:'Rechter Giebel',roof:true,tip:'Mit Anlauf übers Gässchen'}],tip:'Mit Anlauf übers Gässchen',done:()=>'Eingeworfen · Zurück zum Kiosk'},
   {thing:'kasten',spots:[{x:-118.04,z:83,name:'Kioskdach',roof:true,tip:'An der Kioskwand hoch'}],tip:'An der Kioskwand hoch',done:()=>'Letzter Kasten · Schnell zu Leo'},
   {who:'Leo',spots:[{...leo14,name:'Leo'}],tip:'Zu Leo bei Gelato'}],
  brief:[['Nia','Vier Briefe am Kiosk abholen.'],['Dächer','Hof, linker Giebel, rechter Giebel, Kiosk. Die gelben Kästen stehen auf dem First. Übers Gässchen geht es mit Anlauf.'],['Leo','Die Quittung nach Gelato bringen. Die Uhr läuft ab dem Start.']],
  end:['Alle Briefe zugestellt','Leo stempelt die Quittung. So schnell war noch niemand.']}
];
/** The job of a run. Runs without a name are the first one. */
const post14=(n=night)=>posts14.find(p=>p.key===n?.post)||posts14[0];
/** What is still open in the current step. */
const open14=(n=night)=>post14(n).steps[n.step].spots.filter((_,i)=>!((n.got||0)>>i&1));
/** The nearest open spot. The straight line decides, height counts double. */
function next14(n=night){
 const p=P,h=q=>hypot(q.x-p.x,q.z+p.s)+(q.roof&&p.surface!=='Dach'?4:0);
 return open14(n).reduce((a,b)=>h(b)<h(a)?b:a)
}
/** The surface of a spot: the top of the roof, or the floor in the street or in a room. */
const base14=q=>townSurface(q.x,q.z,q.roof?100:town.map.ground(q.x,q.z)+1.2);
function there14(q){
 if(hypot(P.x-q.x,-P.s-q.z)>(q.near||2.15))return false;
 return q.roof?P.surface==='Dach':abs(P.y-base14(q).y)<.7
}
/** One tick of the current step. Returns true when the job is finished. */
function advance14(n){
 const steps=post14(n).steps,step=steps[n.step],i=step.spots.findIndex((q,i)=>!((n.got||0)>>i&1)&&there14(q));
 if(i<0)return false;
 const q=step.spots[i];n.got=(n.got||0)|1<<i;
 // People stand in the street, where a patrol may see the figure at once. Only finds are places to come back to.
 if(step.thing)n.check=q;

 const left=open14(n).length;
 if(!left){if(n.step===steps.length-1)return true;n.step++;n.got=0}
 say(step.done(left),step.who?2.4:1.6);return false
}

// Patrols that know more than one street. loop: round and round, otherwise there and back.
function tour14(role,points,loop,range,half){
 const [[x,z],[X,Z]]=points,g=patrol10(role,x,z,X,Z,range,half);
 g.tour=points.map(([x,z])=>({x,z}));g.at=1;g.loop=loop;return g
}
/** Where a patrol is heading on its round. */
const goal14=g=>g.tour?g.tour[g.at]:g.side>0?{x:g.bx,z:g.bz}:{x:g.ax,z:g.az};
/** Reached, or blocked: on to the next corner, or back. */
function turn14g(g,blocked=false){
 if(!g.tour){g.side*=-1;return}
 if(blocked)g.side*=-1;
 const n=g.tour.length;
 if(!g.loop&&(g.at+g.side<0||g.at+g.side>=n))g.side*=-1;
 g.at=(g.at+g.side+n)%n
}

/**
 * Patrols call each other. What keeps it fair:
 * the call takes a moment and is seen and heard, and the caller stands still meanwhile. Out of sight in time, and nothing
 * happens. The caller grows exactly as sure as without a call, so careless runs gain nothing and quiet ones lose nothing. The other one walks to the place of the last sight and knows nothing newer. It does not call on, sees no
 * further than before, and goes back to its round. Between two calls there is always a pause.
 */
const call14={from:.25,takes:.8,gap:.2,pause:16,broken:4,reach:34,walk:18,wait:.7,look:2.4};
function radio14(n,dt){
 n.hush14=max(0,(n.hush14||0)-dt);
 for(const g of n.guards){
  const c=g.call;
  if(!c){
   if(n.hush14||!g.seen||g.level<call14.from||g.order||n.guards.some(o=>o.call))continue;
   const to=n.guards.findIndex(o=>o!==g&&!o.watch&&!o.path&&!o.order&&hypot(o.x-g.x,o.z-g.z)<call14.reach);
   if(to>=0)g.call={t:0,gap:0,to};
   continue
  }
  c.gap=g.seen?0:c.gap+dt;c.t+=dt;
  if(c.gap>call14.gap){g.call=null;n.hush14=call14.broken;n.broken=(n.broken||0)+1;say('Funkspruch abgebrochen',1.2);continue}
  if(c.t<call14.takes)continue;
  g.call=null;n.hush14=call14.pause;n.calls=(n.calls||0)+1;send14(n.guards[c.to],g.lastX,g.lastZ);
  say(g.role+' hat '+n.guards[c.to].role+' gerufen · Wechsle den Ort!',2)
 }
}
/** The other patrol sets off to the place it was told. */
function send14(g,x,z){
 g.order={x,z,wait:call14.wait};g.lastX=x;g.lastZ=z;g.path=[];g.far=true;g.budget=call14.walk;g.way=g.look=g.for12=null;
 g.watch=call14.wait+min(call14.walk,hypot(x-g.x,z-g.z)*1.25)/1.28+call14.look
}

// Best runs: the shortest time and up to three stars for each job. Saved like everything else, and part of the backup file.
// What could not be written counts as long as the page is open, and goes into a backup file.
const nightKey14='dv.aareplay.r14.night',nights14=Object.create(null),loose14=Object.create(null);
/** The better of two runs, star by star. */
const best14=(a,b)=>a&&b?[min(a[0],b[0]),a[1]|b[1]]:a||b;
const nightsOk14=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>posts14.some(p=>p.key===k)&&Array.isArray(v[k])&&v[k].length===2&&
 Number.isSafeInteger(v[k][0])&&v[k][0]>0&&v[k][0]<86400/H&&Number.isInteger(v[k][1])&&v[k][1]>=1&&v[k][1]<=7&&!!(v[k][1]&1));
function readNights14(){
 for(const k in nights14)delete nights14[k];
 const raw=rawSave(nightKey14);
 if(raw!==null)try{const v=JSON.parse(raw);if(!nightsOk14(v))throw Error('Format');Object.assign(nights14,v)}catch{rescue(nightKey14,raw)}
 for(const k in loose14)nights14[k]=best14(nights14[k],loose14[k])
}
/** Stars of a run: 1 delivered, 2 never caught, 4 within the time. */
const stars14=(p,ticks,caught)=>1|(caught?0:2)|(ticks*H<=p.goal?4:0);
/** Keeps the better of both runs. Another tab may have saved in the meantime, so read first. */
function keep14(p,ticks,stars){
 loose14[p.key]=best14(loose14[p.key],[ticks,stars]);readNights14();
 if(!mayWrite(nightKey14))return false;
 try{localStorage.setItem(nightKey14,JSON.stringify(nights14))}catch{return false}
 for(const k in loose14)delete loose14[k];
 return true
}
const row14=n=>[1,2,4].map(b=>n&b?'★':'☆').join('');
const count14=()=>posts14.reduce((n,p)=>n+bits(nights14[p.key]?.[1]||0),0);
