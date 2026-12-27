import {paintFight} from './combatView.js';
// duelart.js: the duel courtyard drawn in the same outlined pixel style as the town sprites.
// Fighters are jointed side-view figures (head, jacket, sash, trousers, wrapped shins, cloth shoes) posed by
// stepped keyframes like hand-drawn sprite animation, then outlined. Each exchange: both close in, wind up,
// strike on the same beat (with a short hit-stop, shake, sparks and damage numbers), react, and step back.
import {chibi} from './chars.js';

const W=240,H=120,GROUND=104,OUT='#1d140e';
const T_STEP=260,T_IMP=590,STOP=80;
const SKIN=['#f2cfa6','#e8b98c','#d6a172'],SKD=['#d8a882','#c99a70','#b88458'];
const shade=(c,f)=>{const n=parseInt(c.slice(1),16);const ch=k=>Math.max(0,Math.min(255,Math.round(((n>>k)&255)*f)));return'#'+((ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).padStart(6,'0')};
const rad=a=>a*Math.PI/180;
const pt=(p,len,a)=>[p[0]+Math.sin(rad(a))*len,p[1]+Math.cos(rad(a))*len];
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};

// ---------- poses (facing right; angles: 0 = down, 90 = forward, 180 = up) ----------
const R={lean:6,sF:55,eF:120,sB:30,eB:110,hF:28,kF:6,hB:-26,kB:-8,w:115};
const ps=o=>({...R,...o});
const POSE={ready:ps({}),ready2:ps({hF:33,kF:2,hB:-31,kB:-3,sF:58,eF:124}),
 walkA:ps({hF:12,kF:0,hB:-14,kB:-22}),walkB:ps({hF:30,kF:22,hB:-30,kB:-4}),
 salute:ps({lean:3,sF:62,eF:150,sB:62,eB:150,hF:5,kF:0,hB:-5,kB:0,w:175,face:'calm'}),
 bow:ps({lean:24,sF:85,eF:160,sB:85,eB:160,hF:5,kF:0,hB:-5,kB:0,w:185,face:'calm'}),
 hit:ps({lean:-24,sF:-10,eF:30,sB:-40,eB:-10,hF:22,kF:8,hB:-30,kB:-20,w:150,face:'pain'}),
 stagger:ps({lean:-12,sF:20,eF:70,sB:0,eB:60,hF:18,kF:4,hB:-28,kB:-14,w:130,face:'pain'}),
 fall:ps({lean:-58,sF:-60,eF:-20,sB:-80,eB:-50,hF:55,kF:45,hB:35,kB:25,w:210,air:5,face:'pain'}),
 down:ps({lean:-90,sF:-110,eF:-130,sB:-80,eB:-100,hF:84,kF:96,hB:78,kB:70,w:240,face:'ko',lying:1}),
 victory:ps({lean:-2,sF:155,eF:172,sB:40,eB:125,hF:18,kF:2,hB:-18,kB:-4,w:178,face:'shout'}),
 block:ps({lean:-6,dx:-2,sF:75,eF:165,sB:50,eB:155,hF:24,kF:4,hB:-32,kB:-14,w:165,face:'grit'}),
 chamber:ps({lean:-6,sF:50,eF:130,sB:10,eB:80,hF:96,kF:4,hB:-4,kB:-4,w:150}),
 kext:ps({lean:-18,sF:30,eF:110,sB:-40,eB:0,hF:93,kF:93,hB:-8,kB:-8,w:160,face:'shout'}),
 crouch:ps({lean:12,sF:40,eF:100,sB:10,eB:80,hF:72,kF:-8,hB:-58,kB:8})};
