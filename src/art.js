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
function mirror(c){const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const x=m.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return m}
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
BLD.h1=mk(32,48,d=>{const{r,p}=d;d.sh();d.wall(5,28,22,16,'#dcc79c','#c2ab80');r(5,28,1,13,'#6b4430');r(26,28,1,13,'#6b4430');r(16,28,1,13,'#6b4430');r(5,34,22,1,'#6b4430');r(10,33,5,11,'#4a2f22');r(11,34,3,10,'#7a5233');p(13,39,'#e0a63a');d.win(19,30,5,5);d.thatch(3,18,26,11);r(0,40,5,1,'#8a5a32');r(1,38,1,6,'#6b4430');r(4,38,1,6,'#6b4430');r(27,40,5,4,'#6b4430');for(let x=27;x<32;x+=2)p(x,40,'#5aa856');p(28,42,'#e86a5a');r(23,36,1,5,'#d84a3a');p(23,35,'#4a8a3a')},1);
BLD.h2=mk(32,48,d=>{const{r,p}=d;d.sh();d.wall(4,30,24,14);d.pil(4,30,14);d.pil(26,30,14);d.door(13,34,6,10);d.win(7,33,5,6);d.win(20,33,5,6);d.roof(3,22,26,8,ROOF.grey);d.lant(10,30);d.lant(20,30);r(12,44,8,1,'#c8c2b4');d.pot(27,39)},1);
BLD.h3=mk(32,48,d=>{const{r,p}=d;d.sh(16,45,15,3);d.wall(3,34,26,10);d.pil(3,34,10);d.pil(10,34,10);d.pil(20,34,10);d.pil(27,34,10);d.door(13,36,6,8);d.win(5,37,4,5);d.win(22,37,4,5);d.roof(2,29,28,5,ROOF.dark);d.wall(7,19,18,10);d.pil(7,19,10);d.pil(23,19,10);d.win(10,21,4,5);d.win(18,21,4,5);r(6,27,20,1,'#8a2420');for(let x=7;x<26;x+=3)r(x,25,1,2,'#8a2420');r(6,25,20,1,'#b8342a');d.roof(5,10,22,9,ROOF.dark);d.lant(4,34);d.lant(25,34);r(14,8,4,1,'#e0a63a')},1);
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
BLD.woodcut=mk(32,48,d=>{const{r,p}=d;d.sh();d.brick(4,30,18,14,'#8a5a32','#6b4430');for(let y=31;y<44;y+=3)r(4,y,18,1,'#a5703f');r(10,35,5,9,'#4a2f22');d.thatch(2,22,22,8);r(24,38,8,6,'#a5703f');for(const[x,y]of[[25,39],[28,39],[26,42],[29,42]]){r(x,y,3,3,'#c8a070');p(x+1,y+1,'#8a6040')}r(23,32,1,6,'#6b4430');r(22,31,3,2,'#c8ccd0')},1);
BLD.quarry=mk(32,48,({r,p,el})=>{el(16,30,15,12,'#8a857a');el(15,28,13,10,'#a8a294');el(13,25,9,6,'#c0baac');for(let x=4;x<28;x+=5)r(x,24+(x%3),3,1,'#7a756a');r(3,38,8,6,'#c8c2b4');r(3,38,8,1,'#e0dacc');r(12,40,6,4,'#c8c2b4');r(12,40,6,1,'#e0dacc');r(21,38,4,7,'#3b5590');r(21,36,4,2,'#f0c8a0');r(25,33,1,6,'#6b4430');r(24,33,3,1,'#9aa0a6')},1);
BLD.clay=mk(32,48,({r,p,el})=>{el(14,34,12,7,'#7a5a3a');el(14,33,10,5,'#a0784a');el(14,34,7,3,'#6aa0b8');p(10,33,'#a8d0e0');el(26,40,5,4,'#b8784a');el(25,38,3,2,'#d0905a');r(4,40,5,4,'#3b5590');r(4,38,5,2,'#f0c8a0');r(9,36,1,8,'#6b4430');r(8,43,3,1,'#9aa0a6')},1);
BLD.well=mk(32,48,d=>{const{r,p,el}=d;d.sh(16,44,10,2);el(16,38,8,5,'#8a857a');el(16,37,8,4,'#a8a294');el(16,36,6,3,'#2f5f7a');r(8,24,2,14,'#6b4430');r(22,24,2,14,'#6b4430');d.roof(6,18,20,6,ROOF.grey);r(10,27,12,1,'#4a2f22');r(15,28,1,6,'#d8c38a');r(13,33,5,4,'#8a5a32');r(13,33,5,1,'#a5703f');r(24,40,4,4,'#3b5590');r(23,38,6,2,'#f0c8a0')},1);
function field(crop){return mk(32,32,d=>{const{r,p,ci,el}=d;r(1,3,30,28,'#7a5a3a');r(1,3,30,1,'#9a7650');for(let y=6;y<30;y+=5){r(2,y,28,1,'#5f4430');r(2,y+1,28,1,'#8a6a48')}
 for(let y=5;y<30;y+=5)for(let x=4;x<30;x+=4){const j=(x*7+y*3)%3;
  if(crop=='wheat'){r(x,y-4,1,4,'#b8963a');p(x-1,y-5,'#e8c860');p(x,y-6,'#e8c860');p(x+1,y-5,'#d8b048');if(j)p(x+1,y-3,'#c8a040')}
  else if(crop=='soy'){ci(x,y-2,2,'#4f8a42');p(x-1,y-3,'#7ab858');p(x+1,y-1,'#d8c070')}
  else if(crop=='greens'){el(x,y-1,2,1,'#3d803a');p(x,y-2,'#86c96a');p(x-1,y-1,'#5ea34a');if(j==2)p(x+1,y-2,'#e8e8d0')}
  else if(crop=='pepper'){ci(x,y-3,2,'#2f6e36');p(x-1,y-4,'#4c9442');p(x+1,y-2,'#c2412d');p(x,y-4,'#a8352a')}}
 if(crop=='lotus'){r(1,3,30,28,'#4f8ab0');r(2,4,28,26,'#5f9ac4');for(let i=0;i<12;i++){const x=4+(i*11)%24,y=6+(i*7)%22;el(x,y,3,2,'#3d803a');p(x-1,y-1,'#6ab85a');if(i%4==0){p(x+1,y-2,'#f0a0b0');p(x+2,y-3,'#e87890')}}r(1,3,30,1,'#8a6a48');r(1,30,30,1,'#8a6a48')}},1)}
for(const k of['wheat','soy','greens','lotus','pepper'])BLD[k]=field(k);
BLD.mulberry=mk(32,48,d=>{const{r,p,ci,el}=d;for(const[x,y]of[[7,30],[20,28],[13,42],[26,42]]){el(x,y+1,5,2,'rgba(0,0,0,.25)');r(x-1,y-5,2,6,'#6b4430');ci(x,y-8,5,'#2f7a3e');ci(x-1,y-9,4,'#4f9a52');p(x-2,y-11,'#86c96a');p(x+2,y-7,'#5a2050');p(x-3,y-6,'#5a2050')}},1);
BLD.saw=mk(32,48,d=>{const{r,p}=d;d.sh();for(const x of[3,27])r(x,26,2,18,'#6b4430');d.roof(2,20,28,7,ROOF.brown);r(6,36,20,3,'#a5703f');r(6,36,20,1,'#c8a070');r(8,39,1,5,'#6b4430');r(23,39,1,5,'#6b4430');r(15,30,1,6,'#9aa0a6');r(13,30,5,1,'#6b4430');for(let i=0;i<3;i++){r(4,41-i*2+2,10,2,'#d0a060');r(4,41-i*2+2,10,1,'#e8c080')}r(19,38,4,6,'#3b5590');r(19,36,4,2,'#f0c8a0')},1);
BLD.worm=mk(32,48,d=>{const{r,p}=d;d.sh();d.wall(3,28,26,16,'#e6dcc2');r(6,31,20,10,'#5a4630');for(let y=32;y<41;y+=3){r(7,y,18,2,'#c8b078');for(let x=8;x<25;x+=3)p(x,y,'#f4f4ec')}d.roof(2,20,28,8,ROOF.thatch);r(13,41,6,3,'#4a2f22')},1);
BLD.silk=mk(32,48,d=>{const{r,p,ci}=d;d.sh();d.wall(2,30,20,14);r(6,33,12,9,'#3b2a20');r(7,35,10,1,'#b8864a');r(7,35,1,6,'#b8864a');r(16,35,1,6,'#b8864a');for(let x=8;x<16;x++)r(x,36,1,4,['#c8324a','#e8c040','#3a6ab0'][x%3]);d.roof(3,22,20,8,ROOF.brown);r(26,34,2,10,'#6b4430');ci(26,28,6,'#2f7a3e');ci(25,26,3,'#5aa856');p(23,27,'#5a2050');r(20,38,12,1,'#6b4430');r(21,39,2,4,'#c8324a');r(24,39,2,4,'#e8c040');r(27,39,2,4,'#3a6ab0');r(30,39,1,4,'#f4f4ec')},1);
for(let f=0;f<3;f++){
 BLD['kiln'+f]=mk(32,48,d=>{const{r,p,ci}=d;d.sh(16,45,15,3);d.brick(2,34,24,9,'#a5503a','#7a3a26');d.brick(8,31,18,3,'#b55e40','#8a4a30');d.brick(14,28,12,3,'#b55e40','#8a4a30');d.brick(20,25,6,3,'#b55e40','#8a4a30');for(const x of[5,11,17]){r(x,37,3,3,'#2a1a10');p(x+1,38,f==1?'#f8c040':'#f08a2a');p(x+1+(f%2),39,'#f8c040')}r(24,16,4,9,'#7a3a26');r(24,16,4,1,'#9a5a40');ci(26+f,12-f*2,2,'rgba(220,220,220,.85)');ci(27-f,7-f,3,'rgba(235,235,235,.6)');r(27,40,5,4,'#8a5a32');p(28,41,'#c8a070');p(30,42,'#c8a070');for(const x of[2,6]){r(x,42,3,3,'#8fc0a6');p(x+1,41,'#8fc0a6');p(x,42,'#c4e2d2')}},1);
 BLD['teawk'+f]=mk(32,48,d=>{const{r,p,ci,el}=d;d.sh();for(const x of[3,27])r(x,26,2,18,'#6b4430');d.roof(2,20,28,7,ROOF.thatch);for(const x of[9,21]){r(x-5,38,10,5,'#8a857a');el(x,38,4,1,'#3a3a3a');p(x-2,42,f?'#f8c040':'#f08a2a');p(x+1,42,'#f08a2a');ci(x+f-1,33-f,1,'rgba(230,230,230,.7)')}r(13,36,4,6,'#3b5590');r(13,34,4,2,'#f0c8a0');r(22,31,6,3,'#a5703f')},1);
 BLD['brew'+f]=mk(32,48,d=>{const{r,p,el}=d;d.sh();d.wall(3,28,26,16,'#e6dcc2');d.door(13,34,6,10,'#7a5233');d.roof(2,20,28,8,ROOF.grey);r(23,30,4,6,'#e0a63a');r(23,30,4,1,'#c2412d');for(const x of[1,7,25]){el(x+2,42,3,3,'#6b4430');el(x+2,41,3,2,'#8a5a32');r(x+1,38,3,1,'#c2412d')}if(f)p(28,24,'rgba(220,220,220,.8)')},1);
 BLD['saltw'+f]=mk(32,48,d=>{const{r,p,el,ci}=d;r(0,30,32,18,'#e0cc94');for(const x of[8,23]){r(x-6,36,12,6,'#8a857a');el(x,36,5,2,'#5a5a58');el(x,36,4,1,'#e8eef0');p(x-2,41,f?'#f8c040':'#f08a2a');p(x+2,41,'#f08a2a');ci(x+f,30-f*2,2,'rgba(240,240,240,.7)')}r(1,26,6,6,'#8a5a32');for(let i=0;i<3;i++)r(26-i,46-i*2,3+i*2,2,'#ffffff')},1)}
