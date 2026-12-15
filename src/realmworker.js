// v1.25 (Alvin: "still significant lag on the travel realm and inside town"): paints realm map chunks off the main thread.
// Each 4x4-tile chunk took 12-100 ms on the main thread, and the town pre-painted the realm every third frame, so both
// the realm and the town stuttered. The painter sends a snapshot of per-tile classes, height values and wild flags;
// this worker runs the same paint() and hands back raw pixels.
import {paint,setTownStyle,vn} from './ground.js';
let G=null;
// same formula as painter.js rHeight(), reading the snapshot of per-tile height values
function heightAt(px,py){const{W,H,T,hv}=G,fx=px/T-.5,fy=py/T-.5,x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;
 const v=(i,j)=>{i=Math.max(0,Math.min(W-1,i));j=Math.max(0,Math.min(H-1,j));return hv[j*W+i]};
 const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty+(vn(px,py,22,41)-.5)*1.1+(vn(px,py,7,43)-.5)*.3}
const fake={img:null,createImageData:(w,h)=>new ImageData(w,h),putImageData(img){this.img=img}};
self.onmessage=e=>{const m=e.data;if(m.grid){G=m.grid;return}
 if(!G||m.gen!==G.gen)return;const{W,H,T,cls,wild}=G,cf=(x,y)=>cls[y*W+x],wf=(x,y)=>wild[y*W+x]==1;
 setTownStyle(0);fake.img=null;paint(fake,W,H,T,cf,m.s,m.x0,m.y0,m.x1,m.y1,wf,heightAt);
 const img=fake.img;if(!img){self.postMessage({gen:m.gen,x0:m.x0,y0:m.y0,x1:m.x1,y1:m.y1,none:1});return}
 self.postMessage({gen:m.gen,x0:m.x0,y0:m.y0,x1:m.x1,y1:m.y1,w:img.width,h:img.height,buf:img.data.buffer},[img.data.buffer])};
