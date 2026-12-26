// painter.js: paints the realm map in small chunks so travel never freezes, and keeps the painted canvas between visits.
import {paint,sprinkle,K,vn,setTownStyle} from './ground.js';
import {RW,RH} from './data.js';
import {rat,cleared,passable} from './realm.js';
import {S} from './state.js';
import {SP,seasonOf,T} from './art.js';

const isWater=c=>c&&(c.t=='R'||c.t=='C'||c.t=='L');
export function rClass(x,y){const c=rat(x,y);if(!c)return K.sea;if(c.t=='T'||(c.road||c.trail)&&!isWater(c))return K.grass;switch(c.t){case'S':return K.sea;case'R':case'L':return K.water;case'C':return K.water;case'B':return K.sand;case'N':return K.north;case'f':return K.farm;case'H':return K.hill;case'm':return K.rock;case'M':return K.mtn}return K.grass}
let hd=null;
function heights(){hd=new Int8Array(RW*RH);const q=[];for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y);if(c.t=='m'||c.t=='M')hd[y*RW+x]=99;else q.push([x,y])}
 for(let i=0;i<q.length;i++){const[x,y]=q[i],d=hd[y*RW+x];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=RW||ny>=RH)continue;const i=ny*RW+nx;if(hd[i]>d+1){hd[i]=d+1;q.push([nx,ny])}}}}
export function rHeight(px,py){if(!hd)heights();const fx=px/T-.5,fy=py/T-.5,x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;
 const v=(i,j)=>{i=Math.max(0,Math.min(RW-1,i));j=Math.max(0,Math.min(RH-1,j));const c=rat(i,j);if(c.road||c.t=='T')return 0;return c.t=='M'?5.6:c.t=='m'?Math.min(5.4,.9+hd[j*RW+i]*1.05):c.t=='H'?1.5:0};
 const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty+(vn(px,py,22,41)-.5)*1.1+(vn(px,py,7,43)-.5)*.3}
const wild=(x,y)=>{const c=rat(x,y);return c&&c.t=='m'&&!cleared(c.reg)};

// v1.14 perf (Alvin: realm lag): the map is painted into one offscreen canvas, but the GPU gets it as 512px tiles and only the
// tiles a new chunk touched are re-sent. Before, every flush re-uploaded the whole 3200x2624 texture (60-100 ms hitches twice a second while walking).
const TS=512,M=40;
const R={cv:null,g:null,tiles:null,key:'',want:'',queue:[],dirty:new Set(),fly:new Map(),done:[],gen:0};
export const realmKey=()=>seasonOf(S.m)+'|'+Object.keys(S.lairs||{}).filter(k=>S.lairs[k]).sort().join(',');
export function realmReady(){return R.key==realmKey()&&!R.queue.length&&!R.fly.size}
const NX=Math.ceil(RW*T/TS),NY=Math.ceil(RH*T/TS);
// Allocate at most one map tile per idle town frame. Direct travel can
// finish any remaining allocations synchronously through ensure().
let nextTile=0;
export function prepareTile(textures){
 if(R.tiles||nextTile>=NX*NY)return false;
 const i=nextTile%NX,j=Math.floor(nextTile/NX),key='rg_'+i+'_'+j;
 nextTile++;
 if(!textures.exists(key))textures.createCanvas(key,Math.min(TS,RW*T-i*TS),Math.min(TS,RH*T-j*TS));
 return true
}
// Put the preview in the same canvas as the worker output. Each finished
// chunk replaces it completely, even where the shoreline is translucent.
function seedAtlas(g){
 const base=document.createElement('canvas');base.width=RW;base.height=RH;
 const ctx=base.getContext('2d');
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){
  const c=rat(x,y);if(isWater(c)||c.t==='S')continue;
  ctx.fillStyle=c.t==='M'||c.t==='m'?'#6f785d':c.t==='F'?'#5c863c':'#8da555';
  ctx.fillRect(x,y,1,1)
 }
 g.save();g.imageSmoothingEnabled=true;g.drawImage(base,0,0,RW*T,RH*T);g.restore();
 lanes(g,seasonOf(S.m),0,0,RW,RH)
}
function ensure(textures){if(!R.cv){R.cv=document.createElement('canvas');R.cv.width=RW*T;R.cv.height=RH*T;R.g=R.cv.getContext('2d');seedAtlas(R.g)}
 if(!R.tiles){R.tiles=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k='rg_'+i+'_'+j,w=Math.min(TS,RW*T-i*TS),h=Math.min(TS,RH*T-j*TS);if(!textures.exists(k))textures.createCanvas(k,w,h);const tex=textures.get(k);
  tex.getContext().drawImage(R.cv,i*TS,j*TS,w,h,0,0,w,h);tex.refresh();
  R.tiles.push({k,x:i*TS,y:j*TS,w,h,tex})}}}
