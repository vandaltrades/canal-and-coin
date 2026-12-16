// carts.js: goods you buy on the road travel in your own carts. Each cart (built at the cartwright from planks
// and a horse) hauls 20 loads; with no carts you cannot buy at all. While you carry goods the
// carts roll along behind you, on the realm map and in towns, and when you reach home they drive to the nearest
// store and unload, load by load.
import {S,bus} from './state.js';
import {total,takeGood,addGood,blds,door,roadPath} from './town.js';
import {B,GN} from './data.js';
import {gName} from './art.js';
import {cartKey} from './canalart.js';
import {cargoSum} from './game.js';
export const PER=20,SHOULDER=0;// goods travel only in carts, never on the hero
export function carts(){if(S.carts==null)S.carts=2+(S.path=='fu'?1:0)+Math.min(2,S.rank||0);return S.carts}
export const cargoOf=()=>Object.values(S.cargo||{}).reduce((a,b)=>a+b,0);
// a merchant's own cart follows him on the road, loaded or empty; in town it only comes along with goods
export const shown=(inTown)=>{const u=cargoOf();const min=!inTown&&S.path=='fu'&&carts()>0?1:0;return u<=0?min:Math.min(carts(),Math.max(1,Math.ceil(u/PER)))};
// finished carts that porters carried into the stores join your train
export function collect(){if(S.visiting)return 0;const n=total('cart');if(n>0&&takeGood('cart',n)){carts();S.carts+=n;return n}return 0}
// a cart texture: a two-wheeled Song cart with sacks and a horse in the shafts (the horse is drawn by the scene)
export function cartTex(add){const c=document.createElement('canvas');c.width=40;c.height=30;const x=c.getContext('2d');const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 r(6,26,30,3,'rgba(0,0,0,.22)');r(4,12,26,8,'#a5703f');r(4,12,26,2,'#c8a070');r(4,19,26,1,'#6b4430');for(let i=0;i<3;i++){r(6+i*8,6,7,7,i%2?'#d8c8a0':'#c9a46a');r(6+i*8,6,7,1,'#e8dcc4');r(9+i*8,5,1,2,'#8a6a40')}
 r(30,15,10,2,'#8a5a32');x.fillStyle='#4a2f22';x.beginPath();x.arc(16,22,7,0,7);x.fill();x.fillStyle='#a5703f';x.beginPath();x.arc(16,22,5,0,7);x.fill();x.fillStyle='#4a2f22';x.beginPath();x.arc(16,22,2,0,7);x.fill();
 r(15,16,2,12,'#6b4430');r(10,21,12,2,'#6b4430');add('l_cart',c)}
// a little procession that trails a leader: used by both scenes
// clicking a cart that follows you: what it carries, with unload and keep-for-trade choices
export function cartHTML(){const c=Object.entries(S.cargo||{}).filter(([,n])=>n>0);const tl=S.tradeLoad||{};const home=!S.visiting;
 return`<h2>Your carts</h2><p>${cargoSum()} used.</p>`+(c.length?'<table class="ld">'+c.map(([g,n])=>{const kept=Math.min(tl[g]||0,n)>0;const deal=S.deal&&!S.deal.done&&S.deal.g==g;
  return`<tr><td>${gName(g,GN[g])}</td><td>${n}</td><td>${deal?'<i>promised to a buyer</i>':home?`<button class="mini" data-cu="g:${g}">Unload</button><button class="mini ${kept?'on':''}" data-cu="k:${g}">${kept?'Kept for trade':'Keep for trade'}</button>`:''}</td></tr>`}).join('')+'</table>':'<p>The carts are empty.</p>')
 +(home&&c.length?'<p><button class="btn" data-cu="all">Unload everything at the nearest store</button></p>':!home?'<p class="hint">Sell cargo at the market of a town where you hold a trade contract. At home the carts can unload into your stores.</p>':'')+'<p><button class="btn" data-close>Close</button></p>'}
