// porterview.js (v1.19): draws the town's porters doing one whole delivery you can follow with the HUD hidden.
// A porter walks to the door, crouches, grips the load, lifts it to the chest, carries it with the arms wrapped
// round it, lowers it onto the threshold of the receiving building and steps back. Hall doors open for him.
// Visual only: town.js arrive() still debits the source at pickup and credits the destination at the drop.
import {S} from './state.js';
import {B} from './data.js';
import {BIG,ITEM,T,mk} from './art.js';
import {face} from './chars.js';
import {bld,blds} from './town.js';
import {frameOf,sample,ensurePorterFrame,ensureCargo,ensureHands,LOOK_SKIN} from './porterart.js';

// the loading point on a building's face: a door tile under the building gets the threshold (sack spot, feet,
// facing, platform); side and back doors fall back to standing on the road tile itself
export function contact(b,tx,ty){if(!b||ty!=b.y+b.h||tx<b.x||tx>=b.x+b.w)return null;
 const plat=BIG[b.k]||B[b.k].kind=='store'?5:0;
 // the drawn door: halls put it on the tile left of centre, small buildings in the middle of the front
 const dx=BIG[b.k]?b.x*T+Math.floor(b.w/2)*T+16:Math.round((b.x+b.w/2)*T);const tc=tx*T+16;
 return{restX:dx,gy:(b.y+b.h)*T+8,plat}}
const doorKey=(b,tx,ty)=>b.id+':'+tx+','+ty;