// the tile images RealmScene lays out (world position + texture key)
export function realmTiles(textures){ensure(textures);return R.tiles}
// queue every 4x4 chunk, nearest the hero first
export function realmStart(textures){ensure(textures);const k=realmKey();if(k==R.want)return R.tiles;R.want=k;R.season=seasonOf(S.m);R.fly.clear();R.done.length=0;R.gen++;R.sent=0;
 const hx=S.hero.rx??64,hy=S.hero.ry??51,q=[];for(let y=0;y<RH;y+=4)for(let x=0;x<RW;x+=4)q.push([x,y,Math.hypot(x+2-hx,(y+2-hy)*1.3)]);q.sort((a,b)=>a[2]-b[2]);R.queue=q;return R.tiles}
// near {x,y,r} (tiles): only paint chunks within r of that point, the rest wait until the view comes close (v0.95 perf)
export const realmNearDone=near=>!R.queue.some(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r)&&![...R.fly.values()].some(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r);
function mark(x0,y0,x1,y1){const a=Math.max(0,Math.floor((x0*T-M)/TS)),b=Math.min(NX-1,Math.floor((x1*T+M)/TS)),c=Math.max(0,Math.floor((y0*T-M)/TS)),d=Math.min(NY-1,Math.floor((y1*T+M)/TS));
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)R.dirty.add(j*NX+i)}
// v1.28 (Alvin: "still significant lag on the travel realm and inside town"): one 4x4 chunk costs 12-100 ms to paint, and the
// town pre-painted the realm every third frame, so both views stuttered (and again every new season). Chunks now go to a
// worker thread; this thread only pastes the finished pixels, adds flowers and bridges, and marks the GPU tiles dirty.
// Use the worker on entry too. A low-resolution base remains visible until detail arrives.
let RWK=null;
function worker(){if(RWK===null){try{RWK=new Worker(new URL('./realmworker.js',import.meta.url),{type:'module'});RWK.onmessage=e=>{const m=e.data;if(m.gen!==R.gen)return;R.fly.delete(m.x0+','+m.y0);R.done.push(m)};RWK.onerror=e=>{console.warn('realm worker',e.message);RWK=0;for(const q of R.fly.values())R.queue.unshift(q);R.fly.clear()}}catch(e){RWK=0}}return RWK}
function snapshot(w){const cls=new Int8Array(RW*RH),hv=new Float32Array(RW*RH),wl=new Uint8Array(RW*RH);if(!hd)heights();
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const i=y*RW+x,c=rat(x,y);cls[i]=rClass(x,y);hv[i]=c.road||c.t=='T'?0:c.t=='M'?5.6:c.t=='m'?Math.min(5.4,.9+hd[i]*1.05):c.t=='H'?1.5:0;wl[i]=wild(x,y)?1:0}
 w.postMessage({grid:{gen:R.gen,W:RW,H:RH,T,cls,hv,wild:wl}});R.sent=R.gen}
