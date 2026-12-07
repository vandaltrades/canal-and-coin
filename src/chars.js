// chars.js: chibi people (24x32), big trees, bushes and rocks. Drawn in code, outlined, softly shadowed.
import {mk,rnd} from './art.js';

const SKIN=['#f2cfa6','#e8b98c','#d6a172'],SKD=['#d8a882','#c99a70','#b88458'];
const shade=(c,f)=>{const n=parseInt(c.slice(1),16);const ch=k=>Math.max(0,Math.min(255,Math.round(((n>>k)&255)*f)));return'#'+((ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).padStart(6,'0')};

// o: {skin, hair, style:'bun'|'short'|'long'|'top', robe, trim, legs, hat:null|'cone'|'futou'|'helm'|'cap'|'band'|'fur', pole, weapon:null|'spear'|'saber'|'staff', fan}
export function chibi(o){const F={};const sk=SKIN[o.skin||0],skd=SKD[o.skin||0],hr=o.hair||'#2a1a10',hrl=shade(hr,1.6),rb=o.robe,rbd=shade(rb,.72),rbl=shade(rb,1.22),tr=o.trim||'#f1e9d6',lg=o.legs||'#3a2a20';
 const draw=(dir,f)=>mk(24,32,({r,p,el})=>{el(12,30,7,2,'rgba(0,0,0,.28)');const side=dir=='side',back=dir=='up';const st=f?1:0;
  // legs
  if(side){r(9+st*2,25,3,5,lg);r(13-st*2,25,3,5,shade(lg,.8));r(9+st*2,29,4,1,'#1d140e');r(13-st*2,29,4,1,'#1d140e')}else{r(8,25,3,5-st,lg);r(13,25,3,4+st,lg);r(8,29-st,4,1,'#1d140e');r(12,28+st,4,1,'#1d140e')}
  // body / robe
  r(7,16,10,10,rb);r(6,18,12,7,rb);r(14,16,3,10,rbd);r(7,16,2,8,rbl);r(6,24,12,2,rbd);
  if(!back){r(11,16,2,6,tr);p(10,16,tr);p(13,16,tr);r(7,21,10,1,shade(tr,.75))}else r(7,21,10,1,shade(rb,.6));
  // arms
  if(side){r(10,18,4,6,rbd);r(11+st,23,3,2,sk)}else{r(4,17,3,7,rb);r(17,17,3,7,rbd);r(4,23,3,2,sk);r(17,23,3,2,skd)}
  // head
  r(6,5,12,11,sk);r(5,7,14,7,sk);r(16,6,2,9,skd);r(7,15,10,1,skd);
  // hair
  r(5,4,14,4,hr);r(6,3,12,2,hr);r(7,4,6,1,hrl);if(back){r(5,4,14,11,hr);r(7,5,4,1,hrl)}else if(side){r(5,4,9,10,hr);r(5,8,3,6,hr)}else{r(5,6,2,6,hr);r(17,6,2,6,hr);r(8,7,3,1,hr)}
  if(o.style=='bun'||o.style=='top'){r(9,0,6,4,hr);r(10,0,3,1,hrl);if(o.style=='bun')p(15,1,'#e0a63a')}if(o.style=='long'&&!side){r(4,8,2,9,hr);r(18,8,2,9,hr)}
  // face
  if(!back){if(side){r(15,10,2,3,'#2a1a10');p(15,10,'#ffffff');p(17,13,'#e89a8a')}else{r(8,10,2,3,'#2a1a10');r(14,10,2,3,'#2a1a10');p(8,10,'#ffffff');p(14,10,'#ffffff');p(7,13,'#e89a8a');p(16,13,'#e89a8a');p(11,14,skd);p(12,14,skd)}}
  // hats
  const h=o.hat;if(h=='cone'){r(1,4,22,2,'#d8c38a');r(3,3,18,1,'#e8d49a');r(6,1,12,2,'#e8d49a');r(9,0,6,1,'#f0e0b0');r(1,5,22,1,'#a89060');for(let x=4;x<21;x+=3)p(x,3,'#c0a870')}
  if(h=='futou'){r(5,1,14,5,'#1d1d1d');r(7,0,10,1,'#1d1d1d');r(0,3,5,1,'#1d1d1d');r(19,3,5,1,'#1d1d1d');p(8,2,'#4a4a4a')}
  if(h=='helm'){r(5,1,14,6,'#8a9098');r(6,0,12,2,'#a8aeb6');r(5,6,14,1,'#6a7078');r(11,-1,2,2,'#c2412d');p(12,-2,'#c2412d');r(4,5,2,6,'#7a8088');r(18,5,2,6,'#6a7078')}
  if(h=='cap'){r(6,1,12,4,'#3a2a20');r(7,0,10,1,'#4a3a2a');r(5,4,14,1,'#2a1a10');p(11,2,'#e0a63a')}
  if(h=='band'){r(5,6,14,2,'#c2412d');if(!back){p(4,7,'#c2412d')}else{r(10,8,2,4,'#c2412d')}}
  if(h=='fur'){r(4,0,16,6,'#8a6a48');r(5,0,14,2,'#a88a68');for(let x=5;x<19;x+=2)p(x,5,'#6a4a30');r(3,5,3,6,'#8a6a48');r(18,5,3,6,'#8a6a48')}
  // gear
  if(o.pole){r(-0,15,24,1,'#8a5a32');r(0,16,4,5,'#a5703f');r(20,16,4,5,'#a5703f');r(0,16,4,1,'#c8a070');r(20,16,4,1,'#c8a070')}
  if(o.weapon=='spear'){r(20,0,1,28,'#6b4430');r(19,-1,3,3,'#c8ccd0')}if(o.weapon=='saber'){r(19,14,1,10,'#c8ccd0');r(18,22,3,1,'#6b4430')}if(o.weapon=='staff')r(20,4,1,24,'#8a5a32');
  if(o.fan&&!back){r(17,17,4,3,'#f4ecd0');p(18,18,'#c2412d')}
  if(o.armor&&!back){r(7,17,10,5,'#8a9098');r(7,17,10,1,'#a8aeb6');r(11,17,2,5,'#6a7078')}},1);
 for(const dir of['down','up','side'])for(let f=0;f<2;f++)F[dir+f]=draw(dir,f);return F}

// a cast of townsfolk and the named sprites the game uses
export const PEOPLE={};
const FOLK=[{robe:'#3b5590',hat:'cone'},{robe:'#4f7a52',style:'bun',hair:'#2a1a10'},{robe:'#e8e0cc',trim:'#3b5590',style:'top'},{robe:'#b8342a',style:'bun',hair:'#3a2418',skin:1},{robe:'#6a4a7a',style:'long'},{robe:'#8a5a32',hat:'cap',skin:2},{robe:'#2f6a6a',style:'short',hair:'#4a2a18'}];
FOLK.forEach((o,i)=>{PEOPLE['folk'+i]=chibi(o);PEOPLE['porter'+i]=chibi({...o,pole:1,hat:i%2?'cone':o.hat})});
PEOPLE.hero_wen=chibi({robe:'#3b5590',trim:'#f1e9d6',hat:'futou',fan:1});
PEOPLE.hero_wu=chibi({robe:'#8a3a26',trim:'#e0a63a',hat:'helm',weapon:'spear',armor:1,skin:1});
PEOPLE.hero_fu=chibi({robe:'#8a5a32',trim:'#e0a63a',hat:'cap',legs:'#4a3020'});
PEOPLE.soldier=chibi({robe:'#8a3a26',trim:'#9aa0a6',hat:'helm',weapon:'spear',armor:1});
PEOPLE.escort=chibi({robe:'#c8a040',trim:'#c2412d',hat:'band',weapon:'saber',skin:1});
PEOPLE.bandit=chibi({robe:'#3a3a3a',trim:'#5a2a2a',hat:'band',weapon:'saber',skin:2,legs:'#2a2020'});
PEOPLE.jinfoot=chibi({robe:'#4a4a44',trim:'#8a6a48',hat:'fur',weapon:'spear',skin:1});
PEOPLE.woodcutter=chibi({robe:'#6b4430',trim:'#d8c38a',hat:'band',skin:1});

// ---------- big trees (64x96), pines (48x96), bushes, rocks, stumps ----------
const LEAVES=[['#2f6e36','#4c9442','#74b956','#a6dc7a'],['#255e30','#3d803a','#5ea34a','#8cc466'],['#8e3e1a','#c0662a','#e8963a','#f8c860'],['#5a6a5a','#7a8a7a','#a8b4a8','#ffffff']];
function clump(d,cx,cy,rad,P,g){const{el,p}=d;el(cx,cy+1,rad,rad-1,P[0]);el(cx-1,cy-1,rad-1,rad-2,P[1]);el(cx-2,cy-2,Math.max(1,rad-3),Math.max(1,rad-4),P[2]);
 for(let i=0;i<rad*2;i++){const a=g()*6.28,rr=rad*(.4+g()*.5);p(Math.round(cx-2+Math.cos(a)*rr*.6),Math.round(cy-2+Math.sin(a)*rr*.5),P[3])}
 for(let i=0;i<rad*3;i++){const a=g()*6.28;p(Math.round(cx+Math.cos(a)*rad),Math.round(cy+Math.sin(a)*(rad-1)),P[i%2?0:1])}}
export function bigTree(season,v){const g=rnd(v*977+season*31+5);const P=LEAVES[season];return mk(64,96,d=>{const{r,p,el}=d;el(32,90,22,5,'rgba(0,0,0,.25)');
 r(28,58,8,32,'#6b4430');r(33,58,3,32,'#4a2f22');r(29,60,1,28,'#8a5a3a');r(24,86,6,4,'#6b4430');r(34,86,7,4,'#4a2f22');r(26,62,4,2,'#6b4430');r(35,66,5,2,'#4a2f22');
 if(season==3&&v%2==0){for(const[x,y,w]of[[18,40,14],[34,36,14],[24,26,10],[30,20,6]]){r(x,y,w,2,'#5a3d2a');p(x,y-1,'#ffffff');p(x+w-1,y-1,'#ffffff')}r(31,22,2,40,'#5a3d2a');return}
 const cl=[[32,44,17],[18,52,12],[46,52,12],[24,32,12],[40,30,13],[32,22,11],[14,40,9],[50,40,9]];cl.sort((a,b)=>a[1]-b[1]);for(const[x,y,rr]of cl)clump(d,x+Math.round((g()-.5)*4),y,rr,P,g);
 if(season==3)for(let i=0;i<30;i++)p(10+Math.floor(g()*44),12+Math.floor(g()*30),'#ffffff');if(v%3==1&&season<2)for(let i=0;i<10;i++){p(14+Math.floor(g()*36),26+Math.floor(g()*26),'#e8504a')}},1)}
export function pineTree(season,v){const g=rnd(v*131+season*7+3);return mk(48,96,d=>{const{r,p,el}=d;el(24,90,16,4,'rgba(0,0,0,.25)');r(21,70,6,20,'#5a3d22');r(24,70,3,20,'#3e2a18');
 const P=season==3?['#1f4a30','#2c6040','#3f7a52','#ffffff']:['#1f4a2c','#2c6438','#3f8048','#64a462'];
 for(let i=0;i<6;i++){const y=74-i*11,w=20-i*2.6;for(let row=0;row<14;row++){const ww=Math.max(1,Math.round(w*(row/14)));const yy=y-14+row;r(24-ww,yy,ww*2,1,row>10?P[0]:P[1]);if(row%3==2){p(24-ww-1,yy,P[0]);p(24+ww,yy,P[0])}if(row>4&&g()<.6)p(24-ww+1+Math.floor(g()*ww),yy,P[2])}
  for(let k=0;k<5;k++)p(24-Math.round(w*.8)+Math.floor(g()*w),y-3,P[0]);if(season==3){r(24-Math.round(w*.6),y-10,Math.round(w*.7),1,'#ffffff');p(24-Math.round(w*.3),y-11,'#ffffff')}}
 r(23,6,2,4,P[1])},1)}
export function bush(season,v){const g=rnd(v*53+season);const P=LEAVES[season];return mk(40,32,d=>{d.el(20,28,16,3,'rgba(0,0,0,.25)');for(const[x,y,rr]of[[13,20,8],[27,20,8],[20,15,9]])clump(d,x,y,rr,P,g);if(v%2&&season<2)for(let i=0;i<6;i++)d.p(8+Math.floor(g()*24),10+Math.floor(g()*12),v%4==1?'#f7a8c0':'#ffffff')},1)}
export function rockProp(v){const g=rnd(v*71);return mk(32,24,({r,p,el})=>{el(16,21,13,3,'rgba(0,0,0,.25)');el(14,14,10,7,'#6f685c');el(13,12,9,6,'#8e8676');el(11,10,6,4,'#aaa292');p(8,9,'#d0c8b8');p(9,9,'#d0c8b8');el(24,17,6,4,'#6f685c');el(23,15,5,3,'#9a9282');p(21,13,'#c8c0b0');for(let i=0;i<4;i++)p(6+Math.floor(g()*18),17,'#5a8a4a')},1)}
export function stump(){return mk(32,24,({r,p,el})=>{el(16,20,9,3,'rgba(0,0,0,.25)');r(10,10,12,9,'#6b4430');r(18,10,4,9,'#4a2f22');el(16,10,6,2,'#c8a070');el(16,10,3,1,'#a07848');p(15,10,'#8a6040');r(7,17,4,2,'#6b4430');r(21,17,5,2,'#4a2f22')},1)}
export const PROPS={};for(let s=0;s<4;s++){for(let v=0;v<3;v++){PROPS['tree'+s+v]=bigTree(s,v);PROPS['bush'+s+v]=bush(s,v)}for(let v=0;v<2;v++)PROPS['pine'+s+v]=pineTree(s,v)}
for(let v=0;v<2;v++)PROPS['rock'+v]=rockProp(v);PROPS.stump=stump();
// pick the texture key for a person walking in direction (dx,dy)
export function face(name,dx,dy,moving,t){const side=Math.abs(dx)>Math.abs(dy)*1.1;const dir=side?'side':dy<0?'up':'down';const f=moving?Math.floor(t/150)%2:0;return{k:'c_'+name+'_'+dir+f,flip:side&&dx<0}}
