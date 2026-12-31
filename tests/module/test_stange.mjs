// Schwungstangen: greifen, Schwung holen, loslassen. Und Markisen, die einen Sturz auffangen.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;const key13=(a,b,c)=>b;" + BLICK };
const BUEHNE = { text: `
 let laut=[];const buehne=()=>{events=k=>laut.push(k);saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null;return m};
 const steh=(x,z,dx,dz,v,mehr={})=>{const g=townSurface(x,z,100);P={...blank(),x,s:-z,y:g.y,wallT:0,ground:true,safe:[x,g.y,-z],surface:g.type,face:Math.atan2(dx,dz),...mehr};P.vx=dx*v;P.v=-dz*v;bag.hp=100;return P};
 // Laeuft los, springt bei ab, laesst an der Stange beim Winkel los los.
 const flug=(x,z,dx,dz,v,ab,los=.45)=>{steh(x,z,dx,dz,v);let k=0,spr=false,griff=0;for(;k<1200;k++){let j=false;if(!P.mode&&P.ground&&!spr&&(dx?(P.x-ab)*dx:(-P.s-ab)*dz)>0){j=true;spr=true}if(P.mode==='bar'){griff=1;j=P.bar.a>los&&P.bar.w>0&&P.age>.1}
   exploreStep({x:dx,z:-dz,sprint:v>6,jump:j,hold:true});if(spr&&P.ground&&(griff||k>240)&&!P.mode)break}return {griff,ort:P.surface,hp:bag.hp,haus:townSurface(P.x,-P.s,P.y+.2)?.house?.id}};
 // Haengt ruhig an einer Stange.
 const haeng=(b,side=1,a=0,w=0)=>{P={...blank(),wallT:0,ground:false,safe:[0,0,0]};bag.hp=100;const q={b,u:b.len/2,side,a,w,wait:0,x:0,y:0,z:0};action('bar',1,0,0,0);P.bar=q;P.age=1;const [x,y,z]=barAt17(q);Object.assign(P,{x,y,s:-z,face:Math.atan2(b.az*side,-b.ax*side)});return q};` };

test('Stangen: von Dach zu Dach im Lauf und im Sprint, in beide Richtungen, die Landung tut nicht weh', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  // Seit R27 kostet ein Sturz im freien Spiel bis 14 m/s nichts. Darum zaehlt hier der Aufprall selbst: unter 12,2 m/s tut er auch im Zeitlauf nicht weh.
  const m=buehne(),aus={},sturz=hardFall;let spaet=0,hart=0,max17=0;hardFall=(v,...r)=>{hart=max(hart,v);return sturz(v,...r)};
  const heil=(r,wo)=>{assert.equal(r.hp,100,wo+' tut weh');assert(hart<12.2,wo+' prallt mit '+hart+' m/s auf');max17=max(max17,hart)};assert.equal(bars17.length,6);
  for(const [name,x,z,s,kante,ziel] of [['Kiosk-Wohnhaus',-118,84,1,91,144],['Wohnhaus-Kiosk',-118.2,107,-1,99.3,143],['Gelato-Kiosk',-119.5,60,1,65.9,143],['Kiosk-Gelato',-118.3,82,-1,74.6,142]])for(const v of [5.35,8.9]){
   const gut=[];for(let q=0;q<=2.4;q+=.2){hart=0;const r=flug(x,z,0,s,v,kante-s*q);if(r.griff){assert.equal(r.haus,ziel,name+' '+v+' ab '+q.toFixed(1)+' landet auf '+r.ort);heil(r,name+' '+v+' ab '+q.toFixed(1));gut.push(+q.toFixed(1))}}
   // Auch wer spaeter loslaesst und hoeher fliegt, landet heil auf einem Dach.
   for(const los of [.7,.95])for(const q of gut.slice(0,3)){hart=0;const r=flug(x,z,0,s,v,kante-s*q,los);heil(r,name+' '+v+' bei '+los);assert.equal(r.ort,'Dach',name+' '+v+' bei '+los+' faellt daneben');spaet++}
   aus[name+' '+v]=gut.length;assert(gut.length>=(v>6?3:2),name+' '+v+' Fenster nur '+gut)
  }
  assert(max17>0,'kein Aufprall gemessen');return {...aus,spaet,aufprall:+max17.toFixed(1)}
 }, VOR)));
});