const STRIKE={fist:[ps({lean:-2,sF:-20,eF:60,sB:80,eB:120,hF:30,kF:8,hB:-30,kB:-10}),ps({lean:16,dx:5,sF:90,eF:90,sB:-30,eB:30,hF:42,kF:14,hB:-42,kB:-28,face:'shout'})],
 staff:[ps({lean:-6,sF:160,eF:175,sB:120,eB:150,w:215}),ps({lean:18,dx:5,sF:100,eF:95,sB:60,eB:90,w:75,hF:44,kF:14,hB:-44,kB:-28,face:'shout'})],
 spear:[ps({lean:-4,sF:-30,eF:80,sB:20,eB:90,w:90}),ps({lean:14,dx:8,sF:90,eF:90,sB:60,eB:90,w:90,hF:46,kF:16,hB:-46,kB:-30,face:'shout'})],
 sabre:[ps({lean:-4,sF:165,eF:190,sB:60,eB:110,w:215}),ps({lean:18,dx:5,sF:80,eF:50,sB:-30,eB:20,w:40,hF:44,kF:14,hB:-44,kB:-28,face:'shout'})]};
const LEAPW=ps({air:12,lean:0,sF:170,eF:182,sB:120,eB:150,w:200,hF:72,kF:-20,hB:-10,kB:-60,face:'shout'});
const SLAM=ps({lean:24,dx:6,sF:95,eF:80,sB:60,eB:90,w:55,hF:62,kF:10,hB:-62,kB:-32,face:'shout'});
const LEAP=ps({air:10,lean:0,hF:90,kF:30,hB:-20,kB:-60,sF:60,eF:120,sB:20,eB:90});
const FLY=ps({air:13,lean:-24,hF:96,kF:96,hB:20,kB:-40,sF:40,eF:120,sB:-60,eB:-20,face:'shout'});
function mix(p,q,t=.5){const o={...q};for(const k in p)if(typeof p[k]=='number'&&typeof q[k]=='number')o[k]=p[k]+(q[k]-p[k])*t;return o}

// keyframe lists: [pose, ms, flag]. Every attack lands its blow 330 ms after it starts.
function moveSeq(mv,wp){const st=wp||'fist',[wind,ext]=STRIKE[st]||STRIKE.fist,r=POSE.ready;
 if(mv=='strike')return[[r,40],[wind,160],[mix(wind,ext),130,'smear'],[ext,240,'I'],[mix(ext,r),120]];
 if(mv=='kick')return[[mix(r,POSE.chamber),90],[POSE.chamber,140],[mix(POSE.chamber,POSE.kext),100,'smear'],[POSE.kext,260,'I'],[POSE.chamber,110]];
 if(mv=='block')return[[mix(r,POSE.block),80],[POSE.block,250],[POSE.block,500,'I']];
 if(st=='fist')return[[POSE.crouch,130],[LEAP,110],[mix(LEAP,FLY),90,'smear'],[FLY,260,'I'],[LEAP,120]];
 if(st=='spear')return[[wind,80],[ext,60,'smear'],[wind,60],[ext,60,'smear'],[wind,70],[ext,260,'I'],[mix(ext,r),120]];
 return[[POSE.crouch,120],[LEAPW,120],[mix(LEAPW,SLAM),90,'smear'],[SLAM,280,'I'],[mix(SLAM,r),120]]}
const hitSeq=()=>[[POSE.hit,150],[POSE.stagger,170],[mix(POSE.stagger,POSE.ready),120]];
const fallSeq=()=>[[POSE.hit,120],[POSE.fall,160],[POSE.down,1e9]];
const counterSeq=wp=>{const[,ext]=STRIKE[wp||'fist']||STRIKE.fist;return[[ext,240,'smear'],[mix(ext,POSE.ready),120]]};
function seqAt(seq,t){let a=0;for(const f of seq){if(t<a+f[1])return f;a+=f[1]}return null}

// ---------- pixel primitives on a small canvas ----------
function kit(x){const r=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),w,h)};
 const seg=(p,q,w,c)=>{const n=Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]),1);x.fillStyle=c;const o=Math.floor(w/2);for(let i=0;i<=n;i++)x.fillRect(Math.round(p[0]+(q[0]-p[0])*i/n)-o,Math.round(p[1]+(q[1]-p[1])*i/n)-o,w,w)};
 const poly=(P,c)=>{x.fillStyle=c;const ys=P.map(p=>p[1]);const y0=Math.floor(Math.min(...ys)),y1=Math.ceil(Math.max(...ys));
  for(let y=y0;y<=y1;y++){const xs=[];for(let i=0;i<P.length;i++){const[a,b]=[P[i],P[(i+1)%P.length]];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]))}
   xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2)x.fillRect(Math.round(xs[i]),y,Math.max(1,Math.round(xs[i+1])-Math.round(xs[i])),1)}};
 return{r,seg,poly}}
