// beastart.js: side-view pixel animals (tiger, moon bear, wolf, wild boar), drawn from parts: a body silhouette,
// jointed legs posed by a four-beat walk cycle, a tail, and a detailed head; then hard-edged and outlined like
// every other sprite. Frames: 0-3 walk, 4 pounce, 5 standing.
const OUT='#1d140e';
const rad=a=>a*Math.PI/180;
const pt=(p,len,a)=>[p[0]+Math.sin(rad(a))*len,p[1]+Math.cos(rad(a))*len];
function finish(c){const x=c.getContext('2d'),D=x.getImageData(0,0,c.width,c.height),a=D.data,w=c.width,h=c.height;
 for(let i=3;i<a.length;i+=4)a[i]=a[i]>100?255:0;const o=[];
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){if(a[(y*w+i)*4+3])continue;if((i+1<w&&a[(y*w+i+1)*4+3])||(i>0&&a[(y*w+i-1)*4+3])||(y+1<h&&a[((y+1)*w+i)*4+3])||(y>0&&a[((y-1)*w+i)*4+3]))o.push(i,y)}
 x.putImageData(D,0,0);x.fillStyle=OUT;for(let k=0;k<o.length;k+=2)x.fillRect(o[k],o[k+1],1,1);return c}
function kit(x){const poly=(P,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(P[0][0],P[0][1]);for(const q of P.slice(1))x.lineTo(q[0],q[1]);x.closePath();x.fill()};
 const seg=(p,q,w1,w2,c)=>{const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;poly([[p[0]+nx*w1/2,p[1]+ny*w1/2],[q[0]+nx*w2/2,q[1]+ny*w2/2],[q[0]-nx*w2/2,q[1]-ny*w2/2],[p[0]-nx*w1/2,p[1]-ny*w1/2]],c);
  x.fillStyle=c;x.beginPath();x.arc(p[0],p[1],w1/2,0,7);x.fill();x.beginPath();x.arc(q[0],q[1],w2/2,0,7);x.fill()};
 const el=(cx,cy,rx,ry,c,rot=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,cy,rx,ry,rot,0,7);x.fill()};
 const r=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};const p=(a,b,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),1,1)};
 const curve=(pts,w1,w2,cols)=>{for(let i=0;i<pts.length-1;i++){const t=i/(pts.length-1);seg(pts[i],pts[i+1],w1+(w2-w1)*t,w1+(w2-w1)*(t+1/(pts.length-1)),typeof cols=='function'?cols(i):cols)}};
 return{poly,seg,el,r,p,curve}}
// leg angles for the four-beat walk; returns [thigh, shin] for a leg with the given phase
function gait(f,ph,fore,lunge){if(f==5)return fore?[2,0]:[-4,6];
 if(lunge)return fore?[ph?70:55,ph?40:20]:[ph?-30:-18,ph?-5:8];
 const a=(f*90+ph)*Math.PI/180,s=Math.sin(a),lift=Math.cos(a)>.35;
 if(fore){const th=22*s;return[th,lift?th-38:th+3]}const th=20*s;return[th,lift?th+18:th+4]}