BLD.granary=mk(32,48,d=>{const{r,p}=d;d.sh();for(const x of[7,15,23])r(x,38,2,6,'#5a3d22');r(5,36,22,2,'#8a5a32');r(6,24,20,12,'#d0aa6a');for(let x=7;x<26;x+=3)r(x,24,1,12,'#b08a50');r(22,24,4,12,'#b8925a');r(14,28,4,8,'#6b4430');for(let i=0;i<10;i++){const w=4+i*2;r(16-w/2,13+i,w,1,i%2?'#8a7550':'#9c8760')}r(4,23,24,1,'#6a5838')},1);
BLD.warehouse=mk(32,48,d=>{const{r,p}=d;d.sh(16,45,15,3);r(1,34,30,11,'#c9b48a');r(1,34,30,1,'#a89870');d.wall(3,16,26,14,'#e6dcc2');d.door(11,20,10,10,'#7a5233');d.roof(2,9,28,8,ROOF.grey);for(const x of[1,30])r(x,30,1,15,'#8a7a5a')},1);
BLD.yamen=mk(32,48,d=>{const{r,p}=d;d.sh(16,45,15,3);r(1,34,30,11,'#c9b48a');d.wall(2,17,28,14);d.pil(2,17,14);d.pil(9,17,14);d.pil(21,17,14);d.pil(28,17,14);d.door(12,21,8,10);d.roof(1,9,30,8,ROOF.dark);r(12,17,8,3,'#1d1d1d');p(14,18,'#e0a63a');p(17,18,'#e0a63a');r(24,36,5,5,'#b8342a');r(24,36,5,1,'#d8564a');r(25,35,3,1,'#6b4430');r(3,30,1,8,'#5a3d22');r(4,30,4,3,'#c2412d')},1);
BLD.market=mk(32,48,d=>{const{r,p,ci}=d;r(1,30,30,15,'#c9b48a');for(let x=2;x<30;x+=5)r(x,31+(x%2)*6,4,1,'#b8a274');r(2,30,1,10,'#6b4430');r(13,30,1,10,'#6b4430');r(1,27,14,4,'#c2412d');for(let x=2;x<15;x+=3)r(x,27,1,4,'#f3e4c4');for(let x=1;x<15;x+=2)p(x,31,'#c2412d');r(2,36,12,4,'#8a5a32');r(2,36,12,1,'#a5703f');ci(4,35,1,'#5aa856');ci(7,35,1,'#86c96a');r(10,35,3,1,'#c8d0d8');
 r(18,34,1,10,'#6b4430');r(29,34,1,10,'#6b4430');r(17,31,14,4,'#3a6ab0');for(let x=18;x<31;x+=3)r(x,31,1,4,'#f3e4c4');r(18,40,12,4,'#8a5a32');r(19,38,3,2,'#c8324a');r(23,38,3,2,'#e8c040');r(27,38,2,2,'#f4f4f4');r(29,12,1,18,'#5a3d22');r(25,13,4,9,'#c2412d');p(26,15,'#e0a63a');p(27,17,'#e0a63a');p(26,19,'#e0a63a');r(14,35,4,6,'#5a7a52');r(14,33,4,2,'#f0c8a0')},1);
BLD.temple=mk(32,48,d=>{const{r,p}=d;d.sh(16,45,13,3);r(6,41,20,4,'#a8a294');r(6,41,20,1,'#c8c2b4');const W=[16,14,12,10,8];for(let i=0;i<5;i++){const w=W[i],y=35-i*6,x=16-w/2;r(x,y,w,6,'#b8342a');r(x+w-2,y,2,6,'#8a2420');if(i==0)r(14,37,4,4,'#2a1a10');else{p(15,y+2,'#2a1a10');p(16,y+2,'#2a1a10')}r(x-3,y-1,w+6,2,'#3b434b');r(x-2,y-1,w+4,1,'#5d6873');p(x-4,y-2,'#3b434b');p(x+w+3,y-2,'#3b434b');p(x-3,y+1,'#e0a63a');p(x+w+2,y+1,'#e0a63a')}r(15,3,2,7,'#e0a63a');r(14,6,4,1,'#c88a20');r(14,8,4,1,'#c88a20')},1);
BLD.garrison=mk(32,48,d=>{const{r,p}=d;d.sh(16,45,15,3);r(0,32,32,12,'#b8a27a');for(let y=34;y<44;y+=3)r(0,y,32,1,'#9c8a64');for(let x=0;x<32;x+=5)r(x,30,3,2,'#b8a27a');r(12,35,8,9,'#3b2a20');p(12,35,'#b8a27a');p(19,35,'#b8a27a');d.wall(10,23,12,7,'#c9b48a','#b0a074');d.roof(9,17,14,6,ROOF.dark);for(const x of[3,28]){r(x,16,1,16,'#5a3d22');r(x==3?4:23,16,5,4,'#c2412d');r(x==3?4:23,17,5,1,'#e0a63a')}r(22,37,4,6,'#8a3a26');r(22,35,4,2,'#f0c8a0');r(22,34,4,1,'#7a7f86');r(27,30,1,14,'#6b4430');p(27,29,'#c8ccd0')},1);
BLD.wharf=mk(32,48,d=>{const{r,p}=d;r(0,32,32,10,'#a5703f');for(let x=1;x<32;x+=3)r(x,32,1,10,'#87562e');r(0,32,32,1,'#c8a070');r(0,42,32,2,'#6b4430');for(const x of[2,15,28])r(x,44,2,4,'#5a3d22');r(3,26,6,6,'#c08a4a');r(3,26,6,1,'#d8a868');p(5,28,'#8a5a32');p(6,29,'#8a5a32');r(9,28,5,4,'#a87a40');r(5,22,4,4,'#efe3c0');r(22,10,2,22,'#5a3d22');r(15,10,14,2,'#5a3d22');r(17,12,1,10,'#e8d08a');r(15,22,5,4,'#efe3c0');r(15,22,5,1,'#d8c8a0');r(10,36,4,5,'#3b5590');r(10,34,4,2,'#f0c8a0')},1);
BLD.port=mk(32,48,d=>{const{r,p}=d;d.sh();d.wall(2,30,22,14);d.pil(2,30,14);d.pil(8,30,14);d.pil(16,30,14);d.pil(22,30,14);d.door(10,34,6,10);d.roof(3,21,20,9,ROOF.dark);r(10,30,6,3,'#1d1d1d');p(12,31,'#e0a63a');r(26,4,2,40,'#5a3d22');r(28,5,4,7,'#c2412d');r(28,7,4,1,'#e0a63a');r(24,39,6,5,'#c08a4a');r(25,37,3,2,'#8fc0a6');r(24,39,6,1,'#d8a868')},1);
BLD.exchange=mk(32,48,d=>{const{r,p,ci}=d;d.sh();d.wall(3,30,26,14);d.pil(3,30,14);d.pil(27,30,14);r(7,34,18,6,'#3b2a20');r(7,38,18,2,'#8a5a32');for(let i=0;i<3;i++){r(9+i*2,37-i,3,1,'#d8b040');p(10+i*2,37-i,'#8a6a20')}r(17,35,4,3,'#efe6c8');p(19,36,'#c2412d');d.roof(3,22,26,8,ROOF.grey);ci(16,15,4,'#e0a63a');ci(16,15,3,'#f0c050');r(15,14,2,2,'#7a5a20');r(16,19,1,3,'#4a2f22');r(1,31,2,8,'#efe6c8');r(29,31,2,8,'#efe6c8')},1);
BLD.academy=mk(32,48,d=>{const{r,p}=d;r(1,40,30,5,'#a8a294');r(1,40,30,1,'#c8c2b4');r(12,40,8,5,'#cfc8bc');for(let y=41;y<45;y+=2)r(12,y,8,1,'#a8a294');d.wall(3,28,26,12);d.pil(3,28,12);d.pil(10,28,12);d.pil(20,28,12);d.pil(27,28,12);d.door(13,31,6,9,'#7a2a20');d.win(5,31,4,6);d.win(23,31,4,6);d.roof(2,19,28,9,ROOF.green);r(12,27,8,3,'#1d1d1d');p(14,28,'#e0a63a');p(17,28,'#e0a63a')},1);
BLD.escort=mk(32,48,d=>{const{r,p}=d;d.sh();d.wall(3,28,26,16);d.door(12,33,8,11);d.roof(2,20,28,8,ROOF.grey);r(23,14,1,16,'#5a3d22');r(24,14,6,8,'#e0a63a');r(25,16,4,1,'#c2412d');r(25,19,4,1,'#c2412d');r(4,34,1,10,'#6b4430');r(3,33,3,1,'#9aa0a6');r(6,34,1,10,'#6b4430');r(5,33,3,1,'#9aa0a6')},1);
for(const k of['h1','h2','h3'])BLD[k+'m']=mirror(BLD[k]);