function outline(c){const x=c.getContext('2d'),D=x.getImageData(0,0,c.width,c.height),a=D.data,w=c.width,h=c.height;
 for(let i=3;i<a.length;i+=4)a[i]=a[i]>110?255:0;const o=[];
 for(let y=0;y<h;y++)for(let i=0;i<w;i++){if(a[(y*w+i)*4+3])continue;if((i+1<w&&a[(y*w+i+1)*4+3])||(i>0&&a[(y*w+i-1)*4+3])||(y+1<h&&a[((y+1)*w+i)*4+3])||(y>0&&a[((y-1)*w+i)*4+3]))o.push(i,y)}
 x.putImageData(D,0,0);x.fillStyle=OUT;for(let k=0;k<o.length;k+=2)x.fillRect(o[k],o[k+1],1,1)}

// ---------- one fighter ----------
export function look(f,isB,other){const h=hash(f.n),col=f.col;const robe=isB&&other&&other.col==col?shade(col,.55):col;
 return{robe,rbd:shade(robe,.7),rbl:shade(robe,1.25),pants:['#2a2420','#3a2a20','#2a2a34'][h%3],sash:['#e0a63a','#f4e8d0','#1d1d1d','#c2412d'][(h>>>2)%4],
  band:f.st=='staff'?null:['#c2412d','#f4e8d0','#2a1a10','#3b5590'][(h>>>4)%4],bald:f.st=='staff',skin:(h>>>6)%3,beard:(h>>>8)%3==0?'goatee':null,weap:f.weap}}
