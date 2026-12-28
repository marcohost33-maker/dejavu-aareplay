const fs=require('fs'),assert=require('node:assert/strict'),THREE=require('../src/three.min.js');
let controls=JSON.parse(fs.readFileSync('test/route.json'));eval(fs.readFileSync('src/hero.js','utf8')+'\n'+fs.readFileSync('src/course.js','utf8')+'\n('+check.toString()+')()');
function check(){
 let ok=[],test=(name,f)=>{startAt();f();ok.push(name)},advance=(n,i={})=>{for(let j=0;j<n;j++)step(i)},place=o=>Object.assign(P,o);
 test('Short and long jump',()=>{let apex=[];for(let hold of [false,true]){startAt();step({jump:true,hold});let m=0;while(!P.ground){step({hold});m=Math.max(m,P.y)}apex.push(m)}assert(apex[1]>apex[0]+.55);console.log('Height',apex)});
 test('No double jump',()=>{step({jump:true,hold:true});advance(12,{hold:true});let v=P.vy;step({jump:true});assert(P.vy<v)});
 test('Coyote 8 ticks',()=>{place({y:1,ground:false});advance(8);step({jump:true,hold:true});assert(P.vy>8)});
 test('No coyote 14 ticks',()=>{place({y:1,ground:false});advance(14);step({jump:true});assert(P.vy<0)});
 test('Buffered jump before landing',()=>{place({y:.16,ground:false,coy:0,vy:-2.3});step({jump:true});advance(9,{hold:true});assert(P.vy>7)});
 test('Vault only at speed',()=>{advance(204,{z:1});assert(P.s<7.4&&P.k!=='vault')});
 test('Ladder commit',()=>{place({s:26,y:.25});step({act:true});assert(P.mode==='climb');advance(180);assert(P.y===3.55&&P.ground)});
 test('Edge cancel',()=>{place({s:27.685,y:2,ground:false});step({z:1});assert(P.mode==='hang');step({low:true});assert(!P.mode&&P.vy<0)});
 test('No paint at distance',()=>{advance(120,{act:true});assert(!P.paint&&!P.mode)});
 test('Paint once after full commit',()=>{place({s:22,y:.25});step({act:true});advance(130);assert(!P.paint);advance(31);assert(P.paint===1);step({act:true});assert(!P.mode)});
 test('No standing under gate',()=>{place({s:55,y:3.55,low:true});step({jump:true});assert(P.low&&P.ground)});
 test('Standing cannot cross gate',()=>{startAt(3);advance(110,{sprint:true,z:1});assert(P.s<54)});
 test('Sensor catches loud run',()=>{startAt(3);place({s:57.03});advance(43,{sprint:true,z:1});assert(P.falls===1&&P.penalty===2)});
 test('Dodge cooldown',()=>{step({dodge:true,x:1});advance(23);step({dodge:true,x:1});assert(!P.dash&&P.x>1.5)});
 test('Water reset retains art',()=>{place({s:81,y:-2.68,ground:false,vy:-9,paint:3,cp:4});step({});assert(P.s===69&&P.falls===1&&P.paint===3)});
 test('Wall jump needs wall',()=>{place({s:80,x:0,ground:false,coy:0,y:4,vy:1});step({jump:true,z:1,sprint:true});assert(P.k!=='kick')});
 test('Train blocked without art',()=>{place({s:138,y:1.55,paint:5});step({act:true});assert(!P.done&&P.s===69)});
 test('No cumulative drift in replay',()=>{for(let hz of [24,30,60,90,120,144]){startAt();let n=0,t=0;while(n<controls.length){t+=1/hz;while(t+1e-10>=H&&n<controls.length){step(controls[n++]);t-=H}}assert(P.done&&P.falls===0&&P.paint===7&&P.cp===7)}});
 test('All practice starts',()=>{practice=true;for(let j=0;j<8;j++){startAt(j);advance(120);assert(P.cp===j&&P.ground&&P.falls===0&&P.time===0)}});
 test('Static sole contact',()=>{let h=writer();for(let k of ['idle','walk','sneak','spray','hide','balance','pose'])for(let j=0;j<12;j++){h.pose(k,j/12,j/12);h.root.updateMatrixWorld();let q=new T.Box3().setFromObject(h.root,true);assert(abs(q.min.y)<.001,k+' : '+q.min.y);if(k==='sneak'||k==='hide')assert(q.max.y<1.64)}})
 test('Forecast leaves player, inputs and events untouched',()=>{place({s:13,v:8.9});let i={sprint:true,z:1,hold:true};step({...i,jump:true});let evt=0;events=()=>evt++;let old=JSON.stringify(P),ref=P,pre=forecast(i);assert(pre&&pre.s>16.5&&P===ref&&old===JSON.stringify(P)&&evt===0);advance(pre.ticks,i);assert(P.ground&&P.s===pre.s&&P.x===pre.x&&P.y===pre.y);events=()=>{}});
 test('No forecast on fall, grip or active wall',()=>{place({x:6,s:43,y:3,ground:false});assert(forecast({})===null);place({x:0,s:98.69,y:3.5,v:8,ground:false});assert(forecast({z:1})===null);place({wall:.1});assert(forecast({})===null)});
 test('Replay with forecasts on every tick',()=>{let predictions=0;for(let i of controls){step(i);if(forecast(i))predictions++}assert(predictions>200&&P.done&&P.falls===0&&P.paint===7)});
 test('Sprint from blocked stance at hurdle',()=>{advance(220,{z:1});assert(P.s<7.4);advance(60,{z:1,sprint:true});assert(P.s>10)});
 test('Higher roof resists horizontal penetration',()=>{place({s:16.41,x:0,y:.215,ground:false,v:6,vy:0,coy:0});step({z:1});assert(P.s<16.415&&!P.ground)});
 test('Spray cancellation before commit',()=>{for(let cmd of [{jump:true},{low:true}]){startAt();place({s:22,y:.25});step({act:true});advance(137);assert(P.mode==='spray');step(cmd);assert(P.ground&&!P.mode&&!P.paint&&!P.buffer);step({act:true});advance(165);assert.equal(P.paint,1)}});
 test('Cannot spray from opposite side',()=>{place({s:22,x:2.65,y:.25});step({act:true});assert(!P.mode)});
 test('Analog creep starts clock',()=>{advance(120,{z:.007});assert(P.s>1&&P.ticks===120&&P.time===1)});
 test('Jumping on same tile cannot farm combo',()=>{for(let i=0;i<6;i++){step({jump:true,hold:true});advance(108,{hold:true})}assert(P.ground&&P.best===1)});
 test('Continuous ladder approach',()=>{place({s:25.6,y:.25,x:.92});step({act:true});let gap=0;while(P.mode){let a=[P.x,P.y,P.s];step({});gap=max(gap,hypot(P.x-a[0],P.y-a[1],P.s-a[2]))}assert(gap<.12&&P.y===3.55)});
 test('Alternate path no rail and all splits',()=>{practice=false;let seen=new Set();for(let i of JSON.parse(fs.readFileSync('test/alt.json'))){step(i);seen.add(P.mode)}assert(P.done&&P.paint===7&&bits(P.coins)===9&&!P.falls&&seen.has('climb')&&!seen.has('rail'));assert.equal(P.marks.filter(Boolean).length,8)});
 console.log(ok.length,'PASS',ok)
}
