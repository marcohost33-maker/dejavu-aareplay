// Vier Drahtseile: greifen, fahren, loslassen. Freiraum und Haende werden gemessen, nicht geschaetzt.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK };

test('Drahtseile: Griff aus Stand, Lauf und Sprint, freie Fahrt, sichere Landung', t => {
 t.diagnostic(JSON.stringify(rechne(MIT, () => {
  events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null;const bericht={};assert.equal(cables16.length,4);
  for(const w of cables16){
   for(let d=glide16.free;d<w.len-glide16.free;d+=.2){const x=w.a[0]+w.dx*d,z=w.a[2]+w.dz*d,y=lineY16(w,d)-glide16.drop-glide16.grip;assert(!blockTown(x,z,y,1.9,.3),w.name+' streift bei '+d.toFixed(0));assert(y-(townSurface(x,z,100)?.y??river16.top)>.5,w.name+' schleift bei '+d.toFixed(0))}
   for(let d=1;d<w.len;d+=1)assert(lineY16(w,d)<=lineY16(w,d-1)+.03||d>w.len*.7,'steigt schon bei '+d);
   for(const [art,ab,wann] of [['Stand',.45,0],['Stand',.7,0],['Lauf',1.8,0],['Lauf',1.8,.1],['Sprint',1.6,0],['Sprint',2.6,0],['Sprint',2.6,.1]]){
    const X=w.a[0]-w.dx*ab,Z=w.a[2]-w.dz*ab,g=townSurface(X,Z,w.a[1]+1);if(!g||g.y<w.a[1]-2)continue;
    P={...blank(),x:X,s:-Z,y:g.y,wallT:0,ground:true,safe:[X,g.y,-Z],surface:g.type,face:Math.atan2(w.dx,w.dz)};bag.hp=100;const p=P,f=art!=='Stand',an=art==='Sprint'?8.9:f?5.3:0;p.vx=w.dx*an;p.v=-w.dz*an;let k=0;
    for(;k<240&&p.mode!=='wire';k++)exploreStep({x:f?w.dx:0,z:f?-w.dz:0,sprint:art==='Sprint',jump:k===Math.round(wann*120)});assert.equal(p.mode,'wire',w.name+' '+art+' '+ab);
    let v=0,fahrt=0;while(P===p&&p.mode==='wire'){exploreStep({});v=max(v,p.cable?.v||0);fahrt+=H;assert(fahrt<20,'steht am Seil')}
    assert.equal(p.ride16,w.name,'Fahrt zaehlt nicht');
    for(k=0;k<400&&P===p&&!p.ground&&p.mode!=='swim';k++)exploreStep({});assert(P===p&&(p.ground||p.mode==='swim'),w.name+' ohne Landung');assert.equal(bag.hp,100,w.name+' tut weh');
    assert(v>9&&v<17,w.name+' '+v);bericht[w.name]=[+fahrt.toFixed(1),+v.toFixed(1),p.mode||p.surface]
   }
  }
  return bericht
 }, VOR)));
});

test('Drahtseile: Sprung laesst mit Schwung los, Tief laesst fallen, im Zeitlauf und mit dem Ruecken zum Seil kein Griff', () => rechne(MIT, () => {
 events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null;const w=cables16[0];
 const start=(mehr={})=>{const X=w.a[0]-w.dx*.5,Z=w.a[2]-w.dz*.5,g=townSurface(X,Z,w.a[1]+1);P={...blank(),x:X,s:-Z,y:g.y,wallT:0,ground:true,safe:[X,g.y,-Z],surface:g.type,face:Math.atan2(w.dx,w.dz),...mehr};for(let k=0;k<90&&P.mode!=='wire';k++)exploreStep({jump:k<2});return P};
 let p=start();assert.equal(p.mode,'wire');exploreStep({jump:true});assert.equal(p.mode,'wire','der zweite Tipp gilt noch dem Griff');for(let k=0;k<240;k++)exploreStep({});const v=p.cable.v;exploreStep({jump:true});assert.equal(p.mode,'');assert(p.vy>4&&hypot(p.vx,p.v)>v*.9,'kein Schwung');for(let k=0;k<20;k++){exploreStep({jump:true});assert.notEqual(p.mode,'wire','greift sofort wieder')}
 p=start();for(let k=0;k<240;k++)exploreStep({});exploreStep({low:true});assert.equal(p.mode,'');assert(p.vy<=0);
 assert.notEqual(start({race:true}).mode,'wire','im Zeitlauf');assert.notEqual(start({face:Math.atan2(w.dx,w.dz)+PI}).mode,'wire','mit dem Ruecken')
}, VOR));

