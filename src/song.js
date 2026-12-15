// song.js: Song dynasty buildings, drawn from period references.
// Qingming scroll street life: thatched farmhouses, white-walled tile-roof townhouses, two-storey shops with
// reed awnings and wine flags, decorated gateways (cailou huanmen) over restaurant doors, big parasols at stalls.
// Yingzao Fashi details: gently curved eaves, chiwen ridge-end ornaments, dougong bracket rows, vermilion columns,
// straight-bar lattice windows (zhiling chuang), hip-and-gable (xieshan) roofs on important halls.
import {mk,BLD,BIG,ROOFGEN} from './art.js';

// v1.04 canal-town palette: charcoal tiles, lime-washed walls, dark lacquered timber
const C={tile:'#4b525b',tileD:'#2b3036',tileL:'#717b86',tileH:'#8f9aa5',ridge:'#22262b',wall:'#f6f2e9',wallS:'#dbd4c4',wood:'#5e3a28',woodD:'#3e261b',woodL:'#87593b',red:'#a8352a',redD:'#7a2520',redL:'#c8503e',stone:'#a8a294',stoneL:'#c8c2b4',stoneD:'#7f7a6e',gold:'#e0a63a',paper:'#f4ecd0',reed:'#c9a860',reedD:'#a08040',reedL:'#e2c682',thatch:'#c9973f',thatchD:'#94681f',thatchL:'#e6bb62'};
const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const c=k=>Math.round(((A>>k)&255)*(1-t)+((B>>k)&255)*t);return'#'+((c(16)<<16)|(c(8)<<8)|c(0)).toString(16).padStart(6,'0')};

// a Song tile roof seen from the front and above. type 'gable' (xuanshan, overhanging ends) or 'xieshan' (hip-and-gable).
// The eave sags a little in the middle and lifts at the corners; chiwen sit on the ridge ends.
function roof(d,x,y,w,h,o={}){const{r,p}=d;const P=o.P||{b:C.tile,d:C.tileD,l:C.tileL,h:C.tileH};const xs=o.type=='xieshan',hip=xs?Math.round(Math.min(w*.2,h*.9)):0,ry=y+3;
 const lift=i=>{const t=Math.abs(i-(w-1)/2)/((w-1)/2);return Math.round(Math.pow(t,4)*(o.lift??3))};// eave curve: corners rise
 // back slope peeking above the ridge
 r(x+hip+2,y,w-2*hip-4,3,mix(P.b,P.d,.5));
 for(let i=0;i<w;i++){const top=ry,bot=y+h-lift(i);const edge=i<hip?hip-i:i>=w-hip?i-(w-1-hip):0;const t0=xs?top+Math.round(edge*h/Math.max(1,hip)*.42):top;
  for(let yy=t0;yy<bot;yy++){const t=(yy-ry)/(h-3);let col=mix(P.h,P.b,Math.min(1,t*1.5));if(edge)col=mix(col,P.d,.25);
   // tube tiles (tongwa) over pan tiles (banwa): a dark channel, a lit crown, a shaded flank; courses overlap every 6px
   const m=i%4;if(edge){if((yy-ry+i)%4==0)col=mix(col,P.d,.35)}else{col=m==0?mix(col,P.d,.6):m==1?mix(col,P.h,.45):m==2?col:mix(col,P.d,.22);const cy=(yy-ry)%6;if(cy==5&&m)col=mix(col,P.d,.35);else if(cy==0&&m==1)col=mix(col,'#ffffff',.18)}
   p(x+i,yy,col)}
  // round tile-end caps (wadang) and drip tiles (dishui) along the eave, then the dark lip
  const m=i%4;if(m==0){p(x+i,bot-1,P.d);p(x+i,bot,P.d);p(x+i,bot+1,mix(P.d,'#000000',.3))}else{p(x+i,bot-1,m==2?P.h:P.l);p(x+i,bot,m==2?P.l:P.b);p(x+i,bot+1,m==2?P.d:'rgba(0,0,0,.35)')}p(x+i,bot+2,'rgba(0,0,0,.32)');p(x+i,bot+3,'rgba(0,0,0,.18)');p(x+i,bot+4,'rgba(0,0,0,.08)')}// dark contact shadow under the eave
 if(xs){// little gable faces at the ends of the upper roof, with bargeboards and a hanging-fish ornament
  const gh=Math.round(h*.42);for(const side of[0,1]){for(let k=0;k<gh;k++){const span=Math.round(hip*.85*k/gh);for(let j=0;j<=span;j++){const xx=side?x+w-hip-1+j:x+hip-j;p(xx,ry+1+k,j==span?P.d:mix(C.wallS,'#000000',side?.25:.05))}}
   const gx=side?x+w-hip-1:x+hip;for(let k=0;k<gh;k++){const xx=side?gx+Math.round(hip*.85*k/gh):gx-Math.round(hip*.85*k/gh);p(xx,ry+1+k,C.woodD);p(side?xx+1:xx-1,ry+1+k,P.d)}p(gx+(side?2:-2),ry+3,C.gold);p(gx+(side?2:-2),ry+4,C.red);r(side?gx:gx-Math.round(hip*.85),ry+gh,Math.round(hip*.85)+1,1,P.d)}
  // hip seams from the gable feet down to the eave corners
  const g2=Math.round(h*.42);for(let k=0;k<h-g2-2;k++){const t=k/(h-g2-2);const yy=ry+g2+1+k;p(x+Math.round(hip*.15+hip*.85*(1-t)*.0)+Math.round(hip*(1-t))-1,yy,P.d);p(x+w-Math.round(hip*(1-t)),yy,P.d)}}
 // ridge with chiwen (owl-tail ornaments) at both ends
 const r0=x+hip+1,r1=x+w-hip-1;if(o.ridge!==false){// v1.19: a raised ridge, slate highlight along its crown, a dark course under it
 r(r0,ry-3,r1-r0,4,C.ridge);r(r0+1,ry-3,r1-r0-2,1,mix(C.ridge,P.h||P.l,.62));r(r0,ry-2,r1-r0,1,mix(C.ridge,P.l,.35));r(r0,ry+1,r1-r0,1,mix(P.d,'#000000',.3));for(let cx=r0+3;cx<r1-2;cx+=4)p(cx,ry-1,mix(C.ridge,P.l,.3));
 if(o.chiwen!==false)for(const[sx,dir]of[[r0-1,1],[r1,-1]]){r(sx-1,ry-6,3,5,C.ridge);p(sx+dir,ry-7,C.ridge);p(sx+dir*2,ry-8,C.ridge);p(sx+dir*2,ry-7,C.ridge);p(sx,ry-5,P.l);p(sx-dir,ry-7,C.ridge)}}
 // upturned corner tips
 for(const[cx,dir]of[[x,-1],[x+w-1,1]]){p(cx+dir,y+h-lift(0)-1,P.d);p(cx+dir,y+h-lift(0)-2,P.d);p(cx+2*dir,y+h-lift(0)-3,P.d)}
 // rafter ends under the eave
 for(let i=2;i<w-2;i+=2)p(x+i,y+h+2-lift(i),o.rafter||C.woodL)}
// v1.19 (handoff kit sheet): thatch laid in three stepped bands, each with a lit top, combed straw streaks, a ragged
// dark lower edge and a soft shadow on the band below; three shades of straw only
function thatchRoof(d,x,y,w,h){const{r,p}=d;const top=y+2,bh=Math.max(4,Math.round((h-2)/3));
 for(let k=0;k<3;k++){const y0=top+k*bh,y1=k==2?y+h:y0+bh,inset=(2-k)*2;
  for(let i=inset;i<w-inset;i++){const edge=i<inset+2||i>w-inset-3,bot=y1-(k==2&&edge?1:0);
   for(let yy=y0;yy<bot;yy++){const t=(yy-y0)/(bot-y0);let col=t<.22?C.thatchL:C.thatch;
    if((i*3+k)%4==0&&t>.15)col=C.thatchD;else if((i+yy*2+k)%9==0)col=C.thatchL;if(k<2&&yy<y0+1&&i%2)col=mix(C.thatchL,'#ffffff',.15);p(x+i,yy,col)}
   // ragged straw ends at the foot of the band, and its shadow on the next band down
   p(x+i,bot,(i+k)%2?C.thatchD:C.thatch);if((i+k)%3==0)p(x+i,bot+1,C.thatchD);if(k<2)p(x+i,bot+1+((i+k)%3==0?1:0),'rgba(60,30,0,.35)');else p(x+i,bot+2,'rgba(0,0,0,.35)')}}
 r(x+6,y,w-12,3,C.thatchD);r(x+6,y,w-12,1,C.thatch);for(let cx=x+8;cx<x+w-7;cx+=6){r(cx,y-1,2,5,'#7a5420')}}// rope-bound ridge
function wall(d,x,y,w,h,o={}){const{r,p}=d;r(x,y,w,h,o.c||C.wall);r(x,y,w,2,mix(o.c||C.wall,'#000000',.18));r(x+w-2,y,2,h,o.s||C.wallS);
 // timber frame: posts and a lintel
 if(o.frame!==false){r(x,y,2,h,C.wood);r(x+w-2,y,2,h,C.woodD);r(x,y+2,w,1,C.wood);if(o.mid)r(x+(w>>1)-1,y,2,h,C.wood)}
 // stone plinth
 r(x-1,y+h-3,w+2,3,C.stone);r(x-1,y+h-3,w+2,1,C.stoneL);r(x-1,y+h-1,w+2,1,C.stoneD)}
const zwin=(d,x,y,w,h)=>{const{r}=d;r(x,y,w,h,C.woodD);r(x+1,y+1,w-2,h-2,'#3a2a1c');for(let i=x+1;i<x+w-1;i+=2)r(i,y+1,1,h-2,C.woodL);r(x,y+h-1,w,1,C.wood)};// zhiling: straight vertical bars
const door=(d,x,y,w,h,c=C.red)=>{const{r,p}=d;r(x,y,w,h,C.woodD);r(x+1,y+1,w-2,h-1,c);r(x+(w>>1),y+1,1,h-1,C.woodD);for(let yy=y+3;yy<y+h-2;yy+=3){p(x+2,yy,C.gold);p(x+w-3,yy,C.gold)}};
const lant=(d,x,y)=>{const{r,p}=d;p(x+1,y-2,C.woodD);p(x+1,y-1,C.woodD);r(x,y,3,1,C.gold);r(x-1,y+1,5,4,'#d8352a');r(x,y+5,3,1,'#d8352a');r(x-1,y+2,1,2,'#a82a20');r(x+3,y+2,1,2,'#a82a20');p(x,y+2,'#f6a070');p(x+1,y+1,'#f08a5a');r(x,y+6,3,1,C.gold);p(x+1,y+7,'#c8402a');p(x+1,y+8,'#c8402a')};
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
// v1.22 (Alvin's reference pictures): the market is two striped-awning stalls on posts, counters of
// produce in baskets, sacks and a barrel, with a red lantern hanging from each awning
function stallAt(d,x,y,w,cA,cB,goods){const{r,p}=d;const INK='#3a2418';
 for(const px of[x+1,x+w-3]){r(px,y+4,2,26,INK);r(px,y+4,1,26,'#8a5a32')}
 r(x-1,y,w+2,9,INK);for(let i=0;i*6<w;i++){const c=i%2?cB:cA;r(x+i*6,y+1,Math.min(6,w-i*6),6,c);r(x+i*6,y+1,Math.min(6,w-i*6),1,'rgba(255,255,255,.25)');r(x+i*6,y+7,Math.min(6,w-i*6),3,c);p(x+i*6+2,y+10,c)}
 r(x-1,y+10,w+2,1,'rgba(0,0,0,.25)');
 // v1.24: a stallholder stands behind the counter
 if(d.vendor){const vx=x+Math.floor(w/2)-4,V=d.vendor;r(vx,y+15,8,6,V.robe);r(vx,y+15,8,1,'#00000033');r(vx+3,y+15,2,2,'#f2e6c8');r(vx+1,y+9,6,6,'#f2cfa6');r(vx+1,y+9,6,2,V.hair);r(vx+2,y+7,4,2,V.hair);p(vx+2,y+12,INK);p(vx+5,y+12,INK);p(vx+1,y+13,'#e89a8a');p(vx+6,y+13,'#e89a8a');if(V.hat){r(vx-1,y+8,10,2,'#d8b870');r(vx+1,y+6,6,2,'#e8cc88')}}
 r(x,y+20,w,10,INK);r(x+1,y+21,w-2,8,'#9a5a34');r(x+1,y+21,w-2,1,'#c07a48');for(let i=x+4;i<x+w-2;i+=6)r(i,y+22,1,7,'#7a4428');
 goods.forEach((g,k)=>{const gx=x+2+k*Math.floor((w-4)/goods.length);r(gx,y+15,9,6,INK);r(gx+1,y+16,7,4,'#c69a52');r(gx+1,y+16,7,1,'#e0b868');for(let q=0;q<4;q++)p(gx+1+q*2,y+14+(q%2),g);r(gx+2,y+14,5,2,g);p(gx+3,y+14,'rgba(255,255,255,.5)')});
 const lx=x+w-1;r(lx,y+10,1,2,INK);r(lx-2,y+12,5,6,'#c2412d');r(lx-1,y+13,3,4,'#f08a5a');r(lx-2,y+18,5,1,'#e0a63a')}
