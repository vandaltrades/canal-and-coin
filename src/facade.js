// facade.js (v1.19, handoff kit sheet): each building gets one of three seeded facade variations, the same on every
// load: props grouped against the wall at its two front corners (water jars, firewood, potted plants, barrels,
// drying strings), so door thresholds and the walking lane stay clear.
import {mk} from './art.js';
const W='#6b4430',WL='#a5703f',INK='#2b1b14';
const PR={
 jar:({r,el,p})=>{el(6,11,5,4,'#5a3a26');r(2,5,9,7,'#8a4a2e');r(3,4,7,1,'#a85a3a');r(2,11,9,1,'#5a2a1a');r(3,6,2,4,'#b8704a');r(4,3,5,1,'#3a2418')},
 wood:({r,p})=>{for(let k=0;k<3;k++)for(let i=0;i<4-k;i++){const x=1+i*4+k*2,y=12-k*4;r(x,y,4,4,'#8a5a32');r(x+1,y+1,2,2,'#c8a070');p(x+1,y+1,'#a07848')}},
 pot:({r,el,ci,p})=>{r(3,9,8,6,'#a5503a');r(3,9,8,1,'#c8704a');r(4,14,6,1,'#7a3a26');ci(7,6,4,'#3f8a46');ci(5,5,2,'#5aa856');ci(9,4,2,'#5aa856');p(6,3,'#86c96a');p(9,2,'#f7a8c0')},
 barrel:({r,p})=>{r(2,3,10,12,'#8a5a32');r(3,3,8,1,'#b07848');r(2,5,10,1,'#4a3020');r(2,12,10,1,'#4a3020');r(10,3,2,12,'#6b4430');r(4,4,2,8,'#a87040')},
 corn:({r,p})=>{r(5,0,1,3,W);for(let k=0;k<4;k++){r(4,3+k*3,3,3,k%2?'#e0a63a':'#f0c050');p(5,3+k*3,'#fff0a0')}r(3,15,5,1,'rgba(0,0,0,.2)')},
 chili:({r,p})=>{r(5,0,1,3,W);for(let k=0;k<5;k++){r(4+(k%2),3+k*2,2,2,'#c2412d');p(4+(k%2),3+k*2,'#e8604a')}},
 basket:({r,el})=>{el(7,12,6,3,'#7a5828');r(1,7,12,6,'#b08848');for(let x=2;x<13;x+=2)r(x,7,1,6,'#8a6838');r(1,7,12,1,'#d0a860');el(7,6,5,2,'#5aa846')},
 greens:({r,p,ci})=>{r(0,6,14,9,'#6b4a2e');r(0,6,14,1,'#8a6440');for(const[x,y]of[[3,9],[7,9],[11,9],[3,13],[7,13],[11,13]]){ci(x,y,2,'#4f9a3c');p(x,y-1,'#8fd06a');p(x-1,y,'#3a7a2e')}for(let x=0;x<14;x+=3){r(x,4,1,12,'#c9a35a');p(x,4,'#e6c47a')}r(0,7,14,1,'#b08a48');r(0,12,14,1,'#b08a48')},
 crates:({r})=>{for(const[x,y]of[[1,7],[8,7],[4,1]]){r(x,y,7,7,'#8a5a32');r(x,y,7,1,'#b07848');r(x,y+6,7,1,'#5a3a20');r(x+1,y+2,5,1,'#6b4430');r(x+1,y+4,5,1,'#6b4430')}}};
// v1.22 (kit sheet + day reference): a street lantern post with two hanging red lanterns, and a pair of stone
// guardian lions for the gates of halls
const LAMP=({r,p,el})=>{el(12,38,7,2,'rgba(0,0,0,.25)');r(9,35,7,4,'#8f8a7f');r(9,35,7,1,'#b4aea0');r(11,4,3,32,'#6b4430');r(11,4,1,32,'#8a5a32');r(13,4,1,32,'#4a2f22');
 r(2,7,21,2,'#6b4430');r(2,7,21,1,'#8a5a32');r(0,6,3,2,'#4a2f22');r(22,6,3,2,'#4a2f22');r(11,1,3,3,'#4a2f22');
 for(const x of [3,19]){r(x+1,9,1,2,'#2b1b14');r(x-1,11,5,1,'#e0a63a');r(x-2,12,7,7,'#c2412d');r(x-1,12,5,7,'#d8573a');r(x,13,2,4,'#f08a5a');p(x+1,14,'#ffd08a');r(x-1,19,5,1,'#e0a63a');r(x+1,20,1,2,'#c2412d')}};
