// capitalart.js (v1.34, Alvin sent reference pictures of three capitals): original pixel art and street dressing
// for Kaifeng (the Xuande palace gate, the Imperial Way with its lanterns and an official procession), the Liao cities
// (dense-eave brick pagodas, Khitan felt-tent camps, horse pens and carpet stalls, golden birches) and the Jurchen Jin
// cities (a great log hall under snowy thatch, pit houses, a smithy, fur racks, snowy pines). Only the general mood
// follows the pictures; every sprite here is drawn from scratch.
import {S} from './state.js';
import {mk,BLD} from './art.js';
import {PROPS} from './chars.js';
import {at,isW,bld,remove,W,H} from './town.js';
import {B} from './data.js';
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
BLD.kf_gate=mk(320,212,d=>{const{r,p,el}=d;shadow(d,160,206,156,6);
 // far palace roofs behind
 for(const[x,y,w]of[[4,44,70],[246,44,70],[100,20,40],[180,20,40]])roofC(d,x,y,w,10,{b:'#d8b468',d:'#a8844a',l:'#ecd294'});
 // marble terrace and wall
 r(6,194,308,16,MARBD);r(6,194,308,2,MARB);for(let x=10;x<312;x+=14)r(x,197,1,12,'#a49c8c');
 r(16,112,288,82,RED);r(16,112,288,3,REDL);for(let y=120;y<176;y+=9)for(let x=18+((y/9|0)%2)*8;x<302;x+=16)r(x,y,6,1,'#962a22');
 r(12,176,296,18,MARB);r(12,176,296,1,MARBL);r(12,192,296,2,MARBD);for(let x=12;x<308;x+=12)r(x,177,1,15,MARBD);
 const arch=(cx,w,h)=>{const top=194-h;r(cx-w/2-3,top,w+6,h,MARB);el(cx,top,w/2+3,w/3+2,MARB);r(cx-w/2,top,w,h,'#2a1410');el(cx,top,w/2,w/3,'#2a1410');
  r(cx-w/4,top+6,w/2,h-8,'#5a3426');r(cx-w/6,top+12,w/3,h-18,'#9ec4d0');r(cx-w/6,top+h-12,w/3,6,'#c8b890');r(cx-w/8,top+14,w/4,4,GOLD);r(cx-w/8+1,top+18,w/4-2,6,RED)};
 arch(160,44,62);arch(86,30,48);arch(234,30,48);
 for(const x of[140,176])for(let y=140;y<176;y+=6){p(x,y,GOLD)}// door studs at the leaves
 // marble balustrade on the wall top
 r(12,104,296,8,MARB);r(12,104,296,1,MARBL);for(let x=14;x<306;x+=8){r(x,100,2,12,MARBL);p(x,99,MARBD)}r(12,110,296,2,MARBD);
 // side towers
 for(const x0 of[22,250]){r(x0+6,78,36,24,RED);front(d,x0+6,80,36,22,{});brackets(d,x0+4,74,40);roofC(d,x0-4,58,56,16,GREY)}
 // main hall: lower storey, lower golden eave, upper storey, upper golden roof
 front(d,72,70,176,34,{});r(72,100,176,4,REDD);brackets(d,66,64,188);roofC(d,50,46,220,18,GOLDR);
 front(d,100,36,120,12,{});brackets(d,96,32,128);roofC(d,78,8,164,26,GOLDR);
 for(const x of[118,202])r(x,24,2,6,GOLDD);// ridge beasts
 for(const x of[60,256])lantern(d,x,64);for(const x of[110,210])lantern(d,x,104);
},1);
BLD.kf_lamp=mk(22,66,d=>{const{r}=d;shadow(d,11,62,7,2);r(6,58,10,6,MARBD);r(6,58,10,1,MARB);r(9,12,4,46,'#7a2a1a');r(10,12,1,46,'#a84030');r(2,12,18,2,'#4a1a10');r(2,11,18,1,GOLD);lantern(d,4,14);lantern(d,17,14)},1);
BLD.kf_banner=mk(20,84,d=>{const{r,p}=d;shadow(d,4,82,4,2);r(2,4,2,78,'#5a3a20');r(1,0,4,4,GOLD);r(4,8,13,58,'#c02a20');r(4,8,13,1,GOLD);r(4,65,13,1,GOLD);r(16,8,1,58,GOLD);
 for(let y=12;y<62;y++){const x=10+Math.round(Math.sin(y/4)*3);p(x,y,GOLD);if(y%4==0)p(x+1,y,GOLDL)}p(9,11,GOLDL);r(4,66,5,8,'#c02a20');r(12,66,5,8,'#c02a20')},1);
