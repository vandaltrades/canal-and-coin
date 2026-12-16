import {lanes} from './streets.js';
import {prepareStreet,bindStreet} from './district.js';
// capitalart.js: the Kaifeng, Liao and Jin capitals. v1.40 lays each heart to Alvin's layout references with the bespoke
// capital art pack (src/capart/capital-art.json: palace gate and wings, silk shop, marble bridge, pagoda, temple halls,
// brick gatehouse, felt tents, great hall, smithy, pit houses, palisade gate, townsfolk and goods). The pieces the pack
// does not cover (palace roofs behind the gate, walls, fences, horses, banners, rails, the sedan, Liao and Jin houses,
// trees) are still drawn here or come from the V2 atlas (two shopfronts, trees, lantern posts, boats). The older canvas
// buildings and figures the pack replaced were removed in v1.40.
import {S} from './state.js';
import {mk,BLD} from './art.js';
import {PROPS} from './chars.js';
import {at,isW,bld,remove,W,H} from './town.js';
import {B,CAP} from './data.js';
import {K} from './ground.js';

// ---- which look a city has ----
// Liao cities keep their Khitan look whoever holds them; Liaoyang and Xianzhou, the first Jurchen conquests, are the
// Jin seat on this map (Huining, the Jin home capital, lies past its eastern edge).
const JIN=new Set(['dongjing','xianzhou']),LIAO=new Set(['yanjing','yizhou','yingzhou','shuozhou','xijing','pingzhou','zhongjing','jinzhou','shangjing']);
export function cultOf(id){return id=='kaifeng'?'kaifeng':JIN.has(id)?'jin':LIAO.has(id)?'liao':''}
export const cult=()=>S.visiting?cultOf(S.visiting):'';
// the north turns gold early and keeps a dusting of snow in the Jurchen forests
export function season(s){const c=cult();return(c=='liao'||c=='jin')&&s<2?2:s}
export const snow=()=>cult()=='jin';
// beaten earth streets, not flagstones, in the northern cities
export function ground(k){if(k!==K.pave)return k;const c=cult();return c=='liao'||c=='jin'?K.dirt:k}

// ---- palette ----
const RED='#a8322a',REDD='#7a2018',REDL='#c8503c',GOLD='#e8b43a',GOLDD='#a87418',GOLDL='#f8dc78',TEAL='#2f7f78',TEALL='#5aa89a',
 MARB='#e6e1d6',MARBD='#bdb6a6',MARBL='#fbf8f0',INK='#2a2020',GOLDR={b:'#e0a830',d:'#98661a',l:'#f8d870'},GREY={b:'#4d545d',d:'#2c3137',l:'#737d88'},
 FELT='#efe6d0',FELTD='#cfc2a4',FELTL='#fbf7ec',BLUE='#2c4a8c',BLUEL='#4a6cb0',LOG='#7a5232',LOGD='#523420',LOGL='#9a7048',
 STRAW='#c9973f',STRAWD='#94682a',STRAWL='#e2b65e',SNOW='#f4f6f8',SNOWD='#cdd8e2',WARM='#f4c25a';

// a curved Chinese roof: concave slope, tile ribs, upturned corners and a ridge with hooked ends
function roofC(d,x,y,w,h,P){const{r,p}=d;
 for(let i=0;i<h;i++){const f=(h-1-i)/Math.max(1,h-1),ins=Math.round(Math.pow(f,1.5)*w*.16),c=i<2?P.l:i>h-3?P.d:P.b;r(x+ins,y+i,w-2*ins,1,c);
  if(i>=2&&i<h-2)for(let xx=x+ins+2;xx<x+w-ins-1;xx+=3)p(xx,y+i,P.d)}
 r(x-2,y+h-1,w+4,2,P.d);for(let k=0;k<4;k++){p(x-2-k,y+h-2-k,P.d);p(x-1-k,y+h-2-k,P.b);p(x+w+1+k,y+h-2-k,P.d);p(x+w+k,y+h-2-k,P.b)}
 const i0=Math.round(w*.16);r(x+i0-1,y-2,w-2*i0+2,2,P.d);r(x+i0,y-2,w-2*i0,1,P.l);r(x+i0-2,y-5,2,4,P.d);p(x+i0-3,y-6,P.d);r(x+w-i0,y-5,2,4,P.d);p(x+w-i0+2,y-6,P.d)}
// painted bracket band under an eave
function brackets(d,x,y,w){const{r,p}=d;r(x,y,w,5,TEAL);r(x,y,w,1,TEALL);for(let xx=x+2;xx<x+w-1;xx+=5){p(xx,y+2,GOLD);p(xx+1,y+2,GOLD);p(xx,y+3,REDD)}r(x,y+5,w,1,INK)}
// a red-pillared front with lattice windows
function front(d,x,y,w,h,o={}){const{r,p}=d;r(x,y,w,h,o.wall||'#e8dcc0');const n=Math.max(2,Math.round(w/16));const sp=w/n;
 for(let i=0;i<=n;i++){const xx=Math.round(x+i*sp)-(i==n?3:0);r(xx,y,3,h,RED);r(xx,y,1,h,REDL)}
 for(let i=0;i<n;i++){const xx=Math.round(x+i*sp)+4,ww=Math.round(sp)-6;if(ww<4)continue;const mid=i==(n>>1);r(xx,y+3,ww,h-5,mid?REDD:o.win||'#d8a050');
  if(!mid)for(let yy=y+5;yy<y+h-3;yy+=3)r(xx,yy,ww,1,'#8a5a28');if(!mid)for(let xq=xx+2;xq<xx+ww;xq+=3)r(xq,y+3,1,h-5,'#8a5a28');if(mid){r(xx+ww/2|0,y+3,1,h-5,'#4a1410');p(xx+2,y+h/2|0,GOLD);p(xx+ww-3,y+h/2|0,GOLD)}}}
function lantern(d,cx,y,c='#d83a28'){const{r,p,el}=d;r(cx,y,1,2,INK);el(cx,y+5,3,4,c);r(cx-2,y+1,5,1,GOLDD);r(cx-2,y+9,5,1,GOLDD);p(cx,y+5,'#f8b050');p(cx-1,y+4,'#f08a40');r(cx,y+10,1,2,GOLD)}
function shadow(d,cx,cy,rx,ry=4){d.el(cx,cy,rx,ry,'rgba(0,0,0,.24)')}

// ================= Kaifeng =================
// the Xuande gate of the palace city: red wall on a marble base, three arches, a double-eave golden hall and two side towers

BLD.kf_banner=mk(20,84,d=>{const{r,p}=d;shadow(d,4,82,4,2);r(2,4,2,78,'#5a3a20');r(1,0,4,4,GOLD);r(4,8,13,58,'#c02a20');r(4,8,13,1,GOLD);r(4,65,13,1,GOLD);r(16,8,1,58,GOLD);
 for(let y=12;y<62;y++){const x=10+Math.round(Math.sin(y/4)*3);p(x,y,GOLD);if(y%4==0)p(x+1,y,GOLDL)}p(9,11,GOLDL);r(4,66,5,8,'#c02a20');r(12,66,5,8,'#c02a20')},1);