// Join adjacent road centres with matching tangents across paint chunks.
function lanes(g,s,x0,y0,x1,y1){
 const road=c=>c&&(c.road||c.trail||c.t==='T'||c.ecity);
 const paths=[new Path2D(),new Path2D()],used=[false,false];
 const centre=(x,y)=>[(x+.5)*T+Math.sin(y*1.7+x)*3,(y+.5)*T+Math.cos(x*1.35-y)*3];
 for(let y=Math.max(0,y0-1);y<Math.min(y1+1,RH);y++)for(let x=Math.max(0,x0-1);x<Math.min(x1+1,RW);x++){
  const c=rat(x,y);if(!road(c)||isWater(c))continue;
  const [u,v]=centre(x,y),ends=[];
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const n=rat(x+dx,y+dy);if(!road(n))continue;
   const [a,b]=centre(x+dx,y+dy);
   ends.push([(a+u)/2,(b+v)/2])
  }
  if(!ends.length)continue;
  const i=c.trail&&!c.road?0:1,p=paths[i];used[i]=true;
  if(ends.length===2){p.moveTo(...ends[0]);p.quadraticCurveTo(u,v,...ends[1])}
  else for(const e of ends){p.moveTo(u,v);p.lineTo(...e)}
 }
 if(!used.some(Boolean))return;
 g.save();g.beginPath();g.rect(x0*T,y0*T,(x1-x0)*T,(y1-y0)*T);g.clip();g.lineCap='round';
 for(const [width,col] of [[16,'#54492238'],[13,'#956d3f'],[11,'#d7a164'],[9,s===3?'#dbc49d':'#f6cc8b'],[5,'#ffedb040']]){
  g.strokeStyle=col;
  for(let i=0;i<2;i++)if(used[i]){g.lineWidth=width*(i?1:.62);g.stroke(paths[i])}
 }
 // Fine gravel and worn patches stay fixed when a chunk is repainted.
 for(let i=0;i<2;i++)if(used[i]){
  g.lineWidth=i?2:1;g.setLineDash([2,9,4,7,1,13,3,14]);
  g.strokeStyle='#bd854044';g.stroke(paths[i])
 }
 g.restore()
}
function finish(g,s,x0,y0,x1,y1){sprinkle(g,RW,RH,T,rClass,s,x0,y0,x1,y1);
 lanes(g,s,x0,y0,x1,y1);
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const c=rat(x,y);if(c.road&&isWater(c)){const h=passable(x-1,y)&&!isWater(rat(x-1,y));g.drawImage(h?SP.bridgeH:SP.bridgeV,x*T,y*T)}}mark(x0,y0,x1,y1)}
const pick=near=>{if(!near)return 0;return R.queue.findIndex(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r)};
export function realmStep(ms,near,sync){if(!R.cv)return false;const g=R.g,t0=performance.now(),s=R.season;let did=0;
 // finished chunks from the worker
 while(R.done.length&&(performance.now()-t0<ms||sync)){const m=R.done.shift();if(!m.none)g.putImageData(new ImageData(new Uint8ClampedArray(m.buf),m.w,m.h),m.x0*T,m.y0*T);finish(g,s,m.x0,m.y0,m.x1,m.y1);did=1}
 const w=!sync&&worker();
 if(w){if(R.sent!==R.gen)snapshot(w);while(R.queue.length&&R.fly.size<6){const i=pick(near);if(i<0)break;const q=R.queue.splice(i,1)[0];R.fly.set(q[0]+','+q[1],q);w.postMessage({gen:R.gen,s,x0:q[0],y0:q[1],x1:Math.min(RW,q[0]+4),y1:Math.min(RH,q[1]+4)})}}
 else while(R.queue.length&&performance.now()-t0<ms){const i=pick(near);if(i<0)break;did=1;const[x0,y0]=R.queue.splice(i,1)[0],x1=Math.min(RW,x0+4),y1=Math.min(RH,y0+4);
  setTownStyle(0);paint(g,RW,RH,T,rClass,s,x0,y0,x1,y1,wild,rHeight);finish(g,s,x0,y0,x1,y1)}
 if(!R.queue.length&&!R.fly.size&&!R.done.length)R.key=R.want;return !!did}
// copy only the touched tiles from the offscreen canvas and send them to the GPU; max limits how many go per call
export function realmFlush(max=99){if(!R.tiles||!R.dirty.size)return;let n=0;for(const id of R.dirty){const t=R.tiles[id];R.dirty.delete(id);const c=t.tex.getContext();c.globalCompositeOperation='copy';c.drawImage(R.cv,t.x,t.y,t.w,t.h,0,0,t.w,t.h);c.globalCompositeOperation='source-over';t.tex.refresh();if(++n>=max)break}}
export const realmDirty=()=>R.dirty.size;