BLD.kf_lion=mk(26,34,d=>{const{r,p,el}=d;shadow(d,13,32,11,2);r(3,24,20,9,MARBD);r(3,24,20,2,MARB);el(13,18,8,6,'#c8c2b4');el(13,9,7,7,'#d8d2c4');
 for(const[x,y]of[[8,5],[11,3],[15,3],[18,5],[9,9],[17,9]])p(x,y,'#8a8478');p(10,9,INK);p(16,9,INK);r(11,12,4,1,'#8a8478');el(19,21,3,3,'#b0aa9c');p(19,20,'#8a8478')},1);
// the procession: a canopied carriage behind two white horses, officials in red robes and winged hats, guards with pennants
function horseF(d,x,y,f){const{r,p}=d;r(x,y,8,12,'#f4f2ea');r(x+1,y-6,6,7,'#f4f2ea');r(x+2,y-8,4,3,'#e4e0d4');p(x+2,y-4,INK);p(x+5,y-4,INK);r(x+3,y-9,2,2,'#c8c0b0');r(x,y+1,8,2,'#b8342a');p(x+3,y+3,GOLD);
 r(x+1,y+12,2,f?5:6,'#e4e0d4');r(x+5,y+12,2,f?6:5,'#e4e0d4');p(x+1,y+17,INK);p(x+6,y+17,INK)}
for(const f of[0,1]){
 BLD['kf_sedan'+f]=mk(48,70,d=>{const{r,p,el}=d;shadow(d,24,66,20,3);r(6,46,36,6,'#5a3a20');for(const x of[4,40]){el(x+2,58,4,6,'#3a2a1a');el(x+2,58,2,4,'#7a5a3a')}
  r(10,22,28,26,RED);r(10,22,28,2,REDL);r(14,28,20,16,'#e8b040');r(14,28,20,1,GOLDL);r(16,30,16,12,'#c03028');r(22,30,4,12,'#a02018');
  el(24,18,18,6,GOLD);el(24,15,12,5,GOLDL);r(23,6,2,8,GOLDD);el(24,6,2,2,GOLDL);for(const x of[7,41])r(x,20,1,6,'#c02a20');
  horseF(d,8,48+f,f);horseF(d,32,48+(1-f),1-f)},1);
 for(const[u,col]of[['d',RED],['u',RED],['gd','#3a4a6a'],['gu','#3a4a6a']]){const back=u[u.length-1]=='u',guard=u[0]=='g';
  BLD['kf_'+u+f]=mk(18,40,d=>{const{r,p}=d;shadow(d,9,38,5,2);const y0=10;
   if(guard){r(15,0,1,36,'#5a3a20');r(16,1,2,7,'#c02a20');p(16,8,'#c02a20')}
   r(5,y0+6,8,14,col);r(5,y0+6,8,1,guard?'#5a6a8a':REDL);r(5,y0+12,8,2,guard?'#8a6a3a':GOLD);r(4,y0+8,1,8,col);r(13,y0+8,1,8,col);
   r(6,y0+20,2,f?4:5,'#2a2020');r(10,y0+20,2,f?5:4,'#2a2020');
   r(6,y0,6,6,back?'#2a2020':'#f0c8a0');if(!back){p(7,y0+3,INK);p(10,y0+3,INK)}
   if(guard){r(5,y0-3,8,4,'#6a5a3a');p(8,y0-4,'#c02a20')}else{r(6,y0-3,6,4,INK);r(0,y0-1,18,1,INK)}// winged hat
  },1)}}

