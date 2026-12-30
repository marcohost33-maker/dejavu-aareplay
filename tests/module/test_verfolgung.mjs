// Nachtpost: entdeckt heisst nicht mehr verloren. Wer wegrennt und sich versteckt, macht weiter.
import test from 'node:test';
import { rechne, STADT, BLICK } from './laden.mjs';
const MIT = [...STADT, 'flow', 'trail', 'watch', 'vault', 'wire', 'swim', 'jobs', 'chase'], VOR = { vorspann: "let mode='game',writing=null,mobile=false;" + BLICK };
const BUEHNE = { text: `
 // Ohne Hausschatten: die Startplaetze hier liegen zum Teil darin, und dort saehe die Wache die Figur nicht. Den Schatten prueft test_schatten.mjs.
 const buehne=()=>{dusk17=()=>{};events=()=>{};saveInk=()=>{};say=()=>{};finish10=()=>{};setNight15=()=>{};align10=()=>{};const m=aareSource(()=>{});town={map:m,lampPosts:[]};townIndex(m);bench10.y=m.ground(-118,70.5);return m};
 const stelle=(m,x,z,wx,wz,blick)=>{
  P={...blank(),x,s:-z,wallT:0,ground:true};P.y=townSurface(x,z,m.ground(x,z)+1).y;P.safe=[P.x,P.y,P.s];bag.hp=100;
  night={post:'dach',step:1,got:0,ticks:0,caught:0,guards:[patrol10('Security',wx,wz,wx,wz,10.8,.86),patrol10('Polizei',-105.8,63,-105.8,73,12,.89)],vaults:0,peak:0,soft:0,grace:0,check:null,calls:0,broken:0,hush14:0};
  night.guards[0].angle=blick;night.guards[0].wait=99};
 // Laeuft bis zum Ende einer Verfolgung. tu(seit) gibt die Eingabe, null: noch nicht entdeckt.
 const jagd=(tu,sek=40)=>{let da=null,t=0;for(;t<sek*120;t++){exploreStep(tu(da===null?null:(t-da)*H));tick10();if(da===null&&night.spotted)da=t;if(night.caught)return ['gefasst',(t-da)*H];if(da!==null&&!night.hunt)return ['weg',(t-da)*H]}return ['offen',sek]};` };

test('Entdeckt: Schrecksekunde, wer stehen bleibt wird gefasst, das Dach rettet, die Wache geht zurueck auf ihre Runde', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne();
  stelle(m,-126,72.5,-134,72.5,PI/2);const [a,ta]=jagd(()=>({}));assert.equal(a,'gefasst');assert(ta>1.35&&ta<3,'gefasst nach '+ta);
  assert.equal(night.caught,1);assert.equal(night.hunt,null);assert(night.guards.every(g=>!g.hunt&&!g.level),'neue Runde nach dem Fassen');
  // An die Hauswand, hoch und aufs Dach.
  stelle(m,-126.5,83,-134,83,PI/2);const [b,tb]=jagd(s=>s===null?{}:P.surface==='Dach'&&P.ground?{x:P.x<-114?1:0}:{x:1,jump:s<.2||P.mode==='hang',hold:true});assert.equal(b,'weg');assert(tb>=chase16.lose-.1,'zu frueh aufgegeben '+tb);
  assert.equal(night.shaken,1);assert.equal(night.caught,0);assert(P.y-m.ground(P.x,-P.s)>3,'nicht oben');
  P.x=-190;P.s=100;const g=night.guards[0];let k=0;for(;k<120*90&&(g.path||g.watch);k++){night.ticks++;if(night.ticks%6===0){for(const g of night.guards)sense10(g,P,.05);radio14(night,.05);assert(!hunt16(night,.05))}}
  assert(!g.path&&hypot(g.x-g.ax,g.z-g.az)<.3,'kehrt nicht zurueck');
  return {stehen:+ta.toFixed(2),dach:+tb.toFixed(2),rueckweg:+(k*H).toFixed(1)}
 }, VOR)));
});

