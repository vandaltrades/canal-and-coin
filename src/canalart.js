// canalart.js (v1.04, Alvin: "upgrade the graphics to this" - a Jiangnan canal town): arched stone bridges,
// weeping willows, flowering plum and cherry, covered sampans (wupeng boats) with a boatman, moored boats.
// Everything is drawn once into small canvases at boot or into the cached town ground, so it costs nothing per frame.
import {mk} from './art.js';

const ST={l:'#c4bfb1',m:'#a8a396',d:'#858074',j:'#68645b',cap:'#d6d1c4',shade:'#5e5a52'};
const WOOD={l:'#a5764a',m:'#80583a',d:'#5a3c26'};
const BC={};
// One bridge drawn whole for its span (n tiles), cached; each tile of the span copies its 32px slice into the ground.
function bridgeCanvas(horiz,n,timber,season){const id=[horiz?1:0,n,timber?1:0,season==3?1:0].join('_');if(BC[id])return BC[id];
 const L=n*32,c=document.createElement('canvas');c.width=horiz?L:32;c.height=horiz?32:L;const x=c.getContext('2d');
 const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},p=(a,b,col)=>r(a,b,1,1,col);
 const snow=season==3;
 if(horiz&&!timber){// a humped stone bridge seen from the side: back parapet, deck with steps, front parapet, arch face over the water
  const rise=n>=3?6:n==2?5:3,aw=n==1?24:Math.min(L-16,Math.round(L*.62)),acx=L/2;
  for(let xx=0;xx<L;xx++){const t=(xx+.5)/L,dy=Math.round(7-rise*Math.sin(Math.PI*t)),slope=Math.cos(Math.PI*t);
   // back parapet
   r(xx,dy,1,3,ST.m);p(xx,dy,ST.cap);
   // deck: steps as light/dark stripes across, lit on the side that faces up the slope
   for(let yy=dy+3;yy<dy+13;yy++){let col=ST.l;if(xx%4==0)col=slope>.15?ST.d:slope<-.15?ST.cap:ST.m;else if(xx%4==1&&Math.abs(slope)>.15)col=ST.cap;if((yy-dy)%5==0)col=ST.m;p(xx,yy,snow&&xx%4!=0?'#eef2f4':col)}
   // front parapet with posts
   r(xx,dy+13,1,4,ST.m);p(xx,dy+13,ST.cap);if(xx%7==0||xx%7==1){r(xx,dy+11,1,6,ST.d);p(xx,dy+11,ST.cap)}p(xx,dy+17,ST.shade);
   // face of dressed stone down to the water
   const f0=dy+18;for(let yy=f0;yy<32;yy++){const bx=Math.floor((xx+((yy>>2)%2)*4)/8);let col=(bx*7+(yy>>2))%3==0?ST.d:ST.m;if(yy%4==0||(xx+((yy>>2)%2)*4)%8==0)col=ST.j;p(xx,yy,col)}
   // the arch: a dark opening with the ring of voussoirs around it, and the water and its reflection inside
   const ah=Math.max(6,32-f0-2),ex=(xx+.5-acx)/(aw/2);if(Math.abs(ex)<1.15){const top=32-Math.sqrt(Math.max(0,1-ex*ex))*ah;
    for(let yy=f0;yy<32;yy++){if(Math.abs(ex)<1&&yy>=top){p(xx,yy,yy>29?'#2c6a66':yy-top<2?'#18302f':'#22403f')}else if(yy>=top-3&&yy<top&&Math.abs(ex)<1.12){p(xx,yy,(Math.floor(Math.atan2(32-yy,xx-acx)*6))%2?ST.l:ST.cap);if(yy==Math.ceil(top-3))p(xx,yy,ST.j)}}}
   // small flood arches on long spans
   if(n>=4)for(const sc of[L*.14,L*.86]){const e2=(xx+.5-sc)/7;if(Math.abs(e2)<1){const tp=32-Math.sqrt(1-e2*e2)*8;for(let yy=Math.max(f0,Math.ceil(tp));yy<32;yy++)p(xx,yy,'#22403f')}}}
  // lion-capped end posts
  for(const ex of[0,L-3]){const t=(ex+1.5)/L,dy=Math.round(7-rise*Math.sin(Math.PI*t));r(ex,dy+8,3,9,ST.d);r(ex,dy+7,3,2,ST.cap);p(ex+1,dy+6,ST.l)}}
 else if(horiz){// timber bridge: plank deck on trestles, rope-bound rails
  for(let xx=0;xx<L;xx++){r(xx,8,1,3,WOOD.d);r(xx,11,1,10,xx%5==0?WOOD.d:xx%5==1?WOOD.l:WOOD.m);if(snow&&xx%5)r(xx,11,1,4,'#eef2f4');r(xx,21,1,2,WOOD.d);r(xx,20,1,1,WOOD.l);if(xx%8<2){r(xx,6,1,6,WOOD.d);r(xx,18,1,5,WOOD.d)}}
  for(let xx=3;xx<L;xx+=16){r(xx,23,2,9,WOOD.d);r(xx+2,23,1,9,'#3a2818')}}
 else if(!timber){// stone bridge carrying a north-south street: a stepped deck between two parapets, humped in the middle
  for(let yy=0;yy<L;yy++){const t=(yy+.5)/L,hump=Math.sin(Math.PI*t);
   for(let xx=7;xx<25;xx++){let col=ST.l;if(yy%4==0)col=t<.5?ST.d:ST.cap;else if(yy%4==1)col=t<.5?ST.cap:ST.m;if((xx-7)%9==0)col=ST.m;if(hump>.7&&yy%4>1)col='#cdc8bb';p(xx,yy,snow&&yy%4!=0?'#eef2f4':col)}
   r(3,yy,4,1,ST.m);r(25,yy,4,1,ST.m);p(3,yy,ST.cap);p(25,yy,ST.cap);p(6,yy,ST.j);p(28,yy,ST.j);r(29,yy,2,1,'rgba(10,30,30,.35)');
   if(yy%7<2){r(2,yy,6,1,ST.d);r(24,yy,6,1,ST.d);p(3,yy,ST.cap);p(25,yy,ST.cap)}}
  for(const yy of[0,L-4]){r(2,yy,6,4,ST.d);r(24,yy,6,4,ST.d);r(3,yy,4,1,ST.cap);r(25,yy,4,1,ST.cap)}}
 else{for(let yy=0;yy<L;yy++){r(7,yy,18,1,yy%5==0?WOOD.d:yy%5==1?WOOD.l:WOOD.m);if(snow&&yy%5)r(9,yy,14,1,'#eef2f4');r(5,yy,2,1,WOOD.d);r(25,yy,2,1,WOOD.d);if(yy%10<2){r(4,yy,3,1,WOOD.d);r(25,yy,3,1,WOOD.d)}r(27,yy,2,1,'rgba(10,30,30,.35)')}}
 return BC[id]=c}