// ================= Liao =================
function eaveG(d,cx,y,w){const{r,p}=d;r(cx-w/2,y,w,4,'#3b434b');r(cx-w/2,y,w,1,'#5d6873');r(cx-w/2+3,y+4,w-6,2,'#252a30');
 p(cx-w/2-1,y,'#3b434b');p(cx-w/2-2,y-1,'#3b434b');p(cx+w/2,y,'#3b434b');p(cx+w/2+1,y-1,'#3b434b');p(cx-w/2+1,y+6,GOLD);p(cx+w/2-2,y+6,GOLD)}
// an octagonal dense-eave brick pagoda on a carved pedestal, Buddhas in its niches
BLD.lo_pagoda=mk(112,252,d=>{const{r,p,el}=d;shadow(d,56,246,54,6);
 r(4,232,104,18,'#b8b2a4');r(4,232,104,2,'#d0cabc');for(let x=8;x<106;x+=12)r(x,234,1,14,'#9a9488');r(44,236,24,14,'#cfc9bb');for(let y=238;y<250;y+=3)r(44,y,24,1,'#a8a294');
 r(14,208,84,24,'#c8c2b4');r(14,208,84,2,'#dcd6c8');r(14,216,84,4,'#8a8478');for(let x=16;x<96;x+=6)el(x+2,224,2,2,'#dcd6c8');
 r(24,150,64,58,'#ddd5c0');r(24,150,64,2,'#f0e8d4');for(const x of[24,40,69,85])r(x,150,3,58,'#bfb6a0');
 r(46,164,20,40,'#4a3a30');el(56,164,10,8,'#4a3a30');el(56,190,7,8,'#d8a840');el(56,178,4,4,'#e8c060');el(56,178,7,7,'rgba(248,220,120,.35)');r(52,196,8,4,'#b08030');
 for(const x of[29,74]){r(x,166,10,26,'#8a7a68');el(x+5,166,5,4,'#8a7a68');el(x+5,182,3,4,'#c8b8a0');el(x+5,175,2,2,'#d8c8b0')}
 brackets(d,20,144,72);eaveG(d,56,136,100);
 let y=136,w=88;for(let i=0;i<11;i++){const sh=5;r(56-w/2+8,y-sh,w-16,sh,'#d4ccb6');r(56-w/2+8,y-sh,1,sh,'#bfb6a0');if(i%3==1){r(54,y-sh+1,4,3,'#4a3a30')}y-=sh+6;eaveG(d,56,y,w);w-=5}
 r(54,y-28,4,28,GOLDD);for(let k=0;k<5;k++)r(51+(k>2?1:0),y-24+k*4,10-(k>2?2:0),2,GOLD);el(56,y-30,3,3,GOLDL);el(56,y-4,7,3,'#a07418')},1);
// a great Khitan felt tent: lattice wall, blue band with a white meander, gold finial, red door curtain
function bigYurt(d,cx,by,R,o={}){const{r,p,el}=d;const Hh=Math.round(R*.7);shadow(d,cx,by,R+3,4);
 r(cx-R,by-Hh,R*2,Hh,FELT);for(let x=cx-R+3;x<cx+R-2;x+=5)r(x,by-Hh+2,1,Hh-4,FELTD);r(cx-R,by-3,R*2,3,FELTD);r(cx-R,by-Hh,2,Hh,FELTD);
 const band=o.band||BLUE;r(cx-R,by-Hh+5,R*2,7,band);for(let x=cx-R+1;x<cx+R-4;x+=6){r(x,by-Hh+7,4,1,FELTL);r(x+3,by-Hh+7,1,3,FELTL);r(x+1,by-Hh+9,3,1,FELTL)}
 for(let i=0;i<R;i++){const w=Math.round(Math.sqrt(1-(i/R)**2)*R);r(cx-w,by-Hh-Math.round(i*.8),w*2,1,i<2?FELTD:i>R-4?FELTL:FELT)}
 const ry=by-Hh-Math.round(R*.45);for(let k=-R+4;k<R-4;k++){const w=Math.round(Math.sqrt(1-(.5)**2)*R);if(Math.abs(k)<w)p(cx+k,ry,band)}
 const top=by-Hh-Math.round(R*.8);r(cx-2,top-6,4,6,GOLDD);el(cx,top-8,2,2,GOLDL);r(cx-4,top,8,2,GOLD);
 const dw=Math.max(8,Math.round(R*.45));r(cx-dw/2-2,by-Hh+2,dw+4,Hh-2,GOLD);r(cx-dw/2,by-Hh+4,dw,Hh-4,o.door||'#b8342a');r(cx,by-Hh+4,1,Hh-4,'#7a1a14');r(cx-dw/2,by-Hh+8,dw,1,GOLDD)}
