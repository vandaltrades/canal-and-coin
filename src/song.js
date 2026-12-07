// song.js: Song dynasty buildings, drawn from period references.
// Qingming scroll street life: thatched farmhouses, white-walled tile-roof townhouses, two-storey shops with
// reed awnings and wine flags, decorated gateways (cailou huanmen) over restaurant doors, big parasols at stalls.
// Yingzao Fashi details: gently curved eaves, chiwen ridge-end ornaments, dougong bracket rows, vermilion columns,
// straight-bar lattice windows (zhiling chuang), hip-and-gable (xieshan) roofs on important halls.
import {mk,BLD,BIG} from './art.js';

const C={tile:'#59636e',tileD:'#363d45',tileL:'#8a96a3',tileH:'#a9b5c1',ridge:'#2c3238',wall:'#efe7d4',wallS:'#d6cbb2',wood:'#6b4430',woodD:'#4a2f22',woodL:'#8e6040',red:'#a8352a',redD:'#7a2520',redL:'#c8503e',stone:'#a8a294',stoneL:'#c8c2b4',stoneD:'#7f7a6e',gold:'#e0a63a',paper:'#f4ecd0',reed:'#c9a860',reedD:'#a08040',reedL:'#e2c682',thatch:'#c9973f',thatchD:'#94681f',thatchL:'#e6bb62'};
const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const c=k=>Math.round(((A>>k)&255)*(1-t)+((B>>k)&255)*t);return'#'+((c(16)<<16)|(c(8)<<8)|c(0)).toString(16).padStart(6,'0')};

// a Song tile roof seen from the front and above. type 'gable' (xuanshan, overhanging ends) or 'xieshan' (hip-and-gable).
// The eave sags a little in the middle and lifts at the corners; chiwen sit on the ridge ends.
function roof(d,x,y,w,h,o={}){const{r,p}=d;const P=o.P||{b:C.tile,d:C.tileD,l:C.tileL,h:C.tileH};const xs=o.type=='xieshan',hip=xs?Math.round(Math.min(w*.2,h*.9)):0,ry=y+3;
 const lift=i=>{const t=Math.abs(i-(w-1)/2)/((w-1)/2);return Math.round(Math.pow(t,4)*(o.lift??3))};// eave curve: corners rise
 // back slope peeking above the ridge
 r(x+hip+2,y,w-2*hip-4,3,mix(P.b,P.d,.5));
 for(let i=0;i<w;i++){const top=ry,bot=y+h-lift(i);const edge=i<hip?hip-i:i>=w-hip?i-(w-1-hip):0;const t0=xs?top+Math.round(edge*h/Math.max(1,hip)*.42):top;
  for(let yy=t0;yy<bot;yy++){const t=(yy-ry)/(h-3);let col=mix(P.h,P.b,Math.min(1,t*1.5));if(edge)col=mix(col,P.d,.25);
   // tile rows: vertical channels every 3px, horizontal courses every 5px
   if((i+(xs&&edge?1:0))%3==0)col=mix(col,P.d,.45);else if((i%3)==1)col=mix(col,P.h,.2);if((yy-ry)%5==4)col=mix(col,P.d,.25);p(x+i,yy,col)}
  // tile ends along the eave, then the dark lip
  p(x+i,bot-1,i%3==0?P.d:P.l);p(x+i,bot,P.d);p(x+i,bot+1,'rgba(0,0,0,.35)')}
 if(xs){// little gable faces at the ends of the upper roof, with bargeboards and a hanging-fish ornament
  const gh=Math.round(h*.42);for(const side of[0,1]){for(let k=0;k<gh;k++){const span=Math.round(hip*.85*k/gh);for(let j=0;j<=span;j++){const xx=side?x+w-hip-1+j:x+hip-j;p(xx,ry+1+k,j==span?P.d:mix(C.wallS,'#000000',side?.25:.05))}}
   const gx=side?x+w-hip-1:x+hip;for(let k=0;k<gh;k++){const xx=side?gx+Math.round(hip*.85*k/gh):gx-Math.round(hip*.85*k/gh);p(xx,ry+1+k,C.woodD);p(side?xx+1:xx-1,ry+1+k,P.d)}p(gx+(side?2:-2),ry+3,C.gold);p(gx+(side?2:-2),ry+4,C.red);r(side?gx:gx-Math.round(hip*.85),ry+gh,Math.round(hip*.85)+1,1,P.d)}
  // hip seams from the gable feet down to the eave corners
  const g2=Math.round(h*.42);for(let k=0;k<h-g2-2;k++){const t=k/(h-g2-2);const yy=ry+g2+1+k;p(x+Math.round(hip*.15+hip*.85*(1-t)*.0)+Math.round(hip*(1-t))-1,yy,P.d);p(x+w-Math.round(hip*(1-t)),yy,P.d)}}
 // ridge with chiwen (owl-tail ornaments) at both ends
 const r0=x+hip+1,r1=x+w-hip-1;r(r0,ry-2,r1-r0,3,C.ridge);r(r0,ry-2,r1-r0,1,mix(C.ridge,P.l,.4));for(let cx=r0+3;cx<r1-2;cx+=5)p(cx,ry-1,mix(C.ridge,P.l,.3));
 if(o.chiwen!==false)for(const[sx,dir]of[[r0-1,1],[r1,-1]]){r(sx-1,ry-6,3,5,C.ridge);p(sx+dir,ry-7,C.ridge);p(sx+dir*2,ry-8,C.ridge);p(sx+dir*2,ry-7,C.ridge);p(sx,ry-5,P.l);p(sx-dir,ry-7,C.ridge)}
 // upturned corner tips
 for(const[cx,dir]of[[x,-1],[x+w-1,1]]){p(cx+dir,y+h-lift(0)-1,P.d);p(cx+dir,y+h-lift(0)-2,P.d);p(cx+2*dir,y+h-lift(0)-3,P.d)}
 // rafter ends under the eave
 for(let i=2;i<w-2;i+=2)p(x+i,y+h+2-lift(i),o.rafter||C.woodL)}