// the procession: a canopied carriage behind two white horses, officials in red robes and winged hats, guards with pennants
function horseF(d,x,y,f){const{r,p}=d;r(x,y,8,12,'#f4f2ea');r(x+1,y-6,6,7,'#f4f2ea');r(x+2,y-8,4,3,'#e4e0d4');p(x+2,y-4,INK);p(x+5,y-4,INK);r(x+3,y-9,2,2,'#c8c0b0');r(x,y+1,8,2,'#b8342a');p(x+3,y+3,GOLD);
 r(x+1,y+12,2,f?5:6,'#e4e0d4');r(x+5,y+12,2,f?6:5,'#e4e0d4');p(x+1,y+17,INK);p(x+6,y+17,INK)}
for(const f of[0,1]){
 BLD['kf_sedan'+f]=mk(48,70,d=>{const{r,p,el}=d;shadow(d,24,66,20,3);r(6,46,36,6,'#5a3a20');for(const x of[4,40]){el(x+2,58,4,6,'#3a2a1a');el(x+2,58,2,4,'#7a5a3a')}
  r(10,22,28,26,RED);r(10,22,28,2,REDL);r(14,28,20,16,'#e8b040');r(14,28,20,1,GOLDL);r(16,30,16,12,'#c03028');r(22,30,4,12,'#a02018');
  el(24,18,18,6,GOLD);el(24,15,12,5,GOLDL);r(23,6,2,8,GOLDD);el(24,6,2,2,GOLDL);for(const x of[7,41])r(x,20,1,6,'#c02a20');
  horseF(d,8,48+f,f);horseF(d,32,48+(1-f),1-f)},1);
 }

// ================= Liao =================
function eaveG(d,cx,y,w){const{r,p}=d;r(cx-w/2,y,w,4,'#3b434b');r(cx-w/2,y,w,1,'#5d6873');r(cx-w/2+3,y+4,w-6,2,'#252a30');
 p(cx-w/2-1,y,'#3b434b');p(cx-w/2-2,y-1,'#3b434b');p(cx+w/2,y,'#3b434b');p(cx+w/2+1,y-1,'#3b434b');p(cx-w/2+1,y+6,GOLD);p(cx+w/2-2,y+6,GOLD)}
// an octagonal dense-eave brick pagoda on a carved pedestal, Buddhas in its niches

// a great Khitan felt tent: lattice wall, blue band with a white meander, gold finial, red door curtain
function bigYurt(d,cx,by,R,o={}){const{r,p,el}=d;const Hh=Math.round(R*.7);shadow(d,cx,by,R+3,4);
 r(cx-R,by-Hh,R*2,Hh,FELT);for(let x=cx-R+3;x<cx+R-2;x+=5)r(x,by-Hh+2,1,Hh-4,FELTD);r(cx-R,by-3,R*2,3,FELTD);r(cx-R,by-Hh,2,Hh,FELTD);
 const band=o.band||BLUE;r(cx-R,by-Hh+5,R*2,7,band);for(let x=cx-R+1;x<cx+R-4;x+=6){r(x,by-Hh+7,4,1,FELTL);r(x+3,by-Hh+7,1,3,FELTL);r(x+1,by-Hh+9,3,1,FELTL)}
 for(let i=0;i<R;i++){const w=Math.round(Math.sqrt(1-(i/R)**2)*R);r(cx-w,by-Hh-Math.round(i*.8),w*2,1,i<2?FELTD:i>R-4?FELTL:FELT)}
 const ry=by-Hh-Math.round(R*.45);for(let k=-R+4;k<R-4;k++){const w=Math.round(Math.sqrt(1-(.5)**2)*R);if(Math.abs(k)<w)p(cx+k,ry,band)}
 const top=by-Hh-Math.round(R*.8);r(cx-2,top-6,4,6,GOLDD);el(cx,top-8,2,2,GOLDL);r(cx-4,top,8,2,GOLD);
 const dw=Math.max(8,Math.round(R*.45));r(cx-dw/2-2,by-Hh+2,dw+4,Hh-2,GOLD);r(cx-dw/2,by-Hh+4,dw,Hh-4,o.door||'#b8342a');r(cx,by-Hh+4,1,Hh-4,'#7a1a14');r(cx-dw/2,by-Hh+8,dw,1,GOLDD)}

function horseS(d,x,y,col,o={}){const{r,p,el}=d;const dk=o.dk||'#3a2418';el(x+14,y-15,12,6,col);r(x+22,y-26,6,12,col);r(x+24,y-30,11,6,col);p(x+33,y-29,dk);r(x+22,y-28,2,12,dk);
 for(const lx of[x+5,x+8,x+19,x+22])r(lx,y-11,2,11,col);for(const lx of[x+5,x+8,x+19,x+22])r(lx,y-1,2,1,dk);r(x+1,y-20,2,12,dk);
 if(o.spots)for(const[a,b,w,h]of o.spots)r(x+a,y-b,w,h,o.sc||'#7a4a2a');if(o.saddle){r(x+10,y-22,10,4,'#b8342a');r(x+10,y-18,10,5,'#c89030');r(x+12,y-17,6,3,'#8a2018')}}
BLD.lo_horses=mk(96,60,d=>{const{r}=d;shadow(d,48,56,46,3);horseS(d,6,52,'#8a5432');horseS(d,50,54,'#f0ece4',{spots:[[6,18,8,5],[16,14,5,4],[24,28,6,4]]});
 for(const x of[2,32,62,92])r(x,22,3,34,LOG);r(0,28,96,2,LOGL);r(0,40,96,2,LOGL);r(0,30,96,1,LOGD);r(0,42,96,1,LOGD)},1);
BLD.lo_rider=mk(48,58,d=>{const{r,p}=d;shadow(d,22,55,16,3);horseS(d,4,54,'#8a5432',{saddle:1});r(14,18,10,14,BLUE);r(14,24,10,2,GOLD);r(16,10,7,8,'#f0c8a0');r(15,6,9,5,'#b8342a');r(15,6,9,1,FELTL);p(21,13,INK);r(24,20,4,2,'#f0c8a0');r(26,12,6,6,'#a8a094');p(31,13,INK)},1);// with a hawk

BLD.lo_banner=mk(16,76,d=>{const{r,p}=d;shadow(d,4,74,4,2);r(2,6,2,70,LOGD);r(1,0,4,7,'#e8e0cc');r(0,2,6,1,FELTD);r(4,8,11,30,BLUE);r(4,8,11,1,FELTL);r(4,37,11,2,FELTL);for(let y=12;y<34;y+=5)p(9,y,FELTL);r(4,39,5,6,BLUE);r(10,39,5,4,BLUE)},1);
BLD.lo_fence=mk(32,26,d=>{const{r,p}=d;for(let x=0;x<32;x+=4){r(x,4,3,22,x%8?LOG:LOGD);p(x+1,3,LOGD)}r(0,9,32,2,LOGD);r(0,19,32,2,LOGD)},1);
// Liao homes: grey-tiled halls on brick bases with red pillars, and felt tents in the yards
function liaoHall(d,x,by,w,h,o={}){const{r}=d;r(x-2,by-8,w+4,8,'#8f8c84');r(x-2,by-8,w+4,1,'#aaa79e');for(let xx=x;xx<x+w;xx+=6)r(xx,by-7,1,6,'#76736c');front(d,x,by-8-h,w,h,{wall:'#e4dac4'});brackets(d,x-2,by-13-h,w+4);roofC(d,x-8,by-13-h-Math.round(w*.2),w+16,Math.round(w*.2),GREY);
 if(o.lamps){lantern(d,x+2,by-8-h);lantern(d,x+w-3,by-8-h)}}