test('Verfolgung: Sprinten rettet oft, Joggen selten, und niemand weiss mehr, als er sieht und hoert', t => {
 t.diagnostic(JSON.stringify(rechne([...MIT, BUEHNE], () => {
  const m=buehne(),stand={};
  for(const sprint of [true,false]){let weg=0,n=0;
   for(const [x,z] of [[-126,72.5],[-126,96],[-128,130]])for(let k=0;k<16;k++){let r=k*PI/8+.05,px=0,ps=0,i=0;stelle(m,x,z,x-8,z,PI/2);
    const e=jagd(s=>{if(s===null)return {};if(i++%12===0){if(hypot(P.x-px,P.s-ps)<.35)r+=.9;px=P.x;ps=P.s}return {x:cos(r),z:sin(r),sprint,jump:sprint&&i%40===0}});n++;if(e[0]==='weg')weg++}
   stand[sprint?'sprint':'jog']=weg/n}
  assert(stand.sprint>.4&&stand.sprint<.9,'Sprint '+stand.sprint);assert(stand.jog<.35&&stand.sprint>stand.jog+.2,'Joggen '+stand.jog);
  // Ohne Sicht und ohne Laut kennt die Wache nur den letzten Ort, auch wenn die Figur weit weg ist.
  stelle(m,-126,72.5,-134,72.5,PI/2);while(!night.hunt){exploreStep({});tick10()}
  const g=night.guards[0];P.x=-190;P.s=-160;P.y=m.ground(-190,160);P.vx=P.v=0;const ort=[g.lastX,g.lastZ];for(let i=0;i<120*3;i++)tick10();
  assert.deepEqual([g.lastX,g.lastZ],ort,'kennt den neuen Ort');assert(hypot(g.x-ort[0],g.z-ort[1])<2,'laeuft nicht zur letzten Spur');
  return stand
 }, VOR)));
});

test('Verfolgung: keine Uebergabe mit der Wache im Nacken, ein Stern weniger, Joggen ist langsamer und Sprinten schneller als sie', () => rechne([...MIT, BUEHNE], () => {
 const m=buehne();assert(chase16.speed>5.35&&chase16.speed<8.9);
 stelle(m,-126,72.5,-134,72.5,PI/2);night.post='post';night.step=0;night.guards=[];const q=post14(night).steps[0].spots?.[0]||next14();P.x=q.x;P.s=-q.z;P.y=townSurface(q.x,q.z,m.ground(q.x,q.z)+1).y;P.vx=P.v=0;P.ground=true;
 night.hunt={t:0,gap:0};for(let i=0;i<200;i++)advance14(night);assert.equal(night.step,0,'Uebergabe trotz Verfolgung');
 night.hunt=null;for(let i=0;i<200;i++)advance14(night);assert.equal(night.step,1,'Uebergabe danach');
 // Auch der letzte Blick wartet, bis niemand mehr hinterherlaeuft.
 {const i=posts14.findIndex(q=>q.steps.some(s=>s.view)),o=posts14[i],k=o.steps.findIndex(s=>s.view),z=o.steps[k].spots[0],g=townSurface(z.x,z.z,z.roof?100:m.ground(z.x,z.z)+1.2);night.post=o.key;night.step=k;night.got=0;night.view=0;Object.assign(P,{x:z.x,s:-z.z,y:g.y,ground:true,surface:g.type});assert(there14(z),'Standort');night.hunt={t:0,gap:0};for(let j=0;j<60;j++)advance14(night);assert(!night.view,'Ausblick trotz Verfolgung');night.hunt=null;for(let j=0;j<60;j++)advance14(night);assert(night.view>.3,'Ausblick danach')}
 const p=posts14[0];assert.equal(stars14(p,1,0),7);assert.equal(stars14(p,1,1),5)
}, VOR));
