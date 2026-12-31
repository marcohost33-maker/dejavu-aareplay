// 160 Leben und kleinerer Fallschaden: im freien Spiel, nicht in Zeitlaeufen und Naechten, und nicht auf Kosten alter Spielstaende.
import test from 'node:test'; import assert from 'node:assert/strict';
import { rechne, STADT, BLICK } from './laden.mjs';
const MODULE = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'pipe', 'bar', 'cloth', 'grip', 'swim', 'jobs', 'chase', 'toss', 'folk', 'deal'];
const vorspann = "let mode='game',writing=null,mobile=false,calm=false,clock=0;const key13=n=>n,worte=[];function did13(){}" + BLICK + `
 function stadt(){free=true;events=()=>{};saveInk=()=>{};say=t=>worte.push(t);const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);night=null}
 function fall(hoch,art,mehr={}){const h=town.map.homes.find(h=>h.id===59),x=h.x-h.w*.2,z=h.z+h.d*.5+4.65,g=townSurface(x,z,h.Y+.6),vor=bag.hp;
  P={...blank(),x,y:g.y+hoch,s:-z,surface:g.type,ground:false,k:'air',coy:0,wallT:0,safe:[x,g.y,-z],face:PI,...mehr};const p=P;let n=0;
  while(P===p&&!P.ground&&n++<700)exploreStep({low:art==='knapp'&&P.vy<-3&&P.y-g.y<.18*-P.vy||art==='frueh'});return [vor-bag.hp,P.hush>0]}`;

test('Fallschaden: bis vier Meter nichts, hoechstens 12 von 160, wer kurz vorher Tief drueckt, rollt bis 14 m ohne Schaden ab', t => {
  const r = rechne(MODULE, () => {
    stadt();const aus={};for(const art of ['ohne','knapp','frueh'])aus[art]=[2,3.5,4,5,8,11,14,18,25].map(h=>{bag.hp=bag.hp>100||typeof life27==='object'?160:100;return fall(h,art)});return aus
  }, { vorspann });
  t.diagnostic(JSON.stringify(r));
  assert.deepEqual(r.ohne.map(a => a[0]).slice(0, 3), [0, 0, 0]); assert.deepEqual(r.ohne.map(a => a[0]), [0, 0, 0, 4, 7, 9, 11, 12, 12]);
  assert.deepEqual(r.knapp.slice(3, 7), [[0, true], [0, true], [0, true], [0, true]]); assert.equal(r.knapp[7][0], 12, 'aus 18 m hilft es nicht mehr');
  assert.deepEqual(r.frueh.map(a => a[0]), r.ohne.map(a => a[0]), 'zu frueh gedrueckt und gehalten zaehlt nicht');
});

test('Zeitlauf und Nacht: Stuerze kosten denselben Anteil wie in R26 und beenden den Lauf nach denselben Stuerzen', () => {
  rechne(MODULE, () => {
    stadt();const alt=(hp,v)=>v<12.2?hp:hp-(v>16?34:17),z=[];
    for(let start=1;start<=100;start++)for(const folge of [[15,15,15,15,15,15],[17,17,17],[15,17,15,17],[17,15,15,15],[13,20,12,14]]){
      let a=start,b=new27(start);for(const v of folge){a=alt(a,v);b=hurt27(b,v,false);assert.equal(b<=0,a<=0,[start,folge,a,b].join());if(a<=0)break;assert.equal(old27(b),a)}}
    // Durch das Spiel selbst: 5 m im Zeitlauf und in der Nacht kosten 27 von 160, im freien Spiel 4.
    for(const [mehr,nacht] of [[{race:{id:0,ticks:0,splits:[]}},null],[{race:{id:1,ticks:0,splits:[]}},null],[{},{step:0,ticks:0,caught:0,guards:[],vaults:0,peak:0,soft:0,grace:0}],[{},null]]){night=nacht;bag.hp=160;z.push(fall(5,'ohne',mehr)[0])}
    night=null;bag.hp=160;z.push(fall(18,'ohne',{race:{id:2,ticks:0,splits:[],drill:0}})[0]);assert.deepEqual(z,[27,27,27,4,0])
  }, { vorspann });
});

test('Der Lebensbalken warnt, sobald nachts ein harter Sturz der letzte waere', () => {
  rechne(MODULE, () => { for(let hp=1;hp<=160;hp++)assert.equal(hp<=life27.low,hurt27(hp,17,false)<=0,'bei '+hp) }, { vorspann });
});