export function bridgeSlice(g,x,y,at,isW,season){const ok=(i,j)=>{const c=at(i,j);return c&&c.road&&isW(c)};const land=(i,j)=>{const c=at(i,j);return c&&c.road&&!isW(c)};
 const horiz=ok(x-1,y)||ok(x+1,y)||land(x-1,y)||land(x+1,y);let a=x,b=x;
 if(horiz){while(ok(a-1,y))a--;while(ok(b+1,y))b++}else{a=y;b=y;while(ok(x,a-1))a--;while(ok(x,b+1))b++}
 const n=b-a+1,k=(horiz?x:y)-a,timber=!!at(x,y).bridge,cv=bridgeCanvas(horiz,Math.min(n,12),timber,season);if(n>12){g.drawImage(horiz?SPLAIN(timber):SPLAINV(timber),x*32,y*32);return}
 if(horiz)g.drawImage(cv,k*32,0,32,32,x*32,y*32,32,32);else g.drawImage(cv,0,k*32,32,32,x*32,y*32,32,32)}
const SPLAIN=t=>bridgeCanvas(true,1,t,0),SPLAINV=t=>bridgeCanvas(false,1,t,0);

// ---------- trees ----------
const WIL=[['#5e8a2e','#86b448','#aed468','#d2ec96'],['#3f6e2a','#5c903a','#7cb050','#a2cc70'],['#8a8a2a','#b0a83a','#d4c454','#ecdc80'],null];
function willow(season,v){return mk(64,100,({r,p,el})=>{let s=(v*7919+season*31+11)>>>0;const g=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 el(32,95,22,4,'rgba(0,0,0,.22)');
 // gnarled leaning trunk
 const lean=v%2?1:-1;for(let yy=94;yy>36;yy--){const t=(94-yy)/58,cx=32+Math.round(lean*Math.sin(t*2.2)*5),w=Math.round(6-t*3);r(cx-(w>>1),yy,w,1,'#5a3e2a');p(cx-(w>>1),yy,'#3e2a1c');if(yy%7==0)p(cx,yy,'#7a5a3e')}
 r(26,90,4,4,'#4a3220');r(34,91,5,3,'#4a3220');
 for(const[a,b,c2,d]of[[32,44,18,30],[32,42,48,28],[32,40,30,22],[32,46,12,40],[32,46,52,38]]){const n=Math.max(Math.abs(c2-a),Math.abs(d-b));for(let i=0;i<=n;i++)p(Math.round(a+(c2-a)*i/n),Math.round(b+(d-b)*i/n),'#4a3220')}
 const P=WIL[season];
 if(!P){// winter: bare drooping withies
  for(let i=0;i<26;i++){const x0=8+Math.floor(g()*48),y0=20+Math.floor(g()*14),len=18+Math.floor(g()*30);for(let k=0;k<len;k++)p(x0+Math.round(Math.sin(k/9)*1.2),y0+k,k%3?'#8a7658':'#a8967a')}
  for(let i=0;i<10;i++)p(10+Math.floor(g()*44),24+Math.floor(g()*30),'#f4f6f8');return}
 // crown: soft mounds
 for(const[x,y,rx,ry]of[[32,24,20,10],[20,30,12,8],[44,30,13,8],[32,16,13,7]]){el(x,y,rx,ry,P[0]);el(x-1,y-1,rx-2,ry-2,P[1]);el(x-3,y-3,Math.max(2,rx-7),Math.max(2,ry-5),P[2])}
 // hanging strands, each a curtain of tiny leaves that sways a little
 for(let i=0;i<46;i++){const x0=6+Math.floor(g()*52),y0=22+Math.floor(g()*14),len=16+Math.floor(g()*(36-Math.abs(x0-32)*.4));const sw=g()*6;
  for(let k=0;k<len;k++){const xx=x0+Math.round(Math.sin(k/8+sw)*1.3),yy=y0+k;const col=k%5==0?P[3]:k%3==0?P[2]:i%3==0?P[0]:P[1];p(xx,yy,col);if(k%4==1)p(xx+1,yy,P[2])}}
 for(let i=0;i<30;i++)p(10+Math.floor(g()*44),14+Math.floor(g()*20),P[3])},1)}