BLD.market=mk(64,64,d=>{const{r,p,el}=d;shadow(d,32,60,30,3);r(2,52,60,10,'#b9a47a');for(let x=4;x<60;x+=7)p(x,55+(x%3)*2,'#a8936a');
 d.vendor={robe:'#3b5590',hair:'#2a1a10'};stallAt(d,3,20,28,'#3f7a4a','#efe2c0',['#6fb24a','#e2843a','#f0c850']);d.vendor={robe:'#8a4a2e',hair:'#2a1a10',hat:1};
 stallAt(d,34,24,27,'#b8463a','#efe2c0',['#e8e0cc','#a5503a']);
 // sacks and a barrel at the front corners
 el(8,58,5,4,'#3a2418');el(8,57,4,4,'#c9a86a');r(6,54,4,1,'#8a6a3a');el(56,57,5,5,'#3a2418');r(52,51,9,10,'#8a5a32');r(52,52,9,1,'#b07848');r(52,55,9,1,'#4a3020');r(52,59,9,1,'#4a3020')},1);

// ---------- yamen sign, warehouse, granary: Song-style refits ----------
BLD.granary=mk(48,60,d=>{const{r,p}=d;shadow(d,24,57,20,3);for(const x of[8,20,32])r(x,48,3,8,C.woodD);r(5,46,38,3,C.wood);
 wall(d,7,28,34,19,{c:'#d8c49a',s:'#c0a878'});for(let x=10;x<38;x+=4)r(x,30,1,15,'#b8a070');door(d,20,34,8,13,'#7a5233');
 roof(d,3,10,42,19,{type:'gable',lift:2});r(16,22,16,4,'rgba(0,0,0,.12)')},1);

// ---------- big halls: hip-and-gable roofs with brackets, red columns and lattice ----------
function songHall(k,w,h,o){const big=BIG[k];if(!big)return;ROOFGEN[k]=(w,h)=>songRoof(w,h,o);big.roof=songRoof(w,h,o)}
function songRoof(w,h,o){const W=w*32,H=h*32,HT=H+28,doorX=Math.floor(w/2)*32+16;
 return mk(W+8,HT,d=>{const{r,p}=d;const rh=HT-58;shadow(d,(W+8)/2,HT-1,W/2,2);
  const fy=rh+10,fx=6,fw=W-4;
  // platform, columns, lattice and doors
  wall(d,fx,fy,fw,HT-fy,{frame:false,c:o.wall,s:o.wallS});dougong(d,fx,fy,fw);for(let x=fx;x<fx+fw;x+=24)col(d,x,fy+4,HT-fy-4);col(d,fx+fw-2,fy+4,HT-fy-4);
  const dx=doorX+4;r(dx-9,HT-24,18,24,C.woodD);r(dx-8,HT-23,16,23,'#2a1a10');r(dx-8,HT-23,3,23,C.red);r(dx+5,HT-23,3,23,C.red);
  for(let x=fx+6;x<fx+fw-12;x+=24)if(Math.abs(x+6-dx)>20)zwin(d,x+2,fy+10,12,12);
  r(dx-11,fy+5,22,7,'#1d1d1d');r(dx-10,fy+6,20,5,'#2a2a2a');for(let x=dx-7;x<dx+7;x+=4)r(x,fy+7,2,3,C.gold);lant(d,dx-16,fy+12);lant(d,dx+13,fy+12);
  if(o.double){// double eaves (chongyan): a smaller hip-and-gable roof over a clerestory, then a skirt roof all round
   const uh=Math.round(rh*.58),sy=uh-2;roof(d,18,2,W-28,uh,{type:'xieshan',P:o.P,lift:4});r(14,sy,W-20,8,C.wall);dougong(d,14,sy,W-20);for(let x=20;x<W-10;x+=16)col(d,x,sy+3,5);
   roof(d,2,sy+6,W+4,rh-sy+0,{type:'gable',P:o.P,lift:5,ridge:false,chiwen:false})}
  else roof(d,4,4,W,rh+4,{type:o.type||'xieshan',P:o.P,lift:5});
  // stone platform and steps up to the door
  r(dx-12,HT-3,24,3,C.stone);r(dx-12,HT-3,24,1,C.stoneL);r(dx-10,HT-6,20,1,C.stoneL);
  if(o.extra)o.extra(d,W,HT,dx,fy)},1)}
// v1.24 (Alvin: "i want the yamen to look like the picture"): a red-walled main hall under double eaves, flanked by
// lower side wings with their own tiled roofs, all on a dressed-stone platform with a broad flight of steps; a
// gold-studded red double door with ring pulls, a black name board, lattice windows and two big red lanterns.
// (The stone lions are separate props, so porters and the hero walk between them.)
const YP={b:'#3f4852',d:'#22282e',l:'#5f6b77',h:'#7d8995'},YR='#b23a30',YRS='#86281f';
// v1.33 (Qingshui art brief): a tiled roof read as broad curved rows. Each course of tiles sags a little toward the middle
// and sweeps up at the corners; it has a lit upper lip and a dark shadow line under it, with tile joints every 4px.
// Below the eave a dark band (rafters in shadow) separates the roof from the wall. hip: how far the hips cut in at the top.
function rowRoof(d,x,y,w,h,P,o={}){const{r,p}=d;const lift=o.lift??6,hip=o.hip??Math.round(w*.18),ROW=o.row||5;
 const sag=i=>{const t=Math.abs(i-(w-1)/2)/((w-1)/2);return Math.round(Math.pow(t,3)*lift)};
 for(let i=0;i<w;i++){const e=i<hip?hip-i:i>=w-hip?i-(w-1-hip):0;const top=y+Math.round(e*h*.55/Math.max(1,hip)),bot=y+h-sag(i);
  for(let yy=top;yy<bot;yy++){const k=yy-y+Math.round(sag(i)*.6*(yy-y)/h);const row=Math.floor(k/ROW),f=k-row*ROW;let c=f==0?P.h:f==1?P.l:f==ROW-1?P.d:P.b;
   if(f>1&&f<ROW-1&&(i+row*2)%4==0)c=mix(c,P.d,.45);if(e)c=mix(c,P.d,.18+.3*Math.min(1,e/hip));if(yy==top)c=P.d;p(x+i,yy,c)}
  // round tile ends along the eave, then the dark under-eave band
  p(x+i,bot,i%4==0?P.h:P.l);p(x+i,bot+1,i%4==0?P.l:P.d);r(x+i,bot+2,1,3,i%3==0?'#2a1712':'#1c1410');p(x+i,bot+5,'rgba(0,0,0,.35)');p(x+i,bot+6,'rgba(0,0,0,.15)')}
 // hip ridges from the main ridge down to the swept corners
 for(const sd of[0,1])for(let k=0;k<hip;k++){const xx=sd?x+w-hip+k:x+hip-k-1,yy=y+Math.round(k*h*.55/Math.max(1,hip));r(xx,yy-1,1,3,'#20262c');p(xx,yy-2,P.h)}
 // main ridge with upturned ends
 const r0=x+hip-1,r1=x+w-hip+1;r(r0,y-4,r1-r0,5,'#20262c');r(r0+1,y-4,r1-r0-2,1,P.h);r(r0,y,r1-r0,1,'#14181c');
 for(const[sx,dr]of[[r0,-1],[r1-1,1]]){r(sx-1,y-8,3,5,'#20262c');p(sx+dr,y-9,'#20262c');p(sx+dr*2,y-10,'#20262c');p(sx+dr*2,y-9,'#20262c');p(sx,y-7,P.h)}
 // corners: the eave tips curl up
 for(const[cx,dr]of[[x,-1],[x+w-1,1]]){const by=y+h-sag(0);p(cx+dr,by-1,P.d);p(cx+dr,by-2,P.l);p(cx+2*dr,by-3,P.d);p(cx+2*dr,by-4,P.h)}}
function yamenRoof(w,h){const W=w*32,H=h*32,HT=H+28,CW=W+8,dx=Math.floor(w/2)*32+20;
 return mk(CW,HT,d=>{const{r,p,ci}=d;shadow(d,CW/2,HT-1,W/2+2,2);const pb=HT-12;
  // side wings
  const wy=HT-54,wfy=HT-38,half=Math.max(30,Math.round(W*.34));
  for(const[x,ww]of[[4,dx-half-6],[dx+half+2,CW-4-(dx+half+2)]]){if(ww<14)continue;
   wall(d,x,wfy,ww,pb-wfy,{frame:false,c:YR,s:YRS});r(x,wfy,ww,3,C.redD);col(d,x+1,wfy+3,pb-wfy-3);col(d,x+ww-3,wfy+3,pb-wfy-3);
   const wx=x+Math.round(ww/2)-7;r(wx-1,wfy+9,16,14,C.woodD);zwin(d,wx,wfy+10,14,12);for(let i=wx+1;i<wx+13;i+=4)r(i,wfy+15,2,1,C.woodL);
   rowRoof(d,x-3,wy,ww+6,wfy-wy+3,YP,{lift:3,hip:6,row:4})}
  // main hall
  const cx0=dx-half,cw=half*2,fy=HT-64;
  wall(d,cx0,fy,cw,pb-fy,{frame:false,c:YR,s:YRS});dougong(d,cx0,fy,cw);
  for(const x of[cx0+2,dx-22,dx+20,cx0+cw-4])col(d,x,fy+4,pb-fy-4);
  for(const x of[cx0+7,dx+25])if(x+14<cx0+cw-4){r(x-1,fy+23,16,15,C.woodD);zwin(d,x,fy+24,14,13);r(x,fy+30,14,1,C.woodL)}
  // the gate: frame, two red leaves with rows of gold studs and ring pulls
  const gy=fy+19,gh=pb-gy;r(dx-16,gy-2,32,gh+2,C.woodD);for(const x0 of[dx-14,dx+1]){r(x0,gy,13,gh,'#b8322a');r(x0,gy,13,1,'#d8564a');r(x0+12,gy,1,gh,'#7a2018');
   for(let yy=gy+3;yy<pb-2;yy+=4)for(let xx=x0+2;xx<x0+12;xx+=4){p(xx,yy,C.gold);p(xx,yy+1,'#a8701c')}}
  for(const x of[dx-4,dx+3]){d.el(x,gy+gh/2,2,2,C.gold);p(x,gy+gh/2,'#7a2018')}
  r(dx-13,fy+7,26,9,'#1d1d1d');r(dx-12,fy+8,24,7,'#2a2420');for(let x=dx-9;x<dx+9;x+=5){r(x,fy+9,3,2,C.gold);p(x+1,fy+12,C.gold);r(x,fy+13,3,1,C.gold)}
  // two big red lanterns under the eaves
  for(const lx of[dx-31,dx+26]){r(lx+3,fy+4,1,4,C.woodD);r(lx+1,fy+8,5,1,C.gold);r(lx,fy+9,7,9,'#d8352a');r(lx-1,fy+10,9,7,'#d8352a');r(lx+1,fy+10,2,6,'#f08a5a');p(lx+2,fy+11,'#ffd08a');r(lx+6,fy+10,2,7,'#a82a20');r(lx+1,fy+18,5,1,C.gold);r(lx+3,fy+19,1,3,'#c8402a')}
  // one broad hip-and-gable roof over the main hall, low and wide as in the picture
  rowRoof(d,cx0-14,fy-38,cw+28,40,YP,{lift:7,hip:Math.round((cw+28)*.2)});
  // dressed-stone platform and steps
  r(2,pb,CW-4,12,C.stone);r(2,pb,CW-4,1,C.stoneL);r(2,HT-2,CW-4,2,C.stoneD);for(let y=pb+4;y<HT-2;y+=4){r(2,y,CW-4,1,C.stoneD);for(let x=4+((y>>2)%2)*6;x<CW-4;x+=12)r(x,y-3,1,3,C.stoneD)}
  // v1.33: a broad, light flight of steps widening toward the street, with cheek walls
  for(let i=0;i<4;i++){const sw=38+i*6;r(dx-sw/2,pb+i*3,sw,3,i%2?'#d6d0c2':'#e6e0d2');r(dx-sw/2,pb+i*3,sw,1,'#f4efe4');r(dx-sw/2,pb+i*3+2,sw,1,'#b4ae9f')}for(const sd of[-1,1]){const x=dx+sd*(29)-(sd<0?3:0);r(x,pb-1,3,13,'#c8c2b4');r(x,pb-1,3,1,'#ece6da');r(x+(sd<0?0:2),pb,1,12,C.stoneD)}
  for(const x of[dx-22,dx+20]){r(x,pb-3,2,15,C.stoneL);r(x,pb-4,2,1,'#ddd8cc');r(x+1,pb-3,1,15,C.stoneD)}
},1)}
{const big=BIG.yamen;if(big){ROOFGEN.yamen=(w,h)=>yamenRoof(w,h);big.roof=yamenRoof(5,4)}}
songHall('teahouse',4,4,{double:1,wall:'#f2e2c0',wallS:'#d8c49c',P:{b:'#7a5a3e',d:'#4e3826',l:'#9a7652',h:'#b8926a'},extra:(d,W,HT,dx,fy)=>{huanmen(d,dx,fy+2,30,18);wineFlag(d,W-2,8,HT-20)}});
songHall('jiulou',4,4,{double:1,wall:'#e8d2a8',wallS:'#c8b088',P:{b:'#5a3a2a',d:'#3a2418',l:'#7a5240',h:'#9a6a52'},extra:(d,W,HT,dx,fy)=>{huanmen(d,dx,fy+2,34,20);wineFlag(d,W-2,6,HT-18);wineFlag(d,6,10,HT-24)}});
songHall('qinglou',4,4,{double:1,wall:'#f0d8d8',wallS:'#d0b0b0',P:{b:'#7a2a3a',d:'#4a1a24',l:'#9a4050',h:'#b85a6a'},extra:(d,W,HT,dx,fy)=>{const{r,p,ci}=d;for(const x of[12,W-14,dx-20,dx+18]){r(x,fy-4,1,3,C.woodD);ci(x,fy+3,4,'#e0563a');r(x-3,fy+2,7,2,'#f08a6a');p(x,fy+7,C.gold)}huanmen(d,dx,fy+2,30,18)}});
songHall('den',4,4,{wall:'#6a2a22',wallS:'#4a1c16',P:{b:'#2c2a2e',d:'#161418',l:'#46424a',h:'#5a5560'},extra:(d,W,HT,dx,fy)=>{const{r,p,ci}=d;for(const x of[14,W-12]){r(x,fy-2,1,4,C.woodD);ci(x,fy+5,4,'#c2412d');r(x-3,fy+4,7,2,'#e0563a');p(x,fy+9,C.gold)}r(dx-12,fy-12,24,8,'#2a1a10');r(dx-11,fy-11,22,6,'#c2412d');r(dx-6,fy-10,3,3,'#f0e8d8');r(dx+3,fy-10,3,3,'#f0e8d8')}});
songHall('warehouse',4,4,{type:'gable',wall:'#9a7650',wallS:'#7a5a3a',P:{b:'#5d6873',d:'#3a424b',l:'#8592a0',h:'#9aa6b4'}});
songHall('escort',4,4,{wall:'#e8dcc0',P:{b:'#5a6a5a',d:'#364036',l:'#7a8a76',h:'#98a892'},extra:(d,W,HT,dx,fy)=>{const{r}=d;r(W,6,2,HT-24,C.woodD);r(W-10,8,10,13,C.gold);r(W-8,11,6,1,C.red);r(W-8,14,6,1,C.red);r(W-8,17,6,1,C.red)}});
// your residence: thatched house, tiled courtyard home, double-eaved mansion with a gilded name board
songHall('manor1',5,4,{type:'gable',wall:'#e2d2b0',wallS:'#c8b48c',P:{b:C.thatch,d:C.thatchD,l:C.thatchL,h:'#f0d488'},extra:(d,W,HT,dx,fy)=>{const{r}=d;r(dx-28,HT-12,10,10,'#8a5a32');r(dx-28,HT-12,10,2,'#a5703f');r(dx+20,HT-8,8,6,C.reedD)}});
songHall('manor2',5,4,{wall:'#f4ecd8',P:{b:'#56606a',d:'#333a42',l:'#7c8894',h:'#9aa6b2'},extra:(d,W,HT,dx,fy)=>{const{r}=d;r(dx-14,fy-6,28,8,C.woodD);r(dx-13,fy-5,26,6,C.red);r(dx-8,fy-4,16,1,C.gold);r(dx-8,fy-2,16,1,C.gold);for(const x of[10,W-8]){r(x,HT-12,8,8,'#3b5590');d.ci(x+4,HT-15,5,'#3f8a46')}}});
songHall('manor3',5,4,{double:1,wall:'#f6f0e0',P:{b:'#353d48',d:'#1c2128',l:'#56606e',h:'#748090'},extra:(d,W,HT,dx,fy)=>{const{r,p}=d;r(dx-16,fy-8,32,10,'#1d1d1d');r(dx-15,fy-7,30,8,'#2a2a2a');for(let x=dx-11;x<dx+11;x+=5)r(x,fy-5,3,4,C.gold);
 for(const sx of[dx-34,dx+26]){r(sx,HT-10,8,8,C.stone);r(sx+1,HT-14,6,6,C.stoneL);p(sx+2,HT-12,'#2a1a10');r(sx,HT-3,8,2,C.stoneD)}for(const x of[4,W-2]){r(x,8,2,HT-30,C.woodD);d.ci(x+1,10,3,'#c2412d')}}});