const SPEC={
 tiger:{w:66,h:40,g:37,hip:[18,18],sh:[43,18],thigh:9,shin:10,lw:[6,4],col:'#e08a2c',far:'#b0641c',light:'#f6e2bc',paw:'#f6e2bc',
  body:[[10,13],[15,9],[24,11],[34,9],[44,8],[50,11],[50,19],[46,24],[36,24],[26,25],[17,24],[11,21],[9,17]],
  belly:21,
  stripes(k){for(let x=13;x<=47;x+=4){const t=(x-13)/34;k.poly([[x,7],[x+2.2,7],[x-1+t*2,15+Math.sin(x)*2],[x-2+t*2,15+Math.sin(x)*2]],'#2a1a10');}
   for(const y of[12,15,18])k.poly([[9,y],[16,y-1],[16,y+.8],[10,y+1]],'#2a1a10')},
  tail(f,k,L){const sw=L?6:Math.sin(f*Math.PI/2)*2;const pts=[[11,13],[6,14],[3,17+sw*.3],[2,21+sw*.5],[3,25+sw*.6],[6,27+sw*.6],[9,26+sw*.5]];k.curve(pts,3.4,2.6,i=>i>=4?(i%2?'#2a1a10':'#e08a2c'):i%2?'#e08a2c':'#2a1a10');k.el(pts[6][0],pts[6][1],1.6,1.6,'#2a1a10')},
  head(k,L){const o='#e08a2c',w='#f6ecd8',s='#2a1a10';const y=L?-2:0;
   k.el(52,15+y,4,5,w);k.el(55,11+y,6,5.5,o);k.poly([[50,8+y],[51,3+y],[54,6+y]],o);k.poly([[56,6+y],[59,3+y],[60,7+y]],o);k.p(51,5+y,s);k.p(58,5+y,s);
   k.el(59,14+y,3.6,3,w);k.r(61,11+y,2,2,'#c8604a');k.p(62,11+y,s);k.r(56,9+y,2,2,'#f8d040');k.p(57,10+y,s);k.p(55,8+y,s);k.p(54,7+y,s);k.p(57,7+y,s);k.p(53,12+y,s);k.p(52,13+y,s);
   if(L){k.poly([[57,16+y],[63,15+y],[62,19+y],[57,18+y]],'#7a2a20');k.p(58,16+y,'#fff');k.p(62,16+y,'#fff');k.p(61,18+y,'#fff')}else k.r(58,16,4,1,s)}},
 bear:{w:60,h:40,g:37,hip:[17,21],sh:[39,21],thigh:7,shin:9,lw:[8,6],col:'#2e2826',far:'#1a1614',light:'#3a3230',paw:'#141010',
  body:[[9,17],[14,11],[24,10],[33,7],[40,8],[46,13],[46,22],[42,27],[30,27],[18,27],[11,25],[8,21]],belly:30,
  stripes(k){k.curve([[33,13],[35,16],[38,18.5],[41,16],[43,13]],2.2,2.2,'#f0e8d8');k.poly([[18,10],[30,8],[31,9],[19,11]],'#4a403c')},
  tail(f,k){k.el(8,17,2,2,'#2e2826')},
  head(k,L){const o='#2e2826',y=L?-2:0;k.el(50,16+y,7,6,o);k.el(45,10+y,3,3,o);k.el(52,10+y,3,3,o);k.el(45,10+y,1.3,1.3,'#5a4a44');k.el(57,18+y,4,3,'#8a6e58');k.r(59,16+y,2,2,'#111');k.p(53,14+y,'#e0b040');
   if(L){k.poly([[54,20+y],[60,19+y],[59,23+y],[54,22+y]],'#7a2a20');k.p(55,20+y,'#fff');k.p(59,20+y,'#fff')}}},
 wolf:{w:58,h:38,g:35,hip:[16,16],sh:[39,16],thigh:9,shin:10,lw:[5,3],col:'#8e8e88',far:'#64645e',light:'#d6d4cc',paw:'#c8c6be',
  body:[[10,12],[16,9],[26,11],[36,8],[42,8],[45,12],[44,20],[39,22],[30,20],[20,20],[13,19],[9,16]],belly:18,
  stripes(k){k.poly([[16,9],[38,8],[36,12],[18,12]],'#5e5e58');k.poly([[40,12],[45,13],[44,20],[40,21]],'#e0ded6')},
  tail(f,k,L){const sw=L?-4:Math.sin(f*Math.PI/2)*1.5;const pts=[[10,12],[6,15],[4,19+sw*.4],[3,24+sw*.6],[4,27+sw*.7]];k.curve(pts,5,3,i=>i>=3?'#3e3e3a':'#7e7e78')},
  head(k,L){const o='#8e8e88',y=L?-2:0;k.el(47,11+y,5,4.5,o);k.poly([[50,10+y],[57,12+y],[56,15+y],[49,15+y]],o);k.poly([[44,8+y],[45,1+y],[48,6+y]],o);k.poly([[47,7+y],[49,1+y],[51,7+y]],o);k.p(46,4+y,'#4a4a46');
   k.r(57,11+y,2,2,'#111');k.p(49,9+y,'#f0d040');k.poly([[49,15+y],[55,15+y],[52,17+y]],'#e0ded6');if(L){k.poly([[51,15+y],[57,14+y],[56,18+y],[51,17+y]],'#7a2a20');k.p(52,15+y,'#fff');k.p(56,15+y,'#fff')}}},
 boar:{w:54,h:34,g:31,hip:[15,17],sh:[35,17],thigh:6,shin:7,lw:[6,3],col:'#5a4232',far:'#3a2a20',light:'#6e5442',paw:'#1a1410',
  body:[[9,14],[13,10],[22,9],[32,5],[39,7],[42,12],[41,20],[36,23],[25,22],[15,22],[10,20],[8,17]],belly:24,
  stripes(k){for(let x=14;x<38;x+=2)k.poly([[x,9-(x-14)*.16],[x+1.2,4.5-(x-14)*.08],[x+2,9-(x-14)*.16]],'#2a1e16')},
  tail(f,k){const s=Math.sin(f*Math.PI/2)*2;k.curve([[9,14],[6,15],[5,18+s*.4]],1.6,1.2,'#3a2a20');k.r(4,18+s*.4,2,2,'#2a1e16')},
  head(k,L){const o='#5a4232',y=L?-1:0;k.poly([[38,8+y],[44,9+y],[51,15+y],[51,19+y],[44,20+y],[39,18+y]],o);k.el(51,17+y,1.6,2.4,'#b08870');k.p(51,16+y,'#2a1a10');k.p(51,18+y,'#2a1a10');
   k.poly([[41,7+y],[42,3+y],[44,8+y]],o);k.p(45,12+y,'#e04a2a');k.poly([[47,19+y],[49,15+y],[49.6,15.5+y],[48,19.5+y]],'#f4ecd8');if(L)k.r(44,19+y,4,1,'#7a2a20')}}};

