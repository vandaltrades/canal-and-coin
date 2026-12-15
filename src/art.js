// art.js: every sprite is drawn here, pixel by pixel, at 32px per tile.
const T=32,OUT='#2b1b14';
function rnd(s){s=(s|0)||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
// v1.28 perf: outlined sprites read their pixels back once, so keep them on the CPU (no GPU readback stall)
function mk(w,h,fn,ol){const c=document.createElement('canvas');c.width=w;c.height=h;const X=c.getContext('2d',ol?{willReadFrequently:true}:undefined);
 const r=(a,b,cw,ch,col)=>{X.fillStyle=col;X.fillRect(a,b,cw,ch)};
 const p=(a,b,col)=>{X.fillStyle=col;X.fillRect(a,b,1,1)};
 const el=(cx,cy,rx,ry,col)=>{X.fillStyle=col;for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.5)*(ry+.5)))));X.fillRect(Math.round(cx-w),Math.round(cy+y),w*2+1,1)}};
 const ci=(cx,cy,rr,col)=>el(cx,cy,rr,rr,col);
 const nz=(x,y,w,h,cols,n,seed)=>{const g=rnd(seed);for(let i=0;i<n;i++)p(x+Math.floor(g()*w),y+Math.floor(g()*h),cols[i%cols.length])};
 const d={r,p,el,ci,nz,X};Object.assign(d,kit(d));fn(d);if(ol)outline(c);return c}
function outline(c){const x=c.getContext('2d'),D=x.getImageData(0,0,c.width,c.height),a=D.data,w=c.width,h=c.height,o=[];
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){if(a[(y*w+i)*4+3]>200)continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=i+dx,Y=y+dy;if(X>=0&&Y>=0&&X<w&&Y<h&&a[(Y*w+X)*4+3]>200){o.push(i,y);break}}}
 x.fillStyle=OUT;for(let k=0;k<o.length;k+=2)x.fillRect(o[k],o[k+1],1,1)}
function rot(c,k){const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const x=m.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(k*Math.PI/2);x.drawImage(c,-c.width/2,-c.height/2);return m}

// palettes
const GP=[{b:'#7dbb55',d:'#67a344',l:'#9cd26c',t:'#4e8a35',f:['#f6e46a','#f7a8c0','#ffffff']},
 {b:'#6aac4a',d:'#57963b',l:'#88c663',t:'#3f7a2e',f:['#f6e46a','#ffffff','#e86a5a']},
 {b:'#b4ad54',d:'#9a9240',l:'#d0c66c',t:'#7d6f2e',f:['#e08a3a','#c8502a']},
 {b:'#dfe8e6',d:'#c6d2d0',l:'#f8fbfa',t:'#8fa39a',f:[]}];
const NPAL=[{b:'#c2b46a',d:'#a8984f',l:'#dacb84',t:'#8a7a3e'},{b:'#bfae5e',d:'#a39248',l:'#d6c678',t:'#857536'},{b:'#c9a95a',d:'#ae8e44',l:'#e0c272',t:'#8a6a30'},{b:'#e4e8e2',d:'#cdd3cc',l:'#f8faf8',t:'#9a9a88'}];
const LEAF=[{d:'#3d8a45',m:'#5aa856',l:'#86c96a',h:'#b6e48a'},{d:'#2c7038',m:'#3f8c46',l:'#62ad58',h:'#8ccc70'},{d:'#a8501f',m:'#d0782e',l:'#eaa244',h:'#f8d070'},null];
const PINE=[{d:'#2a5e3a',m:'#3a7a48',l:'#5a9a5a'},{d:'#255436',m:'#356e42',l:'#4f8c52'},{d:'#2a5636',m:'#3a6e44',l:'#58885a'},{d:'#2a5038',m:'#3a6646',l:'#ffffff'}];
const ROOF={grey:{b:'#4d545d',d:'#2c3137',l:'#737d88'},dark:{b:'#40474f',d:'#24292e',l:'#5e6872'},green:{b:'#3e7d64',d:'#285444',l:'#62a388'},gold:{b:'#d9a832',d:'#a07418',l:'#f4d26a'},brown:{b:'#6e5644',d:'#4a382c',l:'#8f7560'},thatch:{b:'#c9973f',d:'#9a7028',l:'#e2b65e'}};

