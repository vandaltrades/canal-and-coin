import {porterBody} from './q2/atlas.js';
// porterart.js (v1.19, from the Qingshui animation handoff): porters pick goods up by hand, carry them against the
// chest and set them down at the door. Everything is drawn in code at native pixels, one character scale.
// The simulation (town.js arrive) still owns every unit of stock: this file only reads p.act / p.load / p.carry.
import {mk,rnd} from './art.js';
import {PORTER_LOOK,SKIN,SKD,shade} from './chars.js';

// ---------- pose sampler: right-facing, foot-relative native pixels (porter.mjs from the handoff, plus reach) ----------
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function pose(action,progress,distance=0,platform=5){
 const t=Math.max(0,Math.min(1,progress));
 const pick=action==='pick',drop=action==='drop',moving=action==='carry'||action==='walk';
 const stride=moving?Math.sin(distance*Math.PI/8):0;
 const bob=moving?Math.round(1.5*Math.abs(stride)):0;
 const bend=pick?ease(t/.36)*(1-ease((t-.43)/.48)):drop?ease((t-.08)/.53)*(1-ease((t-.71)/.29)):0;
 const lift=pick?ease((t-.43)/.48):drop?1-ease((t-.08)/.53):1;
 const held=pick?t>=.36:drop?t<.68:action==='carry';
 const low=drop?platform:0;
 const bagX=Math.round(14-6*lift),bagY=Math.round(-low-(10-low+bob)*lift)||0;
 const reach=pick?ease(t/.36):drop?1-ease((t-.71)/.29):held?1:0;
 const shoulderX=Math.round(5*bend),shoulderY=Math.round(-19+8*bend-bob);
 return{held,bagX,bagY,shoulderX,shoulderY,bend,stride,bob,reach,lift,
  handX:Math.round((1-reach)*(2-4*stride)+reach*(bagX-3)),
  handY:Math.round((1-reach)*(-10-bob)+reach*(bagY-3))}}

// Phase timing from the existing action timers (pick 1.1 s, drop 1 s): crouch and reach 0-36%, grip 36-43%,
// lift 43-91%; drop lowers 8-61%, holds to 68%, then the hands come away and the knees straighten.
export const STEPS=20;// pick and drop are quantised into 20 cached frames each
export const PLAT={store:5,ground:0};
// the chibi sprites are ~1.25x the demo figure: stretch the sampler's heights to match the existing character
const VS=1.25,BAGS=1.2;
export function sample(action,t,dist=0,platform=0){const P=pose(action,t,dist,platform);
 const bagY=Math.round(P.bagY*BAGS),rest=[2-4*P.stride,-14-P.bob],hand=[P.bagX-3,bagY-3];
 const hx=Math.round(rest[0]+(hand[0]-rest[0])*P.reach),hy=Math.round(rest[1]+(hand[1]-rest[1])*P.reach);
 return{...P,bagY,hx,hy,sx:P.shoulderX,sy:Math.round(P.shoulderY*VS)}}

// which frame a porter shows: action frames come from the load timer, carry frames from distance walked
export function frameOf(action,t,dist,platform){if(action=='pick'||action=='drop'){const q=Math.min(STEPS,Math.max(0,Math.round(t*STEPS)));return{key:action+q+(action=='drop'?'p'+platform:''),t:q/STEPS}}
 const ph=Math.floor(((dist%16)+16)%16/4);return{key:'carry'+ph,d:ph*4}}

