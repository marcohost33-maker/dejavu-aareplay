// Dachparkour: Salto, schneller Griff, Suche nach der freien Kante und seitlicher Abstoss im freien Spiel.
import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
import { rechne, STADT, BLICK } from './laden.mjs';
const da = existsSync(new URL('../../quelle/salto.js', import.meta.url));
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'grip', 'swim', 'jobs', 'chase', 'glide', ...(da ? ['salto'] : [])];
const vorspann = "let mode='game',writing=null,mobile=false;const worte=[];" + BLICK + `
 function stadt(){free=true;events=()=>{};saveInk=()=>{};say=t=>worte.push(t);const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null}
 function stell(x,z,y,mehr={}){const g=townSurface(x,z,y);P={...blank(),x,s:-z,y:g.y,wallT:0,surface:g.type,safe:[x,g.y,-z],...mehr};yaw=0;return P}
 function lauf(n,i={}){for(let k=0;k<n;k++)exploreStep(i)}
 const haus=id=>town.map.homes.find(h=>h.id===id);`;
const RICHTUNG = [[0, 0, 'Rückwärtssalto'], [0, 1, 'Vorwärtssalto'], [0, -1, 'Rückwärtssalto'], [1, 0, 'Seitensalto'], [-1, 0, 'Seitensalto']];

test('Salto: dreht einmal ganz, landet sicher auf derselben Flaeche, kein Schuh steckt im Boden', t => {
  const r = rechne(MODULE, () => {
    stadt();const a=writer(),b=a.root,aus=[];const boden=(x,z)=>{const c=cos(b.rotation.y),s=sin(b.rotation.y),g=townSurface(P.x+c*x+s*z,-P.s-s*x+c*z,P.y+.36);return g?g.y-P.y:null};
    for(const ort of ['platz','dach'])for(const [x,z,name] of werte){
      const h=haus(59);stell(h.x-h.w*.2,ort==='dach'?h.z+h.d*.25:h.z+h.d*.5+4.65,ort==='dach'?100:h.Y+.7,{face:PI});const start=[P.surface,townSurface(P.x,-P.s,P.y+.1).house?.id];
      let tief=0,kopf=0,ruck=0,alt=null,n=0,hoch=0,doppelt=0;const y0=P.y,male=dt=>{a.pose(P.k,P.phase,clamp(P.t/clips[P.k][1]),dt);b.position.set(P.x,P.y,-P.s);b.rotation.y=heading15(a,P,dt);carry15(a,P,dt);a.footing12(P,dt,boden);a.grip11(P,dt);if(typeof saltoPose27==='function')saltoPose27(a,P);b.updateMatrixWorld(true)};
      male(0);exploreStep({salto:true,x,z});const art=P.mode,plan=P.turn27?.name;
      for(let k=0;k<130;k++){male(H);hoch=max(hoch,P.y-y0);if(P.mode)n++;
        kopf=min(kopf,V(0,1,0).applyQuaternion(a.body14.hip.quaternion).y);const q=a.body14.hip.quaternion.clone();if(alt)ruck=max(ruck,q.angleTo(alt)/H);alt=q;
        for(const s of a.body14.sides){const m=s.foot.children[0],e=m.matrixWorld.elements,g=m.geometry.attributes.position;for(let j=0;j<g.count;j++){const X=g.getX(j),Y=g.getY(j),Z=g.getZ(j),wx=e[0]*X+e[4]*Y+e[8]*Z+e[12],wz=e[2]*X+e[6]*Y+e[10]*Z+e[14],G=townSurface(wx,wz,P.y+.9);if(G&&(P.mode==='salto'||!k))tief=max(tief,G.y-(e[1]*X+e[5]*Y+e[9]*Z+e[13]))}}
        const war=P.mode;exploreStep({x:0,z:0,salto:k===30});if(war===''&&P.mode==='salto')doppelt++}
      aus.push({ort,name,art,plan,n,kopf,tief,ruck,hoch,doppelt,ende:[P.surface,townSurface(P.x,-P.s,P.y+.1).house?.id],start,boden:P.ground,frei:!blockTown(P.x,-P.s,P.y,1.89),hp:bag.hp})
    }
    return aus
  }, { vorspann, werte: RICHTUNG });
  t.diagnostic(JSON.stringify(r.map(a => [a.ort, a.plan, a.n, +a.tief.toFixed(4), +a.ruck.toFixed(1), +a.hoch.toFixed(2)])));
  for (const a of r) {
    assert.equal(a.art, 'salto', a.ort + ' ' + a.name + ': kein Salto'); assert.equal(a.plan, a.name);
    assert.ok(a.n >= 84 && a.n <= 91, 'Dauer ' + a.n); assert.ok(a.kopf < -.95, 'nicht ganz herum ' + a.kopf); assert.ok(a.hoch > .95 && a.hoch < 2.2, 'Hoehe ' + a.hoch);
    assert.ok(a.tief < .012, a.ort + ' ' + a.name + ': Schuh ' + (a.tief * 100).toFixed(1) + ' cm im Boden'); assert.ok(a.ruck < 24, 'Ruck ' + a.ruck);
    assert.deepEqual(a.ende, a.start); assert.ok(a.boden && a.frei && !a.doppelt);
  }
});