// building kit: walls, roofs, windows, people
function kit({r,p,el,ci}){return{
 sh:(cx=16,cy=45,rx=14,ry=3)=>el(cx,cy,rx,ry,'rgba(0,0,0,.22)'),
 wall:(x,y,w,h,c='#f1e9d6',s='#d8ceb6')=>{r(x,y,w,h,c);r(x,y+1,w,1,s);r(x,y,w,1,'#6b4430');r(x,y+h-3,w,3,'#a8a294');r(x,y+h-3,w,1,'#c8c2b4');r(x+w-2,y+1,2,h-4,s)},
 roof:(x,y,w,h,P)=>{for(let i=0;i<h;i++){const ins=Math.round((h-1-i)*.5);r(x+ins,y+i,w-2*ins,1,i<2?P.l:P.b);if(i<h-1)for(let cx=x+ins+1;cx<x+w-ins-1;cx+=3)p(cx,y+i,P.d)}
  r(x,y+h-1,w,1,P.d);for(let cx=x+1;cx<x+w-1;cx+=3)p(cx,y+h-2,P.l);const i0=Math.round((h-1)*.5);r(x+i0-1,y-2,w-2*i0+2,2,P.d);r(x+i0,y-2,w-2*i0,1,P.b);
  r(x+i0-2,y-4,2,2,P.d);r(x+w-i0,y-4,2,2,P.d);p(x-1,y+h-2,P.d);p(x-2,y+h-3,P.d);p(x+w,y+h-2,P.d);p(x+w+1,y+h-3,P.d)},
 thatch:(x,y,w,h)=>{const P=ROOF.thatch;for(let i=0;i<h;i++){const ins=Math.round((h-1-i)*.45);r(x+ins,y+i,w-2*ins,1,i<2?P.l:P.b);for(let cx=x+ins+((i*3)%4);cx<x+w-ins;cx+=4)p(cx,y+i,P.d)}for(let cx=x;cx<x+w;cx+=2)p(cx,y+h,P.d);r(x+Math.round((h-1)*.45),y-1,w-2*Math.round((h-1)*.45),1,'#8a6020')},
 pil:(x,y,h)=>{r(x,y,2,h,'#b8342a');r(x+1,y,1,h,'#8a2420')},
 win:(x,y,w,h)=>{r(x,y,w,h,'#4a2f22');r(x+1,y+1,w-2,h-2,'#efe3c0');for(let gx=x+2;gx<x+w-1;gx+=2)r(gx,y+1,1,h-2,'#a07a50');for(let gy=y+2;gy<y+h-1;gy+=2)r(x+1,gy,w-2,1,'#a07a50')},
 door:(x,y,w,h,c='#9a2f22')=>{r(x,y,w,h,'#4a2f22');r(x+1,y+1,w-2,h-1,c);r(x+(w>>1),y+1,1,h-1,'#4a2f22');p(x+2,y+3,'#e0a63a');p(x+w-3,y+3,'#e0a63a');p(x+2,y+h-3,'#e0a63a');p(x+w-3,y+h-3,'#e0a63a')},
 lant:(x,y)=>{p(x+1,y-1,'#4a2f22');r(x,y,3,4,'#d8402a');r(x,y+1,3,1,'#f08a5a');p(x+1,y+4,'#e0a63a')},
 pot:(x,y)=>{r(x,y+3,5,3,'#a5503a');r(x,y+3,5,1,'#c06a48');ci(x+2,y+1,2,'#4f9a52');p(x+1,y,'#86c96a');p(x+3,y+1,'#86c96a')},
 man:(x,y,robe,hat)=>{r(x+1,y+8,1,2,'#3a2a20');r(x+3,y+8,1,2,'#3a2a20');r(x,y+3,5,6,robe);r(x+2,y+3,1,6,'rgba(255,255,255,.2)');r(x+1,y,3,3,'#f0c8a0');r(x+1,y,3,1,'#2a1a10');if(hat=='cone'){r(x-1,y,7,1,'#d8c38a');r(x,y-1,5,1,'#e8d49a');p(x+2,y-2,'#e8d49a')}else if(hat=='hat'){r(x,y-1,5,1,'#1d1d1d');p(x-1,y,'#1d1d1d');p(x+5,y,'#1d1d1d')}},
 brick:(x,y,w,h,c,dk)=>{r(x,y,w,h,c);for(let yy=y+2;yy<y+h;yy+=3){r(x,yy,w,1,dk);for(let xx=x+((yy/3)%2?1:3);xx<x+w;xx+=4)p(xx,yy-1,dk)}}}}

const SP={};const seasonOf=m=>m>=2&&m<=4?0:m>=5&&m<=7?1:m>=8&&m<=10?2:3;
// ---------- terrain ----------
function grassT(P,s,v){return mk(32,32,({r,p,nz})=>{r(0,0,32,32,P.b);nz(0,0,32,32,[P.d,P.l,P.d],80,v*13+s+1);const g=rnd(v*7+s*3+5);
 for(let i=0;i<8;i++){const x=1+Math.floor(g()*29),y=3+Math.floor(g()*27);p(x,y,P.t);p(x+2,y,P.t);p(x+1,y-1,P.t);p(x+1,y-2,P.l)}
 if(s==3)for(let i=0;i<6;i++){const x=Math.floor(g()*30),y=Math.floor(g()*30);p(x,y,'#7a9a6a');p(x+1,y-1,'#6a8a5a')}
 if(P.f&&P.f.length&&v<2)for(let i=0;i<3+v*2;i++){const x=2+Math.floor(g()*27),y=2+Math.floor(g()*26),c=P.f[i%P.f.length];p(x,y,c);p(x+1,y,c);p(x,y+1,c);p(x+1,y+1,'#fff4b0');p(x,y+2,P.t)}})}
for(let s=0;s<4;s++)for(let v=0;v<4;v++){SP['g'+s+v]=grassT(GP[s],s,v);SP['n'+s+v]=grassT(NPAL[s],s,v+4)}
function waterT(f,deep){return mk(32,32,({r,p})=>{const b=deep?'#2f75a8':'#4f98c4',dk=deep?'#2a6a9c':'#468cb8',l=deep?'#5aa0cc':'#80c2e2';r(0,0,32,32,b);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++)if((x*7+y*13)%23==0)p(x,y,dk);const g=rnd(deep?99:77);
 for(let i=0;i<10;i++){const x0=Math.floor(g()*30),y0=1+Math.floor(g()*30),len=3+Math.floor(g()*4),xx=(x0+f*2)%30;r(xx,y0,len,1,l);if(i%3==0)p(xx+1,y0-1,'#e4f6fd')}})}
