// First steps in the city. One thing at a time, said where it is needed and gone as soon as it is done once.
// Whoever already does it never reads the line. After walking and looking around, hints of the place such as a gate or a wall come first.
const steps13=[
 ['lauf','Laufen',()=>key13((mirror?'Rechter':'Linker')+(viewPad?' Stick: laufen':' Daumen: laufen'),'WASD laufen','Linker Stick: laufen')],
 ['blick','Umsehen',()=>key13(viewPad?(mirror?'Linker':'Rechter')+' Stick: umsehen':(mirror?'Links':'Rechts')+' ziehen: umsehen','Maus ziehen: umsehen','Rechter Stick: umsehen')],
 ['spray','Sprayen',()=>'Zum Rolltor, dann '+key13('Spray','E','X')],
 ['sprung','Springen',()=>key13('Sprung','Leertaste','A')+': halten für mehr Höhe'],
 ['sprint','Sprinten',()=>key13('Stick ganz nach aussen: Sprint','Shift halten: Sprint','RT halten: Sprint')],
 ['kletter','Klettern',()=>'Zu einer Hauswand, dann '+key13('Klettern','V','LT')+' halten'],
 ['dose','Goldene Dose',()=>key13('Pfeil oben folgen  ·  antippen: Blick hin','Dem Pfeil oben zur Dose folgen  ·  F: Blick dorthin','Dem Pfeil oben zur Dose folgen  ·  rechten Stick drücken: Blick dorthin')],
 // Last, so that whoever has finished the first seven still reads about the new key once.
 ['aktion','Aktion',()=>key13('Aktion','G','Kreuz')+': reden, klingeln, aufheben']
];
const allSteps13=(1<<steps13.length)-1;
const learn13={mask:-1,seen:0,rest:0,rounds:0,way:0,run:0,look:0,ok:0,note:'',ground:true,x:0,s:0};
/** No stored progress: somebody who has already played knows the basics. */
function learnStart13(known){if(learn13.mask<0)learn13.mask=known?allSteps13:0}
function learnAgain13(on){Object.assign(learn13,{mask:on?0:allSteps13,seen:0,rest:0,rounds:0,way:0,run:0,look:0,ok:0})}
/** Next open step, -1 when there is none. The gate only counts while one is close enough to be seen. */
function step13(){
 for(let i=0;i<steps13.length;i++)if(!(learn13.mask&1<<i)&&(steps13[i][0]!=='spray'||gateNear13()))return i;
 return -1
}
function gateNear13(){for(let i=0;i<4;i++){const [,x,z]=station(i);if(hypot(P.x-x,P.s+z)<30)return true}return false}
function did13(id){
 const l=learn13,i=steps13.findIndex(s=>s[0]===id);if(l.mask&1<<i)return;
 const now=step13()===i&&l.rest<=0;l.mask|=1<<i;
 if(now){l.seen=l.rounds=0;l.ok=1.2;l.note='✓  '+steps13[i][1];ping(520,.09,780)}
 if(l.mask===allSteps13){l.ok=0;say('Das sitzt. Die Stadt gehört dir!',2.2)}
 savePrefs()
}
function learnTick13(dt){
 const l=learn13;if(l.mask===allSteps13||l.mask<0)return;
 const d=hypot(P.x-l.x,P.s-l.s);l.x=P.x;l.s=P.s;
 if(P.ground&&d<1.5)l.way+=d;if(l.way>3)did13('lauf');
 if(l.look>.5)did13('blick');
 if(P.mode==='ink')did13('spray');
 if(l.ground&&!P.ground&&P.vy>3)did13('sprung');l.ground=P.ground;
 l.run=P.ground&&!P.mode&&hypot(P.vx,P.v)>7.2?l.run+dt:0;if(l.run>.7)did13('sprint');
 if(P.mode==='climb'||P.mode==='hang'||P.mode==='pipe'&&P.pipe.v>1)did13('kletter');
 if(count13())did13('dose');
 // The tick mark waits until the line is free again, climbing and painting have their own.
 if(!P.mode)l.ok=max(0,l.ok-dt);
 // Nobody has to obey. After a while the line rests, after three rounds it stays away.
 if(l.rest>0){l.rest-=dt;return}
 if(!$('hint').hidden&&$('hint').dataset.step)l.seen+=dt;
 if(l.seen>14){l.seen=0;l.rest=25;if(++l.rounds>2){l.rounds=l.rest=0;const i=step13();if(i>=0)l.mask|=1<<i;savePrefs()}}
}
/** The first two steps and every tick mark may cover a hint of the place. */
function early13(){return learn13.ok>0||learn13.mask>=0&&(learn13.mask&3)!==3}
/** The line for the bottom of the picture, empty when nothing is to be said. */
function learnLine13(){
 const l=learn13,i=step13();if(tour.active||night||P.race||P.mode||writing)return '';
 return l.ok>0?l.note:i<0||l.rest>0?'':steps13[i][2]()
}
