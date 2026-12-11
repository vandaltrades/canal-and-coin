// painter.js: paints the realm map in small chunks so travel never freezes, and keeps the painted canvas between visits.
import {paint,sprinkle,K,vn,setTownStyle} from './ground.js';
import {RW,RH} from './data.js';
import {rat,cleared,passable} from './realm.js';
import {S} from './state.js';
import {SP,seasonOf,T} from './art.js';

const isWater=c=>c&&(c.t=='R'||c.t=='C'||c.t=='L');
export function rClass(x,y){const c=rat(x,y);if(!c)return K.sea;if(c.t=='T'||(c.road||c.trail)&&!isWater(c))return K.dirt;switch(c.t){case'S':return K.sea;case'R':case'L':return K.water;case'C':return K.canal;case'B':return K.sand;case'N':return K.north;case'f':return K.farm;case'H':return K.hill;case'm':return K.rock;case'M':return K.mtn}return K.grass}
let hd=null;
function heights(){hd=new Int8Array(RW*RH);const q=[];for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y);if(c.t=='m'||c.t=='M')hd[y*RW+x]=99;else q.push([x,y])}
 while(q.length){const[x,y]=q.shift(),d=hd[y*RW+x];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=RW||ny>=RH)continue;const i=ny*RW+nx;if(hd[i]>d+1){hd[i]=d+1;q.push([nx,ny])}}}}
export function rHeight(px,py){if(!hd)heights();const fx=px/T-.5,fy=py/T-.5,x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;
 const v=(i,j)=>{i=Math.max(0,Math.min(RW-1,i));j=Math.max(0,Math.min(RH-1,j));const c=rat(i,j);if(c.road||c.t=='T')return 0;return c.t=='M'?5.6:c.t=='m'?Math.min(5.4,.9+hd[j*RW+i]*1.05):c.t=='H'?1.5:0};
 const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty+(vn(px,py,22,41)-.5)*1.1+(vn(px,py,7,43)-.5)*.3}
const wild=(x,y)=>{const c=rat(x,y);return c&&c.t=='m'&&!cleared(c.reg)};

// v1.14 perf (Alvin: realm lag): the map is painted into one offscreen canvas, but the GPU gets it as 512px tiles and only the
// tiles a new chunk touched are re-sent. Before, every flush re-uploaded the whole 3200x2624 texture (60-100 ms hitches twice a second while walking).
const TS=512,M=40;
const R={cv:null,g:null,tiles:null,key:'',want:'',queue:[],dirty:new Set()};
export const realmKey=()=>seasonOf(S.m)+'|'+Object.keys(S.lairs||{}).filter(k=>S.lairs[k]).sort().join(',');
export function realmReady(){return R.key==realmKey()&&!R.queue.length}
const NX=Math.ceil(RW*T/TS),NY=Math.ceil(RH*T/TS);
function ensure(textures){if(!R.cv){R.cv=document.createElement('canvas');R.cv.width=RW*T;R.cv.height=RH*T;R.g=R.cv.getContext('2d')}
 if(!R.tiles){R.tiles=[];for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k='rg_'+i+'_'+j,w=Math.min(TS,RW*T-i*TS),h=Math.min(TS,RH*T-j*TS);if(!textures.exists(k))textures.createCanvas(k,w,h);R.tiles.push({k,x:i*TS,y:j*TS,w,h,tex:textures.get(k)})}}}
// the tile images RealmScene lays out (world position + texture key)
export function realmTiles(textures){ensure(textures);return R.tiles}
// queue every 4x4 chunk, nearest the hero first
export function realmStart(textures){ensure(textures);const k=realmKey();if(k==R.want)return R.tiles;R.want=k;R.season=seasonOf(S.m);
 const hx=S.hero.rx??64,hy=S.hero.ry??51,q=[];for(let y=0;y<RH;y+=4)for(let x=0;x<RW;x+=4)q.push([x,y,Math.hypot(x+2-hx,(y+2-hy)*1.3)]);q.sort((a,b)=>a[2]-b[2]);R.queue=q;return R.tiles}
// near {x,y,r} (tiles): only paint chunks within r of that point, the rest wait until the view comes close (v0.95 perf)
export const realmNearDone=near=>!R.queue.some(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r);
function mark(x0,y0,x1,y1){const a=Math.max(0,Math.floor((x0*T-M)/TS)),b=Math.min(NX-1,Math.floor((x1*T+M)/TS)),c=Math.max(0,Math.floor((y0*T-M)/TS)),d=Math.min(NY-1,Math.floor((y1*T+M)/TS));
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)R.dirty.add(j*NX+i)}
export function realmStep(ms,near){if(!R.queue.length||!R.cv)return false;const g=R.g,t0=performance.now(),s=R.season;let did=0;
 while(R.queue.length&&performance.now()-t0<ms){let i=0;if(near){i=R.queue.findIndex(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r);if(i<0)break}did=1;const[x0,y0]=R.queue.splice(i,1)[0],x1=Math.min(RW,x0+4),y1=Math.min(RH,y0+4);
  setTownStyle(0);paint(g,RW,RH,T,rClass,s,x0,y0,x1,y1,wild,rHeight);sprinkle(g,RW,RH,T,rClass,s,x0,y0,x1,y1);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const c=rat(x,y);if(c.road&&isWater(c)){const h=passable(x-1,y)&&!isWater(rat(x-1,y));g.drawImage(h?SP.bridgeH:SP.bridgeV,x*T,y*T)}}mark(x0,y0,x1,y1)}
 if(!R.queue.length)R.key=R.want;return !!did}
// copy only the touched tiles from the offscreen canvas and send them to the GPU; max limits how many go per call
export function realmFlush(max=99){if(!R.tiles||!R.dirty.size)return;let n=0;for(const id of R.dirty){const t=R.tiles[id];R.dirty.delete(id);const c=t.tex.getContext();c.globalCompositeOperation='copy';c.drawImage(R.cv,t.x,t.y,t.w,t.h,0,0,t.w,t.h);c.globalCompositeOperation='source-over';t.tex.refresh();if(++n>=max)break}}
export const realmDirty=()=>R.dirty.size;
