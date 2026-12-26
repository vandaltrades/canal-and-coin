// ground.js: paints terrain pixel by pixel so edges are organic, not a grid.
// Each tile has a class; boundaries are warped by smooth noise, then edged, tufted and shaded.
// v1.21: no import from art.js, so this module also runs inside the ground-painting worker
const seasonOf=m=>m>=2&&m<=4?0:m>=5&&m<=7?1:m>=8&&m<=10?2:3;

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
 grass:[['#4f9434','#6cb43e','#8fcc52'],['#468a30','#62a83a','#82c04a'],['#7d8a34','#a0a446','#c4bc5c'],['#b9c8c4','#dae4e2','#f4f8f7']],
 north:[['#a08c4a','#bca85e','#d4c478'],['#9a8444','#b49e56','#ccbc6e'],['#a07c3c','#c09a50','#d8b468'],['#c8ccc4','#e0e4de','#f6f8f6']],
 dirt:[['#8a6a44','#a8845a','#bf9c70']],pave:[['#87858a','#a3a1a2','#bebcba'],['#84838a','#a09fa2','#bab9b8'],['#8c8682','#a8a29c','#c2bcb4'],['#a8aaa8','#c4c6c4','#dfe1df']],stone:[['#8f8573','#aea490','#c8bfab']],sand:[['#cdb47c','#e2cc94','#f2e2b4']],rock:[['#6f685c','#8e8676','#aaa292']],
 farm:[['#6fae4c','#8ccc62','#a8dc80'],['#4f9a3c','#6ab44c','#86c866'],['#c0a03c','#d8bc52','#ecd474'],['#b0a898','#ccc6b8','#e4e0d6']]};
const C={};for(const k in PAL)C[k]=PAL[k].map(s=>s.map(hex));
// tile class codes
export const K={water:0,sea:1,grass:2,dirt:3,sand:4,hill:5,rock:6,north:7,farm:8,stone:9,canal:10,mtn:11,pave:12};
// v1.04 canal-town look (Alvin): towns pave their streets with flagstones and wall their rivers with stone embankments.
let TOWN=0,SNOW=0;export function setTownStyle(v){TOWN=v?1:0;SNOW=v==2?1:0}// v1.34: 2 = a Jurchen town under patchy snow
const WARP={0:7,1:9,2:7,3:5,4:8,5:12,6:12,7:7,8:3,9:2,10:0,11:12,12:2};
// terrain height: hills are one step up, rocky ground two, peaks three. Each step is a cliff face CH px tall.
const LV={5:1,6:2,11:3};export const lvOf=c=>LV[c]||0;const CH=20;

