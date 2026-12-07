// TownScene: draws your town and lets you walk it, enter halls, and plan buildings
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {B,GOODS} from '../data.js';
import {SP,BLD,BIG,ITEM,WALK,seasonOf,T} from '../art.js';
import {W,H,at,isW,bld,blds,done,porters,gatherers,place,why,ZONES,door} from '../town.js';
import {ui} from '../ui.js';

const DRAG={road:1,canal:1,house:1,paddy:1,tea:1,mulberry:1,bull:1};
export default class TownScene extends Phaser.Scene{
 constructor(){super('town')}
 create(){this.ground=this.textures.createCanvas('tground',W*T,H*T);this.gctx=this.ground.getContext();this.season=-1;this.wf=0;this.vis={};this.trees={};this.lairs={};this.folk=[];this.pSpr=[];this.gSpr={};
  this.cameras.main.setBounds(-64,-64,W*T+128,H*T+128);this.cameras.main.setZoom(ui.zoom);this.cameras.main.roundPixels=true;
  this.add.image(0,0,'tground').setOrigin(0).setDepth(0);
  this.hl=this.add.rectangle(0,0,T,T,0xfff0b4,.35).setOrigin(0).setDepth(9e5).setVisible(false);
  this.ring=this.add.circle(0,0,10,0,0).setStrokeStyle(1,0xfff0b4,.8).setDepth(9e5).setVisible(false);
  this.heroC=this.add.container(0,0).setDepth(10);this.heroS=this.add.image(0,0,'sp_pc_'+S.path).setOrigin(.5,1);this.heroC.add(this.heroS);this.follow=[];for(let i=0;i<4;i++){const f=this.add.image(0,0,'w_sold0').setOrigin(.5,1).setVisible(false);this.follow.push(f)}
  this.trail=[];this.hp={x:S.hero.x*T+16,y:S.hero.y*T+28};this.hpath=[];
  this.redrawAll();this.syncAll();
  this.cameras.main.startFollow(this.heroC,true,.15,.15);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT',false);
  this.input.on('pointerdown',p=>this.down(p));this.input.on('pointermove',p=>this.move(p));this.input.on('pointerup',p=>this.up(p));
  this.input.on('wheel',(p,o,dx,dy)=>ui.setZoom(ui.zoom*(dy<0?1.25:.8)));
  this.offs=[bus.on('ground',()=>this.dirty=1),bus.on('built',()=>this.syncAll()),bus.on('removed',b=>this.killVis(b.id)),bus.on('finished',()=>this.syncAll()),bus.on('month',()=>this.syncAll())];
  bus.emit('scene','town')}
 // ---------- ground ----------
 tileImg(c,s){if(c.t=='G'||c.t=='F')return SP['g'+s+c.v];if(c.t=='S')return SP['s'+this.wf];if(isW(c))return SP['w'+this.wf];if(c.t=='B')return SP.sand;if(c.t=='H')return SP['hill'+s];if(c.t=='K')return SP.rock;return SP['g'+s+c.v]}
 drawTile(x,y){const c=at(x,y),g=this.gctx,s=seasonOf(S.m),px=x*T,py=y*T;g.drawImage(this.tileImg(c,s),px,py);
  if(isW(c)||c.t=='S')for(let k=0;k<4;k++){const[dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][k];const n=at(x+dx,y+dy);if(!n||isW(n)||n.t=='S')continue;if(c.t=='S')g.drawImage(SP['foam'+this.wf+k],px,py);else g.drawImage(SP[(c.t=='C'?'stone':'bank')+s+k],px,py)}
  if(c.road){if(isW(c)){const h=(at(x-1,y)||{}).road||(at(x+1,y)||{}).road;g.drawImage(h?SP.bridgeH:SP.bridgeV,px,py)}else{g.drawImage(SP.road,px,py);g.fillStyle='#8a7c62';for(const[dx,dy,rx,ry,rw,rh]of[[0,-1,0,0,32,2],[0,1,0,30,32,2],[-1,0,0,0,2,32],[1,0,30,0,2,32]]){const n=at(x+dx,y+dy);if(!n||!n.road)g.fillRect(px+rx,py+ry,rw,rh)}}}
  if(c.wild){g.fillStyle='rgba(18,22,30,.42)';g.fillRect(px,py,T,T);if((x*7+y*3)%11==0){g.fillStyle='#f0c040';g.fillRect(px+12,py+14,2,1);g.fillRect(px+17,py+14,2,1)}}}
 redrawAll(){this.season=seasonOf(S.m);for(let y=0;y<H;y++)for(let x=0;x<W;x++)this.drawTile(x,y);this.ground.refresh();this.water=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(isW(c)||c.t=='S')this.water.push([x,y])}this.syncTrees()}
 syncTrees(){const s=seasonOf(S.m);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,c=at(x,y);const key=c.t=='F'?'sp_forest'+s+((x+y)%2):c.stump?'sp_stump'+s:null;let im=this.trees[i];
  if(!key){if(im){im.destroy();delete this.trees[i]}continue}if(!im){im=this.trees[i]=this.add.image(x*T,(y+1)*T,key).setOrigin(0,1).setDepth((y+1)*T)}else if(im.texture.key!=key)im.setTexture(key);im.setTint(c.wild?0x8890a0:0xffffff)}
  for(const z of ZONES){if(S.zones[z.id]){if(this.lairs[z.id]){this.lairs[z.id].destroy();delete this.lairs[z.id]}continue}if(!this.lairs[z.id])this.lairs[z.id]=this.add.image(z.lx*T,(z.ly+1)*T,z.k=='tiger'?'sp_lair_t':'sp_lair_b').setOrigin(0,1).setDepth((z.ly+1)*T)}}
 // ---------- buildings ----------
 texFor(b){const s=seasonOf(S.m),f=Math.floor(this.time.now/300)%3;
  if(b.site)return'b_site';if(b.k=='house'){if(b.p==0)return'b_plot';const m=(b.x*7+b.y*3)%2?'m':'';return'b_h'+Math.max(1,b.l)+m}
  if(b.k=='paddy'){const st=s==3?'frozen':S.m>=8&&S.m<=9?'ripe':S.m>=2&&S.m<=7?'grow':'fallow';return'b_pd_'+st+s}
  if(b.k=='tea')return'b_tea'+s;if(['kiln','teawk','brew','saltw'].includes(b.k))return'b_'+b.k+(b.working?f:0);return'b_'+b.k}
 killVis(id){const v=this.vis[id];if(!v)return;for(const k in v)if(v[k]&&v[k].destroy)v[k].destroy();delete this.vis[id]}
 syncAll(){for(const id in this.vis)if(!S.town.bl[id])this.killVis(id);for(const b of blds()){let v=this.vis[b.id];const big=BIG[b.k]&&!b.site;
  if(v&&v.big!==!!big){this.killVis(b.id);v=null}
  if(!v){v=this.vis[b.id]={big:!!big};const bottom=(b.y+b.h)*T;
   if(big){v.inner=this.add.image(b.x*T,b.y*T,'big_'+b.k+'_in').setOrigin(0).setDepth(1);v.roof=this.add.image(b.x*T-4,bottom,'big_'+b.k+'_roof').setOrigin(0,1).setDepth(bottom+.5)}
   else if(b.k=='yard'){v.img=this.add.image(b.x*T,bottom,'b_yard').setOrigin(0,1).setDepth(b.y*T+20)}
   else v.img=this.add.image(b.x*T+(b.w*T-32)/2,bottom,this.texFor(b)).setOrigin(0,1).setDepth(bottom);
   v.pile=this.add.container(0,0).setDepth(bottom+.2);v.sig=''}
  if(v.img&&b.k!='yard'){const t=this.texFor(b);if(v.img.texture.key!=t)v.img.setTexture(t)}}
  if(this.season!=seasonOf(S.m))this.redrawAll();this.syncTrees()}
 piles(b,v){const st=B[b.k].kind=='store'?b.st:b.site?b.site.have:(b.k=='market'||b.k=='wharf'||b.k=='port')?b.st:null;const sig=JSON.stringify([st,b.out,b.inv]);if(sig==v.sig)return;v.sig=sig;v.pile.removeAll(true);
  const icon=(g,x,y)=>v.pile.add(this.add.image(x,y,'i_'+g).setOrigin(0));
  if(b.k=='yard'){let slot=0;for(const g of GOODS){const n=st[g]||0;if(!n)continue;const sx=b.x*T+6+(slot%4)*14,sy=b.y*T+30+Math.floor(slot/4)*24;const show=Math.min(n,10);for(let i=0;i<show;i++){const row=Math.floor(i/4),col=i%4-(row*.5);icon(g,sx+col*3,sy-row*5+(i%4)*0)}slot++;if(slot>=8)break}return}
  if(BIG[b.k]&&st){let slot=0;for(const g of GOODS){const n=st[g]||0;if(!n)continue;const shelf=Math.floor(slot/6),sx=b.x*T+8+(slot%6)*14,sy=b.y*T+18+shelf*24;for(let i=0;i<Math.min(n,6);i++)icon(g,sx+(i%3)*3,sy-Math.floor(i/3)*5);slot++}return}
  const bx=b.x*T,by=(b.y+b.h)*T;
  if(B[b.k].out&&b.out>0)for(let i=0;i<Math.min(4,b.out);i++)icon(B[b.k].out,bx+22+(i%2)*4,by-10-Math.floor(i/2)*5);
  if(b.inv)Object.entries(b.inv).forEach(([g,n],j)=>{for(let i=0;i<Math.min(3,n);i++)icon(g,bx+1+j*8,by-9-i*4)});
  if(st)Object.entries(st).filter(([,n])=>n>0).forEach(([g,n],j)=>{for(let i=0;i<Math.min(3,n);i++)icon(g,bx+2+(j%4)*7,by-12-Math.floor(j/4)*9-i*3)})}
 // ---------- walking ----------
 walkable(x,y,fx,fy){const c=at(x,y);if(!c||c.wild)return false;if(c.bi>=0){const b=bld(c.bi);if(!B[b.k].enter||b.site)return false;const f=at(fx,fy);const dx=b.x+Math.floor(b.w/2),dy=b.y+b.h-1;if(!f||f.bi!=b.id)return x==dx&&y==dy&&fy==y+1}
  const f=at(fx,fy);if(f&&f.bi>=0&&c.bi!=f.bi&&B[bld(f.bi).k].enter){const b=bld(f.bi);if(!(fx==b.x+Math.floor(b.w/2)&&fy==b.y+b.h-1&&y==fy+1))return false}
  if(c.road)return true;return!(isW(c)||c.t=='S')}
 pathTo(tx,ty){const sx=Math.floor(this.hp.x/T),sy=Math.floor((this.hp.y-4)/T);const prev=new Map(),key=(x,y)=>y*W+x;const q=[[sx,sy]];prev.set(key(sx,sy),null);
  while(q.length){const[x,y]=q.shift();if(x==tx&&y==ty)break;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(prev.has(k)||!this.walkable(nx,ny,x,y))continue;prev.set(k,[x,y]);q.push([nx,ny])}if(q.length>3000)break}
  if(!prev.has(key(tx,ty)))return null;const p=[];let cur=[tx,ty];while(cur){p.push(cur);cur=prev.get(key(cur[0],cur[1]))}return p.reverse().slice(1)}
 heroUpdate(dt){const k=this.keys;let mx=(k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),my=(k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown);if(ui.modalOpen)mx=my=0;const spd=110*dt;let moving=false;
  if(mx||my){this.hpath=[];const nx=this.hp.x+mx*spd,ny=this.hp.y+my*spd;const cx=Math.floor(this.hp.x/T),cy=Math.floor((this.hp.y-4)/T);
   const tx=Math.floor((nx+mx*6)/T),ty=Math.floor((ny-4+my*4)/T);if(tx==cx&&ty==cy||this.walkable(tx,cy,cx,cy)&&this.walkable(cx,ty,cx,cy)&&this.walkable(tx,ty,cx,cy)){this.hp.x=nx;this.hp.y=ny}else if(this.walkable(tx,cy,cx,cy)&&mx)this.hp.x=nx;else if(this.walkable(cx,ty,cx,cy)&&my)this.hp.y=ny;moving=true;if(mx)this.heroS.setFlipX(mx<0);this.cameras.main.startFollow(this.heroC,true,.15,.15)}
  else if(this.hpath.length){const[tx,ty]=this.hpath[0];const gx=tx*T+16,gy=ty*T+28,dx=gx-this.hp.x,dy=gy-this.hp.y,d=Math.hypot(dx,dy);if(d<=spd){this.hp.x=gx;this.hp.y=gy;this.hpath.shift();if(!this.hpath.length&&this.onArrive){this.onArrive();this.onArrive=null}}else{this.hp.x+=dx/d*spd;this.hp.y+=dy/d*spd;if(dx)this.heroS.setFlipX(dx<0)}moving=true}
  this.heroC.setPosition(Math.round(this.hp.x),Math.round(this.hp.y)).setDepth(this.hp.y+1);this.heroS.y=moving?-(Math.floor(this.time.now/120)%2):0;
  const tx=Math.floor(this.hp.x/T),ty=Math.floor((this.hp.y-4)/T);S.hero.x=tx;S.hero.y=ty;
  if(moving){const l=this.trail[this.trail.length-1];if(!l||Math.hypot(l[0]-this.hp.x,l[1]-this.hp.y)>10){this.trail.push([this.hp.x,this.hp.y]);if(this.trail.length>20)this.trail.shift()}}
  const nf=Math.min(4,Math.ceil((S.party.yamen+S.party.biaoju+S.party.merc+S.party.army)/10));this.follow.forEach((f,i)=>{const p=this.trail[this.trail.length-3-i*3];f.setVisible(i<nf&&!!p);if(p){f.setPosition(Math.round(p[0]),Math.round(p[1])).setDepth(p[1]);f.setTexture('w_sold'+(Math.floor(this.time.now/200+i)%2))}});
  // inside a hall?
  const c=at(tx,ty);const inside=c&&c.bi>=0&&BIG[bld(c.bi).k]?bld(c.bi):null;if((inside&&inside.id)!=(this.inside&&this.inside.id)){this.inside=inside;bus.emit('inside',inside)}
  for(const id in this.vis){const v=this.vis[id];if(v.roof){const want=this.inside&&this.inside.id==id?.12:1;v.roof.alpha+=(want-v.roof.alpha)*Math.min(1,dt*8);v.inner.alpha=Math.min(1,(1-v.roof.alpha)/.8);v.pile.alpha=v.inner.alpha}}
  if(tx<=0||ty<=0||tx>=W-1||ty>=H-1){bus.emit('leaveTown')}}
 // ---------- input ----------
 tile(p){const w=this.cameras.main.getWorldPoint(p.x,p.y);return{x:Math.floor(w.x/T),y:Math.floor(w.y/T)}}
 down(p){if(ui.modalOpen)return;this.dragStart={x:p.x,y:p.y,sx:this.cameras.main.scrollX,sy:this.cameras.main.scrollY,moved:0};const t=this.tile(p);
  if(ui.tool&&p.button==0){this.painting=t.x+','+t.y;const e=place(ui.tool,t.x,t.y);if(e)ui.toast(e);ui.refresh()}}
 move(p){const t=this.tile(p);this.hover=t;if(ui.tool){const e=why(ui.tool,t.x,t.y);this.hl.setPosition(t.x*T,t.y*T).setFillStyle(e?0xc2412d:0xfff0b4,.4).setVisible(true);const sz=B[ui.tool].sz||[1,1];this.hl.setSize(sz[0]*T,sz[1]*T);ui.tip(e||B[ui.tool].n,p);const r=B[ui.tool].r;this.ring.setVisible(!!r);if(r)this.ring.setPosition(t.x*T+16,t.y*T+16).setRadius(r*T)}else{this.hl.setVisible(false);this.ring.setVisible(false)}
  if(!p.isDown||!this.dragStart)return;const dx=p.x-this.dragStart.x,dy=p.y-this.dragStart.y;
  if(ui.tool&&p.button==0&&DRAG[ui.tool]){const key=t.x+','+t.y;if(key!=this.painting){this.painting=key;place(ui.tool,t.x,t.y);ui.refresh()}return}
  if(Math.abs(dx)+Math.abs(dy)>6){this.dragStart.moved=1;this.cameras.main.stopFollow();this.cameras.main.setScroll(this.dragStart.sx-dx/this.cameras.main.zoom,this.dragStart.sy-dy/this.cameras.main.zoom)}}
 up(p){const ds=this.dragStart;this.dragStart=null;this.painting=null;if(!ds||ds.moved||ui.modalOpen)return;if(ui.tool){if(p.button==2)ui.setTool(null);return}
  const t=this.tile(p),c=at(t.x,t.y);if(!c)return;
  if(c.wild){const z=ZONES.find(z=>z.id==c.wild);ui.show({type:'zone',z});return}
  if(c.bi>=0){const b=bld(c.bi);ui.show({type:'building',id:b.id});if(BIG[b.k]&&!b.site){const dx=b.x+Math.floor(b.w/2),dy=b.y+b.h;const path=this.pathTo(dx,dy);if(path){this.hpath=path.concat([[dx,dy-1],[dx,dy-2]].filter(([x,y])=>at(x,y)&&at(x,y).bi==b.id))}}return}
  const path=this.pathTo(t.x,t.y);if(path){this.hpath=path;this.cameras.main.startFollow(this.heroC,true,.15,.15)}ui.show({type:'tile',x:t.x,y:t.y})}
 // ---------- frame ----------
 update(time,delta){const dt=Math.min(.1,delta/1000);if(this.dirty){this.dirty=0;this.redrawAll()}
  const wf=Math.floor(time/500)%3;if(wf!=this.wf){this.wf=wf;for(const[x,y]of this.water)this.drawTile(x,y);this.ground.refresh()}
  this.heroUpdate(dt);
  this.pileT=(this.pileT||0)-dt;const doP=this.pileT<=0;if(doP)this.pileT=.4;
  for(const b of blds()){const v=this.vis[b.id];if(!v)continue;if(v.img&&b.k!='yard'){const t=this.texFor(b);if(v.img.texture.key!=t)v.img.setTexture(t)}if(doP)this.piles(b,v)}
  // porters
  while(this.pSpr.length<porters.length){const c=this.add.container(0,0);const w=this.add.image(0,0,'w_p00').setOrigin(.5,1);const it=this.add.image(0,-15,'i_logs').setOrigin(.5,1);c.add([w,it]);this.pSpr.push({c,w,it})}
  while(this.pSpr.length>porters.length)this.pSpr.pop().c.destroy();
  porters.forEach((p,i)=>{const s=this.pSpr[i];const x=p.x*T+16,y=p.y*T+24;s.c.setPosition(Math.round(x),Math.round(y)).setDepth(y);const moving=p.path.length>0;s.w.setTexture('w_p'+p.robe+(moving?Math.floor(time/180+i)%2:0)).setFlipX(p.dir<0);s.it.setVisible(!!p.carry);if(p.carry)s.it.setTexture('i_'+p.carry)});
  // woodcutters
  for(const id in this.gSpr)if(!gatherers[id]||!S.town.bl[id]){this.gSpr[id].c.destroy();delete this.gSpr[id]}
  for(const id in gatherers){const a=gatherers[id];let s=this.gSpr[id];if(!s){const c=this.add.container(0,0);const w=this.add.image(0,0,'w_w50').setOrigin(.5,1);const it=this.add.image(4,-8,'i_logs').setOrigin(.5,1);c.add([w,it]);s=this.gSpr[id]={c,w,it}}
   const x=a.x*T+16,y=a.y*T+26;s.c.setPosition(Math.round(x),Math.round(y)).setDepth(y+2);s.it.setVisible(!!a.carry);s.c.setVisible(a.st!='idle');s.w.setFlipX(a.dir<0);s.w.setTexture('w_w5'+(a.st=='work'?0:Math.floor(time/180)%2));s.w.y=a.st=='work'?-(Math.floor(time/250)%2)*2:0}
  this.folkUpdate(dt,time)}
 folkUpdate(dt,time){const want=Math.min(30,Math.floor(blds().reduce((a,b)=>a+(b.k=='house'?b.p:0),0)/12));const roads=[];if(this.folk.length<want){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).road)roads.push([x,y])}
  while(this.folk.length<want&&roads.length){const[x,y]=roads[Math.floor(Math.random()*roads.length)];this.folk.push({x,y,tx:x,ty:y,k:1,r:Math.floor(Math.random()*7),img:this.add.image(0,0,'w_w00').setOrigin(.5,1)})}
  while(this.folk.length>want)this.folk.pop().img.destroy();
  for(const f of this.folk){f.k+=dt*.9;if(f.k>=1){f.x=f.tx;f.y=f.ty;f.k=0;const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>{const c=at(f.x+dx,f.y+dy);return c&&c.road&&!(dx==-f.dx&&dy==-f.dy)});if(o.length){const[dx,dy]=o[Math.floor(Math.random()*o.length)];f.dx=dx;f.dy=dy;f.tx=f.x+dx;f.ty=f.y+dy}else{f.dx=-f.dx;f.dy=-f.dy}}
   const x=(f.x+(f.tx-f.x)*f.k)*T+16+(f.r%3-1)*5,y=(f.y+(f.ty-f.y)*f.k)*T+22+(f.r%2)*6;f.img.setPosition(Math.round(x),Math.round(y)).setDepth(y).setTexture('w_w'+f.r+(Math.floor(time/200+f.r)%2)).setFlipX(f.tx<f.x)}}
 shutdown(){}
}