BLD.LH1=mk(104,100,d=>{shadow(d,52,96,48);liaoHall(d,16,96,72,26,{lamps:1});const{r}=d;r(4,90,10,6,'#8a6040');r(92,88,8,8,'#c8a060')},1);
BLD.LH2=mk(104,100,d=>{shadow(d,52,96,48);liaoHall(d,6,96,58,24,{lamps:1});bigYurt(d,84,96,16)},1);
BLD.LH3=mk(104,124,d=>{shadow(d,52,120,48);const{r}=d;liaoHall(d,12,120,80,26,{lamps:1});front(d,26,62,52,18,{wall:'#e4dac4'});r(22,80,60,2,RED);for(let x=22;x<82;x+=4)r(x,76,1,4,REDD);brackets(d,24,57,56);roofC(d,16,40,72,16,GREY)},1);
BLD.lo_court=mk(192,132,d=>{const{r}=d;shadow(d,96,128,90,5);liaoHall(d,16,124,160,40,{lamps:1});r(78,94,36,30,'#45352e');r(81,97,30,27,'#8a3d32');for(const x of[22,46,146,170])lantern(d,x,76)},1);
BLD.Lh1=mk(72,72,d=>{bigYurt(d,32,68,22);const{r}=d;r(60,40,2,28,LOGD);r(58,40,8,2,LOGD);r(62,44,6,10,BLUE)},1);
BLD.Lh2=mk(72,72,d=>{shadow(d,36,68,32);liaoHall(d,14,68,44,20,{lamps:1})},1);
// golden birches and red autumn shrubs
function birch(v,sn){const g=rnd(v*71+(sn?5:1));return mk(48,96,d=>{const{r,p,el}=d;shadow(d,24,91,13,3);r(22,34,4,57,'#eeeae0');r(25,34,1,57,'#c8c2b4');
 for(let y=38;y<90;y+=5+Math.floor(g()*4))r(22+Math.floor(g()*2),y,2+Math.floor(g()*2),1,'#2a2420');r(16,48,7,1,'#d8d2c4');r(26,42,8,1,'#d8d2c4');
 const L=['#a86e14','#d09a22','#eec040','#fbe07a'];const cl=[[24,40,12],[14,46,8],[34,46,8],[18,30,9],[30,28,9],[24,18,9],[24,56,7]];
 for(const[x,y,rr]of cl){el(x,y+1,rr,rr-1,L[0]);el(x-1,y,rr-1,rr-2,L[1]);el(x-2,y-2,rr-3,rr-4,L[2]);for(let i=0;i<rr;i++)p(x-rr+1+Math.floor(g()*rr*2-2),y-rr+2+Math.floor(g()*rr*1.4),L[3])}
 for(let i=0;i<14;i++)p(8+Math.floor(g()*32),10+Math.floor(g()*52),g()<.5?L[0]:L[3]);if(sn)for(const[x,y,rr]of cl){r(x-rr+3,y-rr+1,rr*2-6,2,SNOW);p(x-rr+2,y-rr+3,SNOWD)}},1)}
function shrub(v,berry){const g=rnd(v*37+(berry?9:3));return mk(40,32,d=>{const{p,el}=d;shadow(d,20,28,15,3);const L=berry?['#3e5a2a','#5a7a38','#7a9a48']:['#8a2014','#c0381e','#e8683a'];
 for(const[x,y,rr]of[[14,20,8],[26,20,8],[20,14,8]]){el(x,y,rr,rr-2,L[0]);el(x-1,y-1,rr-2,rr-3,L[1]);el(x-2,y-2,rr-5,rr-5,L[2])}for(let i=0;i<16;i++)p(6+Math.floor(g()*28),6+Math.floor(g()*20),berry?'#d82a2a':'#f8a050')},1)}
function rnd(s){let a=s>>>0||1;return()=>{a=a*1664525+1013904223>>>0;return a/4294967296}}
for(let v=0;v<3;v++){PROPS['birch'+v]=birch(v,0);PROPS['sbirch'+v]=birch(v,1)}for(let v=0;v<2;v++){PROPS['maple'+v]=shrub(v,0);PROPS['berry'+v]=shrub(v,1)}

// ================= Jin =================
function logwall(d,x,y,w,h){const{r,p,el}=d;for(let yy=y;yy<y+h;yy+=4){r(x,yy,w,4,LOG);r(x,yy,w,1,LOGL);r(x,yy+3,w,1,LOGD);for(let k=0;k<w/20;k++)p(x+((yy*7+k*23)%w),yy+2,LOGD);
  el(x-1,yy+2,2,2,'#c8a070');p(x-1,yy+2,'#8a6040');el(x+w,yy+2,2,2,'#c8a070');p(x+w,yy+2,'#8a6040')}}
// thick straw thatch with snow lying along the top
function thatchS(d,x,y,w,h,sn=1){const{r,p}=d;for(let i=0;i<h;i++){const ins=Math.round((h-1-i)*.45);r(x+ins,y+i,w-2*ins,1,i<1?STRAWL:STRAW);for(let xx=x+ins+((i*3)%4);xx<x+w-ins;xx+=4)p(xx,y+i,i%2?STRAWD:STRAWL)}
 r(x-1,y+h-2,w+2,3,STRAWD);for(let xx=x;xx<x+w;xx+=3)p(xx,y+h+1,STRAWD);
 if(sn)for(let xx=x;xx<x+w;xx++){const i0=Math.max(0,Math.ceil((h-1)-(Math.min(xx-x,x+w-1-xx))/.45));const dep=Math.round(h*.38+Math.sin(xx*.37)*2+Math.sin(xx*.11)*2);for(let i=i0;i<Math.min(h,dep);i++)p(xx,y+i,i==dep-1?SNOWD:SNOW)}}
function chimney(d,x,y,h){const{r,p,el}=d;r(x,y,8,h,'#8a8478');r(x,y,8,1,'#a8a294');for(let yy=y+3;yy<y+h;yy+=4)r(x+((yy/4|0)%2)*3,yy,4,1,'#6f6c64');r(x-1,y-1,10,2,SNOW);el(x+5,y-6,3,3,'rgba(235,235,235,.7)');el(x+8,y-12,4,3,'rgba(235,235,235,.5)')}
function curtains(d,x,y,w,h){const{r,p}=d;r(x,y,w,h,'#3a2418');const cw=Math.round(w*.38);for(const xx of[x,x+w-cw]){r(xx,y,cw,h,'#a8282a');r(xx,y,cw,2,'#c8483a');r(xx+cw/2-2|0,y+h/2-3|0,4,6,FELTL);p(xx+cw/2|0,y+h/2|0,'#a8282a')}r(x+cw,y+h-10,w-2*cw,10,'#f0a840')}