// classOf(tx,ty) returns a K code; extra(tx,ty) can return {wild:bool}
export function paint(ctx,W,H,T,classOf,season,x0=0,y0=0,x1=W,y1=H,wildAt,heightAt){const s=season,px0=x0*T,py0=y0*T,pw=(x1-x0)*T,ph=(y1-y0)*T;if(pw<=0||ph<=0)return;
 const BD=18,img=ctx.createImageData(pw,ph),d=img.data,cls=new Uint8Array((pw+2*BD)*(ph+2*BD));const CW=pw+2*BD;
 const cAt=(px,py)=>{const tx0=Math.floor(px/T),ty0=Math.floor(py/T);const c0=classOf(Math.max(0,Math.min(W-1,tx0)),Math.max(0,Math.min(H-1,ty0)));
  // Interpolate the realm shoreline between tile centres. Keep town canals square.
  if(heightAt&&!TOWN){
   const u=(px+.5)/T-.5,v=(py+.5)/T-.5,i=Math.floor(u),j=Math.floor(v),fx=u-i,fy=v-j;
   if(i>=0&&j>=0&&i<W-1&&j<H-1){
    const a=classOf(i,j),b=classOf(i+1,j),c=classOf(i,j+1),e=classOf(i+1,j+1);
    const wa=a<=1,wb=b<=1,wc=c<=1,we=e<=1;
    if((wa||wb||wc||we)&&!(wa&&wb&&wc&&we)){
     // Match the bends in the 3D coast in absolute map coordinates.
     const x=u+.5,y=v+.5;
     const sx=Math.min(1,Math.max(0,fx+.091*(Math.sin(y*2.8+x*.94)+.57*Math.sin(y*6.9))));
     const sy=Math.min(1,Math.max(0,fy+.091*(Math.cos(x*2.37+y*.86)+.49*Math.cos(x*5.7))));
     const wet=(wa*(1-sx)+wb*sx)*(1-sy)+(wc*(1-sx)+we*sx)*sy;
     if(wet>.48+(vn(px,py,8,23)-.5)*.14+(vn(px,py,3,17)-.5)*.055)
      return c0<=1?c0:wa?a:wb?b:wc?c:e;
     return c0>1?c0:!wa?a:!wb?b:!wc?c:e
    }
   }
  }
  if(heightAt&&c0!=K.water&&c0!=K.sea&&c0!=K.canal&&c0!=K.dirt&&c0!=K.stone&&c0!=K.pave){const hh=heightAt(px,py);if(hh>=.55)return hh>=4.55?K.mtn:hh>=2.55?K.rock:K.hill;if(LV[c0])return K.grass}
  const a=WARP[c0];if(!a)return c0;
  const ox=(vn(px,py,11,1)-.5)*2*a+(vn(px,py,4,5)-.5)*3,oy=(vn(px,py,11,2)-.5)*2*a+(vn(px,py,4,6)-.5)*3;const tx=Math.max(0,Math.min(W-1,Math.floor((px+ox)/T))),ty=Math.max(0,Math.min(H-1,Math.floor((py+oy)/T)));const c1=classOf(tx,ty);if(c1==K.canal||c0==K.canal&&c1!=c0)return c0;if(c1==K.stone&&c0!=K.stone)return c0;if(TOWN&&(c0==K.water||c0==K.canal)!=(c1==K.water||c1==K.canal))return c0;if((c0==K.pave)!=(c1==K.pave))return c0;return c1};
 for(let y=-BD;y<ph+BD;y++)for(let x=-BD;x<pw+BD;x++)cls[(y+BD)*CW+x+BD]=cAt(px0+x,py0+y);
 const at=(x,y)=>cls[(y+BD)*CW+x+BD],lv=c=>LV[c]||0;const land=c=>c!=K.water&&c!=K.sea&&c!=K.canal;
 for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){const gx=px0+x,gy=py0+y,c=at(x,y),i=(y*pw+x)*4;let col,a=255;
  const lo=vn(gx,gy,38,3),mid=vn(gx,gy,9,4),h=hash(gx,gy);
  if(c==K.water||c==K.canal){a=0;col=[0,0,0];
   // shore: wet edge and foam where land is close
   let near=0;for(let r=1;r<=3&&!near;r++)if(land(at(x,y-r))||land(at(x-r,y))||land(at(x+r,y))||land(at(x,y+r)))near=r;
   if(near&&TOWN){col=[18,58,58];a=near==1?120:near==2?70:30}else if(near){if(c==K.canal){col=hex('#6f6a5e');a=near==1?255:near==2?160:60}else{col=[255,255,255];a=near==1?(h<.5?150:90):near==2&&h<.3?70:0}}}
  else if(c==K.sea){col=[10,40,80];a=90;let near=0;for(let r=1;r<=4&&!near;r++)if(land(at(x,y-r))||land(at(x-r,y))||land(at(x+r,y))||land(at(x,y+r)))near=r;if(near){const f=(vn(gx,gy,6,9)>.45);col=[255,255,255];a=near<=1?200:near==2&&f?150:near==3&&f&&h<.5?90:40}}
  else{const name=c==K.grass?'grass':c==K.dirt?'dirt':c==K.sand?'sand':c==K.hill?'grass':c==K.rock||c==K.mtn?'rock':c==K.north?'north':c==K.farm?'farm':c==K.pave?'pave':'stone';const pal=C[name][Math.min(s,C[name].length-1)];
   let t=lo*.7+mid*.3;col=t<.42?lerp(pal[0],pal[1],t/.42):lerp(pal[1],pal[2],Math.min(1,(t-.42)/.4));
   if(name=='grass'||name=='north'||name=='farm'){if(h<.06)col=lerp(col,pal[0],.6);else if(h>.95)col=lerp(col,pal[2],.7);if(hash(gx,gy-1)<.06)col=lerp(col,pal[0],.3)}
   if(name=='dirt'||name=='sand'){if(vn(gx,gy,7,8)>.68)col=lerp(col,pal[0],.35);if(h<.012){col=hex('#9a948a')}else if(h>.992)col=lerp(col,pal[2],.8)}
   if(name=='stone'){const bx=Math.floor((gx+(Math.floor(gy/8)%2)*6)/12),by=Math.floor(gy/8);const gxm=(gx+(Math.floor(gy/8)%2)*6)%12,gym=gy%8;col=lerp(pal[1],pal[hash(bx,by,3)<.5?0:2],.35);if(gxm==0||gym==0)col=lerp(pal[0],[60,50,40],.3);else if(gym==1||gxm==1)col=lerp(col,pal[2],.35)}
   if(name=='pave'){// flagstones: rows 10px tall, joints jittered per stone, each stone its own tint, soft joints, lit top edge
    const row=Math.floor(gy/10),off=Math.floor(hash(row,0,41)*16),xx=gx+off,k0=Math.floor(xx/16),jb=k=>k*16+Math.floor(hash(k,row,43)*9)-4;let k=k0;if(xx<jb(k0))k=k0-1;else if(xx>=jb(k0+1))k=k0+1;
    const sx=xx-jb(k),gym=gy-row*10,tn=hash(k,row,47);col=lerp(pal[1],tn<.4?pal[0]:pal[2],.15+tn*.25);if(hash(k,row,53)<.1)col=lerp(col,[176,160,128],.25);
    col=lerp(col,pal[0],(vn(gx,gy,5,9)-.5)*.35);if(h<.03)col=lerp(col,pal[0],.35);
    if(gym==0||sx==0)col=lerp(col,[62,58,60],.55);else if(gym==1||sx==1)col=lerp(col,[255,252,240],.16);else if(gym==9)col=lerp(col,pal[0],.25);
    const up=at(x,y-1),dn=at(x,y+1),lf=at(x-1,y),rt=at(x+1,y),up2=at(x,y-2),dn2=at(x,y+2),lf2=at(x-2,y),rt2=at(x+2,y),gr=c2=>land(c2)&&c2!=K.pave;
    if(gr(up)||gr(dn)||gr(lf)||gr(rt))col=lerp(pal[0],[80,72,60],.3);else if(gr(up2)||gr(dn2)||gr(lf2)||gr(rt2))col=lerp(pal[2],[255,255,250],.2)}
   if(SNOW&&s<3&&(name=='grass'||name=='north'||name=='farm'||name=='dirt'||name=='pave')){const n=vn(gx,gy,30,61)*.8+vn(gx,gy,8,62)*.2+(h-.5)*.02,th=name=="pave"?.66:.6;if(n>th+.015)col=lerp([236,241,244],[250,252,253],Math.min(1,(n-th)*6));else if(n>th)col=lerp(col,[214,222,226],.6);else if(n>th-.02)col=lerp(col,[150,140,110],.18)}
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
   if((c==K.dirt||c==K.sand||c==K.stone||c==K.pave)&&(at(x,y-1)==K.grass||at(x,y-2)==K.grass)&&h<.6)col=lerp(col,[40,30,20],.18);
   if(c!=K.grass&&c!=K.pave&&(at(x,y+1)==K.grass||at(x,y+2)==K.grass)&&hash(gx,0,4)<.35&&s!=3){const P2=C.grass[s];col=lerp(P2[0],P2[1],h)}
   // banks: land beside water
   const isW2=c2=>c2==K.water||c2==K.canal;let wd=0,below=0;if(TOWN){for(let r=1;r<=7&&!wd;r++){if(isW2(at(x,y+r))){wd=r;below=1}else if(r<=4&&(isW2(at(x,y-r))||isW2(at(x-r,y))||isW2(at(x+r,y))))wd=r}}
   if(wd&&(below||wd<=4)){// stone embankment: a coping course on top, then a face of dressed blocks dropping to a wet waterline
    const top=below?wd-7:wd-4;const by=Math.floor((gy+20)/5),bxo=(by%2)*5,bx=Math.floor((gx+bxo)/10),tn=hash(bx,by,61);
    if(below&&wd<=5){col=lerp([104,104,98],[136,134,124],tn);if((gy+20)%5==0||(gx+bxo)%10==0)col=[64,62,58];if(wd==1)col=[40,52,50];else if(wd==2)col=lerp(col,[40,60,56],.45);if(s==3&&wd>=4)col=lerp(col,[230,236,240],.4)}
    else{col=lerp([168,164,152],[196,192,180],tn);if(gx%9==0)col=[110,106,98];if(below?wd==6:wd==1)col=[96,94,88];if(below&&wd==7)col=lerp(col,[255,255,250],.25);if(s==3)col=lerp(col,[240,244,248],.5)}}
   else if(!land(up)||!land(lf)||!land(rt)||!land(dn)){col=lerp(col,hex(s==3?'#a8b0b0':'#6e5a3a'),.65)}else if(!TOWN&&(!land(at(x,y-2))||!land(at(x-2,y))||!land(at(x+2,y))||!land(at(x,y+2))))col=lerp(col,hex('#8a7448'),.35);
   if(wildAt){const wx=gx+(vn(gx,gy,15,21)-.5)*34,wy=gy+(vn(gx,gy,15,22)-.5)*34;if(wildAt(Math.max(0,Math.min(W-1,Math.floor(wx/T))),Math.max(0,Math.min(H-1,Math.floor(wy/T)))))col=lerp(col,[30,30,45],.42)}}
  if(!TOWN){
   // A shared relief palette for both worker and direct realm painting.
   const fleck=(mid-.5)*22+(h-.5)*7;
   if(c===K.sea||c===K.water||c===K.canal){
    if(!a||c===K.sea&&a===90){
     const wave=(gy+Math.floor(lo*16))%11===0&&mid>.51;
     col=wave?[159,222,205]:c===K.sea?[19,94+lo*28,139+mid*20]:[21,143+mid*32,154+lo*14];a=wave?116:96
    }
   }else if(c===K.dirt){
    const rut=mid<.37?-10:0;
    col=lerp(col,[227+fleck+rut,184+fleck+rut,119+fleck],.78)
   }else if(c===K.grass||c===K.north||c===K.hill||c===K.farm){
    const slope=lo*53-5+fleck;
    const dye=c===K.north?[158+slope,142+slope,76+fleck]:c===K.farm?[159+slope,156+slope,57+fleck]:[95+slope,144+slope,65+fleck];
    col=lerp(col,dye,s===3?.12:s===2?.31:.55)
   }else if(c===K.rock||c===K.mtn){
    col=lerp(col,[69+lo*81,87+lo*87,105+lo*86],.38)
   }
  }
  d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=a}
 ctx.putImageData(img,px0,py0)}

