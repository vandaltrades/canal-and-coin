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


// ---------- boats ----------
// side view covered sampan: banana hull with upturned ends, an arched woven canopy, a boatman in a straw hat poling from the stern
function sampanSide(f,man=true,cargo=0){return mk(56,30,({r,p,el})=>{el(28,26,25,3,'rgba(10,40,40,.35)');
 for(let xx=3;xx<53;xx++){const t=(xx-28)/25,up=Math.round(t*t*t*t*5);r(xx,18-up,1,6+up-(Math.abs(t)>.9?2:0),'#5a3a24');p(xx,18-up,'#a0703e');p(xx,19-up,'#7a5030');p(xx,23,'#3e2818')}
 // canopy: two arched woven hoods
 for(const[x0,w]of[[14,14],[29,10]])for(let xx=x0;xx<x0+w;xx++){const t=(xx-x0-(w-1)/2)/((w-1)/2),top=8+Math.round(t*t*3);for(let yy=top;yy<18;yy++){let col=(xx-x0)%3==0?'#7a5a34':(yy%2?'#b8925a':'#a8824c');if(yy==top)col='#d4b070';p(xx,yy,col)}}
 r(14,10,2,8,'#3a2818');r(37,11,2,7,'#3a2818');// dark open ends
 if(man){// boatman at the stern
  r(45,9,4,8,'#3b5590');r(45,9,4,1,'#5a74b0');r(46,6,3,3,'#e8b98c');r(43,4,7,2,'#d8b870');r(45,3,3,1,'#e8cc88');r(45,17,1,1,'#3a2a20');r(48,17,1,1,'#3a2a20');
  const px=f?50:52;for(let k=0;k<20;k++)p(px-Math.round(k*(f?.15:.35)),6+k,'#6b4430')}
 // v1.24 (Alvin's day and night pictures): a lantern at the hood and cargo at the bow (and stern when moored)
 r(13,6,1,2,'#3a2418');r(12,8,3,4,'#c2412d');p(13,9,'#f08a5a');
 if(cargo){U.bale(r,p,3,11,'#d8b850');U.sack(r,p,5,7);if(!man){U.crate(r,p,41,11);U.sack(r,p,43,7,'#e8e0cc')}}},1)}
// seen end-on for boats running up and down a north-south canal
function sampanEnd(f,man=true,cargo=0){return mk(26,52,({r,p,el})=>{el(13,46,11,5,'rgba(10,40,40,.35)');
 for(let yy=4;yy<48;yy++){const t=(yy-26)/22,w=Math.round(10*Math.sqrt(Math.max(0,1-t*t*t*t)));r(13-w,yy,w*2,1,'#5a3a24');p(13-w,yy,'#a0703e');p(12+w,yy,'#3e2818')}
 for(let yy=14;yy<36;yy++){const w=7;r(13-w,yy,w*2,1,(yy%3==0)?'#7a5a34':yy%2?'#b8925a':'#a8824c');p(13-w,yy,'#d4b070');p(12+w,yy,'#7a5a34')}
 r(8,14,10,2,'#3a2818');
 if(cargo){U.bale(r,p,8,7,'#d8b850');U.sack(r,p,8,1);if(!man){U.crate(r,p,8,38);U.sack(r,p,8,33,'#e8e0cc')}}
 if(man){r(10,38,6,6,'#3b5590');r(11,36,4,3,'#e8b98c');el(13,36,5,2,'#d8b870');p(13,35,'#e8cc88');const px=f?18:20;for(let k=0;k<12;k++)p(px+Math.round(k*(f?.1:.3)),36+k,'#6b4430')}},1)}
// v1.40: willows and blossoming trees are blanks the supplied flora sheet fills
export function canalTextures(add){for(let s=0;s<4;s++)for(let v=0;v<3;v++){add('pr_willow'+s+v,mk(64,100,()=>{}));add('pr_blossom'+s+v,mk(56,72,()=>{}))}
 for(let f=0;f<2;f++){add('l_wupeng'+f,sampanSide(f));add('l_wupengv'+f,sampanEnd(f))}add('l_wupengm',sampanSide(0,false,1));add('l_wupengmv',sampanEnd(0,false,1));add('l_wupengc0',sampanSide(0,true,1));add('l_wupengc1',sampanSide(1,true,1))}