const FC=document.createElement('canvas');FC.width=120;FC.height=96;
function fighter(L,P,t,flash){const x=FC.getContext('2d');x.clearRect(0,0,120,96);const{r,seg,poly}=kit(x);
 const sk=SKIN[L.skin],skd=SKD[L.skin],hr='#2a1a10',lg=L.pants,lgd=shade(lg,.7),shoe='#141010',wrap='#d8ccb0';
 // skeleton
 let Hp=[50+(P.dx||0),60];const S=pt(Hp,11,180-P.lean);
 const Kf=pt(Hp,9,P.hF),Ff=pt(Kf,10,P.kF),Kb=pt(Hp,9,P.hB),Fb=pt(Kb,10,P.kB);
 const Ef=pt(S,7,P.sF),Hf=pt(Ef,6,P.eF),Eb=pt(S,7,P.sB),Hb=pt(Eb,6,P.eB);const hc=pt(S,1,180-P.lean);
 let low=Math.max(Ff[1]+1,Fb[1]+1);if(P.lying)low=Math.max(low,S[1]+3,hc[1]+3,Kf[1]+2,Kb[1]+2);
 const dy=82-low-(P.air||0);const T=p=>[p[0],p[1]+dy];
 const hp=T(Hp),s=T(S),kf=T(Kf),ff=T(Ff),kb=T(Kb),fb=T(Fb),ef=T(Ef),hf=T(Hf),eb=T(Eb),hb=T(Hb),h0=T(hc);
 const foot=(f,k,c)=>{seg(f,pt(f,4,k+90),3,c)};
 // back arm, back leg
 seg(s,eb,4,L.rbd);seg(eb,hb,3,skd);r(hb[0]-1,hb[1]-1,3,3,skd);
 seg(hp,kb,5,lgd);seg(kb,fb,3,shade(wrap,.8));foot(fb,P.kB,shoe);
 // sash tail flutters behind
 const fl=Math.sin(t/90)*1.5;seg([hp[0]-2,hp[1]-2],[hp[0]-6,hp[1]+2+fl],1,shade(L.sash,.8));
 // jacket skirt split at the legs, then the torso
 const sk1=pt(hp,8,Math.max(P.hF,-10)*.7),sk2=pt(hp,8,Math.min(P.hB,10)*.7);
 poly([[hp[0]-4,hp[1]-1],[hp[0]+4,hp[1]-1],[sk1[0]+2,sk1[1]],[hp[0],hp[1]+4],[sk2[0]-2,sk2[1]]],L.robe);
 // front leg
 seg(hp,kf,5,lg);seg(kf,ff,3,wrap);foot(ff,P.kF,shoe);
 const perp=[Math.cos(rad(180-P.lean)),-Math.sin(rad(180-P.lean))];
 poly([[hp[0]-perp[0]*4.5,hp[1]-perp[1]*4.5],[hp[0]+perp[0]*4.5,hp[1]+perp[1]*4.5],[s[0]+perp[0]*4.5,s[1]+perp[1]*4.5],[s[0]-perp[0]*4.5,s[1]-perp[1]*4.5]],L.robe);
 seg([s[0]+perp[0]*3.5,s[1]+perp[1]*3.5],[hp[0]+perp[0]*3.5,hp[1]+perp[1]*3.5],1,L.rbl);
 seg([s[0]-perp[0]*4,s[1]-perp[1]*4],[hp[0]-perp[0]*4,hp[1]-perp[1]*4],2,L.rbd);
 seg(pt(s,1,180-P.lean+60),pt(s,6,90+P.lean*.3),1,'#f4e8d0');// crossed collar
 const bl=pt(hp,1.5,180-P.lean);seg([bl[0]-perp[0]*4,bl[1]-perp[1]*4],[bl[0]+perp[0]*4,bl[1]+perp[1]*4],3,L.sash);
 // head: side view, like the town sprites
 const hx=Math.round(h0[0]-4),hy=Math.round(h0[1]-11);const fc=P.face||'calm';
 if(L.bald){r(hx+1,hy,8,2,sk);r(hx,hy+1,10,2,sk);p(x,hx+3,hy+1,'#b88458');p(x,hx+5,hy+1,'#b88458');p(x,hx+4,hy,'#ffe6c8')}
 r(hx+1,hy+2,8,9,sk);r(hx,hy+3,10,7,sk);r(hx+2,hy+10,6,1,skd);r(hx+8,hy+3,1,7,skd);
 if(!L.bald){r(hx,hy,10,3,hr);r(hx+1,hy-1,8,1,hr);r(hx+2,hy,3,1,'#4a3424');r(hx,hy,5,8,hr);r(hx,hy+5,2,5,hr);r(hx+2,hy-4,4,3,hr);r(hx+3,hy-4,2,1,'#4a3424');
  if(L.band){r(hx,hy+2,10,1,L.band);r(hx-3,hy+2+Math.round(fl*.5),3,1,L.band);r(hx-5,hy+3+Math.round(fl),2,1,L.band)}}
 r(hx+3,hy+5,2,2,skd);// ear
 const ink='#2a1a10';
 if(fc=='ko'){p(x,hx+7,hy+5,ink);p(x,hx+8,hy+6,ink);p(x,hx+7,hy+7,ink);p(x,hx+9,hy+5,ink);p(x,hx+9,hy+7,ink)}
 else if(fc=='pain'){r(hx+7,hy+6,2,1,ink);r(hx+7,hy+4,2,1,ink)}
 else{r(hx+7,hy+5,1,2,ink);if(fc=='shout'||fc=='grit'){p(x,hx+7,hy+4,ink);p(x,hx+8,hy+3,ink)}}
 p(x,hx+8,hy+8,'#e89a8a');
 if(fc=='shout'||fc=='pain')r(hx+8,hy+9,2,1,'#7a2a20');
 if(L.beard)r(hx+7,hy+10,2,3,hr);
 // weapon (behind the front hand) and front arm
 const wp=L.weap;
 if(wp=='staff'){seg(pt(hf,-16,P.w),pt(hf,34,P.w),3,'#8a5a32');seg(hf,pt(hf,32,P.w),1,'#b07848')}
 else if(wp=='spear'){const a=pt(hf,36,P.w);seg(pt(hf,-12,P.w),a,2,'#7a5230');const tp=pt(a,7,P.w);seg(a,tp,3,'#d8dce4');p(x,tp[0],tp[1],'#ffffff');const ts=pt(a,3,P.w+180+Math.sin(t/70)*25);r(ts[0]-1,ts[1]-1,3,3,'#c2412d');r(ts[0],ts[1]+1,2,2,'#e0563a')}
 else if(wp=='sabre'){const a=pt(hf,19,P.w);seg(hf,a,4,'#c8ccd4');seg(pt(hf,3,P.w-8),pt(hf,17,P.w-8),1,'#ffffff');seg(pt(hf,-3,P.w),hf,2,'#4a2a1a');seg(pt(hf,1,P.w+90),pt(hf,1,P.w-90),2,'#c8a040');const ring=pt(hf,-4,P.w);p(x,ring[0],ring[1],'#c8a040')}
 seg(s,ef,4,L.robe);seg(ef,hf,3,sk);seg(pt(ef,4,P.eF),pt(ef,5,P.eF),3,wrap);r(hf[0]-1,hf[1]-1,3,3,sk);p(x,hf[0]+1,hf[1]+1,skd);
 outline(FC);
 if(flash){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,255,255,.8)';x.fillRect(0,0,120,96);x.globalCompositeOperation='source-over'}
 const tip=wp?pt(hf,wp=='staff'?34:wp=='spear'?43:19,P.w):hf;return{tip,hand:hf,foot:ff,ground:dy}}