export class PorterView{
 constructor(scene){this.sc=scene;this.slots=[];this.busy=new Map();this.doors={}}
 slot(){const sc=this.sc,c=sc.add.container(0,0);const itb=sc.add.image(0,0,'i_logs').setOrigin(.5,1).setVisible(false);const w=sc.add.image(0,0,'c_porter0_down0').setOrigin(.5,1);
  const it=sc.add.image(0,0,'i_logs').setOrigin(.5,1).setVisible(false);const arm=sc.add.image(0,0,'c_porter0_down0').setOrigin(.5,1).setVisible(false);const hands=sc.add.image(0,0,'i_logs').setOrigin(.5,1).setVisible(false);
  const pm=sc.add.text(0,-50,'★',{fontFamily:'serif',fontSize:'11px',color:'#ffd24a',stroke:'#5a2a08',strokeThickness:3}).setOrigin(.5,1).setVisible(false);
  c.add([itb,w,it,arm,hands,pm]);return{c,w,it,itb,arm,hands,pm,tok:null,dist:0,lx:null,ly:null}}
 destroy(){for(const s of this.slots)s.c.destroy();this.slots=[];this.busy.clear();for(const id in this.doors)this.doors[id].forEach(l=>l.destroy());this.doors={}}
 // a token ties one porter to one door for one pickup or drop; it is cleared when he walks a tile away
 release(s){if(s.tok){const k=s.tok.key,n=this.busy.get(k);if(n){n.delete(s.tok.slot);if(!n.size)this.busy.delete(k)}s.tok=null}}
 claim(s,b,tx,ty,p,kind){const ct=contact(b,tx,ty);if(!ct)return null;const key=doorKey(b,tx,ty);let n=this.busy.get(key);if(!n)this.busy.set(key,n=new Set());
  // come in from the side he is walking from; a second porter at the same door takes the other side
  // up to four at once: two face the door from either side, two more set their loads down a step further out
  let dir=(p.x*T+16)<ct.restX-1?1:(p.x*T+16)>ct.restX+1?-1:(p.dir||1),lane=0;
  const free=(d,l)=>!n.has(d*(l+1));if(!free(dir,0)){if(free(-dir,0))dir=-dir;else if(free(dir,1))lane=1;else if(free(-dir,1)){dir=-dir;lane=1}else return null}
  n.add(dir*(lane+1));return{key,b:b.id,tx,ty,dir,lane,slot:dir*(lane+1),kind,...ct,restX:ct.restX-dir*(4+lane*13),gy:ct.gy+lane*4}}
 update(PO,time,dt){const sc=this.sc;
  while(this.slots.length<PO.length)this.slots.push(this.slot());while(this.slots.length>PO.length){const s=this.slots.pop();this.release(s);s.c.destroy()}
  const open={};
  PO.forEach((p,i)=>{const s=this.slots[i];const robe=p.robe%7;let x=p.x*T+16,y=p.y*T+24;
   // walked distance drives the stride (cleared after a jump, such as a porter re-homed to a source door)
   if(s.lx!=null){const m=Math.hypot(x-s.lx,y-s.ly);if(m>40)s.dist=0;else s.dist+=m}s.lx=x;s.ly=y;
   const pd=p.job&&S.town.bl[p.job.dst];s.pm.setVisible(!!(pd&&pd.prio));
   const acting=!!(p.act&&p.load>0);if(!acting&&p.act)p.act=null;
   // ---- which door is he working at? claim it on the last tile of the approach, keep it through the action ----
   if(!acting&&p.job&&p.path.length<=1){const tgt=p.path.length?p.path[0]:[Math.round(p.x),Math.round(p.y)];const b=bld(p.job.stage==0?p.job.src:p.job.dst);
    if(s.tok&&(s.tok.b!=(b&&b.id)||s.tok.tx!=tgt[0]||s.tok.ty!=tgt[1]))this.release(s);
    if(!s.tok&&b)s.tok=this.claim(s,b,tgt[0],tgt[1],p,p.job.stage==0?'pick':'drop')}
   else if(acting&&!s.tok){// the action began without an approach (a porter re-homed onto the door): find the building he faces
    const tx=Math.round(p.x),ty=Math.round(p.y);const b=blds().find(q=>ty==q.y+q.h&&tx>=q.x&&tx<q.x+q.w&&!q.site&&q.k!='road');if(b)s.tok=this.claim(s,b,tx,ty,p,p.act.k)}
   let f=0;const tk=s.tok;
   if(tk){const d=Math.hypot(p.x-tk.tx,p.y-tk.ty);if(acting){f=1;tk.out=0}else if(p.job&&p.path.length<=1&&tk.kind==(p.job.stage==0?'pick':'drop'))f=1-Math.min(1,d);else{// walking off (or standing idle): ease back to the road over a tile or half a second, whichever is first
     tk.out=(tk.out||0)+dt*2;f=Math.min(1-d,1-tk.out);if(f<=0){f=0;this.release(s)}}}
   const t2=s.tok;let fx=x,fy=y;if(t2&&f>0){const plat=t2.kind=='drop'?t2.plat:0;fx=x+(t2.restX-t2.dir*14-x)*f;fy=y+(t2.gy+4-y)*f;open[t2.b]=1}
   s.c.setPosition(Math.round(fx),Math.round(fy)).setDepth(fy);
   const dir=t2?t2.dir:(p.act&&p.act.dx)||p.dir||1;
   s.arm.setVisible(false);s.hands.setVisible(false);s.itb.setVisible(false);s.it.setVisible(false).setFlipX(false);
   if(acting){// crouch, grip, lift / lower, release: one cached frame per 5% of the action
    const plat=p.act.k=='drop'?(t2?t2.plat:0):0;const ph=1-p.load/p.act.T;const fr=frameOf(p.act.k,ph,0,plat);const key=ensurePorterFrame(sc,robe,fr,plat);
    s.w.setTexture(key+'b').setFlipX(dir<0);s.arm.setTexture(key+'a').setFlipX(dir<0).setVisible(true);
    const P=sample(p.act.k,fr.t,0,plat);s.it.setTexture(ensureCargo(sc,p.act.g,ITEM)).setPosition(dir*P.bagX,P.bagY-4).setFlipX(dir<0).setVisible(true);return}
   if(p.carry){const nx=p.path[0];const dx=nx?nx[0]-p.x:0,dy=nx?nx[1]-p.y:0;const moving=p.path.length>0;const side=!moving||Math.abs(dx)>Math.abs(dy)*1.1;const cg=ensureCargo(sc,p.carry,ITEM);
    if(side){const sd=moving?(dx<0?-1:1):dir;const fr=frameOf('carry',0,moving?s.dist:0,0);const key=ensurePorterFrame(sc,robe,fr,0);const P=sample('carry',0,fr.d,0);
     s.w.setTexture(key+'b').setFlipX(sd<0);s.arm.setTexture(key+'a').setFlipX(sd<0).setVisible(true);s.it.setTexture(cg).setPosition(sd*P.bagX,P.bagY-4).setFlipX(sd<0).setVisible(true)}
    else{const fr=face('porterh'+robe,dx,dy,true,time+i*90);s.w.setTexture(fr.k).setFlipX(false);const bob=/[13]$/.test(fr.k)?-1:0;
     if(dy<0){s.itb.setTexture(cg).setPosition(0,-17+bob).setVisible(true)}
     else{s.it.setTexture(cg).setPosition(0,-15+bob).setVisible(true);s.hands.setTexture(ensureHands(sc,LOOK_SKIN(robe))).setPosition(0,-15+bob).setVisible(true)}}
    return}
   const nx=p.path[0];const fr=face('porter'+robe,nx?nx[0]-p.x:p.dir||0,nx?nx[1]-p.y:0,p.path.length>0,time+i*90);s.w.setTexture(fr.k).setFlipX(fr.flip);
   // the goods he is coming for wait on the threshold, reserved, until his hands close on them
   if(t2&&t2.kind=='pick'&&f>.3&&p.job){const s0=bld(p.job.src);if(s0){s.it.setTexture(ensureCargo(sc,p.job.g,ITEM)).setPosition(t2.restX-Math.round(fx),t2.gy-Math.round(fy)).setFlipX(t2.dir<0).setVisible(true)}}});
  this.doorLeaves(open,dt)}
 // ---------- hall doors: the two leaves fold open for a porter (or you) at the threshold and close after ----------
 doorLeaves(open,dt){const sc=this.sc;const hx=S.hero&&S.hero.x,hy=S.hero&&S.hero.y;
  for(const b of blds()){if(!BIG[b.k]||b.site)continue;const v=sc.vis&&sc.vis[b.id];if(!v||!v.roof){if(this.doors[b.id]){this.doors[b.id].forEach(l=>l.destroy());delete this.doors[b.id]}continue}
   let L=this.doors[b.id];const dx=b.x*T+Math.floor(b.w/2)*32+16,by=(b.y+b.h)*T+2;
   if(!L){if(!sc.textures.exists('dl_leaf'))sc.textures.addCanvas('dl_leaf',leafTex());L=this.doors[b.id]=[sc.add.image(dx-8,by,'dl_leaf').setOrigin(0,1),sc.add.image(dx+8,by,'dl_leaf').setOrigin(1,1).setFlipX(true)];L.o=0}
   const near=hx!=null&&!S.visiting&&Math.abs(hx-(dx-16)/T)<1.6&&hy>(b.y+b.h-1.2)&&hy<b.y+b.h+1.4;const want=open[b.id]||near||sc.inside&&sc.inside.id==b.id?1:0;
   L.o+=(want-L.o)*Math.min(1,dt*(want?9:4));const sx=Math.max(.2,1-.8*L.o);const a=v.roof.alpha;
   for(const l of L){l.setScale(sx,1).setDepth(by+.6).setAlpha(a).setVisible(a>.5)}}
  for(const id in this.doors)if(!S.town.bl[id]){this.doors[id].forEach(l=>l.destroy());delete this.doors[id]}}
}
// one lacquered door leaf, 8x23: red panels, a dark frame, a row of gilt studs and a ring pull
function leafTex(){return mk(8,23,({r,p})=>{r(0,0,8,23,'#3e261b');r(1,1,6,21,'#a8352a');r(1,1,6,1,'#c8503e');r(6,1,1,21,'#7a2520');r(1,11,6,1,'#7a2520');for(let y=3;y<21;y+=4){p(2,y,'#e0a63a');p(4,y,'#e0a63a')}p(6,12,'#e0a63a');p(6,13,'#c8902a')},0)}
// a hand from a supply cart lifts one load off the cart, carries it to the store door and sets it down
export function cartHand(sc,fx,fy,tx,ty,g,delay){sc.time.delayedCall(delay,()=>{if(sc.dead)return;const robe=Math.floor(Math.random()*7),dir=tx<fx?-1:1;
 const c=sc.add.container(fx,fy),w=sc.add.image(0,0,'c_porter'+robe+'_sidei').setOrigin(.5,1).setFlipX(dir<0),it=sc.add.image(0,0,ensureCargo(sc,g,ITEM)).setOrigin(.5,1).setFlipX(dir<0),arm=sc.add.image(0,0,'c_porter'+robe+'_sidei').setOrigin(.5,1).setFlipX(dir<0);c.add([w,it,arm]);
 const L=Math.hypot(tx-fx,ty-fy),walkMs=Math.max(300,L*14),PICK=900,DROP=800,o={t:0},tot=PICK+walkMs+DROP;
 sc.tweens.add({targets:o,t:tot,duration:tot,onUpdate:()=>{const ms=o.t;let act,ph,x=fx,y=fy,dist=0;
   if(ms<PICK){act='pick';ph=ms/PICK}else if(ms<PICK+walkMs){act='carry';const k=(ms-PICK)/walkMs;x=fx+(tx-fx)*k;y=fy+(ty-fy)*k;dist=L*k}else{act='drop';ph=(ms-PICK-walkMs)/DROP;x=tx;y=ty}
   const fr=act=='carry'?frameOf('carry',0,dist,0):frameOf(act,ph,0,0);const key=ensurePorterFrame(sc,robe,fr,0);const P=act=='carry'?sample('carry',0,fr.d,0):sample(act,fr.t,0,0);
   w.setTexture(key+'b');arm.setTexture(key+'a');it.setPosition(dir*P.bagX,P.bagY-4);c.setPosition(Math.round(x),Math.round(y)).setDepth(y)},onComplete:()=>c.destroy()})})}