// ---------- v1.06 resources (Alvin: "how about resources", cargo sprite sheet) ----------
// Each good has a unit (a log, a hemp sack, a woven basket, a sealed jar, a crate, a silk bolt, an ingot, a dressed block)
// and its stockpile is that unit stacked into a pile that grows in four steps as the store fills.
// v1.24 (Alvin: closer to the kit sheet): every unit is bigger (10x7), drawn in three shades with a dark ink outline
// added by mk(), so stockpiles read like the sacks, crates, bales and rolled silk on the reference sheet.
const sh=(c,f)=>{const n=parseInt(c.slice(1,7),16);const k=v=>Math.max(0,Math.min(255,Math.round(v*f)));return'#'+((k(n>>16&255)<<16)|(k(n>>8&255)<<8)|k(n&255)).toString(16).padStart(6,'0')};
const U={
 log:(r,p,x,y)=>{r(x+2,y+1,8,5,'#7a4a28');r(x+2,y+1,8,1,'#a5703f');r(x+2,y+5,8,1,'#5a3418');r(x+5,y+2,3,1,'#5a3418');r(x,y+1,3,5,'#d8b080');r(x+1,y,1,7,'#d8b080');p(x+1,y+3,'#a87a48');p(x,y+2,'#ecd0a0')},
 plank:(r,p,x,y)=>{for(let k=0;k<3;k++){r(x,y+1+k*2,10,2,k%2?'#d8aa68':'#c89a5a');r(x,y+1+k*2,10,1,'#f0c888');p(x+9,y+2+k*2,'#8a6438')}},
 block:(r,p,x,y)=>{r(x,y+1,10,6,'#a8a69e');r(x,y+1,10,1,'#d6d4cc');r(x,y+1,1,6,'#c4c2ba');r(x+9,y+1,1,6,'#7e7c74');r(x,y+6,10,1,'#6e6c66');p(x+3,y+3,'#8e8c84');p(x+6,y+4,'#8e8c84')},
 brick:(r,p,x,y)=>{for(let k=0;k<3;k++){r(x,y+1+k*2,10,2,'#b0584a');r(x,y+1+k*2,10,1,'#d8806a')}r(x+4,y+1,1,6,'#7a3428')},
 sack:(r,p,x,y,c)=>{c=c||'#d2b88a';const d=sh(c,.78),l=sh(c,1.12);r(x+1,y+2,8,5,c);r(x,y+3,10,3,c);r(x+3,y+1,4,1,c);r(x+4,y-1,2,2,d);p(x+3,y-1,l);p(x+6,y-1,l);r(x+1,y+2,3,2,l);r(x+7,y+3,2,3,d);r(x+1,y+6,8,1,d);p(x+5,y+4,d)},
 basket:(r,p,x,y,c)=>{c=c||'#4f9a4a';r(x,y+3,10,4,'#b08a50');r(x,y+3,10,1,'#d4b070');for(let i=1;i<10;i+=2)p(x+i,y+5,'#8a6a38');r(x,y+6,10,1,'#7a5a30');r(x+1,y+1,8,2,c);p(x+2,y,c);p(x+5,y,c);p(x+7,y,sh(c,1.3));p(x+3,y+1,sh(c,1.3))},
 jar:(r,p,x,y,c)=>{r(x+2,y+2,6,5,'#8a4a2e');r(x+1,y+3,8,3,'#8a4a2e');r(x+2,y+3,2,2,'#b8704a');r(x+7,y+3,1,3,'#5a2a1a');r(x+3,y,4,2,c||'#c2412d');r(x+3,y+1,4,1,sh(c||'#c2412d',.7));r(x+2,y+6,6,1,'#5a2a1a')},
 crate:(r,p,x,y,c)=>{r(x,y+1,10,6,'#a5703f');r(x,y+1,10,1,'#c8904f');r(x,y+6,10,1,'#6a4428');r(x,y+1,1,6,'#7a5030');r(x+9,y+1,1,6,'#7a5030');for(let i=0;i<5;i++){p(x+2+i*1.5|0,y+2+i,'#7a5030');p(x+7-(i*1.5|0),y+2+i,'#7a5030')}if(c){r(x+3,y,4,1,c);p(x+4,y-1,c)}},
 bolt:(r,p,x,y,c)=>{const d=sh(c,.7),l=sh(c,1.35);r(x+1,y+2,9,4,c);r(x+1,y+2,9,1,l);r(x+1,y+5,9,1,d);r(x,y+2,2,4,d);p(x,y+3,l);p(x+1,y+4,'#2a1a10');for(let i=3;i<10;i+=3)p(x+i,y+3,'#e0a63a')},
 ingot:(r,p,x,y,c)=>{const l=c=='#c8961c'?'#f4d050':'#eef2f6';r(x,y+3,10,3,c);r(x+1,y+2,2,1,l);r(x+7,y+2,2,1,l);r(x+3,y+2,4,2,sh(c,.8));p(x+4,y+2,l);r(x+1,y+6,8,1,sh(c,.6))},
 ore:(r,p,x,y,c)=>{r(x,y+2,9,5,'#6e6a62');r(x+1,y+1,6,1,'#8e8a80');r(x+1,y+2,3,2,'#8e8a80');p(x+2,y+3,c);p(x+5,y+2,c);p(x+6,y+4,c);p(x+3,y+5,c);r(x,y+6,9,1,'#4e4a44')},
 bucket:(r,p,x,y)=>{r(x+1,y+2,8,5,'#8a5a32');r(x+1,y+2,8,1,'#5aa0c0');r(x+1,y+4,8,1,'#3e3e44');r(x+2,y+3,2,1,'#a87040');r(x,y,1,3,'#6b4430');r(x+9,y,1,3,'#6b4430');r(x+1,y-1,8,1,'#6b4430')},
 hide:(r,p,x,y)=>{r(x+1,y+2,8,4,'#b07a48');r(x,y+3,10,2,'#b07a48');r(x+1,y+2,8,1,'#d09a68');p(x+4,y+4,'#8a5a32');p(x,y+2,'#8a5a32');p(x+9,y+5,'#8a5a32')},
 bale:(r,p,x,y,c)=>{c=c||'#d8b850';r(x,y+1,10,6,c);r(x,y+1,10,1,sh(c,1.15));r(x,y+6,10,1,sh(c,.7));for(let i=1;i<10;i+=2)p(x+i,y+3,sh(c,.82));r(x+2,y+1,1,6,'#8a6a2a');r(x+7,y+1,1,6,'#8a6a2a')},
 rack:(r,p,x,y,c)=>{r(x,y,1,7,'#6b4430');r(x+9,y,1,7,'#6b4430');r(x,y,10,1,'#6b4430');r(x,y+6,10,1,'#6b4430');for(let i=2;i<9;i+=2)r(x+i,y+1,1,5,c||'#8a8a90')}};