// item icons (8x8) shown in piles and on porters
const ITEM={};
// goods icons, 12x12 with a dark outline: each drawn with a lit face, a shaded side and a highlight
const IDRAW={
 logs:({r,p,el})=>{for(const[x,y]of[[1,6],[5,6],[3,2]]){r(x,y+1,6,4,'#7a4a28');r(x,y+1,6,1,'#a5703f');el(x+1,y+3,1,2,'#d8b080');p(x+1,y+3,'#a87848');p(x+6,y+3,'#5a3418')}},
 tiles:({r,p})=>{for(let k=0;k<4;k++){const y=8-k*2;r(1,y,10,2,'#59636e');r(1,y,10,1,'#8a96a3');for(let x=2;x<11;x+=3)p(x,y+1,'#363d45')}p(2,2,'#a9b5c1')},
 stone:({r,p})=>{r(1,4,7,6,'#8e887a');r(1,4,7,1,'#c8c2b4');r(2,5,3,2,'#b0aa9c');r(6,6,4,4,'#a8a294');r(6,6,4,1,'#d0cabc');r(9,7,1,3,'#7a756a');p(3,9,'#6f6a60')},
 clay:({r,p,el})=>{el(6,8,5,3,'#9a5a32');el(6,7,4,2,'#b8784a');el(5,6,3,1,'#d0905a');p(4,6,'#e8aa70');p(8,9,'#7a4222')},
 water:({r,p})=>{r(2,3,8,8,'#7a4a28');r(2,3,8,1,'#a5703f');r(2,6,8,1,'#5a3418');r(3,4,6,2,'#5aa0d0');r(4,4,3,1,'#9ad0f0');r(1,2,10,1,'#4a2a18')},
 rice:({r,p})=>{r(2,4,8,7,'#d8c8a0');r(2,4,8,1,'#efe3c0');r(3,5,6,4,'#efe3c0');r(4,2,4,2,'#c8a060');p(5,1,'#a07840');for(const[x,y]of[[4,6],[6,7],[5,8],[7,6]])p(x,y,'#ffffff');r(2,10,8,1,'#a8986a')},
 leaves:({r,p,el})=>{el(6,8,5,3,'#a5703f');r(1,8,10,1,'#c8904f');for(const[x,y]of[[3,5],[6,4],[8,6],[4,7],[7,7]]){r(x,y,2,2,'#3f8a46');p(x,y,'#86c96a')}},
 fish:({r,p})=>{r(2,4,7,4,'#7a90a0');r(2,4,7,1,'#c8d8e0');r(3,5,5,1,'#a8bcc8');r(9,3,2,2,'#7a90a0');r(9,7,2,2,'#7a90a0');p(3,5,'#1a1a1a');p(2,6,'#e88a7a');for(let x=4;x<8;x+=2)p(x,7,'#5a7080')},
 game:({r,p})=>{r(2,4,8,6,'#9a4030');r(2,4,8,1,'#c87a5a');r(3,5,4,2,'#b85a42');r(8,2,2,4,'#efe3c0');r(9,1,1,2,'#efe3c0');p(4,8,'#efe3c0');p(6,9,'#7a2a20')},
 flour:({r,p})=>{r(3,3,6,8,'#efe6d0');r(2,5,8,6,'#efe6d0');r(3,3,6,1,'#c8b890');r(5,2,2,1,'#8a6a40');p(4,7,'#d8ccb0');p(7,8,'#d8ccb0');r(2,10,8,1,'#c8b890')},
 buns:({r,p})=>{r(1,7,10,4,'#8a6a40');r(1,7,10,1,'#c8a070');for(const x of[2,6]){r(x,4,4,3,'#f8f4ea');p(x+1,3,'#f8f4ea');p(x+2,3,'#e8dcc4')}r(4,1,4,3,'#f8f4ea');p(5,1,'#e8dcc4')},
 bows:({r,p})=>{for(let y=1;y<11;y++){const x=Math.round(3+3*Math.sin((y-1)/9*Math.PI));p(x,y,'#8a5a32');p(x+1,y,'#6b4430')}r(4,1,1,10,'#e8e0c8');r(8,2,1,8,'#c2412d')},
 spears:({r,p})=>{for(let i=0;i<10;i++){p(1+i,10-i,'#8a6a48')}r(9,0,3,3,'#c8ccd0');p(10,1,'#ffffff');r(2,8,2,1,'#c2412d');p(3,9,'#c2412d')},
 armour:({r,p})=>{r(2,1,8,10,'#7a8088');for(let y=2;y<11;y+=2)r(2,y,8,1,'#5a6068');r(1,2,2,4,'#8a5a32');r(9,2,2,4,'#8a5a32');r(4,1,4,1,'#c2412d');p(5,5,'#c8ccd0');p(6,7,'#c8ccd0')},
 hide:({r,p})=>{r(2,3,8,7,'#b07a48');r(1,4,10,5,'#b07a48');r(2,3,8,1,'#d09a68');p(1,3,'#8a5a32');p(10,3,'#8a5a32');p(1,9,'#8a5a32');p(10,9,'#8a5a32');r(4,5,4,3,'#c89060');p(5,6,'#8a5a32');p(7,5,'#8a5a32')},
 stock:({r,p})=>{r(2,4,7,4,'#efe8d8');r(2,4,7,1,'#ffffff');r(8,2,3,3,'#3a3030');p(10,3,'#efe8d8');r(2,8,1,3,'#3a3030');r(7,8,1,3,'#3a3030');r(4,5,2,2,'#3a3030');p(1,5,'#d8d0c0')},
 copper:({r,p})=>{r(1,4,9,6,'#7f786a');r(1,4,9,1,'#a8a090');r(2,5,3,2,'#c8743a');p(2,5,'#f0a868');r(6,6,3,2,'#c8743a');p(6,6,'#f0a868');p(4,8,'#8a4a22');p(9,5,'#ffffff')},
 iron:({r,p})=>{r(1,4,9,6,'#4a4e56');r(1,4,9,1,'#7a808a');r(2,5,3,1,'#9aa0aa');r(5,7,3,1,'#9aa0aa');p(8,5,'#c8ccd0');p(3,8,'#34373d');p(7,9,'#7a4a2a')},
 gold:({r,p})=>{r(2,6,8,4,'#a07818');r(2,6,8,1,'#e0b030');r(3,4,6,3,'#c89a20');r(3,4,6,1,'#f0c840');p(4,5,'#fff0a0');p(7,7,'#fff0a0');p(5,8,'#fff8d0');r(2,9,8,1,'#7a5810')},
 tea:({r,p})=>{r(2,3,8,8,'#4a2e1a');r(2,3,8,1,'#7a5a3a');r(3,4,6,6,'#5a3a22');r(5,5,2,2,'#c2412d');p(5,5,'#e0a63a');for(const[x,y]of[[3,8],[8,4],[8,9]])p(x,y,'#7a5a3a')},
 mulb:({r,p,el})=>{el(6,8,5,3,'#a5703f');r(1,8,10,1,'#c8904f');for(const[x,y]of[[2,5],[5,3],[8,5]]){r(x,y,3,3,'#3f8a46');p(x,y,'#7ac05a')}for(const[x,y]of[[4,6],[7,5]])p(x,y,'#5a2050')},
 cocoon:({p,el})=>{el(4,7,3,2,'#e8e4d8');el(4,6,2,1,'#fffaf0');el(8,5,3,2,'#f4f0e4');el(8,4,2,1,'#ffffff');p(3,8,'#c8c0b0');p(9,6,'#c8c0b0')},
 planks:({r,p})=>{for(let k=0;k<4;k++){const y=8-k*2;r(0,y,12,2,k%2?'#c09050':'#d0a060');r(0,y,12,1,k%2?'#d8b070':'#e8c080');p(k*3+1,y+1,'#9a7040')}},
 silk:({r,p})=>{r(1,3,10,7,'#b02840');r(1,3,10,1,'#e8607a');r(1,5,10,1,'#e0a63a');r(1,8,10,1,'#e0a63a');r(9,3,2,7,'#8a1e32');for(let x=2;x<9;x+=3)p(x,6,'#f08aa0')},
 porcelain:({r,p})=>{r(5,1,2,1,'#e8f0ec');r(4,2,4,1,'#e8f0ec');r(3,3,6,6,'#e8f0ec');r(4,9,4,1,'#e8f0ec');r(8,3,1,6,'#c4d2cc');r(4,5,4,2,'#3b5590');p(5,4,'#3b5590');p(6,7,'#3b5590');p(4,3,'#ffffff')},
 salt:({r,p})=>{r(2,4,8,6,'#e0ddd0');r(2,4,8,1,'#ffffff');r(3,2,6,2,'#f4f4f0');r(8,5,2,5,'#c8c4b8');for(const[x,y]of[[4,6],[6,8],[5,3]])p(x,y,'#ffffff');r(2,10,8,1,'#a8a498')},
 wine:({r,p,el})=>{el(6,7,4,4,'#6b4430');el(5,6,2,2,'#8a5a32');r(4,1,4,2,'#c2412d');r(5,3,2,1,'#4a2f22');r(2,7,8,1,'#efe3c0');r(4,7,4,1,'#c2412d');p(9,8,'#4a2f22')},
 arom:({r,p})=>{r(2,4,8,6,'#7a3020');r(2,4,8,1,'#c2412d');r(4,2,4,2,'#e0a63a');p(5,6,'#e0a63a');p(7,8,'#e0a63a');r(9,4,1,6,'#5a2018');p(3,2,'#d0d0d0');p(2,1,'#e8e8e8')},
 jade:({r,p})=>{r(2,4,8,6,'#8a8274');r(2,4,8,1,'#b0a898');r(4,5,5,4,'#4fae7a');r(4,5,5,1,'#9ae0b8');p(5,6,'#d8fff0');r(8,6,1,3,'#2f7a52');p(3,9,'#6f6a60')},
 silver:({r,p})=>{r(1,4,9,6,'#5f594f');r(1,4,9,1,'#8a8274');r(2,5,3,2,'#d8dce4');p(2,5,'#ffffff');r(6,7,3,2,'#c8ccd4');p(6,7,'#ffffff');p(4,8,'#9aa0aa')},
 herbs:({r,p})=>{r(2,8,8,2,'#a5703f');r(2,8,8,1,'#c8904f');r(3,4,1,4,'#6a4a20');r(6,3,1,5,'#6a4a20');r(8,5,1,3,'#6a4a20');r(2,3,3,2,'#7a3a20');r(5,2,3,2,'#a8502a');p(6,2,'#d8804a');r(7,4,3,2,'#3f8a46');p(4,6,'#e8d8a0')},
 wheat:({r,p})=>{for(const x of[3,6,9]){r(x,4,1,7,'#b8963a');for(let y=1;y<5;y++){p(x-1,y,'#e8c860');p(x+1,y,'#d8b048')}p(x,0,'#e8c860')}r(2,8,9,1,'#8a6a2a')},
 soy:({r,p})=>{r(2,6,9,5,'#8a6a40');r(2,6,9,1,'#a5824a');for(const[x,y]of[[3,4],[6,3],[8,5],[5,5],[4,2],[7,1]]){r(x,y,2,2,'#e0c878');p(x,y,'#f0e0a0')}},
 greens:({r,p})=>{r(5,8,3,3,'#e8e8d0');for(const[x,y,w]of[[2,3,4],[6,1,4],[4,5,5],[1,6,4],[7,5,4]]){r(x,y,w,3,'#4f9a52');r(x,y,w,1,'#86c96a')}r(6,4,1,5,'#d8e8c0')},
 lotus:({r,p})=>{for(const x of[1,5,9]){r(x,4,3,5,'#d8b8a8');r(x,4,3,1,'#f0d8c8');p(x+1,6,'#a88070')}r(4,6,1,2,'#b89888');r(8,6,1,2,'#b89888');r(5,2,2,2,'#4f9a52')},
 pepper:({r,p})=>{for(const[x,y]of[[3,4],[6,3],[8,6],[5,7],[2,8],[7,9],[4,5]]){r(x,y,2,2,'#a8352a');p(x,y,'#d8603a')}r(5,1,1,4,'#4a6a2a');r(3,2,3,1,'#4f9a52')},
 arms:({r,p})=>{r(1,9,10,1,'#6b4430');r(2,2,1,8,'#c8ccd4');p(2,1,'#ffffff');r(5,1,1,9,'#9aa0aa');p(5,0,'#d8dce4');r(8,3,2,7,'#c8ccd4');r(7,9,4,1,'#a8823a');p(9,2,'#ffffff')},
 paper:({r,p})=>{r(2,2,8,8,'#f4ecd8');r(3,1,8,8,'#fffaf0');r(3,1,8,1,'#d8ccb0');r(4,3,6,1,'#c8c0a8');r(4,5,6,1,'#c8c0a8')},
 books:({r,p})=>{r(1,6,10,4,'#3a5590');r(1,6,10,1,'#5a75b0');r(2,2,9,4,'#a8352a');r(2,2,9,1,'#c8554a');r(10,2,1,4,'#f4ecd8');r(10,6,1,4,'#f4ecd8');p(4,4,'#e0b040')},
 barge:({r,p})=>{r(0,6,12,3,'#8a5a32');r(1,9,10,1,'#5a3a22');r(0,6,12,1,'#b5844f');r(3,3,5,3,'#d8c38a');r(3,3,5,1,'#a5703f');r(9,1,1,5,'#5a3a22');p(1,5,'#8a5a32');p(11,5,'#8a5a32')},
 cart:({r,p})=>{r(1,4,9,3,'#a5703f');r(1,4,9,1,'#c8a070');r(2,2,3,2,'#d8c8a0');r(6,2,3,2,'#c9a46a');r(9,5,3,1,'#6b4430');for(const[x,c]of[[3,'#4a2f22']]){r(x-1,7,4,4,c);p(x,8,'#a5703f');p(x+1,9,'#a5703f')}r(0,6,1,1,'#6b4430')},
 horse:({r,p})=>{r(2,5,7,3,'#8a5a32');r(2,5,7,1,'#a87040');r(8,2,2,4,'#8a5a32');r(9,2,2,2,'#6b4430');p(10,1,'#6b4430');r(2,8,1,3,'#4a2f22');r(4,8,1,3,'#4a2f22');r(6,8,1,3,'#4a2f22');r(8,8,1,3,'#4a2f22');r(1,5,1,3,'#2a1a10');r(8,2,1,4,'#2a1a10')}};