function p(x,a,b,c){x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),1,1)}

// ---------- the courtyard (cached) and its crowd ----------
let BG=null,CROWD=null;
function background(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');const{r}=kit(x);
 r(0,0,W,54,'#8f2c1c');for(let i=0;i<260;i++)r((i*97)%W,12+(i*53)%40,2,1,i%2?'#a3382a':'#7f2618');
 for(let y=0;y<10;y+=3)for(let i=-(y%2)*3;i<W;i+=6){r(i,y,6,3,y%6?'#5c616a':'#4a4e56');r(i,y,1,3,'#2e3238')}r(0,9,W,2,'#2e3238');r(0,11,W,2,'#5e1e12');
 r(0,44,W,10,'#d8cfc0');r(0,44,W,1,'#b8ad9a');for(let i=0;i<W;i+=12)r(i,45,1,9,'#c4baa8');
 r(102,15,36,15,'#c8a040');r(104,17,32,11,'#1d1d24');for(const gx of[108,118,128]){r(gx,19,6,1,'#e0b040');r(gx+2,19,1,7,'#e0b040');r(gx,22,6,1,'#e0b040');r(gx+1,25,4,1,'#e0b040')}
 for(const lx of[28,86,152,210]){r(lx+2,13,1,3,'#2a1a10');r(lx,16,5,7,'#d8402a');r(lx+1,16,3,7,'#e86a40');r(lx,15,5,1,'#c8a040');r(lx,23,5,1,'#c8a040');r(lx+2,24,1,3,'#e0a63a')}
 for(let y=54,k=0,h=6;y<H;y+=h,h++,k++){r(0,y,W,h,k%2?'#b9ad94':'#b2a68c');r(0,y,W,1,'#9c907a');for(let i=(k%2)*12;i<W;i+=24)r(i,y,1,h,'#a39780')}
 r(0,54,W,3,'rgba(0,0,0,.18)');
 // weapon rack and drum
 r(2,22,22,2,'#6b4430');r(2,40,22,2,'#6b4430');for(let i=4;i<24;i+=4){r(i,16,1,34,'#7a5230');r(i,15,1,2,'#d8dce4')}
 r(218,30,18,16,'#a8352a');r(218,30,18,2,'#e8d8b0');r(218,44,18,2,'#e8d8b0');for(let i=220;i<236;i+=3)p(x,i,33,'#e0b040');r(219,46,2,10,'#6b4430');r(233,46,2,10,'#6b4430');
 return c}
