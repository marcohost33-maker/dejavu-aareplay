// Ueberwinden mit Schwung: gemessen an allem, was in der Stadt bis Brusthoehe steht.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'trail', 'watch', 'vault', 'wire', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK };

test('Ueberwinden: fast alle Hindernisse, ohne Stillstand, ohne Beruehrung und mit dem Tempo von vorher', t => {
 t.diagnostic(JSON.stringify(rechne(MIT, () => {
  const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);const wege={},dauer=[],verlust=[];let alle=0,ja=0;
  // Zaehlt, was man ueberwinden kann: bis 1,2 m hoch und tief, davor und dahinter Platz. Tische mit Baenken davor sind zu tief.
  for(const o of map.tops.filter(o=>!['ast','tisch'].includes(o.kind)))for(const s of [-1,1])for(const quer of [0,1]){
   const w=quer?[-o.s,o.c]:[o.c,o.s],half=o.r||(quer?o.b:o.a),d=[-w[0]*s,-w[1]*s],X=o.x+w[0]*s*(half+1.1),Z=o.z+w[1]*s*(half+1.1),g=townSurface(X,Z,o.y+.3);
   if(!g||blockTown(X,Z,g.y,1.9)||o.y-g.y>1.2||o.y-g.y<.35||half>.6)continue;
   const at=t=>[o.x+w[0]*s*t,o.z+w[1]*s*t],[A,B]=at(-half-.85),b=townSurface(A,B,g.y+.35);if(!b||g.y-b.y>1||blockTown(A,B,b.y,1.9))continue;
   let frei=true;for(let t=half+1.1;t>-half-.85;t-=.1)if(blockTown(...at(t),g.y+1.2,.7,.2))frei=false;if(!frei)continue;alle++;
   P={...blank(),x:X,s:-Z,y:g.y,wallT:0,safe:[X,g.y,-Z],ground:true,vx:d[0]*8.9,v:-d[1]*8.9};
   if(!vault16(P,d[0],-d[1]))continue;ja++;const p=P,h=p.hop;wege[h.way]=(wege[h.way]||0)+1;let n=1,alt=hypot(p.x-X,-p.s-Z);
   assert(alt>.02,'erster Schritt im selben Augenblick');
   while(p.mode==='vault'){
    // Der Rumpf ueber der Kante bleibt ueberall frei, nirgends steht die Figur.
    assert(!blockTown(p.x,-p.s,p.y+.36,1.1,.04),o.kind+': Rumpf im Hindernis');const x=p.x,q=p.s;exploreStep({x:d[0],z:-d[1],sprint:true});n++;
    const v=hypot(p.x-x,p.s-q)/H;assert(v>5.5&&v<9.6,o.kind+': '+v.toFixed(1)+' m/s')
   }
   assert(P===p&&p.ground&&!p.mode,o.kind+': nicht gelandet');assert(!blockTown(p.x,-p.s,p.y,1.9),o.kind+': gelandet im Hindernis');
   dauer.push(n*H);verlust.push(8.9*n*H-hypot(p.x-X,-p.s-Z));assert(hypot(p.vx,p.v)>8.4,'Tempo danach '+hypot(p.vx,p.v))
  }
  const mitte=l=>l.sort((a,b)=>a-b)[l.length>>1];
  assert(ja/alle>.95&&alle>60,ja+' von '+alle);assert(mitte(verlust)<.3,'verlorener Weg '+mitte(verlust));assert(mitte(dauer)<.36);assert(Object.keys(wege).length>=2,'nur eine Technik');
  return {alle,ja,wege,dauer:+mitte(dauer).toFixed(3),verlust:+mitte(verlust).toFixed(2)}
 }, VOR)));
});

test('Ueberwinden: nur im Sprint, nicht ueber den First, nicht ohne Platz dahinter', () => rechne(MIT, () => {
 const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);
 const o=map.tops.find(o=>o.cap10),y=townSurface(o.x-3,o.z,o.y+.3).y,lauf=sprint=>{P={...blank(),x:o.x-1.4,s:-o.z,y,wallT:0,safe:[o.x-3,y,-o.z],ground:true,vx:sprint?8.9:5.3};exploreStep({x:1,sprint,jump:true});return P.mode};
 assert.equal(lauf(true),'vault');assert.notEqual(lauf(false),'vault');
 // Eine Wand direkt hinter der Mauer: normaler Sprung statt Landung im Stein.
 const near=town.near,wand={x:o.x+(o.r||o.a)+1.05,z:o.z,w:.5,d:6,lo:y-1,hi:y+4,box:true};town.near=(x,z)=>[...near(x,z),wand];assert.notEqual(lauf(true),'vault','kein Platz dahinter');town.near=near;
 // Vom Dachrand ueber den First: ein Sprung, keine Flanke. Sonst kommt man nie ans Drahtseil.
 let n=0;for(const h of map.homes.slice(0,60)){const quer=h.w>h.d;for(const s of [-1,1])for(const ab of [1,1.6,2.1]){const X=h.x+(quer?0:s*ab),Z=h.z+(quer?s*ab:0),g=townSurface(X,Z,60);if(g?.type!=='Dach'||blockTown(X,Z,g.y,1.9))continue;
  P={...blank(),x:X,s:-Z,y:g.y,wallT:0,safe:[X,g.y,-Z],ground:true,surface:'Dach',vx:quer?0:-s*8.9,v:quer?s*8.9:0};exploreStep({x:quer?0:-s,z:quer?s:0,sprint:true,jump:true});n++;assert.notEqual(P.mode,'vault',map.homes.indexOf(h)+' '+ab)}}
 assert(n>100,'nur '+n+' Dachproben')
}, VOR));

test('Ueberwinden: mit Energy bleibt das hoehere Tempo, die Kamera laeuft zwischen zwei Schritten mit, eine Bank fuettert keine Kette', () => rechne([...MIT, 'flow'], () => {
 events=()=>{};saveInk=()=>{};say=()=>{};const map=aareSource(()=>{});town={map,lampPosts:[]};townIndex(map);
 const o=map.tops.find(o=>o.cap10),y=townSurface(o.x-3,o.z,o.y+.3).y,start=v=>{P={...blank(),x:o.x-1.4,s:-o.z,y,wallT:0,safe:[o.x-3,y,-o.z],ground:true,vx:v};exploreStep({x:1,sprint:true,jump:true});assert.equal(P.mode,'vault')};
 for(const [boost,v] of [[0,8.9],[9,11.04]]){bag.boost=boost;start(v);while(P.mode)exploreStep({x:1,sprint:true});assert(abs(hypot(P.vx,P.v)-v)<.15,'Energy '+boost+': '+hypot(P.vx,P.v))}
 bag.boost=0;start(8.9);for(let i=0;i<8;i++)exploreStep({x:1,sprint:true});
 const jetzt=sway16(P),vor=(P.age-=H,sway16(P));P.age+=H;glide.exact={};glide.share=.5;const halb=sway16(P);glide.exact=null;
 assert(abs(jetzt-vor)>.005);assert(abs(halb-(jetzt+vor)/2)<.002,'halber Schritt '+[vor,halb,jetzt]);
 // Drei Techniken ueber dieselbe Bank sind ein Manoever.
 P={...blank(),wallT:0};bag={paint:2,hp:100,boost:0};free=true;exploreStep({});const f=P.flow;
 for(let i=0;i<9;i++){link13(P,hopNames16[['flanke','katze','seite'][i%3]],30,'Überwinden');link13(P,'Weitsprung',20)}assert.equal(f.n,2,'Kette '+f.n)
}, {vorspann: VOR.vorspann + "const glide={exact:null,share:1};"}));