// v1.04 cargo look (Alvin's resource sheet): rope-bound log bundles, tied hemp rice sacks, woven tea baskets,
// blue-and-white porcelain, red-sealed wine jars, rolled silk bolts, boat-shaped silver ingots, stacked gold bars.
Object.assign(IDRAW,{
 logs:({r,p,el})=>{for(const[x,y]of[[0,6],[5,6],[2,2],[7,2]]){r(x+1,y,5,4,'#7a4a28');r(x+1,y,5,1,'#a5703f');el(x+1,y+2,1,2,'#d8b080');p(x+1,y+2,'#b08050');p(x,y+2,'#e0c090')}r(4,1,1,10,'#c8a860');r(9,1,1,10,'#c8a860');p(4,1,'#e8d090')},
 planks:({r,p})=>{for(let k=0;k<4;k++){const y=8-k*2,o=k%2;r(o,y,11,2,k%2?'#c89a5a':'#d8aa68');r(o,y,11,1,k%2?'#e0b878':'#f0c888');p(o,y+1,'#8a6438');p(o+10,y+1,'#9a7040')}r(3,2,1,9,'#6b4430');r(8,2,1,9,'#6b4430')},
 stone:({r,p})=>{const b=(x,y,w,h)=>{r(x,y,w,h,'#a8a69e');r(x,y,w,1,'#d6d4cc');r(x+w-1,y,1,h,'#7e7c74');r(x,y+h-1,w,1,'#6e6c66')};b(0,6,6,5);b(6,6,6,5);b(3,2,6,5)},
 tiles:({r,p})=>{for(let k=0;k<4;k++){const y=8-k*2;r(1,y,10,2,'#b8584a');r(1,y,10,1,'#d8806a');for(let x=2;x<11;x+=3)p(x,y+1,'#7a3428')}r(1,2,10,1,'#e89a80')},
 rice:({r,p})=>{r(2,4,8,7,'#c8b088');r(1,6,10,4,'#c8b088');r(2,4,8,1,'#e0cca4');r(3,5,2,4,'#dcc49c');r(9,6,1,4,'#a08860');r(4,2,4,2,'#f4f0e4');p(5,1,'#ffffff');p(6,1,'#ece6d6');r(3,4,6,1,'#8a6a40');p(6,3,'#8a6a40');r(2,10,8,1,'#8a7450');p(5,7,'#a08860');p(7,8,'#a08860')},
 tea:({r,p})=>{r(1,6,10,5,'#b08a50');r(1,6,10,1,'#d4b070');for(let x=1;x<11;x+=2){p(x,8,'#8a6a38');p(x+1,9,'#8a6a38')}r(2,10,8,1,'#7a5a30');for(const[x,y]of[[2,4],[4,3],[6,4],[8,3],[3,5],[7,5],[5,5]]){r(x,y,2,2,'#3f7a3a');p(x,y,'#7ab45a')}p(9,2,'#5a9a4a');p(10,3,'#5a9a4a')},
 silk:({r,p})=>{const roll=(x,y,c,l,d)=>{r(x,y,9,3,c);r(x,y,9,1,l);r(x,y+2,9,1,d);p(x,y+1,l);p(x+9,y+1,d);p(x+9,y,d)};roll(1,7,'#b02840','#e8607a','#7a1a2c');roll(2,4,'#2f7a52','#62b080','#1e5236');roll(1,1,'#3b4f90','#6a80c8','#26346a');p(5,8,'#e0a63a');p(6,5,'#e0a63a');p(5,2,'#e0a63a')},
 porcelain:({r,p})=>{r(5,0,2,1,'#f4f6f2');r(4,1,4,1,'#e4ece8');r(5,2,2,1,'#f4f6f2');r(3,3,6,6,'#f4f6f2');r(2,4,8,4,'#f4f6f2');r(4,9,4,1,'#e4ece8');r(4,10,4,1,'#b8c4c0');r(8,4,2,4,'#c8d4d0');r(4,5,4,1,'#2f4a9a');p(3,6,'#2f4a9a');p(8,6,'#2f4a9a');p(5,7,'#4a68b8');p(6,4,'#4a68b8');r(4,8,4,1,'#2f4a9a');p(4,3,'#ffffff');p(3,4,'#ffffff')},
 wine:({r,p,el})=>{el(6,7,4,4,'#7a4a2c');el(5,6,2,2,'#a06a40');r(3,1,6,2,'#c8302a');r(2,2,8,1,'#a82420');p(3,3,'#c8302a');p(8,3,'#c8302a');r(4,3,4,1,'#c8a860');r(3,6,6,2,'#f0e6c8');r(5,6,2,2,'#c8302a');p(9,8,'#4a2f22');p(4,9,'#5a3420')},
 gold:({r,p})=>{const bar=(x,y)=>{r(x,y,5,3,'#c8961c');r(x+1,y-1,4,1,'#f4d050');r(x,y,5,1,'#f0c840');p(x+1,y,'#fff4b0');r(x,y+2,5,1,'#8a6410')};bar(0,8);bar(6,8);bar(3,5);bar(3,2)},
 silver:({r,p})=>{const ing=(x,y)=>{r(x,y+2,6,2,'#a8acb4');r(x-1,y+1,2,2,'#c8ccd4');r(x+5,y+1,2,2,'#c8ccd4');r(x+2,y,2,2,'#dfe2e8');p(x+2,y,'#ffffff');p(x-1,y+1,'#ffffff');r(x,y+3,6,1,'#7a7e88')};ing(2,6);ing(5,2)},
 salt:({r,p})=>{r(2,4,8,7,'#c8b088');r(1,6,10,4,'#c8b088');r(2,4,8,1,'#e0cca4');r(3,2,6,2,'#ffffff');p(4,1,'#f0f0ec');p(7,1,'#f0f0ec');r(3,4,6,1,'#8a6a40');r(2,10,8,1,'#8a7450');r(4,6,4,3,'#e8e4d8');p(5,7,'#ffffff')},
 cocoon:({r,p,el})=>{for(const[x,c,l]of[[3,'#e8d070','#fff0a0'],[8,'#f0ece0','#ffffff']]){el(x,6,2,4,c);for(let y=3;y<10;y+=2)p(x-1,y,l);p(x+1,4,l);p(x,10,c)}r(2,5,8,1,'#c8a040')},
 clay:({r,p,el})=>{r(1,9,10,2,'#8a6a40');r(1,9,10,1,'#a8885a');el(4,7,3,2,'#a8683e');el(4,6,2,1,'#c8885a');el(8,7,3,2,'#9a5a32');el(8,6,2,1,'#b8784a');p(3,5,'#e0a070');p(7,5,'#d8986a')},
 water:({r,p})=>{r(2,4,8,7,'#8a5a32');r(2,4,8,1,'#a5703f');r(2,6,8,1,'#3e3e44');r(2,9,8,1,'#3e3e44');r(3,4,6,2,'#5aa8c0');r(4,4,3,1,'#a8e0f0');r(1,1,1,4,'#6b4430');r(10,1,1,4,'#6b4430');r(1,1,10,1,'#6b4430');r(2,11,8,1,'#5a3a22')},
 leaves:({r,p})=>{r(1,6,10,5,'#b08a50');r(1,6,10,1,'#d4b070');for(let x=1;x<11;x+=2){p(x,8,'#8a6a38');p(x+1,9,'#8a6a38')}for(const[x,y]of[[2,3],[4,2],[6,3],[8,2],[3,4],[7,4],[5,4],[9,4]]){r(x,y,2,2,'#4f9a4a');p(x,y,'#8ad06a')}},
 mulb:({r,p})=>{r(5,4,1,8,'#6a4a20');for(const[x,y]of[[1,2],[6,1],[2,6],[7,5]]){r(x,y,4,3,'#3f8a46');r(x,y,4,1,'#7ac05a');p(x+3,y+2,'#2a6a32')}for(const[x,y]of[[3,9],[8,9],[9,4]])p(x,y,'#5a2050');r(3,10,6,1,'#c8a860')},
 copper:({r,p})=>{const s=(x,y)=>{r(x,y,4,4,'#b8682a');r(x+1,y+1,2,2,'#2a1a10');r(x,y,4,1,'#f0a868');p(x+3,y+3,'#7a3a12')};for(let k=0;k<3;k++)s(1+k*3,7-k);s(3,2);r(5,0,1,12,'#c8302a')},
 iron:({r,p})=>{const bar=(x,y)=>{r(x,y,6,3,'#4a4e56');r(x+1,y-1,4,1,'#8a909a');r(x,y,6,1,'#6a707a');r(x,y+2,6,1,'#2a2c30')};bar(0,9);bar(6,9);bar(3,6);bar(3,3)},
 flour:({r,p})=>{r(2,4,8,7,'#ece4d0');r(1,6,10,4,'#ece4d0');r(2,4,8,1,'#ffffff');r(3,4,6,1,'#8a6a40');r(4,2,4,2,'#ffffff');r(9,6,1,4,'#c8bca0');r(2,10,8,1,'#a8a088');r(4,6,4,3,'#d8ccb0');p(5,7,'#3b5590');p(6,7,'#3b5590')},
 buns:({r,p})=>{r(0,7,12,4,'#c8a060');r(0,7,12,1,'#e0c080');for(let x=1;x<12;x+=2)p(x,9,'#8a6a38');for(const x of[1,5,9]){r(x,4,3,3,'#fbf8f0');p(x+1,3,'#fbf8f0');p(x+1,4,'#e8dcc4')}r(3,1,3,3,'#fbf8f0');r(7,1,3,3,'#fbf8f0');p(4,2,'#e8dcc4');p(8,2,'#e8dcc4')},
 game:({r,p})=>{r(1,8,10,3,'#a8824c');r(1,8,10,1,'#c8a060');r(2,4,7,4,'#9a4030');r(2,4,7,1,'#c87a5a');r(8,2,2,3,'#9a4030');p(9,1,'#5a2a1a');r(3,8,1,2,'#5a2a1a');r(7,8,1,2,'#5a2a1a');p(3,5,'#efe3c0')},
 hide:({r,p})=>{r(2,3,8,7,'#b07a48');r(1,4,10,5,'#b07a48');r(2,3,8,1,'#d09a68');for(const[x,y]of[[1,3],[10,3],[1,9],[10,9]])p(x,y,'#8a5a32');r(4,5,4,3,'#c89060');p(5,6,'#8a5a32');r(0,6,1,1,'#6b4430');r(11,6,1,1,'#6b4430')},
 jade:({r,p})=>{r(2,3,8,8,'#3f9a6a');r(2,3,8,1,'#8ae0b0');r(3,4,6,6,'#5fbe8a');r(5,6,2,2,'#2a6a48');p(4,4,'#d8fff0');p(8,9,'#2f7a52');r(5,1,2,2,'#c2412d');p(6,11,'#c2412d')},
 herbs:({r,p})=>{r(1,7,10,4,'#b08a50');r(1,7,10,1,'#d4b070');for(let x=1;x<11;x+=2)p(x,9,'#8a6a38');r(3,3,1,4,'#6a4a20');r(6,2,1,5,'#6a4a20');r(8,4,1,3,'#6a4a20');r(2,2,3,2,'#a8502a');r(5,1,3,2,'#c8603a');r(7,3,3,2,'#4f9a4a');p(4,5,'#e8d8a0')},
 wheat:({r,p})=>{for(const x of[2,5,8]){r(x,5,1,7,'#b8963a');for(let y=1;y<5;y++){p(x-1,y,'#e8c860');p(x+1,y,'#d8b048')}p(x,0,'#e8c860')}r(1,8,10,2,'#c8302a');r(1,8,10,1,'#e05a3a')},
 arom:({r,p})=>{r(2,5,8,6,'#7a3020');r(2,5,8,1,'#c2412d');r(3,3,6,2,'#e0a63a');r(3,3,6,1,'#f4d27a');p(5,7,'#e0a63a');p(7,9,'#e0a63a');r(9,5,1,6,'#5a2018');for(let k=0;k<3;k++)p(4+k,2-k%2,'#d8d8d8')},
 paper:({r,p})=>{r(1,7,10,4,'#6b4430');r(1,7,10,1,'#a5703f');for(let k=0;k<3;k++){r(2,6-k*2,8,2,'#fffaf0');r(2,6-k*2,8,1,'#ffffff');p(9,7-k*2,'#d8ccb0')}r(5,1,1,10,'#c2412d')},
 books:({r,p})=>{r(1,8,10,3,'#3a5590');r(1,8,10,1,'#5a75b0');r(2,5,9,3,'#a8352a');r(2,5,9,1,'#c8554a');r(1,2,9,3,'#2f6a4a');r(1,2,9,1,'#4f8a6a');for(const y of[3,6,9])r(10-(y==6?0:1),y,1,2,'#f4ecd8');p(4,6,'#e0b040')},
 fish:({r,p})=>{r(1,8,10,3,'#a8824c');r(1,8,10,1,'#c8a060');for(const y of[4,6]){r(2,y,7,2,'#7a98a8');r(2,y,7,1,'#c8dce4');r(9,y-1,2,1,'#7a98a8');r(9,y+2,2,1,'#7a98a8');p(3,y,'#1a1a1a')}}});