// flowers and pebbles baked on top, deterministic per tile
export function sprinkle(ctx,W,H,T,classOf,season,x0=0,y0=0,x1=W,y1=H){const fl=[['#f6e46a','#f7a8c0','#ffffff','#b8a0f0'],['#f6e46a','#ffffff','#e86a5a'],['#e08a3a','#c8502a'],[]][season];
 for(let ty=y0;ty<y1;ty++)for(let tx=x0;tx<x1;tx++){const c=classOf(tx,ty);
  if(TOWN&&(c==K.water||c==K.canal)&&season<3){const r=hash(tx,ty,71);if(r<.13){// lily pads drifting in a cluster
    for(let k=0;k<3+Math.floor(r*30);k++){const x=tx*T+4+Math.floor(hash(tx,ty,k+80)*22),y=ty*T+6+Math.floor(hash(tx,ty,k+90)*20);ctx.fillStyle='#2f6e4a';ctx.fillRect(x,y,5,3);ctx.fillRect(x+1,y-1,3,5);ctx.fillStyle='#4f9a5c';ctx.fillRect(x+1,y,3,2);ctx.fillStyle='#3a7a52';ctx.fillRect(x+2,y,1,1);
     if(season==1&&hash(tx,ty,k+99)<.35){ctx.fillStyle='#f4b8c8';ctx.fillRect(x+1,y-2,3,2);ctx.fillStyle='#fff0f4';ctx.fillRect(x+2,y-3,1,1)}}}
   else if(r<.2&&c==K.water){// a clump of reeds
    const x=tx*T+6+Math.floor(hash(tx,ty,72)*18),y=ty*T+24;for(let k=0;k<6;k++){const hh=6+Math.floor(hash(tx,ty,k+73)*7);ctx.fillStyle=season==2?'#a08a3a':'#4f7a34';ctx.fillRect(x+k*2,y-hh,1,hh);ctx.fillStyle=season==2?'#c8a850':'#7aa848';ctx.fillRect(x+k*2,y-hh,1,2)}ctx.fillStyle='#6a4a2a';ctx.fillRect(x+3,y-12,2,4)}
   continue}
  if(c!=K.grass&&c!=K.north)continue;const n=Math.floor(hash(tx,ty,9)*4);
  for(let k=0;k<n;k++){const x=tx*T+Math.floor(hash(tx,ty,k*3+1)*28)+2,y=ty*T+Math.floor(hash(tx,ty,k*3+2)*28)+2;const r=hash(tx,ty,k*3+3);
   if(r<.5&&fl.length){const col=fl[Math.floor(r*2*fl.length)%fl.length];ctx.fillStyle='#3f7a2e';ctx.fillRect(x+1,y+2,1,2);ctx.fillStyle=col;ctx.fillRect(x,y,3,1);ctx.fillRect(x+1,y-1,1,3);ctx.fillStyle='#fff4b0';ctx.fillRect(x+1,y,1,1)}
   else if(r<.8){ctx.fillStyle=season==3?'#8fa39a':season==2?'#7d6f2e':'#3f7a2e';ctx.fillRect(x,y,1,3);ctx.fillRect(x+2,y-1,1,4);ctx.fillRect(x+4,y,1,3);ctx.fillStyle=season==3?'#ffffff':'#9cd26c';ctx.fillRect(x+2,y-1,1,1)}
   else{ctx.fillStyle='#7f7a6e';ctx.fillRect(x,y,3,2);ctx.fillStyle='#b8b2a4';ctx.fillRect(x,y,2,1)}}}}