function thatchRoof(d,x,y,w,h){const{r,p}=d;for(let i=0;i<w;i++){const bot=y+h-(i<2||i>w-3?1:0);for(let yy=y+2;yy<bot;yy++){const t=(yy-y)/h;let col=mix(C.thatchL,C.thatch,Math.min(1,t*1.4));if((i*7+yy*3)%5==0)col=C.thatchD;else if((i*5+yy)%7==0)col=C.thatchL;p(x+i,yy,col)}
  // ragged straw fringe along the eave
  p(x+i,bot,(i%2)?C.thatchD:C.thatch);if(i%3==0)p(x+i,bot+1,C.thatchD);p(x+i,bot+2,'rgba(0,0,0,.3)')}
 r(x+2,y,w-4,3,C.thatchD);r(x+2,y,w-4,1,C.thatch);for(let cx=x+5;cx<x+w-4;cx+=6){r(cx,y-1,2,5,'#7a5420')}}// rope-bound ridge
function wall(d,x,y,w,h,o={}){const{r,p}=d;r(x,y,w,h,o.c||C.wall);r(x,y,w,2,mix(o.c||C.wall,'#000000',.18));r(x+w-2,y,2,h,o.s||C.wallS);
 // timber frame: posts and a lintel
 if(o.frame!==false){r(x,y,2,h,C.wood);r(x+w-2,y,2,h,C.woodD);r(x,y+2,w,1,C.wood);if(o.mid)r(x+(w>>1)-1,y,2,h,C.wood)}
 // stone plinth
 r(x-1,y+h-3,w+2,3,C.stone);r(x-1,y+h-3,w+2,1,C.stoneL);r(x-1,y+h-1,w+2,1,C.stoneD)}