test('Sturz in die Aare: im Zeitlauf 27 Leben wie in R26 und zurueck an den sicheren Ort, frei schwimmt man', () => {
  rechne(MODULE, () => {
    stadt();endRace=()=>{P.race=null};let ort=null;const boden=(x,z)=>[[0,0],[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>townSurface(x+a,z+b,3));
    for(let x=-60;x<40&&!ort;x++)for(let z=20;z<90&&!ort;z++)if(wet16(x,z)&&!boden(x,z))ort=[x,z];assert(ort,'kein Wasser gefunden');
    const g=townSurface(-104,11,5).y,nass=race=>{bag.hp=160;P={...blank(),x:ort[0],y:3,s:-ort[1],ground:false,k:'air',coy:0,wallT:0,safe:[-104,g,-11],race};const p=P;for(let n=0;P===p&&!P.mode&&n<900;n++)exploreStep({});return [bag.hp,P.mode,P!==p]};
    assert.deepEqual([0,1].map(id=>nass({id,ticks:0,splits:[]})),[[133,'',true],[133,'',true]]);assert.deepEqual(nass(null),[160,'swim',false])
  }, { vorspann });
});

test('Kompass: wo die Landung weh taete, nennt er die weiche, im Zeitlauf ab 3,1 m, frei erst ab 4,1 m', () => {
  // Auf dem Weg zu den Dosen kommt seit R27 kein so tiefer Absatz mehr vor. Darum hier ein einzelner Absatz auf ebenem Boden.
  rechne([...MODULE, 'lane'], () => {
    stadt();let hoch=0;townSurface=(x,z,y)=>hypot(x,z)<1.2&&y>=hoch?{y:hoch,type:'Absatz'}:{y:0,type:'Weg'};blockTown=()=>null;
    const tipp=(h,race)=>{hoch=h;P={...blank(),x:0,s:0,y:h,ground:true,surface:'Absatz',race};off23.p=null;return down23({x:0,z:0,y:h},{x:20,z:0,y:0},null).tip};
    assert.deepEqual([3,3.6,4.5].map(h=>[tipp(h,null),tipp(h,{id:0})]),[['',''],['','weich'],['weich','weich']])
  }, { vorspann });
});

test('Aufstehen mit 128, Burger, Bank und Rosa fuellen bis 160', () => {
  rechne(MODULE, () => {
    stadt();P={...blank(),wallT:0,safe:[-104,townSurface(-104,11,5).y,-11]};bag.hp=5;worte.length=0;hardFall(35);assert.equal(bag.hp,128);assert.match(worte.join(),/128 Leben/);
    const rosa=folk18.find(q=>q.id==='rosa');bag.hp=100;assert.match(rosa.talk({...rosa,wait:0}),/\+60 Leben/);assert.equal(bag.hp,160);assert.match(rosa.talk({...rosa,wait:0}),/fit/);
    const g=townSurface(-104,11,5);supply=[{type:'burger',x:-104,z:11,y:g.y,cool:0}];P={...blank(),x:-104,s:-11,y:g.y,wallT:0,safe:[0,0,0]};bag.hp=100;supplyStep(P);assert.equal(bag.hp,148);supply[0].cool=0;supplyStep(P);assert.equal(bag.hp,160);supply[0].cool=0;supplyStep(P);assert.equal(supply[0].cool,0,'voll: der Burger bleibt liegen')
  }, { vorspann });
});

test('Spielstand: jede Zahl kommt genau zurueck, aeltere Fassungen lesen hp bis 100, alte und widerspruechliche Eintraege gelten', () => {
  rechne(MODULE, () => {
    stadt();const lies=bag=>decode9({marks:[],bag}).bag;
    for(let hp=1;hp<=160;hp++){const b=JSON.parse(JSON.stringify(pack27({hp,paint:9,boost:3})));assert(Number.isInteger(b.hp)&&b.hp>=1&&b.hp<=100,'hp '+b.hp);assert.deepEqual(lies(b),{paint:9,hp,boost:3});
      // So liest R26: ohne das Zusatzfeld. Von dort zurueck fehlt hoechstens ein Punkt.
      const {hp160,...alt}=b;assert(abs(lies(alt).hp-hp)<=1)}
    assert.deepEqual([1,17,50,72,99,100].map(hp=>lies({hp,paint:9,boost:3}).hp),[2,27,80,115,158,160]);assert.equal(lies({hp:62.5,paint:9,boost:0}).hp,100);
    // Ein kaputtes Zusatzfeld kostet weder Farbe noch Leben.
    assert.deepEqual([0,1.1,42,161,null,'160',NaN].map(hp160=>lies({hp:100,hp160,paint:2,boost:0})),Array(7).fill({paint:2,hp:160,boost:0}));
    for(const hp of [0,101,160,NaN,'9'])assert.equal(lies({hp,hp160:160,paint:2,boost:0}),null)
  }, { vorspann });
});