function crowd(A,B){const mk=(col,i)=>chibi({robe:col,len:'knee',hat:i%3?'band':null,style:'top',belt:1,skin:i%3,legs:'#3a2a20'});
 const L=[mk(A.robe,0),mk(A.robe,1),mk(A.rbd,2)],Rt=[mk(B.robe,0),mk(B.robe,2),mk(B.rbd,1)];
 const folk=[chibi({robe:'#d8ccb0',legs:'#5a4a3a',len:'short',hat:'bamboo',belt:1}),chibi({robe:'#c9a46a',beizi:'#4f7a52',len:'long',style:'bun'}),chibi({robe:'#8a6a4a',len:'knee',hat:'soft',belt:1,beard:'mustache'})];
 return[[26,L[0]],[44,L[1]],[62,L[2]],[80,folk[0]],[146,folk[1]],[164,Rt[0]],[182,Rt[1]],[200,Rt[2]]].map(([x,s],i)=>({x,s,ph:i*1.7}))}

// tiny 3x5 digits for damage numbers
const DIG=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
function num(x,n,cx,cy,col){const s=String(n);let ox=Math.round(cx-s.length*2);for(const ch of s){const g=DIG[+ch];for(let i=0;i<15;i++)if(g[i]=='1'){x.fillStyle=OUT;x.fillRect(ox+i%3-1,cy+Math.floor(i/3),3,1);x.fillRect(ox+i%3,cy+Math.floor(i/3)-1,1,3)}for(let i=0;i<15;i++)if(g[i]=='1'){x.fillStyle=col;x.fillRect(ox+i%3,cy+Math.floor(i/3),1,1)}ox+=4}}