BIG.manor=BIG.manor1;
function fx2(W){return W}

BLD.yard=mk(64,72,d=>{const{r,p}=d;r(1,10,62,61,'#b9a47a');for(let y=12;y<70;y+=6)for(let x=2+(y%12?3:0);x<62;x+=7){r(x,y,6,5,'#c9b48a');r(x,y,6,1,'#d8c49c');p(x+5,y+4,'#a8936a')}
 for(let x=0;x<64;x+=3){r(x,3,2,9,'#6f8a3a');p(x,3,'#9ab85a');p(x+1,6,'#5a7230')}r(0,7,64,1,'#4a5a24');r(0,10,2,60,'#6f8a3a');r(62,10,2,60,'#5a7230');
 for(const[x,y]of[[50,58],[6,60]]){r(x,y,9,8,'#8a5a32');r(x,y,9,2,'#a5703f');r(x+4,y,1,8,'#6b4430')}d.el(58,66,6,2,'rgba(0,0,0,.2)')},1);

// a wing whose ridge runs toward the viewer: we see its gable end, with bargeboards and a hanging-fish ornament
function wing(d,x,y,w,h,wallH){const{r,p}=d;const P={b:C.tile,d:C.tileD,l:C.tileL,h:C.tileH},cx=x+(w>>1);
 for(let yy=y;yy<y+h;yy++)for(let i=0;i<w;i++){const left=i<w/2;let c=left?mix(P.h,P.b,.35):mix(P.b,P.d,.35);if((yy-y)%4==0)c=mix(c,P.d,.45);else if((yy-y)%4==1)c=mix(c,P.h,.25);if(i==(w>>1)||i==(w>>1)-1)c=C.ridge;p(x+i,yy,c)}
 // gable end facing us
 const gy=y+h;wall(d,x+2,gy+5,w-4,wallH,{});for(let k=0;k<6;k++){const half=Math.round((w/2-1)*k/5);r(cx-half,gy+k,half*2,1,k==5?C.woodD:C.wall);p(cx-half-1,gy+k,P.d);p(cx+half,gy+k,P.d)}
 p(cx,gy+1,C.gold);r(cx-1,gy+2,2,2,C.red);r(x-1,gy-1,w+2,1,P.d)}
BLD.h2=mk(56,66,d=>{const{r,p}=d;shadow(d,28,63,25,3);
 wall(d,4,30,34,22,{mid:1});zwin(d,8,36,9,8);door(d,19,38,8,14);roof(d,0,12,42,19,{type:'gable',lift:3});lant(d,15,32);
 wing(d,38,20,16,18,14);zwin(d,42,48,8,6);
 // low courtyard wall with tile coping and a moon gate
 r(2,56,52,6,C.wall);r(2,55,52,2,C.tile);r(2,55,52,1,C.tileL);for(let x=3;x<54;x+=4)p(x,56,C.tileD);r(22,56,10,6,'#c9b48a');r(21,55,12,1,C.tileD);d.el(27,62,5,1,'rgba(0,0,0,.15)');
 r(6,58,4,4,'#a5503a');d.ci(8,57,2,'#4f9a52');r(44,58,5,4,C.woodD)},1);
BLD.h2m=mk(56,66,d=>{const{r,p}=d;shadow(d,28,63,25,3);
 wing(d,2,20,16,18,14);zwin(d,6,48,8,6);
 wall(d,18,30,34,22,{mid:1});zwin(d,40,36,9,8);door(d,28,38,8,14,'#7a5233');roof(d,14,12,42,19,{type:'gable',lift:3});lant(d,25,32);
 r(2,56,52,6,C.wall);r(2,55,52,2,C.tile);r(2,55,52,1,C.tileL);for(let x=3;x<54;x+=4)p(x,56,C.tileD);r(26,56,10,6,'#c9b48a');r(25,55,12,1,C.tileD);r(46,58,6,4,C.reed)},1);
// farmhouse with a lean-to shed and a haystack
BLD.h1=mk(54,60,d=>{const{r,p}=d;shadow(d,26,57,23,3);
 for(let x=1;x<53;x+=3){r(x,47,1,10,'#8a6a40');p(x,46,'#a8885a')}r(0,50,54,1,'#7a5a30');r(0,54,54,1,'#7a5a30');
 wall(d,6,30,30,20,{c:'#d9c49a',s:'#c2aa7c',mid:1});zwin(d,10,36,6,6);door(d,22,37,7,13,'#7a5233');thatchRoof(d,2,13,38,19);
 // lean-to: a sloping thatch over posts, firewood stacked beneath
 for(let i=0;i<14;i++){const yy=24+Math.round(i*.4);r(38+i,yy,1,8,i%3?C.thatch:C.thatchD)}r(38,32,14,1,C.thatchD);r(50,32,1,16,C.wood);for(let k=0;k<3;k++)r(39,40+k*3,10,2,k%2?'#8a5a32':'#a5703f');
 d.el(46,52,0,0,'#000');r(30,4,4,10,'#7a6a5a');r(30,4,4,1,'#9a8a7a');
 d.el(8,52,6,4,C.thatchD);d.el(8,51,5,3,C.thatch);p(7,49,C.thatchL)},1);
BLD.h1m=BLD.h1;
// ---------- bigger houses that fill a 2x2 plot (64px) with a little eave overhang ----------
BLD.h1=mk(72,72,d=>{const{r,p}=d;shadow(d,36,69,32,3);
 // packed-earth yard and wattle fence
 d.el(36,62,30,6,'rgba(150,120,80,.35)');for(let x=1;x<71;x+=3){r(x,58,1,11,'#8a6a40');p(x,57,'#a8885a')}r(0,61,72,1,'#7a5a30');r(0,65,72,1,'#7a5a30');r(30,57,11,13,'rgba(0,0,0,0)');
 wall(d,8,34,40,24,{c:'#d9c49a',s:'#c2aa7c',mid:1});zwin(d,12,41,8,7);zwin(d,37,41,7,7);door(d,24,42,9,16,'#7a5233');r(23,41,11,1,C.woodD);
 r(12,34,1,24,C.woodD);r(44,34,1,24,C.woodD);// posts
 thatchRoof(d,3,13,50,23);for(let x=8;x<48;x+=6)p(x,34,C.thatchD);
 // lean-to with firewood
 for(let i=0;i<18;i++){const yy=26+Math.round(i*.42);r(50+i,yy,1,9,i%3?C.thatch:C.thatchD)}r(50,35,18,1,C.thatchD);r(66,35,1,20,C.wood);r(51,35,1,20,C.wood);
 for(let k=0;k<4;k++){r(52,40+k*3,13,2,k%2?'#8a5a32':'#a5703f');for(let i=53;i<64;i+=3)p(i,40+k*3,'#c8a070')}
 r(38,4,5,12,'#7a6a5a');r(38,4,5,1,'#9a8a7a');r(38,8,5,1,'#6a5a4a');// chimney
 d.el(6,58,7,5,C.thatchD);d.el(6,57,6,4,C.thatch);p(4,54,C.thatchL);p(7,55,C.thatchL);// haystack
 r(46,59,5,4,'#a5703f');r(46,59,5,1,'#c8a070');r(16,60,6,4,C.reed);r(16,60,6,1,C.reedL);// basket, sack
 r(56,62,3,3,'#5a7a9a');r(55,61,5,1,'#7a9aba');// water jar
 p(26,64,'#f4f0e0');p(27,64,'#f4f0e0');p(27,63,C.red);p(28,65,'#e0a63a')},1);
BLD.h1m=BLD.h1;
function court(d,x0){const{r,p}=d;// low courtyard wall with tile coping and a moon gate
 r(2,68,72,7,C.wall);r(2,67,72,2,C.tile);r(2,67,72,1,C.tileL);for(let x=3;x<74;x+=4)p(x,68,C.tileD);
 r(x0-6,67,13,8,'#c9b48a');d.ci(x0,73,6,'#c9b48a');r(x0-7,66,15,1,C.tileD);d.el(x0,75,6,1,'rgba(0,0,0,.15)');
 for(const k of[x0-8,x0+8])r(k,67,1,8,mix(C.wall,'#000000',.15))}
BLD.h2=mk(76,78,d=>{const{r,p}=d;shadow(d,38,75,34,3);
 wall(d,6,36,44,26,{mid:1});col(d,6,36,26);col(d,49,36,26);zwin(d,10,43,10,8);zwin(d,37,43,10,8);door(d,23,44,10,18);
 roof(d,0,14,56,23,{type:'gable',lift:3});lant(d,20,38);lant(d,36,38);dougong(d,6,35,44);
 wing(d,54,24,20,20,16);zwin(d,59,57,10,6);
 court(d,28);r(6,70,5,4,'#a5503a');d.ci(8,68,3,'#4f9a52');p(7,66,'#86c96a');r(62,70,6,4,C.woodD);r(62,70,6,1,C.wood);
 d.ci(68,64,5,'#4f9a52');d.ci(66,62,3,'#6cb85a');r(68,66,1,4,C.woodD)},1);// small courtyard tree