test('Stangen: vier in einer Reihe auf dem Sportplatz tragen von einer zur naechsten', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),kette=(v,los,ab)=>{steh(238,-238.3,1,0,v);let spr=false;const seen=[];for(let k=0;k<1600;k++){let j=false;if(P.ground&&!spr&&P.x>ab)j=spr=true;if(P.mode==='bar'){if(P.bar.b.i!==seen.at(-1))seen.push(P.bar.b.i);j=P.bar.a>los&&P.bar.w>0&&P.age>.1}exploreStep({x:1,jump:j,hold:true,sprint:v>6});if(spr&&P.ground&&seen.length||k>300&&!seen.length)break}assert.equal(bag.hp,100);return seen.length};
 // Der Moment des Loslassens darf weit streuen. Im Lauf reicht jeder, im Sprint fast jeder.
 let sprint=0,n=0;for(const los of [.36,.5,.65,.8,.95])for(const ab of [240.2,240.6,241]){assert.equal(kette(5.35,los,ab),4,'im Lauf ab '+ab+' bei '+los);n++;if(kette(8.9,los,ab)===4)sprint++}
 assert(sprint/n>=.7,'im Sprint nur '+sprint+' von '+n)
}, VOR));

test('Stangen: ein echtes Pendel, Schwung holen hat ein Ende, ohne Eingabe bleibt der Koerper am Kreis', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),b=bars17[2],o=swing17;
 // Reine Schwerkraft: die Energie bleibt.
 {const q=haeng(b,1,.6,0),E=()=>q.w*q.w/2+o.pull/o.middle*(1-cos(q.a)),e=E(),alt=o.push;o.push=0;let lo=9,hi=0;for(let k=0;k<1200;k++){exploreStep({});lo=min(lo,E());hi=max(hi,E())}o.push=alt;assert(hi/e<1.02&&lo/e>.98,'Energie '+lo/e+' bis '+hi/e)}
 // Aus dem Stand holt der Stick Schwung bis zur Grenze, zurueck bremst.
 {const q=haeng(b,1);let top=0,zeit=0;for(let k=0;k<1800;k++){exploreStep({x:b.az});top=max(top,abs(q.a));if(!zeit&&q.a>.9)zeit=k*H;const [x,y,z]=barAt17(q);assert(hypot(P.x-x,P.y-y,-P.s-z)<.01,'neben dem Kreis')}assert(top>1.2&&top<1.45,'Ausschlag '+top);assert(zeit&&zeit<4,'braucht '+zeit+' s');for(let k=0;k<1200;k++)exploreStep({x:-b.az});assert(abs(q.a)<.25,'bremst nicht '+q.a)}
 // Ausgelassen wird mit dem Schwung des Augenblicks: vorn hoch und weit, hinten zurueck, Tief faellt ohne Stoss.
 {const wurf=(a,w,i={jump:true})=>{const q=haeng(b,1,a,w);let k=0;for(;k<200&&P.mode==='bar';k++)exploreStep(k?{hold:true}:{...i,hold:true});return [P.vx*b.az,P.vy,k*H]};
  const vorn=wurf(.6,3.5);assert(vorn[0]>4&&vorn[1]>4&&vorn[2]<.02,'vorn '+vorn);const hinten=wurf(-.3,-3);assert(hinten[0]<-3,'hinten '+hinten);
  // Zu frueh gedrueckt: die Haende warten, bis der Schwung traegt.
  const frueh=wurf(-.5,4.2);assert(frueh[2]>.1&&frueh[2]<.6&&frueh[1]>4,'zu frueh '+frueh);const tief=wurf(.6,3.5,{low:true});assert(tief[1]<vorn[1]-2,'Tief stoesst ab')}
}, VOR));

