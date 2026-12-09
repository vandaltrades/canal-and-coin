// land.js: every new game rolls the land around your town. A main character (fertile, forest, mountain, river,
// pasture or scarce) plus a second trait shape the map, the starting stock and what can be gathered there.
import {rnd} from './art.js';
import {PROPS,LIFE} from './chars.js';

export const LANDS={
 fertile:{n:'Fertile plain',cn:'沃野',d:'Deep black soil along the water. Paddies yield half again as much.'},
 forest:{n:'Old forest',cn:'林地',d:'Thick woods full of timber, deer and boar. Hunters do well here.'},
 mountain:{n:'Mountains',cn:'山地',d:'High rock with veins of copper and iron, and sometimes gold. Little flat land.'},
 river:{n:'River country',cn:'水鄉',d:'Many streams and a lake. Fish are plentiful and boats go everywhere.'},
 pasture:{n:'Pasture',cn:'牧野',d:'Open meadows where oxen and sheep graze.'},
 scarce:{n:'Barren land',cn:'瘠土',d:'Thin soil, few trees, little stone. A hard start, so the court sends extra cash.'}};
const MAIN=['fertile','forest','mountain','river','pasture','scarce'],SECOND=['fertile','forest','mountain','river','pasture'];
export function landOf(seed){const g=rnd((seed^0x5bd1e995)>>>0);let a=MAIN[Math.floor(g()*MAIN.length)];let b=SECOND[Math.floor(g()*SECOND.length)];
 const q=typeof location!='undefined'&&new URLSearchParams(location.search);if(q&&LANDS[q.get('land')]){a=q.get('land');b=LANDS[q.get('land2')]?q.get('land2'):null}if(b==a)b=null;return{a,b}}
export const has=(land,k)=>land&&(land.a==k||land.b==k);
export function landName(land){if(!land)return'';const A=LANDS[land.a];return land.b?A.n+' with '+LANDS[land.b].n.toLowerCase():A.n}
export const ORE_N={copper:'copper',iron:'iron',gold:'gold'};

// ---------- shaping the map ----------
// t: tiles, A(x,y) accessor, g: rng, blob(cx,cy,rad,type,filter), W,H
export function shape(land,t,A,g,blob,W,H,SX=1,SY=1){const L=k=>has(land,k);
 const fm=L('forest')?(land.a=='forest'?1.9:1.45):land.a=='scarce'?.45:L('fertile')?.7:1;
 const hm=L('mountain')?(land.a=='mountain'?1.5:1.25):land.a=='scarce'?.7:L('fertile')?.65:1;
 // a second stream and a lake in river country
 if(L('river')){let x=Math.round(8*SX);for(let y=Math.round(11*SY);y<H;y++){const c=A(x,y);if(!c||c.t=='R'&&y>13*SY)break;if(c.t=='G'||c.t=='F'||c.t=='H')c.t='R';if(g()<.35)x+=g()<.5?-1:1;x=Math.max(Math.round(6*SX),Math.min(Math.round(10*SX),x));if(y>2&&y%3==0){const c2=A(x+1,y);if(c2&&c2.t=='G')c2.t='R'}}
  blob(6,19,land.a=='river'?3.2:2.4,'R');}
 // mountain range across the north
 if(L('mountain')){for(let x=0;x<Math.round(44*SX);x++){const base=Math.round((land.a=='mountain'?8:6)*SY),top=Math.min(base+2,Math.round(base+2.6*Math.sin(x/(4.3*SX))+g()*1.6))-(x>12*SX&&x<38*SX?1:0);for(let y=0;y<top;y++){const c=A(x,y);if(c&&c.t!='C'&&c.t!='S'&&c.t!='B')c.t=y<top-3?'K':'H'}}
  blob(40,20,3.2*hm,'H');blob(40,20,1.6*hm,'K')}
 blob(5,5,7*hm,'H');blob(4,4,3.5*hm,'K');blob(33,31,4*hm,'H');blob(33,31,1.6*hm,'K');blob(30,4,3*hm,'H');
 blob(22,4,4*fm,'F');blob(3,31,5*fm,'F');blob(36,10,3.5*fm,'F');blob(18,31,3*fm,'F');blob(9,13,3*fm,'F');
 if(L('forest')){blob(40,26,4*fm,'F');blob(15,21,2.5*fm,'F');blob(30,21,2.2*fm,'F')}
 const dens=L('forest')?.1:land.a=='scarce'?.006:.03;for(const c of t)if(c.t=='G'&&g()<dens)c.t='F';
 if(land.a=='scarce'){for(const c of t)if(c.t=='G'){c.poor=1;if(g()<.04)c.t='K'}}
 // meadows
 const meads=L('pasture')?[[36,21,5.5],[19,23,4],[6,22,4.5],[40,6,3.5]]:g()<.35?[[36,21,3]]:[];
 for(const[cx0,cy0,r0]of meads){const cx=cx0*SX,cy=cy0*SY,rad=r0*(SX+SY)/2;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=A(x,y);if(c.t=='G'&&Math.hypot(x-cx,(y-cy)*1.3)+g()*1.6<rad)c.mead=1}}
 // rich soil near water
 if(L('fertile')){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=A(x,y);if(c.t!='G')continue;let near=99;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const n=A(x+i,y+j);if(n&&(n.t=='R'||n.t=='C'))near=Math.min(near,Math.hypot(i,j))}if(near<=4.2)c.rich=1}}
 // ore veins: copper and iron in the rock, gold rarely
 const rock=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=A(x,y);if(c.t=='K'&&y>=2&&y<H-2&&x>=2&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const n=A(x+dx,y+dy);return n&&n.t!='K'}))rock.push([x,y])}
 const veins=[];if(L('mountain')){veins.push('copper','iron');if(land.a=='mountain')veins.push(g()<.5?'copper':'iron');if(g()<(land.a=='mountain'?.45:.25))veins.push('gold')}else if(g()<.3)veins.push(g()<.6?'copper':'iron');
 for(const ore of veins){if(!rock.length)break;const[cx,cy]=rock.splice(Math.floor(g()*rock.length),1)[0];const rad=ore=='gold'?1.1:1.8;
  for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){const c=A(x,y);if(c&&(c.t=='K'||c.t=='H')&&Math.hypot(x-cx,y-cy)<=rad)c.ore=ore}}
 return t}