test('Salto: nicht im Zeitlauf, nicht nachts, nicht auf dem Gelaender, nicht ohne Platz, im Flow kein Weitsprung', () => {
  const r = rechne(MODULE, () => {
    stadt();const aus={},h=haus(59),x=h.x-h.w*.2,z=h.z+h.d*.5+4.65,links=[];const echt=link13;link13=(p,n,w,k)=>{links.push(n);echt(p,n,w,k)};
    const versuch=(i={})=>{exploreStep({salto:true,...i});return P.mode};
    stell(x,z,h.Y+.7,{race:{id:0,ticks:0,splits:[]}});aus.zeitlauf=versuch();
    stell(x,z,h.Y+.7);night={step:0,ticks:0,caught:0,guards:[],vaults:0,peak:0,soft:0,grace:0};aus.nacht=versuch();night=null;
    const steg=town.map.spans13?.[0]??null;aus.gelaender=(()=>{for(let X=-60;X<30;X+=.5)for(const Z of [51.38,56.62]){const g=townSurface(X,Z,60);if(g?.type==='Geländer'){stell(X,Z,60);return versuch()}}return 'fehlt'})();
    stell(x,h.z+h.d*.5+1.38,h.Y+.7);worte.length=0;aus.wand=versuch({z:1});aus.wort=worte[0];
    // Unter dem Balkon ist Platz zum Stehen und Landen, aber nicht fuer den Bogen.
    const q=town.map.homes.find(h=>h.edge&&!h.hero&&!h.yard);stell(q.x,q.z+q.d*.5+1,q.Y+.7);aus.balkon=[!blockTown(P.x,-P.s,P.y,1.94,.4),versuch()];
    // Leise gehen haelt niemanden unten, ein gedruecktes Tief schon.
    stell(x,z,h.Y+.7);lauf(20,{x:.2,low:true,softLow:true});aus.leise=[P.low,versuch()];
    stell(x,z,h.Y+.7);lauf(3,{low:true});aus.tief=[P.low,versuch({low:true})];
    // Erst ein Sprung, dann zwanzig Meter Weg, dann der Salto: Weitsprung waere falsch.
    stell(x,z,h.Y+.7);lauf(1,{jump:true});lauf(120);lauf(180,{x:-1});lauf(20);links.length=0;worte.length=0;const weit=P.x;aus.vorher=[P.mode,P.surface,P.cool,P.x,P.s];exploreStep({salto:true});aus.vorher.push(P.mode,...worte);lauf(160);aus.flow=[...links];aus.weg=abs(weit-x);
    return aus
  }, { vorspann });
  assert.deepEqual([r.zeitlauf, r.nacht, r.gelaender], ['', '', '']); assert.equal(r.wand, ''); assert.match(String(r.wort), /fehlt Platz/);
  assert.deepEqual(r.balkon, [true, '']); assert.deepEqual(r.leise, [true, 'salto']); assert.deepEqual(r.tief, [true, '']); assert.ok(r.weg > 5, 'Weg ' + r.weg); assert.equal(r.flow.length, 1, 'Flow zaehlt ' + r.flow + ' ' + r.vorher); assert.match(r.flow[0], /salto$/);
});