const BLOS=[['#c86888','#e890a8','#f6bccb','#fde8ee'],['#3a7a3a','#4f9446','#72b058','#9ccc78'],['#a8401e','#cc6a2e','#e8963a','#f8c860'],['#c8d0d4','#e4eaee','#ffffff','#ffffff']];
function blossom(season,v){return mk(56,72,({r,p,el})=>{let s=(v*104729+season*17+3)>>>0;const g=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 el(28,68,18,3,'rgba(0,0,0,.22)');
 // dark twisting trunk and boughs (plum wood is near black)
 const ln=(a,b,c2,d,w,col)=>{const n=Math.max(Math.abs(c2-a),Math.abs(d-b));for(let i=0;i<=n;i++){const xx=Math.round(a+(c2-a)*i/n),yy=Math.round(b+(d-b)*i/n);r(xx,yy,w,1,col)}};
 ln(27,67,25,50,4,'#3e2a22');ln(25,50,30,38,3,'#3e2a22');ln(26,52,12,36,2,'#3e2a22');ln(29,44,44,30,2,'#3e2a22');ln(30,38,26,22,2,'#3e2a22');ln(12,36,8,28,1,'#3e2a22');ln(44,30,48,24,1,'#3e2a22');
 p(26,60,'#5a4034');p(27,55,'#5a4034');
 const P=BLOS[season];const n=season==3?16:season==1?10:15;
 for(let i=0;i<n;i++){const x=9+Math.floor(g()*38),y=12+Math.floor(g()*28),rad=season==3?2:6+Math.floor(g()*4);if(season==3){p(x,y,P[2]);p(x+1,y,P[1]);continue}
  el(x,y+1,rad,rad-1,P[0]);el(x-1,y,rad-1,rad-2,P[1]);el(x-2,y-1,Math.max(1,rad-3),Math.max(1,rad-3),P[2]);for(let k=0;k<5;k++)p(x-rad+1+Math.floor(g()*rad*2-1),y-rad+2+Math.floor(g()*rad*2-2),P[3])}
 if(season==0)for(let i=0;i<8;i++)p(6+Math.floor(g()*44),50+Math.floor(g()*18),i%2?P[2]:P[1])},1)}// fallen petals