export function draw(kind,f){const S=SPEC[kind];const c=document.createElement('canvas');c.width=S.w;c.height=S.h;const x=c.getContext('2d');const k=kit(x);const L=f==4;
 const legs=(fore,far)=>{const base=fore?S.sh:S.hip;const ph=(fore?0:180)+(far?90:270);const[a1,a2]=gait(f,ph,fore,L?far:0);const[t1,t2]=L&&!fore?[a1,a2]:[a1,a2];
  const col=far?S.far:S.col;const kn=pt(base,S.thigh,t1),ft=pt(kn,S.shin,t2);k.seg(base,kn,S.lw[0],S.lw[1]+.5,col);k.seg(kn,ft,S.lw[1]+.5,S.lw[1],col);k.el(ft[0]+1,ft[1]-.5,S.lw[1]*.7+.5,1.4,far?S.far:S.paw);return ft};
 // stand everything so the lowest paw meets the ground
 const lowest=()=>{let m=0;for(const fore of[0,1])for(const far of[0,1]){const base=fore?S.sh:S.hip;const ph=(fore?0:180)+(far?90:270);const[a1,a2]=gait(f,ph,fore,L?far:0);const ft=pt(pt(base,S.thigh,a1),S.shin,a2);m=Math.max(m,ft[1])}return m};
 x.translate(0,Math.round(S.g-lowest()));
 legs(1,1);legs(0,1);S.tail(f,k,L);
 x.save();if(L){x.translate(S.hip[0],S.hip[1]);x.rotate(-.14);x.translate(-S.hip[0],-S.hip[1])}
 k.poly(S.body,S.col);x.save();x.beginPath();x.moveTo(S.body[0][0],S.body[0][1]);for(const q of S.body.slice(1))x.lineTo(q[0],q[1]);x.closePath();x.clip();k.r(0,S.belly,S.w,S.h,S.light);S.stripes&&S.stripes(k);x.restore();
 S.head(k,L);x.restore();legs(0,0);
 if(L){x.save();x.translate(S.hip[0],S.hip[1]);x.rotate(-.14);x.translate(-S.hip[0],-S.hip[1]);legs(1,0);x.restore()}else legs(1,0);
 return finish(c)}