const zwin=(d,x,y,w,h)=>{const{r}=d;r(x,y,w,h,C.woodD);r(x+1,y+1,w-2,h-2,'#3a2a1c');for(let i=x+1;i<x+w-1;i+=2)r(i,y+1,1,h-2,C.woodL);r(x,y+h-1,w,1,C.wood)};// zhiling: straight vertical bars
const door=(d,x,y,w,h,c=C.red)=>{const{r,p}=d;r(x,y,w,h,C.woodD);r(x+1,y+1,w-2,h-1,c);r(x+(w>>1),y+1,1,h-1,C.woodD);for(let yy=y+3;yy<y+h-2;yy+=3){p(x+2,yy,C.gold);p(x+w-3,yy,C.gold)}};
const lant=(d,x,y)=>{const{r,p}=d;p(x+1,y-1,C.woodD);r(x,y,3,4,'#d8402a');r(x,y+1,3,1,'#f08a5a');p(x+1,y+4,C.gold)};
const shadow=(d,cx,cy,rx,ry)=>d.el(cx,cy,rx,ry,'rgba(0,0,0,.24)');
const col=(d,x,y,h)=>{const{r}=d;r(x,y,2,h,C.red);r(x+1,y,1,h,C.redD);r(x-1,y+h-2,4,2,C.stone)};
function dougong(d,x,y,w){const{r,p}=d;r(x,y,w,3,C.redD);for(let i=x+1;i<x+w-2;i+=5){r(i,y-1,3,2,'#3f6e5c');p(i+1,y-2,'#62a388');r(i+1,y+1,1,2,C.gold)}r(x,y+3,w,1,C.woodD)}
// wine flag: a tall pole with a long blue-edged banner (jiuqi)
function wineFlag(d,x,y,h){const{r,p}=d;r(x,y,1,h,C.woodD);p(x,y-1,C.gold);r(x+1,y+1,6,14,C.paper);r(x+1,y+1,6,1,'#3b5590');r(x+1,y+14,6,1,'#3b5590');r(x+6,y+1,1,14,'#3b5590');r(x+3,y+4,2,1,'#2a1a10');r(x+2,y+6,4,1,'#2a1a10');r(x+3,y+8,2,3,'#2a1a10');p(x+7,y+15,'#3b5590')}
// reed-mat awning on two poles, sloping out over the street
function awning(d,x,y,w){const{r,p}=d;for(let k=0;k<5;k++)r(x-k,y+k,w+2*k,1,k%2?C.reed:C.reedL);r(x-5,y+5,w+10,1,C.reedD);for(let i=x-4;i<x+w+4;i+=3)p(i,y+6,C.reedD);r(x-4,y+6,1,12,C.wood);r(x+w+3,y+6,1,12,C.wood)}
// cailou huanmen: the decorated scaffold gateway over a restaurant's door, with streamers
function huanmen(d,cx,y,w,h){const{r,p}=d;const x=cx-(w>>1);r(x,y,1,h,C.woodD);r(x+w-1,y,1,h,C.woodD);for(let k=0;k<3;k++){r(x-1-k,y+k*4,w+2+2*k,1,C.wood);for(let i=x-k;i<x+w+k;i+=3){p(i,y+k*4-1,C.woodD);p(i+1,y+k*4+1,[C.red,'#3b5590',C.gold,'#4f9a52'][(i+k)%4])}}
 for(let i=x+1;i<x+w-1;i+=4){r(i,y+12,1,4,[C.red,C.gold,'#3b5590'][i%3]);r(i+2,y+12,1,3,'#4f9a52')}p(cx,y-2,C.red);p(cx,y-3,C.gold)}
// big parasol over a market stall
function parasol(d,cx,y,rad,c){const{r,p}=d;r(cx,y,1,22,C.woodD);for(let k=0;k<5;k++){const ww=Math.round(rad*(k+1)/5);r(cx-ww,y-6+k,ww*2+1,1,k<2?mix(c,'#ffffff',.25):c)}r(cx-rad,y-1,rad*2+1,1,mix(c,'#000000',.3));for(let i=cx-rad;i<=cx+rad;i+=3)p(i,y-6+Math.round(5*(1-Math.abs(i-cx)/rad)),mix(c,'#000000',.2))}

// ---------- houses ----------
BLD.h1=mk(48,60,d=>{const{r,p}=d;shadow(d,24,57,20,3);
 // wattle fence and a small yard
 for(let x=1;x<47;x+=3){r(x,46,1,10,'#8a6a40');p(x,45,'#a8885a')}r(0,49,48,1,'#7a5a30');r(0,53,48,1,'#7a5a30');r(21,46,7,11,'rgba(0,0,0,0)');
 wall(d,6,30,36,20,{c:'#d9c49a',s:'#c2aa7c',mid:1});zwin(d,10,36,7,6);door(d,25,37,7,13,'#7a5233');
 thatchRoof(d,2,12,44,20);r(36,4,4,10,'#7a6a5a');r(36,4,4,1,'#9a8a7a');// clay chimney
 r(38,42,4,4,'#a5703f');r(38,42,4,1,'#c8a070');r(3,44,5,4,C.reed);r(3,44,5,1,C.reedL);// basket and grain sack
 p(16,52,'#f4f0e0');p(17,52,'#f4f0e0');p(17,51,C.red);p(18,53,'#e0a63a')},1);// a hen