BLD.lo_yurt=mk(88,80,d=>bigYurt(d,44,76,34),1);
BLD.lo_yurtR=mk(72,64,d=>bigYurt(d,36,60,26,{band:'#7a2a3a',door:BLUE}),1);
function horseS(d,x,y,col,o={}){const{r,p,el}=d;const dk=o.dk||'#3a2418';el(x+14,y-15,12,6,col);r(x+22,y-26,6,12,col);r(x+24,y-30,11,6,col);p(x+33,y-29,dk);r(x+22,y-28,2,12,dk);
 for(const lx of[x+5,x+8,x+19,x+22])r(lx,y-11,2,11,col);for(const lx of[x+5,x+8,x+19,x+22])r(lx,y-1,2,1,dk);r(x+1,y-20,2,12,dk);
 if(o.spots)for(const[a,b,w,h]of o.spots)r(x+a,y-b,w,h,o.sc||'#7a4a2a');if(o.saddle){r(x+10,y-22,10,4,'#b8342a');r(x+10,y-18,10,5,'#c89030');r(x+12,y-17,6,3,'#8a2018')}}
BLD.lo_horses=mk(96,60,d=>{const{r}=d;shadow(d,48,56,46,3);horseS(d,6,52,'#8a5432');horseS(d,50,54,'#f0ece4',{spots:[[6,18,8,5],[16,14,5,4],[24,28,6,4]]});
 for(const x of[2,32,62,92])r(x,22,3,34,LOG);r(0,28,96,2,LOGL);r(0,40,96,2,LOGL);r(0,30,96,1,LOGD);r(0,42,96,1,LOGD)},1);
BLD.lo_rider=mk(48,58,d=>{const{r,p}=d;shadow(d,22,55,16,3);horseS(d,4,54,'#8a5432',{saddle:1});r(14,18,10,14,BLUE);r(14,24,10,2,GOLD);r(16,10,7,8,'#f0c8a0');r(15,6,9,5,'#b8342a');r(15,6,9,1,FELTL);p(21,13,INK);r(24,20,4,2,'#f0c8a0');r(26,12,6,6,'#a8a094');p(31,13,INK)},1);// with a hawk
BLD.lo_rugs=mk(84,76,d=>{const{r,p}=d;shadow(d,42,72,40,3);for(const x of[4,78])r(x,6,3,66,LOG);r(2,6,80,3,LOGD);
 const rug=(x,w,h,a,b,c)=>{r(x,10,w,h,a);r(x+2,12,w-4,h-4,b);for(let yy=16;yy<10+h-6;yy+=8)for(let xx=x+5;xx<x+w-5;xx+=8){p(xx+2,yy,c);r(xx+1,yy+1,3,1,c);p(xx+2,yy+2,c)}for(let xx=x;xx<x+w;xx+=2)p(xx,10+h,a)};
 rug(9,22,40,'#b8342a',BLUE,FELTL);rug(33,20,46,BLUE,'#b8342a',GOLDL);rug(55,20,36,'#6a3a7a','#c89030','#b8342a');
 r(10,62,14,8,'#c8a060');r(11,60,12,3,FELTL);r(60,60,14,10,'#8a6040');r(61,58,12,3,'#efe6d0')},1);