BLD.jn_pit=mk(72,64,d=>{const{r,p,el}=d;shadow(d,36,60,32);el(36,46,32,16,'#6a5a34');el(36,42,30,14,'#a08a48');el(34,38,24,9,'#b89a50');for(let i=0;i<40;i++)p(10+((i*37)%52),30+((i*17)%20),i%2?'#c8aa60':'#8a7a40');
 el(30,33,14,5,SNOW);el(44,36,8,3,SNOW);r(24,40,22,20,'#5a3a20');r(27,44,16,16,'#3a2418');r(27,44,16,2,'#2a1810');r(30,48,10,6,'#e8a040');r(22,38,26,3,LOGD);
 r(52,44,8,6,WARM);r(52,44,8,1,LOGD);chimney(d,52,18,14);lantern(d,20,42,'#e05a28')},1);



// Jin homes: log cabins under snowy thatch, pit houses half sunk in the ground
function cabin(d,x,by,w,h,o={}){const{r}=d;logwall(d,x,by-h,w,h);const dx=x+(o.door??(w/2-6))|0;r(dx,by-18,12,18,'#3a2418');if(o.curtain)curtains(d,dx,by-18,12,18);r(x+4,by-h+6,10,8,WARM);r(x+4,by-h+6,10,1,LOGD);r(x+9,by-h+6,1,8,LOGD);
 thatchS(d,x-8,by-h-Math.round(w*.38),w+16,Math.round(w*.38)+4);if(o.chim)chimney(d,x+w-14,by-h-Math.round(w*.38)-10,12)}
BLD.JH1=mk(104,100,d=>{shadow(d,52,96,46);cabin(d,18,96,68,36,{chim:1});lantern(d,14,62,'#e05a28')},1);
BLD.JH2=mk(104,100,d=>{shadow(d,52,96,48);cabin(d,8,96,58,32,{chim:1,door:8});const{r}=d;for(let x=70;x<102;x+=4){r(x,74,3,22,LOG)}r(68,80,34,2,LOGD);for(const[x,y]of[[76,92],[84,92],[92,92],[80,86],[88,86]]){d.el(x,y,4,4,'#7a5232');d.el(x,y,2,2,'#c8a070')}},1);
BLD.JH3=mk(104,108,d=>{shadow(d,52,104,48);cabin(d,10,104,84,40,{chim:1,curtain:1})},1);
BLD.Jh1=mk(72,72,d=>{const c=BLD.jn_pit;d.X.drawImage(c,0,8)},1);
BLD.Jh2=mk(72,72,d=>{shadow(d,36,68,30);cabin(d,14,68,44,26,{chim:1})},1);

// ---- the houses of a capital ----
export function houseTex(b){const c=cult();if(!c||c=='kaifeng')return'';const v=(b.x*7+b.y*13)%3;
 if(c=='liao')return b.w>=3?(v==0?'b_YH'+(1+(b.x+b.y)%2):'b_LH'+Math.min(3,Math.max(1,b.l))):'b_Lh'+(1+v%2);
 return b.w>=3?'b_JH'+Math.min(3,Math.max(1,b.l)):'b_Jh'+(1+v%2)}
// ---- trees: golden birches and red shrubs in the Liao lands, snowy pines and birches among the Jurchen ----
export function treeKey(key,r){const c=cult();if(!key||!c||c=='kaifeng')return key;const n=Math.floor(r*997)%3;
 if(c=='liao'){if(/^pr_willow/.test(key))return'pr_birch'+n;if(/^pr_tree/.test(key))return r<.25?key:'pr_birch'+n;if(/^pr_blossom/.test(key))return'pr_maple'+(n%2);return key}
 if(/^pr_pine/.test(key))return'pr_pine3'+(n%2);if(/^pr_tree/.test(key)||/^pr_willow/.test(key))return r<.45?'pr_pine3'+(n%2):'pr_sbirch'+n;if(/^pr_blossom/.test(key)||/^pr_bush/.test(key))return'pr_berry'+(n%2);return key}

// ================= v1.35: new pieces for the composed capital hearts =================
// the palace city's golden roofs beyond the gate
// Layered palace precinct: separate roof tiers, masonry terraces and bracketed halls.
BLD.kf_palace=mk(640,150,d=>{const{r}=d;
 for(const [x,y,w,h] of [[28,44,148,20],[464,44,148,20],[136,25,144,23],[360,25,144,23],[234,7,172,26]]){
  const base=y+h+36;
  r(x-4,base,w+8,12,MARBD);r(x-4,base,w+8,2,MARBL);
  front(d,x+8,y+h+5,w-16,31,{wall:'#d9b88a'});
  brackets(d,x+3,y+h,w-6);roofC(d,x,y,w,h,GOLDR);
 }
 r(0,117,640,33,MARBD);r(0,117,640,3,MARBL);
 for(let y=123;y<149;y+=7){r(0,y,640,1,'#a89d89');for(let x=(y%2)*8;x<640;x+=16)r(x,y,1,7,'#a89d89')}
 for(let x=4;x<640;x+=16){r(x,109,3,13,MARB);r(x-1,108,5,2,MARBL)}
 r(0,113,640,3,MARB);
});
// the palace wall either side of the gate: red wall on marble, a corner pavilion and a ramp

BLD.kf_rail=mk(32,22,d=>{const{r}=d;r(0,10,32,8,MARB);r(0,10,32,1,MARBL);r(0,17,32,2,MARBD);for(const x of[0,15,30]){r(x,4,3,16,MARBL);r(x,3,3,2,MARBD)}r(4,12,9,3,MARBD);r(19,12,9,3,MARBD)},1);
// Liao: grey brick wall with crenels, a gatehouse with red doors and blue banners, the steppe beyond
BLD.lo_wall=mk(64,80,d=>{const{r}=d;r(0,24,64,52,'#8f8c84');r(0,24,64,2,'#aaa79e');for(let y=30;y<74;y+=6)for(let x=((y/6|0)%2)*6;x<64;x+=12)r(x,y,10,1,'#76736c');for(let x=0;x<64;x+=8){r(x,16,5,8,'#8f8c84');r(x,16,5,1,'#b4b1a8')}r(0,74,64,4,'#6f6c64')},1);

BLD.lo_far=mk(320,60,d=>{const{r,el}=d;for(const[x,s]of[[30,10],[70,7],[200,9],[260,6]]){el(x,50,s,s*.6,FELT);r(x-s,50,s*2,6,FELTD);r(x-1,50-s*.6-3,2,3,GOLD)}
 const horse=(x,y,c)=>{r(x,y,10,5,c);r(x+8,y-4,3,6,c);r(x+9,y-5,4,2,c);r(x+1,y+5,1,4,c);r(x+8,y+5,1,4,c)};horse(110,44,'#8a5432');horse(130,48,'#f0ece4');horse(150,42,'#5a3a22');horse(290,46,'#8a5432')},1);