test('Stangen: kein Griff im Zeitlauf, vom Boden und gleich nach dem Loslassen, die Hinweise stimmen', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),b=bars17[2],x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2,sprung=mehr=>{steh(x-1.5,z,1,0,0,mehr);for(let k=0;k<100&&P.mode!=='bar';k++)exploreStep({x:1,jump:k===3,hold:true});return P.mode};
 assert.equal(sprung({}),'bar');assert.notEqual(sprung({race:{}}),'bar');steh(x,z,1,0,0);for(let k=0;k<60;k++)exploreStep({});assert.equal(P.mode,'','greift vom Boden aus');assert.match(ways17(P),/Stange/);
 haeng(b,1,0,0);assert.match(ways17(P),/Richtung halten/);P.bar.a=.6;P.bar.w=2;assert.match(ways17(P),/loslassen/);
 haeng(b,1,0,0);exploreStep({low:true});assert.equal(P.mode,'');for(let k=0;k<20;k++){exploreStep({});assert.equal(P.mode,'','greift sofort wieder')}
 // Die Pfosten sind feste Hindernisse.
 for(const b of bars17)for(const [x,z] of [[b.x0,b.z0],[b.x1,b.z1]])assert(blockTown(x,z,m.ground(x,z)+.1,1.5,.2),'Pfosten ohne Koerper');
 // Keine Runde einer Wache fuehrt gegen einen Pfosten.
 for(const p of posts14)for(const g of p.guards()){const weg=g.points||g.route||[[g.ax,g.az],[g.bx,g.bz]];for(let i=1;i<weg.length;i++)for(let u=0;u<=1;u+=.02){const X=mix(weg[i-1][0],weg[i][0],u),Z=mix(weg[i-1][1],weg[i][1],u);for(const b of bars17)for(const [x,z] of [[b.x0,b.z0],[b.x1,b.z1]])assert(hypot(X-x,Z-z)>.45,p.key+' '+g.role+' laeuft gegen '+b.name)}}
}, VOR));

test('Stangen: beide Haende bleiben an der Stange, bei jedem Winkel und in beide Richtungen', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne(),h=writer();let weit=0,n=0;
  for(const b of [bars17[0],bars17[3]])for(const side of [1,-1])for(let a=-1.3;a<=1.3;a+=.2)for(const w of [-4,0,4]){
   haeng(b,side,a,w);n++;h.root.position.set(P.x,P.y,-P.s);h.root.rotation.set(0,P.face,0);h.pose('bar',0,1,0);barPose17(h,P);h.root.updateMatrixWorld(true);
   for(const s of ['L','R']){const p=h.root.getObjectByName('S_HAND_'+s).localToWorld(V(0,-.032,0)),u=(p.x-b.x0)*b.ax+(p.z-b.z0)*b.az;weit=max(weit,hypot(p.x-b.x0-b.ax*u,p.y-b.y,p.z-b.z0-b.az*u))}
  }
  assert(n>100&&weit<.08,'Hand '+weit.toFixed(3)+' m neben der Stange');return {weit:+weit.toFixed(3)}
 }, VOR)));
});

