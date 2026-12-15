import {PEOPLE,heroKey,weaponOf} from './chars.js';
import {S} from './state.js';
// fightfx.js: makes every blow readable. Armed fighters switch to a hands-free sprite while striking and their
// weapon is drawn on top: a spearman lowers his spear, draws it back and drives it out at the foe, then pulls it in;
// a swordsman raises the sabre and cuts down and across. The one struck flashes, is knocked back and staggers,
// and the fallen drop with a puff of dust. Units keep their logical x,y; offset() gives the visual shift and tilt.
const SPEAR=new Set(['soldier','jinfoot','xiafoot','liaofoot','q3_banditgrey','q3_songcavalry','q3_jincavalry']);
const SABRE=new Set(['escort','bandit','jinrider','xiarider','liaorider','q3_banditred','q3_liaocavalry']);
const SPEAR_MS=440,CUT_MS=400;
// fighters drawn with real attack frames (chars.js POSES): wind-up, strike, follow-through, recover, flinch, block
const kindOf=k=>k=='hero'?heroKey(S):k;
const posed=k=>{const P=PEOPLE[kindOf(k)];return P&&P.a0};
export const posedKind=k=>!!posed(k);
export function fightTextures(add){
 const r=(x,a,c,w,h,col)=>{x.fillStyle=col;x.fillRect(a,c,w,h)};
 // sabre: wrapped grip, brass guard, curved single-edged blade
 const b=document.createElement('canvas');b.width=22;b.height=6;let x=b.getContext('2d');
 r(x,0,2,5,2,'#4a2a1a');r(x,1,2,1,2,'#6a4a2a');r(x,5,1,1,4,'#c8a040');r(x,6,2,12,2,'#c8ccd4');r(x,6,3,12,1,'#8a8e96');r(x,7,2,10,1,'#f0f4f8');r(x,18,1,3,2,'#c8ccd4');r(x,21,1,1,1,'#e8ecf0');add('fx_blade',b);
 // spear: long ash shaft, red horsehair tassel, leaf-shaped steel head
 const s=document.createElement('canvas');s.width=48;s.height=7;x=s.getContext('2d');
 r(x,0,3,38,1,'#7a5230');r(x,0,4,38,1,'#5a3a20');r(x,35,1,3,5,'#c2412d');r(x,34,2,1,3,'#a8352a');r(x,38,2,2,3,'#8a8e96');r(x,40,2,5,3,'#d8dce4');r(x,40,3,7,1,'#f4f6f8');r(x,45,3,3,1,'#d8dce4');add('fx_spear',s);
 const d=document.createElement('canvas');d.width=6;d.height=6;x=d.getContext('2d');x.fillStyle='rgba(230,220,200,.9)';x.beginPath();x.arc(3,3,3,0,7);x.fill();add('fx_dust',d);
 const k=document.createElement('canvas');k.width=7;k.height=7;x=k.getContext('2d');r(x,3,0,1,7,'#fff6c8');r(x,0,3,7,1,'#fff6c8');r(x,2,2,3,3,'#ffffff');add('fx_spark',k);
 // the squad's banner: a red pennant on a pole
 const bn=document.createElement('canvas');bn.width=12;bn.height=22;x=bn.getContext('2d');r(x,0,0,1,22,'#5a3a20');r(x,1,1,9,7,'#b8342a');r(x,1,8,6,2,'#b8342a');r(x,1,1,9,1,'#d8564a');r(x,4,3,3,1,'#f4d27a');r(x,5,3,1,4,'#f4d27a');add('fx_banner',bn)}
const ease=t=>1-(1-t)*(1-t);
// how far the weapon is pushed out (px) at a moment of the strike
function reach(a,t){if(a.w=='spear'){const p=t/SPEAR_MS;if(p<.28)return-7*(p/.28);if(p<.46)return-7+27*ease((p-.28)/.18);if(p<.6)return 20;return 20*(1-(p-.6)/.4)}
 const p=t/CUT_MS;return p<.3?-3*(p/.3):p<.55?-3+9*ease((p-.3)/.25):6*(1-(p-.55)/.45)}