BLD.lo_fenceV=mk(12,40,d=>{const{r}=d;for(let y=0;y<34;y+=6){r(3,y,6,5,y%12?LOG:LOGD)}r(4,0,2,40,LOGD)},1);
BLD.lo_censer=mk(28,40,d=>{const{r,el}=d;shadow(d,14,38,11,2);el(14,26,10,7,'#7a6a3a');el(14,24,9,5,'#a08a48');r(6,30,2,8,'#5a4a2a');r(20,30,2,8,'#5a4a2a');r(12,32,4,6,'#5a4a2a');r(5,19,18,3,'#c0a050');el(14,12,4,4,'rgba(220,220,220,.6)');el(17,5,4,3,'rgba(220,220,220,.4)')},1);
BLD.lo_loom=mk(56,48,d=>{const{r}=d;shadow(d,28,46,26,2);for(const x of[4,48])r(x,6,3,40,LOG);r(2,6,52,3,LOGD);r(8,10,40,26,BLUE);for(let y=12;y<34;y+=4)for(let x=10;x<46;x+=6){r(x,y,3,1,FELTL);r(x+1,y+1,1,1,'#b8342a')}r(6,36,44,4,LOGD);r(10,40,6,6,'#efe6d0')},1);
// Jin: snowy palisade, a gate tower of logs and thatch, a trader's stall
BLD.jn_pal=mk(32,56,d=>{const{r,p}=d;for(let x=0;x<32;x+=4){const h=46+((x*7)%5);r(x,56-h,3,h,x%8?LOG:LOGD);r(x+1,56-h-1,1,1,LOGD);r(x,56-h,3,2,SNOW)}r(0,22,32,2,LOGD);r(0,44,32,2,LOGD);r(0,52,32,4,SNOWD)},1);


// Render-only stone precinct paving. One shared texture, no new collision cells.
// Repeated masonry courses are offset to avoid a rigid checkerboard.
BLD.kf_precinct=mk(640,288,d=>{const{r,p}=d;
 r(0,0,640,288,'#b6aa94');
 for(let y=0;y<288;y+=12){for(let x=-24+(y/12%2)*24;x<640;x+=48){
  const n=((x+48)*17+y*13)%7;const colors=['#c3b7a0','#c8bca6','#c1b49d','#cbbfa9','#bfb39e','#c5b9a3','#c9bda7'];
  r(x+1,y+1,46,10,colors[n]);r(x+1,y+1,46,1,'#d5c9b3');r(x+1,y+10,46,1,'#a99c86');
 }}
 // Imperial avenue, inset borders and a continuous central stone lane.
 for(const x of[254,386]){r(x,0,3,288,'#e1d4bb');r(x+3,0,2,288,'#91836e')}
 for(let y=0;y<288;y+=24){r(260,y,126,23,'#cfc3ae');r(260,y,126,1,'#e0d5c1');r(260,y+22,126,1,'#a99d88');r(322,y,1,23,'#b8ab95')}
},1);

// ---- the atlas of painted figures, trees and Song shopfronts (from the V2 handoff pack), drawn at half scale ----
import ATL from './capart/capitals.png';
import FR from './capart/capitals.json';
// ---- v1.40: the bespoke capital art pack (capital-art.json): buildings, people and goods at native pixels, bottom-centre ----
// Keys '%name' come from capital-sprites (cleaned of neighbour slivers by tools/capart-clean.py) or, for '<who>_<n>' pose
// frames (idle, walk_a, walk_b, run, windup, strike, followthrough, block), from capital-animations.
import CSPR from './capart/capital-sprites-clean.png';
import CANI from './capart/capital-animations.png';
import CART from './capart/capital-art.json';
const IMGS={capat:[ATL,FR,0],capnew:[CSPR,CART.sprites,1],capanim:[CANI,CART.animations,1]};const imgEl={};
if(typeof Image!='undefined')for(const k in IMGS){imgEl[k]=new Image();imgEl[k].src=IMGS[k][0]}
function atlas(sc){for(const k in IMGS){if(sc.textures.exists(k))continue;const im=imgEl[k];if(!im||!im.complete||!im.naturalWidth)return false;const t=sc.textures.addImage(k,im),fr=IMGS[k][1];
  for(const n in fr){const[x,y,w,h]=IMGS[k][2]?fr[n].frame:fr[n];t.add(n,0,x,y,w,h)}}return true}
export const POSE={idle:0,walk_a:1,walk_b:2,run:3,windup:4,strike:5,followthrough:6,block:7};
// which texture and frame a capd key names
export const texOf=k=>k[0]=='@'?['capat',k.slice(1)]:k[0]=='%'?[CART.animations[k.slice(1)]?'capanim':'capnew',k.slice(1)]:k.startsWith('c_')?[k+'_down0',null]:/^(pr_|sp_)/.test(k)?[k,null]:['b_'+k,null];
export const artKeys=()=>({sprites:Object.keys(CART.sprites),animations:Object.keys(CART.animations)});