for(let f=0;f<3;f++){SP['w'+f]=waterT(f,0);SP['s'+f]=waterT(f,1)}
SP.sand=mk(32,32,({r,p,nz})=>{r(0,0,32,32,'#e8d49c');nz(0,0,32,32,['#d8c286','#f4e6b8','#d8c286'],90,5);p(8,9,'#f0d8d8');p(9,9,'#e8c8c8');p(22,24,'#f4e0e0');r(18,8,2,1,'#a8a090');r(5,22,2,1,'#a8a090')});
SP.rock=mk(32,32,({r,p,el,nz})=>{r(0,0,32,32,'#a89e88');nz(0,0,32,32,['#968c76','#bdb39c'],90,8);[[8,10,4,3],[22,8,3,2],[18,22,5,3],[6,25,3,2]].forEach(([x,y,a,b])=>{el(x,y+1,a,b,'#6f675a');el(x,y,a,b,'#9a917e');el(x-1,y-1,a-1,b-1,'#b8af9a');p(x-a+1,y-1,'#d8d0bc')})});
for(let s=0;s<4;s++){
 const P=GP[s];
 SP['hill'+s]=mk(32,32,({r,p,el,nz})=>{r(0,0,32,32,P.b);nz(0,0,32,32,[P.d,P.l],60,s+30);for(let k=0;k<4;k++)for(let x=0;x<32;x++){const y=5+k*8+Math.round(1.5*Math.sin(x/4+k*1.3));p(x,y,s==3?'#a8b8b2':'#8a7a4a');p(x,y-1,P.l);p(x,y+1,P.d)}el(8,21,3,2,'#8a857a');el(7,20,2,1,'#b8b2a4');el(24,11,2,1,'#8a857a');p(23,10,'#c8c2b4')});
 // shore edges, drawn for the top side and rotated
 const bank=mk(32,32,({r,p})=>{const g=rnd(s+50);for(let x=0;x<32;x++){const lip=2+(g()<.4?1:0)+(g()<.15?1:0);r(x,0,1,lip,P.b);p(x,lip,P.d);r(x,lip+1,1,2,s==3?'#c8c8c0':'#b49a6a');p(x,lip+3,'#8a7448');p(x,lip+4,'rgba(30,60,90,.3)')}
  if(s!=3)for(let i=0;i<4;i++){const x=3+i*8+Math.floor(g()*3);r(x,3,1,5,s==2?'#a08040':'#5f8a3a');p(x,2,s==2?'#c8a050':'#8ab85a');r(x,3,1,2,'#7a4a2a');p(x+2,5,'#5f8a3a');p(x+2,4,'#8ab85a')}});
 const stone=mk(32,32,({r,p})=>{r(0,0,32,1,P.b);r(0,1,32,5,'#b0aa9c');r(0,3,32,1,'#8a8578');for(let x=0;x<32;x+=6){r(x,1,1,2,'#8a8578');r(x+3,4,1,2,'#8a8578')}r(0,1,32,1,'#ccc6b8');r(0,6,32,1,'#6f6a5e');r(0,7,32,1,'rgba(20,50,80,.35)');p(5,2,'#7a9a5a');p(19,5,'#7a9a5a')});
 for(let k=0;k<4;k++){SP['bank'+s+k]=rot(bank,k);SP['stone'+s+k]=rot(stone,k)}}
for(let f=0;f<3;f++){const foam=mk(32,32,({r,p})=>{r(0,0,32,3,'#e8dcae');for(let x=0;x<32;x++){if((x+f*3)%7<5)p(x,3,'#ffffff');if((x+f*5)%9<4)p(x,4,'#d8f0fa');if((x*3+f*4)%11<3)p(x,7,'#bfe4f4')}});for(let k=0;k<4;k++)SP['foam'+f+k]=rot(foam,k)}

// trees as overlays (32x48) so they overlap the tile above
function broad(d,cx,by,sz,s){const{r,p,ci,el}=d;el(cx,by+1,sz+1,2,'rgba(0,0,0,.25)');r(cx-1,by-sz-1,3,sz+2,'#6b4430');r(cx+1,by-sz-1,1,sz+2,'#4a2f22');const L=LEAF[s];
 if(!L){r(cx-4,by-sz-4,1,4,'#5a3d2a');r(cx+3,by-sz-5,1,5,'#5a3d2a');r(cx-3,by-sz-5,3,1,'#5a3d2a');r(cx+1,by-sz-6,3,1,'#5a3d2a');r(cx,by-sz-7,1,6,'#5a3d2a');p(cx-4,by-sz-5,'#fff');p(cx+3,by-sz-6,'#fff');p(cx,by-sz-8,'#fff');return}
 ci(cx,by-sz-3,sz+1,L.d);ci(cx-2,by-sz-5,sz-1,L.m);ci(cx+2,by-sz-4,sz-2,L.m);ci(cx-2,by-sz-6,Math.max(1,sz-3),L.l);p(cx-3,by-sz-8,L.h);p(cx-1,by-sz-7,L.h);p(cx+3,by-sz-6,L.h);if(s==2){p(cx+4,by-1,L.l);p(cx-5,by,L.m)}}