BLD.h2m=mk(76,78,d=>{const{r,p}=d;shadow(d,38,75,34,3);
 wing(d,2,24,20,20,16);zwin(d,7,57,10,6);
 wall(d,26,36,44,26,{mid:1});col(d,26,36,26);col(d,69,36,26);zwin(d,30,43,9,8);zwin(d,56,43,10,8);door(d,42,44,10,18,'#7a5233');
 roof(d,20,14,56,23,{type:'gable',lift:3});lant(d,40,38);lant(d,55,38);dougong(d,26,35,44);
 court(d,47);r(66,70,6,4,C.reed);r(66,70,6,1,C.reedL);for(let x=28;x<34;x++)p(x,71+(x%2),'#8a6a40')},1);
BLD.h3=mk(72,96,d=>{const{r,p}=d;shadow(d,36,93,33,3);
 wall(d,6,66,60,24,{frame:true});r(11,70,50,15,'#3a2a1c');for(let x=12;x<60;x+=4){r(x,77,3,8,['#c9973f','#d8c8a0','#8a5a32','#efe3c0'][x%4]);p(x+1,76,'#e8e0cc')}
 r(10,83,52,3,C.woodL);r(10,83,52,1,'#b08060');for(const x of[6,35,65])col(d,x,66,24);
 awning(d,11,62,50);
 wall(d,8,42,56,18,{c:C.wall});for(let x=12;x<60;x+=10)zwin(d,x,45,7,9);r(6,56,60,2,C.redD);for(let x=7;x<65;x+=3)r(x,53,1,3,C.red);r(6,53,60,1,C.redL);
 roof(d,1,33,70,11,{type:'gable',lift:2,chiwen:false});
 roof(d,4,10,64,24,{type:'xieshan',lift:5});
 r(24,36,24,7,'#1d1d1d');r(25,37,22,5,'#2a1a10');for(let x=27;x<46;x+=4)r(x,38,2,3,C.gold);
 lant(d,10,58);lant(d,61,58);r(2,86,6,5,C.reed);r(2,86,6,1,C.reedL);r(64,85,6,6,'#a5703f');r(64,85,6,1,'#c8a070')},1);
BLD.h3m=mk(72,96,d=>{const{r,p}=d;shadow(d,36,93,33,3);
 wall(d,6,66,60,24);r(11,70,32,15,'#3a2a1c');for(let x=12;x<42;x+=5){r(x,76,4,9,['#a5503a','#efe3c0','#8fc0a6'][x%3])}door(d,49,70,11,20);for(const x of[6,65])col(d,x,66,24);
 awning(d,11,62,32);wall(d,8,42,56,18);for(let x=12;x<60;x+=10)zwin(d,x,45,7,9);r(6,56,60,2,C.redD);for(let x=7;x<65;x+=3)r(x,53,1,3,C.red);
 roof(d,1,33,70,11,{type:'gable',lift:2,chiwen:false});roof(d,4,10,64,24,{type:'xieshan',lift:5});wineFlag(d,66,8,56);huanmen(d,54,50,16,16)},1);