BLD.lo_banner=mk(16,76,d=>{const{r,p}=d;shadow(d,4,74,4,2);r(2,6,2,70,LOGD);r(1,0,4,7,'#e8e0cc');r(0,2,6,1,FELTD);r(4,8,11,30,BLUE);r(4,8,11,1,FELTL);r(4,37,11,2,FELTL);for(let y=12;y<34;y+=5)p(9,y,FELTL);r(4,39,5,6,BLUE);r(10,39,5,4,BLUE)},1);
BLD.lo_fence=mk(32,26,d=>{const{r,p}=d;for(let x=0;x<32;x+=4){r(x,4,3,22,x%8?LOG:LOGD);p(x+1,3,LOGD)}r(0,9,32,2,LOGD);r(0,19,32,2,LOGD)},1);
// Liao homes: grey-tiled halls on brick bases with red pillars, and felt tents in the yards
function liaoHall(d,x,by,w,h,o={}){const{r}=d;r(x-2,by-8,w+4,8,'#8f8c84');r(x-2,by-8,w+4,1,'#aaa79e');for(let xx=x;xx<x+w;xx+=6)r(xx,by-7,1,6,'#76736c');front(d,x,by-8-h,w,h,{wall:'#e4dac4'});brackets(d,x-2,by-13-h,w+4);roofC(d,x-8,by-13-h-Math.round(w*.2),w+16,Math.round(w*.2),GREY);
 if(o.lamps){lantern(d,x+2,by-8-h);lantern(d,x+w-3,by-8-h)}}
BLD.LH1=mk(104,100,d=>{shadow(d,52,96,48);liaoHall(d,16,96,72,26,{lamps:1});const{r}=d;r(4,90,10,6,'#8a6040');r(92,88,8,8,'#c8a060')},1);
BLD.LH2=mk(104,100,d=>{shadow(d,52,96,48);liaoHall(d,6,96,58,24,{lamps:1});bigYurt(d,84,96,16)},1);
BLD.LH3=mk(104,124,d=>{shadow(d,52,120,48);const{r}=d;liaoHall(d,12,120,80,26,{lamps:1});front(d,26,62,52,18,{wall:'#e4dac4'});r(22,80,60,2,RED);for(let x=22;x<82;x+=4)r(x,76,1,4,REDD);brackets(d,24,57,56);roofC(d,16,40,72,16,GREY)},1);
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
BLD.jn_hall=mk(256,152,d=>{const{r,p}=d;shadow(d,128,146,124,6);
 r(56,132,144,14,'#8a6040');r(56,132,144,2,'#a8804a');for(let x=58;x<200;x+=8)r(x,134,1,12,'#6a4428');r(108,144,40,6,'#a8804a');
 logwall(d,22,66,212,68);curtains(d,110,84,36,48);
 for(const x of[44,74,180,206]){r(x,88,22,16,WARM);r(x,88,22,1,'#fff0b0');r(x+10,88,1,16,LOGD);r(x,95,22,1,LOGD);r(x-1,86,24,2,LOGD)}
 r(84,134,40,8,'#a83030');r(86,136,36,4,'#c8a040');r(132,134,36,8,'#a83030');r(134,136,32,4,'#2c4a8c');
 thatchS(d,6,16,244,54);chimney(d,196,6,18);for(const x of[100,156])lantern(d,x,76,'#e05a28')},1);
BLD.jn_pit=mk(72,64,d=>{const{r,p,el}=d;shadow(d,36,60,32);el(36,46,32,16,'#6a5a34');el(36,42,30,14,'#a08a48');el(34,38,24,9,'#b89a50');for(let i=0;i<40;i++)p(10+((i*37)%52),30+((i*17)%20),i%2?'#c8aa60':'#8a7a40');
 el(30,33,14,5,SNOW);el(44,36,8,3,SNOW);r(24,40,22,20,'#5a3a20');r(27,44,16,16,'#3a2418');r(27,44,16,2,'#2a1810');r(30,48,10,6,'#e8a040');r(22,38,26,3,LOGD);
 r(52,44,8,6,WARM);r(52,44,8,1,LOGD);chimney(d,52,18,14);lantern(d,20,42,'#e05a28')},1);