function pine(d,cx,by,sz,s){const{r,p,el}=d;el(cx,by+1,sz,2,'rgba(0,0,0,.25)');r(cx-1,by-3,2,4,'#5a3d22');const P=PINE[s];
 for(let i=0;i<4;i++){const w=sz-i*1.4,y=by-3-i*4;for(let row=0;row<5;row++){const ww=Math.max(0,Math.round(w-row*1.1));r(cx-ww,y-row,ww*2+1,1,row<1?P.d:P.m);p(cx-ww,y-row,P.l)}if(s==3){r(cx-Math.round(w)+1,y-1,3,1,'#fff');p(cx+1,y-4,'#fff')}}p(cx,by-22,P.d)}
function plum(d,cx,by,s){const{r,p,el}=d;el(cx,by+1,6,2,'rgba(0,0,0,.25)');r(cx,by-8,2,9,'#4a2f22');r(cx-3,by-11,4,1,'#4a2f22');r(cx-3,by-14,1,4,'#4a2f22');r(cx+2,by-12,4,1,'#4a2f22');r(cx+5,by-15,1,4,'#4a2f22');r(cx+1,by-16,1,5,'#4a2f22');
 const c=s==0||s==3?['#f4a8c0','#ffffff','#e88aa8']:s==1?['#5aa856','#3d8a45','#86c96a']:['#d0782e','#eaa244','#a8501f'];const g=rnd(cx*3+by);for(let i=0;i<26;i++)p(cx-6+Math.floor(g()*14),by-19+Math.floor(g()*10),c[i%3]);if(s==3){p(cx-3,by-15,'#fff');p(cx+5,by-16,'#fff')}}
for(let s=0;s<4;s++){
 SP['forest'+s+'0']=mk(32,48,d=>{pine(d,8,40,6,s);broad(d,22,36,5,s);pine(d,15,47,5,s)});
 SP['forest'+s+'1']=mk(32,48,d=>{broad(d,9,38,5,s);plum(d,22,40,s);broad(d,16,47,4,s)});
 SP['stump'+s]=mk(32,48,({r,p,el})=>{[[9,38],[22,42],[15,46]].forEach(([x,y])=>{el(x,y+1,3,1,'rgba(0,0,0,.25)');r(x-2,y-2,5,3,'#6b4430');r(x-2,y-3,5,1,'#c8a070');p(x,y-3,'#8a6040')});r(18,34,5,2,'#8a5a32');p(22,34,'#c8a070')});
 SP['mtn'+s+'0']=mk(32,48,({r,p,el})=>{el(16,44,15,3,'rgba(0,0,0,.2)');for(let y=0;y<30;y++){const w=Math.round(y*.52);r(16-w,14+y,w,1,'#a89c88');r(16,14+y,w+1,1,'#7a6e5e')}for(let y=0;y<8;y++){const w=Math.round(y*.52);r(16-w,14+y,w*2+1,1,'#f4f6f8');p(16+w,14+y,'#c8d0d8')}if(s==3)for(let y=8;y<16;y++){const w=Math.round(y*.52);r(16-w,14+y,3,1,'#f4f6f8')}p(10,30,'#5a7a4a');p(22,36,'#5a7a4a');r(5,40,3,2,'#5a8a4a');r(24,39,4,2,'#4a7a3a')},1);
 SP['mtn'+s+'1']=mk(32,48,({r,p,el})=>{el(16,44,15,3,'rgba(0,0,0,.2)');for(let y=0;y<22;y++){const w=Math.round(y*.7);r(10-w,22+y,w,1,'#a89c88');r(10,22+y,w+1,1,'#7a6e5e')}for(let y=0;y<26;y++){const w=Math.round(y*.55);r(21-w,18+y,w,1,'#9a8e7a');r(21,18+y,w+1,1,'#6e6252')}for(let y=0;y<6;y++){const w=Math.round(y*.55);r(21-w,18+y,w*2+1,1,'#f4f6f8')}r(4,41,4,2,'#5a8a4a')},1);
 SP['farm'+s]=mk(32,32,({r,p})=>{const cols=[['#8ccf6a','#a8d878','#7cc05a','#c8d880'],['#5aa848','#7ab858','#4a9a3a','#9ac060'],['#d8b850','#c8a040','#e0c868','#b89a38'],['#c8c0b0','#d8d4c8','#b8b0a0','#e4e2da']][s];
  [[0,0],[16,0],[0,16],[16,16]].forEach(([x,y],i)=>{r(x,y,16,16,cols[i]);for(let yy=y+2;yy<y+16;yy+=3)r(x+1,yy,14,1,'rgba(0,0,0,.12)')});r(15,0,2,32,'#8a7a4a');r(0,15,32,2,'#8a7a4a');r(15,0,1,32,'#a89860')})}