export function startStock(land){const st={logs:16,planks:6,stone:6,rice:40};let coin=0;const L=k=>has(land,k);
 if(land.a=='scarce'){st.logs=10;st.stone=3;st.rice=25;coin=350}
 if(L('fertile'))st.rice+=20;if(L('forest'))st.logs+=10;if(L('mountain'))st.stone+=8;if(L('river'))st.fish=12;if(L('pasture'))st.stock=4;
 return{st,coin}}

// ---------- art: ore glints, meadow flowers, grazing and wild animals ----------
function mk(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const r=(a,b,cw,ch,col)=>{x.fillStyle=col;x.fillRect(a,b,cw,ch)},p=(a,b,col)=>r(a,b,1,1,col),el=(cx,cy,rx,ry,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,Math.max(.5,rx),Math.max(.5,ry),0,0,7);x.fill()};f({r,p,el,x});return c}
const ORE_C={copper:['#c8743a','#f0a868','#8a4a22'],iron:['#5a5e66','#9aa0aa','#34373d'],gold:['#e0b030','#fff0a0','#a07818']};
// ore outcrops: a faceted boulder split by veins of the metal, with a few loose nuggets at its foot
for(const ore in ORE_C){const[c,l,d]=ORE_C[ore];PROPS['ore_'+ore]=mk(32,26,({r,p,el})=>{el(16,23,14,3,'rgba(0,0,0,.28)');
 el(14,15,11,8,'#5f594f');el(13,13,10,7,'#7f786a');el(12,11,8,5,'#9a9282');el(10,9,5,3,'#b4ac9c');r(7,8,4,1,'#d0c8b8');el(24,18,6,5,'#6a6458');el(23,16,5,4,'#8a8274');p(21,14,'#b0a898');
 r(4,17,20,1,'#4f4a42');r(14,7,1,6,'#5f594f');
 // the vein: a jagged seam with bright crystals
 const vein=[[6,15],[8,14],[10,13],[12,13],[14,12],[16,11],[18,12],[20,13],[22,15],[24,16]];for(const[x,y]of vein){r(x,y,2,2,c);p(x,y,l)}for(const[x,y]of[[9,11],[17,15],[13,16],[25,14]]){p(x,y,c);p(x+1,y,d)}
 p(15,10,'#ffffff');p(23,14,'#ffffff');if(ore=='gold'){p(11,12,'#ffffff');p(19,11,'#fff8d0')}
 for(const[x,y]of[[4,21],[27,22],[22,22]]){r(x,y,2,2,d);p(x,y,c)}p(8,22,'#8a8274');p(17,23,'#8a8274')})}
