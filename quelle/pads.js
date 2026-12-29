// Two independent touch contacts. Amount is radial after dead-zone subtraction.
const viewStick={x:0,z:0};
let viewOwner=null,sneakLock=false,gait='idle',lookSpeed=1,allowDrag=true;
function steer(x,y,dead){
 const r=hypot(x,y),v=clamp((r-dead)/(1-dead)),k=v/(r||1);
 return {x:x*k,z:-y*k,v}
}
function gaitAt(r,old){
 if(r<.002)return 'idle';
 if(sneakLock||r<(old==='quiet'?.36:.30))return 'quiet';
 if(r>(old==='fast'?.72:.76))return 'fast';
 return 'walk'
}
function setGait(){
 let r=hypot(stick.x,stick.z);gait=gaitAt(r,gait);
 $('stick').dataset.gear=gait;
 $('pace').textContent=({idle:sneakLock?'LEISE':'LAUFEN',quiet:'LEISE',walk:'GEHEN',fast:'SPRINT'})[gait];
 $('quiet').setAttribute('aria-pressed',sneakLock)
}
function releasePad(left){
 const pad=left?$('stick'):$('viewStick'),id=left?owner:viewOwner,v=left?stick:viewStick;
 if(left)owner=null;else viewOwner=null;
 v.x=v.z=0;pad.firstElementChild.style.transform='';pad.style.transform='';pad.classList.remove('held');
 if(left)setGait();
 if(id!=null&&pad.hasPointerCapture(id))pad.releasePointerCapture(id)
}
function bindPad(left){
 let pad=$(left?'stick':'viewStick'),v=left?stick:viewStick;
 const own=()=>left?owner:viewOwner;
 function update(e){
  if(own()!==e.pointerId)return;
  let b=pad.getBoundingClientRect(),r=.4*min(b.width,b.height);if(!r){releasePad(left);return}
  let x=(e.clientX-b.x-b.width*.5)/r,y=(e.clientY-b.y-b.height*.5)/r;
  let a=steer(x,y,left?.135:.14);
  v.x=a.x;v.z=a.z;if(left)setGait();
  let k=r*.85/max(1,hypot(x,y));
  pad.firstElementChild.style.transform='translate('+x*k+'px,'+y*k+'px)'
 }
 pad.take13=e=>{
  if(own()!==null||mode!=='game'||demo)return false;
  try{pad.setPointerCapture(e.pointerId)}catch{return false}
  if(left)owner=e.pointerId;else {drag=null;viewOwner=e.pointerId;}
  pad.classList.add('held');update(e);return true
 };
 pad.onpointerdown=e=>{if(e.button===0&&pad.take13(e))e.preventDefault()};
 pad.onpointermove=update;pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(own()===e.pointerId)releasePad(left)};
 pad.oncontextmenu=e=>e.preventDefault()
}
function aimStick(dt){
 if(viewOwner===null||demo||writing)return;
 let {x,z}=viewStick,k=(.32+.68*hypot(x,z))*dt*lookSpeed;
 yaw+=2.57*k*x;yaw=Math.atan2(sin(yaw),cos(yaw));
 pitch=clamp(pitch-1.74*k*z,.085,.93)
}
function stickDrive(){
 let r=min(1,hypot(stick.x,stick.z)),quiet=gait==='quiet',fast=gait==='fast';
 let pace=quiet?2.48*min(1,r/(sneakLock?.88:.36)):r<=.74?5.35*r/.74:5.35+3.55*((r-.74)/.26)**1.35;
 let k=min(1,pace/(quiet?2.48:fast?8.9:5.35))/(r||1);
 return {x:k*stick.x,z:k*stick.z,quiet,fast}
}
function setupPads(){
 bindPad(true);bindPad(false);setGait();
 $('quiet').onclick=()=>{sneakLock=!sneakLock;setGait()};
 $('pen').onclick=()=>openSketch('pen');
 window.addEventListener('orientationchange',clear)
}
