// folk.js (v1.33, Qingshui art brief): three professions redrawn whole at final pixel size, no row-dropping squash.
// Each figure is authored on the same 32x50 sheet as chars.js chibi() with the feet on rows 44-45 and the body centred
// on x=16, so foot anchors, bubbles and every existing frame key (down0-3, downi, up0-3, upi, side0-3, sidei) still
// line up. Broad head, short visible feet, sleeves drawn apart from the body, a hat or load you can read at a glance,
// and a weighted two-tone shadow. The fighting frames (a0-3, h, k) still come from chibi().
import {mk} from './art.js';
import {SKIN,SKD,shade,PEOPLE,PORTER_LOOK} from './chars.js';

const INK='#2b1b14';
// o: {robe, trim, legs, shoe, len:'long'|'short', hat:'guard'|'merch'|'cone', skin, hair, beard, spear, hug, basket, abacus, sash}
export function folk(o){const F={};const sk=SKIN[o.skin||0],skd=SKD[o.skin||0],hr=o.hair||'#2a1a10',rb=o.robe,rbd=shade(rb,.72),rbl=shade(rb,1.18),rbx=shade(rb,.55),
 tr=o.trim||'#efe3c0',lg=o.legs||'#3a2a20',lgd=shade(lg,.75),shoe=o.shoe||'#1d140e',long=o.len=='long';
 const draw=(dir,f)=>mk(32,50,({r,p,el})=>{const st=f=='i'?0:[1,0,-1,0][f],oy=f=='i'||f%2==0?0:-1,side=dir=='side',back=dir=='up';
  const R=(x,y,w,h,c)=>r(x,y+oy,w,h,c),P=(x,y,c)=>p(x,y+oy,c);
  // weighted shadow: a soft ellipse and a darker core under the feet
  el(16,45,9,2,'rgba(0,0,0,.22)');el(16,45,5,1,'rgba(0,0,0,.22)');
  // ---- carried basket on the back (merchant): seen behind in front view, whole from behind and side ----
  if(o.basket&&!back&&!side){R(9,22,14,4,'#9a7238');R(9,22,14,1,'#c8a060')}
  // ---- legs and feet: short, planted; the lifted foot rises a pixel ----
  if(side){const a=15+st*2,b=15-st*2;for(const[x,c]of[[b,lgd],[a,lg]]){if(!long)r(x,39,3,5,c);r(x,44,4,2,shoe);p(x+3,45,shoe)}}
  else{const la=st>0?1:0,ra=st<0?1:0;if(!long){r(12,39,3,5-la,lg);r(17,39,3,5-ra,lg);r(14,39,1,5-la,lgd);r(19,39,1,5-ra,lgd)}
   r(11,44-la,4,2,shoe);r(17,44-ra,4,2,shoe);p(12,44-la,shade(shoe,1.6));p(18,44-ra,shade(shoe,1.6))}
  // ---- body: a jacket to the hip, or a robe to the ankle ----
  const hem=long?44:39;
  if(side){R(11,26,10,hem-26-(long?1:0),rb);R(11,26,2,hem-26-(long?1:0),rbd);R(19,27,2,hem-27-(long?1:0),rbl);if(long){R(10,36,12,hem-37,rb);R(10,hem-2,12,1,rbd)}R(11,hem-1-(long?1:0)+(long?0:0),10,1,rbx);
   if(o.sash){R(11,33,10,2,o.sash);P(12,35,o.sash);P(12,36,shade(o.sash,.7))}}
  else{for(let y=26;y<hem;y++){const k=Math.min(2,Math.floor((y-26)/4)),x0=10-k+(y>=38&&long?-1:0),w=12+2*k+(y>=38&&long?2:0);R(x0,y,w,1,rb);P(x0,y,rbd);P(x0+w-1,y,rbd)}
   R(9+(long?-1:0),hem-1,14+(long?2:0),1,rbx);
   if(!back){// crossed collar, belt or sash, trim down the front
    for(let i=0;i<4;i++){P(13+i,26+i,tr);P(18-i,26+i,shade(tr,.85))}P(15,30,rbx);P(16,30,rbx);R(15,31,2,hem-32,rbd);
    if(o.sash){R(10,33,12,2,o.sash);R(10,33,12,1,shade(o.sash,1.2));P(13,35,o.sash);P(13,36,shade(o.sash,.7))}
    if(o.abacus){R(18,35,5,4,'#6b4430');R(19,36,3,2,'#3a2a1c');P(19,36,'#e0a63a');P(21,37,'#e0a63a')}}
   else{R(15,27,2,hem-28,rbd);if(o.sash)R(10,33,12,2,o.sash)}}
  // ---- sleeves, apart from the body, swinging opposite the legs ----
  if(o.hug&&!side){// both forearms come forward to hold a load against the chest (hands are drawn over the load)
   if(back){R(6,27,3,8,rbd);R(23,27,3,8,rbd)}else{R(6,27,3,5,rb);R(7,31,4,3,rb);R(23,27,3,5,rbd);R(21,31,4,3,rbd);P(6,27,rbl)}}
  else if(side){const ax=14-st*2;R(ax,27,4,8,rbd);R(ax,27,4,1,rbl);R(ax+1,28,2,6,rb);R(ax,35,3,2,sk);P(ax+2,36,skd)}
  else{const al=-st,ar=st;R(6,27+al,3,8,rb);P(6,27+al,rbl);R(8,28+al,1,6,rbx);R(23,27+ar,3,8,rbd);R(23,28+ar,1,6,rbx);
   if(!back){R(6,35+al,3,2,sk);R(23,35+ar,3,2,skd)}else{R(6,35+al,3,1,skd);R(23,35+ar,3,1,skd)}}
  // ---- head: broad and round ----
  const hx=side?1:0;R(10+hx,11,12,15,sk);R(8+hx,13,16,11,sk);R(9+hx,12,14,13,sk);R(11+hx,25,10,1,skd);R(22+hx,14,1,9,skd);R(13+hx,25,6,1,skd);
  if(back){R(8,12,16,12,hr);R(9,11,14,1,hr);R(10,24,12,1,shade(hr,.8));R(11,13,5,1,shade(hr,1.6))}
  else if(side){R(9,11,11,5,hr);R(8,13,5,9,hr);R(10,10,8,1,hr);P(12,12,shade(hr,1.6));R(19,19,1,2,INK);P(20,19,'#ffffff');P(21,22,'#e89a8a');P(23,20,skd);
   if(o.beard){R(18,23,5,3,o.beard);P(22,22,o.beard)}}
  else{R(9,11,14,4,hr);R(8,13,2,6,hr);R(22,13,2,6,hr);R(10,15,4,1,hr);R(18,15,4,1,hr);R(12,12,5,1,shade(hr,1.6));
   // eyes with a glint, blush, a small mouth
   R(11,18,2,3,INK);R(19,18,2,3,INK);P(11,18,'#ffffff');P(19,18,'#ffffff');P(10,21,'#e89a8a');P(22,21,'#e89a8a');R(15,22,2,1,'#8a3a2a');
   if(o.beard){R(12,23,8,1,o.beard);R(14,24,4,2,o.beard);P(13,22,o.beard);P(18,22,o.beard)}}
  // ---- headwear: each profession's own silhouette ----
  if(o.hat=='guard'){// a dark lacquered dome cap with a turned-up brim and a red tassel on top
   const c='#262a36',cl='#4a5064';R(8+hx,6,16,8,c);R(9+hx,5,14,1,c);R(10+hx,4,12,1,c);R(11+hx,6,6,1,cl);R(10+hx,7,2,4,cl);R(7+hx,12,18,2,'#3a3f50');R(7+hx,12,18,1,'#5a6078');
   R(14+hx,1,4,3,'#c2412d');R(15+hx,0,2,1,'#e0563a');P(16+hx,4,'#e0a63a');if(back)R(14,14,4,4,c)}
  if(o.hat=='merch'){// a tall square scholar-merchant's cap (dongpo jin), black, with a lit edge
   const c='#1e1e22';R(10+hx,4,12,9,c);R(9+hx,11,14,3,c);R(11+hx,5,1,6,'#3a3a42');R(10+hx,4,12,1,'#46464e');R(15+hx,6,2,5,'#2a2a30');if(side)R(8,10,3,4,c)}
  if(o.hat=='cone'){// a broad conical bamboo hat: wider than the shoulders, so the porter reads at any distance
   const c='#dcc07e',cd='#a88a48',cl='#f2dc9c';for(let k=0;k<6;k++){const w=6+k*4;R(16-w/2+hx,6+k,w,1,k%2?c:cl)}R(2+hx,12,28,2,c);R(2+hx,13,28,1,cd);R(3+hx,14,26,1,'rgba(0,0,0,.25)');
   for(let x=5;x<28;x+=4)P(x+hx,12,cd);P(16+hx,5,cd);if(!back&&!side)R(12,15,8,1,'rgba(0,0,0,.18)')}
  // ---- what they carry ----
  if(o.spear){const sx=side?24:26;r(sx,3,1,42,'#6b4430');r(sx+1,3,1,42,'#4a2e1a');r(sx-1,0,3,4,'#c8ccd4');p(sx,-1,'#f4f6f8');p(sx,0,'#ffffff');r(sx-1,4,3,1,'#8a8e96');r(sx-1,5,3,3,'#c2412d');p(sx,8,'#a8352a')}
  if(o.basket&&(back||side)){const bx=back?9:5;R(bx,20,back?14:7,13,'#b08848');for(let x=bx+1;x<bx+(back?14:7);x+=2)R(x,21,1,11,'#8a6838');R(bx,20,back?14:7,1,'#d8b06a');R(bx,26,back?14:7,1,'#8a6838');R(bx+2,18,back?10:4,2,'#5aa846');P(bx+3,17,'#8fd06a')}
 },1);
 for(const dir of['down','up','side']){for(let f=0;f<4;f++)F[dir+f]=draw(dir,f);F[dir+'i']=draw(dir,'i')}return F}

// the three looks: a yamen guard, a travelling merchant, and the porters (one per robe colour, as before)
export const GUARD={robe:'#3b4f74',trim:'#efe3c0',legs:'#2a2f3e',hat:'guard',sash:'#b8342a',spear:1,skin:1};
export const MERCH={robe:'#8a3f2a',trim:'#e0a63a',legs:'#3a2a20',len:'long',hat:'merch',beard:'#2a1a10',basket:1,abacus:1,sash:'#5a2a1a'};
export const porterLook=o=>({robe:o.robe,legs:o.legs||'#4a3a2a',trim:'#efe3c0',hat:'cone',sash:'#6b4430',skin:o.skin||0});

// swap the walking and standing frames in; keep each sprite's fighting frames
const swap=(k,o)=>{if(!PEOPLE[k])return;Object.assign(PEOPLE[k],folk(o))};
swap('soldier',GUARD);swap('soldier_nw',{...GUARD,spear:0});swap('hero_fu',MERCH);
PORTER_LOOK.forEach((o,i)=>{const L=porterLook(o);swap('porter'+i,L);swap('porterh'+i,{...L,hug:1})});