// ---------- the scene ----------
export function draw(cv,now,D,STY){const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 if(!D.anim){const fa={...D.a,col:STY[D.a.st].col,weap:STY[D.a.st].weap},fb={...D.b,col:STY[D.b.st].col,weap:STY[D.b.st].weap};
  const LA=look(fa,0),LB=look(fb,1,fa);D.anim={LA,LB,fx:[],ghostA:100,ghostB:100,crowd:null,shake:0,cheer:0,fired:{}};if(!BG)BG=background();D.anim.crowd=crowd(LA,LB)}
 const A=D.anim;let pa=POSE.ready,pb=POSE.ready;let ax=80,bx=160,flA=0,flB=0,smA=0,smB=0;
 const bob=Math.floor(now/260)%2;if(bob){pa=POSE.ready2;pb=POSE.ready2}
 const fire=(k,fn)=>{if(!A.fired[k]){A.fired[k]=1;fn()}};
 const dust=(px,n,dir)=>{for(let i=0;i<n;i++)A.fx.push({k:'dust',x:px+(Math.random()*6-3),y:GROUND-1,vx:dir*(.01+Math.random()*.02),vy:-.01-Math.random()*.01,t0:now,life:400})};
 // intro: bow with fist-in-palm, then take stance
 if(D.intro){const t=now-D.intro;if(t<1400){const q=t<300?POSE.salute:t<800?POSE.bow:t<1100?POSE.salute:POSE.ready;pa=pb=q}else{D.intro=0;D.busy=0}}
 if(D.cur){const C=D.cur;const t=now-C.t0;const te=t<T_IMP?t:t<T_IMP+STOP?T_IMP:t-STOP;const key=C.t0;
  if(!C.seqA){C.seqA=moveSeq(C.mv,A.LA.weap);C.seqB=moveSeq(C.em,A.LB.weap);
   if(C.hitA)C.seqA2=D.end&&D.a.hp<=0?fallSeq():hitSeq();else if(C.mv=='block'&&C.hitB)C.seqA2=counterSeq(A.LA.weap);
   if(C.hitB)C.seqB2=D.end&&D.b.hp<=0?fallSeq():hitSeq();else if(C.em=='block'&&C.hitA)C.seqB2=counterSeq(A.LB.weap)}
  // footwork: close in, then back off
  const inK=Math.min(1,te/T_STEP),outK=Math.max(0,Math.min(1,(te-950)/250));const dist=(1-inK)+outK;
  ax=80+20*(1-Math.min(1,dist));bx=160-20*(1-Math.min(1,dist));
  if(te<T_STEP||(te>950&&te<1200)){const wf=Math.floor(te/90)%2?POSE.walkA:POSE.walkB;pa=pb=wf;fire(key+'d0',()=>{dust(ax-4,3,-1);dust(bx+4,3,1)})}
  if(te>=T_STEP){const ta=te-T_STEP;const pick=(s1,s2)=>{if(s2&&ta>=330){const f=seqAt(s2,ta-330);return f||(s2==C.seqA2||s2==C.seqB2?null:null)}const f=seqAt(s1,ta);return f};
   const fA=pick(C.seqA,C.seqA2),fB=pick(C.seqB,C.seqB2);if(fA){pa=fA[0];smA=fA[2]=='smear'}if(fB){pb=fB[0];smB=fB[2]=='smear'}
   if(D.end&&te>=T_IMP){if(D.a.hp<=0)pa=(seqAt(fallSeq(),te-T_IMP)||[POSE.down])[0];if(D.b.hp<=0)pb=(seqAt(fallSeq(),te-T_IMP)||[POSE.down])[0]}}
  // knockback for whoever took the blow
  const kb=te>T_IMP?Math.min(1,(te-T_IMP)/200)*(D.end?14:8):0;if(C.hitA)ax-=kb;if(C.hitB)bx+=kb;
  if(te>=T_IMP)fire(key+'imp',()=>{const big=Math.max(C.hitA,C.hitB);A.shake=now+150+big*4;A.cheer=now+400;
   const hy=C.mv=='kick'||C.em=='kick'?GROUND-30:GROUND-38;const mid=(ax+bx)/2;
   if(C.hitB)A.fx.push({k:'spark',x:mid+8,y:hy,t0:now,life:220},{k:'num',x:bx,y:GROUND-58,n:C.hitB,t0:now,life:800});
   if(C.hitA)A.fx.push({k:'spark',x:mid-8,y:hy,t0:now,life:220},{k:'num',x:ax,y:GROUND-58,n:C.hitA,t0:now,life:800});
   if((C.mv=='block'&&!C.hitA)||(C.em=='block'&&!C.hitB))A.fx.push({k:'clang',x:mid,y:hy-4,t0:now,life:260});
   flA=0;if(C.hitA)dust(ax,4,-1);if(C.hitB)dust(bx,4,1)});
  if(te>=T_IMP&&te<T_IMP+120){flA=C.hitA&&Math.floor(t/40)%2==0;flB=C.hitB&&Math.floor(t/40)%2==0}
  if(D.end&&te>T_IMP+300)fire(key+'thud',()=>{dust(D.a.hp<=0?ax-8:bx+8,8,D.a.hp<=0?-1:1);A.shake=now+120});
  if(D.end&&te>=1100){if(D.a.hp>0)pa=POSE.victory;if(D.b.hp>0)pb=POSE.victory}
  if(!D.end&&te>=1250){D.busy=0;D.cur=null}
  if(D.end&&te>=1900){D.busy=0;D.done=1}}
 else if(D.done||D.over){pa=D.a.hp<=0?POSE.down:POSE.victory;pb=D.b.hp<=0?POSE.down:POSE.victory;ax=74;bx=166}
 // ---- paint ----
 const sh=now<A.shake?[Math.round(Math.random()*4-2),Math.round(Math.random()*2-1)]:[0,0];
 x.save();x.translate(sh[0],sh[1]);A.models??=[{side:0,face:1,y:GROUND,weapon:A.LA.weap},{side:1,face:-1,y:GROUND,weapon:A.LB.weap}];
 Object.assign(A.models[0],{x:ax,pose:pa});Object.assign(A.models[1],{x:bx,pose:pb});
 if(!paintFight(x,A.models,now,1,true)){x.drawImage(BG,0,0);
 for(const c of A.crowd){const cheer=now<A.cheer||D.done;const j=cheer?Math.round(Math.abs(Math.sin(now/90+c.ph))*3):0;const fr=cheer?c.s['down'+(Math.floor(now/120+c.ph)%4)]:c.s.downi;x.drawImage(fr,c.x-16,58-45-j)}
 const draw1=(L,P,px,face,fl,sm)=>{const g=fighter(L,P,now,fl);const air=(P.air||0);
  x.fillStyle='rgba(0,0,0,.25)';const sw=Math.max(4,12-air);x.fillRect(Math.round(px-sw),GROUND-1,sw*2,2);x.fillRect(Math.round(px-sw+2),GROUND,sw*2-4,1);
  x.save();x.translate(Math.round(px),0);x.scale(face,1);x.drawImage(FC,-50,GROUND-82);x.restore();
  if(sm){const tp=[px+(g.tip[0]-50)*face,g.tip[1]+GROUND-82];x.fillStyle='rgba(255,255,255,.55)';for(let i=1;i<6;i++)x.fillRect(Math.round(tp[0]-face*i*3),Math.round(tp[1]+(i%2)),3,1);x.fillStyle='rgba(255,255,255,.3)';for(let i=1;i<4;i++)x.fillRect(Math.round(tp[0]-face*i*4),Math.round(tp[1]-3+i),2,1)}};
 // the fighter drawn later is in front; the one attacking (forward) goes on top
 const order=(D.cur&&D.cur.hitA)?[[1],[0]]:[[0],[1]];
 for(const[o]of order){if(o==0)draw1(A.LA,pa,ax,1,flA,smA);else draw1(A.LB,pb,bx,-1,flB,smB)}
 }
 // effects
 A.fx=A.fx.filter(f=>now-f.t0<f.life);for(const f of A.fx){const k=(now-f.t0)/f.life;
  if(f.k=='dust'){const dt=now-f.t0;const s=k<.5?2:1;x.fillStyle=`rgba(230,220,200,${.8*(1-k)})`;x.fillRect(Math.round(f.x+f.vx*dt*6),Math.round(f.y+f.vy*dt*3),s,s)}
  if(f.k=='spark'){const L=Math.round(3+k*7);for(let i=0;i<8;i++){const a=i*Math.PI/4+.4;const l=i%2?L:L*.6;x.fillStyle=i%2?'#fff4a0':'#ffffff';for(let j=Math.max(1,Math.round(l*.4));j<l;j++)x.fillRect(Math.round(f.x+Math.cos(a)*j),Math.round(f.y+Math.sin(a)*j),1,1)}if(k<.4){x.fillStyle='#ffffff';x.fillRect(f.x-2,f.y-2,5,5);x.fillStyle='#fff4a0';x.fillRect(f.x-1,f.y-3,3,7);x.fillRect(f.x-3,f.y-1,7,3)}}
  if(f.k=='clang'){for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.45;const d=2+k*12;x.fillStyle=i%2?'#ffd84a':'#ffffff';x.fillRect(Math.round(f.x+Math.cos(a)*d),Math.round(f.y+Math.sin(a)*d+k*k*8),2,2)}if(k<.3){x.fillStyle='#ffffff';x.fillRect(f.x-1,f.y-1,3,3)}}
  if(f.k=='num'){num(x,f.n,f.x,Math.round(f.y-k*14),k<.15?'#ffffff':'#ff5a3a')}}
 x.restore();
 // health bars with a fading white "recent damage" ghost
 A.ghostA=Math.max(D.a.hp,A.ghostA-.15);A.ghostB=Math.max(D.b.hp,A.ghostB-.15);
 const bar=(bx0,hp,gh,left)=>{x.fillStyle=OUT;x.fillRect(bx0-1,109,92,8);x.fillStyle='#3a2418';x.fillRect(bx0,110,90,6);const w=Math.round(90*hp/100),g=Math.round(90*gh/100);
  x.fillStyle='#fff4e0';x.fillRect(left?bx0:bx0+90-g,110,g,6);x.fillStyle=hp>50?'#4f9a52':hp>25?'#e0a63a':'#c2412d';x.fillRect(left?bx0:bx0+90-w,110,w,6);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(left?bx0:bx0+90-w,110,w,1)};
 bar(6,D.a.hp,A.ghostA,1);bar(W-96,D.b.hp,A.ghostB,0)}