BLD.jn_forge=mk(100,86,d=>{const{r,p,el}=d;shadow(d,50,82,46);for(const x of[6,90])r(x,30,4,52,LOGD);logwall(d,10,34,80,44);
 r(54,50,30,30,'#8a8478');r(54,50,30,2,'#a8a294');el(69,66,9,7,'#3a2418');el(69,67,7,5,'#f08030');el(69,68,4,3,'#ffd060');for(let yy=52;yy<80;yy+=4)r(54+((yy/4|0)%2)*5,yy,6,1,'#6f6c64');
 r(18,68,16,4,'#3a3a44');r(22,72,8,8,'#2a2a30');r(16,64,3,6,'#3a3a44');r(18,44,2,12,'#5a4030');r(16,42,6,3,'#4a4a52');r(26,44,1,14,'#4a4a52');r(28,44,1,14,'#4a4a52');
 r(38,70,10,10,'#7a5232');r(38,70,10,2,'#9a7048');thatchS(d,0,6,100,28);chimney(d,72,0,12)},1);
BLD.jn_furs=mk(66,58,d=>{const{r,p}=d;shadow(d,33,55,30,3);r(4,8,3,48,LOGD);r(59,8,3,48,LOGD);r(2,10,62,3,LOG);r(2,9,62,1,SNOW);
 [['#8a5a3a',26],['#e8e2d4',30],['#5a4030',24],['#b07a48',28],['#f4f0e8',22],['#6a6a6a',26]].forEach(([c,h],i)=>{const x=8+i*8;r(x,13,7,h,c);r(x+1,13+h,5,3,c);r(x+2,13+h+3,3,4,c);r(x,13,1,h,'rgba(0,0,0,.2)');p(x+3,14,'rgba(255,255,255,.3)')})},1);
BLD.jn_meat=mk(42,50,d=>{const{r}=d;shadow(d,21,47,18,2);r(4,6,3,42,LOGD);r(35,6,3,42,LOGD);r(2,8,38,2,LOG);r(2,24,38,2,LOG);for(let x=9;x<33;x+=5){r(x,10,3,12,'#a8282a');r(x,26,3,10,'#8a2020')}},1);
BLD.jn_logs=mk(44,30,d=>{const{el,r}=d;shadow(d,22,28,20,2);for(const[x,y]of[[8,22],[18,22],[28,22],[38,22],[13,14],[23,14],[33,14],[18,6],[28,6]]){el(x,y,5,5,'#7a5232');el(x,y,3,3,'#c8a070');d.p(x,y,'#8a6040')}r(10,1,22,2,SNOW)},1);
BLD.jn_sled=mk(92,56,d=>{const{r}=d;shadow(d,46,52,42,3);horseS(d,4,50,'#7a4a2a',{saddle:0});r(40,46,48,3,LOGD);r(86,40,3,8,LOGD);r(44,40,42,4,LOG);
 r(46,28,14,12,'#a83030');r(60,26,14,14,'#3e5a2a');r(74,30,12,10,'#c8a060');for(const x of[46,60,74])r(x,32,14,1,'#5a3a20');r(36,36,10,1,LOGD)},1);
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

