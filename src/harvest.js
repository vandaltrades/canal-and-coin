// harvest.js: every time a farm, pen or pit yields a load, a worker is seen doing the work: reapers swing
// sickles through the paddy and bundles of sheaves pile up, tea pickers strip the bushes, the butcher leads an
// ox or sheep out of the herd and slaughters it, hunters loose an arrow at a deer, fishermen haul a net, and
// quarrymen and miners swing picks in a spray of chips. Then the load (its goods icon) rises from the spot.
import {T} from './art.js';
import {B} from './data.js';
const B_OUT=b=>b.ore||B[b.k].out;
import {S} from './state.js';
import {harvestSfx,SFX} from './audio.js';
const KIND={rice:'reap',leaves:'pick',mulb:'pick',stock:'slaughter',game:'hunt',fish:'net',stone:'pick_ax',clay:'dig',copper:'pick_ax',iron:'pick_ax',gold:'pick_ax',water:'draw'};
const WHO={reap:'farmhand',pick:'farmhand',slaughter:'butcher',hunt:'hunter',net:'farmhand',pick_ax:'woodcutter',dig:'woodcutter',draw:'farmhand'};
export default class Harvest{
 constructor(sc){this.sc=sc;this.live=[]}
 // a gatherer at work on a tree or rock: blows, chips and sounds until the job is done
 work(b,at){const sc=this.sc;if(S.visiting)return;const x=at[0]*T+16,y=at[1]*T+24;const g=B_OUT(b);let n=0;const ev=sc.time.addEvent({delay:650,loop:true,callback:()=>{if(++n>14||!S.town.bl[b.id]){ev.remove();return}const cam=sc.cameras.main.worldView;if(cam.contains(x,y)){harvestSfx(g);this.bits(x,y-4,g=='stone'?'pick_ax':'dig',g)}}})}
 play(b,g,spot,dur){const sc=this.sc;if(S.visiting)return;
  if(spot&&g=='game'){const cam=sc.cameras.main.worldView;if(cam.contains(spot[0]*T,spot[1]*T))return this.hunt({x:spot[0],y:spot[1]-1,w:1,h:1},g);return}
  if(spot){const cam=sc.cameras.main.worldView;const x=spot[0]*T+16,y=spot[1]*T+24;if(cam.contains(x,y))harvestSfx(g);this.bits(x,y,g=='stone'?'pick_ax':'dig',g);const ic=sc.add.image(x,y-20,'i_'+g).setDepth(9000);sc.tweens.add({targets:ic,y:y-40,alpha:0,duration:900,onComplete:()=>ic.destroy()});return}
  if(!sc.vis||!sc.vis[b.id])return;harvestSfx(g);if(this.live.length>8)return;const k=KIND[g]||'pick_ax';
  const cx=(b.x+Math.random()*b.w)*T,cy=(b.y+.4+Math.random()*(b.h-.4))*T+20;
  if(k=='slaughter')return this.slaughter(b,g);if(k=='hunt')return this.hunt(b,g);
  const man=sc.add.image(cx,cy,'c_'+WHO[k]+'_side0').setOrigin(.5,1).setDepth(cy+1).setAlpha(0);const flip=Math.random()<.5;man.setFlipX(flip);const dir=flip?-1:1;
  const tool=sc.add.graphics().setDepth(cy+2);const job={parts:[man,tool],t:0};this.live.push(job);
  sc.tweens.add({targets:man,alpha:1,duration:250});
  const swings=k=='net'?Math.max(2,Math.round((dur||2)/1.3)):Math.max(3,Math.round((dur||1.5)/.55));let n=0;
  const drawTool=a=>{tool.clear();const hx=cx+dir*6,hy=cy-18;const ex=hx+Math.cos(a)*dir*11,ey=hy+Math.sin(a)*11;
   if(k=='reap'){tool.lineStyle(2,0x6b4a2a).lineBetween(hx,hy,ex,ey);tool.lineStyle(2,0xd8dce0).beginPath();tool.arc(ex+dir*-2,ey,4,dir>0?-1.6:1.6-Math.PI,dir>0?1:Math.PI-1);tool.strokePath()}
   else if(k=='pick'){tool.fillStyle(0x6a8a3a).fillCircle(hx+dir*4,hy+2,3)}
   else if(k=='draw'){tool.lineStyle(1,0x5a3a20).lineBetween(hx,hy,hx,hy+8+Math.sin(a)*3);tool.fillStyle(0x7a5a3a).fillRect(hx-3,hy+8+Math.sin(a)*3,6,5)}
   else if(k=='net'){tool.lineStyle(1,0xd8c8a0,.9);const r=4+a*6;tool.strokeCircle(cx+dir*18,cy-4,r);tool.lineBetween(hx,hy,cx+dir*18,cy-4)}
   else{tool.lineStyle(2,0x6b4a2a).lineBetween(hx,hy,ex,ey);tool.lineStyle(2,0x9aa0a8).lineBetween(ex-4,ey-dir*0,ex+4,ey+2)}};
  const swing=()=>{if(n>=swings){return this.finish(job,cx,cy-20,g)}n++;const o={a:-1.4};
   sc.tweens.add({targets:o,a:k=='net'?2:.9,duration:k=='net'?700:260,ease:'Quad.easeIn',onUpdate:()=>drawTool(o.a),onComplete:()=>{this.bits(cx+dir*14,cy-4,k,g);if(n>1&&n%2==0&&sc.cameras.main.worldView.contains(cx,cy))harvestSfx(g);if(k=='reap'||k=='pick'){man.x+=dir*3;tool.x+=dir*3}sc.time.delayedCall(k=='net'?500:300,swing)}})};
  sc.time.delayedCall(260,swing)}
 // flying chaff, leaves, chips or splashes where the tool lands
 bits(x,y,k,g){const sc=this.sc;const col=k=='reap'?[0xe8c860,0xb8a040,0x8aa040]:k=='pick'?[0x5a9a3a,0x8cc466]:k=='net'?[0xa8d8f0,0xffffff]:k=='dig'?[0x9a6a4a,0x7a5038]:[0xb0b0a8,0xe0dcd0,0x8a8478];
  for(let i=0;i<6;i++){const p=sc.add.rectangle(x,y,2,2,col[i%col.length]).setDepth(y+5);sc.tweens.add({targets:p,x:x+(Math.random()-.5)*26,y:y-6-Math.random()*14,alpha:0,duration:420+Math.random()*200,ease:'Quad.easeOut',onComplete:()=>p.destroy()})}
  if(k=='reap'){const sh=sc.add.graphics().setDepth(y);sh.fillStyle(0xd8b850).fillRect(x-2,y-7,4,7);sh.fillStyle(0x8a6a2a).fillRect(x-3,y-4,6,1);sc.tweens.add({targets:sh,alpha:0,delay:1600,duration:600,onComplete:()=>sh.destroy()})}}
 finish(job,x,y,g){const sc=this.sc;const ic=sc.add.image(x,y,'i_'+g).setDepth(9000).setScale(1.3);
  sc.tweens.add({targets:ic,y:y-22,alpha:0,duration:1100,ease:'Quad.easeOut',onComplete:()=>ic.destroy()});
  sc.tweens.add({targets:job.parts,alpha:0,delay:300,duration:400,onComplete:()=>{job.parts.forEach(p=>p.destroy());this.live=this.live.filter(j=>j!=job)}})}
 beasts(sp,b,r){const L=this.sc.life;if(!L)return[];const cx=(b.x+b.w/2)*T,cy=(b.y+b.h/2)*T;return L.extra.filter(e=>e.k=='beast'&&sp.includes(e.sp)&&!e.dead&&Math.hypot(e.x-cx,e.y-cy)<r*T)}
 // the butcher walks into the pen, two cleaver blows, the beast keels over and is dragged off; a new calf or lamb wanders in later
 slaughter(b,g){const sc=this.sc;const herd=this.beasts(['ox','sheep'],b,4);const e=herd[Math.floor(Math.random()*herd.length)];
  const tx=e?e.x:(b.x+1)*T,ty=e?e.y:(b.y+b.h)*T+12;const dir=Math.random()<.5?-1:1;const man=sc.add.image(tx-dir*40,ty,'c_butcher_side0').setOrigin(.5,1).setFlipX(dir<0).setDepth(ty+1);
  const cl=sc.add.graphics().setDepth(ty+3);const job={parts:[man,cl]};this.live.push(job);if(e){e.dead=1}
  sc.tweens.add({targets:man,x:tx-dir*14,duration:900,onUpdate:()=>{const f=Math.floor(sc.time.now/110)%4;man.setTexture('c_butcher_side'+f)},onComplete:()=>{man.setTexture('c_butcher_sidei');let n=0;
   const chop=()=>{if(n>=4)return fall();n++;SFX.thud();const o={a:-1.6};sc.tweens.add({targets:o,a:.6,duration:220,ease:'Quad.easeIn',onUpdate:()=>{cl.clear();const hx=man.x+dir*6,hy=ty-20,ex=hx+Math.cos(o.a)*dir*9,ey=hy+Math.sin(o.a)*9;cl.lineStyle(2,0x5a3a20).lineBetween(hx,hy,ex,ey);cl.fillStyle(0xc8ccd0).fillRect(ex-2,ey-3,5,4)},
    onComplete:()=>{if(e){sc.tweens.add({targets:e.img,x:e.img.x+dir*2,duration:60,yoyo:true});e.img.setTint(0xffb0a0)}this.bits(tx,ty-6,'dig',g);sc.time.delayedCall(260,chop)}})};
   const fall=()=>{cl.clear();if(e){sc.tweens.add({targets:e.img,angle:dir*90,y:e.img.y-2,duration:300,ease:'Quad.easeIn',onComplete:()=>{sc.tweens.add({targets:[e.img,man],x:'+='+dir*-30,alpha:0,delay:500,duration:900,onComplete:()=>{
     e.img.setAngle(0).clearTint();e.x=e.hx;e.y=e.hy;e.img.setPosition(e.hx,e.hy);sc.time.delayedCall(6000,()=>{e.dead=0;sc.tweens.add({targets:e.img,alpha:1,duration:800})})}})}})}
    this.finish(job,tx,ty-20,g)};chop()}})}
 // the hunter steps out of the woods, draws, and the arrow drops a deer or boar
 hunt(b,g){const sc=this.sc;const prey=this.beasts(['deer','boar'],b,6);const e=prey[Math.floor(Math.random()*prey.length)];
  const hx=(b.x+b.w/2)*T,hy=(b.y+b.h)*T+14;const man=sc.add.image(hx,hy,'c_hunter_sidei').setOrigin(.5,1).setDepth(hy+1);const tx=e?e.x:hx+80,ty=e?e.y-8:hy-6;man.setFlipX(tx<hx);
  const bow=sc.add.graphics().setDepth(hy+2);bow.lineStyle(1,0x6b4a2a).beginPath();const d=tx<hx?-1:1;bow.arc(hx+d*7,hy-20,6,d>0?-1.2:Math.PI-1.2+2.4-2.4,d>0?1.2:Math.PI+1.2);bow.strokePath();
  const ar=sc.add.rectangle(hx+d*8,hy-20,7,1,0xe8e0c8).setDepth(9000).setRotation(Math.atan2(ty-(hy-20),tx-hx));const job={parts:[man,bow,ar]};this.live.push(job);
  sc.tweens.add({targets:ar,x:tx,y:ty,delay:500,duration:Math.min(700,Math.hypot(tx-hx,ty-hy)*3),onComplete:()=>{ar.setVisible(false);if(e){e.dead=1;e.img.setTint(0xffb0a0);sc.tweens.add({targets:e.img,angle:90,duration:300,onComplete:()=>sc.tweens.add({targets:e.img,alpha:0,delay:700,duration:700,onComplete:()=>{e.img.setAngle(0).clearTint();sc.time.delayedCall(9000,()=>{e.dead=0;sc.tweens.add({targets:e.img,alpha:1,duration:800})})}})})}
   this.finish(job,tx,ty-12,g)}})}
}
