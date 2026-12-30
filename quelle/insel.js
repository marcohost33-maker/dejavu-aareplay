// Inselschwung. Only the inputs differ between the guided run and free control.
// All contact evidence comes from the city simulation, never from the camera or UI.
const stops21=['Markise','Regenrohr','Kioskstange','Inselseil','Insel'];
const paths21={time:'Zeitlauf',guide:'Mitmachen',show:'Vorführung',solo:'Selbst steuern'};
function brief21(){
 const best=trialBest(2);
 dialog('map','Inselschwung','<div id="intro21"><ol>'+stops21.map((v,i)=>'<li><b>0'+(i+1)+'</b>'+v+'</li>').join('')+'</ol><p><b>Mitmachen</b> · Bei Gelb '+key13('Sprung','die Leertaste','A')+' drücken. Wir lenken.</p><p><b>Zeitlauf</b> · Die Uhr startet, sobald du dich bewegst.</p><small>'+(best?'Bestzeit '+fmt(best*H):'Noch keine Bestzeit')+' · Kein Lebensverlust</small></div>',
 [['Mitmachen',()=>startRace(2,'guide')],['Vorführung',()=>startRace(2,'show')],['Zeitlauf',()=>startRace(2)],['Einzeln üben',choose22],['Stadtkarte',townMap]])
}
// Individual lessons use actual starting surfaces, no fabricated split times.
const drills22=[
 ['Markise',0,0,0,PI,'Spring senkrecht. Lass die Richtung los, bis die Markise dich wieder hochfedert.'],
 ['Regenrohr',3,-111.15,89.64,-PI/2,'Lauf zur Wand und halte Klettern, bis du auf dem Dach stehst.'],
 ['Kioskstange',6,-117.8645,87.0675,PI,'Lauf am First entlang. Spring zur Stange und löse dich beim Vorschwung mit einem zweiten Sprung.'],
 ['Seil und Landung',11,-117.7796,100.214,2.15,'Spring durch den gelben Ring und bleib bis zum Ende am Seil. Lande beim Mast.']
];
const manual22=r=>r.style==='time'||r.style==='solo';
const station22=r=>(r.drill??0)+r.splits.length;
function choose22(){
 dialog('map','Einzeln üben','<div id="intro21"><p>Wo möchtest du anfangen? Jede Übung lässt sich beliebig oft wiederholen.</p><small>Ohne Wertung</small></div>',
 [...drills22.map(([name],d)=>['0'+(d+1)+' · '+name,()=>lesson22(d)]),['Spielarten',brief21]])
}
function lesson22(d){
 const [name,,,,,hint]=drills22[d];
 dialog('map',name,'<div id="intro21"><p>'+hint+'</p><p>Mit Führung genügt '+(d===2?'bei jedem der zwei gelben Hinweise ein Sprung.':'ein Sprung beim gelben Hinweis.')+'</p><small>Einzelübung · Ohne Wertung</small></div>',
 [['Mit Führung',()=>start21('guide',d)],['Selbst steuern',()=>start21('solo',d)],['Übungen',choose22]])
}
function restart22(r){start21(r.style,r.drill)}
function leave22(){enterTown(10);brief21()}
function done22(r,ok){
 const d=r.drill,[name,,,,,hint]=drills22[d],solo=r.style==='solo';
 enterTown(10);
 dialog('finish',ok?'Geschafft · '+name:'Noch ein Versuch','<div id="intro21"><p>'+hint+'</p><small>Einzelübung · Ohne Wertung</small></div>',
 [['Wiederholen',()=>restart22(r)],[solo?'Mit Führung':'Selbst steuern',()=>start21(solo?'guide':'solo',d)],
 ...(ok&&d<3?[['Weiter · '+drills22[d+1][0],()=>start21(r.style,d+1)]]:[]),
 ['Übungen',choose22],['Spielarten',brief21]])
}
function start21(style,drill){
 if(drill!==undefined&&(!Number.isInteger(drill)||!drills22[drill]||!['guide','solo'].includes(style)))return choose22();
 if(style==='solo'&&drill===undefined)return choose22();
 enterTown(10);hoop21();if(!Object.hasOwn(paths21,style))style='time';
 const c=cloths17[0],x=c.x,z=c.z,y=clothY17(c,x);
 Object.assign(P,{x,y,s:-z,surface:'Markise',face:0,show:0,ground:true,race:{id:2,style,ticks:0,splits:[],best:trialBest(2),phase:0,wait:0}});
 yaw=PI;pitch=.27;acc=last=0;
 if(style==='time'&&drill===undefined)P.race.ref=lap24(2,P.race.best);
 if(drill!==undefined){
  const [,phase,X,Z,a]=drills22[drill];
  if(drill>0){
   const g=townSurface(X,Z,50);
   if(!g||(drill===1?g.type!=='Weg':g.house?.id!==141+drill)){
    enterTown(10);dialog('map','Startpunkt belegt','<p>Wähle eine andere Übung.</p>',[['Übungen',choose22]]);return
   }
   Object.assign(P,{x:X,s:-Z,y:g.y,surface:g.type,face:PI-a,safe:[X,g.y,-Z]})
  }
  yaw=a;Object.assign(P.race,{drill,phase})
 }
 $('hud').classList.add('racing','island21');if(!manual22(P.race))$('hud').classList.add('guided21');
 $('trial').hidden=false;$('pen').disabled=$('use').disabled=$('do18').disabled=true;
 $('trial').innerHTML='<button type="button" aria-label="Blick zur nächsten Station"><span class="arrow21">↑</span></button><div><strong id="stop21"></strong><b id="clock21"></b><small id="job21"></small><span class="track21">'+stops21.map(()=>'<i></i>').join('')+'</span></div><span id="gap23"></span>';
 $('trial').querySelector('button').onclick=()=>{if(mode==='game'&&P.race?.id===2)aim21(P.race)};
 $('hud').classList.toggle('cinema21',style==='show');
 raceHud()
}
function pause21(r){
 const i=station22(r);
 dialog('pause',r.drill!==undefined?'Übung · '+drills22[r.drill][0]:'Inselschwung · '+paths21[r.style],'<h2>'+(r.drill===undefined?i+' / 5　':'')+stops21[i]+'</h2><p>'+hint21(r)+'</p><p>'+(manual22(r)?key13('Tippe auf den Pfeil.','F richtet den Blick aus.','Drück den rechten Stick zum Ausrichten.')+' Die nächste Station zählt nur durch die passende Bewegung.':'Die Laufrichtung übernimmt das Spiel. Nur der selbst gesteuerte Zeitlauf zählt für die Bestzeit.')+'</p>',
 [['Weiter',()=>change('game')],['Neu starten',()=>restart22(r)],['Andere Spielart',leave22],['Optionen',()=>help(true)],['Lauf beenden',()=>{endRace();enterTown(10)}]])
}
function finish21(r,ok){
 if(r.drill!==undefined){done22(r,ok);return}
 const ranked=r.style==='time'&&ok&&r.splits.length===5&&r.splits[4]===r.ticks&&
  r.splits.every((t,k)=>Number.isSafeInteger(t)&&t>(r.splits[k-1]??0));
 const old=trialBest(2),win=ranked&&(!old||r.ticks<old),ref=ranked?lap24(2,old):null;
 let saved=true;
 if(win||ranked&&loose16[trialKey(2)]===old)saved=storeBest16(trialKey(2),win?r.ticks:old);
 if(ranked)keepLap25(2,r.splits,win?r.ticks:old,saved);
 endRace();if(!ok)enterTown(10);P.show=0;
 const result=!ok?'Versuch beendet · '+r.splits.length+' / 5':ranked?fmt(r.ticks*H)+(win?' · Bestzeit':''):'Alle fünf Stationen';
 dialog('finish','Inselschwung · '+(ok?'Ziel':'Neuer Versuch'),'<h2>'+result+'</h2>'+stops21.map((s,i)=>ranked?row23(s,r.splits[i],ref?.[i]):'<div class="row">'+s+'<b>'+(r.splits[i]?'✓':'–')+'</b></div>').join('')+'<p>'+(!ok?'Nächste Station war '+stops21[r.splits.length]+'.':ranked?(old?'Bisher '+fmt(old*H):'Erster Lauf')+(saved?'':' · Nur Sitzung'):paths21[r.style]+' · Ohne Wertung')+'</p>'+(ranked?'<p id="words24">'+words24(r.splits,ref,old,stops21)+'</p>':''),
 [[ok&&!ranked?'Selbst auf Zeit':'Noch einmal',()=>startRace(2,ok&&!ranked?'time':r.style)],['Spielarten',brief21],['Stadtkarte',townMap],['Freilauf',()=>change('game')]])
}
function step21(r,i){
 if(r.missed||r.style==='show'&&r.ticks>5400){finish21(r,false);return}
 if(!r.ticks&&!(i.x||i.z||i.dodge||i.jump||i.low||i.grip||i.gripHold))return;
 if(++r.ticks>=86400/H){finish21(r,false);return}
 const n=station22(r),p=P,roof=p.ground&&p.surface==='Dach'?townSurface(p.x,-p.s,p.y+.2)?.house?.id:null;
 let hit=false;
 switch(n){
 case 0:hit=r.bounce;break;
 case 1:hit=r.risen&&roof===143;break;
 case 2:hit=r.swing&&roof===144;break;
 case 3:
  if(p.mode==='wire'&&p.cable.w.i===0&&p.cable.from<6&&p.cable.d>=p.cable.w.len-3)hit=true;
  break;
 case 4:hit=p.ground&&p.surface==='Insel'&&hypot(p.x-14.5,p.s+92)<5;break
 }
 if(hit){
  r.splits.push(r.ticks);events('cp');gate23(r);
  if(n===4||(r.drill!==undefined&&n<3)){finish21(r,true);return}
 }
 // One release earns one landing attempt. Touching the old roof spends it.
 if(!hit&&p.ground){
  if(n===1&&r.risen){r.risen=false;finish21(r,false);return}
  if(n===2&&r.swing){r.swing=false;finish21(r,false);return}
  if(n===4){finish21(r,false);return}
 }
 if(!hit&&((n===0&&p.ground&&p.surface!=='Markise')||(n>=2&&p.ground&&p.surface!=='Dach')||
    n===3&&p.mode==='wire'&&p.cable.w.i!==0||n<3&&p.mode==='wire'))finish21(r,false)
}
// Five player cues. In guided mode steering is automatic, and a fresh press is needed at each cue.
// A late press at the bar arms the next positive swing. No teleport, no position correction.
function drive21(r,i){
 const p=P,auto=r.style==='show';
 const steer=(x,z)=>{const a=x-p.x,b=z+p.s,k=min(1/max(.01,hypot(a,b)),1.35);return {x:a*k,z:-b*k}};
 const go=()=>{if(i.jump||auto&&++r.wait>=42){r.wait=0;return true}return false};
 switch(r.phase){
 case 0:if(go()){r.phase=1;return {jump:true}}break;
 case 1:if(p.bounced17)r.phase=2;break;
 case 2:if(-p.s>89.57)r.phase=3;return steer(-111.15,89.88);
 case 3:if(go()){r.phase=4;return {x:-1,jump:true,gripHold:true}}break;
 case 4:if(p.ground&&p.surface==='Dach')r.phase=5;return {x:-1,gripHold:true};
 case 5:if(hypot(p.x+118,p.s+87)<.18)r.phase=6;return steer(-118,87);
 case 6:if(go())r.phase=7;break;
 case 7:if(p.mode==='bar')r.phase=8;return {z:-1,hold:true,jump:p.ground&&-p.s>=90.35};
 case 8:
  if(!p.mode){r.phase=9;return {z:-1,hold:true}}
  if(i.jump||auto)r.armed=true;
  return {z:-1,jump:!!(r.armed&&p.bar?.a>.48&&p.bar?.w>0&&p.age>.12),hold:true};
 case 9:if(p.ground)r.phase=10;return {z:-1,hold:true};
 case 10:if(hypot(p.x+117.65,p.s+100.23)<.15)r.phase=11;return steer(-117.65,100.23);
 case 11:if(go()){r.phase=12;return {x:1,z:-.65,jump:true,hold:true}}break;
 case 12:if(p.mode==='wire')r.phase=13;return {x:1,z:-.65,hold:true}
 }
 return {}
}
const cue21=r=>[0,3,6,8,11].includes(r.phase)&&!(r.phase===8&&r.armed);
function hint21(r){
 if(r.style==='show')return ['Auf der Markise federn','Am Rohr hochziehen','Stange im Sprung greifen','Bis zur Insel gleiten','Füsse auf die Insel'][station22(r)];
 if(r.style==='guide'&&cue21(r))return key13('Sprung','Leertaste','A')+' · '+['Abfedern','Rohr greifen','Anlauf','Loslassen','Seil greifen'][[0,3,6,8,11].indexOf(r.phase)];
 if(r.style==='guide')return ['Anlauf','Abfedern','Zum Regenrohr','Greifen','Hochziehen','Zum First','Anlauf','Zur Stange','Schwung holen','Zum Dach','Zum Seil','Absprung','Greifen','Bis zur Insel gleiten'][r.phase];
 switch(station22(r)){
 case 0:return 'Auf der Markise springen';
 case 1:return P.mode==='pipe'||P.mode==='pull'?'Weiter nach oben':'Zum Rohr · Klettern halten';
 case 2:return P.mode==='bar'?'Vorschwung · Sprung':-P.s>91?'Stange greifen':'Am First anlaufen · springen';
 case 3:return P.mode==='wire'?'Hängen bleiben':'Durch den Seilbügel springen';
 default:return 'Auf der Insel landen'
 }
}
function point21(r){
 const i=station22(r);
 if(i===0)return [-111.17,2.5,83];
 if(i===1)return [-111.45,1,89.88];
 if(i===2)return P.mode==='bar'?[-117.65,9,101.3]:P.x> -116&&P.ground?[-118,8.55,87]:[-117.8,10.72,95.9];
 if(i===3&&P.mode!=='wire')return [-116.3,10.5,101.2];
 return [14.5,3.1,92]
}
function aim21(r){
 if(!station22(r)){yaw=PI;return}
 const [x,y,z]=point21(r);yaw=Math.atan2(x-P.x,-P.s-z);pitch=.21
}
function hud21(r){
 const n=station22(r),point=point21(r),d=Math.atan2(point[0]-P.x,-P.s-point[2])-yaw;
 const title=r.drill!==undefined?(r.style==='solo'?'Übung':'Geführt'):r.style==='time'?fmt(r.ticks*H):paths21[r.style];
 const el=$('trial');
 set13('stop21',(r.drill!==undefined?'':(n+1)+'/5  ')+stops21[n]);set13('clock21',title);set13('job21',hint21(r));
 const gap=gap23(r),spot=$('gap23');if(spot.dataset.is!==gap){spot.dataset.is=gap;spot.innerHTML=gap}
 const rail=el.querySelector('.track21');
 if(rail.dataset.n!==String(n)){rail.dataset.n=n;[...rail.children].forEach((v,i)=>v.className=i<n&&i>=(r.drill??0)?'passed':i===n?'now':'')}
 el.querySelector('.arrow21').style.transform='rotate('+(n?d:0)+'rad)';
 $('hud').classList.toggle('show21',r.style==='guide'&&cue21(r));
 hoop.visible=n>0&&P.mode!=='pipe'&&P.mode!=='pull'&&P.mode!=='bar'&&hypot(P.x-point[0],P.s+point[2])>1.65;
 if(hoop.visible){
  hoop.position.set(...point);hoop.scale.setScalar(n===4?.88:.48);
  hoop.rotation.set(0,Math.atan2(P.x-point[0],-P.s-point[2]),0)
 }
}
function view21(dt){
 const r=P.race;
 if(r?.id!==2||manual22(r)||!followCam||viewOwner!==null||drag||padLook16||P.mode==='wire'||P.mode==='pipe'||P.mode==='pull')return;
 const goal=r.phase===11?2.15:r.phase>=10?1.35:r.phase>=5?PI:r.phase>=3?-PI/2:PI;
 yaw=turn13(yaw+turn13(goal-yaw)*(1-Math.exp(-dt*(calm?2:5))))
}