// bridges (horizontal and vertical stone bridges)
SP.bridgeH=mk(32,32,({r,p})=>{r(0,8,32,16,'#b0aa9c');for(let x=0;x<32;x+=4)r(x,8,1,16,'#9a9488');r(0,8,32,1,'#ccc6b8');r(0,23,32,2,'#6f6a5e');r(0,5,32,3,'#8a8578');r(0,5,32,1,'#d8d2c4');r(0,25,32,3,'#8a8578');for(let x=1;x<32;x+=6){r(x,3,2,3,'#c8c2b4');r(x,24,2,3,'#c8c2b4')}},1);
SP.bridgeV=mk(32,32,({r,p})=>{r(8,0,16,32,'#b0aa9c');for(let y=0;y<32;y+=4)r(8,y,16,1,'#9a9488');r(5,0,3,32,'#8a8578');r(24,0,3,32,'#8a8578');r(5,0,1,32,'#d8d2c4');for(let y=1;y<32;y+=6){r(4,y,3,2,'#c8c2b4');r(25,y,3,2,'#c8c2b4')}},1);
SP.road=mk(32,32,({r,p,nz})=>{r(0,0,32,32,'#b9ab8e');const g=rnd(3);for(let y=0;y<32;y+=8)for(let x=((y/8)%2)*5-5;x<32;x+=10){const w=7+Math.floor(g()*3),h=6;r(x+1,y+1,w,h,['#c9bc9f','#c2b496','#d0c4a8'][Math.floor(g()*3)]);r(x+1,y+h,w,1,'#a39577');p(x+2,y+2,'#ddd2b8')}nz(0,0,32,32,['#8f8269'],20,9)});

// ---------- buildings: 32x48, the tile is the bottom 32 rows ----------
const BLD={};
BLD.plot=mk(32,48,({r,p,nz})=>{r(3,22,26,22,'#c9b48a');nz(3,22,26,22,['#b8a274','#d8c49a'],60,4);[[3,22],[28,22],[3,43],[28,43]].forEach(([x,y])=>{r(x,y-4,2,5,'#6b4430');p(x,y-4,'#a07a50')});r(5,20,22,1,'#e8d08a');r(17,35,10,3,'#c08a4a');r(17,35,10,1,'#d8a868');p(18,36,'#8a5a32');p(22,36,'#8a5a32');r(6,37,6,4,'#a5503a');r(6,37,6,1,'#c06a48')},1);
BLD.site=mk(32,48,({r,p})=>{r(3,24,26,20,'#c9b48a');for(const x of[4,15,26]){r(x,14,2,30,'#a5703f');p(x,14,'#c8a070')}for(const y of[16,26,36]){r(3,y,26,2,'#8a5a32');r(3,y,26,1,'#b8864a')}r(6,40,8,3,'#a8a294');r(18,39,8,4,'#c08a4a')},1);
const PSTATE={grow:'#8cc7b8',ripe:'#d8b850',fallow:'#9ab0a0',frozen:'#d8e8ec'};
// rice paddies: earthen bunds with grass, flooded water catching the sky, rows of rice clumps (tufts of three blades)
for(const st in PSTATE)for(let s=0;s<4;s++)BLD['pd_'+st+s]=mk(32,48,({r,p})=>{const P=GP[s];const wc=PSTATE[st];
 r(0,16,32,32,'#8a6a46');r(0,16,32,1,'#a8885a');r(0,31,32,2,'#8a6a46');r(0,31,32,1,'#a8885a');for(let x=1;x<32;x+=4){p(x,16,P.l);p(x+2,31,P.l)}r(0,16,1,32,'#7a5a3a');r(31,16,1,32,'#6a4a30');
 for(const y0 of[18,34]){r(1,y0,30,12,wc);if(st!='ripe'&&st!='fallow'){r(3,y0+1,12,1,'#d4f0ea');r(17,y0+3,9,1,'#c4e8e0');r(5,y0+8,7,1,'#b4dcd2');p(26,y0+9,'#ffffff')}
  for(let y=y0+2;y<y0+11;y+=3)for(let x=3+((y>>1)%2);x<30;x+=4){if(st=='grow'){p(x,y+1,'#2f7a38');p(x-1,y,'#4fae4a');p(x,y-1,'#7ad06a');p(x+1,y,'#3f9a45');p(x,y+2,'rgba(40,80,70,.35)')}
   else if(st=='ripe'){p(x,y+1,'#9a7a28');p(x-1,y,'#d8b040');p(x,y-1,'#f4d870');p(x+1,y,'#c89a30');p(x+1,y-1,'#fae890')}
   else if(st=='fallow'){p(x,y+1,'#b8a060');p(x+1,y+1,'#a08850')}else if((x+y)%5==0){p(x,y,'#ffffff');p(x+1,y,'#eef8fc')}}}},0);
// tea terraces: clipped round bushes in rows, lit leaves on top, a trodden path between
for(let s=0;s<4;s++)BLD['tea'+s]=mk(32,48,({r,p,el})=>{const L=s==3?{d:'#2a5a38',m:'#3a6e46',l:'#e8f0f0',h:'#ffffff'}:s==2?{d:'#3a6a30',m:'#5a8a3a',l:'#9ab858',h:'#c8d878'}:{d:'#22602f',m:'#3a8a44',l:'#6cbc58',h:'#a8e07a'};
 for(const y of[21,29,37,45]){r(0,y+2,32,2,'rgba(120,90,50,.35)')}
 for(const y of[20,28,36,44])for(let cx=4;cx<32;cx+=8){el(cx,y+3,4,1,'rgba(0,0,0,.22)');el(cx,y,4,3,L.d);el(cx,y-1,3,2,L.m);p(cx-2,y-2,L.l);p(cx,y-3,L.l);p(cx+1,y-2,L.h);p(cx+2,y-1,L.l);if(s==1){p(cx-1,y-3,'#f8f8e8')}}},1);
