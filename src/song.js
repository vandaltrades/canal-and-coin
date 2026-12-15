// song.js: Song dynasty buildings, drawn from period references.
// Qingming scroll street life: thatched farmhouses, white-walled tile-roof townhouses, two-storey shops with
// reed awnings and wine flags, decorated gateways (cailou huanmen) over restaurant doors, big parasols at stalls.
// Yingzao Fashi details: gently curved eaves, chiwen ridge-end ornaments, dougong bracket rows, vermilion columns,
// straight-bar lattice windows (zhiling chuang), hip-and-gable (xieshan) roofs on important halls.
import {mk,BLD,BIG} from './art.js';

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

// v1.40-1.42 (Alvin: "remove the older graphics once the new ones replace them"): these buildings are drawn by the
// supplied sheets (src/q3/atlas.js, src/q2/atlas.js reskin). Only their sizes stay here, as blanks for the sheets to fill.
for(const[k,w,h]of[['woodcut',70,74],['quarry',70,74],['clay',70,74],['well',36,44],['wheat',32,32],['soy',32,32],['greens',32,32],['lotus',32,32],['pepper',32,32],['mulberry',48,48],['saw',70,74],['worm',70,74],['kiln0',78,74],['teawk0',70,74],['brew0',70,74],['saltw0',70,74],['kiln1',78,74],['teawk1',70,74],['brew1',70,74],['saltw1',70,74],['kiln2',78,74],['teawk2',70,74],['brew2',70,74],['saltw2',70,74],['yamen',32,48],['temple',48,84],['garrison',56,64],['wharf',52,48],['port',56,70],['exchange',52,78],['escort',32,48],['yard',64,72],['h1',72,72],['h1m',72,72],['h2',76,78],['h2m',76,78],['h3',72,96],['h3m',72,96],['H1',104,100],['H1m',104,100],['H2',104,108],['H2m',104,108],['H3',104,132],['H3m',104,132],['silk',70,74],['granary',48,60],['warehouse',32,48],['market',64,64],['academy',60,66],['mill',70,74],['bunshop',70,74],['silkshop',70,80],['chinashop',70,80],['teashop',70,80],['wineshop',70,80],['pharmacy',70,80],['moneychg',70,80],['inn',70,80],['shopf',70,80],['wuguan',70,74],['clanhall',70,74],['archive',70,74],['spyhall',70,74],['bowyer',70,74],['spearsmith',70,74],['armourer',70,74],['stable',70,58],['smithy',70,74],['papermill',70,74],['printer',70,74],['boatyard',70,74],['cartwright',70,74],['tilekiln',70,74],['fishery',70,74],['hunter',70,74],['ranch',72,66],['mine',52,58],['nightmkt',72,70]])BLD[k]=mk(w,h,()=>{});


// building sites sized to the footprint: stakes and rope, a stone footing, stacked timber
for(const n of[1,2,3,4,5]){const w=n*32;BLD['site'+n]=mk(w,40,d=>{const{r,p}=d;r(2,10,w-4,28,'#b8a27a');for(let x=4;x<w-4;x+=6)p(x,20+(x%4),'#a08a62');r(4,32,w-8,4,C.stone);r(4,32,w-8,1,C.stoneL);
 for(const x of[2,w-4]){r(x,6,2,30,C.wood);p(x,5,C.woodL)}r(2,8,w-2,1,'#d8c38a');r(2,34,w-2,1,'#d8c38a');for(let x=8;x<w-8;x+=10)r(x,14,1,18,'rgba(107,68,48,.5)')},1)}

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
