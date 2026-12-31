// Dachparkour: vier Startplaetze, und die Hinweiszeile fuehrt mit echter Steuerung bis zum Ziel.
import test from 'node:test'; import assert from 'node:assert/strict';
import { rechne, STADT, BLICK } from './laden.mjs';
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'grip', 'swim', 'jobs', 'chase', 'toss', 'folk', 'deal', 'salto', 'school'];
const vorspann = "let mode='game',writing=null,mobile=false,calm=false,clock=0,padTalk13=false;const key13=(t,k,p)=>padTalk13?p:mobile?t:k,worte=[];function did13(){}" + BLICK + `
 function stadt(){enterTown=()=>{free=true;P={...blank(),wallT:0};return false};clear=()=>{};events=()=>{};saveInk=()=>{};say=t=>worte.push(t);const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null}
 const zeile=()=>routeHint27(P);
 /** Spielt nach der Zeile: was sie verlangt, wird gedrueckt, sonst nichts. */
 function spiele(id,n=2400){place27(id);const satz=[];for(let k=0;k<n;k++){const t=zeile();if(satz.at(-1)!==t)satz.push(t);if(t[0]==='✓')return {satz,k,hp:bag.hp};
  exploreStep({z:/Kante laufen|Shift/.test(t)?1:/Jetzt|Leertaste halten/.test(t)?1:0,sprint:/Shift|Jetzt|Leertaste/.test(t),jump:/^Jetzt/.test(t),hold:/Leertaste/.test(t),grip:/V halten/.test(t)&&k%60===0,gripHold:/V halten/.test(t)||!!P.mode,low:/^C kurz/.test(t)&&P.vy<-3&&P.y-townSurface(P.x,-P.s,P.y+.3).y<.18*-P.vy,salto:/^B/.test(t)&&k===30})}
  return {satz,k:n,wo:[P.x,P.y,-P.s,P.mode,P.surface]}}`;

test('Die vier Starts stehen frei und die Hinweiszeile fuehrt allein bis zum Ziel', t => {
  const r = rechne(MODULE, () => { stadt(); return starts27.map(([id]) => { bag.hp = 160; const q = spot27(id); return [id, !!q, spiele(id)]; }); }, { vorspann });
  t.diagnostic(JSON.stringify(r));
  for (const [id, frei, lauf] of r) { assert.ok(frei, id + ' verstellt'); assert.doesNotMatch(lauf.satz[0], /^✓/, id + ' beginnt schon am Ziel'); assert.match(lauf.satz.at(-1), /^✓/, id + ' ohne Ziel: ' + JSON.stringify(lauf)); assert.equal(lauf.hp, 160, id + ' kostet Leben'); }
});

test('Die Hinweiszeile bewegt nichts, schweigt in Zeitlauf und Nacht und verschwindet nach fuenf Sekunden oder weit weg', () => {
  rechne(MODULE, () => {
    stadt(); place27('gap'); const kopie = () => { const { route27, ...rest } = P; return JSON.stringify(rest); }, vor = kopie(); assert.match(zeile(), /Shift/); assert.equal(kopie(), vor);
    P.race = { id: 1 }; assert.equal(zeile(), ''); P.race = null; night = {}; assert.equal(zeile(), ''); night = null;
    mobile = true; assert.match(zeile(), /^Stick/); padTalk13 = true; assert.match(zeile(), /^RT/); padTalk13 = false;
    returnSafe(); assert.match(zeile(), /^Stick/, 'nach Sicherer Ort geht die Uebung weiter');
    place27('square'); assert.match(zeile(), /^Salto antippen/); dash27 = 'schritt'; assert.match(zeile(), /Optionen/); dash27 = 'salto';
    P.mode = 'salto'; assert.match(zeile(), /^✓/); P.mode = ''; P.time += 4; assert.match(zeile(), /^✓/); P.time += 2; assert.equal(zeile(), ''); assert.equal(P.route27, null);
    place27('wall'); P.x += 60; assert.equal(zeile(), ''); assert.equal(P.route27, null); assert.equal(routeHint27(blank()), '');
  }, { vorspann });
});