BLD.salt=mk(32,48,({r,p,nz})=>{r(0,16,32,32,'#e0cc94');[[1,18],[17,18],[1,32],[17,32]].forEach(([x,y],i)=>{r(x,y,14,12,'#a8986a');r(x+1,y+1,12,10,['#d6eaf0','#e8f2f4','#cfe4ec','#f0f6f8'][i]);nz(x+1,y+1,12,10,['#ffffff','#ffffff','#b8d8e4'],18,i+3)});
 for(let i=0;i<4;i++)r(26-i,42-i*2,2+i*2,2,i<2?'#f4f4f0':'#ffffff');r(24,44,8,1,'#d8d8d0');r(10,26,4,6,'#3b5590');r(9,25,6,1,'#d8c38a');r(10,24,4,1,'#e8d49a');r(11,25,2,2,'#f0c8a0');r(14,26,1,8,'#8a5a32');r(13,33,4,1,'#8a5a32')},1);

// item icons (8x8) shown in piles and on porters
const ITEM={};
// v1.42: these goods' pictures come from the supplied resource sheets (src/q3/atlas.js); blanks keep their keys
for(const k of['logs','tiles','stone','clay','water','rice','leaves','fish','game','flour','buns','bows','spears','armour','hide','stock','copper','iron','gold','tea','mulb','cocoon','planks','silk','porcelain','salt','wine','arom','jade','silver','herbs','wheat','soy','greens','lotus','pepper','arms','paper','books','barge','cart','horse'])ITEM[k]=mk(12,12,()=>{});

// walkers: little townsfolk, porters with shoulder poles, soldiers
const WALK={};
const ROBES=['#3b5590','#2f4a6e','#e8e0cc','#b8342a','#4f7a52','#8a5a32','#6a4a7a'];
function walker(robe,hat,f,kind){return mk(12,16,({r,p})=>{const lx=f?1:0;r(3+lx,12,2,3,'#3a2a20');r(7-lx,12,2,3,'#3a2a20');r(2,6,8,7,robe);r(5,6,2,7,'rgba(255,255,255,.18)');r(3,2,6,4,'#f0c8a0');r(3,1,6,2,'#2a1a10');p(4,4,'#2a1a10');p(7,4,'#2a1a10');
 if(hat==1){r(1,1,10,1,'#d8c38a');r(3,0,6,1,'#e8d49a')}if(hat==2){r(3,0,6,2,'#1d1d1d')}if(kind=='porter'){r(0,6,12,1,'#8a5a32')}if(kind=='soldier'){r(2,6,8,3,'#9aa0a6');r(3,0,6,2,'#7a7f86');p(5,0,'#c2412d');r(10,0,1,14,'#6b4430');p(10,0,'#c8ccd0')}},1)}
ROBES.forEach((c,i)=>{for(let f=0;f<2;f++){WALK['p'+i+f]=walker(c,i%3,f,'porter');WALK['w'+i+f]=walker(c,i%3,f)}});
for(let f=0;f<2;f++)WALK['sold'+f]=walker('#8a3a26',0,f,'soldier');

// portraits and hero
function person(robe,trim,hat){return mk(16,24,({r,p})=>{r(4,22,8,1,'rgba(0,0,0,.25)');r(5,12,6,10,robe);r(4,14,1,6,robe);r(11,14,1,6,robe);r(7,12,2,10,trim);r(5,17,6,1,trim);r(6,7,4,5,'#f0c8a0');r(6,7,4,1,'#2a1a10');p(7,9,'#2a1a10');p(9,9,'#2a1a10');p(8,11,'#c89878');r(4,21,3,1,'#2a1a10');r(9,21,3,1,'#2a1a10');hat(r)},1)}
SP.pc_wen=person('#3b5590','#f1e9d6',r=>{r(5,5,6,3,'#1d1d1d');r(2,6,3,1,'#1d1d1d');r(11,6,3,1,'#1d1d1d');r(12,13,2,5,'#f4ecd0')});
SP.pc_wu=person('#8a3a26','#9aa0a6',r=>{r(5,4,6,3,'#7a7f86');r(7,2,2,2,'#c2412d');r(4,11,8,3,'#9aa0a6');r(13,2,1,20,'#6b4430');r(12,1,3,2,'#c8ccd0')});
SP.pc_fu=person('#8a5a32','#e0a63a',r=>{r(5,5,6,2,'#3a2a20');r(6,4,4,1,'#3a2a20');r(11,15,3,3,'#e0a63a');r(12,16,1,1,'#8a5a32')});