const PU={logs:['log'],planks:['plank'],stone:['block'],tiles:['brick'],clay:['ore','#b8784a'],water:['bucket'],rice:['sack'],flour:['sack','#ece4d0'],salt:['sack','#e8e6e0'],soy:['sack','#c8a868'],wheat:['bale'],
 leaves:['basket','#4f9a4a'],mulb:['basket','#3f7a3a'],cocoon:['basket','#f4f0e4'],greens:['basket','#6ab04a'],fish:['basket','#9ab0bc'],herbs:['basket','#a8502a'],pepper:['basket','#c8302a'],lotus:['basket','#e0c0b0'],
 tea:['crate','#4f8a4a'],porcelain:['crate','#3b5590'],arom:['crate','#c2412d'],paper:['crate','#f4ecd8'],books:['crate','#3a5590'],buns:['basket','#f8f4ea'],game:['crate','#9a4030'],
 wine:['jar','#c2412d'],silk:['bolt','#b02840'],gold:['ingot','#c8961c'],silver:['ingot','#b8bcc4'],copper:['ore','#d8843a'],iron:['ore','#9aa0aa'],jade:['ore','#5fbe8a'],
 hide:['hide'],stock:['bale','#c8a050'],arms:['rack','#c8ccd4'],spears:['rack','#a8823a'],bows:['rack','#8a5a32'],armour:['crate','#7a8088']};