// ---------- side-on porter body, drawn per pose ----------
// part 'b' = body with the far arm (behind the load); part 'a' = the near arm alone, drawn over the load
const CW=48,CH=52,OX=24,OY=48;// canvas; local (0,0) is the ground under the feet
function line(p,x0,y0,x1,y1,w,c){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);for(let a=0;a<w;a++)for(let b=0;b<w;b++)p(x-(w>>1)+a,y-(w>>1)+b,c)}}
function drawSide(d,o,S,part){const P=(x,y,c)=>d.p(OX+x,OY+y,c),R=(x,y,w,h,c)=>d.r(OX+x,OY+y,w,h,c);
 const sk=SKIN[o.skin||0],skd=SKD[o.skin||0],rb=o.robe,rbd=shade(rb,.7),rbl=shade(rb,1.2),lg=o.legs||'#3a2a20',lgd=shade(lg,.72),hr=o.hair||'#2a1a10',shoe='#1d140e';
 const hip=[Math.round(-2*S.bend),Math.round((-11+5*S.bend-S.bob)*1.1)],sh=[S.sx,S.sy];
 const elbow=(h)=>[Math.round((sh[0]+h[0])/2-1),Math.round((sh[1]+h[1])/2+2)];
 if(part=='a'){// near arm: sleeve to the elbow, forearm and hand over the lower corner of the load
  const h=[S.hx,S.hy],e=elbow(h);line(P,sh[0]+1,sh[1]+2,e[0],e[1],3,rb);line(P,e[0],e[1],h[0],h[1],2,rb);P(sh[0]+2,sh[1]+2,rbl);
  R(h[0]-1,h[1]-1,3,3,sk);P(h[0]+1,h[1]+1,skd);return}
 d.el(OX+Math.round(S.bend*2),OY-1,8,2,'rgba(0,0,0,.26)');
 // legs: far leg first, darker; knees come forward as the porter crouches; feet stay planted unless walking
 for(const f of[-1,1]){const foot=Math.round(f*(1+4*S.stride))+(S.bend>.05?Math.round(f*1):0),knee=[Math.round(f*1+5*S.bend+S.stride*f*2),-7+Math.round(S.bend*1)];const c=f<0?lgd:lg;
  line(P,hip[0]+f,hip[1],knee[0],knee[1],2,c);line(P,knee[0],knee[1],foot,-3,2,c);R(foot-1,-2,4,2,shoe);P(foot+2,-2,f<0?shoe:'#3a2a20')}
 // far arm reaches for the far side of the load (it stays behind the body and the load)
 const fh=[S.hx+3,S.hy-1],fe=elbow(fh);line(P,sh[0]-1,sh[1]+2,fe[0]+1,fe[1],2,rbd);line(P,fe[0]+1,fe[1],fh[0],fh[1],2,rbd);R(fh[0],fh[1],2,2,skd);
 // jacket: stacked spans from the hip to the shoulder, a dark back edge, a lit front, the belt a third of the way up
 const n=Math.max(1,Math.round(Math.hypot(sh[0]-hip[0],sh[1]-hip[1])));
 for(let i=-2;i<=n;i++){const t=Math.max(0,i)/n,cx=Math.round(hip[0]+(sh[0]-hip[0])*t),cy=Math.round(hip[1]+(sh[1]-hip[1])*Math.max(0,i)/n)+(i<0?-i:0);
  R(cx-3,cy,7,1,rb);P(cx-4,cy,rbd);P(cx+3,cy,rbl);if(i==Math.round(n*.3)){R(cx-3,cy,7,1,o.beltc||'#2a1a10')}}
 R(hip[0]-4,hip[1]+2,9,1,rbd);// hem
 // collar crossing to the right (jiaoling) seen side-on
 P(sh[0]+2,sh[1]+1,shade(rb,.55));P(sh[0]+1,sh[1]+2,shade(rb,.55));
 // head tips forward with the bend. v1.33 (art brief): the broad chibi head and conical bamboo hat of folk.js
 const hx=sh[0]+1+Math.round(S.bend*2),hy=sh[1]-1;const x0=hx-6,y0=hy-13;
 R(hx-1,hy-1,3,2,skd);R(x0+1,y0,12,13,sk);R(x0,y0+2,14,9,sk);R(x0+2,y0+13,9,1,skd);R(x0+13,y0+3,1,8,skd);
 R(x0,y0,8,6,hr);R(x0,y0+2,4,8,hr);R(x0+1,y0-1,10,1,hr);P(x0+5,y0+1,shade(hr,1.7));// hair, swept back
 R(x0+10,y0+6,1,3,'#2b1b14');P(x0+11,y0+6,'#ffffff');P(x0+11,y0+10,'#e89a8a');P(x0+14,y0+8,skd);// eye with a glint, cheek, nose
 {const c='#dcc07e',cd='#a88a48',cl='#f2dc9c';for(let k=0;k<6;k++){const w=6+k*4;R(x0+7-w/2,y0-6+k,w,1,k%2?c:cl)}R(x0-7,y0,28,2,c);R(x0-7,y0+1,28,1,cd);for(let x=x0-5;x<x0+20;x+=4)P(x,y0,cd)}}