// ---- composing a capital's heart: everything here is laid before the city's own buildings ----
export function blocks(k,x,y){const[w,h]=B[k]&&B[k].sz||[1,1];for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const t=at(i,j);if(t&&(t.capb||t.capw))return true}return false}
// the court door each capital's ruler sits behind (TownScene puts ENTER COURT there)
const COURT={kaifeng:[26,8],yanjing:[26,9],dongjing:[25,8]};
export function pre(id,o){const c=cultOf(id);if(!c)return;const T=S.town,{cx,cy}=o;T.capd=[];T.walk=[];T.boats=[];T.art=2;if(COURT[id])T.court=COURT[id];
 const R=c=='kaifeng'?[16,1,36,21]:c=='liao'?[15,0,37,19]:[14,2,38,21];
 // clear the heart: houses go, the yamen, market and other halls move just outside it
 const moved=[];for(let j=R[1];j<=R[3];j++)for(let i=R[0];i<=R[2];i++){const t=at(i,j);if(!t)continue;if(t.bi>=0){const b=bld(t.bi);if(b.k!='house')moved.push([b.k,b.x,R[3]+3]);remove(b)}
  t.capw=1;t.road=0;t.wild=0;if(t.t=='F'||t.t=='H'||t.t=='K')t.t='G';if(c!='kaifeng'&&(t.t=='C'||t.t=='R')){t.t='G';t.stoneBr=0}}
 const road=(x0,y0,x1,y1)=>{for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const t=at(i,j);if(!t)continue;if(t.t=='C'||t.t=='R'){t.stoneBr=1}t.road=1}};
 // solid(): a piece standing on w x h tiles whose bottom row is y; its picture is centred on the footprint (ox/oy nudge it)
 const solid=(k,x,y,w,h,q={})=>{for(let j=y-h+1;j<=y;j++)for(let i=x;i<x+w;i++){const t=at(i,j);if(!t)continue;if(!(q.pass&&q.pass(i,j))){t.capb=1}}T.capd.push({k,x,y,w,h,ox:q.ox||0,oy:q.oy||0,fx:q.fx||0})};
 const deco=(k,x,y,q={})=>T.capd.push({k,x,y,w:q.w||1,h:q.h||1,nb:1,lo:q.lo||0,ox:q.ox||0,oy:q.oy||0,fx:q.fx||0});
 const folk=(k,x,y,ox=0,oy=0,fx=0)=>deco(k,x,y,{ox,oy,fx});
 // the art's own trim: where a picture's drawing sits off the centre of its frame
 const OX={'%kaifeng_palace_wing':-11,'%liao_pagoda':-8,'%liao_yurt':16,'%jin_palisade_gate':-19,'%jin_smithy':-18,'%jin_pit_house':-10};
 const put=(k,x,y,w,h,q={})=>solid(k,x,y,w,h,{...q,ox:(q.ox||0)+(OX[k]||0)*(q.fx?-1:1)});
 if(c=='kaifeng'){T.wallT=3;T.heart=[26,14];
  // Xuande gate at the head of the Imperial Way, palace wings either side, the golden roofs of the palace city behind
  road(R[0],8,R[2],16);road(25,0,27,7);road(25,17,27,H-2);
  deco('kf_palace',26,4,{ox:-16});
  put('%kaifeng_palace_gate',24,7,5,3);put('%kaifeng_palace_wing',19,7,5,3,{ox:4});put('%kaifeng_palace_wing',29,7,5,3,{fx:1,ox:-4});
  for(const[k,x]of[['@fl1',17],['@fl0',18],['@fl0',34],['@fl1',35]])deco(k,x,7);
  for(const[x,fx]of[[23,0],[29,1]])deco('kf_banner',x,7,{ox:fx?-6:6});
  // shopfronts down both sides of the square, goods laid out before them
  solid('@bd1',16,11,5,2);put('%kaifeng_silk_shop',16,15,5,2);put('%kaifeng_silk_shop',32,11,5,2,{fx:1});solid('@bd10',32,15,5,2);
  for(const[k,x,y]of[['%kaifeng_silk',21,12],['%kaifeng_porcelain',21,16],['%kaifeng_tea',31,12],['%kaifeng_coins',31,16],['%kaifeng_porcelain',22,9],['%kaifeng_tea',30,9]])solid(k,x,y,1,1);
  for(const y of[10,13,16])for(const x of[24,28])deco('@fl9',x,y);
  // the canal and its marble bridge carrying the Imperial Way
  for(let x=R[0];x<=R[2];x++){if(x>=24&&x<=28)continue;deco('kf_rail',x,17,{oy:-2});deco('kf_rail',x,19,{oy:-2})}
  deco('%kaifeng_stone_bridge',24,18,{w:5,lo:1,oy:3});
  for(const[k,x]of[['@fl1',17],['@fl0',21],['@fl0',31],['@fl1',35],['@fl7',22],['@fl1',30]])deco(k,x,21);
  for(const[k,x,y,ox,oy]of[['@fl11',16,17,0,-6],['@fl10',36,17,0,-6],['@fl1',16,8,0,0],['@fl1',36,8,0,0]])deco(k,x,y,{ox,oy});
  // guards at the gate, officials lining the Way, shopkeepers and townsfolk
  for(const[k,x,y,ox,oy,fx]of[['%kaifeng_guard',24,8,0,0,0],['%kaifeng_guard',28,8,0,0,1],['%kaifeng_guard',22,8,4,0,0],['%kaifeng_guard',30,8,-4,0,1],
   ['%kaifeng_official',24,11,10],['%kaifeng_official',28,11,-10,0,1],['%kaifeng_official',24,14,10],['%kaifeng_official',28,14,-10,0,1],
   ['%kaifeng_merchant',21,13,0],['%kaifeng_merchant',31,13,0,0,1],['%kaifeng_merchant',20,16,8],['%kaifeng_porter',22,14,8],['%kaifeng_porter',30,15,0,0,1],
   ['%kaifeng_merchant',33,13,6,0,1],['%kaifeng_official',18,13,0],['%kaifeng_porter',23,20,0],['%kaifeng_merchant',29,20,8,0,1],['%kaifeng_guard',24,19,-6],['%kaifeng_guard',28,19,6,0,1],
   ['%kaifeng_merchant',19,9,0],['%kaifeng_porter',33,9,0,0,1],['%kaifeng_official',35,13,0,0,1]])folk(k,x,y,ox,oy,fx);
  T.walk.push({f:['%kaifeng_porter','%kaifeng_porter'],bob:1,a:[17,13],b:[23,13]},{f:['%kaifeng_merchant','%kaifeng_merchant'],bob:1,a:[29,13],b:[35,13]},{f:['%kaifeng_guard','%kaifeng_guard'],bob:1,a:[17,17],b:[22,17]},{f:['%kaifeng_guard','%kaifeng_guard'],bob:1,a:[30,17],b:[35,17]},{f:['%kaifeng_porter','%kaifeng_porter'],bob:1,a:[25,20],b:[25,24]});
  for(const[k,x,y]of[['c_q3_girl',18,13],['c_q3_boy',21,15],['c_q3_apprentice',32,13],['c_q3_wife',19,18],['c_q3_merchantwife',34,16],['c_q3_courtesan',35,13],['c_q3_musician',34,14]])folk(k,x,y);
  T.walk.push({f:['c_q3_boy','c_q3_boy'],bob:1,a:[17,15],b:[22,15]},{f:['c_q3_wife','c_q3_wife'],bob:1,a:[31,16],b:[35,16]});
  T.boats.push({k:'@fl13',y:18,x0:R[0]-4,x1:R[2]+4,t:0},{k:'@fl12',y:18,x0:R[0]-4,x1:R[2]+4,t:.5});
  T.proc={x:26,y0:9,y1:14}}
 else if(c=='liao'){T.wallT=0;T.heart=[26,13];
  // a brick wall with its gatehouse along the north, the steppe beyond
  deco('lo_far',20,2);deco('lo_far',32,2,{fx:1});for(const[k,x,y]of[['@fl3',16,1],['@fl3',35,1],['@fl6',22,1],['@fl3',29,0]])deco(k,x,y);
  for(let x=R[0];x<=R[2];x+=2){if(x>=23&&x<=29)continue;solid('lo_wall',x,4,2,1)}solid('lo_wall',23,4,1,1);solid('lo_wall',29,4,2,1);put('%liao_brick_gate',24,4,5,2,{pass:i=>i==26||i==27,ox:12});
  road(26,0,27,8);road(25,9,26,12);road(24,13,25,R[3]);road(22,10,30,13);
  solid('lo_court',23,10,6,3,{pass:i=>i==26||i==27});
  // the pagoda temple on the west: the pagoda, its halls, a stupa and censer, monks
  put('%liao_pagoda',16,12,3,2);put('%liao_tile_hall',18,8,5,2);put('%liao_tile_hall',15,17,5,2);deco('sp_stupaL',21,12,{ox:8});solid('lo_censer',20,10,1,1);
  for(const[k,x,y,ox]of[['%liao_monk',19,10,0],['%liao_monk',21,13,6],['%liao_monk',18,13,8],['%liao_monk',20,15,0],['@fl9',23,9,10],['@fl9',23,13,10],['@fl3',15,7,0],['@fl3',15,9,10],['@fl6',23,6,0],['@fl3',15,14,0],['@fl6',21,17,0],['@fl3',23,19,10],['@fl6',20,19,0]])folk(k,x,y,ox);
  // the felt-tent camp on the east behind its fence, horses and the carpet market
  for(let x=31;x<=R[2];x++)deco('lo_fence',x,6);for(let y=7;y<=15;y++)deco('lo_fenceV',31,y,{ox:-12});
  put('%liao_yurt',32,9,4,2);put('%liao_yurt',33,13,4,2,{fx:1});put('%liao_yurt',33,16,4,2);
  for(const[x,y]of[[32,10],[37,8],[32,14]])deco('lo_banner',x,y);solid('lo_horses',27,16,3,2);
  for(const[k,x,y]of[['%liao_rugs',28,18],['%liao_wool',30,18],['%liao_saddles',29,14],['%liao_tea_jars',31,18],['%liao_rugs',37,17]])solid(k,x,y,1,1);solid('lo_loom',35,18,2,1);
  for(const[k,x,y,ox,fx]of[['%liao_guard',25,5,0],['%liao_guard',28,5,0,1],['%liao_archer',28,8,0],['%liao_archer',29,11,0,1],['%liao_rug_seller',29,18,6],['%liao_rug_seller',36,17,-4,1],['%liao_guard',32,11,-8],['%liao_archer',36,12,0,1],
   ['%liao_archer',23,15,0],['%liao_rug_seller',33,18,0],['%liao_monk',22,8,0],['%liao_guard',30,8,0,1],['%liao_archer',37,10,0,1]])folk(k,x,y,ox,0,fx);
  for(const[k,x,y]of[['c_q3_khitan',33,8],['c_q3_girl',35,11],['c_q3_refugee',22,17],['c_q3_boy',31,18]])folk(k,x,y);
  deco('lo_rider',25,11,{ox:8});T.walk.push({f:['%liao_archer','%liao_archer'],bob:1,a:[22,12],b:[30,12]},{f:['%liao_monk','%liao_monk'],bob:1,a:[17,14],b:[22,14]},{f:['%liao_rug_seller','%liao_rug_seller'],bob:1,a:[26,18],b:[26,13]})}
 else{T.wallT=0;T.heart=[25,12];
  // the river runs down the east side, a footbridge carries the trade road over it
  for(let y=R[1];y<=R[3];y++){const x0=32+Math.floor((y-R[1])/5);for(let x=x0;x<x0+3;x++){const t=at(x,y);if(t){t.t='R';t.road=0}}}
  road(22,8,30,14);road(25,15,26,R[3]);road(29,12,36,12);
  // the chieftain's great hall, the smithy, pit houses and the fur market
  put('%jin_great_hall',23,7,5,2);
  for(const[k,x,y,ox,oy,fx]of[['%jin_warrior',22,8,0,0,0],['%jin_warrior',28,8,0,0,1],['%jin_warrior',24,9,-4],['%jin_fur_trader',27,9,0,0,1]])folk(k,x,y,ox,oy,fx);
  put('%jin_smithy',15,8,5,2);put('%jin_pit_house',14,13,4,2);put('%jin_pit_house',18,16,4,2,{fx:1});
  for(const[k,x,y]of[['%jin_iron',20,9],['%jin_firewood',20,11],['%jin_furs',29,9],['%jin_furs',30,10],['%jin_grain',27,15],['%jin_furs',28,15],['%jin_firewood',22,14],['%jin_grain',17,10]])solid(k,x,y,1,1);
  // the palisade and its gate tower closing the south
  for(let x=R[0];x<=R[2];x++){if(x>=24&&x<=27)continue;const t=at(x,19);if(t&&t.t=='R')continue;solid('jn_pal',x,19,1,1)}put('%jin_palisade_gate',24,19,4,1,{pass:i=>i==25||i==26});
  for(const[k,x,y,ox,fx]of[['%jin_warrior',24,20,4,0],['%jin_warrior',27,20,-4,1],['%jin_smith',18,9,8],['%jin_sled_porter',22,12,0],['%jin_fur_trader',30,14,0,1],['%jin_warrior',30,11,0,1],['%jin_fur_trader',29,16,0],['%jin_sled_porter',17,14,8],['%jin_smith',19,12,0,1],['%jin_warrior',21,17,0]])folk(k,x,y,ox,0,fx);
  for(const[k,x,y]of[['pr_pine30',14,4],['pr_pine31',16,3],['pr_sbirch0',19,3],['pr_pine30',30,4],['@fl5',29,3],['pr_sbirch1',36,5],['pr_pine31',14,17],['pr_sbirch2',14,18],['pr_pine30',22,18],['@fl3',30,18],['pr_berry0',23,16],['pr_berry1',17,6],['pr_pine31',37,10],['@fl5',37,15]])deco(k,x,y);
  for(const[k,x,y]of[['c_q3_jinworker',18,11],['c_q3_wounded',22,13],['c_q3_refugee',26,18],['c_q3_jincavalry',28,12]])folk(k,x,y);
  T.walk.push({f:['%jin_warrior','%jin_warrior'],bob:1,a:[25,10],b:[25,18]},{f:['%jin_sled_porter','%jin_sled_porter'],bob:1,a:[22,11],b:[29,11]})}
 for(const[k,x,y]of moved)o.near(k,x,y,8)}