const SILK=['#b02840','#2f7a52','#3b4f90','#d08a2a'];
const LAY=[[[11,19]],[[5,19],[16,19],[11,14]],[[1,19],[11,19],[21,19],[6,14],[16,14],[11,9]],[[1,19],[11,19],[21,19],[6,14],[16,14],[1,14],[21,14],[11,9],[6,4],[16,9]]];
function pileTex(g,tier){return mk(34,28,({r,p,el})=>{el(17,26,15,2,'rgba(0,0,0,.22)');const[u,c]=PU[g]||['crate','#e0a63a'];const L=LAY[tier];
 L.forEach(([x,y],i)=>{const col=g=='silk'?SILK[i%4]:c;U[u](r,p,x+1,y,col)})},1)}
export function pileKey(g,n){const t=n>=20?3:n>=8?2:n>=3?1:0;return'k_'+g+t}
// a handcart for each kind of load, so a cart of logs looks like logs and a cart of wine like jars
function cartOf(u,c){const cv=document.createElement('canvas');cv.width=40;cv.height=30;const x=cv.getContext('2d');const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},p=(a,b,col)=>r(a,b,1,1,col);
 r(6,26,30,3,'rgba(0,0,0,.22)');r(3,13,28,7,'#8a5a32');r(3,13,28,1,'#c8904f');r(3,19,28,1,'#5a3a22');for(let i=5;i<30;i+=6)r(i,14,1,5,'#6b4430');r(2,10,1,9,'#6b4430');r(31,10,1,9,'#6b4430');
 if(u){const pos=[[3,7],[12,7],[21,7],[7,3],[16,3]];pos.forEach(([a,b],i)=>U[u](r,p,a,b,u=='bolt'?SILK[i%4]:c));r(3,8,1,1,'#c8a860');for(let i=4;i<30;i+=2)p(i,7+((i>>1)%2),'#c8a860')}
 r(30,16,10,2,'#6b4430');p(39,15,'#4a2f22');
 x.fillStyle='#3e261b';x.beginPath();x.arc(16,22,7,0,7);x.fill();x.fillStyle='#a5703f';x.beginPath();x.arc(16,22,5.5,0,7);x.fill();x.fillStyle='#6b4430';for(let k=0;k<4;k++){const a=k*Math.PI/4;x.fillRect(16+Math.cos(a)*4-0.5,22+Math.sin(a)*4-0.5,1,1);x.fillRect(16-Math.cos(a)*4-0.5,22-Math.sin(a)*4-0.5,1,1)}x.fillStyle='#3e261b';x.beginPath();x.arc(16,22,2,0,7);x.fill();
 return cv}
export function cartKey(cargo){let best=null,bn=0;for(const g in cargo||{})if(cargo[g]>bn){bn=cargo[g];best=g}const u=best&&PU[best];return u?'l_cart_'+u[0]+'_'+(u[1]||'').slice(1):'l_cart'}
export function resourceTextures(add){for(const g of Object.keys(PU))for(let t=0;t<4;t++)add('k_'+g+t,pileTex(g,t));
 const seen=new Set();for(const g in PU){const[u,c]=PU[g];const k='l_cart_'+u+'_'+(c||'').slice(1);if(seen.has(k))continue;seen.add(k);add(k,cartOf(u,c))}}