for(const k in IDRAW)ITEM[k]=mk(12,12,IDRAW[k],1);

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
SP.c_linan=city({palace:1,pagoda:1});SP.c_kaifeng=city({jin:1,palace:1});SP.c_port=city({mast:1});SP.c_town=city({pagoda:1});SP.c_home=city({});
SP.tiger=mk(26,16,({r,p})=>{r(4,6,16,6,'#e08a2a');for(let x=6;x<19;x+=3)r(x,6,1,6,'#2a1a10');r(18,3,6,6,'#e08a2a');p(20,5,'#2a1a10');p(22,5,'#2a1a10');r(19,7,4,2,'#f4f0e0');r(5,12,2,3,'#c87020');r(16,12,2,3,'#c87020');r(0,5,5,1,'#e08a2a')},1);
SP.wolf=mk(24,16,({r,p})=>{r(4,7,14,5,'#8a8a8a');r(4,7,14,1,'#a8a8a8');r(16,4,6,5,'#8a8a8a');p(18,5,'#2a1a10');r(21,6,3,2,'#7a7a7a');p(17,3,'#8a8a8a');p(20,3,'#8a8a8a');r(5,12,2,3,'#6a6a6a');r(15,12,2,3,'#6a6a6a');r(0,6,5,2,'#9a9a9a')},1);
SP.bandit=mk(16,24,({r,p})=>{r(4,22,8,1,'rgba(0,0,0,.25)');r(5,12,6,9,'#3a3a3a');r(6,7,4,5,'#e0b890');r(5,6,6,2,'#1d1d1d');r(5,9,6,1,'#5a2a2a');r(11,10,1,9,'#c8ccd0');r(5,21,2,2,'#2a1a10');r(9,21,2,2,'#2a1a10')},1);
SP.jin=mk(28,26,({r,p})=>{r(4,13,16,6,'#4a3020');r(18,9,5,7,'#4a3020');r(5,19,2,6,'#3a2418');r(16,19,2,6,'#3a2418');r(9,4,6,10,'#3b3b3b');r(8,2,8,3,'#8a6a48');r(10,5,4,3,'#e0b890');r(6,0,1,15,'#3a2a20');r(1,0,5,4,'#1d1d1d');r(0,13,4,2,'#2a1a10')},1);
SP.lair_b=mk(32,48,({r,p})=>{for(let x=2;x<30;x+=3){r(x,22,2,20,'#8a5a32');p(x,21,'#a5703f')}r(12,32,8,10,'#2a1a10');r(15,12,1,12,'#5a3d22');r(16,12,7,5,'#1d1d1d');p(18,14,'#c2412d')},1);
SP.lair_t=mk(32,48,({r,p,el})=>{el(16,34,14,12,'#6e6252');el(16,33,12,10,'#8a7e6a');el(16,38,6,5,'#1d1612');p(13,37,'#f0c040');p(18,37,'#f0c040');r(4,42,3,2,'#e8e0d0');r(24,43,3,1,'#e8e0d0')},1);
SP.flag=mk(12,20,({r,p})=>{r(1,0,1,20,'#4a2f22');r(2,1,9,6,'#c2412d');r(2,1,9,1,'#e0a63a');p(6,3,'#e0a63a')},1);
SP.camp=mk(32,48,({r,p})=>{for(const x of[3,17]){for(let i=0;i<10;i++)r(x+6-i*.6,30+i,i*1.2+1,1,'#d8c8a8');r(x+5,36,3,4,'#3a2a20')}r(14,18,1,14,'#3a2a20');r(15,18,6,4,'#1d1d1d')},1);