BLD.h1m=BLD.h1;
BLD.h2=mk(48,62,d=>{const{r,p}=d;shadow(d,24,59,21,3);
 wall(d,5,32,38,24,{mid:1});zwin(d,9,38,10,8);zwin(d,30,38,9,8);door(d,20,40,8,16);
 roof(d,1,12,46,20,{type:'gable',lift:3});lant(d,15,34);lant(d,31,34);
 r(2,50,5,6,'#a5503a');r(2,50,5,1,'#c06a48');d.ci(4,48,3,'#4f9a52');p(3,46,'#86c96a');// potted plant
 r(41,48,5,8,C.woodD);r(41,48,5,1,C.wood)},1);// rain barrel
BLD.h2m=mk(48,62,d=>{const{r,p}=d;shadow(d,24,59,21,3);wall(d,5,32,38,24,{mid:1});zwin(d,28,38,10,8);door(d,10,40,8,16,'#7a5233');zwin(d,21,38,5,8);
 roof(d,1,12,46,20,{type:'gable',lift:3});r(38,50,6,6,C.reed);r(38,50,6,1,C.reedL);for(let x=4;x<9;x++)p(x,52+(x%2),'#8a6a40')},1);
// two-storey shop: open front with goods, reed awning, balcony upstairs, hip-and-gable roof, wine flag
BLD.h3=mk(52,80,d=>{const{r,p}=d;shadow(d,26,77,23,3);
 wall(d,4,54,44,20,{frame:true});r(8,58,36,12,'#3a2a1c');for(let x=9;x<43;x+=4){r(x,64,3,6,['#c9973f','#d8c8a0','#8a5a32','#efe3c0'][x%4]);p(x+1,63,'#e8e0cc')}// shop counter with goods
 r(7,68,38,3,C.woodL);r(7,68,38,1,'#b08060');for(const x of[4,46])col(d,x,54,20);
 awning(d,8,51,36);
 // upper storey with balcony railing and lattice
 wall(d,6,34,40,16,{c:C.wall});for(let x=10;x<42;x+=8)zwin(d,x,37,6,8);r(4,46,44,2,C.redD);for(let x=5;x<47;x+=3)r(x,43,1,3,C.red);r(4,43,44,1,C.redL);
 roof(d,0,26,52,10,{type:'gable',lift:2,chiwen:false});// skirt roof between storeys
 roof(d,3,8,46,20,{type:'xieshan',lift:4});
 r(16,30,20,6,'#1d1d1d');r(17,31,18,4,'#2a1a10');for(let x=19;x<34;x+=4)r(x,32,2,2,C.gold);// signboard
 lant(d,8,48);lant(d,41,48)},1);
BLD.h3m=mk(52,80,d=>{const{r,p}=d;shadow(d,26,77,23,3);
 wall(d,4,54,44,20);r(8,58,22,12,'#3a2a1c');for(let x=9;x<29;x+=5){r(x,63,4,7,['#a5503a','#efe3c0','#8fc0a6'][x%3])}door(d,34,58,9,16);for(const x of[4,46])col(d,x,54,20);
 awning(d,8,51,22);wall(d,6,34,40,16);for(let x=10;x<42;x+=8)zwin(d,x,37,6,8);r(4,46,44,2,C.redD);for(let x=5;x<47;x+=3)r(x,43,1,3,C.red);
 roof(d,0,26,52,10,{type:'gable',lift:2,chiwen:false});roof(d,3,8,46,20,{type:'xieshan',lift:4});wineFlag(d,47,6,46);huanmen(d,38,40,14,14)},1);

// ---------- market: stalls under big parasols ----------
BLD.market=mk(48,56,d=>{const{r,p}=d;shadow(d,24,53,22,3);r(2,34,44,20,'#c9b48a');for(let x=3;x<46;x+=5)p(x,40+(x%3)*4,'#b8a274');
 for(const[x,y,c]of[[4,40,'#8a5a32'],[26,44,'#8a5a32']]){r(x,y,18,6,c);r(x,y,18,1,'#a5703f');for(let i=x+1;i<x+17;i+=4){r(i,y-3,3,3,['#e8e0cc','#c9973f','#a5503a','#8fc0a6'][i%4])}}
 parasol(d,13,20,13,'#e2d6b0');parasol(d,35,24,12,'#b8463a');
 r(8,49,3,4,'#a5703f');r(40,49,4,3,'#c9973f')},1);

