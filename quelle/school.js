// The practice ground of free play: four starts in the city. The line at the bottom says what to do until it has been done once.
// The classic training with its stops waits below. The pause opens the same sheet without it, it would leave the city.
const starts27=[
 ['wall','Fassade','Klettern halten, oben seitwärts hangeln'],
 ['roof','Vom Dach','Weich landen: Tief kurz vor dem Boden'],
 ['square','Platz','Salto im Stand, im Lauf und zur Seite'],
 ['gap','Von Dach zu Dach','Mit Anlauf über die Gasse']
];
const homeOf27=id=>town.map.homes.find(h=>h.id===(id==='gap'?19:59));
function park27(fromPause=false){
 dialog('training','Dachparkour','<div class="grid" id="starts27">'+starts27.map(([id,name,note])=>'<button id="go27'+id+'">'+name+'<small>'+note+'</small></button>').join('')+'</div><p id="facts27">160 Leben. Bis vier Meter fällst du ohne Schaden, darüber kostet ein Sturz höchstens 12.</p>'+
  '<label class="row sw13"><span>Taste neben dem Sprung: Salto<small>Aus: Seitenschritt. Im Zeitlauf und nachts immer Seitenschritt</small></span><input type="checkbox" role="switch" id="key27" '+(dash27==='salto'?'checked':'')+'></label>'+(fromPause?'':'<button id="classic27">Klassisches Training<small>Kranbrücke und Seitendächer mit Lernstopps</small></button>'),
  [[fromPause?'Zurück':'Zum Menü',()=>fromPause?townPause():change('home')]]);
 for(const [id] of starts27)$('go27'+id).onclick=()=>launch27(id);
 $('key27').onchange=e=>{dash27=e.target.checked?'salto':'schritt';savePrefs()};if(!fromPause)$('classic27').onclick=training
}
/** Builds what is missing of the city first, counted on the button. Leaving the sheet drops the start, the city is finished beside the menu. */
function launch27(id){
 unlock();if(town){place27(id);return}
 const b=$('go27'+id),note=b.querySelector('small'),show=n=>{note.textContent='Stadt wird aufgebaut … '+n+' %'};
 for(const a of $('sheet').querySelectorAll('button,input'))if(!a.closest('.choices'))a.disabled=true;
 $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});show(0);
 setTimeout(()=>hurry14(show,()=>{if(b.isConnected)place27(id)},()=>{},'training'),20)
}
/** Where a start stands: feet, or null if something is in the way there. */
function spot27(id){
 const h=homeOf27(id);if(!h)return null;
 const up=id==='roof'||id==='gap',x=id==='gap'?h.x:h.x-h.w*.2,z=id==='gap'?h.z-h.d*.5+2.4:id==='roof'?h.z-h.d*.1:h.z+h.d*.5+(id==='square'?4.65:1.38);
 const g=townSurface(x,z,up?100:h.Y+.7);
 return g&&(up?g.house===h:!g.house)&&!blockTown(x,z,g.y,1.91,.3)?{x,z,y:g.y,type:g.type}:null
}
function place27(id){
 const warned=enterTown(0),q=spot27(id);if(!q){if(!warned)say('Der Startplatz ist gerade belegt',2);return}
 Object.assign(P,{x:q.x,y:q.y,s:-q.z,surface:q.type,face:PI,safe:[q.x,q.y,-q.z],route27:{id,done:0}});yaw=0;pitch={wall:.1,square:.17}[id]||.27;
 if(!warned)say(starts27.find(a=>a[0]===id)[1],1.6)
}
/** The line for a practice start, empty when nothing is to be said. It only reads the figure and never moves it. */
function routeHint27(p){
 const r=p.route27;if(!r||p.race||night)return '';
 const h=homeOf27(r.id),z=-p.s,on=p.ground?townSurface(p.x,z,p.y+.06)?.house:null,grab=key13('Klettern halten','V halten','LT halten');
 if(!r.done&&(r.id==='wall'?on===h:r.id==='roof'?p.ground&&!on&&p.hush>0:r.id==='square'?p.mode==='salto':on?.id===70))r.done=max(H,p.time);
 if(r.done){
  if(p.time-r.done>5){p.route27=null;return ''}
  return '✓  '+{wall:'Oben! Der Rand trägt dich auch seitwärts',roof:'Weich gelandet, ohne Schaden',square:'Salto! Der Stick gibt die Richtung',gap:'Geschafft, du bist drüben'}[r.id]
 }
 if(hypot(p.x-h.x,z-h.z)>45){p.route27=null;return ''}
 if(p.mode)return '';
 if(r.id==='wall')return grab+'  ·  hinauf';
 if(r.id==='square')return mobile&&!padTalk13&&dash27!=='salto'?'Salto unter Optionen, Steuerung einschalten':key13('Salto antippen','B drücken','Linken Stick drücken')+'  ·  im Stand oder im Lauf';
 if(r.id==='roof')return on?'Geradeaus über die Kante laufen':p.ground?grab+'  ·  nochmals aufs Dach':key13('Tief','C','B')+' kurz vor dem Boden';
 if(!p.ground)return key13('Sprung','Leertaste','A')+' halten';
 if(on!==h)return grab+'  ·  zurück aufs Dach';
 return z-(h.z-h.d*.5)>1.55?key13('Stick ganz nach vorne','Shift + W: Anlauf','RT und vorwärts: Anlauf'):key13('Jetzt Sprung halten','Jetzt Leertaste halten','Jetzt A halten')
}