// homes ring the heart, so the city keeps its people
export function dress(id,o){const c=cultOf(id);if(!c||c=='kaifeng')return;const R=c=='liao'?[15,0,37,19]:[14,2,38,21];let n=0;
 for(let y=R[1];y<=R[3]+9&&n<60;y+=2)for(let x=R[0]-9;x<=R[2]+9&&n<60;x+=3){if(x>=R[0]-1&&x<=R[2]+1&&y<=R[3]+1)continue;const b=o.put('house',x,y);if(b){b.l=1+((x+y)%3?1:0);b.p=CAP[b.l];b.fed=true;n++}}}

// ---- drawing them in the town scene (called every second or so; rebuilds only when the city changes) ----
const PEOPLE=/^(c_q3_|@(pp|me|sc|la)|%\w+_(official|guard|merchant|porter|archer|monk|rug_seller|warrior|smith|fur_trader|sled_porter))/;
export function sync(sc){
 if(S.town?.capd&&!sc.capKey)prepareStreet();
 const T=S.town,TS=32,sack=S.ecity&&S.ecity[S.visiting]&&S.ecity[S.visiting].sacked,decline=!!((sack&&S.y*12+S.m-sack<24)||(S.fallen||[]).includes(S.visiting)||(S.visiting=='yanjing'&&S.jk&&S.jk.liao)),key=T&&T.capd&&S.visiting?S.visiting+':'+T.capd.length+':'+decline:'';if(sc.capKey===key)return;if(key&&!atlas(sc))return;sc.capKey=key;
 (sc.capImgs||[]).forEach(i=>i.destroy());sc.capImgs=[];if(sc.capTw){sc.capTw.forEach(t=>t.remove());}sc.capTw=[];if(!key)return;
 const img=(k,x,y,dep)=>{const[t,f]=k==='%kaifeng_guard'?['c_soldier_downi',null]:texOf(k);if(f?!sc.textures.exists(t)||!sc.textures.get(t).has(f):!sc.textures.exists(t))return null;const im=sc.add.image(x,y,t,f||undefined).setOrigin(.5,1).setDepth(dep);if(t=='capat')im.setScale(.5);sc.capImgs.push(im);return im};
 const tex=(im,k,ph=0)=>{if(k.startsWith('c_'))im.setTexture(k+'_side'+ph);else{const[t,f]=texOf(k);im.setTexture(t,f||undefined)}};
 const images=new Map();
 // The ceremonial square is a single ground-level layer, below buildings and actors.
 if(S.visiting==='kaifeng'){
  // Crop the shared precinct texture to contiguous dry, unoccupied runs.
  // Existing saves may contain canals or buildings inside the reference rectangle.
  const source=sc.textures.exists('b_kf_precinct')&&sc.textures.get('b_kf_precinct').getSourceImage();
  if(source){
   const left=26.5*TS-source.width/2,top=17*TS-source.height;
   for(let y=Math.floor(top/TS);y<17;y++){
    let start=null;
    for(let x=Math.floor(left/TS);x<=Math.ceil((left+source.width)/TS);x++){
     const t=at(x,y),dry=x<Math.ceil((left+source.width)/TS)&&t&&t.t!=='C'&&t.t!=='R'&&t.t!=='S'&&t.bi<0;
     if(dry&&start===null)start=x;
     if(!dry&&start!==null){
      const x0=Math.max(left,start*TS),x1=Math.min(left+source.width,x*TS),y0=Math.max(top,y*TS),y1=Math.min(17*TS,(y+1)*TS);
      if(x1>x0&&y1>y0){
       const im=img('kf_precinct',left,top,.25);
       if(im)im.setOrigin(0,0).setCrop(x0-left,y0-top,x1-x0,y1-y0);
      }
      start=null;
     }
    }
   }
  }
 }
 for(const it of T.capd){
  const [bx,by]=[(it.x+it.w/2)*TS+(it.ox||0),(it.y+1)*TS+(it.oy||0)];const im=img(it.k==='lo_court'?'%liao_yurt':it.k,bx,by,it.lo?(it.y-it.h+1)*TS-8:by-(it.nb?2:0));if(!im)continue;
  images.set(it,im);
  if(it.k==='lo_rider')im.setScale(1.28);
  if(it.k==='lo_court')im.setScale(1.72).setX(bx+28);
  if(it.k==='Lh1'||it.k==='Lh2'||it.k==='Jh2')im.setScale(1.13);
  if(it.k==='@fl9')im.setScale(.37);
  if(it.k==='%kaifeng_stone_bridge')im.setDepth(18*TS-8);
  
  if(it.k==='%kaifeng_official'&&it.x===18)im.setX(20*32+6);
  if(it.k==='%kaifeng_guard'&&it.y===8)im.setTexture('c_soldier_sidei').setFlipX(it.x>26);
  if(im&&it.fx)im.setFlipX(true);if(im&&S.visiting==='kaifeng'){const scales={'%kaifeng_palace_gate':1.65,'%kaifeng_palace_wing':1.16,'@bd1':.62,'@bd10':.62};if(scales[it.k])im.setScale(it.w===2?.29:scales[it.k]);if(it.k==='kf_palace')im.setDepth(1);}if(im&&S.visiting==='yanjing'){if(it.k==='%liao_pagoda')im.setScale(1.35);if(it.k==='%liao_tile_hall')im.setScale(1.08);if(it.k==='%liao_yurt')im.setScale(1.08);}if(im&&S.visiting==='dongjing'&&it.k==='%jin_great_hall')im.setScale(1.48);if(im&&decline){if(PEOPLE.test(it.k))im.setAlpha(.22);else if(it.k[0]!='@')im.setTint(0xb9afa3)}}
 bindStreet(sc,images,decline);
 if(decline){for(const[x,y]of [[20,12],[31,15],[23,18],[34,10]]){const im=img('@fl5',(x+.5)*TS,(y+1)*TS,(y+1)*TS);if(im)im.setTint(0x77716a)}}
 // townsfolk walking to and fro: two walk frames, or one figure that bobs as it steps
 for(const [index,original] of (decline?[]:T.walk||[]).entries()){
  // Short, clear lanes between the actual stalls, including in pre-existing saves.
  const lane=lanes[S.visiting]?.[index];
  const w=lane?{...original,a:lane.slice(0,2),b:lane.slice(2)}:original;
  const im=img((w.f||w.fv)[0],0,0,0);if(!im)continue;const st={t:Math.random(),d:1};const len=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])*TS;
  const step=()=>{st.t+=st.d*24*.09/len;if(st.t>1){st.t=1;st.d=-1}if(st.t<0){st.t=0;st.d=1}const x=(w.a[0]+(w.b[0]-w.a[0])*st.t+.5)*TS,y=(w.a[1]+(w.b[1]-w.a[1])*st.t+1)*TS-4;const ph=Math.floor(st.t*len/7)%2;
   const kind={'%kaifeng_guard':'soldier','%kaifeng_porter':'porter0','%jin_warrior':'court_jin_guard','%liao_rug_seller':'q3_khitan'}[w.f?.[0]];
   const dx=w.b[0]-w.a[0],dy=w.b[1]-w.a[1],vertical=Math.abs(dy)>Math.abs(dx);
   if(kind&&(vertical||kind==='soldier')){
    const dir=vertical?(dy*st.d<0?'up':'down'):'side';
    im.setTexture('c_'+kind+'_'+dir+Math.floor(st.t*len/5)%4).setFlipX(!vertical&&dx*st.d<0)
   }else if(w.f){tex(im,w.f[ph],ph);if(dx)im.setFlipX(st.d*dx<0)}else tex(im,w.fv[st.d>0?0:1]);im.setPosition(x,w.f&&!w.bob?y:y-ph).setDepth(y)};step();sc.capTw.push(sc.time.addEvent({delay:90,loop:true,callback:step}))}
 // boats on the canal
 for(const b of (decline?[]:T.boats||[])){const im=img(b.k,0,0,0);if(!im)continue;const st={t:b.t,d:1};const step=()=>{st.t+=st.d*.0016;if(st.t>1){st.d=-1}if(st.t<0){st.d=1}im.setFlipX(st.d<0);const x=(b.x0+(b.x1-b.x0)*st.t)*TS,y=(b.y+1)*TS-6+Math.round(Math.sin(st.t*60));im.setPosition(x,y).setDepth((b.y)*TS-12)};step();sc.capTw.push(sc.time.addEvent({delay:90,loop:true,callback:step}))}
 const P=decline?null:T.proc;if(!P)return;// the procession walks the Imperial Way, there and back
 const parts=[['%kaifeng_guard',-31,-43],['%kaifeng_guard',31,-43],['%kaifeng_official',-36,-6],['%kaifeng_official',36,-6],['kf_sedan',0,30],['%kaifeng_official',-32,38],['%kaifeng_official',32,38],['%kaifeng_guard',-25,76],['%kaifeng_guard',25,76]];
 const imgs=parts.map(([k])=>img(k=='kf_sedan'?'kf_sedan0':k,0,0,0));
 const st={y:P.y0*TS,dir:1,f:0};const x0=P.x*TS+16;
 const place=()=>parts.forEach(([k,dx,dy],i)=>{const im=imgs[i];if(!im)return;const yy=st.y+(st.dir>0?dy:-dy);im.setPosition(x0+dx,yy-(k!='kf_sedan'&&st.f?1:0)).setDepth(yy);if(k=='kf_sedan')im.setTexture('b_kf_sedan'+st.f);
  else im.setTexture('c_'+(k==='%kaifeng_guard'?'soldier':'court_song_scarlet')+'_'+(st.dir<0?'up':'down')+Math.floor(st.y/5)%4);});
 place();sc.capTw.push(sc.time.addEvent({delay:90,loop:true,callback:()=>{st.y+=st.dir*1.2;if(st.y>P.y1*TS)st.dir=-1;if(st.y<P.y0*TS)st.dir=1;st.f=(Math.floor(st.y/6)%2+2)%2;place()}}))}

if(typeof window!='undefined')window.CAPX={cultOf,cult,season,snow,houseTex,treeKey,texOf,artKeys,POSE};