// ---------- yamen sign, warehouse, granary: Song-style refits ----------
BLD.granary=mk(48,60,d=>{const{r,p}=d;shadow(d,24,57,20,3);for(const x of[8,20,32])r(x,48,3,8,C.woodD);r(5,46,38,3,C.wood);
 wall(d,7,28,34,19,{c:'#d8c49a',s:'#c0a878'});for(let x=10;x<38;x+=4)r(x,30,1,15,'#b8a070');door(d,20,34,8,13,'#7a5233');
 roof(d,3,10,42,19,{type:'gable',lift:2});r(16,22,16,4,'rgba(0,0,0,.12)')},1);

// ---------- big halls: hip-and-gable roofs with brackets, red columns and lattice ----------
function songHall(k,w,h,o){const big=BIG[k];if(!big)return;const W=w*32,H=h*32,HT=H+28,doorX=Math.floor(w/2)*32+16;
 big.roof=mk(W+8,HT,d=>{const{r,p}=d;const rh=HT-58;shadow(d,(W+8)/2,HT-1,W/2,2);
  const fy=rh+10,fx=6,fw=W-4;
  // platform, columns, lattice and doors
  wall(d,fx,fy,fw,HT-fy,{frame:false});dougong(d,fx,fy,fw);for(let x=fx;x<fx+fw;x+=24)col(d,x,fy+4,HT-fy-4);col(d,fx+fw-2,fy+4,HT-fy-4);
  const dx=doorX+4;r(dx-9,HT-24,18,24,C.woodD);r(dx-8,HT-23,16,23,'#2a1a10');r(dx-8,HT-23,3,23,C.red);r(dx+5,HT-23,3,23,C.red);
  for(let x=fx+6;x<fx+fw-12;x+=24)if(Math.abs(x+6-dx)>20)zwin(d,x+2,fy+10,12,12);
  r(dx-11,fy+5,22,7,'#1d1d1d');r(dx-10,fy+6,20,5,'#2a2a2a');for(let x=dx-7;x<dx+7;x+=4)r(x,fy+7,2,3,C.gold);lant(d,dx-16,fy+12);lant(d,dx+13,fy+12);
  roof(d,4,4,W,rh+4,{type:'xieshan',P:o.P,lift:5});
  if(o.extra)o.extra(d,W,HT,dx,fy)},1)}
songHall('yamen',4,3,{P:{b:'#4b545e',d:'#2a3036',l:'#6c7884',h:'#8a96a3'},extra:(d,W,HT,dx,fy)=>{const{r,p}=d;// the yamen drum and a pair of stone lions
 for(const sx of[dx-30,dx+24]){r(sx,HT-10,8,8,C.stone);r(sx+1,HT-14,6,6,C.stoneL);p(sx+2,HT-12,'#2a1a10');r(sx,HT-3,8,2,C.stoneD)}d.ci(fx2(W)-14,HT-16,6,C.redD);d.ci(fx2(W)-14,HT-16,5,C.red);r(fx2(W)-20,HT-9,12,2,C.woodD)}});
songHall('teahouse',3,3,{extra:(d,W,HT,dx,fy)=>{huanmen(d,dx,fy+2,30,18);wineFlag(d,W-2,8,HT-20)}});
songHall('warehouse',3,3,{P:{b:'#5d6873',d:'#3a424b',l:'#8592a0',h:'#9aa6b4'}});
songHall('escort',3,3,{extra:(d,W,HT,dx,fy)=>{const{r}=d;r(W,6,2,HT-24,C.woodD);r(W-10,8,10,13,C.gold);r(W-8,11,6,1,C.red);r(W-8,14,6,1,C.red);r(W-8,17,6,1,C.red)}});
function fx2(W){return W}

BLD.yard=mk(64,72,d=>{const{r,p}=d;r(1,10,62,61,'#b9a47a');for(let y=12;y<70;y+=6)for(let x=2+(y%12?3:0);x<62;x+=7){r(x,y,6,5,'#c9b48a');r(x,y,6,1,'#d8c49c');p(x+5,y+4,'#a8936a')}
 for(let x=0;x<64;x+=3){r(x,3,2,9,'#6f8a3a');p(x,3,'#9ab85a');p(x+1,6,'#5a7230')}r(0,7,64,1,'#4a5a24');r(0,10,2,60,'#6f8a3a');r(62,10,2,60,'#5a7230');
 for(const[x,y]of[[50,58],[6,60]]){r(x,y,9,8,'#8a5a32');r(x,y,9,2,'#a5703f');r(x+4,y,1,8,'#6b4430')}d.el(58,66,6,2,'rgba(0,0,0,.2)')},1);