// boats
SP.boat=mk(24,12,({r,p})=>{r(1,7,22,3,'#7a5230');r(3,10,18,1,'#5a3d22');r(0,6,2,2,'#7a5230');r(22,6,2,2,'#7a5230');r(7,2,9,5,'#e8d08a');r(7,2,9,1,'#c9a257');for(let x=8;x<16;x+=2)p(x,4,'#c9a257');r(18,3,2,4,'#3b5590');r(18,1,2,2,'#f0c8a0');r(17,0,4,1,'#d8c38a');r(21,0,1,10,'#8a6a48')},1);
SP.junk=mk(36,34,({r,p})=>{r(2,26,32,5,'#6b4430');r(2,26,32,1,'#8a5a32');r(28,22,6,4,'#6b4430');r(0,24,4,3,'#6b4430');r(4,31,26,1,'#4a2f22');r(11,3,1,23,'#4a2f22');r(23,7,1,19,'#4a2f22');r(5,3,12,20,'#c45a32');for(let y=5;y<23;y+=3)r(5,y,12,1,'#8a3a20');r(18,7,11,16,'#c45a32');for(let y=9;y<23;y+=3)r(18,y,11,1,'#8a3a20');r(30,20,4,2,'#c2412d')},1);

// realm sprites
function city(o){return mk(64,80,d=>{const{r,p}=d;d.sh(32,76,31,4);const wc=o.jin?'#8a857a':'#a8a294';r(2,26,60,48,wc);r(6,30,52,40,'#c9b48a');for(let x=2;x<62;x+=4)r(x,24,2,2,wc);r(2,26,60,1,'#d0cabc');r(2,72,60,2,'#7f7a6e');
 const P=o.jin?ROOF.dark:ROOF.grey;for(const[x,y]of[[9,36],[22,36],[40,38],[10,52],[24,54],[44,54]]){d.wall(x,y+4,11,6);d.roof(x,y,11,4,P)}
 if(o.palace){r(18,42,28,8,'#b8342a');d.roof(16,32,32,9,ROOF.gold)}if(o.pagoda){for(let i=0;i<4;i++){const w=8-i*2;r(50-w/2,40-i*6,w,5,'#b8342a');r(50-w/2-2,39-i*6,w+4,1,'#3b434b')}r(49,12,2,4,'#e0a63a')}
 r(28,64,8,10,'#3b2a20');d.wall(24,58,16,6);d.roof(23,52,18,6,P);for(const x of[0,56]){r(x,20,8,10,wc);d.roof(x,16,8,4,P)}
 if(o.mast){r(58,2,2,40,'#4a2f22');r(51,4,7,14,'#c45a32');for(let y=6;y<18;y+=3)r(51,y,7,1,'#8a3a20')}
 if(o.jin){for(const x of[8,52]){r(x,8,1,16,'#3a2a20');r(x+1,8,6,5,'#1d1d1d');r(x+2,10,4,1,'#e8e0cc')}}},1)}
// villages and hamlets: no walls, a few houses and fields (Alvin: not every place is a rich city)
function vill(o){return mk(o.w,o.h,d=>{const{r,p}=d;d.sh(o.w/2,o.h-4,o.w/2-2,3);
 for(let x=2;x<o.w-2;x+=3){r(x,o.h-9,1,4,'#7a5a3a')}r(2,o.h-8,o.w-4,1,'#8a6a48');// a low fence
 if(o.field){for(let y=o.h-20;y<o.h-10;y+=2)r(o.w-16,y,13,1,y%4?'#7aa04a':'#5f8a3a')}
 if(o.tree){r(4,o.h-26,2,8,'#5a3d22');r(0,o.h-36,11,11,'#3e7d3a');r(2,o.h-38,7,3,'#5aa04a')}
 for(const[x,y,w,P]of o.h1){d.wall(x,y+5,w,7);d.roof(x-1,y,w+2,6,ROOF[P])}},1)}
SP.c_village=vill({w:56,h:48,tree:1,field:1,h1:[[14,14,12,'grey'],[30,10,12,'thatch'],[8,28,11,'thatch'],[24,26,13,'grey'],[40,24,10,'thatch']]});
SP.c_hamlet=vill({w:40,h:36,tree:1,h1:[[12,10,11,'thatch'],[22,18,12,'thatch']]});
SP.c_linan=city({palace:1,pagoda:1});SP.c_kaifeng=city({palace:1});SP.c_port=city({mast:1});SP.c_town=city({pagoda:1});SP.c_home=city({});
SP.tiger=mk(26,16,({r,p})=>{r(4,6,16,6,'#e08a2a');for(let x=6;x<19;x+=3)r(x,6,1,6,'#2a1a10');r(18,3,6,6,'#e08a2a');p(20,5,'#2a1a10');p(22,5,'#2a1a10');r(19,7,4,2,'#f4f0e0');r(5,12,2,3,'#c87020');r(16,12,2,3,'#c87020');r(0,5,5,1,'#e08a2a')},1);
SP.wolf=mk(24,16,({r,p})=>{r(4,7,14,5,'#8a8a8a');r(4,7,14,1,'#a8a8a8');r(16,4,6,5,'#8a8a8a');p(18,5,'#2a1a10');r(21,6,3,2,'#7a7a7a');p(17,3,'#8a8a8a');p(20,3,'#8a8a8a');r(5,12,2,3,'#6a6a6a');r(15,12,2,3,'#6a6a6a');r(0,6,5,2,'#9a9a9a')},1);
SP.bandit=mk(16,24,({r,p})=>{r(4,22,8,1,'rgba(0,0,0,.25)');r(5,12,6,9,'#3a3a3a');r(6,7,4,5,'#e0b890');r(5,6,6,2,'#1d1d1d');r(5,9,6,1,'#5a2a2a');r(11,10,1,9,'#c8ccd0');r(5,21,2,2,'#2a1a10');r(9,21,2,2,'#2a1a10')},1);
SP.jin=mk(28,26,({r,p})=>{r(4,13,16,6,'#4a3020');r(18,9,5,7,'#4a3020');r(5,19,2,6,'#3a2418');r(16,19,2,6,'#3a2418');r(9,4,6,10,'#3b3b3b');r(8,2,8,3,'#8a6a48');r(10,5,4,3,'#e0b890');r(6,0,1,15,'#3a2a20');r(1,0,5,4,'#1d1d1d');r(0,13,4,2,'#2a1a10')},1);
SP.lair_b=mk(32,48,({r,p})=>{for(let x=2;x<30;x+=3){r(x,22,2,20,'#8a5a32');p(x,21,'#a5703f')}r(12,32,8,10,'#2a1a10');r(15,12,1,12,'#5a3d22');r(16,12,7,5,'#1d1d1d');p(18,14,'#c2412d')},1);
SP.lair_t=mk(32,48,({r,p,el})=>{el(16,34,14,12,'#6e6252');el(16,33,12,10,'#8a7e6a');el(16,38,6,5,'#1d1612');p(13,37,'#f0c040');p(18,37,'#f0c040');r(4,42,3,2,'#e8e0d0');r(24,43,3,1,'#e8e0d0')},1);
SP.flag=mk(12,20,({r,p})=>{r(1,0,1,20,'#4a2f22');r(2,1,9,6,'#c2412d');r(2,1,9,1,'#e0a63a');p(6,3,'#e0a63a')},1);
SP.camp=mk(32,48,({r,p})=>{for(const x of[3,17]){for(let i=0;i<10;i++)r(x+6-i*.6,30+i,i*1.2+1,1,'#d8c8a8');r(x+5,36,3,4,'#3a2a20')}r(14,18,1,14,'#3a2a20');r(15,18,6,4,'#1d1d1d')},1);