const dur=a=>a.w=='spear'?SPEAR_MS:a.w=='cut'?CUT_MS:240;
// attacker: lunge toward the target and strike with the weapon in hand
export function swing(sc,u,tgt,kind){const now=sc.time.now;const dx=tgt.x-u.x,dy=tgt.y-u.y,L=Math.hypot(dx,dy)||1;
 const w=SPEAR.has(kind)?'spear':kind=='beast'?'beast':'cut';const A={t0:now,nx:dx/L,ny:dy/L,w,k:kind};u.atk=A;if(w=='beast')return;
 if(posed(kind)){// the frames carry the weapon; add the flash of contact at the moment of the strike
  const dir=dx<0?-1:1,wk=weaponOf({weapon:SPEAR.has(kind)?'spear':null,sheath:1});const T=dur(A);sc.time.delayedCall(T*.38,()=>{if(!u||u.hp<=0&&u.hp!=null)return;
   if(w=='spear')spark(sc,u.x+dir*30,u.y-20,u.y+3);else{const arc=sc.add.image(u.x+dir*16,u.y-22,'fx_slash').setDepth(u.y+3).setFlipX(dir<0);sc.tweens.add({targets:arc,alpha:{from:.9,to:0},scale:{from:.8,to:1.35},duration:220,onComplete:()=>arc.destroy()})}});return}
 const dir=dx<0?-1:1;
 if(w=='spear'){// angle the spear at the foe, but keep it near level
  const ang=Math.max(-.6,Math.min(.6,Math.atan2(dy-6,Math.abs(dx)||1)));const img=sc.add.image(0,0,'fx_spear').setOrigin(.28,.5).setFlipX(dir<0);
  const o={t:0};let hit=0;sc.tweens.add({targets:o,t:SPEAR_MS,duration:SPEAR_MS,onUpdate:()=>{if(!img.active)return;const e=reach(A,o.t);const[bx,by]=body(A,o.t);
    const hx=u.x+bx+dir*3,hy=u.y+by-20;img.setPosition(hx+Math.cos(ang)*e*dir,hy+Math.sin(ang)*e).setRotation(dir>0?ang:-ang).setDepth(u.y+2);
    if(!hit&&o.t>SPEAR_MS*.42){hit=1;spark(sc,hx+Math.cos(ang)*(e+30)*dir,hy+Math.sin(ang)*(e+30),u.y+3)}},onComplete:()=>img.destroy()});return}
 // sabre: raised high behind the head, then cut down and through
 const img=sc.add.image(0,0,'fx_blade').setOrigin(.12,.5).setFlipY(dir<0);const o={t:0};let hit=0;
 sc.tweens.add({targets:o,t:CUT_MS,duration:CUT_MS,onUpdate:()=>{if(!img.active)return;const p=o.t/CUT_MS;const[bx,by]=body(A,o.t);const a=p<.3?-150+20*(p/.3):p<.55?-130+165*ease((p-.3)/.25):35-25*((p-.55)/.45);
   const hx=u.x+bx+dir*4,hy=u.y+by-22;img.setPosition(hx,hy).setAngle(dir>0?a:180-a).setDepth(u.y+2);
   if(!hit&&p>.45){hit=1;const arc=sc.add.image(hx+dir*12,hy+4,'fx_slash').setDepth(u.y+3).setFlipX(dir<0);sc.tweens.add({targets:arc,alpha:{from:.85,to:0},scale:{from:.8,to:1.3},duration:200,onComplete:()=>arc.destroy()})}},onComplete:()=>img.destroy()})}
function spark(sc,x,y,d){const s=sc.add.image(x,y,'fx_spark').setDepth(d+5).setScale(.6);sc.tweens.add({targets:s,scale:1.6,alpha:0,angle:45,duration:180,onComplete:()=>s.destroy()})}
// the one struck: knocked back and staggering
export function recoil(sc,v,from){const dx=v.x-from.x,dy=v.y-from.y,L=Math.hypot(dx,dy)||1;v.rec={t0:sc.time.now,nx:dx/L,ny:dy/L}}
// a parry: the weapon comes up across the body and steel rings, no damage shown
export function block(sc,v,from){v.guard=sc.time.now+320;v.gflip=from.x<v.x;spark(sc,(v.x+from.x)/2,v.y-24,v.y+4)}
// the body's lean into the blow, t ms into the strike
function body(A,t){if(t>=dur(A))return[0,0];const e=A.w=='beast'?(t<90?t/90:1-(t-90)/150)*7:reach(A,t)*.35;return[A.nx*e,A.ny*e*.5]}
// visual offset for a unit right now: [ox, oy, angle]
export function offset(u,now){let ox=0,oy=0,a=0;
 if(u.atk){const t=now-u.atk.t0;if(t<dur(u.atk)){[ox,oy]=body(u.atk,t);const k=u.atk.w=='beast'||posed(u.atk.k)?0:Math.max(0,reach(u.atk,t))/20;a+=(u.atk.nx>0?1:-1)*(u.atk.w=='spear'?6:10)*k}else u.atk=null}
 if(u.rec){const t=now-u.rec.t0;if(t<300){const k=t<60?t/60:1-(t-60)/240;ox+=u.rec.nx*6*k;oy+=u.rec.ny*3*k;a-=(u.rec.nx>0?-1:1)*(u.pz?5:14)*k}else u.rec=null}
 return[ox,oy,a]}
// the frame to show while striking: the hands-free sprite, side-on toward the foe
export function frame(u,k,now){const kk=kindOf(k);
 if(posed(k)){if(u.atk&&u.atk.w!='beast'){const t=now-u.atk.t0,D=dur(u.atk);if(t<D){const p=t/D;return{k:'c_'+kk+'_a'+(p<.32?0:p<.5?1:p<.7?2:3),flip:u.atk.nx<0}}}
  if(u.rec&&now-u.rec.t0<300)return{k:'c_'+kk+'_h',flip:u.rec.nx>0};if(u.guard&&now<u.guard)return{k:'c_'+kk+'_k',flip:!!u.gflip};return null}
 if(!u.atk||u.atk.w=='beast'||!(SPEAR.has(k)||SABRE.has(k)))return null;if(now-u.atk.t0>=dur(u.atk))return null;return{k:'c_'+k+'_nw_sidei',flip:u.atk.nx<0}}
export function dust(sc,x,y,n=5){for(let i=0;i<n;i++){const d=sc.add.image(x+(Math.random()-.5)*10,y-2,'fx_dust').setDepth(y+1).setScale(.6+Math.random()*.6);sc.tweens.add({targets:d,x:d.x+(Math.random()-.5)*18,y:d.y-4-Math.random()*6,alpha:0,scale:d.scale*1.8,duration:450+Math.random()*250,onComplete:()=>d.destroy()})}}