// ---------- boats ----------
// side view covered sampan: banana hull with upturned ends, an arched woven canopy, a boatman in a straw hat poling from the stern
function sampanSide(f,man=true){return mk(56,30,({r,p,el})=>{el(28,26,25,3,'rgba(10,40,40,.35)');
 for(let xx=3;xx<53;xx++){const t=(xx-28)/25,up=Math.round(t*t*t*t*5);r(xx,18-up,1,6+up-(Math.abs(t)>.9?2:0),'#5a3a24');p(xx,18-up,'#a0703e');p(xx,19-up,'#7a5030');p(xx,23,'#3e2818')}
 // canopy: two arched woven hoods
 for(const[x0,w]of[[14,14],[29,10]])for(let xx=x0;xx<x0+w;xx++){const t=(xx-x0-(w-1)/2)/((w-1)/2),top=8+Math.round(t*t*3);for(let yy=top;yy<18;yy++){let col=(xx-x0)%3==0?'#7a5a34':(yy%2?'#b8925a':'#a8824c');if(yy==top)col='#d4b070';p(xx,yy,col)}}
 r(14,10,2,8,'#3a2818');r(37,11,2,7,'#3a2818');// dark open ends
 if(man){// boatman at the stern
  r(45,9,4,8,'#3b5590');r(45,9,4,1,'#5a74b0');r(46,6,3,3,'#e8b98c');r(43,4,7,2,'#d8b870');r(45,3,3,1,'#e8cc88');r(45,17,1,1,'#3a2a20');r(48,17,1,1,'#3a2a20');
  const px=f?50:52;for(let k=0;k<20;k++)p(px-Math.round(k*(f?.15:.35)),6+k,'#6b4430')}},1)}
// seen end-on for boats running up and down a north-south canal
function sampanEnd(f,man=true){return mk(26,52,({r,p,el})=>{el(13,46,11,5,'rgba(10,40,40,.35)');
 for(let yy=4;yy<48;yy++){const t=(yy-26)/22,w=Math.round(10*Math.sqrt(Math.max(0,1-t*t*t*t)));r(13-w,yy,w*2,1,'#5a3a24');p(13-w,yy,'#a0703e');p(12+w,yy,'#3e2818')}
 for(let yy=14;yy<36;yy++){const w=7;r(13-w,yy,w*2,1,(yy%3==0)?'#7a5a34':yy%2?'#b8925a':'#a8824c');p(13-w,yy,'#d4b070');p(12+w,yy,'#7a5a34')}
 r(8,14,10,2,'#3a2818');
 if(man){r(10,38,6,6,'#3b5590');r(11,36,4,3,'#e8b98c');el(13,36,5,2,'#d8b870');p(13,35,'#e8cc88');const px=f?18:20;for(let k=0;k<12;k++)p(px+Math.round(k*(f?.1:.3)),36+k,'#6b4430')}},1)}
export function canalTextures(add){for(let s=0;s<4;s++)for(let v=0;v<3;v++){add('pr_willow'+s+v,willow(s,v));add('pr_blossom'+s+v,blossom(s,v))}
 for(let f=0;f<2;f++){add('l_wupeng'+f,sampanSide(f));add('l_wupengv'+f,sampanEnd(f))}add('l_wupengm',sampanSide(0,false));add('l_wupengmv',sampanEnd(0,false))}
