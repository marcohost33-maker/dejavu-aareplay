// CPU renderer for this scene: same meshes and camera, separate color and reciprocal depth buffers.
function inkRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true}),info={render:{frame:0,calls:0,triangles:0}};
 const matrix=new T.Matrix4(),view=new T.Matrix4(),frustum=new T.Frustum(),textures=new WeakMap(),baked=new WeakMap();
 let W,Ht,image,pixels,zbuf,ratio=1,fx,fy,tint=0,writeDepth=true,blend=false,tex=null,both=false,lit=false;
 const pack=(r,g,b)=>0xff000000|r|(g<<8)|(b<<16);
 const sRGB=x=>min(255,Math.round(x<=.0031308?x*3294.6:269.025*x**(1/2.4)-14.025));
 function size(w,h){
  w=max(1,Math.round(w*ratio));h=max(1,Math.round(h*ratio));if(w===W&&h===Ht)return;
  canvas.width=W=w;canvas.height=Ht=h;image=ctx.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);zbuf=new Float32Array(w*h)
 }
 function atlas(map){
  let im=map.image;if(!im?.width)return null;
  let m=textures.get(im);if(m&&m.rev===map.version)return m;
  let cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
  let g=cv.getContext('2d',{willReadFrequently:true});g.translate(0,cv.height);g.scale(1,-1);g.drawImage(im,0,0);
  let levels=[];
  for(;;){
   let w=cv.width,h=cv.height;
   levels.push({w,h,p:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)});
   if(w<12||h<12)break;
   let t=document.createElement('canvas');t.width=w>>1;t.height=h>>1;g=t.getContext('2d',{willReadFrequently:true});g.drawImage(cv,0,0,t.width,t.height);cv=t
  }
  levels.rev=map.version;textures.set(im,levels);return levels
 }
 const dst=new Float64Array(6*50000),flags=new Uint8Array(50000);
 function raster(a,b,c){
  let ax=dst[a],ay=dst[a+1],bx=dst[b],by=dst[b+1],cx=dst[c],cy=dst[c+1];
  let X=bx-ax,Y=by-ay,U=cx-ax,V=cy-ay,det=X*V-Y*U;
  if((!both&&det>=0)||Math.abs(det)<.13)return;
  let x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(W-1,Math.floor(max(ax,bx,cx))),
      y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(Ht-1,Math.floor(max(ay,by,cy)));
  if(x1<x0||y1<y0)return;
  let du=V/det,dv=-Y/det,z=dst[a+2],zu=dst[b+2]-z,zv=dst[c+2]-z,dz=zu*du+zv*dv;
  let R=dst[a+3],G=dst[a+4],B=dst[a+5],ru=dst[b+3]-R,rv=dst[c+3]-R,gu=dst[b+4]-G,gv=dst[c+4]-G,bu=dst[b+5]-B,bv=dst[c+5]-B;
  let flat=pack(R,G,B),u0=0,v0=0;
  let level=null,tw=0,th=0,footprint=0,dr=ru*du+rv*dv,dg=gu*du+gv*dv;
  if(tex){
   let zz=(z+dst[b+2]+dst[c+2])/3;
   const dzY=(zv*X-zu*U)/det,avgU=(R+dst[b+3]+dst[c+3])/(3*zz),avgV=(G+dst[b+4]+dst[c+4])/(3*zz);
   const dx=max(abs(dr-avgU*dz)*tex[0].w,abs(dg-avgV*dz)*tex[0].h)/zz;
   const dy=max(abs((rv*X-ru*U)/det-avgU*dzY)*tex[0].w,abs((gv*X-gu*U)/det-avgV*dzY)*tex[0].h)/zz;
   footprint=zz*max(dx,dy*.76);let lod=min(tex.length-1,Math.floor(Math.log2(max(1,footprint/zz))));
    level=tex[lod];tw=level.w;th=level.h
  }
  info.render.triangles++;
  for(let y=y0;y<=y1;y++){
   let low=x0,high=x1;
   if((x1-x0)>12){
    let L=1e9,J=-1e9;
    if((ay<=y&&by>=y||by<=y&&ay>=y)&&Y!==0){let d=ax+(y-ay)*X/Y;L=d;J=d}
    if((ay<=y&&cy>=y||cy<=y&&ay>=y)&&V!==0){let d=ax+(y-ay)*U/V;L=min(L,d);J=max(J,d)}
    if((by<=y&&cy>=y||cy<=y&&by>=y)&&by!==cy){let d=bx+(y-by)*(cx-bx)/(cy-by);L=min(L,d);J=max(J,d)}
    low=max(x0,Math.ceil(L));high=min(x1,Math.floor(J))
   }
   let u=((low-ax)*V-(y-ay)*U)/det,v=((y-ay)*X-(low-ax)*Y)/det,iz=z+u*zu+v*zv;
   let j=y*W+low;
   if(tex&&high-low>12){let depth=max(.00001,iz+dz*(high-low)*.5);level=tex[min(tex.length-1,Math.floor(Math.log2(max(1,footprint/depth))))];tw=level.w;th=level.h}
   if(!tex&&!lit){
    for(let x=low;x<=high;x++,j++,u+=du,v+=dv,iz+=dz){
     if(iz<=zbuf[j]||u<-.00001||v<-.00001||u+v>1.00001)continue;
     let col=flat;
     if(iz<.033&&iz>.0001){
      let t=min(.88,(.033-iz)*29);
      col=pack((col&255)*(1-t)+167*t,((col>>8)&255)*(1-t)+57*t,((col>>16)&255)*(1-t)+191*t)
     }
     pixels[j]=col;if(writeDepth)zbuf[j]=iz
    }
    continue
   }
   for(let x=low;x<=high;x++,j++,u+=du,v+=dv,iz+=dz){
    if(iz<=zbuf[j]||u<-.00001||v<-.00001||u+v>1.00001)continue;
    let col=flat;
    if(tex){
     let it=1/iz,tx=(R+ru*u+rv*v)*it,ty=(G+gu*u+gv*v)*it;
     let px=((tx-Math.floor(tx))*tw)|0,py=((ty-Math.floor(ty))*th)|0;
     col=level.p[px+py*tw];let alpha=col>>>24;if(alpha<10)continue;
     if(alpha<252){
      let k=pixels[j],s=alpha/255,t=blend?1:1-s;
      col=pack(min(255,(col&255)*s+(k&255)*t),min(255,((col>>8)&255)*s+((k>>8)&255)*t),min(255,((col>>16)&255)*s+((k>>16)&255)*t))
     }
    }else if(lit)col=pack(R+ru*u+rv*v,G+gu*u+gv*v,B+bu*u+bv*v);
    if(iz<.033&&iz>.0001){
     let t=min(.88,(.033-iz)*29);
     col=pack((col&255)*(1-t)+167*t,((col>>8)&255)*(1-t)+57*t,((col>>16)&255)*(1-t)+191*t)
    }
    pixels[j]=col;if(writeDepth)zbuf[j]=iz
   }
  }
 }
 const near=.064,edge=[0,0,0,0],cut=49990*6;
 function project(k){
  let q=1/dst[k+2];dst[k]=W*.5+dst[k]*fx*q;dst[k+1]=Ht*.5-dst[k+1]*fy*q;dst[k+2]=q;
  if(tex){dst[k+3]*=q;dst[k+4]*=q}
 }
 function clip(a,b,c){
  // Behind-near vertices retain camera coordinates. Inside endpoints are unprojected here.
  let n=0,slot=cut;
  for(let j=0;j<3;j++){
   let f=j===0?a:j===1?b:c,t=j===0?b:j===1?c:a;
   let outF=flags[f]&1,outT=flags[t]&1;
   f*=6;t*=6;
   if(!outF)edge[n++]=f;
   if(!outF===!outT)continue;
   let i=outF?t:f,o=outF?f:t,D=1/dst[i+2],r=(near-dst[o+2])/(D-dst[o+2]);
   dst[slot]=mix(dst[o],(dst[i]-W*.5)*D/fx,r);
   dst[slot+1]=mix(dst[o+1],(Ht*.5-dst[i+1])*D/fy,r);dst[slot+2]=near;
   for(let k=3;k<6;k++)dst[slot+k]=mix(dst[o+k],dst[i+k]*(tex&&k<5?D:1),r);
   project(slot);edge[n++]=slot;slot+=6
  }
  if(n>=3)raster(edge[0],edge[1],edge[2]);if(n===4)raster(edge[0],edge[2],edge[3])
 }
 // Shapes without a list of corners simply take them in order.
 let rows=new Uint16Array(0);
 const row16=n=>{if(rows.length<n)rows=Uint16Array.from({length:n},(_,i)=>i);return rows.length===n?rows:rows.subarray(0,n)};
 function drawObject(o){
  let mat=o.material;writeDepth=mat.depthWrite;if(mat.isShaderMaterial||!frustum.intersectsObject(o))return;
  let g=o.geometry,attr=g.attributes,pts=attr.position.array,norm=attr.normal?.array,uv=attr.uv?.array,clr=attr.color?.array,I=g.index?g.index.array:row16(pts.length/3);
  if(pts.length/3>=49990)throw Error('Mesh zu gross');
  lit=mat.isMeshStandardMaterial===true;both=mat.side===T.DoubleSide;blend=mat.blending===T.AdditiveBlending;
  tex=mat.map?atlas(mat.map):null;if(mat.map&&!tex)return;
  let M=matrix.multiplyMatrices(view,o.matrixWorld).elements,N=o.matrixWorld.elements;
  let sr=mat.map?.repeat.x||1,st=mat.map?.repeat.y||1;
  let flat=o.userData.rgb8||baked.get(g),red=0,green=0,blue=0;
  if(!tex&&!lit){
   if(clr){if(!flat){flat=Uint8Array.from(clr,sRGB);baked.set(g,flat)}}
   else{red=sRGB(mat.color.r);green=sRGB(mat.color.g);blue=sRGB(mat.color.b)}
  }
  info.render.calls++;
  const groups=o.userData.cityGroups,own=attr.foot?.array,out=own&&mat.userData.house13&&light13.uCut.value.z>0?light13.uCut.value:null;
  for(let i=0;i<(groups?groups.length:1);i++){
   let range=groups?.[i];if(range&&!frustum.intersectsBox(range.box))continue;
   let first=range?range.start:0,limit=range?range.end:pts.length/3;
  for(let p=first*3,j=first;j<limit;p+=3,j++){
   let k=p*2,x=pts[p],y=pts[p+1],z=pts[p+2];
   let a=dst[k]=x*M[0]+y*M[4]+z*M[8]+M[12],b=dst[k+1]=x*M[1]+y*M[5]+z*M[9]+M[13],
   D=dst[k+2]=-(x*M[2]+y*M[6]+z*M[10]+M[14]);
   let f=D<near?1:0;
   if(D>134)f|=2;
   if(a*fx<-.5*W*D)f|=4;if(a*fx>.5*W*D)f|=8;if(b*fy<-.5*Ht*D)f|=16;if(b*fy>.5*Ht*D)f|=32;
   if(out&&own[j]>500&&abs(x*N[0]+y*N[4]+z*N[8]+N[12]-out.x)<out.z&&abs(x*N[2]+y*N[6]+z*N[10]+N[14]-out.y)<out.w)f|=64;
   flags[j]=f;
   if(tex){dst[k+3]=uv[2*j]*sr;dst[k+4]=uv[2*j+1]*st;dst[k+5]=0}
   else if(lit){
    x=norm[p];y=norm[p+1];z=norm[p+2];
    let nx=x*M[0]+y*M[4]+z*M[8],ny=x*M[1]+y*M[5]+z*M[9],nz=x*M[2]+y*M[6]+z*M[10];
    let d=max(0,-.44*nx+.64*ny+.64*nz),pink=max(0,nx*.9+.1*ny-.42*nz),ice=max(0,-.65*nx+.5*ny-.55*nz);
    let r=clr[p],q=clr[p+1],v=clr[p+2];
    let rim=r+q+v<.035?0:max(0,1-abs(nz));rim=rim*rim*rim*.6;
    dst[k+3]=min(255,255*sqrt(r*(.48+d+1.47*pink+.06*ice)+rim*(nx>0?1:.08)));
    dst[k+4]=min(255,255*sqrt(q*(.36+d+.08*pink+1.41*ice)+rim*(nx>0?.05:.65)));
    dst[k+5]=min(255,255*sqrt(v*(.54+.94*d+.95*pink+1.52*ice)+rim))
   }else{dst[k+3]=flat?flat[p]:red;dst[k+4]=flat?flat[p+1]:green;dst[k+5]=flat?flat[p+2]:blue}
   if(!(f&1))project(k)
  }
  for(let j=first,end=range?limit:I.length;j<end;j+=3){
   let a=I[j],b=I[j+1],c=I[j+2];if((flags[a]&flags[b]&flags[c])!==0)continue;
   if((flags[a]|flags[b]|flags[c])&1)clip(a,b,c);else raster(a*6,b*6,c*6)
  }
 }
 }
 const sun=V(.236,.253,-1).normalize(),uvSun=V(),skyStars=Array.from({length:155},(_,i)=>[Math.abs(sin(i*391.9)),Math.abs(sin(i*.46+1))]);
 function background(c){
  let up=c.matrixWorld.elements,horiz=Ht*.5-fy*up[9]/up[5];
  let A=min(Ht,max(0,Math.ceil(horiz+fy*.04)));
  for(let y=0;y<A;y++){
   let t=clamp((horiz-y)/(.57*fy)),v=1-t;
   pixels.fill(pack(27+228*v*v,10+47*v*v*v,63+110*v+58*t*v),y*W,(y+1)*W)
  }
  for(let [x,y] of skyStars){let k=~~(y*A);if(k<horiz-fy*.05)pixels[k*W+~~(W*x)]=0xffe4d4ff}
  uvSun.copy(sun).transformDirection(c.matrixWorldInverse);
  if(uvSun.z<-.32){
   let x0=W*.5-uvSun.x*fx/uvSun.z,y0=Ht*.5+uvSun.y*fy/uvSun.z,R=.108*fy;
   for(let y=max(0,~~(y0-R));y<min(A,y0+R);y++){
    let t=(y-y0)/R,s=R*sqrt(max(0,1-t*t));if(t>0&&((y-y0)*9/R)%1<.18)continue;
    let l=max(0,~~(x0-s)),r=min(W,~~(x0+s));if(r>l)pixels.fill(pack(255,200-t*55,157-t*39),y*W+l,y*W+r)
   }
  }
  for(let y=A;y<Ht;y++){
   const l=clock*2+y*.11;
   pixels.fill(pack(18+7*sin(l),30+12*cos(l*.7),82+18*sin(l)),y*W,(y+1)*W);
   for(let k=0;k<6;k++){
    let x=~~(W*(.5+.5*sin(k*18.1+up[8]*2))+(y-horiz)*.108*sin(l*5+k+y*.83)),w=~~((y-horiz)*(.08+.06*sin(k+l*4)));
    if(x>0&&x<W)pixels.fill(k%2?0xff8a346f:0xffb38127,y*W+x,y*W+min(W,x+w))
   }
  }
 }
 const list=[];
 function render(scene,c){
  scene.updateMatrixWorld();c.updateMatrixWorld();view.copy(c.matrixWorldInverse);frustum.setFromProjectionMatrix(matrix.multiplyMatrices(c.projectionMatrix,view));
  fx=c.projectionMatrix.elements[0]*W*.5;fy=c.projectionMatrix.elements[5]*Ht*.5;
  zbuf.fill(0);info.render.frame++;info.render.calls=info.render.triangles=0;
  if(mode==="home"||mode==="studio")pixels.fill(0);else background(c);list.length=0;
  scene.traverseVisible(o=>{if(o.isMesh){if(o.material.transparent)list.push(o);else drawObject(o)}});
  for(let o of list)drawObject(o);
  ctx.putImageData(image,0,0)
 }
 return {render,setPixelRatio:v=>{ratio=v},setSize:size,domElement:canvas,isCPU:true,info}
}
