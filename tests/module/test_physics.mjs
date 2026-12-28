// Dachstrecke: 31 Bewegungsfaelle mit 120 Schritten je Sekunde.
import test from 'node:test';
import { rechne, weg } from './laden.mjs';

const faelle = rechne(['hero', 'course'], () => {
 const faelle=[],fall=(name,f)=>faelle.push([name,()=>{events=()=>{};practice=false;startAt();f()}]),advance=(n,i={})=>{for(let j=0;j<n;j++)step(i)},place=o=>Object.assign(P,o),controls=werte.route;
 fall('Kurzer und langer Sprung',()=>{let apex=[];for(let hold of [false,true]){startAt();step({jump:true,hold});let m=0;while(!P.ground){step({hold});m=Math.max(m,P.y)}apex.push(m)}assert(apex[1]>apex[0]+.55)});
 fall('Kein Doppelsprung',()=>{step({jump:true,hold:true});advance(12,{hold:true});let v=P.vy;step({jump:true});assert(P.vy<v)});
 fall('Spaetsprung nach 8 Takten',()=>{place({y:1,ground:false});advance(8);step({jump:true,hold:true});assert(P.vy>8)});
 fall('Kein Spaetsprung nach 14 Takten',()=>{place({y:1,ground:false});advance(14);step({jump:true});assert(P.vy<0)});
 fall('Sprung kurz vor der Landung wird gemerkt',()=>{place({y:.16,ground:false,coy:0,vy:-2.3});step({jump:true});advance(9,{hold:true});assert(P.vy>7)});
 fall('Huerde nur mit Tempo',()=>{advance(204,{z:1});assert(P.s<7.4&&P.k!=='vault')});
 fall('Leiter bis nach oben',()=>{place({s:26,y:.25});step({act:true});assert(P.mode==='climb');advance(180);assert(P.y===3.55&&P.ground)});
 fall('Kante loslassen',()=>{place({s:27.685,y:2,ground:false});step({z:1});assert(P.mode==='hang');step({low:true});assert(!P.mode&&P.vy<0)});
 fall('Kein Bild aus der Ferne',()=>{advance(120,{act:true});assert(!P.paint&&!P.mode)});
 fall('Bild zaehlt einmal und erst am Ende',()=>{place({s:22,y:.25});step({act:true});advance(130);assert(!P.paint);advance(31);assert(P.paint===1);step({act:true});assert(!P.mode)});
 fall('Kein Aufstehen unter dem Tor',()=>{place({s:55,y:3.55,low:true});step({jump:true});assert(P.low&&P.ground)});
 fall('Stehend nicht durch das Tor',()=>{startAt(3);advance(110,{sprint:true,z:1});assert(P.s<54)});
 fall('Sensor bemerkt lauten Lauf',()=>{startAt(3);place({s:57.03});advance(43,{sprint:true,z:1});assert(P.falls===1&&P.penalty===2)});
 fall('Seitenschritt hat eine Pause',()=>{step({dodge:true,x:1});advance(23);step({dodge:true,x:1});assert(!P.dash&&P.x>1.5)});
 fall('Sturz ins Wasser behaelt die Bilder',()=>{place({s:81,y:-2.68,ground:false,vy:-9,paint:3,cp:4});step({});assert(P.s===69&&P.falls===1&&P.paint===3)});
 fall('Wandsprung braucht eine Wand',()=>{place({s:80,x:0,ground:false,coy:0,y:4,vy:1});step({jump:true,z:1,sprint:true});assert(P.k!=='kick')});
 fall('Zug erst mit allen Bildern',()=>{place({s:138,y:1.55,paint:5});step({act:true});assert(!P.done&&P.s===69)});
 fall('Aufgezeichneter Lauf bei 24 bis 144 Bildern je Sekunde',()=>{for(let hz of [24,30,60,90,120,144]){startAt();let n=0,t=0;while(n<controls.length){t+=1/hz;while(t+1e-10>=H&&n<controls.length){step(controls[n++]);t-=H}}assert(P.done&&P.falls===0&&P.paint===7&&P.cp===7)}});
 fall('Alle Uebungsstarts stehen sicher',()=>{practice=true;for(let j=0;j<8;j++){startAt(j);advance(120);assert(P.cp===j&&P.ground&&P.falls===0&&P.time===0)}});
 fall('Sohlen beruehren den Boden',()=>{let h=writer();for(let k of ['idle','walk','sneak','spray','hide','balance','pose'])for(let j=0;j<12;j++){h.pose(k,j/12,j/12);h.root.updateMatrixWorld();let q=new T.Box3().setFromObject(h.root,true);assert(abs(q.min.y)<.001,k+' : '+q.min.y);if(k==='sneak'||k==='hide')assert(q.max.y<1.64)}});
 fall('Vorschau veraendert nichts',()=>{place({s:13,v:8.9});let i={sprint:true,z:1,hold:true};step({...i,jump:true});let evt=0;events=()=>evt++;let old=JSON.stringify(P),ref=P,pre=forecast(i);assert(pre&&pre.s>16.5&&P===ref&&old===JSON.stringify(P)&&evt===0);advance(pre.ticks,i);assert(P.ground&&P.s===pre.s&&P.x===pre.x&&P.y===pre.y)});
 fall('Keine Vorschau bei Sturz, Griff oder Wand',()=>{place({x:6,s:43,y:3,ground:false});assert(forecast({})===null);place({x:0,s:98.69,y:3.5,v:8,ground:false});assert(forecast({z:1})===null);place({wall:.1});assert(forecast({})===null)});
 fall('Lauf mit Vorschau in jedem Takt',()=>{let predictions=0;for(let i of controls){step(i);if(forecast(i))predictions++}assert(predictions>200&&P.done&&P.falls===0&&P.paint===7)});
 fall('Sprint aus dem Stand vor der Huerde',()=>{advance(220,{z:1});assert(P.s<7.4);advance(60,{z:1,sprint:true});assert(P.s>10)});
 fall('Hoeheres Dach haelt seitlich stand',()=>{place({s:16.41,x:0,y:.215,ground:false,v:6,vy:0,coy:0});step({z:1});assert(P.s<16.415&&!P.ground)});
 fall('Spruehen vor dem Ende abbrechen',()=>{for(let cmd of [{jump:true},{low:true}]){startAt();place({s:22,y:.25});step({act:true});advance(137);assert(P.mode==='spray');step(cmd);assert(P.ground&&!P.mode&&!P.paint&&!P.buffer);step({act:true});advance(165);assert.equal(P.paint,1)}});
 fall('Kein Spruehen von der falschen Seite',()=>{place({s:22,x:2.65,y:.25});step({act:true});assert(!P.mode)});
 fall('Kleinste Stickbewegung startet die Uhr',()=>{advance(120,{z:.007});assert(P.s>1&&P.ticks===120&&P.time===1)});
 fall('Huepfen auf der Stelle gibt keine Kombo',()=>{for(let i=0;i<6;i++){step({jump:true,hold:true});advance(108,{hold:true})}assert(P.ground&&P.best===1)});
 fall('Leiter ohne Sprung in der Bahn',()=>{place({s:25.6,y:.25,x:.92});step({act:true});let gap=0;while(P.mode){let a=[P.x,P.y,P.s];step({});gap=max(gap,hypot(P.x-a[0],P.y-a[1],P.s-a[2]))}assert(gap<.12&&P.y===3.55)});
 fall('Nebenweg mit allen Zwischenzeiten',()=>{let seen=new Set();for(let i of werte.alt){step(i);seen.add(P.mode)}assert(P.done&&P.paint===7&&bits(P.coins)===9&&!P.falls&&seen.has('climb')&&!seen.has('rail'));assert.equal(P.marks.filter(Boolean).length,8)});
 return faelle
}, { werte: { route: weg('route'), alt: weg('alt') } });

for (const [name, lauf] of faelle) test('Physik: ' + name, lauf);
