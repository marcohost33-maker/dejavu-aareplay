import test from 'node:test';
import { rechne } from './laden.mjs';

test('Stick: 72 Richtungen, Totzone, stetiges Tempo, Hysterese', () => {
 rechne(['hero', 'course', 'pads'], () => {
  let n=0;
  for(let rot=0;rot<360;rot+=5){
   let angle=rot*PI/180,prior=0;gait='idle';
   for(let j=0;j<=125;j++){
    let v=steer(j*cos(angle)/100,j*sin(angle)/100,.135);
    stick=v;gait=gaitAt(v.v,gait);let r=stickDrive(),speed=hypot(r.x,r.z)*(r.quiet?2.48:r.fast?8.9:5.35);
    assert(speed>=prior-1e-6&&speed<=8.90001);
    if(j<14)assert.equal(speed,0);
    if(j>=100)assert(abs(speed-8.9)<1e-6);
    assert(!(r.fast&&r.quiet));prior=speed;n++
   }
  }
  assert.equal(n,9072);
  assert.equal(gaitAt(.31,'quiet'),'quiet');assert.equal(gaitAt(.33,'walk'),'walk');
  assert.equal(gaitAt(.75,'fast'),'fast');assert.equal(gaitAt(.75,'walk'),'walk');
  assert.equal(steer(.01,.01,.135).v,0)
 }, { vorspann: 'let stick={x:0,z:0};' });
});