// ---- Kaifeng's palace gate and Imperial Way are laid before any other building, so nothing is built across them ----
export function pre(id,o){if(cultOf(id)!='kaifeng')return;const T=S.town,{cx}=o,gy=6;T.capd=[];T.wallT=3;
 // the yamen and yard every town starts with move aside to the edge of the avenue
 const moved=[];for(let j=gy-2;j<H-1;j++)for(let i=cx-5;i<cx+5;i++){if(j>gy&&(i<cx-1||i>cx+1))continue;const t=at(i,j);if(t&&t.bi>=0){const b=bld(t.bi);if(b.k!='house')moved.push([b.k,b.x<cx?cx-2-b.w:cx+3,b.y]);remove(b)}}
 for(let j=gy-2;j<=gy;j++)for(let i=cx-5;i<cx+5;i++){const t=at(i,j);if(!t)continue;if(t.t=='F')t.t='G';t.wild=0;if(i>=cx-1&&i<=cx+1)t.road=1;else{t.capb=1;t.road=0}}
 T.capd.push({k:'kf_gate',x:cx-5,y:gy,w:10,h:3});for(let j=gy+1;j<H-1;j++)for(let i=cx-1;i<=cx+1;i++){const t=at(i,j);if(!t||t.t=='S')continue;if(isW(t)){t.stoneBr=1;t.road=1;continue}if(t.t=='F'||t.t=='H'||t.t=='K')t.t='G';t.road=1;t.capb=0}
 for(let j=gy+1;j<H-1;j++)for(let i=cx-1;i<=cx+1;i++)at(i,j).capw=1;for(const[k,x,y]of moved)o.near(k,x,y,6)}
// city.js asks this before it puts a building down
export function blocks(k,x,y){const[w,h]=B[k]&&B[k].sz||[1,1];for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const t=at(i,j);if(t&&(t.capb||t.capw))return true}return false}
// ---- laying out the capital's landmarks (city.js calls this once the streets and houses are in) ----
const FT={kf_gate:[10,3],lo_pagoda:[3,3],lo_yurt:[3,2],lo_yurtR:[2,2],lo_horses:[3,2],lo_rugs:[3,2],jn_hall:[8,3],jn_forge:[3,2],jn_furs:[2,1],jn_meat:[1,1],jn_logs:[1,1],jn_sled:[3,1],jn_pit:[2,2],lo_rider:[2,1]};
export function dress(id,o){const c=cultOf(id);if(!c)return;const T=S.town;T.capd=T.capd||[];const{cx,cy}=o;
 const okT=(i,j,rm,road)=>{const t=at(i,j);if(!t||isW(t)||t.t=='S'||t.t=='H'||t.t=='K'||t.capb||t.capw||t.stoneBr)return false;if(t.road&&!road)return false;if(t.bi>=0){const b=bld(t.bi);if(!rm||!b||b.k!='house')return false}return true};
 const fits=(x,y,w,h,rm,road)=>{for(let j=y-h+1;j<=y;j++)for(let i=x;i<x+w;i++)if(!okT(i,j,rm,road))return false;return true};
 const take=(k,x,y,w,h,pass)=>{for(let j=y-h+1;j<=y;j++)for(let i=x;i<x+w;i++){const t=at(i,j);if(t.bi>=0)remove(bld(t.bi));if(t.t=='F')t.t='G';t.wild=0;if(!(pass&&pass(i,j))){t.capb=1;t.road=0}}T.capd.push({k,x,y,w,h});return true};
 const near=(k,px,py,rad=8,rm=1)=>{const[w,h]=FT[k]||[1,1];for(let r=0;r<=rad;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!=r)continue;const x=px+dx,y=py+dy;
  if(x<1||y<h||x+w>=W-1||y>=H-1)continue;if(fits(x,y,w,h,0,0))return take(k,x,y,w,h)}
  if(rm)for(const rd of[0,1])for(let r=0;r<=rad;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!=r)continue;const x=px+dx,y=py+dy;if(x<1||y<h||x+w>=W-1||y>=H-1)continue;if(fits(x,y,w,h,1,rd))return take(k,x,y,w,h)}return false};
 const prop=(k,x,y)=>{const t=at(x,y);if(!t||t.bi>=0||isW(t)||t.capb||t.stoneBr)return;if(t.t=='F')t.t='G';T.capd.push({k,x,y,w:1,h:1,nb:1})};
 if(c=='kaifeng'){
  const gy=6;for(const[x,y]of[[cx-3,gy+1],[cx+3,gy+1]])prop('kf_lion',x,y);for(const x of[cx-5,cx+5])prop('kf_banner',x,gy+1);
  for(let y=gy+3;y<H-6;y+=3){const t=at(cx,y);if(t&&isW(t))continue;for(const x of[cx-2,cx+2])prop('kf_lamp',x,y)}
  for(let y=gy+2;y<H-2;y++){const t=at(cx,y);if(t&&isW(t)){for(const x of[cx-2,cx+2]){prop('kf_lion',x,y-1);prop('kf_lion',x,y+1)}break}}
  T.proc={x:cx,y0:gy+2,y1:Math.min(H-8,gy+11)};return}
 if(c=='liao'){T.wallT=3;near('lo_pagoda',cx-8,cy-4,10);near('lo_yurt',cx+5,cy-1,8);near('lo_yurtR',cx+9,cy-2,8);near('lo_yurt',cx+7,cy+3,8);near('lo_horses',cx+2,cy+6,8);near('lo_rugs',cx-3,cy+3,8);near('lo_rider',cx+1,cy+1,6,0);
  for(const[x,y]of[[cx+3,cy-4],[cx+11,cy-4],[cx-5,cy-8],[cx-11,cy-8]])prop('lo_banner',x,y);return}
 T.wallT=1;near('jn_hall',cx-4,cy-5,10);near('jn_forge',cx-9,cy+1,8);near('jn_furs',cx+6,cy+1,8);near('jn_furs',cx+8,cy+3,8);near('jn_meat',cx-6,cy+5,8);near('jn_sled',cx+1,cy+2,6,0);for(const[x,y]of[[cx-11,cy+5],[cx+10,cy-3],[cx+3,cy+7]])near('jn_logs',x,y,4,0)}

