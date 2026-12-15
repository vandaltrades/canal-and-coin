// v1.21 (Alvin: lag): paints town ground chunks off the main thread. The scene sends a snapshot of
// per-tile classes and hill heights; the worker runs the same paint() and hands back raw pixels.
import {paint,setTownStyle,vn} from './ground.js';
let G=null;
function heightAt(px,py){const{W,H,T,hm}=G,fx=px/T-.5,fy=py/T-.5,x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;
 const v=(i,j)=>{i=Math.max(0,Math.min(W-1,i));j=Math.max(0,Math.min(H-1,j));return hm[j*W+i]};
 const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty+(vn(px,py,22,31)-.5)*1.1+(vn(px,py,7,33)-.5)*.3}
const fake={img:null,createImageData:(w,h)=>new ImageData(w,h),putImageData(img){this.img=img}};
self.onmessage=e=>{const m=e.data;if(m.grid){G=m.grid;return}
 if(!G||m.gen!==G.gen)return;const{W,H,T,cls}=G,cf=(x,y)=>cls[y*W+x];
 setTownStyle(G.snow?2:1);fake.img=null;paint(fake,W,H,T,cf,m.s,m.x0,m.y0,m.x1,m.y1,()=>0,heightAt);setTownStyle(0);
 const img=fake.img;if(!img)return;self.postMessage({gen:m.gen,job:m.job,x0:m.x0,y0:m.y0,x1:m.x1,y1:m.y1,w:img.width,h:img.height,buf:img.data.buffer},[img.data.buffer])};