// ---------- loads: each good gets a shape you can read at a glance ----------
const SACK={rice:['#e9dcb4','#c8b488','#fff4d0'],wheat:['#d8bf86','#b09660','#f0dca8'],soy:['#cdb98a','#a8946a','#e8d8aa'],salt:['#e8e6de','#bcbab0','#ffffff'],flour:['#f0ebdc','#c8c2b0','#ffffff'],
 tea:['#b8a878','#8a7a50','#d8c898'],leaves:['#a8b878','#7a8a50','#c8d898'],cocoon:['#ece4d0','#c8bca0','#ffffff'],pepper:['#c89a6a','#9a6e48','#e8b888'],arom:['#c8a878','#9a7a50','#e8c898'],herbs:['#a8a878','#7a7a50','#c8c898'],mulb:['#a8b878','#7a8a50','#c8d898']};
const STONE={stone:['#a8a294','#7f7a6e','#c8c2b4'],copper:['#b87a4a','#8a5230','#e0a070'],iron:['#6a6a72','#46464e','#9a9aa4'],gold:['#e0b040','#a07818','#fff0a0'],silver:['#c8ccd4','#8a8e96','#ffffff'],jade:['#7fc8a0','#4f9870','#b8f0d0']};
const BASKET={fish:'#7a9ab0',game:'#8a5a3a',greens:'#5aa846',lotus:'#e8a8b8',buns:'#f4ecd8'};
export const cargoKind=g=>SACK[g]?'sack':STONE[g]?'stone':g=='logs'?'logs':g=='planks'?'planks':g=='water'?'bucket':g=='wine'?'jar':g=='clay'?'clay':BASKET[g]?'basket':g=='silk'||g=='hide'?'bolt':'crate';
export function cargoTex(g,icon){const k=cargoKind(g);return mk(16,14,({r,p,el,X})=>{
 if(k=='sack'){const[c,cd,cl]=SACK[g];r(2,5,12,8,cd);r(3,4,10,9,c);r(5,2,6,3,c);r(6,1,4,1,cd);r(4,5,7,1,cl);r(5,3,3,1,cl);r(3,12,10,1,cd);r(6,4,4,1,'#8a6a40');p(9,8,cd);p(6,10,cd)}// tied neck
 else if(k=='stone'){const[c,cd,cl]=STONE[g];r(2,5,12,8,c);r(2,11,12,2,cd);r(13,5,1,8,cd);r(2,5,12,1,cl);r(3,6,4,1,cl);p(8,8,cd);p(5,9,cd);if(g!='stone'){p(10,7,cl);p(4,8,cl)}}
 else if(k=='logs'){for(const[y,x]of[[9,1],[9,8],[5,4]]){r(x,y,8,4,'#7a5030');r(x,y,8,1,'#9a6a40');el(x+7,y+1,1,1,'#c8a070');p(x+7,y+1,'#a07848')}}// three logs, cut ends out
 else if(k=='planks'){for(let i=0;i<4;i++){r(1,4+i*2,14,2,i%2?'#c09060':'#d0a070');r(1,4+i*2,14,1,'#e0b888')}r(1,12,14,1,'#8a6040')}
 else if(k=='bucket'){r(3,4,10,9,'#8a5a32');r(3,4,10,1,'#b07848');r(4,5,8,2,'#5aa0c8');r(4,5,8,1,'#8ac8e8');r(3,8,10,1,'#4a3020');r(3,11,10,1,'#4a3020');r(2,1,1,4,'#6b4430');r(13,1,1,4,'#6b4430');r(3,0,10,1,'#6b4430')}
 else if(k=='jar'){r(4,4,8,9,'#7a3a2a');r(3,6,10,5,'#7a3a2a');r(5,2,6,2,'#5a2a1a');r(4,6,2,4,'#a85a40');r(5,1,6,1,'#d8c38a');r(6,7,4,3,'#e0a63a');p(7,8,'#a8352a')}// wine jar with a paper seal
 else if(k=='clay'){r(2,6,12,7,'#a8603a');r(3,5,10,1,'#c87a4a');r(2,11,12,2,'#7a4428');p(5,8,'#c87a4a');p(10,9,'#7a4428')}
 else if(k=='basket'){r(2,6,12,7,'#b08848');for(let x=3;x<14;x+=2)r(x,6,1,7,'#8a6838');r(2,6,12,1,'#d0a860');r(2,12,12,1,'#7a5828');const f=BASKET[g];r(3,3,10,3,f);p(5,3,shade(f,1.2));p(9,4,shade(f,.8));p(11,3,shade(f,1.2))}
 else if(k=='bolt'){const c=g=='silk'?'#c8463a':'#9a6a40';r(1,6,14,7,c);r(1,6,14,1,shade(c,1.25));r(1,12,14,1,shade(c,.7));el(2,9,1,3,shade(c,.8));el(14,9,1,3,shade(c,.8));r(5,6,1,7,'#e0a63a');r(10,6,1,7,'#e0a63a')}
 else{r(1,3,14,10,'#8a5a32');r(1,3,14,1,'#b07848');r(1,12,14,1,'#5a3a20');r(1,3,1,10,'#6b4430');r(14,3,1,10,'#5a3a20');if(icon)X.drawImage(icon,2,1,12,12,3,4,10,9);else{r(3,5,10,1,'#6b4430');r(3,9,10,1,'#6b4430')}}},1)}