// ---------- enterable halls: an interior layer and a roof layer that fades when you walk in ----------
function bigRoof(d,x,y,w,rh,P){const{r,p}=d;const ridgeY=y+Math.round(rh*.3),hip=Math.min(Math.round(rh*.55),Math.round(w*.28));
 const mix=(a,b,t)=>{const A=parseInt(a.slice(1),16),Bc=parseInt(b.slice(1),16);const c=k=>Math.round(((A>>k)&255)*(1-t)+((Bc>>k)&255)*t);return'#'+((c(16)<<16)|(c(8)<<8)|c(0)).toString(16).padStart(6,'0')};
 // back slope above the ridge
 for(let yy=y;yy<ridgeY;yy++){const t=(ridgeY-yy)/(ridgeY-y),ins=Math.round(hip*(.55+.45*t));r(x+ins,yy,w-2*ins,1,mix(P.b,P.d,.35))}
 // front slope: tile courses, lighter near the ridge, darker toward the eave
 for(let yy=ridgeY;yy<y+rh;yy++){const t=(yy-ridgeY)/(y+rh-ridgeY),ins=Math.round(hip*.55*(1-t));const col=mix(P.l,P.b,Math.min(1,t*1.6));r(x+ins,yy,w-2*ins,1,col);
  for(let cx=x+ins+1+((yy>>2)%2);cx<x+w-ins-1;cx+=3)p(cx,yy,mix(col,P.d,.45));if((yy-ridgeY)%6==5)r(x+ins,yy,w-2*ins,1,mix(col,P.d,.3))}
 // hips: diagonal seams from the ridge ends down to the eave corners
 for(let yy=ridgeY;yy<y+rh;yy++){const t=(yy-ridgeY)/(y+rh-ridgeY),ins=Math.round(hip*.55*(1-t));p(x+ins,yy,P.d);p(x+ins+1,yy,P.l);p(x+w-ins-1,yy,P.d)}
 // main ridge with end ornaments
 const rx0=x+Math.round(hip*.55);r(rx0-2,ridgeY-3,w-2*rx0+2*x+4,4,P.d);r(rx0-1,ridgeY-3,w-2*rx0+2*x+2,1,mix(P.d,P.l,.5));for(let cx=rx0+4;cx<x+w-rx0+x-4;cx+=8)p(cx,ridgeY-2,mix(P.d,P.l,.4));
 for(const sx of[rx0-4,x+w-(rx0-x)+1]){r(sx,ridgeY-7,3,5,P.d);r(sx+(sx<x+w/2?-1:2),ridgeY-9,2,3,P.d);p(sx+1,ridgeY-6,P.l)}
 // eave: dark lip, tile ends, upturned corners and the shadow below
 r(x,y+rh-2,w,2,P.d);for(let cx=x+1;cx<x+w-1;cx+=3){p(cx,y+rh-3,P.l);p(cx,y+rh-1,mix(P.d,'#000000',.3))}
 for(const[a,b]of[[x-1,y+rh-3],[x-2,y+rh-4],[x-3,y+rh-6],[x-3,y+rh-5],[x+w,y+rh-3],[x+w+1,y+rh-4],[x+w+2,y+rh-6],[x+w+2,y+rh-5]])p(a,b,P.d);
 r(x+1,y+rh,w-2,2,'rgba(0,0,0,.28)')}
export const HALLDEF={},ROOFGEN={};const BIGC={};
// a hall at another footprint (older saves keep their buildings' sizes): build its textures on demand
export function bigAt(k,w,h){const id=k+'_'+w+'x'+h;if(BIGC[id])return BIGC[id];const o=HALLDEF[k];if(!o)return null;const g=hallGen(w,h,o);if(ROOFGEN[k])g.roof=ROOFGEN[k](w,h);return BIGC[id]=g}
function hall(k,w,h,o){HALLDEF[k]=o;return hallGen(w,h,o)}
function hallGen(w,h,o){const W=w*32,H=h*32,HT=H+28,doorX=Math.floor(w/2)*32+16;
 const inner=mk(W,H,d=>{const{r,p}=d;r(0,0,W,H,o.floor||'#a5784a');for(let y=0;y<H;y+=4){r(0,y,W,1,'#8a6038');for(let x=((y/4)%2)*9;x<W;x+=18)p(x,y+1,'#8a6038');p(((y*7)%W),y+2,'#b88a58')}
  r(0,0,W,22,'#e6dcc2');r(0,0,W,2,'#6b4430');r(0,20,W,2,'#6b4430');for(let x=6;x<W;x+=32){r(x,2,3,18,'#b8342a');r(x+2,2,1,18,'#8a2420')}for(let x=14;x<W-10;x+=32)d.win(x,6,12,10);
  r(0,0,4,H,'#c8bca0');r(W-4,0,4,H,'#c8bca0');r(3,0,1,H,'#8a7a5a');r(W-4,0,1,H,'#8a7a5a');r(0,H-5,doorX-12,5,'#c8bca0');r(doorX+12,H-5,W-doorX-12,5,'#c8bca0');o.fur(d,W,H,doorX)});
 const roof=mk(W+8,HT,d=>{const{r,p}=d;const rh=HT-44;d.sh((W+8)/2,HT-1,W/2,2);bigRoof(d,7,8,W-6,rh,o.roof||ROOF.grey);const fy=rh+8,fx=6,fw=W-4;d.wall(fx,fy,fw,HT-fy,'#f1e9d6');
  for(let x=fx;x<fx+fw;x+=24)d.pil(x,fy,HT-fy);d.pil(fx+fw-2,fy,HT-fy);const dx=doorX+4;r(dx-9,HT-24,18,24,'#4a2f22');r(dx-8,HT-23,16,23,'#2a1a10');r(dx-8,HT-23,3,23,'#9a2f22');r(dx+5,HT-23,3,23,'#9a2f22');
  r(dx-10,fy+1,20,6,'#1d1d1d');p(dx-5,fy+3,'#e0a63a');p(dx-2,fy+4,'#e0a63a');p(dx+2,fy+3,'#e0a63a');p(dx+5,fy+4,'#e0a63a');d.lant(dx-15,fy+9);d.lant(dx+12,fy+9);
  for(let x=fx+8;x<fx+fw-12;x+=24)if(Math.abs(x+6-dx)>20)d.win(x,fy+10,10,10);if(o.sign)o.sign(d,W,HT)},1);
 return{inner,roof,W,H,HT}}