test('Markisen: werfen immer gleich hoch zurueck, mit Sprung hoeher, Tief bleibt liegen, kein Sturz tut weh', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne(),hoehen=new Set();assert(cloths17.length>=12);
  const fall=(c,dy,i)=>{const y=clothY17(c,c.x);P={...blank(),x:c.x,s:-c.z,y:y+dy,wallT:0,ground:false,safe:[c.x,c.h.Y,-c.z],surface:'Dach'};bag.hp=100;let top=0,k=0;for(;k<480;k++){exploreStep(i(k));if(P.bounced17)top=max(top,P.y-y);if(P.bounced17>1||P.ground)break}return [top,bag.hp,P.surface]};
  for(const c of cloths17){
   const u=townSurface(c.x,c.z,c.h.Y+1.3);assert(u&&clothY17(c,c.x)-u.y>2.3,'zu tief ueber dem Boden');assert(!blockTown(c.x,c.z,u.y,1.89),'darunter kein Platz');
   const a=fall(c,3,()=>({})),b=fall(c,9,()=>({}));assert(a[1]===100&&b[1]===100,'tut weh');assert(abs(a[0]-b[0])<.02,'haengt von der Fallhoehe ab');hoehen.add(a[0].toFixed(1));
   const s=fall(c,6,()=>({hold:true}));assert(s[0]>a[0]+1,'Sprung bringt nichts');
   const l=fall(c,6,()=>({low:true}));assert(l[0]===0&&l[2]==='Markise'&&l[1]===100,'Tief '+l);assert(loud10(P)<=2,'Tuch klingt wie Pflaster '+loud10(P));
   // Unter dem Tuch kommt niemand durch: weder im Sprung noch kletternd.
   yaw=-c.n*PI/2;P={...blank(),x:c.wall+c.n*.9,s:-c.z,wallT:0,ground:true,surface:'Weg'};P.y=townSurface(P.x,c.z,c.h.Y+1.3).y;P.safe=[P.x,P.y,P.s];let hoch=0;for(let k=0;k<240;k++){exploreStep({x:-c.n,jump:k%40===5,hold:true});hoch=max(hoch,P.y-c.h.Y);assert.notEqual(P.mode,'climb')}assert(hoch<1.6,'durch das Tuch '+hoch)
  }
  {const c=cloths17[0];P={...blank(),x:c.x,s:-c.z,y:clothY17(c,c.x)+3,wallT:0,ground:false,safe:[c.x,c.h.Y,-c.z],race:{}};for(let k=0;k<200&&!P.ground;k++)exploreStep({});assert(P.ground&&!P.bounced17,'wirft im Zeitlauf')}
  assert.equal(hoehen.size,1);return {anzahl:cloths17.length,hoehe:[...hoehen][0]}
 }, VOR)));
});

test('Markisen: ein Sprung im letzten Moment reicht, vom hohen Sprung geht es aufs Dach', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),c=cloths17[0],y=clothY17(c,c.x);
 const drueck=vor=>{P={...blank(),x:c.x,s:-c.z,y:y+5,wallT:0,ground:false,safe:[c.x,0,-c.z]};let k=0,an=Math.round((Math.sqrt(10/23.5)-vor)*120);for(;k<200&&!P.bounced17;k++)exploreStep({jump:k===an});return P.vy};
 assert(drueck(.1)>cloth17.high-.3);assert(drueck(.6)<cloth17.low+.1,'jeder fruehe Tipp zaehlt');
 // Nach dem Wurf zur Wand halten: die Haende finden die Traufe.
 P={...blank(),x:c.x,s:-c.z,y:y+5,wallT:0,ground:false,safe:[c.x,0,-c.z]};bag.hp=100;let oben=false;for(let k=0;k<600&&!oben;k++){exploreStep({x:P.bounced17?-c.n:0,hold:true});oben=P.ground&&P.surface==='Dach'}assert(oben,'nicht aufs Dach: '+[P.mode,P.surface,P.y-y])
}, VOR));

test('Stangen: wer in der Luft Tief haelt, will landen und haengt nicht an der Stange, Leise laufen zaehlt nicht dazu', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne(),b=bars17[3],[mx,mz]=[(b.x0+b.x1)/2,(b.z0+b.z1)/2],faellt=i=>{P={...blank(),x:mx,s:-mz,y:b.y-swing17.arm+.6,vy:-2,wallT:0,ground:false,safe:[mx,b.y,-mz],face:Math.atan2(b.az,-b.ax)};for(let k=0;k<30&&!P.mode;k++)exploreStep(i);return P.mode};
 assert.equal(faellt({}),'bar');assert.equal(faellt({low:true}),'');assert.equal(faellt({low:true,softLow:true}),'bar')
}, VOR));

test('Stangen: ein Neuanfang mitten im Schwung laesst die Kamera nicht daneben stehen', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne();haeng(bars17[3],1,.9,0);for(let k=0;k<60;k++)barView17(V(P.x,P.y,-P.s),1/60);const f=V(P.x,P.y,-P.s);barView17(f,1/60);assert(f.distanceTo(V(P.x,P.y,-P.s))>.3,'folgt nicht der Stange');
 steh(-120,95,0,1,0);const g=V(P.x,P.y,-P.s);barView17(g,1/60);assert(g.distanceTo(V(P.x,P.y,-P.s))<1e-9,'steht daneben')
}, VOR));