// two hands holding the load from the front (walking south), one canvas per skin tone
export function handsTex(skin){return mk(18,5,({r,p})=>{const s=SKIN[skin],sd=SKD[skin];r(1,1,3,3,s);r(14,1,3,3,s);p(3,3,sd);p(16,3,sd)},1)}

// ---------- texture cache: built on first use, never per tick ----------
// v1.28 (Alvin: lag in town): each new pose costs two drawn canvases and two GPU uploads. They are made lazily, and a busy
// town asked for dozens in one frame. Now at most two new poses are drawn per frame; a porter waiting on one shows the
// nearest pose already made for that robe and action, and gets the right one a frame or two later.
const PF={frame:-1,n:0,last:{}};
export function ensurePorterFrame(scene,robe,f,platform){const key='pk'+robe+'_'+f.key;if(scene.textures.exists(key+'b'))return key;
 const fr=scene.game.loop.frame,act0=(f.key.match(/^[a-z]+/)||[''])[0],lk=robe+'_'+act0;if(PF.frame!==fr){PF.frame=fr;PF.n=0}
 if(PF.n>=2){const old=PF.last[lk];if(old&&scene.textures.exists(old+'b'))return old}PF.n++;PF.last[lk]=key;
 const o=PORTER_LOOK[robe%PORTER_LOOK.length];const[act]=f.key.match(/^[a-z]+/);const S=act=='carry'?sample('carry',0,f.d,0):sample(act,f.t,0,platform);
 scene.textures.addCanvas(key+'b',porterBody(scene,S)||mk(CW,CH,d=>drawSide(d,o,S,'b'),1));scene.textures.addCanvas(key+'a',mk(CW,CH,d=>drawSide(d,o,S,'a'),1));return key}
export function ensureCargo(scene,g,ITEM){const key='cg_'+g;if(!scene.textures.exists(key))scene.textures.addCanvas(key,cargoTex(g,ITEM&&ITEM[g]));return key}
export function ensureHands(scene,skin){const key='ph_hands'+skin;if(!scene.textures.exists(key))scene.textures.addCanvas(key,handsTex(skin));return key}
export const LOOK_SKIN=robe=>(PORTER_LOOK[robe%PORTER_LOOK.length].skin||0);