const BIG={};
BIG.yamen=hall('yamen',5,4,{roof:ROOF.dark,fur:(d,W,H,dx)=>{const{r,p,ci}=d;r(dx-6,40,12,H-45,'#b8342a');r(dx-30,24,60,14,'#8a2420');r(dx-30,24,60,2,'#a83a30');r(dx-18,26,36,9,'#5a3a22');r(dx-18,30,36,5,'#b8342a');r(dx-14,27,4,2,'#e0a63a');r(dx+8,26,2,3,'#1d1d1d');r(dx-20,4,40,10,'#1d1d1d');for(let x=dx-16;x<dx+16;x+=6)r(x,7,3,4,'#e0a63a');
  ci(18,40,7,'#6b4430');ci(18,40,6,'#b8342a');ci(18,40,4,'#d8564a');r(12,47,2,8,'#5a3d22');r(23,47,2,8,'#5a3d22');for(let x=W-26;x<W-8;x+=4){r(x,26,1,22,'#6b4430');p(x,25,'#c8ccd0')}r(W-28,46,22,2,'#5a3d22');
  r(10,H-26,16,10,'#8a5a32');r(10,H-26,16,2,'#a5703f')}});
// people inside halls are full-size townsfolk placed by the town scene: [kind, x, feet y] relative to the hall
export const INFOLK={garrison:[['soldier',46,58],['soldier',70,58],['soldier',94,58],['soldier_nw',58,104],['soldier_nw',82,104],['escort',112,52]],wuguan:[['disciple',50,66],['disciple2',78,66],['disciple',50,100],['disciple2',78,100],['master',100,40]],jiulou:[['vendor',20,32],['folk1',40,52],['folk5',80,52],['folk2',30,82]],qinglou:[['singer',50,60],['singer2',40,30],['singer3',80,74],['folk0',24,60],['folk4',100,62]],yamen:[['soldier',60,64],['soldier',100,64]],teahouse:[['vendor',18,32],['folk0',14,50],['folk4',44,78],['folk6',54,48],['folk3',86,78]]};
BIG.teahouse=hall('teahouse',4,4,{roof:ROOF.grey,floor:'#9a7048',fur:(d,W,H,dx)=>{const{r,p}=d;for(const[x,y]of[[12,32],[54,32],[12,62],[58,64]]){r(x-2,y+3,4,4,'#6b4430');r(x+20,y+3,4,4,'#6b4430');r(x,y,22,10,'#8a5a32');r(x,y,22,2,'#a5703f');r(x+8,y+2,5,4,'#e8e0cc');p(x+13,y+3,'#e8e0cc');p(x+3,y+3,'#8fc0a6');p(x+17,y+4,'#8fc0a6')}
  r(W-30,24,26,8,'#6b4430');r(W-30,24,26,2,'#8a5a32');for(let x=W-28;x<W-8;x+=6){r(x,20,4,4,'#8a5a32');p(x+1,19,'#c2412d')}r(6,24,22,6,'#8a2420');r(22,18,4,3,'#e0a63a');
  }});
BIG.jiulou=hall('jiulou',4,4,{roof:ROOF.dark,floor:'#8a6040',fur:(d,W,H,dx)=>{const{r,p,ci}=d;// round banquet tables with dishes, a wine counter of jars
 for(const[x,y]of[[24,40],[62,40],[24,70],[64,70]]){ci(x,y,10,'#6b4430');ci(x,y,9,'#8a5a32');ci(x,y-1,8,'#a5703f');for(const[a,b,c]of[[-4,-2,'#e8e0cc'],[3,-3,'#d8b060'],[0,2,'#c2412d'],[-5,3,'#8fc0a6']])ci(x+a,y+b,2,c)}
 r(W-34,22,30,8,'#6b4430');r(W-34,22,30,2,'#8a5a32');for(let x=W-32;x<W-6;x+=6){ci(x+2,19,3,'#7a4a2a');p(x+2,16,'#c2412d')}r(6,22,18,6,'#8a2420');r(10,16,10,4,'#e0a63a')}});
BIG.qinglou=hall('qinglou',4,4,{roof:ROOF.dark,floor:'#7a4a48',fur:(d,W,H,dx)=>{const{r,p,ci}=d;// a low stage with a qin and pipa, cushions, screens and lanterns
 r(8,20,W-16,14,'#8a2a3a');r(8,20,W-16,2,'#b84a5a');r(20,24,18,4,'#5a3a22');for(let i=0;i<5;i++)p(22+i*3,24,'#e8dcc4');ci(W-30,27,4,'#a5703f');r(W-30,22,1,5,'#5a3a22');
 for(const[x,y]of[[18,52],[44,60],[70,52],[30,76],[60,78]]){r(x-6,y,12,6,'#c2412d');r(x-6,y,12,1,'#e0563a');r(x-2,y-6,4,4,'#e8e0cc')}for(const x of[6,W-10]){r(x,40,4,30,'#e8dcc4');r(x,40,4,1,'#a5703f')}}});
BIG.den=hall('den',4,4,{roof:ROOF.dark,floor:'#7a5038',fur:(d,W,H,dx)=>{const{r,p,ci}=d;for(const[x,y]of[[10,34],[56,34]]){r(x,y,26,14,'#5a2a1a');r(x,y,26,2,'#7a3a24');r(x+2,y+2,22,10,'#2f6a3a');for(let i=0;i<3;i++){r(x+5+i*6,y+5,4,4,'#f0e8d8');p(x+6+i*6,y+6,'#c2412d')}}
 for(const[x,y]of[[20,64],[44,66],[66,62]]){ci(x,y,6,'#8a5a32');ci(x,y,5,'#a5703f');ci(x,y,3,'#3a2a1a');p(x-1,y,'#6a4a20');p(x+1,y-1,'#3a3a20')}r(4,24,10,8,'#c2412d');r(W-14,24,10,8,'#c2412d')}});
BIG.warehouse=hall('warehouse',4,4,{roof:ROOF.grey,floor:'#8a7a5a',fur:(d,W,H,dx)=>{const{r}=d;for(const y of[26,50,74]){r(6,y,W-12,3,'#6b4430');r(6,y,W-12,1,'#8a5a32')}}});
BIG.escort=hall('escort',4,4,{roof:ROOF.grey,floor:'#9a8a6a',sign:(d,W,HT)=>{const{r}=d;r(W-4,4,2,30,'#5a3d22');r(W-14,6,10,12,'#e0a63a');r(W-12,9,6,1,'#c2412d');r(W-12,12,6,1,'#c2412d')},fur:(d,W,H,dx)=>{const{r,p}=d;r(30,4,12,14,'#e0a63a');r(33,7,6,1,'#c2412d');r(33,10,6,1,'#c2412d');r(33,13,6,1,'#c2412d');for(let x=8;x<28;x+=4){r(x,24,1,26,'#6b4430');p(x,23,'#c8ccd0')}r(6,48,24,2,'#5a3d22');r(W-24,34,4,22,'#8a5a32');r(W-30,38,16,3,'#8a5a32');r(W-26,30,8,6,'#d8c38a');r(36,56,24,10,'#8a5a32');r(36,56,24,2,'#a5703f');r(40,58,8,5,'#efe6c8');d.X.drawImage(WALK.sold0,62,40)}});
// the garrison: a drill hall with weapon racks, armour stands, a war drum, banners and a straw archery butt (Alvin)
const spearRack=(d,x,y,n)=>{const{r,p}=d;r(x,y+22,n*4+4,3,'#5a3d22');r(x,y+4,n*4+4,2,'#5a3d22');for(let i=0;i<n;i++){r(x+2+i*4,y,1,26,'#8a5a32');r(x+1+i*4,y-3,3,3,'#c8ccd0');p(x+2+i*4,y-4,'#e8ecf0');p(x+2+i*4,y+2,'#c2412d')}};
const armourStand=(d,x,y)=>{const{r,p}=d;r(x+5,y+8,2,16,'#5a3d22');r(x+1,y+22,10,2,'#5a3d22');r(x,y+6,12,12,'#6a5a48');for(let j=0;j<12;j+=2)r(x,y+6+j,12,1,'#8a7a62');r(x+3,y+9,6,5,'#c8b060');p(x+5,y+10,'#e8d890');r(x+2,y,8,6,'#4a4a50');r(x+1,y+5,10,1,'#3a3a40');p(x+5,y-1,'#c2412d')};
const drumF=(d,x,y)=>{const{r,ci}=d;r(x-2,y+8,2,12,'#5a3d22');r(x+20,y+8,2,12,'#5a3d22');ci(x+10,y+8,10,'#8a2420');ci(x+10,y+8,8,'#d8c8a0');ci(x+10,y+8,3,'#c2a878');r(x,y+17,20,2,'#5a3d22')};
const butt=(d,x,y)=>{const{ci,r}=d;r(x+7,y+18,2,8,'#5a3d22');ci(x+8,y+10,9,'#c8b070');ci(x+8,y+10,7,'#f1e6c8');ci(x+8,y+10,5,'#c2412d');ci(x+8,y+10,3,'#f1e6c8');ci(x+8,y+10,1,'#1d1d1d')};
const bannerF=(d,x,y,c)=>{const{r,p}=d;r(x,y,1,30,'#5a3d22');r(x+1,y+1,9,14,c);r(x+1,y+15,3,3,c);r(x+7,y+15,3,3,c);r(x+3,y+4,5,1,'#f4d27a');r(x+5,y+4,1,7,'#f4d27a');r(x+3,y+8,5,1,'#f4d27a')};
BIG.garrison=hall('garrison',4,4,{roof:ROOF.dark,floor:'#a8916a',sign:(d,W,HT)=>{const{r}=d;r(W-6,2,2,34,'#5a3d22');r(W-16,4,10,14,'#b8342a');r(W-14,7,6,1,'#f4d27a');r(W-12,7,1,8,'#f4d27a')},fur:(d,W,H,dx)=>{const{r,p}=d;
 for(let y=26;y<H-6;y+=6)for(let x=(y%12?3:0);x<W;x+=9)p(x,y,'#8e7a58');// packed earth of the drill floor
 spearRack(d,8,30,5);spearRack(d,8,64,4);armourStand(d,W-40,28);armourStand(d,W-24,28);drumF(d,W/2-10,24);butt(d,W-26,62);bannerF(d,34,2,'#b8342a');bannerF(d,W-44,2,'#3b5590');
 r(36,H-34,26,12,'#6b4430');r(36,H-34,26,2,'#8a5a32');r(39,H-32,14,7,'#e8dcb8');r(41,H-30,10,1,'#7a9a6a');r(44,H-31,1,5,'#4f8ab8')}});
