# Edited silent capture. 120 simulation ticks per second, 24 fps.
import subprocess,base64
exec(open('test/browser.py').read().split('results=')[0])
t.set_viewport_size(dict(width=1280,height=720))
E("sound=false;prefQuality='1';mobile=true;change('home');resize();draw(0)")
with subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-threads','2','-movflags','+faststart','out/DEJA_VU_Nachtpost_R10.mp4'],stdin=subprocess.PIPE) as m:
 def shot(n):
  a=t.screenshot(type='jpeg',quality=96,timeout=90000)
  for i in range(n):m.stdin.write(a)
 shot(24);E("$('courier').click()");shot(44)
 E("start10();draw(.04)");shot(25)
 route=json.loads(Path('test/inputs10.json').read_text())
 E("a=>{window.input10=a;window.pos10=0}",route)
 n=(len(route)-1)//5
 for i in range(0,n,6):
  a=E("""count=>{
   let arr=[];
   for(let f=0;f<count;f++){
    for(let j=0;j<5;j++){exploreStep(input10[pos10++]);tick10()}
    let turn=(s,w)=>smooth(clamp((pos10-s)/w));
    yaw=-2.996-1.7164*turn(70,130)-1.5708*turn(570,170)+1.48*turn(1150,160)-1.48*turn(1440,190);
    pitch=.30-.14*turn(115,110)+.41*turn(545,220)-.30*turn(920,110);
    clock+=1/24;draw(1/24);
    arr.push(renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1])
   }return arr
  }""",min(6,n-i))
  for frame in a:m.stdin.write(base64.b64decode(frame))
  if i%48==0:print('frames',i,'/',n,flush=True)
 E("while(pos10<input10.length&&mode==='game'){exploreStep(input10[pos10++]);tick10()}")
 print(E("[$('sheet').textContent,mode,P.x,-P.s]"))
 assert E("mode==='finish'&&$('sheet').textContent.includes('Entdeckt0 ×')")
 shot(49)
 assert not errors and not requests
 m.stdin.close()
 assert m.wait()==0
b.close();p.stop()