export class Train{
 constructor(sc){this.sc=sc;this.trail=[];this.mem=[]}
 sync(n){const sc=this.sc;const ck=cartKey(S.cargo);if(ck!=this.ck){this.ck=ck;this._key=sc.textures.exists(ck)?ck:'l_cart';for(const m of this.mem)m.c.setTexture(this._key)}while(this.mem.length<n){const h=sc.add.image(0,0,'l_horse0').setOrigin(.5,1),c=sc.add.image(0,0,this._key||'l_cart').setOrigin(.5,1);for(const o of[h,c])o.setInteractive({useHandCursor:true}).on('pointerdown',()=>bus.emit('cartClick'));this.mem.push({h,c})}
  while(this.mem.length>n){const m=this.mem.pop();m.h.destroy();m.c.destroy()}}
 pose(m,x,y,dx,dy,time,moving){
  if(dx||dy){m.axis=Math.abs(dy)>Math.abs(dx);m.dir=Math.sign(m.axis?dy:dx)}
  const dir=m.dir||1,scale=S.visiting?1.37:1;
  const step=moving?Math.floor(time/160)%2:0;
  if(m.axis){
   const view=dir<0?'up':'down',hy=y+dir*19,cy=y-dir*9;
   m.h.setTexture('draft-'+view).setScale(scale).setFlipX(false).setPosition(x,hy-step*2).setDepth(hy);
   m.c.setTexture('wagon-'+view).setFlipX(false).setPosition(x,cy).setDepth(cy)
  }else{
   m.h.setTexture('l_horse'+step).setScale(scale).setPosition(x+dir*(S.visiting?31:22),y-step).setFlipX(dir<0).setDepth(y+1);
   m.c.setTexture(this._key||'l_cart').setPosition(x-dir*12,y+2).setFlipX(dir<0).setDepth(y)
  }
 }
 update(px,py,time,moving){
  const t=this.trail,last=t[t.length-1];
  if(!last||Math.hypot(last[0]-px,last[1]-py)>2)t.push([px,py]);
  if(t.length>Math.max(400,40*this.mem.length))t.shift();
  let k=t.length-1,dist=0;
  this.mem.forEach((m,i)=>{
   const gap=(S.visiting?89:76)*i+(S.visiting?72:64);
   while(k>0&&dist<gap){dist+=Math.hypot(t[k][0]-t[k-1][0],t[k][1]-t[k-1][1]);k--}
   const [x,y]=t[k],a=t[Math.max(0,k-2)],b=t[Math.min(t.length-1,k+1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),extra=Math.max(0,gap-dist);
   this.pose(m,x-extra*(len?dx/len:1),y-extra*(len?dy/len:0),dx,dy,time,moving)
  })
 }
 // at home: the carts break away and drive to the nearest store, where the goods are unloaded load by load
 unload(onDone){const sc=this.sc,T=32;const st=blds().filter(b=>B[b.k].kind=='store'&&door(b));if(!st.length||!this.mem.length){onDone&&onDone(false);return}
  const m0=this.mem[0];const sx=Math.floor(m0.c.x/T),sy=Math.floor((m0.c.y-4)/T);st.sort((a,b)=>Math.hypot(a.x-sx,a.y-sy)-Math.hypot(b.x-sx,b.y-sy));const dst=st[0],d=door(dst);
  const path=roadPath([sx,sy],d)||[[d[0],d[1]]];const mem=this.mem;this.mem=[];this.trail=[];
  mem.forEach((m,i)=>{const pts=path.map(([x,y])=>({x:x*T+16,y:y*T+26}));const tw=[];pts.forEach((q,j)=>tw.push({x:q.x,y:q.y+i*4,duration:220}));
   const ob={x:m.c.x,y:m.c.y};const draw=()=>{this.pose(m,ob.x,ob.y,ob.x-(m.lx??ob.x),ob.y-(m.ly??ob.y),sc.time.now,true);m.lx=ob.x;m.ly=ob.y};
   const step=j=>{if(j>=pts.length){if(i==0)onDone&&onDone(dst);sc.tweens.add({targets:[m.c,m.h],alpha:0,delay:2600,duration:600,onComplete:()=>{m.c.destroy();m.h.destroy()}});return}
    sc.tweens.add({targets:ob,x:pts[j].x,y:pts[j].y+i*4,duration:230,delay:j==0?i*500:0,onUpdate:draw,onComplete:()=>step(j+1)})};step(0)})}
 destroy(){this.sync(0)}}
