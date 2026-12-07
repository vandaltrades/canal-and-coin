// ground.js: paints terrain pixel by pixel so edges are organic, not a grid.
// Each tile has a class; boundaries are warped by smooth noise, then edged, tufted and shaded.
import {seasonOf} from './art.js';

// ---- smooth value noise ----
const P=new Float32Array(512*512);{let s=1234567;for(let i=0;i<P.length;i++){s=(s*1664525+1013904223)>>>0;P[i]=s/4294967296}}
const sm=t=>t*t*(3-2*t);
export function vn(x,y,sc,seed){const rx=x*.8+y*.6,ry=y*.8-x*.6;x=rx/sc+seed*37.1+300;y=ry/sc+seed*17.3+300;const xi=Math.floor(x),yi=Math.floor(y),fx=sm(x-xi),fy=sm(y-yi);const g=(a,b)=>P[((b&511)<<9)|(a&511)];
 const a=g(xi,yi),b=g(xi+1,yi),c=g(xi,yi+1),d=g(xi+1,yi+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy}
const hash=(x,y,s=0)=>{let h=(x*374761393+y*668265263+s*982451653)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

// palettes per season: [dark, mid, light]
const PAL={
 grass:[['#4e8f3a','#6aac48','#8cc85e'],['#41802f','#5c9e3e','#7dbb52'],['#7d8a34','#a0a446','#c4bc5c'],['#b9c8c4','#dae4e2','#f4f8f7']],
 north:[['#a08c4a','#bca85e','#d4c478'],['#9a8444','#b49e56','#ccbc6e'],['#a07c3c','#c09a50','#d8b468'],['#c8ccc4','#e0e4de','#f6f8f6']],
 dirt:[['#8a6a44','#a8845a','#bf9c70']],stone:[['#8f8573','#aea490','#c8bfab']],sand:[['#cdb47c','#e2cc94','#f2e2b4']],rock:[['#6f685c','#8e8676','#aaa292']],
 farm:[['#6fae4c','#8ccc62','#a8dc80'],['#4f9a3c','#6ab44c','#86c866'],['#c0a03c','#d8bc52','#ecd474'],['#b0a898','#ccc6b8','#e4e0d6']]};
const C={};for(const k in PAL)C[k]=PAL[k].map(s=>s.map(hex));
// tile class codes
export const K={water:0,sea:1,grass:2,dirt:3,sand:4,hill:5,rock:6,north:7,farm:8,stone:9,canal:10,mtn:11};
const WARP={0:7,1:9,2:7,3:5,4:8,5:12,6:12,7:7,8:3,9:2,10:0,11:12};
// terrain height: hills are one step up, rocky ground two, peaks three. Each step is a cliff face CH px tall.
const LV={5:1,6:2,11:3};export const lvOf=c=>LV[c]||0;const CH=20;

// classOf(tx,ty) returns a K code; extra(tx,ty) can return {wild:bool}
export function paint(ctx,W,H,T,classOf,season,x0=0,y0=0,x1=W,y1=H,wildAt,heightAt){const s=season,px0=x0*T,py0=y0*T,pw=(x1-x0)*T,ph=(y1-y0)*T;if(pw<=0||ph<=0)return;
 const BD=18,img=ctx.createImageData(pw,ph),d=img.data,cls=new Uint8Array((pw+2*BD)*(ph+2*BD));const CW=pw+2*BD;
 const cAt=(px,py)=>{const tx0=Math.floor(px/T),ty0=Math.floor(py/T);const c0=classOf(Math.max(0,Math.min(W-1,tx0)),Math.max(0,Math.min(H-1,ty0)));
  if(heightAt&&c0!=K.water&&c0!=K.sea&&c0!=K.canal&&c0!=K.dirt&&c0!=K.stone){const hh=heightAt(px,py);if(hh>=.55)return hh>=4.55?K.mtn:hh>=2.55?K.rock:K.hill;if(LV[c0])return K.grass}
  const a=WARP[c0];if(!a)return c0;
  const ox=(vn(px,py,11,1)-.5)*2*a+(vn(px,py,4,5)-.5)*3,oy=(vn(px,py,11,2)-.5)*2*a+(vn(px,py,4,6)-.5)*3;const tx=Math.max(0,Math.min(W-1,Math.floor((px+ox)/T))),ty=Math.max(0,Math.min(H-1,Math.floor((py+oy)/T)));const c1=classOf(tx,ty);if(c1==K.canal||c0==K.canal&&c1!=c0)return c0;if(c1==K.stone&&c0!=K.stone)return c0;return c1};
 for(let y=-BD;y<ph+BD;y++)for(let x=-BD;x<pw+BD;x++)cls[(y+BD)*CW+x+BD]=cAt(px0+x,py0+y);
 const at=(x,y)=>cls[(y+BD)*CW+x+BD],lv=c=>LV[c]||0;const land=c=>c!=K.water&&c!=K.sea&&c!=K.canal;
 for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const gx=px0+x,gy=py0+y,c=at(x,y),i=(y*pw+x)*4;let col,a=255;
  const lo=vn(gx,gy,38,3),mid=vn(gx,gy,9,4),h=hash(gx,gy);
  if(c==K.water||c==K.canal){a=0;col=[0,0,0];
   // shore: wet edge and foam where land is close
   let near=0;for(let r=1;r<=3&&!near;r++)if(land(at(x,y-r))||land(at(x-r,y))||land(at(x+r,y))||land(at(x,y+r)))near=r;
   if(near){if(c==K.canal){col=hex('#6f6a5e');a=near==1?255:near==2?160:60}else{col=[255,255,255];a=near==1?(h<.5?150:90):near==2&&h<.3?70:0}}}
  else if(c==K.sea){col=[10,40,80];a=90;let near=0;for(let r=1;r<=4&&!near;r++)if(land(at(x,y-r))||land(at(x-r,y))||land(at(x+r,y))||land(at(x,y+r)))near=r;if(near){const f=(vn(gx,gy,6,9)>.45);col=[255,255,255];a=near<=1?200:near==2&&f?150:near==3&&f&&h<.5?90:40}}
  else{const name=c==K.grass?'grass':c==K.dirt?'dirt':c==K.sand?'sand':c==K.hill?'grass':c==K.rock||c==K.mtn?'rock':c==K.north?'north':c==K.farm?'farm':'stone';const pal=C[name][Math.min(s,C[name].length-1)];
   let t=lo*.7+mid*.3;col=t<.42?lerp(pal[0],pal[1],t/.42):lerp(pal[1],pal[2],Math.min(1,(t-.42)/.4));
   if(name=='grass'||name=='north'||name=='farm'){if(h<.06)col=lerp(col,pal[0],.6);else if(h>.95)col=lerp(col,pal[2],.7);if(hash(gx,gy-1)<.06)col=lerp(col,pal[0],.3)}
   if(name=='dirt'||name=='sand'){if(vn(gx,gy,7,8)>.68)col=lerp(col,pal[0],.35);if(h<.012){col=hex('#9a948a')}else if(h>.992)col=lerp(col,pal[2],.8)}
   if(name=='stone'){const bx=Math.floor((gx+(Math.floor(gy/8)%2)*6)/12),by=Math.floor(gy/8);const gxm=(gx+(Math.floor(gy/8)%2)*6)%12,gym=gy%8;col=lerp(pal[1],pal[hash(bx,by,3)<.5?0:2],.35);if(gxm==0||gym==0)col=lerp(pal[0],[60,50,40],.3);else if(gym==1||gxm==1)col=lerp(col,pal[2],.35)}
   if(name=='farm'){if(gy%6==0)col=lerp(col,pal[0],.4);const fx=Math.floor(gx/32),fy=Math.floor(gy/32);if(gx%32==0||gy%32==0)col=hex('#8a7a4a');col=lerp(col,hash(fx,fy,7)<.5?pal[2]:pal[0],.15)}
   const L=lv(c);
   if(c==K.rock&&vn(gx,gy,16,13)*.7+vn(gx,gy,5,17)*.3+(h-.5)*.06<.62){const G=C.grass[s];col=lerp(G[0],G[1],mid*.8);if(h<.05)col=lerp(col,G[0],.6)}
   if(c==K.mtn){const sn=vn(gx,gy,30,14)*.85+vn(gx,gy,6,16)*.15+.04;if(sn>.62||s==3)col=lerp([236,240,244],[196,206,220],h*.4+(sn<.68?.5:0));else if(sn<.38){const G=C.grass[s];col=lerp(G[0],G[1],mid*.6)}}
   if(c==K.hill&&Math.round(gy+4*Math.sin(gx/13))%9==0)col=lerp(col,pal[0],.4);
   if(L){let drop=0;for(let r=1;r<=CH;r++){if(lv(at(x,y+r))<L){drop=r;break}}
    if(drop){const q=CH-drop,rk=C.rock[0];const st=hash(Math.floor((gx+Math.floor(vn(gx,gy,9,15)*4))/3),0,L)*.55+vn(gx,gy,5,12)*.45;col=lerp(rk[0],rk[1],st);
     if(hash(Math.floor(gx/5),Math.floor((gy+q)/3),L)<.16)col=lerp(col,rk[2],.55);if(c==K.mtn&&q<6&&(s==3||h<.5))col=lerp(col,[236,240,244],.6);
     if(q<2){const G=C.grass[s];col=c==K.mtn?[236,240,244]:lerp(G[1],G[2],q?.2:.6)}else if(q==2)col=lerp(col,[30,24,18],.45);
     else if(q<6&&c!=K.mtn&&hash(gx,7,L)<.4&&q-2<hash(gx,8,L)*4){const G=C.grass[s];col=lerp(G[0],G[1],.4)}
     if(drop<=2)col=lerp(col,[28,22,18],.5);
     if(lv(at(x+1,y))<L||lv(at(x+2,y))<L)col=lerp(col,[20,18,28],.3);else if(lv(at(x-1,y))<L)col=lerp(col,[255,250,220],.15)}
    else{if(lv(at(x+1,y))<L||lv(at(x+2,y))<L)col=lerp(col,[24,22,34],.3);else if(lv(at(x-1,y))<L||lv(at(x-2,y))<L)col=lerp(col,[255,250,220],.18);if(lv(at(x,y-1))<L)col=lerp(col,[255,250,220],.25)}}
   // shadow cast by higher ground onto the land below and to its right
   {let sh=0;for(let r=1;r<=4;r++)if(lv(at(x,y-r))>L){sh=.32-(r-1)*.06;break}for(let r=1;r<=6;r++)if(lv(at(x-r,y))>L&&lv(at(x-r,y+CH))>=0){sh=Math.max(sh,.28-(r-1)*.04);break}if(sh>0)col=lerp(col,[24,22,34],sh)}
   if(c==K.rock&&vn(gx,gy,6,11)>.6)col=lerp(col,C.rock[0][2],.4);
   // edges: darken land next to a different class, tufts of grass spill over dirt
   const up=at(x,y-1),dn=at(x,y+1),lf=at(x-1,y),rt=at(x+1,y);
   if((c==K.grass||c==K.north)&&(up!=c&&land(up)&&!lv(up)||dn!=c&&land(dn)&&!lv(dn)||lf!=c&&land(lf)&&!lv(lf)||rt!=c&&land(rt)&&!lv(rt)))col=lerp(col,pal[0],.55);
   if((c==K.dirt||c==K.sand||c==K.stone)&&(at(x,y-1)==K.grass||at(x,y-2)==K.grass)&&h<.6)col=lerp(col,[40,30,20],.18);
   if(c!=K.grass&&(at(x,y+1)==K.grass||at(x,y+2)==K.grass)&&hash(gx,0,4)<.35&&s!=3){const P2=C.grass[s];col=lerp(P2[0],P2[1],h)}
   // banks: land beside water
   if(!land(up)||!land(lf)||!land(rt)||!land(dn)){col=lerp(col,hex(s==3?'#a8b0b0':'#6e5a3a'),.65)}else if(!land(at(x,y-2))||!land(at(x-2,y))||!land(at(x+2,y))||!land(at(x,y+2)))col=lerp(col,hex('#8a7448'),.35);
   if(wildAt){const wx=gx+(vn(gx,gy,15,21)-.5)*34,wy=gy+(vn(gx,gy,15,22)-.5)*34;if(wildAt(Math.max(0,Math.min(W-1,Math.floor(wx/T))),Math.max(0,Math.min(H-1,Math.floor(wy/T)))))col=lerp(col,[30,30,45],.42)}}
  d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=a}
 ctx.putImageData(img,px0,py0)}

// flowers and pebbles baked on top, deterministic per tile
export function sprinkle(ctx,W,H,T,classOf,season,x0=0,y0=0,x1=W,y1=H){const fl=[['#f6e46a','#f7a8c0','#ffffff','#b8a0f0'],['#f6e46a','#ffffff','#e86a5a'],['#e08a3a','#c8502a'],[]][season];
 for(let ty=y0;ty<y1;ty++)for(let tx=x0;tx<x1;tx++){const c=classOf(tx,ty);if(c!=K.grass&&c!=K.north)continue;const n=Math.floor(hash(tx,ty,9)*4);
  for(let k=0;k<n;k++){const x=tx*T+Math.floor(hash(tx,ty,k*3+1)*28)+2,y=ty*T+Math.floor(hash(tx,ty,k*3+2)*28)+2;const r=hash(tx,ty,k*3+3);
   if(r<.5&&fl.length){const col=fl[Math.floor(r*2*fl.length)%fl.length];ctx.fillStyle='#3f7a2e';ctx.fillRect(x+1,y+2,1,2);ctx.fillStyle=col;ctx.fillRect(x,y,3,1);ctx.fillRect(x+1,y-1,1,3);ctx.fillStyle='#fff4b0';ctx.fillRect(x+1,y,1,1)}
   else if(r<.8){ctx.fillStyle=season==3?'#8fa39a':season==2?'#7d6f2e':'#3f7a2e';ctx.fillRect(x,y,1,3);ctx.fillRect(x+2,y-1,1,4);ctx.fillRect(x+4,y,1,3);ctx.fillStyle=season==3?'#ffffff':'#9cd26c';ctx.fillRect(x+2,y-1,1,1)}
   else{ctx.fillStyle='#7f7a6e';ctx.fillRect(x,y,3,2);ctx.fillStyle='#b8b2a4';ctx.fillRect(x,y,2,1)}}}}

// a seamless animated water texture (64x64), drawn in two frames of wave highlights
export function waterTex(deep){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');const base=deep?'#2f6fa0':'#4a93bf',dk=deep?'#285f8c':'#3f84b0',lt=deep?'#4f8fbf':'#72b4da';
 x.fillStyle=base;x.fillRect(0,0,64,64);for(let y=0;y<64;y++)for(let i=0;i<64;i++){const v=vn(i,y,16,deep?3:2)*.6+vn(i,y,6,7)*.4;if(v<.35){x.fillStyle=dk;x.fillRect(i,y,1,1)}}
 const g=(a,b)=>{x.fillRect(((a%64)+64)%64,((b%64)+64)%64,1,1)};x.fillStyle=lt;for(let k=0;k<22;k++){const sx=Math.floor(hash(k,1,deep?5:4)*64),sy=Math.floor(hash(k,2,deep?5:4)*64),len=3+Math.floor(hash(k,3)*5);for(let j=0;j<len;j++){g(sx+j,sy+Math.round(Math.sin(j/2)))}}
 x.fillStyle='#e4f6fd';for(let k=0;k<8;k++)g(Math.floor(hash(k,9)*64),Math.floor(hash(k,8)*64));return c}
export {seasonOf};