const LION=flip=>(d)=>{const{r,p,el}=d;const X=x=>flip?15-x:x,R=(x,y,w,h,c)=>r(flip?16-x-w:x,y,w,h,c),P=(x,y,c)=>p(X(x),y,c);
 const st='#a9a59a',sl='#c9c5b8',sd='#86827a',dk='#5e5a54';el(8,23,8,2,'rgba(0,0,0,.25)');
 R(1,18,14,5,sd);R(1,18,14,1,sl);R(2,22,12,1,dk);// plinth
 R(3,11,10,8,st);R(3,11,2,8,sl);R(11,12,2,7,sd);// seated body
 R(4,15,3,4,sl);R(9,15,3,4,st);P(4,18,dk);P(6,18,dk);P(9,18,dk);P(11,18,dk);// front legs and toes
 el(X(4)+.5,17,2,2,sd);P(4,16,sl);// paw on a ball
 el(8,6,6,5,st);el(8,5,6,4,sl);// maned head
 for(const[x,y]of[[3,3],[5,1],[8,1],[11,1],[13,3],[2,6],[14,6],[3,9],[13,9]])P(x,y,sd);
 R(5,5,6,5,'#bcb8ac');P(6,6,dk);P(10,6,dk);P(6,5,sl);P(10,5,sl);R(7,7,2,1,sd);R(6,9,4,1,dk);P(7,10,'#8a3a2a');P(8,10,'#8a3a2a')};
// v1.33 (Qingshui art brief): kitchen gardens fenced in bamboo, a stepping-stone gate, and a street stall with a
// cream canopy. Ground dressing only: drawn on open tiles beside the cottages, cleared by anything built there.
const BAM='#d2ad5e',BAMD='#8f6a2c',BAML='#efd08a',SOIL='#6b4a2e',SOILD='#4e3420',SOILL='#8a6440';
function bamFence(r,p,y,x0=0,x1=32){r(x0,y+1,x1-x0,1,BAMD);r(x0,y,x1-x0,1,BAM);r(x0,y+4,x1-x0,1,BAM);r(x0,y+5,x1-x0,1,BAMD);for(let x=x0+1;x<x1;x+=5){r(x,y-3,2,10,BAM);p(x,y-3,BAML);r(x+1,y-2,1,9,BAMD);p(x,y+1,BAMD)}}
const GARDEN=v=>({r,p,el,ci})=>{el(16,28,16,3,'rgba(0,0,0,.18)');
 r(1,8,30,18,SOIL);r(1,8,30,1,SOILD);for(let y=11;y<25;y+=5){r(2,y,28,1,SOILL);r(2,y+2,28,1,SOILD)}
 for(let y=0;y<3;y++)for(let x=0;x<4;x++){const cx=5+x*7+(y%2?2:0),cy=12+y*5;
  if(v==0){ci(cx,cy,3,'#3f8a3a');ci(cx,cy-1,2,'#6cbf52');p(cx-1,cy-2,'#a8e07a');p(cx+2,cy+1,'#2c6a2c')}// cabbages
  else{r(cx-1,cy-1,3,3,'#f2efe2');p(cx,cy+1,'#d8d0c0');r(cx-2,cy-4,1,3,'#4f9a3c');r(cx,cy-5,1,4,'#6cbf52');r(cx+2,cy-4,1,3,'#4f9a3c');p(cx,cy-6,'#a8e07a')}}// radishes
 bamFence(r,p,4,0,32);bamFence(r,p,26,0,32)};
const GATE=({r,p,el})=>{for(const[x,y]of[[16,10],[15,18],[17,26]]){el(x,y,5,2,'#8f8a7f');el(x,y-1,4,1,'#b9b3a5');p(x-2,y-1,'#d0cabc')}
 bamFence(r,p,4,0,6);bamFence(r,p,4,26,32);bamFence(r,p,26,0,6);bamFence(r,p,26,26,32)};