// rare finds: a jade seam, a silver vein, a clump of lingzhi and ginseng; each with a glint so it can be spotted from afar
const RARE_C={jade:['#4fae7a','#9ae0b8','#2f7a52'],silver:['#c8ccd4','#ffffff','#8a909a'],herbs:['#a8502a','#d8804a','#3f8a46']};
for(const g in RARE_C){const[c,l,d]=RARE_C[g];PROPS['rare_'+g]=mk(32,30,({r,p,el})=>{el(16,27,13,3,'rgba(0,0,0,.28)');
 if(g=='herbs'){el(16,24,10,4,'#5a4a30');for(const[x,y,h]of[[10,16,8],[16,12,12],[22,15,9]]){r(x,y,2,h,'#e8d8b0');el(x+1,y,5,3,c);el(x+1,y-1,4,2,l);p(x-1,y,d)}for(const[x,y]of[[7,22],[25,21],[13,23]]){r(x,y,3,2,'#3f8a46');p(x+1,y-1,'#7ac05a')}}
 else{el(15,19,12,8,'#5f594f');el(14,17,11,7,'#7f786a');el(13,15,8,4,'#9a9282');for(const[x,y]of[[8,18],[11,16],[14,17],[17,15],[20,17],[23,19]]){r(x,y,3,2,c);p(x,y,l)}p(12,14,'#ffffff')}
 // a four-point glint
 r(25,2,1,7,'#ffffff');r(22,5,7,1,'#ffffff');p(25,5,'#fff8c0');p(24,4,'rgba(255,255,255,.6)');p(26,6,'rgba(255,255,255,.6)')})}
const FL=['#e8d860','#f0f0f0','#d87aa8','#a88ad8'];
for(let i=0;i<3;i++)PROPS['flower'+i]=mk(14,8,({r,p})=>{for(let k=0;k<5;k++){const x=1+((k*5+i*3)%12),y=2+((k*3+i)%5);r(x,y+1,1,2,'#3f7a3a');p(x,y,FL[(k+i)%4])}});
// animals: two walk frames each, facing right
function quad(o){return[0,1].map(f=>mk(o.w,o.h,({r,p,el})=>{const{w,h,body,dark,light,leg}=o;el(w/2,h-1,w/2-2,1.5,'rgba(0,0,0,.22)');
 const by=h-o.legH-o.bh;const lx=[3,5,w-8,w-6];lx.forEach((x,i)=>r(x+(f&&i%2?1:0)-(f&&!(i%2)?1:0),h-o.legH-1,1+(o.thick?1:0),o.legH,leg));
 el(w/2-1,by+o.bh/2,o.bw/2,o.bh/2,body);r(w/2-o.bw/2+2,by+1,o.bw-4,1,light);r(w/2-o.bw/2+2,by+o.bh-1,o.bw-4,1,dark);
 const hx=w-5,hy=by-o.neck;r(hx-2,hy+2,3,o.neck+1,body);r(hx-1,hy,o.head+1,o.head,body);p(hx+o.head-1,hy+1,'#1a1a1a');if(o.extra)o.extra(r,p,hx,hy,f)}))}
const ox=quad({w:22,h:16,body:'#8a5a3a',dark:'#5a3a22',light:'#a87a52',leg:'#4a3020',legH:4,bh:7,bw:15,neck:1,head:4,thick:1,extra:(r,p,hx,hy)=>{r(hx-1,hy-1,1,1,'#efe3c0');r(hx+3,hy-1,1,1,'#efe3c0');p(hx+4,hy+3,'#c8a080')}});
const sheep=quad({w:16,h:13,body:'#efe8d8',dark:'#c8c0b0',light:'#ffffff',leg:'#3a3030',legH:3,bh:6,bw:11,neck:0,head:3,extra:(r,p,hx,hy)=>{r(hx,hy,3,3,'#3a3030');p(hx+2,hy+1,'#efe8d8')}});
const deer=quad({w:20,h:18,body:'#a8703a',dark:'#7a4a22',light:'#d0a060',leg:'#6a4022',legH:6,bh:6,bw:12,neck:3,head:3,extra:(r,p,hx,hy)=>{r(hx,hy-3,1,3,'#6a4a2a');r(hx+2,hy-3,1,3,'#6a4a2a');p(hx-1,hy-3,'#6a4a2a');p(hx+3,hy-4,'#6a4a2a');for(const[x,y]of[[6,8],[9,9],[12,8]])p(x,y,'#efe3c0')}});
const boar=quad({w:18,h:13,body:'#4a3a30',dark:'#2a201a',light:'#6a5a4a',leg:'#2a201a',legH:3,bh:7,bw:13,neck:0,head:4,thick:1,extra:(r,p,hx,hy)=>{p(hx+4,hy+3,'#efe3c0');for(let x=5;x<12;x+=2)p(x,4,'#2a201a')}});
for(const[k,fr]of[['ox',ox],['sheep',sheep],['deer',deer],['boar',boar]])fr.forEach((c,i)=>LIFE[k+i]=c);
// a fish leaping from the water
LIFE.fish0=mk(10,8,({r,p})=>{r(2,3,5,2,'#9ab0c0');r(6,2,2,1,'#9ab0c0');r(6,5,2,1,'#9ab0c0');p(2,3,'#1a1a1a');r(3,3,3,1,'#d0e0e8')});
LIFE.fish1=mk(10,8,({r,p})=>{for(const[x,y]of[[1,5],[8,5],[3,6],[6,6],[4,4]])p(x,y,'#e8f4ff')});