// a seamless animated water texture (64x64), drawn in two frames of wave highlights
export function waterTex(deep){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');const base=deep?'#22717a':'#2a8f88',dk=deep?'#1c616c':'#237f7a',lt=deep?'#4aa0a8':'#52bcae';// v1.22: deeper teal, as in the reference pictures
 x.fillStyle=base;x.fillRect(0,0,64,64);for(let y=0;y<64;y++)for(let i=0;i<64;i++){const v=vn(i,y,16,deep?3:2)*.6+vn(i,y,6,7)*.4;if(v<.35){x.fillStyle=dk;x.fillRect(i,y,1,1)}}
 const g=(a,b)=>{x.fillRect(((a%64)+64)%64,((b%64)+64)%64,1,1)};x.fillStyle=lt;for(let k=0;k<22;k++){const sx=Math.floor(hash(k,1,deep?5:4)*64),sy=Math.floor(hash(k,2,deep?5:4)*64),len=3+Math.floor(hash(k,3)*5);for(let j=0;j<len;j++){g(sx+j,sy);if(j>0&&j<len-1&&k%2)g(sx+j,sy+1)}}
 x.fillStyle='#e0f6ee';for(let k=0;k<8;k++)g(Math.floor(hash(k,9)*64),Math.floor(hash(k,8)*64));return c}
export {seasonOf};
