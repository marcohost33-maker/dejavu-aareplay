// Zeitlaeufe und Naechte rechnen wie in R26, sonst waeren alte Bestzeiten nicht mehr vergleichbar. Verglichen werden ganze
// Laeufe mit festen, zufaellig gewaehlten Eingaben: Wand, Dach, Sturz, Abfedern, Hangeln, Rohr.
//   node tests/module/test_zeitlauf27.mjs --schreiben   legt tests/daten/zeitlauf26.json neu an, nur mit den Quellen von R26 sinnvoll
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, writeFileSync } from 'node:fs';
import { rechne, STADT, BLICK } from './laden.mjs';
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'grip', 'swim', 'jobs', 'chase'];
const DATEI = new URL('../daten/zeitlauf26.json', import.meta.url);
const vorspann = "let mode='game',writing=null,mobile=false;function endRace(){if(P)delete P.race}function restart22(r){r.neu=true;const p=P,[x,y,s]=p.safe;P={...blank(),x,s,y,wallT:0,safe:p.safe,race:r}}" + BLICK;
const laeufe = () => rechne(MODULE, () => {
  events=()=>{};saveInk=()=>{};say=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);
  const voll=typeof life27==='object'?life27.full:100,aus={};
  for(const art of ['0','1','2','nacht','frei']){
    const spur=[],zahl={};let soft=0;
    for(let nr=0;nr<28;nr++){
      let z=nr*7919+17;const zufall=()=>(z=(z*1103515245+12345)%2147483648)/2147483648;
      const h=m.homes[(nr*37+5)%m.homes.length],[nx,nz]=[[0,1],[0,-1],[1,0],[-1,0]][nr%4],oben=nr%3===2;
      const [x,Z]=oben?[h.x+h.w*.2,h.z]:placeWall({nx,nz,h},0,1.3),g=townSurface(x,Z,oben?100:h.Y+.6);if(!g||blockTown(x,Z,g.y,1.9))continue;
      night=art==='nacht'?{step:0,ticks:0,caught:0,guards:[],vaults:0,peak:0,soft:0,grace:0}:null;bag={hp:voll,paint:12,boost:0};yaw=0;
      P={...blank(),x,s:-Z,y:g.y,wallT:0,surface:g.type,face:Math.atan2(-nx,-nz),safe:[x,g.y,-Z]};if(art<'3')P.race={id:+art,ticks:0,splits:[]};
      let e={},bis=0,hash=2166136261,n=0;
      for(let t=0;t<1500;t++){
        if(t>=bis){
          // Zur Wand, an ihr entlang oder irgendwohin. Zu lange an derselben Eingabe haengt keiner.
          const w=wallAt(P.x,-P.s,P.y),r=zufall(),a=w&&r<.45?w.ang+PI:w&&r<.7?w.ang+(r<.57?1:-1)*PI/2:zufall()*TAU;
          e={x:sin(a),z:-cos(a),sprint:zufall()<.6,gripHold:zufall()<.4,hold:zufall()<.7};if(zufall()<.12)e.x=e.z=0;bis=t+20+Math.floor(zufall()*90)}
        const i={...e,jump:zufall()<(P.mode?.003:.02),grip:zufall()<.012,low:zufall()<(P.mode?.0004:.01)||!P.ground&&!P.mode&&P.vy<-13&&zufall()<.12,dodge:zufall()<.004};
        const vor=P.mode;exploreStep(i);if(P.mode&&P.mode!==vor)zahl[P.mode]=(zahl[P.mode]||0)+1;if(P.hush===.4)soft++;
        if(art<'3'&&!P.race)break;
        if(t%5===0){for(const c of [P.x,P.y,P.s,P.vx,P.v,P.vy].map(v=>v.toFixed(5)).join()+P.k+P.mode)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;n++}
      }
      spur.push([nr,n,hash.toString(16)])
    }
    aus[art]={spur,zahl,soft}
  }
  return aus
}, { vorspann });

if (process.argv.includes('--schreiben')) writeFileSync(DATEI, JSON.stringify(laeufe()) + '\n');
else test('Zeitlaeufe und Naechte laufen auf den Punkt genau wie in R26, das freie Spiel nicht', t => {
  const alt = JSON.parse(readFileSync(DATEI, 'utf8')), neu = laeufe();
  t.diagnostic(JSON.stringify(Object.fromEntries(Object.entries(neu).map(([k, v]) => [k, { laeufe: v.spur.length, ...v.zahl, weich: v.soft }]))));
  for (const art of ['0', '1', '2', 'nacht']) {
    assert.ok(alt[art].spur.length > 18 && alt[art].zahl.climb > 20 && alt[art].zahl.pull > 5 && alt[art].soft > 1, art + ': die Vergleichslaeufe klettern und federn kaum ' + JSON.stringify(alt[art].zahl));
    const anders = alt[art].spur.filter((s, i) => String(s) !== String(neu[art].spur[i]));
    assert.deepEqual(anders, [], art + ': ' + anders.length + ' von ' + alt[art].spur.length + ' Laeufen weichen von R26 ab');
  }
  // Kontrolle: Der Vergleich ist nicht blind. Im freien Spiel gelten die neuen Werte, dort muss er anschlagen.
  assert.ok(alt.frei.spur.filter((s, i) => String(s) !== String(neu.frei.spur[i])).length > 9, 'das freie Spiel laeuft noch wie in R26');
});