// the martial hall: a sparring floor, a wooden dummy, sand bags, a rack of staves and sabres and the school's plaque
BIG.wuguan=hall('wuguan',4,4,{roof:ROOF.grey,floor:'#9a7048',sign:(d,W,HT)=>{const{r}=d;r(W-6,2,2,34,'#5a3d22');r(W-16,4,10,14,'#1d1d1d');r(W-14,7,6,1,'#e0a63a');r(W-14,11,6,1,'#e0a63a')},fur:(d,W,H,dx)=>{const{r,p,ci}=d;
 r(dx-26,2,52,12,'#1d1d1d');r(dx-25,3,50,10,'#2a1a10');for(let x=dx-20;x<dx+20;x+=10){r(x,5,6,6,'#e0a63a');p(x+2,7,'#2a1a10')}
 r(26,36,W-52,48,'#c8a878');r(26,36,W-52,2,'#e0c898');r(28,38,W-56,44,'#d8b888');for(let x=30;x<W-30;x+=12)r(x,38,1,44,'#c0a070');// sparring mat
 {const x=10,y=30;r(x+4,y,6,30,'#6b4430');r(x+5,y,2,30,'#8a5a32');r(x,y+6,14,2,'#5a3d22');r(x,y+14,14,2,'#5a3d22');r(x+8,y+22,8,2,'#5a3d22');r(x+2,y+30,10,2,'#3a2a1a')}// wooden dummy
 for(const x of[W-22,W-12]){r(x+3,22,1,8,'#3a2a1a');r(x,30,8,14,'#a88a5a');r(x,30,8,2,'#c8a878');p(x+4,36,'#8a6a40')}// sand bags
 for(let i=0;i<5;i++){r(12+i*4,H-40,1,24,i%2?'#8a5a32':'#c8ccd0');p(12+i*4,H-41,i%2?'#a5703f':'#e8ecf0')}r(10,H-30,22,2,'#5a3d22');r(10,H-18,22,2,'#5a3d22');
 ci(W-20,H-26,6,'#6b4430');ci(W-20,H-26,5,'#3a5a3a');for(const[a,b]of[[-2,-1],[1,1],[2,-2]])p(W-20+a,H-26+b,'#d8c8a0')}});
// your own residence, three grades: a modest house, a tiled courtyard home, a grand mansion with garden
const bedF=(d,x,y,c)=>{const{r}=d;r(x,y,26,16,'#6b4430');r(x+1,y+1,24,12,c);r(x+1,y+1,24,3,'#efe3c0');r(x+2,y+4,9,4,'#f4ecd0')};
const tableF=(d,x,y)=>{const{r,p}=d;r(x,y,20,10,'#8a5a32');r(x,y,20,2,'#a5703f');r(x+2,y+10,2,4,'#5a3d22');r(x+16,y+10,2,4,'#5a3d22');p(x+6,y+3,'#e8e0cc');p(x+12,y+3,'#8fc0a6');r(x-6,y+4,4,4,'#6b4430');r(x+22,y+4,4,4,'#6b4430')};
const stoveF=(d,x,y)=>{const{r,p}=d;r(x,y,18,12,'#9a8a7a');r(x,y,18,2,'#b8a898');r(x+5,y+5,8,5,'#2a1a10');p(x+8,y+7,'#e0563a');p(x+9,y+8,'#e8a03a');d.ci(x+9,y-1,4,'#3a3a3a')};
const altarF=(d,x,y)=>{const{r,p}=d;r(x,y,30,9,'#7a2420');r(x,y,30,2,'#a8352a');for(let i=0;i<4;i++){r(x+4+i*6,y-8,4,8,'#3a2418');r(x+5+i*6,y-7,2,5,'#e0a63a')}r(x+13,y+2,4,3,'#c8a050');p(x+14,y-10,'#d0d0d0')};
const scrollF=(d,x,y,c)=>{const{r,p}=d;r(x,y,10,16,'#f1e6c8');r(x,y,10,1,'#6b4430');r(x,y+15,10,1,'#6b4430');r(x+2,y+5,6,6,c);p(x+3,y+4,'#2a1a10')};
const deskF=(d,x,y)=>{const{r,p}=d;r(x,y,24,9,'#5a2a1a');r(x,y,24,2,'#7a3a24');r(x+3,y+2,8,4,'#f1e6c8');p(x+15,y+3,'#1d1d1d');r(x+18,y+1,3,5,'#3b5590');r(x+20,y+1,2,5,'#8a2420')};
const screenF=(d,x,y)=>{const{r,p}=d;for(let i=0;i<4;i++){r(x+i*9,y,8,22,'#5a2a1a');r(x+i*9+1,y+1,6,20,'#efe3c0');r(x+i*9+2,y+12,4,3,'#7a9a7a');p(x+i*9+3,y+10,'#5a7a8a')}};
const plantF=(d,x,y)=>{const{r,ci}=d;r(x,y+6,8,6,'#3b5590');r(x,y+6,8,1,'#6a85c0');ci(x+4,y+2,4,'#3f8a46');ci(x+2,y+4,2,'#5aa85a')};
const pondF=(d,x,y)=>{const{r,el,p}=d;el(x+16,y+10,17,10,'#8a8070');el(x+16,y+10,15,8,'#4f8ab8');el(x+12,y+8,4,2,'#7ab0d8');p(x+20,y+12,'#e8603a');p(x+21,y+12,'#e8603a');p(x+10,y+13,'#f0e8d8');el(x+26,y+6,3,2,'#3f8a46')};
const rugF=(d,x,y,w,h)=>{const{r}=d;r(x,y,w,h,'#8a2420');r(x+2,y+2,w-4,h-4,'#a8352a');r(x+4,y+4,w-8,h-8,'#c8a050');r(x+5,y+5,w-10,h-10,'#a8352a')};
const qinF=(d,x,y)=>{const{r,p}=d;r(x,y,22,4,'#3a2418');r(x+1,y+1,20,1,'#c8a050');for(let i=3;i<20;i+=4)p(x+i,y,'#e0a63a')};
BIG.manor1=hall('manor1',5,4,{roof:ROOF.thatch,floor:'#9a7650',fur:(d,W,H,dx)=>{bedF(d,6,26,'#5a7a9a');tableF(d,52,50);stoveF(d,W-24,26);d.r(8,H-24,16,10,'#8a5a32');d.r(8,H-24,16,2,'#a5703f');plantF(d,40,26)}});
BIG.manor2=hall('manor2',5,4,{roof:ROOF.grey,floor:'#a5784a',fur:(d,W,H,dx)=>{bedF(d,6,26,'#3b5590');d.r(5,24,28,2,'#8a2420');altarF(d,50,30);scrollF(d,40,4,'#5a8a6a');scrollF(d,86,4,'#8a6a9a');tableF(d,52,56);deskF(d,W-30,30);plantF(d,W-14,64);plantF(d,8,H-22);rugF(d,40,48,46,30);tableF(d,52,56)}});
BIG.manor3=hall('manor3',5,4,{roof:ROOF.dark,floor:'#7a4a30',fur:(d,W,H,dx)=>{rugF(d,34,44,56,36);bedF(d,6,26,'#8a2420');d.r(5,24,28,2,'#e0a63a');altarF(d,50,28);scrollF(d,38,4,'#5a8a6a');scrollF(d,90,4,'#8a6a9a');screenF(d,W-38,26);tableF(d,54,54);deskF(d,6,52);qinF(d,8,H-18);pondF(d,W-38,H-26);plantF(d,W-12,52);plantF(d,30,26);for(const x of[34,92])d.r(x,22,3,H-30,'#a8352a')}});
BIG.manor=BIG.manor1;
if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('q2')!=='0'){
 BIG.shopf=hall('shopf',3,3,{roof:ROOF.grey,fur:()=>{}});
 INFOLK.shopf=[['vendor',19,45]];
}
BLD.yard=mk(64,72,d=>{const{r,p}=d;r(1,10,62,61,'#c9b48a');d.X.globalAlpha=1;for(let x=1;x<64;x+=6)p(x,40+(x%5),'#b8a274');for(let x=0;x<64;x+=4){r(x,4,2,8,'#8a5a32');p(x,4,'#a5703f')}r(0,8,64,1,'#6b4430');r(0,10,2,60,'#8a5a32');r(62,10,2,60,'#8a5a32')},1);

// a good's name with its little picture, for lists in the side panel and dialogs
const GIC={};export function gIcon(g){if(GIC[g]!=null)return GIC[g];const c=ITEM[g];return GIC[g]=c?c.toDataURL():''}
export function gName(g,name){const u=gIcon(g);return u?`<span class="gi"><img src="${u}" alt="">${name}</span>`:name}
export{T,OUT,SP,BLD,ITEM,WALK,ROBES,BIG,seasonOf,mk,rnd,GP};