const STALL=({r,p,el})=>{const INK='#3a2418',CR='#efe0b6',CRD='#c8b07e',WD='#7a4a2a',WDL='#a5703f';el(24,41,22,3,'rgba(0,0,0,.28)');
 for(const x of[4,42]){r(x,8,3,33,WD);r(x,8,1,33,WDL)}// posts
 // cream cloth canopy with a scalloped hem
 for(let k=0;k<7;k++)r(1-Math.min(k,2)+0,2+k,46+Math.min(k,2)*0,1,k<2?'#f7ecc8':k<5?CR:CRD);r(0,9,48,1,CRD);for(let x=0;x<48;x+=6){r(x,10,5,2,CR);r(x+1,12,3,1,CRD)}r(0,2,48,1,'#fff6da');for(let x=6;x<44;x+=8)r(x,3,1,6,CRD);
 // counter: plank top, slatted front
 r(2,28,44,13,WD);r(2,28,44,2,WDL);r(2,30,44,1,INK);for(let x=5;x<46;x+=6)r(x,31,1,10,'#5a3420');r(2,40,44,1,'#4a2a18');
 // wares: a basket of greens, a stack of steamed buns, a basket of oranges
 r(5,23,11,6,'#b08848');for(let x=6;x<16;x+=2)r(x,24,1,5,'#8a6838');r(5,23,11,1,'#d0a860');el(10,22,5,2,'#4f9a3c');p(8,21,'#8fd06a');p(12,21,'#8fd06a');
 for(const[x,y,w]of[[20,24,12],[22,20,8],[24,17,4]]){r(x,y,w,4,'#f4ecd8');r(x,y,w,1,'#ffffff');r(x,y+3,w,1,'#d8ccb0')}
 r(34,23,10,6,'#b08848');for(let x=35;x<44;x+=2)r(x,24,1,5,'#8a6838');for(const[x,y]of[[36,21],[39,21],[42,22],[37,19]]){r(x,y,3,3,'#e8902a');p(x,y,'#ffc060')}
 // a red paper lantern on the near post
 r(45,11,1,3,INK);r(43,14,5,6,'#d8352a');r(44,14,3,6,'#f06a3a');p(45,16,'#ffd08a');r(44,20,3,1,'#e0a63a')};
export function facadeTextures(add){add('dc_garden0',mk(32,32,GARDEN(0),1));add('dc_garden1',mk(32,32,GARDEN(1),1));add('dc_gate',mk(32,32,GATE,0));add('dc_stall',mk(48,44,STALL,1));for(const k in PR)add('fv_'+k,mk(14,16,PR[k],1));add('pr_lamp',mk(25,40,LAMP,1));add('fv_lionL',mk(16,23,LION(0),1));add('fv_lionR',mk(16,23,LION(1),1))}
// three variations per building family: [left corner, right corner]; variation 0 keeps the plain drawn facade
const SETS={house:[['greens','jar'],['jar','wood'],['corn','greens']],shop:[[],['barrel','crates'],['pot','basket']],hall:[[],['pot','pot'],['barrel','jar']],work:[[],['crates','barrel'],['wood','jar']]};
const fam=(b,B)=>b.k=='house'?'house':B[b.k].kind=='make'?'work':B[b.k].kind=='store'?'work':'shop';
export const variantOf=id=>((Math.imul(id+7,2654435761)>>>0)%3);
export function facadeProps(scene,b,B,BIG,T){if(b.site||['road','bridge','canal','mpath','paddy','wheat','soy','greens','lotus','pepper','tea','mulberry','yard','well','pagoda'].includes(b.k)||b.w<2)return[];
 const set=(BIG[b.k]?SETS.hall:SETS[fam(b,B)])[variantOf(b.id)],by=(b.y+b.h)*T,out=[];
 // v1.22: stone lions guard both sides of a hall's gate
 if(BIG[b.k]&&['yamen','temple','exchange','escort','academy','barracks','palace','ancestral'].includes(b.k)){const dx=b.x*T+Math.floor(b.w/2)*T+16;out.push(scene.add.image(dx-41,by+3,'fv_lionL').setOrigin(.5,1).setDepth(by+3),scene.add.image(dx+41,by+3,'fv_lionR').setOrigin(.5,1).setDepth(by+3))}
 set.forEach((k,i)=>{const x=i?(b.x+b.w)*T-9:b.x*T+9;out.push(scene.add.image(x,by+1,'fv_'+k).setOrigin(.5,1).setDepth(by+.15))});return out}
