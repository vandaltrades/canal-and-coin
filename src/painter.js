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

const R={tex:null,key:'',want:'',queue:[],dirty:0};
export const realmKey=()=>seasonOf(S.m)+'|'+Object.keys(S.lairs||{}).filter(k=>S.lairs[k]).sort().join(',');
export function realmReady(){return R.key==realmKey()&&!R.queue.length}
// queue every 4x4 chunk, nearest the hero first
export function realmStart(textures){if(!R.tex)R.tex=textures.exists('rground')?textures.get('rground'):textures.createCanvas('rground',RW*T,RH*T);const k=realmKey();if(k==R.want)return R.tex;R.want=k;R.season=seasonOf(S.m);
 const hx=S.hero.rx??64,hy=S.hero.ry??51,q=[];for(let y=0;y<RH;y+=4)for(let x=0;x<RW;x+=4)q.push([x,y,Math.hypot(x+2-hx,(y+2-hy)*1.3)]);q.sort((a,b)=>a[2]-b[2]);R.queue=q;return R.tex}
// near {x,y,r} (tiles): only paint chunks within r of that point, the rest wait until the view comes close (v0.95 perf)
export const realmNearDone=near=>!R.queue.some(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r);
export function realmStep(ms,near){if(!R.queue.length||!R.tex)return false;const g=R.tex.getContext(),t0=performance.now(),s=R.season;let did=0;
 while(R.queue.length&&performance.now()-t0<ms){let i=0;if(near){i=R.queue.findIndex(q=>Math.hypot(q[0]+2-near.x,q[1]+2-near.y)<=near.r);if(i<0)break}did=1;const[x0,y0]=R.queue.splice(i,1)[0],x1=Math.min(RW,x0+4),y1=Math.min(RH,y0+4);
  setTownStyle(0);paint(g,RW,RH,T,rClass,s,x0,y0,x1,y1,wild,rHeight);sprinkle(g,RW,RH,T,rClass,s,x0,y0,x1,y1);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const c=rat(x,y);if(c.road&&isWater(c)){const h=passable(x-1,y)&&!isWater(rat(x-1,y));g.drawImage(h?SP.bridgeH:SP.bridgeV,x*T,y*T)}}R.dirty=1}
 if(!R.queue.length)R.key=R.want;return !!did}
export function realmFlush(){if(R.dirty&&R.tex){R.tex.refresh();R.dirty=0}}
