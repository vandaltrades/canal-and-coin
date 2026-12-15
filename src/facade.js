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
 crates:({r})=>{for(const[x,y]of[[1,7],[8,7],[4,1]]){r(x,y,7,7,'#8a5a32');r(x,y,7,1,'#b07848');r(x,y+6,7,1,'#5a3a20');r(x+1,y+2,5,1,'#6b4430');r(x+1,y+4,5,1,'#6b4430')}}};
export function facadeTextures(add){for(const k in PR)add('fv_'+k,mk(14,16,PR[k],1))}
// three variations per building family: [left corner, right corner]; variation 0 keeps the plain drawn facade
const SETS={house:[[],['jar','wood'],['corn','pot']],shop:[[],['barrel','crates'],['pot','basket']],hall:[[],['pot','pot'],['barrel','jar']],work:[[],['crates','barrel'],['wood','jar']]};
const fam=(b,B)=>b.k=='house'?'house':B[b.k].kind=='make'?'work':B[b.k].kind=='store'?'work':'shop';
export const variantOf=id=>((Math.imul(id+7,2654435761)>>>0)%3);
export function facadeProps(scene,b,B,BIG,T){if(b.site||['road','bridge','canal','mpath','paddy','wheat','soy','greens','lotus','pepper','tea','mulberry','yard','well','pagoda'].includes(b.k)||b.w<2)return[];
 const set=(BIG[b.k]?SETS.hall:SETS[fam(b,B)])[variantOf(b.id)],by=(b.y+b.h)*T,out=[];
 set.forEach((k,i)=>{const x=i?(b.x+b.w)*T-9:b.x*T+9;out.push(scene.add.image(x,by+1,'fv_'+k).setOrigin(.5,1).setDepth(by+.15))});return out}