// ---------- 3x3 homes (96px plots), drawn finer: stone plinths, tile courses, lattice, the clutter of a lived-in yard ----------
const plinth=(d,x,y,w)=>{const{r,p}=d;r(x,y,w,4,C.stone);r(x,y,w,1,C.stoneL);r(x,y+3,w,1,C.stoneD);for(let i=x+3;i<x+w;i+=7)p(i,y+1,C.stoneD)};
const lattice=(d,x,y,w,h)=>{const{r,p}=d;r(x,y,w,h,C.woodD);r(x+1,y+1,w-2,h-2,'#efe3c0');for(let i=x+2;i<x+w-1;i+=3)r(i,y+1,1,h-2,C.wood);for(let j=y+2;j<y+h-1;j+=3)r(x+1,j,w-2,1,C.wood);r(x,y+h,w,1,C.woodL)};
const pot=(d,x,y,leaf='#4f9a52')=>{const{r,p,ci}=d;r(x,y+4,7,5,'#a5503a');r(x,y+4,7,1,'#c8704a');r(x+1,y+9,5,1,'#7a3a26');ci(x+3,y+1,3,leaf);p(x+2,y,mix(leaf,'#ffffff',.3));p(x+5,y+2,mix(leaf,'#ffffff',.2))};
const crate=(d,x,y,w=8,h=7)=>{const{r}=d;r(x,y,w,h,'#a5703f');r(x,y,w,1,'#c8904f');r(x,y+h-1,w,1,'#7a5030');r(x+2,y,1,h,'#7a5030');r(x+w-3,y,1,h,'#7a5030')};
const hens=(d,x,y)=>{const{r,p}=d;for(const[a,b]of[[0,0],[7,3]]){r(x+a,y+b,4,3,'#f4f0e4');p(x+a+3,y+b-1,'#f4f0e4');p(x+a+4,y+b-1,'#e0a63a');p(x+a+3,y+b-2,C.red);p(x+a+1,y+b+3,'#e0a63a')}};
const fence=(d,x,y,w)=>{const{r,p}=d;for(let i=x;i<x+w;i+=3){r(i,y,1,10,'#8a6a40');p(i,y-1,'#a8885a')}r(x,y+3,w,1,'#7a5a30');r(x,y+7,w,1,'#7a5a30')};
const veg=(d,x,y,w)=>{const{r,p}=d;r(x,y,w,9,'#7a5a3a');for(let j=0;j<3;j++)for(let i=x+1;i<x+w-1;i+=3){p(i,y+1+j*3,'#5aa04a');p(i+1,y+j*3,'#7ac05a')}};
const smoke=(d,x,y)=>{const{p}=d;for(let k=0;k<5;k++)p(x+(k%2),y-k*2,'rgba(220,220,220,.45)')};
// farmhouse: thick thatch, mud-and-timber walls, a lean-to, hens, vegetables and a wattle fence
// v1.33 (Qingshui art brief): the cottage. A deep ochre thatch laid in irregular overlapping bands, rounded at the
// hips, with a dark under-eave band on warm ivory plaster; timber posts, lattice windows, a plank double door with two
// amber lanterns, a stone plinth and a dark contact shadow. The kitchen garden lies on the tiles in front (facade.js).
const TH={b:'#d6a03e',l:'#f2c865',ll:'#ffe08e',d:'#a8722a',dd:'#7a4e1c',ink:'#5a3614'},IV={w:'#f3e6c6',s:'#e0cda2',d:'#c9b383'};
function thatchBands(d,cx,y0,y1,hwTop,hwBot,seed){const{p}=d;const g=(a,b)=>{let h=(a*374761393+b*668265263+seed*97)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
 const H=y1-y0,BH=9;
 for(let y=y0;y<=y1;y++){const t=(y-y0)/H,round=Math.sqrt(Math.max(0,1-Math.pow(1-Math.min(1,t*2.2),2))),hw=Math.round(hwTop+(hwBot-hwTop)*Math.min(1,t*1.15)*.65+(hwBot-hwTop)*.35*round);
  for(let x=cx-hw;x<=cx+hw;x++){const xs=x-cx;const wob=Math.round(1.8*Math.sin(xs*.28+Math.floor((y-y0)/BH)*1.9)+g(x>>3,Math.floor((y-y0)/BH))*1.5);const yy=y-y0+wob;const band=Math.floor(yy/BH),f=(yy-band*BH)/BH;
   let c=f<.18?TH.d:f<.4?TH.l:TH.b;if(f>=.5&&(x*2+band*3)%7==0)c=TH.d;else if(f>=.4&&f<.55&&(x+band)%4==0)c=TH.ll;if(f<.07)c=TH.dd;
   // side shading: the right hip is in shade, the left catches the light
   const e=Math.abs(xs)/hw;if(xs>0&&e>.72)c=c==TH.l?TH.b:c==TH.b?TH.d:TH.dd;else if(xs<0&&e>.8&&c==TH.b)c=TH.l;
   if(x==cx-hw||x==cx+hw)c=TH.ink;p(x,y,c)}}
 // ragged straw hem along the eave and the dark band it throws on the wall
 const hw=hwBot;for(let x=cx-hw;x<=cx+hw;x++){const k=g(x,y1)*3|0;for(let i=1;i<=k;i++)p(x,y1+i,i==k?TH.dd:TH.d)}}
BLD.H1=mk(104,100,d=>{const{r,p,el}=d;el(52,94,48,5,'rgba(0,0,0,.30)');el(52,91,42,3,'rgba(40,20,0,.28)');
 // stone plinth and a step at the door
 r(10,84,84,7,C.stone);r(10,84,84,1,C.stoneL);r(10,90,84,1,C.stoneD);for(let x=14;x<92;x+=9)p(x,87,C.stoneD);r(40,90,24,4,'#c8c2b4');r(40,90,24,1,'#e2ddd0');r(40,93,24,1,C.stoneD);
 // warm ivory plaster between dark timber posts
 r(13,52,78,33,IV.w);r(13,52,78,2,IV.d);r(85,52,6,33,IV.s);for(let i=0;i<40;i++){const x=15+((i*37)%74),y=58+((i*19)%25);p(x,y,IV.s)}
 for(const x of[12,38,64,89])r(x,50,3,35,C.woodD),r(x,50,1,35,C.wood);r(12,50,80,3,C.woodD);r(12,50,80,1,C.wood);r(12,70,80,1,C.wood);
 // lattice windows, a plank double door, two amber lanterns
 for(const x of[18,70]){r(x-1,58,17,14,C.woodD);r(x,59,15,12,'#f4ead0');for(let i=x+2;i<x+15;i+=3)r(i,59,1,12,C.wood);for(let j=61;j<71;j+=3)r(x,j,15,1,C.wood);r(x-1,72,17,1,C.woodL)}
 r(43,60,18,25,C.woodD);for(const x0 of[44,52]){r(x0,61,8,24,'#7a4a2a');r(x0,61,8,1,'#9a6a42');for(let x=x0+2;x<x0+8;x+=3)r(x,62,1,22,'#5e3820');p(x0+(x0==44?6:1),73,C.gold)}r(43,59,18,1,C.woodD);
 for(const lx of[36,66]){r(lx+1,54,1,3,C.woodD);r(lx-1,57,5,1,C.gold);r(lx-2,58,7,7,'#d8432a');r(lx-1,58,5,7,'#f06a2e');r(lx,59,3,4,'#ffb04a');p(lx+1,60,'#ffe08a');r(lx-1,65,5,1,C.gold);p(lx+1,66,'#c8402a')}
 // the thatch: banded, rounded at the hips, wider than the walls
 thatchBands(d,52,10,50,30,51,7);
 // rope-bound ridge
 r(30,7,44,5,TH.d);r(31,7,42,1,TH.b);r(30,11,44,1,TH.dd);for(let x=33;x<72;x+=6)r(x,6,2,7,TH.ink);
 // dark under-eave band on the wall
 r(13,53,78,2,'rgba(60,30,10,.45)');r(13,55,78,1,'rgba(60,30,10,.2)')},1);
// courtyard home: tiled hall, gable wing, courtyard wall with a moon gate, a tree and pots
function courtH(m){return mk(104,108,d=>{const{r,p}=d;shadow(d,52,104,46,4);const X=m?(v,w=0)=>104-v-w:(v)=>v;
 plinth(d,X(10,62),74,62);wall(d,X(12,58),44,58,30,{mid:1});col(d,X(12,2),44,30);col(d,X(68,2),44,30);col(d,X(40,2),44,30);
 lattice(d,X(17,14),51,14,11);lattice(d,X(52,12),51,12,11);door(d,X(28,10),54,10,20);dougong(d,X(12,58),43,58);lant(d,X(25,3),46);lant(d,X(45,3),46);
 roof(d,X(4,72),16,72,28,{type:'gable',lift:4});
 wing(d,X(74,26),28,26,22,18);lattice(d,X(80,12),64,12,7);
 // courtyard wall with tile coping and a moon gate
 r(2,94,100,9,C.wall);r(2,93,100,2,C.tile);r(2,93,100,1,C.tileL);for(let x=3;x<102;x+=4)p(x,94,C.tileD);const gx=X(34);r(gx-7,93,15,10,'#c9b48a');d.ci(gx,100,7,'#c9b48a');r(gx-8,92,17,1,C.tileD);
 d.ci(X(90),80,8,'#4f9a52');d.ci(X(87),76,5,'#6cb85a');p(X(92),74,'#86c96a');r(X(90),86,2,7,C.woodD);// courtyard tree
 pot(d,X(4,7),82);pot(d,X(58,7),83,'#c2412d');r(X(64,8),86,8,6,C.reed);r(X(64,8),86,8,1,C.reedL)},1)}
BLD.H2=courtH(0);BLD.H2m=courtH(1);
// ---------- v1.05 shopfront dressing (Alvin: "more detail for the shops") ----------
// striped cloth awning with a scalloped hem, shelves of goods drawn one by one, a counter, hanging signboards,
// round lanterns, and the crates, baskets, sacks and barrels a shop spills onto the street.
const AWN=[['#c2412d','#efe3c0'],['#3b5590','#e8e0cc'],['#4f8a4a','#efe3c0'],['#d08a2a','#f4ecd0'],['#7a3a5a','#e8d8c0']];
function clothAwning(d,x,y,w,ci=0){const{r,p}=d;const[c1,c2]=AWN[ci%AWN.length];for(let k=0;k<6;k++){const xx=x-k,ww=w+2*k;for(let i=0;i<ww;i++){const st=Math.floor((i+k)/4)%2;let c=st?c2:c1;if(k==0)c=mix(c,'#ffffff',.18);else if(k>3)c=mix(c,'#000000',.12);p(xx+i,y+k,c)}}
 for(let i=x-6;i<x+w+6;i++){const st=Math.floor((i-x+6)/4)%2;p(i,y+6,st?mix(c2,'#000000',.15):mix(c1,'#000000',.15));if((i-x)%4!=3)p(i,y+7,st?mix(c2,'#000000',.25):mix(c1,'#000000',.25));p(i,y+8,'rgba(0,0,0,.18)')}
 r(x-6,y+6,1,14,C.woodD);r(x+w+5,y+6,1,14,C.woodD);r(x-5,y+1,w+10,1,'rgba(0,0,0,.15)')}
const GD={// small goods drawn on shelves and counters
 jar:(d,x,y)=>{const{r,p}=d;r(x,y+1,4,4,'#7a4a2c');r(x+1,y,2,1,'#c2412d');p(x+1,y+2,'#b07a50');r(x,y+5,4,1,'#4a2a18')},
 bolt:(d,x,y,c)=>{const{r,p}=d;r(x,y+2,5,3,c);r(x,y+2,5,1,mix(c,'#ffffff',.4));p(x+4,y+3,mix(c,'#000000',.4));p(x+2,y+3,'#e0a63a')},
 vase:(d,x,y)=>{const{r,p}=d;p(x+1,y,'#f4f6f2');r(x,y+1,3,4,'#f4f6f2');r(x,y+2,3,1,'#2f4a9a');p(x+1,y+4,'#2f4a9a');r(x,y+5,3,1,'#b8c4c0')},
 basket:(d,x,y,c='#5a9a4a')=>{const{r,p}=d;r(x,y+2,5,4,'#b08a50');r(x,y+2,5,1,'#d4b070');p(x+1,y+4,'#8a6a38');p(x+3,y+4,'#8a6a38');p(x+1,y+1,c);p(x+3,y+1,c);p(x+2,y+1,mix(c,'#ffffff',.3))},
 sack:(d,x,y)=>{const{r,p}=d;r(x,y+1,5,5,'#c8b088');r(x+1,y,3,1,'#e0cca4');p(x+2,y+1,'#8a6a40');r(x,y+5,5,1,'#8a7450')},
 box:(d,x,y)=>{const{r,p}=d;r(x,y+2,5,4,'#8a1e1e');r(x,y+2,5,1,'#c8402a');p(x+2,y+3,'#e0a63a');r(x,y+5,5,1,'#4a1010')},
 tea:(d,x,y)=>{const{r,p}=d;r(x,y+1,4,5,'#4a2e1a');r(x,y+1,4,1,'#7a5a3a');r(x+1,y+3,2,1,'#c2412d')},
 shoe:(d,x,y)=>{const{r}=d;r(x,y+4,5,2,'#2a2a3a');r(x,y+4,5,1,'#4a4a6a')}};
const KIT={silk:['bolt','bolt','bolt','box'],china:['vase','vase','jar','vase'],tea:['tea','basket','tea','jar'],wine:['jar','jar','jar','box'],herb:['basket','jar','box','basket'],money:['box','sack','box','jar'],grocer:['sack','basket','jar','sack'],mixed:['bolt','vase','basket','jar','box','sack']};
const BCOL=['#b02840','#2f7a52','#3b4f90','#d08a2a','#7a3a5a','#e8dcc4'];
function shelves(d,x,y,w,h,kit){const{r,p}=d;r(x,y,w,h,'#3a2a1c');r(x,y,w,1,'#2a1a10');const K=KIT[kit]||KIT.mixed;let n=0;
 for(let row=0;row*7+6<h-2;row++){const yy=y+2+row*7;r(x+1,yy+6,w-2,1,'#8a5a32');for(let i=x+2;i<x+w-5;i+=6){const g=K[(n++ +row)%K.length];GD[g](d,i,yy,BCOL[(n+row)%BCOL.length],'#5a9a4a')}}}
function counter(d,x,y,w,kit){const{r,p}=d;r(x,y,w,6,'#6b4430');r(x,y,w,1,'#a5703f');r(x,y+5,w,1,'#3e261b');for(let i=x+3;i<x+w-2;i+=8)r(i,y+1,1,4,'#4a2f22');const K=KIT[kit]||KIT.mixed;let n=0;for(let i=x+1;i<x+w-5;i+=6)GD[K[(n++)%K.length]](d,i,y-6,BCOL[n%BCOL.length])}
function vsign(d,x,y,h,bg='#1d1d1d',fg=C.gold){const{r,p}=d;r(x-1,y-1,8,h+2,'#6b4430');r(x,y,6,h,bg);r(x,y,6,1,mix(bg,'#ffffff',.25));const G=[[[0,0,4,1],[1,1,1,3],[3,1,1,3],[0,3,4,1]],[[1,0,2,1],[0,1,4,1],[2,2,1,2],[0,3,1,1],[3,3,1,1]],[[0,0,1,4],[1,1,3,1],[3,0,1,2],[1,3,3,1]],[[0,0,4,1],[2,1,1,3],[0,2,4,1]]];for(let k=0;k<Math.floor((h-3)/6);k++){const yy=y+3+k*6;for(const[a,b,c,e]of G[(k+x+h)%G.length])r(x+1+a,yy+b,c,e,fg)}p(x+3,y-2,'#3e261b');p(x+3,y-3,'#3e261b')}
function rlant(d,x,y){const{r,p}=d;p(x+2,y-3,'#3e261b');p(x+2,y-2,'#3e261b');r(x+1,y-1,3,1,C.gold);r(x,y,5,5,'#d8352a');r(x+1,y-1,3,7,'#d8352a');p(x+1,y+1,'#f6a070');r(x+1,y+2,1,2,'#f08a5a');r(x+4,y+1,1,3,'#a82a20');r(x+1,y+6,3,1,C.gold);p(x+2,y+7,'#c8402a');p(x+2,y+8,'#c8402a')}
function clutter(d,x,y,seed){const{r,p}=d;const items=[
 ()=>{r(x,y-7,9,8,'#a5703f');r(x,y-7,9,1,'#c8904f');r(x,y,9,1,'#6a4428');r(x+2,y-7,1,8,'#7a5030');r(x+6,y-7,1,8,'#7a5030');r(x,y-4,9,1,'#7a5030')},// crate
 ()=>{r(x,y-6,8,6,'#b08a50');r(x,y-6,8,1,'#d4b070');for(let i=x;i<x+8;i+=2)p(i,y-3,'#8a6a38');for(const[a,b,c]of[[1,-8,'#c8402a'],[3,-8,'#e0a63a'],[5,-8,'#c8402a'],[2,-9,'#e0a63a'],[4,-9,'#c8402a']])p(x+a,y+b,c);r(x,y,8,1,'#6a4a28')},// basket of fruit
 ()=>{for(const[a,b]of[[0,0],[5,0],[2,-4]]){r(x+a,y-5+b,6,5,'#c8b088');r(x+a,y-5+b,6,1,'#e0cca4');p(x+a+3,y-5+b,'#8a6a40')}},// sacks
 ()=>{r(x+1,y-9,6,9,'#7a5030');r(x,y-7,8,5,'#7a5030');r(x,y-8,8,1,'#3e3e44');r(x,y-3,8,1,'#3e3e44');r(x+1,y-9,6,1,'#a5703f');p(x+2,y-6,'#a5703f')},// barrel
 ()=>{r(x,y-6,7,6,'#7a4a2c');r(x+1,y-7,5,1,'#5a3420');r(x+2,y-8,3,1,'#c2412d');p(x+2,y-5,'#b07a50');r(x+8,y-4,5,4,'#7a4a2c');r(x+9,y-5,3,1,'#c2412d')},// wine jars
 ()=>{r(x,y-5,9,5,'#b08a50');r(x,y-5,9,1,'#d4b070');for(let i=x+1;i<x+8;i+=2){p(i,y-6,'#3f7a3a');p(i,y-7,'#7ab45a')}}];// greens basket
 for(let k=0;k<2;k++)items[(seed+k*3)%items.length]();}
// two-storey shop-house: open shopfront with goods, awning, balcony with red railings, hip-and-gable roof, a shop flag
function shopH(m){return mk(104,132,d=>{const{r,p}=d;shadow(d,52,128,46,4);const X=m?(v,w=0)=>104-v-w:(v)=>v;
 plinth(d,8,118,88);wall(d,10,88,84,30,{frame:true});
 shelves(d,15,91,58,21,m?'wine':'mixed');counter(d,16,107,56,m?'wine':'mixed');
 door(d,X(76,12),94,12,24,'#7a5233');for(const x of[10,48,92])col(d,x,88,30);clothAwning(d,15,82,58,m?3:0);
 wall(d,12,58,80,24,{c:C.wall});for(let x=16;x<88;x+=12)lattice(d,x,62,8,11);r(10,78,84,3,C.redD);for(let x=11;x<93;x+=3)r(x,74,1,4,C.red);r(10,74,84,1,C.redL);
 // potted plants and a drying rack of cloth on the balcony
 for(const x of[18,70]){r(x,70,5,4,'#a5503a');d.ci(x+2,68,2,'#4f9a52')}if(!m){r(40,66,20,1,C.woodD);for(let i=0;i<4;i++)r(41+i*5,67,4,7,BCOL[i])}
 roof(d,3,48,98,12,{type:'gable',lift:2,chiwen:false});roof(d,6,14,92,34,{type:'xieshan',lift:6});
 r(X(36,32),50,32,8,'#1d1d1d');r(X(37,30),51,30,6,'#2a1a10');for(let x=0;x<6;x++)r(X(39)+x*5*(m?-1:1)-(m?2:0),53,2,3,C.gold);
 rlant(d,12,80);rlant(d,87,80);rlant(d,47,80);
 if(m){wineFlag(d,97,10,72);huanmen(d,X(82),70,18,16)}else{vsign(d,96,24,40,'#1d1d1d');r(99,64,1,22,C.woodD)}
 vsign(d,X(4,6),90,22,'#a8352a','#f4d27a');
 clutter(d,2,130,m?4:0);clutter(d,80,130,m?1:2);r(44,124,14,6,'#6b4430');r(44,124,14,1,'#a5703f');GD.basket(d,45,118);GD.jar(d,52,118)},1)}
BLD.H3=shopH(0);BLD.H3m=shopH(1);BLD.H1m=BLD.H1;
// ---------- workshops and civic buildings: a Song building plus the yard props that say what happens there ----------
function shop(o){const W=(o.w||52)+18,H=(o.h||64)+10;return mk(W,H,d=>{const{r,p}=d;shadow(d,W/2,H-3,W/2-3,3);
 if(o.under)o.under(d,W,H);
 const bx=o.bx??4,bw=o.bw!=null?(o.bw?o.bw+12:0):42,by=o.by??(H-36),bh=o.bh??28;if(bw>0){wall(d,bx,by,bw,bh,{c:o.wallC,mid:bw>24});
  if(o.open){r(bx+3,by+5,bw-6,bh-8,'#3a2a1c');o.open(d,bx+3,by+5,bw-6,bh-8)}else{zwin(d,bx+4,by+6,7,7);door(d,bx+bw-12,by+7,8,bh-7,o.doorC||'#7a5233')}
  if(o.thatch)thatchRoof(d,bx-4,by-22,bw+8,23);else roof(d,bx-4,by-22,bw+8,23,{type:o.xs?'xieshan':'gable',lift:3});if(!o.open)zwin(d,bx+16,by+6,7,7);plinth(d,bx-1,by+bh-2,bw+2)}
 if(o.props){d.X.save();d.X.translate(18,0);o.props(d,W-18,H);d.X.restore()}},1)}
const logs=(d,x,y,n=3)=>{const{r,p}=d;for(let k=0;k<n;k++)for(let j=0;j<n-k;j++){const lx=x+j*6+k*3,ly=y-k*4;d.ci(lx+2,ly+2,2,'#8a5a32');p(lx+2,ly+2,'#c8a070');p(lx+1,ly+1,'#a5703f')}};
const planks=(d,x,y)=>{const{r}=d;for(let k=0;k<4;k++){r(x,y-k*2,16,2,k%2?'#c8a070':'#b08858');r(x,y-k*2+1,16,1,'#8a6a40')}};
const jar=(d,x,y,c='#6b4430')=>{const{r,p}=d;r(x+1,y,6,1,'#2a1a10');r(x,y+1,8,7,c);r(x+1,y+8,6,1,shade2(c));p(x+2,y+2,'#c89a70');r(x+1,y,6,1,'#c2412d')};
const shade2=c=>mix(c,'#000000',.35);
BLD.mill=shop({bw:26,props:(d,W,H)=>{const{r,p}=d;d.ci(32,H-12,8,'#8a8a8a');d.ci(32,H-12,6,'#a8a8a8');d.ci(32,H-12,2,'#5a5a5a');r(31,H-26,2,14,'#6b4430');r(22,H-26,20,2,'#6b4430');for(let k=0;k<3;k++){r(44+k*5,H-10,4,6,'#efe6d0');r(44+k*5,H-10,4,1,'#c8b890')}}});
BLD.bunshop=shop({xs:1,props:(d,W,H)=>{const{r,p}=d;for(let k=0;k<4;k++){r(30,H-10-k*4,12,4,'#c8a070');r(30,H-10-k*4,12,1,'#e2c682')}r(28,H-6,16,4,'#5a5a5a');for(let i=0;i<3;i++)p(32+i*4,H-28-(i%2),'#dddddd');r(46,H-12,6,6,'#8a6a40');p(48,H-14,'#f8f4ea');p(50,H-14,'#f8f4ea')}});
// the merchant's specialist shops: one shop-house each, its goods on the counter in their own colours
const SHOPC={silkshop:['#d8a0b0','#c2412d','#e8c860','#7a9ab0'],chinashop:['#f4f4f0','#3b5590','#e8e8f0','#7a9ab0'],teashop:['#4f8a4a','#8aa060','#c9a860','#6b4430'],wineshop:['#8a5a32','#c9973f','#5a3a20','#c2412d'],pharmacy:['#8a6a40','#c9a860','#5a7a3a','#a04030'],moneychg:['#e0a63a','#c8ccd0','#b07a48','#e0a63a'],inn:['#efe3c0','#c2412d','#8a5a32','#d8c8a0']};
const SKIT={silkshop:'silk',chinashop:'china',teashop:'tea',wineshop:'wine',pharmacy:'herb',moneychg:'money',inn:'grocer'};
for(const k in SHOPC){const cols=SHOPC[k],kit=SKIT[k],ai=Object.keys(SHOPC).indexOf(k);BLD[k]=shop({xs:1,h:70,open:(d,x,y,w,h)=>{shelves(d,x,y,w,h-6,kit);counter(d,x,y+h-6,w,kit);clothAwning(d,x+2,y-2,w-4,ai)},
 props:(d,W,H)=>{const{r,p}=d;vsign(d,43,H-46,28,cols[1]=='#c2412d'?'#a8352a':'#1d1d1d','#f4d27a');rlant(d,-15,H-30);rlant(d,34,H-30);clutter(d,0,H-1,ai);clutter(d,24,H-1,ai+2)}})}
BLD.shopf=shop({xs:1,h:70,open:(d,x,y,w,h)=>{shelves(d,x,y,w,h-6,'mixed');counter(d,x,y+h-6,w,'mixed');clothAwning(d,x+2,y-2,w-4,1)},props:(d,W,H)=>{const{r,p}=d;for(let k=0;k<2;k++)jar(d,30+k*8,H-12);r(44,H-18,8,8,'#c9a860');r(44,H-18,8,1,'#e2c682');p(47,H-20,'#5a9a4a');r(2,H-30,1,22,'#5a3a20');r(3,H-29,7,12,'#c2412d');p(5,H-25,'#f4d27a');p(6,H-22,'#f4d27a')}});
BLD.saw=shop({props:(d,W,H)=>{const{r,p}=d;logs(d,36,H-14);planks(d,34,H-22);r(8,H-10,14,2,'#8a5a32');r(9,H-8,1,5,'#6b4430');r(20,H-8,1,5,'#6b4430');r(6,H-14,2,8,'#a5703f');r(22,H-14,2,8,'#a5703f');r(7,H-12,16,1,'#c8ccd0')}});
BLD.woodcut=shop({thatch:1,bw:26,props:(d,W,H)=>{const{r,p}=d;logs(d,32,H-12,4);r(10,H-12,8,6,'#8a5a32');d.el(14,H-12,4,1,'#c8a070');r(15,H-20,1,9,'#6b4430');r(13,H-21,4,3,'#9aa2aa')}});
BLD.worm=shop({open:(d,x,y,w,h)=>{const{r,p}=d;for(let k=0;k<3;k++){r(x,y+k*5,w,1,'#a5703f');for(let i=x+1;i<x+w-1;i+=2)p(i,y+k*5-1,'#f4f0e4')}},props:(d,W,H)=>{const{r,p}=d;for(let k=0;k<3;k++){d.el(42,H-10-k*4,6,2,'#c9a860');for(let i=0;i<5;i++)p(38+i*2,H-11-k*4,'#4f9a52')}}});
BLD.silk=shop({xs:1,open:(d,x,y,w,h)=>{const{r,p}=d;r(x+2,y+1,1,h-1,'#a5703f');r(x+w-3,y+1,1,h-1,'#a5703f');r(x+2,y+2,w-4,1,'#a5703f');for(let i=x+4;i<x+w-4;i+=2)r(i,y+3,1,h-6,'#e8dcc4');r(x+3,y+h-4,w-6,2,'#8a5a32')},
 props:(d,W,H)=>{const{r}=d;r(36,H-30,14,1,'#6b4430');r(36,H-30,1,22,'#6b4430');r(49,H-30,1,22,'#6b4430');for(const[i,c]of[[38,'#c2412d'],[41,'#3b5590'],[44,'#e0a63a'],[47,'#4f9a52']])r(i,H-29,2,10,c)}});
for(let f=0;f<3;f++){
 BLD['teawk'+f]=shop({props:(d,W,H)=>{const{r,p}=d;for(let k=0;k<2;k++){d.el(42,H-10-k*7,8,2,'#c9a860');d.el(42,H-10-k*7,6,1,'#5a9a4a')}r(4,H-8,10,5,'#3a3a3a');d.el(9,H-8,5,2,'#5a5a5a');if(f)for(let i=0;i<3;i++)p(7+i*2,H-12-((i+f)%3)*2,'#dddddd')}});
 BLD['kiln'+f]=shop({w:60,bw:0,props:(d,W,H)=>{const{r,p}=d;// dragon kiln: a long brick tunnel climbing the slope, stoke holes glowing
  for(let i=0;i<46;i++){const y=H-12-Math.round(i*.42);r(6+i,y-10,1,12,i%4==0?'#7a3a26':'#a8503a');p(6+i,y-10,'#c06a48');p(6+i,y+1,'#5a2a1a')}
  for(let i=0;i<5;i++){const x=10+i*9,y=H-16-Math.round((x-6)*.42);r(x,y,4,4,'#2a1a10');r(x+1,y+1,2,3,['#f08a3a','#f8c040','#e0602a'][(i+f)%3])}
  r(50,H-46,6,14,'#7a3a26');r(50,H-46,6,1,'#a8503a');logs(d,2,H-6,2);for(let k=0;k<3;k++)jar(d,38+k*7,H-12,'#7fa8a0')}});
 BLD['saltw'+f]=shop({bw:22,props:(d,W,H)=>{const{r,p}=d;for(let k=0;k<2;k++){r(28,H-20+k*9,22,6,'#6e5a3a');r(29,H-19+k*9,20,4,k?'#d8e4ea':'#a8c4d4')}d.el(12,H-6,5,3,'#f4f4f0');d.el(12,H-7,3,2,'#ffffff');if(f)for(let i=0;i<3;i++)p(32+i*6,H-24-((i+f)%3),'#e8e8e8')}});
 BLD['brew'+f]=shop({props:(d,W,H)=>{for(let k=0;k<3;k++)jar(d,30+k*7,H-14);jar(d,34,H-22);wineFlag(d,47,H-50,40);if(f){d.p(12,H-36-f,'#dddddd');d.p(13,H-38-f,'#dddddd')}}});}
BLD.clay=shop({bw:0,props:(d,W,H)=>{const{r,p}=d;d.el(24,H-14,18,8,'#8a6a44');d.el(24,H-14,15,6,'#6f8aa0');p(18,H-16,'#a8c4d4');for(const[x,y]of[[8,H-6],[40,H-6],[44,H-12]]){d.el(x,y,5,3,'#b07a50');d.el(x-1,y-1,3,2,'#c8956a')}r(34,H-24,1,10,'#6b4430');r(32,H-25,5,3,'#8a8a8a')}});
BLD.quarry=shop({bw:0,props:(d,W,H)=>{const{r,p}=d;for(let i=0;i<5;i++){r(4+i*9,H-30+i%2*4,9,20,i%2?'#8e8676':'#a8a090');r(4+i*9,H-30+i%2*4,9,2,'#c8c0b0')}for(let k=0;k<3;k++)r(14+k*9,H-10,8,6,'#b8b0a0'),r(14+k*9,H-10,8,1,'#d8d0c0');
 r(40,H-40,1,30,'#6b4430');r(30,H-40,20,1,'#6b4430');r(30,H-39,1,8,'#c8a070');r(28,H-31,5,4,'#9a9282')}});
BLD.well=mk(36,44,d=>{const{r,p}=d;shadow(d,18,41,14,3);d.el(18,34,11,5,'#7f7a6e');d.el(18,33,10,4,'#a8a294');d.el(18,33,7,3,'#3a5a70');r(6,14,2,20,'#6b4430');r(28,14,2,20,'#6b4430');r(7,20,22,2,'#8a5a32');d.ci(18,21,2,'#a5703f');r(18,22,1,9,'#c8a070');r(16,30,4,3,'#6b4430');roof(d,2,4,32,11,{type:'gable',lift:2,chiwen:false})},1);
BLD.temple=mk(48,84,d=>{const{r,p}=d;shadow(d,24,81,18,3);r(8,72,32,9,C.stone);r(8,72,32,1,C.stoneL);r(18,72,12,9,C.stoneL);for(let y=74;y<81;y+=2)r(18,y,12,1,C.stone);// pagoda: seven tiled eaves
 for(let s=0;s<6;s++){const w=26-s*3,x=24-w/2,y=62-s*10;wall(d,x+2,y,w-4,10,{c:s%2?'#efe4cc':C.wall});if(s==0)door(d,21,y+1,6,9);else zwin(d,22,y+2,4,5);roof(d,x-3,y-5,w+6,6,{type:'gable',lift:3,chiwen:false,ridge:false})}
 r(23,2,2,10,C.gold);for(let k=0;k<4;k++)r(21,5+k*2,6,1,C.gold);p(24,1,C.gold)},1);
BLD.garrison=mk(56,64,d=>{const{r,p}=d;shadow(d,28,61,26,3);r(2,34,52,26,'#c9b48a');// walled yard
 for(let x=2;x<54;x+=1){r(x,32,1,6,'#9a8a72');if(x%4==0)r(x,30,2,2,'#9a8a72')}r(2,32,52,1,'#b8a88a');r(22,32,12,6,'#c9b48a');
 wall(d,8,40,26,16,{});door(d,26,44,6,12);zwin(d,12,44,7,6);roof(d,4,26,34,15,{type:'gable',lift:2});
 r(44,8,8,30,'#6b4430');r(43,8,10,2,'#8a5a32');r(42,4,12,5,C.tile);r(42,4,12,1,C.tileL);r(46,12,4,6,'#3a2a1c');// watchtower
 r(38,38,1,20,C.woodD);r(39,39,9,7,C.red);r(41,41,5,1,C.gold);r(41,43,5,1,C.gold);for(let x=40;x<52;x+=3){r(x,50,1,8,'#6b4430');p(x,49,'#c8ccd0')}},1);
BLD.academy=mk(60,66,d=>{const{r,p}=d;shadow(d,30,63,28,3);r(4,54,52,9,C.stone);r(4,54,52,1,C.stoneL);r(24,54,12,9,C.stoneL);for(let y=56;y<63;y+=2)r(24,y,12,1,C.stone);
 wall(d,8,32,44,22,{frame:false});dougong(d,8,32,44);for(let x=8;x<52;x+=11)col(d,x,36,18);zwin(d,12,40,8,8);zwin(d,40,40,8,8);door(d,25,38,10,16);
 roof(d,2,10,56,24,{type:'xieshan',lift:4,P:{b:'#3e6d64',d:'#244a44',l:'#5f9488',h:'#82b4a6'}});r(22,34,16,5,'#1d1d1d');for(let x=25;x<36;x+=4)r(x,35,2,3,C.gold);
 r(0,46,6,12,C.stone);r(1,44,4,2,C.stoneL);p(2,48,'#2a1a10');p(2,50,'#2a1a10')},1);// stele
BLD.wharf=mk(52,48,d=>{const{r,p}=d;shadow(d,26,45,24,2);for(let x=2;x<50;x+=1){r(x,30,1,8,x%5?'#a5703f':'#8a5a32')}r(2,30,48,1,'#c8a070');for(const x of[4,16,28,40])r(x,38,3,8,'#6b4430');
 r(38,6,2,26,'#6b4430');r(28,6,20,2,'#6b4430');r(29,8,1,10,'#c8a070');r(26,18,6,5,'#c9a860');// crane with a bale
 for(let k=0;k<3;k++)r(6+k*8,22,7,8,['#c9a860','#8a5a32','#efe3c0'][k]),r(6+k*8,22,7,1,'#e2c682')},1);
BLD.exchange=mk(52,78,d=>{const{r,p}=d;shadow(d,26,75,23,3);wall(d,4,52,44,22);door(d,21,56,10,18,C.red);zwin(d,8,57,8,8);zwin(d,36,57,8,8);for(const x of[4,46])col(d,x,52,22);
 roof(d,0,24,52,10,{type:'gable',lift:2,chiwen:false});wall(d,6,34,40,16);for(let x=10;x<42;x+=8)zwin(d,x,37,6,8);roof(d,3,8,46,20,{type:'xieshan',lift:4});
 r(17,46,18,7,'#1d1d1d');d.ci(26,49,3,C.gold);r(25,48,2,2,'#1d1d1d');lant(d,8,48);lant(d,41,48)},1);
BLD.port=mk(56,70,d=>{const{r,p}=d;shadow(d,28,67,25,3);wall(d,4,40,48,26,{frame:false});dougong(d,4,40,48);for(let x=4;x<52;x+=12)col(d,x,44,22);door(d,22,48,12,18);
 roof(d,0,14,56,28,{type:'xieshan',lift:5});for(const x of[2,52]){r(x,10,1,40,C.woodD);r(x+1,12,7,10,x<10?'#3b5590':C.red);r(x+2,14,5,1,C.gold)}r(20,42,16,5,'#1d1d1d');for(let x=23;x<34;x+=4)r(x,43,2,3,C.gold)},1);
BLD.mulberry=mk(48,48,d=>{const{r,p}=d;for(let k=0;k<3;k++){const x=8+k*15;d.el(x+2,44,7,2,'rgba(0,0,0,.25)');r(x+1,30,2,14,'#6b4430');for(const[a,b,c]of[[0,26,7],[-3,30,5],[4,30,5]]){d.el(x+2+a,b,c,c-1,'#3d803a');d.el(x+1+a,b-1,c-1,c-2,'#5ea34a')}for(let i=0;i<4;i++)p(x-2+i*2,26+(i%2)*3,'#4a2040')}},1);

// building sites sized to the footprint: stakes and rope, a stone footing, stacked timber
for(const n of[1,2,3,4,5]){const w=n*32;BLD['site'+n]=mk(w,40,d=>{const{r,p}=d;r(2,10,w-4,28,'#b8a27a');for(let x=4;x<w-4;x+=6)p(x,20+(x%4),'#a08a62');r(4,32,w-8,4,C.stone);r(4,32,w-8,1,C.stoneL);
 for(const x of[2,w-4]){r(x,6,2,30,C.wood);p(x,5,C.woodL)}r(2,8,w-2,1,'#d8c38a');r(2,34,w-2,1,'#d8c38a');for(let x=8;x<w-8;x+=10)r(x,14,1,18,'rgba(107,68,48,.5)')},1)}
// tile kiln: a beehive kiln of brick, stacks of grey tiles drying and fired
// martial hall: wooden dummy, weapon rack, a drum on a stand
BLD.wuguan=shop({bw:22,props:(d,W,H)=>{const{r,p}=d;r(10,H-24,3,20,'#8a5a32');r(6,H-20,11,2,'#a5703f');r(7,H-14,9,2,'#a5703f');d.el(11,H-26,3,3,'#8a5a32');
 for(let x=30;x<46;x+=4){r(x,H-26,1,20,'#7a5230');p(x,H-27,'#d8dce4')}r(28,H-24,20,1,'#6b4430');r(28,H-10,20,1,'#6b4430');d.el(55,H-14,6,6,'#8a2a1a');d.el(55,H-14,4,4,'#e8d8b0');r(52,H-8,1,6,'#6b4430');r(58,H-8,1,6,'#6b4430')}});
// clan temple: a small hall with ancestral tablets on an altar, incense smoke and paper lanterns
BLD.clanhall=shop({bw:20,props:(d,W,H)=>{const{r,p}=d;r(20,H-14,24,8,'#8a2a1a');r(20,H-14,24,1,'#b8443a');for(let x=23;x<42;x+=4){r(x,H-20,2,6,'#2a1a10');p(x,H-21,'#e0b040')}d.el(32,H-5,4,2,'#6b4430');r(31,H-12,1,6,'#d8d0c0');p(31,H-14,'#c8c0b0');p(32,H-16,'#c8c0b0');
 for(const x of[8,56]){d.el(x,H-26,3,4,'#d8443a');p(x,H-27,'#f8a070');r(x,H-30,1,2,'#3a2418')}}});
// smithy: a glowing forge with bellows, an anvil, a rack of blades and a water trough
// the scholar's offices: a records hall full of shelves, and a quiet back-room teahouse for informants
BLD.archive=shop({bw:22,open:(d,x,y,w,h)=>{const{r}=d;r(x,y,w,h,'#3a2a1c');for(let k=0;k<3;k++){r(x+1,y+2+k*6,w-2,1,'#8a5a32');for(let i=x+2;i<x+w-2;i+=3)r(i,y+k*6-1+2-2,2,4,['#efe3c0','#d8c8a0','#c9b48a'][(i+k)%3])}}});
BLD.spyhall=shop({bw:22,open:(d,x,y,w,h)=>{const{r,p}=d;r(x,y,w,h,'#2a1a10');r(x+2,y+h-8,w-4,2,'#6b4430');p(x+6,y+h-11,'#e8e0cc');p(x+w-8,y+h-11,'#e8e0cc');r(x+w/2-1,y+2,3,4,'#e0a63a')}});
// soldier workshops and the stable (Alvin: the soldier path gets its own trades)
BLD.bowyer=shop({bw:22,props:(d,W,H)=>{const{r,p}=d;for(let k=0;k<3;k++){for(let y=0;y<14;y++)p(8+k*6+Math.round(2*Math.sin(y/13*Math.PI)),H-22+y,'#8a5a32');r(8+k*6,H-22,1,14,'#e8e0c8')}r(4,H-8,24,2,'#6b4430')}});
BLD.spearsmith=shop({bw:22,props:(d,W,H)=>{const{r,p}=d;r(4,H-28,22,2,'#6b4430');for(let k=0;k<4;k++){r(7+k*5,H-34,1,26,'#8a6a48');r(6+k*5,H-37,3,4,'#c8ccd0');p(7+k*5,H-30,'#c2412d')}}});
BLD.armourer=shop({bw:22,props:(d,W,H)=>{const{r,p}=d;r(8,H-24,12,4,'#6b4430');r(10,H-22,8,14,'#7a8088');for(let y=H-21;y<H-8;y+=2)r(10,y,8,1,'#5a6068');r(12,H-26,4,3,'#7a8088');r(24,H-12,8,6,'#4a4a50');r(25,H-11,6,1,'#f08a3a')}});
BLD.stable=mk(70,58,d=>{const{r,p}=d;shadow(d,35,55,32,3);r(4,22,62,30,'#8a5a32');r(4,22,62,2,'#b08060');for(let x=8;x<64;x+=12){r(x,30,9,20,'#3a2a1c');r(x,30,9,2,'#6b4430')}roof(d,2,8,66,16,{type:'gable',lift:2,chiwen:false});for(let x=0;x<70;x+=4)r(x,52,2,4,'#7a5230');r(0,53,70,1,'#8a6a48');r(20,40,10,8,'#7a4a2a');r(28,37,4,4,'#7a4a2a');p(30,38,'#1d1d1d')},1);
BLD.smithy=shop({bw:22,props:(d,W,H)=>{const{r,p}=d;r(6,H-16,12,10,'#6a5a4a');r(6,H-16,12,1,'#8a7a6a');r(9,H-14,6,4,'#2a1a10');r(10,H-13,4,2,'#f08a3a');p(11,H-13,'#ffd060');
 r(20,H-10,8,3,'#5a5e66');r(22,H-7,4,4,'#3a3a3a');r(19,H-11,3,1,'#7a7e86');for(let x=34;x<52;x+=4){r(x,H-24,1,14,'#9aa0aa');p(x,H-25,'#d8dce4');r(x-1,H-11,3,1,'#6b4430')}r(32,H-24,22,1,'#6b4430');
 r(52,H-8,8,5,'#6b4430');r(53,H-7,6,2,'#5a8ab0')}});
// paper mill: a pulp vat, sheets drying on a wall rack, a bundle of bamboo
BLD.papermill=shop({bw:24,thatch:1,props:(d,W,H)=>{const{r,p}=d;d.el(14,H-8,8,4,'#6b4430');d.el(14,H-9,7,3,'#c8d8c8');r(6,H-14,1,10,'#6b4430');r(22,H-14,1,10,'#6b4430');
 for(let x=30;x<54;x+=6){r(x,H-22,5,7,'#f4ecd8');r(x,H-22,5,1,'#d8ccb0')}r(29,H-23,26,1,'#6b4430');for(let i=0;i<4;i++)r(56+i*2-8,H-12,1,9,'#7a9a4a')}});
// printing house: a carver at a block on trestles, a stack of printed sheets, bound books on a shelf
BLD.printer=shop({bw:24,props:(d,W,H)=>{const{r,p}=d;r(8,H-12,16,4,'#b5844f');r(8,H-12,16,1,'#d8a86a');r(9,H-8,2,5,'#6b4430');r(21,H-8,2,5,'#6b4430');for(let x=10;x<22;x+=2)p(x,H-11,'#3a2418');
 r(30,H-10,8,6,'#f4ecd8');r(30,H-10,8,1,'#d8ccb0');for(let y=H-9;y<H-4;y+=2)r(31,y,6,1,'#5a4a3a');r(42,H-22,14,1,'#6b4430');for(let x=42;x<56;x+=3)r(x,H-21,2,6,['#3a5590','#a8352a','#4a6a3a','#8a5a32','#3a3a3a'][(x/3|0)%5])}});
// boatyard: a barge hull on trestles, ribs showing, an adze-man's sawhorse and a pot of tung oil
BLD.boatyard=shop({bw:24,thatch:1,props:(d,W,H)=>{const{r,p}=d;r(26,H-9,3,6,'#6b4430');r(48,H-9,3,6,'#6b4430');
 r(22,H-16,32,6,'#8a5a32');r(24,H-10,28,2,'#6b4430');r(22,H-16,32,1,'#b5844f');for(let x=25;x<52;x+=4)r(x,H-21,1,6,'#a5703f');r(20,H-18,3,3,'#8a5a32');r(53,H-18,3,3,'#8a5a32');
 r(4,H-10,12,2,'#a5703f');r(5,H-8,1,5,'#6b4430');r(14,H-8,1,5,'#6b4430');d.el(10,H-4,4,3,'#3a2418');p(9,H-5,'#c9a046');planks(d,2,H-4)}});
BLD.cartwright=shop({bw:24,props:(d,W,H)=>{const{r,p}=d;// a cart on blocks with one wheel off, spare wheels against the wall
 const wheel=(x,y,rd)=>{d.ci(x,y,rd,'#5a3a22');d.ci(x,y,rd-2,'#a5703f');d.ci(x,y,rd-3,'#00000000');for(let a=0;a<4;a++){const dx=Math.round(Math.cos(a*.785)*(rd-1)),dy=Math.round(Math.sin(a*.785)*(rd-1));p(x+dx,y+dy,'#6b4430');p(x-dx,y-dy,'#6b4430')}p(x,y,'#3a2418')};
 r(28,H-20,22,5,'#a5703f');r(28,H-20,22,1,'#c8a070');r(28,H-15,22,1,'#6b4430');r(48,H-18,10,2,'#8a5a32');r(30,H-14,3,6,'#7a5a3a');r(44,H-14,3,6,'#7a5a3a');
 wheel(36,H-12,6);wheel(14,H-14,6);wheel(20,H-12,5);planks(d,2,H-4)}});
BLD.tilekiln=shop({bw:22,thatch:1,props:(d,W,H)=>{const{r,p}=d;d.el(38,H-14,12,10,'#8a4a32');d.el(37,H-16,10,8,'#a8603e');r(35,H-10,6,6,'#2a1a10');r(36,H-9,4,4,'#f08a3a');r(37,H-28,3,6,'#7a3a26');
 for(let k=0;k<4;k++){r(4+k*0,H-8-k*2,14,2,'#59636e');r(4,H-8-k*2,14,1,'#8a96a3')}for(let k=0;k<3;k++){r(20,H-6-k*2,10,2,'#b0784a');r(20,H-6-k*2,10,1,'#c8956a')}}});

// ---------- land-specific producers ----------
// fishery: stilt hut by the water, nets drying on poles, a basket of fish, a cormorant on its perch
BLD.fishery=shop({thatch:1,bw:24,props:(d,W,H)=>{const{r,p}=d;for(const x of[32,46]){r(x,H-30,1,22,'#6b4430')}r(32,H-29,15,1,'#8a6a40');
 for(let y=H-28;y<H-12;y+=2)for(let x=33;x<46;x+=2)p(x+(y%4?1:0),y,'#9a9070');r(33,H-28,13,1,'#7a7050');
 r(36,H-9,8,6,C.reed);r(36,H-9,8,1,C.reedL);for(const x of[37,40,42])r(x,H-10,2,1,'#9ab0c0');
 r(48,H-14,1,9,'#6b4430');d.el(48,H-16,2,3,'#2a2a2a');p(49,H-18,'#e0a63a');p(48,H-17,'#ffffff')}});
// hunter's lodge: log hut with antlers over the door, hides on a frame, a bow
BLD.hunter=shop({thatch:1,bw:26,wallC:'#9a7a52',props:(d,W,H)=>{const{r,p}=d;r(14,H-32,1,3,'#e8dcc0');r(20,H-32,1,3,'#e8dcc0');r(13,H-33,1,1,'#e8dcc0');r(21,H-33,1,1,'#e8dcc0');r(15,H-30,5,1,'#e8dcc0');
 r(33,H-26,1,20,'#6b4430');r(47,H-26,1,20,'#6b4430');r(33,H-26,15,1,'#6b4430');r(35,H-24,11,13,'#b08050');r(36,H-23,9,11,'#c89a68');for(let y=H-22;y<H-12;y+=3)p(37+(y%2),y,'#8a5a32');
 r(36,H-8,10,2,'#5a3a22');d.el(40,H-6,5,2,'#8a5a32');r(28,H-20,1,13,'#4a3020');for(let y=H-19;y<H-8;y++)p(29+Math.round(Math.sin((y-H+19)/11*3.1)*2),y,'#d8c8a0')}});
// pasture: post-and-rail paddock, a thatched byre, a hay rick and a trough
BLD.ranch=mk(72,66,d=>{const{r,p}=d;shadow(d,36,63,33,3);d.el(36,50,32,12,'#7ab05a');for(let i=0;i<40;i++){const x=6+(i*17)%60,y=42+(i*7)%16;p(x,y,'#9ad070');p(x+1,y-1,'#5a9a4a')}
 for(let x=2;x<70;x+=6){r(x,40,2,22,'#8a6a40');p(x,39,'#a8885a')}r(2,44,68,1,'#a8885a');r(2,52,68,1,'#a8885a');r(2,60,68,1,'#8a6a40');r(30,44,12,17,'rgba(0,0,0,0)');
 wall(d,6,18,30,18,{c:'#b89a6a',s:'#9a7a4a'});r(18,24,9,12,'#3a2a1c');thatchRoof(d,2,4,38,16);
 d.el(54,34,10,8,C.thatchD);d.el(54,32,9,7,C.thatch);r(52,24,4,3,C.thatchL);r(53,22,1,3,C.woodD);
 r(44,54,14,4,'#8a5a32');r(45,54,12,1,'#6aa0c8');r(44,57,14,1,'#5a3a22')},1);
// mine: a timbered adit cut into rock, ore cart on rails, spoil heap, windlass
BLD.mine=mk(52,58,d=>{const{r,p}=d;shadow(d,26,55,23,3);d.el(26,30,24,20,'#7a7468');d.el(24,26,20,16,'#8e8676');d.el(20,20,12,8,'#a8a090');for(let i=0;i<14;i++)p(8+(i*13)%36,14+(i*7)%24,'#c8c0b0');
 r(16,26,20,22,'#1a1410');r(14,24,3,26,'#6b4430');r(35,24,3,26,'#6b4430');r(13,22,26,4,'#8a5a32');r(13,22,26,1,'#a5703f');r(18,26,16,2,'#0e0a08');
 for(let x=18;x<34;x+=4)r(x,47,2,1,'#5a3a22');r(16,48,20,1,'#5a5e66');r(16,50,20,1,'#5a5e66');for(let y=50;y<56;y++){r(22,y,1,1,'#5a5e66');r(30,y,1,1,'#5a5e66')}
 r(20,40,12,6,'#6b4430');r(21,39,10,2,'#9aa0aa');p(23,38,'#c8743a');p(27,38,'#9aa0aa');d.ci(22,46,1.5,'#2a2a2a');d.ci(30,46,1.5,'#2a2a2a');
 d.el(44,50,7,4,'#6a645a');d.el(44,48,5,3,'#857e70');r(3,36,1,14,'#6b4430');r(9,36,1,14,'#6b4430');r(3,37,7,2,'#8a5a32');d.ci(6,38,2,'#a5703f')},1);

// ---------- town walls: wooden palisade (1), rammed earth with tile coping (2), grey brick with battlements (3) ----------
const BRK='#8e8a82',BRKD='#6a665f',BRKL='#b4b0a8',EAR='#c8a878',EARD='#a2845a',EARL='#dcc294';
const arch=(d,cx,top,w,h,c='#1f1812')=>{const{r}=d;r(cx-(w>>1),top+(w>>1),w,h-(w>>1),c);d.ci(cx,top+(w>>1),w>>1,c)};
BLD.wall1h=mk(32,30,d=>{const{r,p}=d;for(let x=0;x<32;x+=3){const t=6+(x*7)%3;r(x,t,2,22-t+6,'#8a6038');p(x,t-1,'#6a4428');p(x+1,t,'#b08050')}r(0,13,32,2,'#5a3a22');r(0,23,32,2,'#5a3a22');r(0,28,32,1,'rgba(0,0,0,.25)')},1);
BLD.wall1v=mk(32,32,d=>{const{r,p}=d;for(let y=0;y<32;y+=3){r(12,y,8,2,'#8a6038');r(12,y,8,1,'#b08050');p(19,y+1,'#5a3a22')}r(15,0,2,32,'#5a3a22')},1);
BLD.wall2h=mk(32,34,d=>{const{r,p}=d;r(0,10,32,22,EAR);for(let y=14;y<32;y+=4)r(0,y,32,1,EARD);for(let i=0;i<7;i++)p((i*11)%32,15+(i*5)%14,EARL);r(0,31,32,2,EARD);
 r(0,5,32,6,C.tile);r(0,4,32,1,C.tileL);for(let x=1;x<32;x+=4)r(x,5,1,6,C.tileD);r(0,11,32,1,'rgba(0,0,0,.3)')},1);
BLD.wall2v=mk(32,32,d=>{const{r}=d;r(9,0,14,32,EAR);r(21,0,2,32,EARD);r(10,0,11,32,C.tile);for(let y=1;y<32;y+=4)r(10,y,11,1,C.tileD);r(15,0,1,32,C.ridge)},1);
BLD.wall3h=mk(32,42,d=>{const{r}=d;r(0,12,32,28,BRK);for(let y=15;y<40;y+=3){r(0,y,32,1,BRKD);for(let x=(Math.floor(y/3)%2)*4;x<32;x+=8)r(x,y-2,1,2,BRKD)}r(0,38,32,2,BRKD);
 r(0,8,32,4,BRKL);for(let x=1;x<32;x+=8){r(x,2,5,6,BRK);r(x,2,5,1,BRKL);r(x+4,2,1,6,BRKD)}},1);
BLD.wall3v=mk(32,32,d=>{const{r}=d;r(8,0,16,32,'#a6a29a');r(8,0,3,32,BRK);r(21,0,3,32,BRKD);for(let y=0;y<32;y+=8){r(6,y,5,5,BRK);r(6,y,5,1,BRKL);r(21,y,5,5,BRKD)}for(let y=2;y<32;y+=4)r(11,y,10,1,'#96928a')},1);
// towers for corners and side gates
BLD.tower1=mk(34,54,d=>{const{r,p}=d;shadow(d,17,51,12,2);for(const x of[7,25])r(x,22,2,30,C.woodD);r(7,40,20,1,C.wood);for(let k=0;k<8;k++)p(8+k*2,40-k*2,C.wood);
 r(4,20,26,4,C.wood);r(4,20,26,1,C.woodL);for(let x=5;x<29;x+=3)r(x,14,1,6,C.wood);r(4,14,26,1,C.woodL);thatchRoof(d,1,2,32,13)},1);
BLD.tower2=mk(36,58,d=>{const{r,p}=d;shadow(d,18,55,15,2);r(4,30,28,25,EAR);for(let y=34;y<55;y+=4)r(4,y,28,1,EARD);r(30,30,2,25,EARD);r(3,28,30,3,C.tile);
 wall(d,8,17,20,11,{});zwin(d,14,20,8,5);roof(d,2,4,32,14,{type:'xieshan',lift:3,chiwen:false})},1);
BLD.tower3=mk(44,72,d=>{const{r,p}=d;shadow(d,22,69,19,2);r(4,36,36,33,BRK);for(let y=39;y<69;y+=3){r(4,y,36,1,BRKD);for(let x=4+(Math.floor(y/3)%2)*4;x<40;x+=8)r(x,y-2,1,2,BRKD)}r(37,36,3,33,BRKD);
 for(let x=4;x<40;x+=7){r(x,30,4,6,BRK);r(x,30,4,1,BRKL)}r(4,34,36,2,BRKL);wall(d,10,20,24,12,{});col(d,10,20,12);col(d,32,20,12);zwin(d,17,23,10,6);roof(d,3,4,38,17,{type:'xieshan',lift:4})},1);
// gates where a road crosses the north or south wall
BLD.gate1=mk(70,58,d=>{const{r,p}=d;shadow(d,35,55,30,2);for(const x of[14,54]){r(x,16,4,40,C.red);r(x+3,16,1,40,C.redD);r(x-2,52,8,4,C.stone)}r(10,20,50,4,C.redD);r(10,20,50,1,C.red);
 r(26,24,18,7,'#1d1d1d');r(27,25,16,5,'#2a1a10');for(let x=29;x<42;x+=4)r(x,26,2,3,C.gold);roof(d,4,4,62,16,{type:'gable',lift:3,chiwen:false});lant(d,12,30);lant(d,56,30)},1);
BLD.gate2=mk(96,76,d=>{const{r,p}=d;shadow(d,48,73,44,3);r(2,38,92,36,EAR);for(let y=42;y<74;y+=4)r(2,y,92,1,EARD);r(1,35,94,4,C.tile);r(1,34,94,1,C.tileL);arch(d,48,46,20,28);
 wall(d,18,22,60,14,{});for(const x of[18,38,56,76])col(d,x,22,14);zwin(d,24,25,10,7);zwin(d,62,25,10,7);dougong(d,18,21,60);roof(d,8,4,80,20,{type:'xieshan',lift:4});lant(d,34,40);lant(d,62,40)},1);
BLD.gate3=mk(124,108,d=>{const{r,p}=d;shadow(d,62,105,58,3);r(2,58,120,48,BRK);for(let y=61;y<106;y+=3){r(2,y,120,1,BRKD);for(let x=2+(Math.floor(y/3)%2)*4;x<122;x+=8)r(x,y-2,1,2,BRKD)}
 for(let x=2;x<122;x+=8){r(x,52,5,6,BRK);r(x,52,5,1,BRKL)}r(2,56,120,2,BRKL);arch(d,62,68,24,38);r(50,66,24,2,BRKL);
 wall(d,22,40,80,14,{});for(const x of[22,42,62,82,100])col(d,x,40,14);zwin(d,28,43,10,7);zwin(d,86,43,10,7);dougong(d,22,39,80);roof(d,12,28,100,13,{type:'gable',lift:3,chiwen:false});
 wall(d,34,20,56,10,{});for(const x of[34,52,72,88])col(d,x,20,10);roof(d,24,3,76,19,{type:'xieshan',lift:5});
 for(const x of[8,114]){r(x,30,1,24,C.woodD);r(x+1,31,7,10,C.red);r(x+1,31,7,1,C.redL);p(x+4,35,C.gold)}lant(d,46,60);lant(d,78,60)},1);

// ---------- night market: a lane of stalls under strings of red lanterns ----------
BLD.nightmkt=mk(72,70,d=>{const{r,p}=d;shadow(d,36,67,33,3);r(2,46,68,20,'#b8a07a');for(let x=4;x<70;x+=6)p(x,52+(x%3)*4,'#a08860');
 for(const[x,y,c]of[[4,40,'#a8352a'],[38,40,'#3f6e5c']]){r(x,y+4,30,12,'#8a5a32');r(x,y+4,30,1,'#a5703f');for(let i=x+2;i<x+28;i+=5)r(i,y+1,4,4,['#efe3c0','#e0a63a','#a5503a','#8fc0a6','#c9973f'][(i>>2)%5]);
  for(let k=0;k<5;k++)r(x-2-k,y-6+k,34+2*k,1,k%2?c:mix(c,'#ffffff',.25));r(x-1,y-6,1,22,C.woodD);r(x+31,y-6,1,22,C.woodD)}
 // lantern strings across the lane
 for(const y of[14,24]){for(let x=2;x<70;x++){const yy=y+Math.round(Math.sin((x-2)/68*3.14)*5);p(x,yy,'#3a2a1c')}for(let x=6;x<68;x+=8){const yy=y+Math.round(Math.sin((x-2)/68*3.14)*5);r(x,yy+1,3,4,'#e0402a');p(x+1,yy+1,'#ffd070');p(x+1,yy+5,'#e0a63a')}}
 r(1,8,2,58,C.woodD);r(69,8,2,58,C.woodD);r(28,60,16,6,'#3a2a1c');for(let x=29;x<44;x+=3)p(x,61,'#e0a63a');// a brazier of roasting chestnuts
 r(30,4,12,8,'#1d1d1d');r(31,5,10,6,'#a8352a');p(34,7,C.gold);p(37,7,C.gold)},1);