test('Salto: ein frueherer Dachwechsel zaehlt danach nicht nochmals als Dachsprung', () => {
  const r = rechne(MODULE, () => {
    stadt();const h=haus(59),fremd=town.map.homes.find(q=>q.id!==h.id).id,links=[];const echt=link13;link13=(p,n,w,k)=>{links.push(n);echt(p,n,w,k)};
    const bereit=()=>{stell(h.x-h.w*.2,h.z+h.d*.25,100);lauf(5);P.flow.house=fremd;links.length=0;return [P.surface,P.flow.house]};
    // Gegenprobe des Messwegs: eine echte Landung mit fremdem Absprunghaus muss zaehlen, sonst waere Schweigen kein Beleg.
    const ort=bereit();P.y+=.3;P.ground=false;P.flow.ground=false;P.launch=fremd;lauf(60);const kontrolle=[...links];
    const ort2=bereit();exploreStep({salto:true});const art=P.mode;lauf(200);
    return {ort,ort2,fremd,kontrolle,art,salto:[...links],boden:P.ground,haus:townSurface(P.x,-P.s,P.y+.1).house?.id}
  }, { vorspann });
  assert.deepEqual(r.ort, ['Dach', r.fremd]); assert.deepEqual(r.ort2, ['Dach', r.fremd]); assert.deepEqual(r.kontrolle, ['Dachsprung']);
  assert.equal(r.art, 'salto'); assert.ok(r.boden); assert.equal(r.haus, 59); assert.equal(r.salto.length, 1, 'Flow zaehlt ' + r.salto); assert.match(r.salto[0], /salto$/);
});

test('Klettern halten fuehrt von jeder Hauswand aufs Dach, auch an den drei Haeusern mit verstellter Kante', t => {
  const r = rechne(MODULE, () => {
    stadt();const aus={n:0,fehl:[],zeit:[],hp:0,suche:0};
    for(const h of town.map.homes)for(const [nx,nz] of [[0,1],[0,-1],[1,0],[-1,0]])for(const f of [-.6,0,.6]){
      const l=(nx?h.d:h.w)/2,[x,z]=placeWall({nx,nz,h},f*l,1.22),g=townSurface(x,z,h.Y+.5);if(!g||g.house||blockTown(x,z,g.y,1.89,.28))continue;const w=wallAt(x,z,g.y);if(w?.h!==h||w.nx!==nx||w.nz!==nz)continue;
      stell(x,z,h.Y+.5,{face:w.ang+PI});if(hands18(P,-nx,-nz)?.way!=='wand')continue;aus.n++;let k=0,such=0;
      for(exploreStep({grip:true,gripHold:true});k<900&&!(P.ground&&P.surface==='Dach');k++){exploreStep({gripHold:true});if(P.shimmy11)such=1}
      aus.suche+=such;if(P.ground&&townSurface(P.x,-P.s,P.y+.05)?.house===h&&!blockTown(P.x,-P.s,P.y,1.89,.25))aus.zeit.push(k*H);else aus.fehl.push([h.id,nx,nz,f])
    }
    aus.zeit.sort((a,b)=>a-b);return {n:aus.n,fehl:aus.fehl,suche:aus.suche,median:aus.zeit[aus.zeit.length>>1],laengste:aus.zeit.at(-1)}
  }, { vorspann });
  t.diagnostic(JSON.stringify(r)); assert.ok(r.n > 1500, 'Wandstellen ' + r.n); assert.deepEqual(r.fehl, []); assert.ok(r.suche >= 1 && r.suche < 20, 'gesucht ' + r.suche); assert.ok(r.median < 2.1, 'Median ' + r.median);
});

test('Hangeln: Richtung und Sprung stossen seitlich ab, Sprung allein zieht weiterhin hoch', () => {
  const r = rechne(MODULE, () => {
    stadt();const aus={};const haengen=()=>{const h=haus(59);stell(h.x-h.w*.2,h.z+h.d*.5+1.38,h.Y+.7,{face:PI});exploreStep({grip:true});for(let k=0;k<700&&P.mode==='climb';k++)exploreStep();lauf(5);return P.mode};
    for(const [name,i] of Object.entries({links:{x:-1,jump:true},rechts:{x:1,jump:true},gerade:{jump:true}})){
      const da=haengen(),x=P.x;exploreStep(i);const gleich=P.mode;let drin=0,k=0;for(;k<500&&(P.mode||!P.ground);k++){exploreStep();if(!P.mode&&blockTown(P.x,-P.s,P.y,1.85,.2))drin++}
      aus[name]={da,gleich,weg:P.x-x,drin,unten:P.ground}
    }
    return aus
  }, { vorspann });
  for (const [n, a] of Object.entries(r)) assert.ok(a.da === 'hang' && a.unten && !a.drin, n + ' ' + JSON.stringify(a));
  assert.equal(r.gerade.gleich, 'pull'); assert.equal(r.links.gleich, ''); assert.equal(r.rechts.gleich, ''); assert.ok(r.links.weg < -2 && r.rechts.weg > 2, JSON.stringify(r));
});