// ---------- enterable halls: an interior layer and a roof layer that fades when you walk in ----------
// v1.40-1.42: every hall's interior (src/q2/atlas.js) and roof (src/q3/atlas.js) come from the supplied art.
// These are sized blanks for it to fill.
export const HALLDEF={};const BIGC={};
// a hall at another footprint (older saves keep their buildings' sizes): build its textures on demand
export function bigAt(k,w,h){const id=k+'_'+w+'x'+h;if(BIGC[id])return BIGC[id];const o=HALLDEF[k];if(!o)return null;return BIGC[id]=hallGen(w,h)}
function hall(k,w,h){HALLDEF[k]={};return hallGen(w,h)}
function hallGen(w,h){const W=w*32,H=h*32,HT=H+28;return{inner:mk(W,H,()=>{}),roof:mk(W+8,HT,()=>{}),W,H,HT}}
const BIG={};
BIG.yamen=hall('yamen',5,4);
BIG.teahouse=hall('teahouse',4,4);
BIG.jiulou=hall('jiulou',4,4);
BIG.qinglou=hall('qinglou',4,4);
BIG.den=hall('den',4,4);
BIG.warehouse=hall('warehouse',4,4);
BIG.escort=hall('escort',4,4);
BIG.garrison=hall('garrison',4,4);
BIG.wuguan=hall('wuguan',4,4);
BIG.manor1=hall('manor1',5,4);
BIG.manor2=hall('manor2',5,4);
BIG.manor3=hall('manor3',5,4);
BIG.manor=BIG.manor1;
// people inside halls are full-size townsfolk placed by the town scene: [kind, x, feet y] relative to the hall
export const INFOLK={garrison:[['soldier',46,58],['soldier',70,58],['soldier',94,58],['soldier_nw',58,104],['soldier_nw',82,104],['escort',112,52]],wuguan:[['disciple',50,66],['disciple2',78,66],['disciple',50,100],['disciple2',78,100],['master',100,40]],jiulou:[['vendor',20,32],['folk1',40,52],['folk5',80,52],['folk2',30,82]],qinglou:[['singer',50,60],['singer2',40,30],['singer3',80,74],['folk0',24,60],['folk4',100,62]],yamen:[['soldier',60,64],['soldier',100,64]],teahouse:[['vendor',18,32],['folk0',14,50],['folk4',44,78],['folk6',54,48],['folk3',86,78]]};
BIG.shopf=hall('shopf',3,3);
INFOLK.shopf=[['vendor',19,45]];

// a good's name with its little picture, for lists in the side panel and dialogs
// v1.42: a good's picture is the game's own texture (the supplied resource sheets), falling back to the small drawn icon
export function itemImg(g){const gm=typeof window!='undefined'&&window.game;return gm&&gm.textures&&gm.textures.exists('i_'+g)?gm.textures.get('i_'+g).getSourceImage():ITEM[g]}
const GIC={};export function gIcon(g){if(GIC[g]!=null)return GIC[g];const live=typeof window!='undefined'&&window.game&&window.game.textures&&window.game.textures.exists('i_'+g),c=itemImg(g);const u=c?c.toDataURL():'';if(live)GIC[g]=u;return u}
export function gName(g,name){const u=gIcon(g);return u?`<span class="gi"><img src="${u}" alt="">${name}</span>`:name}
export{T,OUT,SP,BLD,ITEM,WALK,ROBES,BIG,seasonOf,mk,rnd,GP};