test('Drahtseile: beide Haende liegen am Griff und nicht im Kopf', t => {
 t.diagnostic(JSON.stringify(rechne(MIT, () => {
  events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null;const h=writer();let weit=0,n=0;
  for(const w of cables16){
   const X=w.a[0]-w.dx*.5,Z=w.a[2]-w.dz*.5,g=townSurface(X,Z,w.a[1]+1);P={...blank(),x:X,s:-Z,y:g.y,wallT:0,ground:true,safe:[X,g.y,-Z],surface:g.type,face:Math.atan2(w.dx,w.dz)};
   for(let k=0;k<2400;k++){
    exploreStep({jump:k<1});if(k>90&&P.mode!=='wire')break;if(P.mode!=='wire'||P.age<.8||k%15)continue;n++;
    h.root.position.set(P.x,P.y,-P.s);h.root.rotation.set(0,P.face,0);h.pose('wire',P.phase,1,1/60);wirePose16(h,P);h.root.updateMatrixWorld(true);
    // Der Buegel haengt am Seil, die Figur an ihm: der Griff liegt genau so weit unter dem Seil wie gezeichnet.
    assert(abs(lineY16(w,P.cable.d)-glide16.drop-(P.y+glide16.grip))<.02,'Buegel und Figur trennen sich');
    for(const a of ['L','R']){const q=h.root.worldToLocal(h.root.getObjectByName('S_HAND_'+a).localToWorld(V(0,-.032,0)));weit=max(weit,hypot(abs(q.x)-glide16.wide,q.y-glide16.grip,q.z-.03));assert(abs(q.x)>.3,'Hand im Kopf')}
   }
  }
  assert(n>100&&weit<.03,'Hand '+weit.toFixed(3)+' m neben dem Griff, '+n);
  return {weit:+weit.toFixed(3)}
 }, VOR)));
});

test('Drahtseile: wo der Hinweis zum Sprung raet, greift ein Sprung aus dem Stand', t => {
 const r=rechne(MIT, () => {
  events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null;const aus={ja:0,daneben:0,fern:0};
  for(const w of cables16)for(const f of [0,.8,-.8,PI])for(let a=-3.3;a<=3.3;a+=.55)for(let b=-3.3;b<=3.3;b+=.55){
   const x=w.a[0]+a,z=w.a[2]+b,g=townSurface(x,z,w.a[1]+1);if(!g||blockTown(x,z,g.y,1.9))continue;
   P={...blank(),x,s:-z,y:g.y,wallT:0,ground:true,safe:[x,g.y,-z],surface:g.type,face:Math.atan2(w.dx,w.dz)+f};if(!startWire16(P))continue;if(!underWire16(P)){aus.fern++;continue}
   aus.ja++;for(let k=0;k<130&&!P.mode;k++)exploreStep({jump:k<1,hold:true});if(P.mode!=='wire')aus.daneben++
  }
  assert(aus.ja>60&&aus.fern>200,'zu wenige Stellen '+JSON.stringify(aus));assert.equal(aus.daneben,0,aus.daneben+' von '+aus.ja+' greifen nicht');return aus
 }, VOR);
 t.diagnostic(JSON.stringify(r))
});