// ---- drawing them in the town scene (called every second or so; rebuilds only when the city changes) ----
export function sync(sc){const T=S.town,TS=32,key=T&&T.capd&&S.visiting?S.visiting+':'+T.capd.length:'';if(sc.capKey===key)return;sc.capKey=key;
 (sc.capImgs||[]).forEach(i=>i.destroy());sc.capImgs=[];if(sc.capTw){sc.capTw.forEach(t=>t.remove());}sc.capTw=[];if(!key)return;
 for(const it of T.capd){const bx=(it.x+it.w/2)*TS,by=(it.y+1)*TS;if(!sc.textures.exists('b_'+it.k))continue;sc.capImgs.push(sc.add.image(bx,by,'b_'+it.k).setOrigin(.5,1).setDepth(by-(it.nb?2:0)))}
 const P=T.proc;if(!P)return;// the procession walks the Imperial Way, there and back
 const parts=[['kf_g',-14,-34],['kf_g',14,-34],['kf_',-10,-12],['kf_',10,-12],['kf_sedan',0,30],['kf_',-10,62],['kf_',10,62],['kf_g',-14,84],['kf_g',14,84]];
 const imgs=parts.map(([k,dx])=>{const im=sc.add.image(0,0,k=='kf_sedan'?'b_kf_sedan0':'b_'+k+'d0').setOrigin(.5,1);sc.capImgs.push(im);return im});
 const st={y:P.y0*TS,dir:1,f:0};const x0=P.x*TS+16;
 const place=()=>parts.forEach(([k,dx,dy],i)=>{const im=imgs[i],yy=st.y+(st.dir>0?dy:-dy);im.setPosition(x0+dx,yy).setDepth(yy);
  im.setTexture(k=='kf_sedan'?'b_kf_sedan'+st.f:'b_'+k+(st.dir>0?'d':'u')+st.f)});
 place();sc.capTw.push(sc.time.addEvent({delay:90,loop:true,callback:()=>{st.y+=st.dir*1.2;if(st.y>P.y1*TS)st.dir=-1;if(st.y<P.y0*TS)st.dir=1;st.f=(Math.floor(st.y/6)%2+2)%2;place()}}))}
if(typeof window!='undefined')window.CAPX={cultOf,cult,season,snow,houseTex,treeKey};
