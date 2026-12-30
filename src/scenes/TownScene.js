import {prepareSettlement} from '../settlements.js';
import {layWards} from '../wards.js';
import {streetTile} from '../paving.js';
import {warehouseEvent,warehouseTick} from '../q2/shelves.js';
import {reskin} from '../q2/atlas.js';
import * as FX from '../fightfx.js';
import {waterLayer} from '../waterlayer.js';
import * as AU from '../audio.js';
import Harvest from '../harvest.js';
import {cropTexture,cropStage} from '../q3/crops.js';
import * as CT from '../carts.js';
// TownScene: draws your town and lets you walk it, enter halls, and plan buildings
import {Caravan,tickDay,nightF} from '../trade.js';
import {Raid} from '../raid.js';
import {wallPlan,WALLS} from '../town.js';
import * as WG from '../wallguards.js';
import {active,questTick,offerFor} from '../quests.js';
import Phaser from 'phaser';
import {S,bus,log} from '../state.js';
import {B,GOODS,GN,TOWNS} from '../data.js';
import * as LM from '../landmark.js';
import {SP,BLD,BIG,ITEM,WALK,seasonOf,T,INFOLK,bigAt} from '../art.js';
import {W,H,at,isW,bld,blds,done,porters,gatherers,place,why,ZONES,door,builders,jobOf,cover,stuck,shortOf} from '../town.js';
import {ensureTex,lookOf,pruneTex,sweepTex} from '../villagers.js';
import {Wild} from '../wildlife.js';
import * as GU from '../guests.js';
import {ui,armyModal} from '../ui.js';
import {paint,sprinkle,K,vn,setTownStyle} from '../ground.js';
import {bridgeSlice,pileKey,cartKey} from '../canalart.js';
import {face,heroKey} from '../chars.js';
import {PorterView,cartHand} from '../porterview.js';
import {facadeProps} from '../facade.js';
import {waterLights} from '../qingshui.js';
import Life from '../life.js';
import * as town from '../town.js';
import * as FAM from '../family.js';
const DEF={};const bkName=b=>b.k=='manor'?'manor'+Math.min(3,b.l||1):b.k;
// halls built before the size change keep their footprint and get textures drawn at that size
let SC=null;const bk=b=>{const n=bkName(b),d=BIG[n];if(d&&b.w*T==d.W&&b.h*T==d.H)return n;const key=n+'_'+b.w+'x'+b.h;if(SC&&!SC.textures.exists('big_'+key+'_roof')){const g=bigAt(n,b.w,b.h);if(!g)return n;SC.textures.addCanvas('big_'+key+'_in',reskin(SC,'big_'+key+'_in',g.inner));SC.textures.addCanvas('big_'+key+'_roof',reskin(SC,'big_'+key+'_roof',g.roof))}return key};
import {SIGNS,PROPS as FRONT} from '../signs.js';
import {realmStart,realmStep,realmReady,prepareTile,realmDirty,realmFlush} from '../painter.js';
import * as WARS from '../war.js';
import * as MAR from '../martial.js';
import * as WX from '../weather.js';
import * as QRL from '../quarrels.js';
import {ensureTex as ensT,lookOf as lookO} from '../villagers.js';
import {styleOf} from '../foreign.js';
import * as CAPX from '../capitalart.js';
import * as VEN from '../venues.js';
import {frameSquare} from '../district.js';
import {courtFor} from './CourtScene.js';
import {Squad} from '../bannerview.js';
import * as ARMS from '../armies.js';

// painted town canvas survives trips to the realm; edits made while away are queued
const TC={ref:null,key:-1,regions:[]};
// v1.22: a wide, soft, warm ellipse of lantern light for the ground in front of lit buildings at night
function poolTex(sc){if(sc.textures.exists('fx_pool'))return;const c=document.createElement('canvas');c.width=64;c.height=40;const x=c.getContext('2d');x.scale(1,40/64);const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,170,80,.55)');g.addColorStop(.5,'rgba(240,120,50,.22)');g.addColorStop(1,'rgba(200,90,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);sc.textures.addCanvas('fx_pool',c)}
// v1.21: one shared worker paints ground chunks; GW=0 means workers are unavailable (painting stays on this thread)
let GW=null,GWH=null,GWgen=0;function groundWorker(){if(GW===null){try{GW=new Worker(new URL('../groundworker.js',import.meta.url),{type:'module'});GW.onmessage=e=>{if(GWH)GWH(e)};GW.onerror=e=>{console.warn('ground worker',e.message);if(GWH)GWH({data:{gen:GWgen,err:1}});GW=0}}catch(e){GW=0}}return GW}bus.on('ground',e=>{if(e&&e.x!=null)TC.regions.push(e)});
const DRAG={road:1,bridge:1,canal:1,house:1,paddy:1,wheat:1,soy:1,greens:1,lotus:1,pepper:1,tea:1,mulberry:1,bull:1};
export default class TownScene extends Phaser.Scene{
 constructor(){super('town')}
 create(){this.dead=0;this.firstView=null;this.pendingGround=[];this.wallKey=null;this.wallImgs=[];this.guardKey=null;this.wallGuards=[];this.nightR=null;this.glows=[];this.glowSig=null;this.wl=null;this.pv=null;this.heroFX=null;this.sq=null;this.vlab=null;this.gst=null;this.tsp=null;try{pruneTex(this,[S.people,S.home&&S.home.people])}catch(e){console.warn(e)}this.qimg={};this.bSpr=null;this.train=null;this.unloading=0;this.supS=null;{const off=bus.on('supUnload',e=>{if(this.dead||!e.dst)return;const d=door(e.dst)||[e.dst.x,e.dst.y+e.dst.h];for(let k=0;k<Math.min(5,Math.ceil(e.n/4));k++)this.carryTo(e.x*T+10,e.y*T+26,d[0]*T+16,d[1]*T+20,e.g,k*420)});this.events.once('shutdown',off)}this.events.once('shutdown',()=>{this.dead=1;if(this.paintQ||this.wq){TC.key=null;this.paintQ=null;this.wq=null;GWgen++}});this.leaving=0;this.ground=this.textures.exists('tground')?this.textures.get('tground'):this.textures.createCanvas('tground',W*T,H*T);this.gctx=this.ground.getContext();this.season=-1;this.wf=0;this.vis={};this.trees={};this.lairs={};this.folk=[];this.pSpr=[];this.gSpr={};this.famS={};
  this.cameras.main.setBounds(-64,-64,W*T+128,H*T+128);this.cameras.main.setZoom(ui.zoom);this.cameras.main.roundPixels=true;
  this.waterL=waterLayer(this);this.terrainImage=this.add.image(0,0,'tground').setOrigin(0).setDepth(0);this.props={};this.lastMv=[0,1];
  this.hl=this.add.rectangle(0,0,T,T,0xfff0b4,.35).setOrigin(0).setDepth(9e5).setVisible(false);
  // v1.04 build mode: the plot shows as a glowing green tile grid (red where it cannot go)
  if(!this.textures.exists('fx_grid')){const c=this.textures.createCanvas('fx_grid',32,32),x=c.getContext();x.fillStyle='rgba(200,255,190,.85)';x.fillRect(0,0,32,1);x.fillRect(0,0,1,32);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(1,1,30,30);c.refresh()}
  this.hlG=this.add.tileSprite(0,0,T,T,'fx_grid').setOrigin(0).setDepth(9e5+1).setVisible(false);
  this.ring=this.add.circle(0,0,10,0,0).setStrokeStyle(1,0xfff0b4,.8).setDepth(9e5).setVisible(false);
  this.heroC=this.add.container(0,0).setDepth(10);this.heroS=this.add.image(0,0,'c_'+heroKey(S)+'_down0').setOrigin(.5,1);this.heroC.add(this.heroS);this.follow=[];for(let i=0;i<4;i++){const f=this.add.image(0,0,'c_soldier_down0').setOrigin(.5,1).setVisible(false);this.follow.push(f)}
  this.dSpr=null;this.qSpr=null;this.wxK=null;this.wxE=null;this.mists=[];this.trail=[];this.hp={x:S.hero.x*T+16,y:S.hero.y*T+28};this.hpath=[];
  SC=this;layWards();this.localVenues=null;prepareSettlement(this);this.redrawAll();this.syncAll(true);this.life=new Life(this);this.harvest=new Harvest(this);
  this.venues=null;this.onArrive=null;this.capKey=null;this.capImgs=[];this.capTw=[];
  this.cameras.main.startFollow(this.heroC,true,.15,.15);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT',false);
  this.input.on('pointerdown',p=>this.down(p));this.input.on('pointermove',p=>this.move(p));this.input.on('pointerup',p=>this.up(p));
  this.input.on('wheel',(p,o,dx,dy)=>ui.setZoom(ui.zoom*(dy<0?1.25:.8)));
  this.events.once('shutdown',()=>{if(this.raid){this.raid.end();this.raid.destroy();this.raid=null}});this.events.once('shutdown',()=>{if(this.caravan)this.caravan.destroy()});this.wild=new Wild(this);this.events.once('shutdown',()=>{if(this.wild){this.wild.destroy();this.wild=null}});this.offs=[bus.on('harvest',e=>{if(this.harvest)this.harvest.play(e.b,e.g,e.at,e.dur)}),bus.on('treeFell',e=>{const im=this.props[e.y*W+e.x];if(!im||S.visiting)return;const f=this.add.image(im.x,im.y,im.texture.key).setOrigin(.5,1).setDepth(im.depth+1);const dir=Math.random()<.5?-1:1;this.tweens.add({targets:f,angle:dir*88,duration:900,ease:'Quad.easeIn',onComplete:()=>{if(this.cameras.main.worldView.contains(f.x,f.y))AU.SFX.thud();this.tweens.add({targets:f,alpha:0,delay:500,duration:700,onComplete:()=>f.destroy()})}})}),bus.on('caravan',()=>{if(!this.caravan&&!S.visiting)this.caravan=new Caravan(this)}),bus.on('raidTown',en=>{if(!this.raid&&!S.visiting)this.raid=new Raid(this,en)}),bus.on('ground',e=>{if(e&&e.trees)this.treesDirty=1;else if(e&&e.x!=null){(this.dirtyR=this.dirtyR||[]).push(e);TC.regions=[]}else this.dirty=1}),bus.on('pickup',e=>this.tally(e,1)),bus.on('drop',e=>this.tally(e,0)),bus.on('built',()=>this.syncAll()),bus.on('removed',b=>this.killVis(b.id)),bus.on('finished',()=>this.syncAll()),bus.on('month',()=>{this.syncAll();try{sweepTex(this,[S.people,S.home&&S.home.people])}catch(e){console.warn(e)}})];this.events.once('shutdown',()=>{this.offs.forEach(f=>f());this.bSpr=null;this.life&&this.life.destroy();this.pSpr=[];this.gSpr={};this.props={};this.lairs={};this.vis={}});
  this.courtDoor=null;const court=courtFor(S.visiting);if(court){
   const pos=S.visiting==='yanjing'?[26,11]:S.town.court||(S.visiting=='kaifeng'?[26,8]:S.visiting=='yanjing'?[26,7]:[25,10]);
   const x=(pos[0]+.5)*T,y=(pos[1]+.5)*T;
   const open=()=>{if(this.scene.isActive('court')||ui.modalOpen)return;this.hpath=[];this.scene.launch('court',{origin:'town',audience:false})};
   this.courtDoor=this.add.text(x,y,'ENTER COURT',{fontFamily:'Nunito',fontSize:'11px',fontStyle:'bold',color:'#ffe8ab',backgroundColor:'#30201bbb',padding:{x:5,y:3}}).setOrigin(.5).setDepth(9e5-3).setInteractive({useHandCursor:true});
   this.courtDoor.on('pointerdown',open);
   const key=e=>{if(e.key.toLowerCase()!='e'||e.target.tagName=='INPUT'||e.target.tagName=='TEXTAREA')return;if(ui.modalOpen||!this.scene.isActive('town'))return;const near=VEN.nearby(this);if(near)return VEN.enter(this,near);if(this.venues?.length)return;const dx=this.hp.x-x,dy=this.hp.y-y;if(dx*dx+dy*dy<(T*4)**2)open()};
   this.input.keyboard.on('keydown',key);this.events.once('shutdown',()=>this.input.keyboard.off('keydown',key))
  }
  bus.emit('scene','town')}
 // ---------- ground ----------
 classOf(x,y){const m=this.cmemo,i=y*W+x;if(m&&m[i]>=0)return m[i];const v=CAPX.ground(this.classOf0(x,y));if(m)m[i]=v;return v}
 // v1.04: streets are flagstone; the strip between a street and a building is paved too, so towns read as paved lanes, not grass
 classOf0(x,y){const c=at(x,y);if(!c)return K.grass;if(c.road&&!isW(c)&&c.t!='S')return K.pave;
  if(c.t=='G'&&!c.road){const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>at(x+dx,y+dy)).filter(Boolean);if(nb.some(n=>n.road&&!isW(n))&&(c.bi>=0||nb.some(n=>n.bi>=0)))return K.pave}switch(c.t){case'R':return K.water;case'C':return K.canal;case'S':return K.sea;case'B':return K.sand;case'H':case'K':{const d=this.hd?this.hd[y*W+x]:1;return d>=5?K.mtn:d>=3||c.t=='K'?K.rock:K.hill}}return c.poor?K.north:K.grass}
 heights(){const hd=this.hd=new Int8Array(W*H);const q=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c.t=='H'||c.t=='K')hd[y*W+x]=99;else q.push([x,y])}
  while(q.length){const[x,y]=q.shift();const d=hd[y*W+x];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const i=ny*W+nx;if(hd[i]>d+1){hd[i]=d+1;q.push([nx,ny])}}}for(let i=0;i<hd.length;i++)if(hd[i]==99)hd[i]=3}
 heightAt(px,py){const hd=this.hd,fx=px/T-.5,fy=py/T-.5,x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;const v=(i,j)=>{i=Math.max(0,Math.min(W-1,i));j=Math.max(0,Math.min(H-1,j));const c=at(i,j);return c.t=='H'||c.t=='K'?hd[j*W+i]:0};
  const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty+(vn(px,py,22,31)-.5)*1.1+(vn(px,py,7,33)-.5)*.3}
 paintRegion(x0,y0,x1,y1){if(!this.hd)this.heights();x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(W,x1);y1=Math.min(H,y1);if(this.wq&&!this.noRef)this.wq.dirty.push([x0,y0,x1,y1]);const s=CAPX.season(seasonOf(S.m)),cf=(x,y)=>this.classOf(x,y),g=this.gctx;
  this.cmemo=new Int8Array(W*H).fill(-1);setTownStyle(CAPX.snow()?2:1);paint(g,W,H,T,cf,s,x0,y0,x1,y1,()=>0,(px,py)=>this.heightAt(px,py));sprinkle(g,W,H,T,cf,s,x0,y0,x1,y1);setTownStyle(0);this.cmemo=null;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const c=at(x,y);streetTile(g,S.visiting,x,y,c,at);if(c.road&&isW(c))bridgeSlice(g,x,y,at,isW,s)}
  if(!this.noRef&&!this.batchPaint)this.ground.refresh()}
 // v0.96 perf: a whole-town repaint (new season, entering a city) froze the game for over 2 seconds.
 // Paint what you can see at once, then the rest in 6x6 chunks over the next frames, nearest first.
 paintAll(now){const cx=Math.floor((S.hero.x??W/2)),cy=Math.floor((S.hero.y??H/2)),q=[];
  // v1.43 (Alvin: "look at the lag comprehensively"): entering a town painted the first view on this thread, a
  // 0.8-1.6 s freeze on every entry. Now the worker paints it too: the ground gets flat colours at once, the view is
  // shown immediately with a tile preview until the visible chunks arrive, and the game keeps running meanwhile.
  if(now&&groundWorker()){this.flatFill();this.paintAll(false);const z=this.cameras.main.zoom||1,vw=Math.ceil(this.scale.width/z/T/2)+2,vh=Math.ceil(this.scale.height/z/T/2)+2;
   this.firstView={N:this.paintQ.filter(([,x,y])=>x+6>cx-vw&&x<cx+vw&&y+6>cy-vh&&y<cy+vh).length,d:0};this.terrainImage.setTexture('town-preview').setDisplaySize(W*T,H*T);
   this.time.delayedCall(1500,()=>this.unveil());return}
  if(!now){this.paintQ=[];for(let y=0;y<H;y+=6)for(let x=0;x<W;x+=6)this.paintQ.push([Math.hypot(x+3-cx,(y+3-cy)*1.3),x,y]);this.paintQ.sort((a,b)=>a[0]-b[0]);return}
  this.noRef=1;this.paintRegion(cx-16,cy-11,cx+16,cy+11);this.noRef=0;
  for(let y=0;y<H;y+=6)for(let x=0;x<W;x+=6){if(x+6>cx-16&&x<cx+16&&y+6>cy-11&&y<cy+11){q.push([Math.max(x,cx-16)==x&&Math.min(x+6,cx+16)==x+6&&Math.max(y,cy-11)==y&&Math.min(y+6,cy+11)==y+6?-1:0,x,y]);continue}q.push([Math.hypot(x+3-cx,y+3-cy),x,y])}
  this.paintQ=q.filter(e=>e[0]>=0).sort((a,b)=>a[0]-b[0]);
  // chunks that straddle the first view need their outside part
  this.ground.refresh()}
 paintStep(time){if(!this.paintQ||!this.paintQ.length){if(this.wq&&this.wq.n==0)this.wq=null;return}
  if(this.wq)return;const w=groundWorker();
  if(w){// v1.21 (Alvin: lag): chunks are painted by a worker thread; the game keeps running while they arrive
   if(!this.hd)this.heights();const cls=new Int8Array(W*H),hm=new Int8Array(W*H);this.cmemo=new Int8Array(W*H).fill(-1);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,c=at(x,y);cls[i]=this.classOf(x,y);hm[i]=c.t=='H'||c.t=='K'?this.hd[i]:0}this.cmemo=null;
   const gen=++GWgen,s=CAPX.season(seasonOf(S.m)),jobs=this.paintQ.splice(0);this.wq={gen,n:jobs.length,jobs,dirty:[],s};GWH=e=>{if(!this.dead&&this.wq?.gen===gen)this.pendingGround.push(e)};
   w.postMessage({grid:{gen,W,H,T,cls,hm,snow:CAPX.snow()}});jobs.forEach(([,x,y],job)=>w.postMessage({gen,job,s,x0:x,y0:y,x1:Math.min(W,x+6),y1:Math.min(H,y+6)}));return}
  const t0=performance.now();this.noRef=1;
  // v1.21 (Alvin: lag): the 2304x1728 ground texture is re-uploaded only when a chunk you can see was painted
  // (at most every 0.4 s), or every 2 s for chunks off screen, instead of every 0.35 s regardless
  const v=this.cameras.main.worldView;let seen=0;
  while(this.paintQ.length&&performance.now()-t0<6){const[,x,y]=this.paintQ.shift();this.paintRegion(x,y,x+6,y+6);if((x+6)*T>v.x-T&&x*T<v.right+T&&(y+6)*T>v.y-T&&y*T<v.bottom+T)seen=1}this.noRef=0;
  this.pqSeen=this.pqSeen||seen;if(!this.paintQ.length||(this.pqSeen&&time-(this.pqT||0)>400)||time-(this.pqT||0)>2000){this.pqT=time;this.pqSeen=0;this.ground.refresh()}if(!this.paintQ.length)this.paintQ=null}
 flatFill(){const preview=this.textures.exists('town-preview')?this.textures.get('town-preview'):this.textures.createCanvas('town-preview',W,H),g=preview.getContext(),sn=CAPX.snow(),C=['#2a8f88','#22717a','#7aa24c','#a08660','#d8c48a','#86a052','#8c8676','#9c9c6c','#8a7a4a','#9a958a','#2a8f88','#7a7468','#a8a090'];
  if(!this.hd)this.heights();this.cmemo=new Int8Array(W*H).fill(-1);const col=k=>sn&&k!=0&&k!=1&&k!=10&&k!=12?'#e4e8ec':C[k]||C[2];for(let y=0;y<H;y++){let x0=0,c0=col(this.classOf(0,y));for(let x=1;x<=W;x++){const c=x<W?col(this.classOf(x,y)):null;if(c!==c0){g.fillStyle=c0;g.fillRect(x0,y,x-x0,1);x0=x;c0=c}}}
  // Until distant chunks arrive, panning must reveal this town, never
  // the last town that used the shared ground canvas.
  this.gctx.save();this.gctx.imageSmoothingEnabled=false;
  this.gctx.drawImage(g.canvas,0,0,W*T,H*T);this.gctx.restore();
  preview.refresh();this.cmemo=null
 }
 unveil(){if(!this.firstView||this.dead)return;this.firstView=null;this.ground.refresh();this.terrainImage.setTexture('tground').setScale(1)}
 workerChunk(e){const m=e.data,q=this.wq;if(this.dead||!q||m.gen!==q.gen)return;
  if(m.err){// the worker could not paint: fall back to painting on this thread
   GW=0;this.paintQ=(this.paintQ||[]).concat(q.jobs);this.wq=null;return}
  const g=this.gctx,s=q.s;g.putImageData(new ImageData(new Uint8ClampedArray(m.buf),m.w,m.h),m.x0*T,m.y0*T);
  const cf=(x,y)=>this.classOf(x,y);setTownStyle(CAPX.snow()?2:1);sprinkle(g,W,H,T,cf,s,m.x0,m.y0,m.x1,m.y1);setTownStyle(0);
  for(let y=m.y0;y<m.y1;y++)for(let x=m.x0;x<m.x1;x++){const c=at(x,y);streetTile(g,S.visiting,x,y,c,at);if(c.road&&isW(c))bridgeSlice(g,x,y,at,isW,s)}
  // anything repainted on this thread since the snapshot (a new road, a building) wins over the older chunk
  for(const d of q.dirty)if(d[2]>m.x0&&d[0]<m.x1&&d[3]>m.y0&&d[1]<m.y1){this.noRef=1;this.paintRegion(Math.max(d[0],m.x0),Math.max(d[1],m.y0),Math.min(d[2],m.x1),Math.min(d[3],m.y1));this.noRef=0}
  q.n--;if(this.firstView&&m.job<this.firstView.N&&++this.firstView.d>=this.firstView.N){this.unveil();return this.afterChunk(q)}const v=this.cameras.main.worldView,now=performance.now();if((m.x1*T>v.x&&m.x0*T<v.right&&m.y1*T>v.y&&m.y0*T<v.bottom))this.pqSeen=1;
  if(q.n<=0||(this.pqSeen&&now-(this.pqT||0)>300)||now-(this.pqT||0)>1500){this.pqT=now;this.pqSeen=0;if(!this.firstView)this.ground.refresh()}
  this.afterChunk(q)}
 afterChunk(q){if(q.n<=0){this.wq=null;if(this.paintQ&&!this.paintQ.length)this.paintQ=null}}
 redrawAll(){this.season=CAPX.season(seasonOf(S.m));const key=this.season;if(TC.ref!==S.town.t||TC.key!==key){this.hd=null;this.paintAll(TC.ref!==S.town.t);TC.ref=S.town.t;TC.key=key}else if(TC.regions.length){this.noRef=1;for(const e of TC.regions)this.paintRegion(e.x-2,e.y-2,e.x+3,e.y+3);this.noRef=0;this.ground.refresh()}TC.regions=[];this.syncTrees()}
 syncTrees(){const s=CAPX.season(seasonOf(S.m));const nearW=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const n=at(x+a,y+b);return n&&(n.t=='R'||n.t=='C')});const nearRoad=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const n=at(x+a,y+b);return n&&n.road});const hsh=(x,y,k)=>{let h=(x*374761393+y*668265263+k*982451653)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,c=at(x,y);let key=null,ox=16,oy=T;const r=hsh(x,y,1);
   if(c.t=='F'){const r2=hsh(x>>1,y>>1,7);key=c.t=='F'&&(r<.35||c.wild==1)?'pr_pine'+s+(r<.17?0:1):!c.wild&&r2<.16&&nearW(x,y)||!c.wild&&r2<.08?'pr_willow'+s+Math.floor(r2*37)%3:!c.wild&&r2>.9?'pr_blossom'+s+Math.floor(r2*37)%3:'pr_tree'+s+Math.floor(r*3);ox=8+Math.floor(hsh(x,y,2)*16);oy=T-2+Math.floor(hsh(x,y,3)*6)}
   else if(c.stump)key='pr_stump';
   else if(c.bi<0&&c.rare){key='pr_rare_'+c.rare.g;ox=16;oy=T-2}
   else if(c.bi<0&&c.ore&&r<.6){key='pr_ore_'+c.ore;ox=6+Math.floor(hsh(x,y,2)*20);oy=T-4}
   else if(c.bi<0&&c.deco&&!c.road){const v=Math.floor(hsh(x,y,4)*3);key=c.deco=='willow'?'pr_willow'+s+v:c.deco=='blossom'?'pr_blossom'+s+v:c.deco=='lamp'?'pr_lamp':'dc_'+c.deco;ox=c.deco=='stall'?24:16;oy=c.deco=='lamp'?T-3:T}
   else if(c.bi<0&&!c.road&&!isW(c)&&c.t!='S'){if(c.mead&&c.t=='G'&&r<.3){key='pr_flower'+Math.floor(hsh(x,y,4)*3);ox=6+Math.floor(hsh(x,y,2)*20);oy=8+Math.floor(hsh(x,y,3)*22)}else if(c.t=='G'&&r<.2&&nearW(x,y)){if(r<.11){key='pr_willow'+s+Math.floor(hsh(x,y,4)*3);ox=10+Math.floor(hsh(x,y,2)*12);oy=T-2}}else if(c.t=='G'&&r<.065&&r>=.045&&(S.visiting||c.bi<0&&nearRoad(x,y))){key='pr_blossom'+s+Math.floor(hsh(x,y,4)*3);ox=10+Math.floor(hsh(x,y,2)*12);oy=T-2}else if(c.t=='G'&&r>=.065&&r<.085&&nearRoad(x,y)){key='pr_lamp';ox=16;oy=T-3}else if((c.t=='G')&&r<.045)key='pr_bush'+s+Math.floor(hsh(x,y,4)*3);else if((c.t=='H'||c.t=='K')&&r<(c.t=='K'?.12:.05))key='pr_rock'+(r<.03?0:1);else if(c.t=='B'&&r<.05)key='pr_rock1'}
   if(c.capw&&S.town.capd)key=null;
   key=CAPX.treeKey(key,r);let im=this.props[i];if(!key){if(im){im.destroy();delete this.props[i]}continue}
   if(!im){im=this.props[i]=this.add.image(x*T+ox,y*T+oy,key).setOrigin(.5,1).setDepth(y*T+oy)}else if(im.texture.key!=key)im.setTexture(key);im.clearTint()}
  for(const z of ZONES){if(z.k==='tiger'||S.zones[z.id]){if(this.lairs[z.id]){this.lairs[z.id].destroy();delete this.lairs[z.id]}continue}if(!this.lairs[z.id])this.lairs[z.id]=this.add.image(z.lx*T,(z.ly+1)*T,'sp_lair_b').setOrigin(0,1).setDepth((z.ly+1)*T)}}
 // ---------- buildings ----------
 texFor(b){const s=CAPX.season(seasonOf(S.m)),f=Math.floor(this.time.now/300)%3;
  if(b.k=='pagoda')return b.site?(b.stage?'b_pagoda'+b.stage:'b_site3'):'b_pagoda3';if(b.site)return'b_site'+Math.min(5,b.w);if(b.k=='house'){const cap=CAPX.houseTex(b);if(cap)return cap;const m=(b.x*7+b.y*3)%2?'m':'';const e=S.visiting&&WARS.ec(S.visiting),st=e?styleOf(WARS.owner(e)):'';if(st&&b.w>=3)return'b_'+st+'H'+Math.min(3,Math.max(1,b.l));return(b.w>=3?'b_H':'b_h')+Math.max(1,b.l)+m}
  if(['paddy','wheat','soy','greens','lotus','pepper','tea','mulberry'].includes(b.k))return cropTexture(b,S.m);
  if(['kiln','teawk','brew','saltw'].includes(b.k))return'b_'+b.k+(b.working?f:0);return'b_'+b.k}
 finalTex(b){if(b.k=='pagoda')return'b_pagoda'+((b.stage||0)+1);if(BIG[b.k])return'big_'+bk(b)+'_roof';if(b.k=='house')return b.w>=3?'b_H1':'b_h1';const s=b.site;delete b.site;const t=this.texFor(b);b.site=s;return t}
 killVis(id){const v=this.vis[id];if(!v)return;for(const k in v)if(v[k]&&v[k].destroy)v[k].destroy();delete this.vis[id]}
 // walls and gates, rebuilt when the town's tier or footprint changes
 syncWalls(){const plan=wallPlan();WG.sync(this,plan);const key=plan.key||'none';if(this.wallKey==key)return;this.wallKey=key;(this.wallImgs||[]).forEach(i=>i.destroy());this.wallImgs=[];const t=plan.t;
  if(!S.visiting&&t>(S.town.wt||0)){log('Qingshui raises a '+WALLS[t].toLowerCase()+'.');bus.emit('toast',WALLS[t]+' raised')}S.town.wt=t;
  for(const it of plan.items){const k=it.k=='gate'?'b_gate'+t:it.k=='tower'?'b_tower'+t:'b_wall'+t+it.k;const bottom=(it.y+1)*T+(it.k=='gate'||it.k=='tower'?2:0);const im=this.add.image(it.x*T+16,bottom,k).setOrigin(.5,1).setDepth(bottom-(it.k=='v'?16:0));this.wallImgs.push(im)}}
 // dusk falls: the town darkens, lanterns glow over doors, markets and the night market
 nightUpdate(dt,time){tickDay(dt*ui.speed);const n=nightF();AU.setNight(n>.5);if(n<.3&&Math.random()<dt/14)AU.SFX.bird();if(!this.nightR){this.nightR=this.add.rectangle(0,0,6000,4000,0x4a4a8c,0).setOrigin(0).setScrollFactor(0).setDepth(8e5).setBlendMode(Phaser.BlendModes.MULTIPLY);this.glowT=0;this.glows=[]}
  this.nightR.setFillStyle(0x4a4a8c,n*.85).setVisible(n>.01);// v1.19: glows are cached per building and rebuilt only when the town changes (they used to be destroyed and
  // remade every 3 s); lit houses get warm windows; lanterns near open water throw broken reflections on it
  const sig=n>0?blds().length+':'+S.town.nid+':'+(S.visiting||''):'';if(sig!=this.glowSig){this.glowSig=sig;this.glows.forEach(g=>g.destroy());this.glows=[];const refl=[];
   if(n>0){for(const b of blds()){if(b.site)continue;const pts=[];const cx=(b.x+b.w/2)*T,by=(b.y+b.h)*T;
    if(b.k=='house'){const im=this.vis[b.id]&&this.vis[b.id].img,h=im?im.height:60,w=im?im.width:48;pts.push([cx-Math.round(w*.2),by-Math.round(h*.42),.45],[cx+Math.round(w*.2),by-Math.round(h*.42),.45])}else if(b.k=='nightmkt')for(let i=0;i<6;i++)pts.push([b.x*T+8+i*10,by-46+(i%2)*10,1]);else if(b.k=='yamen'){const ox=b.x*T+Math.floor(b.w/2)*T+16;pts.push([ox-28,by-50,1.1],[ox+25,by-50,1.1])}else if(['market','teahouse','temple','exchange','escort','jiulou','restaurant','inn','den','courtesan'].includes(b.k))pts.push([cx-12,by-20,.9],[cx+12,by-20,.9]);else if(b.w>=2&&!['yard','paddy','wheat','soy','greens','lotus','pepper','tea','mulberry','road','canal','bridge','mpath','pagoda','well','ranch','mine','quarry','clay','woodcut','warehouse'].includes(b.k))pts.push([cx,by-14,.5]);
    for(const[x,y,s]of pts)this.glows.push(this.add.image(x,y,'fx_glow').setDepth(8e5+1).setBlendMode(Phaser.BlendModes.ADD).setScale(s*1.25));
    // v1.22 (Alvin's night reference): lit fronts spill a warm pool of light onto the street in front of them
    if(pts.length){poolTex(this);const pw=Math.min(4,1.2+b.w*.55);const g=this.add.image(cx,by+6,'fx_pool').setDepth(8e5+1).setBlendMode(Phaser.BlendModes.ADD).setScale(pw,pw*.8);g.pool=1;this.glows.push(g)}
    // a reflection on the first open-water tile just below a lit front
    if(pts.length&&pts[0][2]>=.5){const tx=Math.floor(cx/T);for(let dy=0;dy<4;dy++){const ty=b.y+b.h+dy,c=at(tx,ty);if(c&&isW(c)&&!c.road&&!c.bridge){refl.push({id:b.id,x:tx*T+16,y:ty*T+16});break}if(c&&c.b)break}}}}
   // v1.22: street lantern posts light up too
   if(n>0){poolTex(this);for(const i in this.props){const im=this.props[i];if(im.texture.key!='pr_lamp')continue;for(const dx of[-9,7])this.glows.push(this.add.image(im.x+dx,im.y-24,'fx_glow').setDepth(8e5+1).setBlendMode(Phaser.BlendModes.ADD).setScale(.45));const g=this.add.image(im.x,im.y+4,'fx_pool').setDepth(8e5+1).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6,1.3);g.pool=1;this.glows.push(g)}
    // v1.24: lanterns beside water (street posts, moored boats) throw broken streaks of light on it
    for(const i in this.props){const im=this.props[i];if(im.texture.key!='pr_lamp')continue;const tx=Math.floor(im.x/T),ty=Math.floor((im.y-4)/T);for(const[dx,dy]of[[0,1],[1,0],[-1,0],[0,2],[1,1],[-1,1]]){const c=at(tx+dx,ty+dy);if(c&&isW(c)&&!c.road&&!c.bridge){refl.push({id:'lp'+i,x:(tx+dx)*T+16,y:(ty+dy)*T+16});break}}}
    ((this.life&&this.life.moored)||[]).forEach((m,i)=>{const lx=m.x+(m.texture.key=='l_wupengmv'?0:(m.flipX?14:-14)),ly=m.y-(m.texture.key=='l_wupengmv'?26:12);this.glows.push(this.add.image(lx,ly,'fx_glow').setDepth(8e5+1).setBlendMode(Phaser.BlendModes.ADD).setScale(.4));refl.push({id:'mb'+i,x:m.x,y:m.y+14})})}
   if(!this.wl){this.wl=waterLights(this,8e5+.5);this.events.once('shutdown',()=>{this.wl=null;this.glowSig=null})}this.wl.sync(refl)}
  if(this.wl)this.wl.update(dt*1000,n);
  for(const g of this.glows)g.setAlpha(g.pool?n*.85:n*(.85+.15*Math.sin(time/300+g.x)));S.night=n>.6}
 syncAll(treesReady=false){for(const id in this.vis)if(!S.town.bl[id])this.killVis(id);for(const b of blds()){let v=this.vis[b.id];const big=BIG[b.k]&&!b.site;
  if(v&&v.big!==!!big){this.killVis(b.id);v=null}
  if(!v){v=this.vis[b.id]={big:!!big};const bottom=(b.y+b.h)*T;
   if(big){v.inner=this.add.image(b.x*T,b.y*T,'big_'+bk(b)+'_in').setOrigin(0).setDepth(1);(INFOLK[b.k]||[]).forEach(([k,fx,fy],i)=>{const fr=face(k,i%2?-1:1,1,false,0);v['in'+i]=this.add.image(b.x*T+fx,b.y*T+fy,fr.k).setOrigin(.5,1).setFlipX(fr.flip).setDepth(b.y*T+fy).setAlpha(0)});v.roof=this.add.image(b.x*T-4,bottom+2,'big_'+bk(b)+'_roof').setOrigin(0,1).setDepth(bottom+.5)}
   else if(b.k=='yard'){v.img=this.add.image(b.x*T,bottom,'b_yard').setOrigin(0,1).setDepth(b.y*T+20)}
   else v.img=this.add.image(b.x*T+b.w*T/2,bottom+(BLD[this.texFor(b).slice(2)]&&BLD[this.texFor(b).slice(2)].height>56?4:0),this.texFor(b)).setOrigin(.5,1).setDepth(bottom);
   // Shared architectural contact shadow; no simulation footprint changes.
   if(!b.site && !['yard','paddy','wheat','soy','greens','lotus','pepper','tea','mulberry'].includes(b.k)){
    if(!this.textures.exists('cc_contact_shadow')){
     const c=document.createElement('canvas');c.width=64;c.height=24;
     const ctx=c.getContext('2d');ctx.scale(1,24/64);
     const g=ctx.createRadialGradient(32,32,5,32,32,32);
     g.addColorStop(0,'rgba(43,32,22,0.36)');g.addColorStop(.55,'rgba(43,32,22,0.20)');g.addColorStop(1,'rgba(43,32,22,0)');
     ctx.fillStyle=g;ctx.fillRect(0,0,64,64);this.textures.addCanvas('cc_contact_shadow',c);
    }
    v.contact=this.add.image(b.x*T+b.w*T/2+5,bottom-3,'cc_contact_shadow').setDisplaySize(b.w*T*1.24+16,Math.min(42,b.h*T*.8)).setDepth(.5);
   }
   facadeProps(this,b,B,BIG,T).forEach((im,i)=>v['fv'+i]=im);v.pile=this.add.container(0,0).setDepth(bottom+.2);v.sig='';if(b.k=='warehouse'&&big)v.bay=this.add.container(0,0).setDepth(bottom+1)}
  if(!b.site&&SIGNS[b.k]&&!v.sign){const by=(b.y+b.h)*T,big=BIG[b.k];v.sign=this.add.image((b.x+b.w)*T-12,by+6,'sg_'+b.k).setOrigin(.5,1).setDepth(by+6);
   (b.w>1?FRONT[b.k]||[]:[]).slice(0,1).forEach((k,i)=>{const px=b.x*T+18;v['fp'+i]=this.add.image(px,by+8,'pp_'+k).setOrigin(.5,1).setDepth(by+8)})}
  if(v.roof&&b.k=='manor'&&!b.upg){const t='big_'+bk(b);if(v.roof.texture.key!=t+'_roof'){v.roof.setTexture(t+'_roof');v.inner.setTexture(t+'_in')}}
  if(v.img&&b.k!='yard'){const t=this.texFor(b);if(v.img.texture.key!=t)v.img.setTexture(t);if(t.startsWith('q3-crop-'))v.img.setY((b.y+b.h)*T).setDisplaySize(b.w*T-1,b.h*T-1)}}
  if(this.season!=CAPX.season(seasonOf(S.m)))this.redrawAll();else if(!treesReady)this.syncTrees()}
 // where goods sit on a building, so a porter's load can be seen leaving or arriving there
 spot(b){const v=this.vis[b.id],bx=b.x*T,by=(b.y+b.h)*T;if(b.k=='warehouse'&&v&&v.bay)return[bx+18,by-8];if(b.k=='yard')return[bx+28,b.y*T+30];if(b.site||b.upg)return[bx+b.w*T/2,by-12];if(B[b.k].out&&!BIG[b.k])return[bx+24,by-12];return[bx+b.w*T/2,by-6]}
 // porters load and unload by hand now; only a small tally floats over the store
 tally(e,take){warehouseEvent(e.b,e.g,take);if(S.visiting||!e.b||!this.vis[e.b.id])return;const sx=e.x*T+16,sy=e.y*T-20;const tx=this.add.text(sx,sy,(take?'-1 ':'+1 ')+(GN[e.g]||e.g),{fontFamily:'monospace',fontSize:'9px',color:take?'#ffd8a0':'#d8ffc0',stroke:'#2b1b14',strokeThickness:3}).setOrigin(.5,1).setDepth(9001).setResolution(2);this.tweens.add({targets:tx,y:sy-14,alpha:0,duration:1000,delay:500,onComplete:()=>tx.destroy()})}
 // a hand from the cart carries one load to the store door on his shoulder
 carryTo(fx,fy,tx,ty,g,delay){cartHand(this,fx,fy,tx,ty,g,delay)}
 fly(e,take){if(S.visiting||!e.b||(!this.vis[e.b.id]&&!e.force))return;const[sx,sy]=e.force?[e.b.x*T+16,e.b.y*T+14]:this.spot(e.b),px=e.x*T+16,py=e.y*T+12;const from=take?[sx,sy]:[px,py],to=take?[px,py]:[sx,sy];
  const ic=this.add.image(from[0],from[1],'i_'+e.g).setDepth(9000).setScale(1.25);this.tweens.add({targets:ic,x:to[0],y:to[1],duration:420,ease:'Quad.easeInOut',onUpdate:tw=>{ic.y-=Math.sin(tw.progress*Math.PI)*1.2},onComplete:()=>ic.destroy()});
  const tx=this.add.text(sx,sy-10,(take?'-1 ':'+1 ')+(GN[e.g]||e.g),{fontFamily:'monospace',fontSize:'9px',color:take?'#ffd8a0':'#d8ffc0',stroke:'#2b1b14',strokeThickness:3}).setOrigin(.5,1).setDepth(9001).setResolution(2);
  this.tweens.add({targets:tx,y:sy-26,alpha:0,duration:1100,delay:150,onComplete:()=>tx.destroy()})}
 // your wives and children live in the residence: they wander its rooms and the children grow with the years.
 // v1.32 (Alvin: "i should see kids after getting married"): with the roof on, the children play in front of the
 // house and the mothers of babies sit out with them, so the family is seen from the street too.
 famUpdate(dt,time){this.famS=this.famS||{};const m=S.visiting?null:blds().find(b=>b.k=='manor'&&!b.site);const v=m&&this.vis[m.id];const mem=v&&v.inner?FAM.members():[];const seen={};
  const inA=v&&v.inner?v.inner.alpha:0,out=inA<.5;const babyMum={};for(const p of mem)if(p.by!=null&&FAM.stageOf(p)=='baby')babyMum[p.mother]=1;
  for(const p of mem){seen[p.id]=1;let s=this.famS[p.id];ensureTex(this,p.key,p.look);if(!s){s=this.famS[p.id]={img:this.add.image(0,0,'c_'+p.key+'_downi').setOrigin(.5,1),x:20+Math.random()*80,y:40+Math.random()*40,tx:0,ty:0,wait:Math.random()*2}}
   const W=m.w*T,H=m.h*T,kid=p.by!=null,st=kid?FAM.stageOf(p):'',baby=st=='baby';let moving=false,dx=0,dy=1;
   const showOut=out&&(kid&&st!='adult'||babyMum[p.id]||p.rank=='wife');
   if(s.out!==out){s.out=out;s.tx=0;s.wait=Math.random();if(out){s.x=12+Math.random()*(W-24);s.y=H+2+Math.random()*10}else{s.x=20+Math.random()*(W-40);s.y=40+Math.random()*(H-48)}}
   if(baby){const mo=this.famS[p.mother];if(mo){s.x=mo.x+8;s.y=mo.y+2}}
   else if(s.wait>0)s.wait-=dt;else{if(!s.tx){if(out){s.tx=10+Math.random()*(W-20);s.ty=H+Math.random()*14}else{s.tx=14+Math.random()*(W-28);s.ty=36+Math.random()*(H-44)}}const ex=s.tx-s.x,ey=s.ty-s.y,d=Math.hypot(ex,ey),sp=(kid?(out?26:20):13)*dt;if(d<=sp){s.x=s.tx;s.y=s.ty;s.tx=0;s.wait=out&&kid?.4+Math.random()*1.5:1+Math.random()*4}else{s.x+=ex/d*sp;s.y+=ey/d*sp;moving=true;dx=ex;dy=ey}}
   const fr=face(p.key,dx,dy,moving,time);s.img.setTexture(fr.k).setFlipX(fr.flip).setScale(FAM.scaleOf(p)).setPosition(Math.round(m.x*T+s.x),Math.round(m.y*T+s.y)).setDepth(m.y*T+s.y+(out?2:0)).setAlpha(out?(showOut?1:0):inA)}
  for(const id in this.famS)if(!seen[id]){this.famS[id].img.destroy();delete this.famS[id]}}
 // The worker, tool load and motion at each frontage reflect actual production or stock.
 workfront(b,v,time){const D=B[b.k];if(b.site||b.upg||S.visiting||!D||!['make','service'].includes(D.kind)){if(v.worker)v.worker.setVisible(false);if(v.workGood)v.workGood.setVisible(false);return}
  const stock=b.st&&Object.keys(b.st).find(g=>b.st[g]>0),active=D.kind=='make'?!!b.working:!!stock||['stable','inn','silkshop','chinashop','teashop','wineshop','pharmacy','moneychg','nightmkt','archive','spyhall'].includes(b.k);
  if(!active){if(v.worker)v.worker.setVisible(false);if(v.workGood)v.workGood.setVisible(false);return}
  const k=['archive','spyhall'].includes(b.k)?'q3_officialwife':['stable','bowyer','spearsmith','armourer'].includes(b.k)?'q3_jinworker':['silkshop','chinashop','teashop','wineshop','pharmacy','moneychg','inn','nightmkt'].includes(b.k)?'q3_merchantwife':'q3_apprentice';
  const x=(b.x+b.w/2)*T+(b.id%2?14:-14),y=(b.y+b.h)*T+7,ph=time/500+b.id;
  const fr=face(k,Math.cos(ph),0,Math.sin(ph)>-.25,time+b.id*60);
  if(!v.worker)v.worker=this.add.image(x,y,fr.k).setOrigin(.5,1);v.worker.setTexture(fr.k).setFlipX(fr.flip).setPosition(x+Math.sin(ph)*5,y).setDepth(y).setVisible(true);
  const g=D.kind=='make'?(b.out>0?D.out:Object.keys(D.in||{})[0]):stock;if(g&&this.textures.exists('i_'+g)){if(!v.workGood)v.workGood=this.add.image(x,y-25,'i_'+g).setScale(.55);v.workGood.setTexture('i_'+g).setPosition(x+Math.sin(ph)*5,y-25+Math.cos(ph*2)*2).setDepth(y+1).setVisible(true)}else if(v.workGood)v.workGood.setVisible(false)
 }
 piles(b,v){const st=B[b.k].kind=='store'?b.st:b.site?b.site.have:(b.k=='market'||b.k=='wharf'||b.k=='port')?b.st:null;const sig=JSON.stringify([st,b.out,b.inv]);if(sig==v.sig)return;v.sig=sig;v.pile.removeAll(true);
  const icon=(g,x,y)=>v.pile.add(this.add.image(x,y,'i_'+g).setOrigin(0));
  // v1.06: a stockpile sprite per good that grows with the amount (falls back to the icon for goods with no pile art)
  const heap=(g,n,x,y)=>{const k=pileKey(g,n);v.pile.add(this.add.image(x,y,this.textures.exists(k)?k:'i_'+g).setOrigin(.5,1))};
  if(b.k=='yard'){let slot=0;for(const g of GOODS){const n=st[g]||0;if(!n)continue;const sx=b.x*T+10+(slot%4)*15,sy=b.y*T+40+Math.floor(slot/4)*22;heap(g,n,sx,sy);slot++;if(slot>=8)break}return}
  if(v.bay){v.bay.removeAll(true);const top=GOODS.filter(g=>(st[g]||0)>0).sort((a,c)=>st[c]-st[a]).slice(0,3);top.forEach((g,ci)=>{for(let i=0;i<Math.min(st[g],6);i++)v.bay.add(this.add.image(b.x*T+6+ci*15+(i%2)*5,(b.y+b.h)*T-14-Math.floor(i/2)*7,'i_'+g).setOrigin(0))})}
  if(BIG[b.k]&&st&&!b.site){
   const goods=GOODS.filter(g=>st[g]>0).sort((a,c)=>st[c]-st[a]);
   goods.slice(0,6).forEach((g,i)=>heap(g,st[g],b.x*T+(i%2?b.w*T-15:15),b.y*T+30+Math.floor(i/2)*31));return
  }
  const bx=b.x*T,by=(b.y+b.h)*T;
  if(B[b.k].out&&b.out>0)for(let i=0;i<Math.min(4,b.out);i++)icon(B[b.k].out,bx+20+(i%2)*6,by-14-Math.floor(i/2)*6);
  if(b.inv)Object.entries(b.inv).forEach(([g,n],j)=>{for(let i=0;i<Math.min(3,n);i++)icon(g,bx+1+j*12,by-13-i*4)});
  // v1.24: the market's stock sits at the two front corners so the stalls and their keepers stay in view
  if(st&&b.k=='market'){Object.entries(st).filter(([,n])=>n>0).sort((a,c)=>c[1]-a[1]).slice(0,2).forEach(([g,n],j)=>heap(g,Math.min(n,7),j?bx+b.w*T-8:bx+8,by+4));return}
  if(st){const sp=Math.min(16,(b.w*T-4)/4);Object.entries(st).filter(([,n])=>n>0).sort((a,c)=>c[1]-a[1]).slice(0,b.w>1?4:2).forEach(([g,n],j)=>heap(g,n,bx+8+j*sp,by-1))}}
 // ---------- walking ----------
 walkable(x,y,fx,fy){const c=at(x,y);if(!c)return false;if(c.capb)return false;if(!c.capw&&c.deco&&c.bi<0&&!c.road&&c.deco!='gate'&&c.deco!='lamp')return false;// the wilds can be entered to hunt; only hills and rock need a cut path
if((c.t=='H'||c.t=='K')&&!c.road&&c.bi<0)return false;if(c.bi>=0){const b=bld(c.bi);if(!B[b.k].enter||b.site)return false;const f=at(fx,fy);const dx=b.x+Math.floor(b.w/2),dy=b.y+b.h-1;if(!f||f.bi!=b.id)return x==dx&&y==dy&&fy==y+1}
  const f=at(fx,fy);if(f&&f.bi>=0&&c.bi!=f.bi&&B[bld(f.bi).k].enter){const b=bld(f.bi);if(!(fx==b.x+Math.floor(b.w/2)&&fy==b.y+b.h-1&&y==fy+1))return false}
  if(c.road)return true;return!(isW(c)||c.t=='S')}
 pathTo(tx,ty){const sx=Math.floor(this.hp.x/T),sy=Math.floor((this.hp.y-4)/T);const prev=new Map(),key=(x,y)=>y*W+x;const q=[[sx,sy]];prev.set(key(sx,sy),null);
  while(q.length){const[x,y]=q.shift();if(x==tx&&y==ty)break;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(prev.has(k)||!this.walkable(nx,ny,x,y))continue;prev.set(k,[x,y]);q.push([nx,ny])}if(q.length>3000)break}
  if(!prev.has(key(tx,ty)))return null;const p=[];let cur=[tx,ty];while(cur){p.push(cur);cur=prev.get(key(cur[0],cur[1]))}return p.reverse().slice(1)}
 heroUpdate(dt){const k=this.keys;let mx=(k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),my=(k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown);if(ui.modalOpen)mx=my=0;
  if(this.viewYaw){const a=this.viewYaw;[mx,my]=[mx*Math.cos(a)+my*Math.sin(a),my*Math.cos(a)-mx*Math.sin(a)]}
  let moving=false;
  // eased velocity: speed up and slow down over a few frames, diagonals at the same speed as straight lines
  const V=this.vel||(this.vel=[0,0]),MAX=118;let tx_=0,ty_=0;
  if(mx||my){this.onArrive=null;this.hpath=[];const n=Math.hypot(mx,my);tx_=mx/n*MAX;ty_=my/n*MAX;if(this.cameras.main._follow!==this.heroC)this.cameras.main.startFollow(this.heroC,true,.12,.12)}
  else if(this.hpath.length){let[wx,wy]=this.hpath[0];let gx=wx*T+16,gy=wy*T+28;let dx=gx-this.hp.x,dy=gy-this.hp.y,d=Math.hypot(dx,dy);
   if(d<7&&this.hpath.length>1){this.hpath.shift();[wx,wy]=this.hpath[0];gx=wx*T+16;gy=wy*T+28;dx=gx-this.hp.x;dy=gy-this.hp.y;d=Math.hypot(dx,dy)}
   if(d<2&&this.hpath.length==1){this.hp.x=gx;this.hp.y=gy;this.hpath=[];V[0]=V[1]=0;if(this.onArrive){this.onArrive();this.onArrive=null}}
   else{const sp=this.hpath.length==1?Math.min(MAX,d*6+20):MAX;tx_=dx/d*sp;ty_=dy/d*sp}}
  const a=Math.min(1,dt*(tx_||ty_?12:16));V[0]+=(tx_-V[0])*a;V[1]+=(ty_-V[1])*a;if(Math.abs(V[0])<1&&!tx_)V[0]=0;if(Math.abs(V[1])<1&&!ty_)V[1]=0;
  const sp=Math.hypot(V[0],V[1]);
  if(sp>0){const nx=this.hp.x+V[0]*dt,ny=this.hp.y+V[1]*dt,sx=Math.sign(V[0]),sy=Math.sign(V[1]);const cx=Math.floor(this.hp.x/T),cy=Math.floor((this.hp.y-4)/T);
   const tx=Math.floor((nx+sx*6)/T),ty=Math.floor((ny-4+sy*4)/T);
   if(this.hpath.length||tx==cx&&ty==cy||this.walkable(tx,cy,cx,cy)&&this.walkable(cx,ty,cx,cy)&&this.walkable(tx,ty,cx,cy)){this.hp.x=nx;this.hp.y=ny}
   else if(this.walkable(tx,cy,cx,cy)&&sx){this.hp.x=nx;V[1]*=.5}else if(this.walkable(cx,ty,cx,cy)&&sy){this.hp.y=ny;V[0]*=.5}else{V[0]=V[1]=0}
   moving=sp>14;if(sp>20)this.lastMv=[V[0],V[1]]}
  this.heroC.setPosition(Math.round(this.hp.x),Math.round(this.hp.y)).setDepth(this.hp.y+1);
  // v1.18 (playtest): a gold ring at the hero's feet and a small marker overhead, so you can pick yourself out of a crowd
  if(!this.hmark){this.hring=this.add.ellipse(0,0,30,11).setStrokeStyle(2,0xf2c14e,.95).setFillStyle(0xf2c14e,.18);const g=this.add.graphics();g.fillStyle(0xf2c14e,1).fillTriangle(-5,0,5,0,0,6).lineStyle(1,0x5a3a10,1).strokeTriangle(-5,0,5,0,0,6);this.hmark=g}
  {const hx=Math.round(this.hp.x),hy=Math.round(this.hp.y),bob=Math.sin(this.time.now/260)*2;const show=true;this.hring.setPosition(hx,hy-2).setDepth(this.hp.y-1).setVisible(show);this.hmark.setPosition(hx,hy-55+bob).setDepth(9e5-3).setVisible(show)}
  {const fr=(this.heroFX&&FX.frame(this.heroFX,'hero',this.time.now))||face(heroKey(S),this.lastMv[0],this.lastMv[1],moving,this.walkT=(this.walkT||0)+dt*1000*Math.max(.6,sp/MAX));this.heroS.setTexture(fr.k).setFlipX(fr.flip);const hf=this.heroFX;if(hf&&(hf.atk||hf.rec)){const[ox,oy,oa]=FX.offset(hf,this.time.now);this.heroS.setPosition(Math.round(ox),Math.round(oy)).setAngle(oa)}else if(this.heroS.x||this.heroS.y||this.heroS.angle)this.heroS.setPosition(0,0).setAngle(0)}
  const tx=Math.floor(this.hp.x/T),ty=Math.floor((this.hp.y-4)/T);S.hero.x=tx;S.hero.y=ty;
  const cellHere=at(tx,ty),inHall=cellHere&&cellHere.bi>=0&&BIG[bld(cellHere.bi).k];
  if(moving&&!inHall){const l=this.trail[this.trail.length-1];if(!l||Math.hypot(l[0]-this.hp.x,l[1]-this.hp.y)>10){this.trail.push([this.hp.x,this.hp.y]);if(this.trail.length>20)this.trail.shift()}}
  const nf=Math.min(4,Math.ceil((S.party.yamen+S.party.biaoju+S.party.merc+S.party.army)/10));this.follow.forEach((f,i)=>{const p=this.trail[this.trail.length-3-i*3];f.setVisible(i<nf&&!!p);if(p){f.setPosition(Math.round(p[0]),Math.round(p[1])).setDepth(p[1]);{const q=this.trail[this.trail.length-2-i*3]||p;const fr=face('soldier',q[0]-p[0],q[1]-p[1],moving&&!inHall,this.time.now+i*70);f.setTexture(fr.k).setFlipX(fr.flip)}}});
  // inside a hall?
  const c=cellHere;const inside=inHall?bld(c.bi):null;if((inside&&inside.id)!=(this.inside&&this.inside.id)){this.inside=inside;bus.emit('inside',inside)}
  for(const id in this.vis){const v=this.vis[id];if(v.roof){const want=this.inside&&this.inside.id==id?0:1;if(want&&v.closed&&v.roof.alpha===1)continue;v.closed=!!want;v.roof.alpha=Math.abs(want-v.roof.alpha)<.005?want:v.roof.alpha+(want-v.roof.alpha)*Math.min(1,dt*8);v.inner.alpha=Math.min(1,(1-v.roof.alpha)/.8);for(let i=0;v['in'+i];i++)v['in'+i].alpha=v.inner.alpha;v.pile.alpha=v.inner.alpha;if(v.bay)v.bay.alpha=v.roof.alpha;for(let j=0;v['fv'+j];j++)v['fv'+j].alpha=v.roof.alpha;if(v.inner.alpha>.05)this.hallLife(id,v,this.time.now);else for(const q in v)if(q.startsWith('nt'))v[q].setAlpha(0)}}
  if(!this.leaving&&(tx<=0||ty<=0||tx>=W-1||ty>=H-1)){this.leaving=1;this.time.delayedCall(1,()=>bus.emit('leaveTown'))}}
 // people inside halls come alive when you look in (Alvin): soldiers drill with the spear, disciples spar in pairs,
 // the singing girls of the courtesan house stroll between the guests and sing
 hallLife(id,v,time){const b=S.town.bl[id];if(!b)return;const L=INFOLK[b.k];if(!L||!['garrison','wuguan','qinglou'].includes(b.k))return;const W=b.w*T,H=b.h*T;
  L.forEach(([k,fx,fy],i)=>{const im=v['in'+i];if(!im)return;const bx=b.x*T+Math.min(Math.round(fx*W/128),W-10),by=b.y*T+Math.min(Math.round(fy*H/128),H-4);let x=bx,y=by,fr;
   if(b.k=='garrison'){const ph=(time/1100+i*.27)%1,lunge=ph>.2&&ph<.66,kk=k.replace('_nw','');fr=lunge?{k:'c_'+kk+'_a'+Math.min(3,Math.floor((ph-.2)/.115)),flip:i%2==1}:face(kk,i%2?-1:1,0,ph>.72&&ph<.9,time);x=bx+(lunge?(i%2?-1:1)*Math.round(7*Math.sin((ph-.2)/.46*Math.PI)):0)}
   else if(b.k=='wuguan'&&k!='master'){const dir=i%2?-1:1,ph=(time/1500+Math.floor(i/2)*.31)%1,strike=(Math.floor(time/1500)+i)%2==0;x=bx+dir*Math.round((ph>.2&&ph<.7?8*Math.sin((ph-.2)/.5*Math.PI):0));
    fr=ph>.2&&ph<.7?{k:'c_'+k+'_'+(strike?'a'+Math.min(3,Math.floor((ph-.2)/.125)):'k'),flip:dir<0}:face(k,dir,0,ph<.2||ph>.7,time+i*90)}
   else if(b.k=='qinglou'&&k.startsWith('singer')&&i!=1){const a=time/2600+i*1.9,rx=Math.min(30,W/4),ry=Math.min(16,H/6);x=b.x*T+W/2+Math.cos(a)*rx+(i-1)*6;y=b.y*T+H*.55+Math.sin(a)*ry;fr=face(k,-Math.sin(a),Math.cos(a),true,time+i*70)}
   else{fr=face(k,1,1,false,time);if(b.k=='qinglou'&&k.startsWith('singer')){const n=v['nt'+i]||(v['nt'+i]=this.add.text(0,0,'♪',{fontFamily:'serif',fontSize:'10px',color:'#f4d27a',stroke:'#5a2a1a',strokeThickness:2}).setOrigin(.5,1).setResolution(3));const t=(time/1400+i*.3)%1;n.setPosition(bx+6+t*8,by-46-t*14).setAlpha(v.inner.alpha*(1-t)).setDepth(by+50)}}
   if(b.k=='qinglou'&&k.startsWith('singer')&&i!=1){const n=v['nt'+i]||(v['nt'+i]=this.add.text(0,0,'♫',{fontFamily:'serif',fontSize:'9px',color:'#ffd8e0',stroke:'#5a2a1a',strokeThickness:2}).setOrigin(.5,1).setResolution(3));const t=(time/1700+i*.45)%1;n.setPosition(x+4+t*6,y-48-t*12).setAlpha(v.inner.alpha*(1-t)*.9).setDepth(y+50)}
   if(this.textures.exists(fr.k))im.setTexture(fr.k).setFlipX(fr.flip);im.setPosition(Math.round(x),Math.round(y)).setDepth(y)})}
 // ---------- input ----------
 tile(p){const w=this.cameras.main.getWorldPoint(p.x,p.y);return{x:Math.floor(w.x/T),y:Math.floor(w.y/T)}}
 down(p){if(ui.modalOpen)return;this.dragStart={x:p.x,y:p.y,sx:this.cameras.main.scrollX,sy:this.cameras.main.scrollY,moved:0};const t=this.tile(p);
  if(ui.tool&&p.button==0){this.painting=t.x+','+t.y;const e=place(ui.tool,t.x,t.y);if(e)ui.toast(e);ui.refresh()}}
 move(p){const t=this.tile(p);
  if(this.venues&&!ui.tool&&!p.isDown){const w=this.cameras.main.getWorldPoint(p.x,p.y),d=VEN.hit(this,w.x,w.y);
   if(d){ui.tip(d.name+' · Enter',p);this.doorTip=true;this.game.canvas.style.cursor='pointer';return}
   if(this.doorTip){ui.tip('');this.doorTip=false}
  }this.hover=t;if(!ui.tool&&this.camps){const w=this.cameras.main.getWorldPoint(p.x,p.y),a=this.campAt(w.x,w.y);for(const[id,q]of this.camps)q.hover=a&&a.id==id;this.game.canvas.style.cursor=a?'pointer':'';if(a)ui.tip(a.n+': click for orders',p);else if(this._campTip)ui.tip('');this._campTip=!!a;}if(ui.tool){const e=why(ui.tool,t.x,t.y);this.hl.setPosition(t.x*T,t.y*T).setFillStyle(e?0xc2412d:0x5fd06a,.38).setVisible(true);const sz=B[ui.tool].sz||[1,1];this.hl.setSize(sz[0]*T,sz[1]*T);this.hlG.setPosition(t.x*T,t.y*T).setSize(sz[0]*T+1,sz[1]*T+1).setTint(e?0xffb0a0:0xc8ffc0).setVisible(true);ui.tip(e||B[ui.tool].n,p);const r=B[ui.tool].r;this.ring.setVisible(!!r);if(r)this.ring.setPosition(t.x*T+16,t.y*T+16).setRadius(r*T)}else{this.hlG.setVisible(false);this.hl.setVisible(false);this.ring.setVisible(false)}
  // travellers from other towns say where they are from when you point at them (Alvin)
  if(!ui.tool&&this.life){const w=this.cameras.main.getWorldPoint(p.x,p.y),who=this.life.at(w.x,w.y);if(!this.vlab)this.vlab=this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'11px',color:'#fff',backgroundColor:'rgba(43,27,20,.88)',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(9e5+2).setResolution(3);
   const q=this.sq;if(q&&q.img.visible&&Math.abs(w.x-q.x)<14&&w.y<q.y+4&&w.y>q.y-47){this.vlab.setText(this.squadParts().map(([k,v])=>k+' '+v).join(' · ')).setPosition(Math.round(q.x),Math.round(q.y-64)).setVisible(true)}else
   if(who&&who.person.traveller)this.vlab.setText(`${who.person.name}, a ${who.person.job} from ${who.person.from}`).setPosition(Math.round(who.x),Math.round(who.y-45)).setVisible(true);else this.vlab.setVisible(false)}
  if(!p.isDown||!this.dragStart)return;const dx=p.x-this.dragStart.x,dy=p.y-this.dragStart.y;
  if(ui.tool&&p.button==0&&DRAG[ui.tool]){const key=t.x+','+t.y;if(key!=this.painting){
    // v1.12: a fast drag skips tiles; fill the gap with a 4-connected line so roads and canals are really joined
    const line=[];const lin=['road','bridge','canal'].includes(ui.tool)&&this.painting?this.painting.split(',').map(Number):null;
    if(lin){let[x,y]=lin;while(x!=t.x||y!=t.y){if(Math.abs(t.x-x)>=Math.abs(t.y-y))x+=Math.sign(t.x-x);else y+=Math.sign(t.y-y);line.push([x,y])}}else line.push([t.x,t.y]);
    this.painting=key;for(const[x,y]of line)place(ui.tool,x,y);ui.refresh()}return}
  if(Math.abs(dx)+Math.abs(dy)>6){this.dragStart.moved=1;this.cameras.main.stopFollow();this.cameras.main.setScroll(this.dragStart.sx-dx/this.cameras.main.zoom,this.dragStart.sy-dy/this.cameras.main.zoom)}}
 up(p){const ds=this.dragStart;this.dragStart=null;this.painting=null;if(!ds||ds.moved||ui.modalOpen)return;if(ui.tool){if(p.button==2)ui.setTool(null);return}
  this.interactWorld(this.cameras.main.getWorldPoint(p.x,p.y),p.button)
 }
 interactWorld(w,button=0,building=false){
  this.onArrive=null;
  const entrance=!building&&VEN.hit(this,w.x,w.y);
  if(entrance){ui.tip('');return VEN.enter(this,entrance)}
  if(!building){const a=this.campAt(w.x,w.y);if(a){armyModal(a.id);return}const who=this.life&&this.life.at(w.x,w.y);if(who){this.talkTo(who);return}}
  const t={x:Math.floor(w.x/T),y:Math.floor(w.y/T)},c=at(t.x,t.y);if(!c)return;
  if(c.wild){const z=ZONES.find(z=>z.id==c.wild);if(z)ui.show({type:'zone',z})}
  if(c.rare){const hx=Math.floor(this.hp.x/T),hy=Math.floor((this.hp.y-4)/T);if(Math.max(Math.abs(hx-t.x),Math.abs(hy-t.y))>1){ui.toast(`${GN[c.rare.g]} glints up there. Cut a mountain path to reach it.`);return}
   if(this.digging)return;this.digDo(t,c,hx,hy);return}
  if(c.bi>=0){const b=bld(c.bi);
   if(this.venues&&!b.site&&!BIG[b.k]&&!['paddy','wheat','soy','greens','tea','mulberry','lotus','pepper','well','clay'].includes(b.k)&&button===0){
    ui.show({type:'building',id:b.id});return VEN.enter(this,VEN.localRoom(b,B[b.k].n))
   }
   if(this.inside===b&&!b.site){
    const path=this.pathTo(t.x,t.y);
    if(path)this.hpath=path;
    ui.show({type:'inside',id:b.id});return
   }
   ui.show({type:'building',id:b.id});if(BIG[b.k]&&!b.site){const dx=b.x+Math.floor(b.w/2),dy=b.y+b.h;const path=this.pathTo(dx,dy);if(path){this.hpath=path.concat([[dx,dy-1],[dx,dy-2]].filter(([x,y])=>at(x,y)&&at(x,y).bi==b.id))}}return}
  const path=this.pathTo(t.x,t.y);if(path){this.hpath=path;this.cameras.main.startFollow(this.heroC,true,.15,.15)}else if(c.wild)ui.toast('Cut a mountain path up into the hills to reach the beasts.');if(!c.wild)ui.show({type:'tile',x:t.x,y:t.y})}
 // walk up to a villager and speak with them
 talkTo(f){const open=()=>{f.talking=1;f.lx=this.hp.x-f.x;f.ly=this.hp.y-f.y;this.lastMv=[f.x-this.hp.x,f.y-this.hp.y];ui.talk(f.person,()=>{f.talking=0;f.wait=1})};
  if(Math.hypot(f.x-this.hp.x,f.y-this.hp.y)<44){open();return}f.talking=1;const tx=Math.floor(f.x/T),ty=Math.floor((f.y-4)/T);const path=this.pathTo(tx,ty);if(path){this.hpath=path.slice(0,-1);if(!this.hpath.length){open();return}this.onArrive=open;this.cameras.main.startFollow(this.heroC,true,.12,.12)}else{f.talking=0;ui.toast('You cannot reach them from here')}}
 // ---------- frame ----------
 questDraw(time){this.qimg=this.qimg||{};const want={};for(const q of active())if(q.kind=='find'&&!q.found&&(q.city||null)==(S.visiting||null)){want[q.id]=1;let im=this.qimg[q.id];if(!im)im=this.qimg[q.id]=this.add.image(q.x*T+16,q.y*T+20,'q_spark0').setDepth(q.y*T+30);im.setTexture('q_spark'+(Math.floor(time/300)%2)).setAlpha(.6+.4*Math.sin(time/200))}
  for(const id in this.qimg)if(!want[id]){this.qimg[id].destroy();delete this.qimg[id]}
  questTick(Math.floor(this.hp.x/T),Math.floor((this.hp.y-4)/T))}
 // a famous guest strolls near the teahouse (or the market) with a gold star overhead; click to meet
 // a trader from another town waits by the yamen with a contract for a few goods; click him to read it
 traderUpdate(time){const o=S.visiting?null:S.offer;if(!o){if(this.tsp){this.tsp.s.destroy();this.tsp.st.destroy();this.tsp=null}return}
  if(!this.tsp){const b=blds().find(b=>b.k=='yamen')||blds().find(b=>b.k=='market');const d=b?(door(b)||[b.x,b.y+b.h]):[26,15];
   const s=this.add.image(0,0,'c_vendor_downi').setOrigin(.5,1).setInteractive({useHandCursor:true});s.on('pointerdown',()=>bus.emit('traderClick'));
   this.tsp={s,st:this.add.image(0,0,'q_spark0').setScale(1.2).setTint(0x9fe0ff),x:d[0]*T+16+40,y:d[1]*T+34}}
  const G=this.tsp,t=time/1000,ox=Math.sin(t*.3)*14,mv=Math.abs(Math.cos(t*.3))>.25,fr=face('vendor',Math.cos(t*.3),0,mv,time);G.s.setTexture(fr.k).setFlipX(fr.flip).setPosition(G.x+ox,G.y).setDepth(G.y);G.st.setTexture('q_spark'+(Math.floor(time/300)%2)).setPosition(G.x+ox,G.y-51+Math.sin(t*3)*2).setDepth(9e5)}
 guestUpdate(time){const g=S.visiting?null:GU.visiting();if(!g){if(this.gst){this.gst.s.destroy();this.gst.st.destroy();this.gst=null}return}
  if(!this.gst||this.gst.id!=g.id){if(this.gst){this.gst.s.destroy();this.gst.st.destroy()}const key='guest_'+g.id;ensureTex(this,key,g.look);
   const b=blds().find(b=>b.k=='teahouse'&&done(b))||blds().find(b=>b.k=='market'&&done(b))||blds().find(b=>b.k=='yamen');const d=b?(door(b)||[b.x,b.y+b.h]):[26,15];
   const s=this.add.image(0,0,'c_'+key+'_downi').setOrigin(.5,1).setInteractive({useHandCursor:true});s.on('pointerdown',()=>ui.modal(GU.meetHTML()));
   this.gst={id:g.id,key,s,st:this.add.image(0,0,'q_spark0').setScale(1.4),x:d[0]*T+16,y:d[1]*T+30,ph:0}}
  const G=this.gst,t=time/1000,ox=Math.sin(t*.4)*22,mv=Math.abs(Math.cos(t*.4))>.2,fr=face(G.key,Math.cos(t*.4),0,mv,time);G.s.setTexture(fr.k).setFlipX(fr.flip).setPosition(G.x+ox,G.y).setDepth(G.y);G.st.setTexture('q_spark'+(Math.floor(time/300)%2)).setPosition(G.x+ox,G.y-40+Math.sin(t*3)*2).setDepth(9e5)}
 // v1.03 a quarrel: the two neighbours stand arguing outside the first one's house; click them to judge
 quarrelUpdate(time){const q=!S.visiting&&QRL.active();if(!q){if(this.qSpr){this.qSpr.forEach(o=>o.destroy());this.qSpr=null}return}
  const A=S.people[q.a],B=S.people[q.b],h=A&&S.town.bl[A.home],d=h&&door(h);if(!d||!B)return;
  if(!this.qSpr||this.qSpr.qid!==q.a+'_'+q.since){if(this.qSpr)this.qSpr.forEach(o=>o.destroy());const ka='v'+A.id,kb='v'+B.id;ensT(this,ka,lookO(A));ensT(this,kb,lookO(B));
   const x=d[0]*T+16,y=d[1]*T+26;const a=this.add.image(x-11,y,'c_'+ka+'_side0').setOrigin(.5,1).setDepth(y),b=this.add.image(x+11,y,'c_'+kb+'_side0').setOrigin(.5,1).setFlipX(true).setDepth(y);
   const t=this.add.text(x,y-54,'!!',{fontFamily:'Nunito',fontSize:'14px',fontStyle:'bold',color:'#ffdddd',stroke:'#7a1010',strokeThickness:4}).setOrigin(.5,1).setDepth(9e5).setResolution(2);
   for(const o of[a,b,t]){o.setInteractive({useHandCursor:true});o.on('pointerdown',()=>ui.modal(QRL.html(s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]))))}
   this.qSpr=[a,b,t];this.qSpr.qid=q.a+'_'+q.since;this.qSpr.x=x;this.qSpr.y=y}
  const[a,b,t]=this.qSpr,sh=Math.sin(time/90)>0?1:0;a.x=this.qSpr.x-11+sh;b.x=this.qSpr.x+11-sh;t.y=this.qSpr.y-47+Math.sin(time/200)*2;t.setText(Math.floor(time/600)%2?'!!':'#@!')}
 // v1.03 weather you can see: rain, snow or petals fall across the screen; mist lies on the water at dawn
 // v1.03: festival fireworks over the Great Pagoda in the evenings after it is finished
 festUpdate(time){if(S.visiting||!LM.festive()||nightF()<.25||time<(this.fwT||0))return;this.fwT=time+900+Math.random()*1400;
  const p=blds().find(b=>b.k=='pagoda'&&!b.site);if(!p)return;
  if(!this.fwE||!this.fwE.scene)this.fwE=this.add.particles(0,0,'b_fwdot',{speed:{min:50,max:130},lifespan:1400,gravityY:35,scale:{start:2.6,end:.4},alpha:{start:1,end:0},blendMode:'ADD',emitting:false}).setDepth(9e5);
  const cols=[0xffd060,0xff6a4a,0x9fe0ff,0xfff2c0,0xff9ad0];this.fwE.particleTint=cols[Math.random()*cols.length|0];
  const wv=this.cameras.main.worldView,x=(p.x+p.w/2)*T+(Math.random()-.5)*200,y=Math.max(wv.y+60,(p.y+p.h)*T-250-Math.random()*90);this.fwE.explode(44,x,y)}
 wxUpdate(time,dt){const k=WX.tick(),cam=this.cameras.main,w=this.scale.width,h=this.scale.height;
  if(this.wxK!==k){this.wxK=k;if(this.wxE){this.wxE.destroy();this.wxE=null}
   const C={rain:{tex:'sp_wx_rain',cfg:{x:{min:-40,max:w+40},y:-12,speedY:{min:520,max:640},speedX:{min:-90,max:-60},lifespan:h/560*1000+200,quantity:2,frequency:22,alpha:{start:.8,end:.5}}},
    snow:{tex:'sp_wx_snow',cfg:{x:{min:-20,max:w+20},y:-8,speedY:{min:40,max:80},speedX:{min:-25,max:25},lifespan:h/55*1000,quantity:1,frequency:70,scale:{min:.6,max:1.2},alpha:.9}},
    petals:{tex:'sp_wx_petal',cfg:{x:{min:-20,max:w},y:-8,speedY:{min:30,max:55},speedX:{min:10,max:45},rotate:{min:0,max:360},lifespan:h/40*1000,quantity:1,frequency:420,alpha:.95}}}[k];
   if(C&&this.textures.exists(C.tex)){this.wxE=this.add.particles(0,0,C.tex,C.cfg).setScrollFactor(0).setDepth(8.5e5)}}
  // mist banks drift over water near the view in the early morning
  const m=WX.mist();this.mistT=(this.mistT||0)-dt;if(!this.mists)this.mists=[];
  if(m>0&&this.mistT<=0&&this.mists.length<7){this.mistT=1.5;const v=cam.worldView;for(let n=0;n<12;n++){const x=Math.floor((v.x+Math.random()*v.width)/T),y=Math.floor((v.y+Math.random()*v.height)/T),c=at(x,y);if(c&&isW(c)){this.mists.push(this.add.image(x*T,y*T,'sp_wx_mist').setDepth(8.4e5).setAlpha(0).setScale(1.2+Math.random()));break}}}
  for(let i=this.mists.length-1;i>=0;i--){const o=this.mists[i];o.x+=8*dt;o.alpha+=((m>0?m*.7:0)-o.alpha)*Math.min(1,dt*.8);if(m<=0&&o.alpha<.02){o.destroy();this.mists.splice(i,1)}}}
 // v1.02: graduated disciples as people you can click and deploy: waiting at the school, guarding a building, or at your side
 discUpdate(time){const G=MAR.grads(),M=this.dSpr||(this.dSpr=new Map());const live=new Set();const home=!S.visiting;
  const wg=home&&blds().find(b=>b.k=='wuguan'&&done(b));let ri=0;const gi={};const tl=this.trail.length;let fi=0;
  for(const g of G){let x=null,y=null,mv=false,dx=0,dy=1;
   if(g.role=='ready'&&wg){const i=ri++;x=(wg.x+.6+(i%5)*.75)*T;y=(wg.y+wg.h)*T+14+Math.floor(i/5)*12}
   else if(g.role=='guard'&&home&&g.at!=null){const b=bld(g.at),d=b&&door(b);if(d){const i=gi[g.at]=(gi[g.at]||0)+1;x=d[0]*T+16+(i%2?-12:12)*Math.ceil(i/2);y=d[1]*T+24}}
   else if(g.role=='follow'){const p=this.trail[tl-8-fi*3]||this.trail[0];fi++;if(p){x=p[0];y=p[1];const q=this.trail[Math.max(0,tl-9-(fi-1)*3)];if(q){dx=p[0]-q[0];dy=p[1]-q[1]}mv=this.hpath&&this.hpath.length>0}else{x=this.hp.x-20*fi;y=this.hp.y+6}}
   if(x==null)continue;live.add(g.id);let sp=M.get(g.id);if(!sp){sp=this.add.image(0,0,'c_'+g.k+'_downi').setOrigin(.5,1).setInteractive({useHandCursor:true});sp.on('pointerdown',()=>ui.show({type:'disc',id:g.id}));M.set(g.id,sp)}
   const fr=face(g.k,dx,dy,mv,time+g.id.length*90);sp.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(x),Math.round(y)).setDepth(y)}
  for(const[id,sp]of M)if(!live.has(id)){sp.destroy();M.delete(id)}}
 update(time,delta){if(this.dead)return;
  if(this.pendingGround.length){
   const until=performance.now()+3;
   do{this.workerChunk(this.pendingGround.shift())}while(this.pendingGround.length&&performance.now()<until)
  }
  if(!ui.tool&&this.hl&&this.hl.visible){this.hl.setVisible(false);this.hlG.setVisible(false);this.ring.setVisible(false);ui.tip('')}
  // a true pause: the clock, townsfolk, animations and the hero all stop until play resumes
  const paused=!ui.speed&&!ui.modalOpen;if(paused!=!!this.paused){this.paused=paused;this.tweens.timeScale=paused?0:1;this.time.timeScale=paused?0:1;if(paused){this.pauseTx=this.add.text(0,0,'Paused  (press space or a speed button)',{fontFamily:'monospace',fontSize:'14px',color:'#fff',backgroundColor:'#2a1a10cc',padding:{x:8,y:4}}).setOrigin(.5,0).setScrollFactor(0).setDepth(1e6)}else if(this.pauseTx){this.pauseTx.destroy();this.pauseTx=null}}
  if(this.pauseTx)this.pauseTx.setPosition(this.scale.width/2,10);if(paused){this.campUpdate(time);return}
  const dt=Math.min(.1,delta/1000);this.discUpdate(time);this.wxUpdate(time,dt);this.festUpdate(time);this.quarrelUpdate(time);this.guestUpdate(time);this.traderUpdate(time);if(this.raid){this.raid.update(dt,time,this.hp);if(this.raid.done)this.raid=null}if(this.wild)this.wild.update(dt,time);this.nightUpdate(dt,time);if(this.caravan){this.caravan.update(dt,time);if(this.caravan.done)this.caravan=null}this.wallT=(this.wallT||0)-dt;if(this.wallT<=0){this.wallT=1.5;this.syncWalls();CAPX.sync(this)}WG.update(this,dt,time);this.questDraw(time);if(this.dirty){this.dirty=0;TC.key=-1;this.redrawAll()}
  if(!this.hpath.length&&Math.hypot(...(this.vel||[0,0]))<1&&delta<19&&!prepareTile(this.textures)&&!this.firstView&&!this.wq){
   if(realmDirty())realmFlush(1);
   else if(!realmReady()){realmStart(this.textures);realmStep(1,{x:S.hero.rx??64,y:S.hero.ry??51,r:26})}
  }
  this.paintStep(time);if(this.dirtyR){this.batchPaint=true;for(const e of this.dirtyR)this.paintRegion(e.x-2,e.y-2,e.x+3,e.y+3);this.batchPaint=false;this.ground.refresh();this.dirtyR=null;this.syncTrees()}if(this.treesDirty){this.treesDirty=0;this.syncTrees()}
  
  this.heroUpdate(dt);frameSquare(this);
  this.pileT=(this.pileT||0)-dt;const doP=this.pileT<=0;if(doP)this.pileT=.4;
  const view=this.cameras.main.worldView;
  for(const b of blds()){const v=this.vis[b.id];if(!v)continue;
   if(!b.site&&!b.upg&&((b.x+b.w)*T<view.left-128||b.x*T>view.right+128||(b.y+b.h)*T<view.top-128||b.y*T>view.bottom+160))continue;
   if(v.img&&b.k!='yard'){const t=this.texFor(b);if(v.img.texture.key!=t)v.img.setTexture(t);if(['paddy','wheat','soy','greens','lotus','pepper','tea','mulberry'].includes(b.k)){const sway=cropStage(b,S.m)>=2&&b.work<=0;v.img.setPosition((b.x+b.w/2)*T,(b.y+b.h)*T).setDisplaySize(b.w*T-1,(b.h*T-1)*(sway?.994+.006*Math.sin(time/580+b.id):1))}}
   this.workfront(b,v,time);if(b.k==='warehouse'&&!b.site)warehouseTick(this,b,v,dt);else if(doP)this.piles(b,v)
   // a building rises from the ground as the builders work
   const j=b.site||b.upg;if(j){const key=b.site?this.finalTex(b):b.k=='manor'?'big_'+bk({...b,l:b.upg.to})+'_roof':(b.w>=3?'b_H':'b_h')+b.upg.to+((b.x*7+b.y*3)%2?'m':'');if(!v.rise||v.rise.texture.key!=key){if(v.rise)v.rise.destroy();const big=BIG[b.k];v.rise=this.add.image(big?b.x*T-4:b.x*T+b.w*T/2,(b.y+b.h)*T+(big?2:4),key).setOrigin(big?0:.5,1).setDepth((b.y+b.h)*T+.1)}
    const h=v.rise.height,pr=Math.max(.02,j.prog);v.rise.setCrop(0,h*(1-pr),v.rise.width,h*pr);v.rise.setAlpha(b.upg?1:.95);if(b.upg&&v.img)v.img.setAlpha(1-pr)}
   else if(v.rise){v.rise.destroy();v.rise=null;if(v.img)v.img.setAlpha(1)}
   // v0.99: a site waiting on goods shows what it lacks (or a road sign when no road reaches it), so you can see why no one works there
   {const sg=!S.visiting&&j?(!door(b)?'road':stuck(b)?shortOf(b):null):null;if(sg){const key=sg=='road'?'i_logs':'i_'+sg;if(!v.lack){v.lack=this.add.image(0,0,key).setOrigin(.5,1).setDepth(9e5-2);v.lackB=this.add.text(0,0,sg=='road'?'no road':'needs',{fontFamily:'Nunito',fontSize:'10px',fontStyle:'bold',color:'#ffe0c0',stroke:'#5a1a08',strokeThickness:3}).setOrigin(.5,1).setDepth(9e5-2).setResolution(2)}
    if(v.lack.texture.key!=key&&this.textures.exists(key))v.lack.setTexture(key);v.lackB.setText(sg=='road'?'no road':'needs');const cx=(b.x+b.w/2)*T,cy=b.y*T+22+Math.sin(time/400)*2;v.lackB.setPosition(cx,cy-14);v.lack.setPosition(cx,cy).setVisible(sg!='road')}
    else if(v.lack){v.lack.destroy();v.lackB.destroy();v.lack=v.lackB=null}}
   // a gold priority pennant bobs over a building you put first
   if(b.prio&&!S.visiting){const mark=j?'\u2605':'\u2691';if(v.star&&v.star.text!=mark){v.star.destroy();v.star=null}if(!v.star){v.star=this.add.text(0,0,mark,{fontFamily:'serif',fontSize:j?'18px':'13px',color:'#ffd24a',stroke:'#5a2a08',strokeThickness:4}).setOrigin(.5,1).setDepth(9e5-1)}const top=b.site?(b.y+b.h)*T-(v.rise?Math.max(30,v.rise.height*Math.max(.02,b.site.prog))+4:34):v.img?v.img.getBounds().top+2:b.y*T;v.star.setPosition((b.x+b.w/2)*T,top-4+Math.sin(time/300)*3).setVisible(true)}
   else if(v.star){v.star.destroy();v.star=null}}
  // builders, porters and gatherers belong to your own town only
  const BL=S.visiting?[]:builders,PO=S.visiting?[]:porters,GA=S.visiting?{}:gatherers;
  this.bSpr=this.bSpr||[];while(this.bSpr.length<BL.length){const c=this.add.image(0,0,'c_builder0_downi').setOrigin(.5,1);this.bSpr.push(c)}while(this.bSpr.length>BL.length)this.bSpr.pop().destroy();
  BL.forEach((w,i)=>{const s=this.bSpr[i];let key='builder'+(i%2);if(w.person){key='v'+w.person.id;ensureTex(this,key,lookOf(w.person))}let x=w.x*T+16+(i%3-1)*8,y=w.y*T+22+(i%2)*5;if(w.st=='work'){const jb=S.town.bl[w.job];if(jb&&jb.w*jb.h>4){const n=jb.w*2;x=(jb.x+((i*3)%n+.5)/2)*T;y=(jb.y+jb.h)*T+4+(i%2)*6}}
   const work=w.st=='work'&&w.busy;const fr=work?{k:'c_'+key+'_'+(Math.floor(time/220+i)%2?'side0':'sidei'),flip:i%2==1}:face(key,w.dx||0,w.dy??1,w.path.length>0,time+i*80);s.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(x),Math.round(y)).setDepth(y).setVisible(true);
   if(work&&Math.floor(time/220+i)%2==0&&(this._ht=(this._ht||0)+dt)>.9&&this.cameras.main.worldView.contains(x,y)){this._ht=0;AU.SFX.hammer()}
   if(work&&Math.random()<dt*.8){const p=this.add.image(x+(i%2?-10:10),y-8,'l_smoke').setTint(0xc9b48a).setDepth(y+1).setScale(.5);this.tweens.add({targets:p,y:y-18,alpha:0,scale:1.2,duration:700,onComplete:()=>p.destroy()})}});
  // PO
  // v1.19: porters lift, carry and set down each load by hand; hall doors open for them (porterview.js)
  if(!this.pv){this.pv=new PorterView(this);this.events.once('shutdown',()=>{if(this.pv){this.pv.destroy();this.pv=null}})}this.pv.update(PO,time,dt);
  // woodcutters
  for(const id in this.gSpr)if(!GA[id]||!S.town.bl[id]){this.gSpr[id].c.destroy();delete this.gSpr[id]}
  for(const id in GA){const a=GA[id];let s=this.gSpr[id];if(!s){const c=this.add.container(0,0);const gb=S.town.bl[id],gk=gb&&gb.k=='hunter'?'hunter':'woodcutter';const w=this.add.image(0,0,'c_'+gk+'_down0').setOrigin(.5,1);const it=this.add.image(8,-10,'i_'+(gb&&(gb.ore||B[gb.k].out)||'logs')).setOrigin(.5,1);const tl=this.add.graphics();c.add([w,tl,it]);s=this.gSpr[id]={c,w,it,gk,tl,kind:gb&&gb.k,ph:0}}
   const work=a.st=='work';const side=work?(s.side||(s.side=Math.random()<.5?-1:1)):0;if(!work)s.side=0;
   // at work the man stands beside the tree or rock and faces it
   const x=a.x*T+16+side*14,y=a.y*T+26+(work?4:0);s.c.setPosition(Math.round(x),Math.round(y)).setDepth(y+2);s.it.setVisible(!!a.carry);s.c.setVisible(a.st!='idle');
   if(!work){const fr=face(s.gk||'woodcutter',a.dir||1,0,true,time);s.w.setTexture(fr.k).setFlipX(fr.flip);s.w.y=0;s.tl.clear()}
   else{const dir=-side;s.w.setTexture('c_'+(s.gk||'woodcutter')+'_sidei').setFlipX(dir<0);this.choreAnim(s,dir,time,a)}}
  this.famUpdate(dt,time);this.life.update(dt,time);this.cartUpdate(time);this.supUpdate(time);this.squadUpdate(time);this.campUpdate(time)}
 // Alvin: the men who follow you show as one squad with its head count; in a fight they split into bodies
 // v1.22 (Alvin): banner armies camped at home drill in front of the garrison, each under its own flag; click for orders
 campSpot(i){const L=blds().filter(b=>done(b));const b=L.find(b=>b.k=='garrison')||L.find(b=>b.k=='yamen')||L.find(b=>b.k=='hall');
  const cx=b?(b.x+b.w/2)*T:this.hp.x,cy=b?(b.y+b.h)*T+50:this.hp.y+40;return[cx+(i%2?1:-1)*Math.ceil(i/2)*64,cy+Math.floor(i/3)*22]}
 campUpdate(time){if(!this.camps){this.camps=new Map();const off=bus.on('findArmy',(id,q)=>this.findArmy(id,q));this.events.once('shutdown',()=>{off&&off();if(this.camps){for(const q of this.camps.values())q.destroy();this.camps=null}})}const L=S.visiting||this.raid?[]:(S.armies||[]).filter(a=>ARMS.atHome(a));const live=new Set();
  L.forEach((a,i)=>{live.add(a.id);let q=this.camps.get(a.id);if(!q){q=new Squad(this,a);this.camps.set(a.id,q)}const[x,y]=this.campSpot(i);q.place(a,x,y,0,1,false,time)});
  for(const[id,q]of this.camps)if(!live.has(id)){q.destroy();this.camps.delete(id)}}
 campAt(wx,wy){if(!this.camps)return null;for(const[id,q]of this.camps)if(q.hit(wx,wy))return(S.armies||[]).find(a=>a.id==id)||null;return null}
 findArmy(id,quiet){if(quiet)return;const q=this.camps&&this.camps.get(id);if(q){const cm=this.cameras.main;cm.stopFollow();cm.pan(q.box.x+q.box.w/2,q.box.y+q.box.h/2,500,'Sine.easeInOut');const a=(S.armies||[]).find(a=>a.id==id);if(a)ui.toast(`The ${a.n} is in camp by the garrison: click the flag for orders.`);return}
  ui.findArmy=id;bus.emit('leaveTown')}
 squadParts(){const P=S.party,t=S.troops||{};return[['Yamen soldiers',P.yamen],['Army',P.army],['Trained troops',(t.archer||0)+(t.spear||0)+(t.xbow||0)+(t.cav||0)],['Retainers',P.priv],['Mercenaries',P.merc],['Escorts',P.biaoju]].filter(x=>x[1]>0)}
 squadUpdate(time){const n=this.squadParts().reduce((a,x)=>a+x[1],0);const hide=!n||S.visiting||this.raid||(this.wild&&this.wild.squadOut);
  if(!this.sq){this.sq={img:this.add.image(0,0,'c_soldier_down0').setOrigin(.5,1),flag:this.add.image(0,0,'fx_banner').setOrigin(0,1),txt:this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'10px',fontStyle:'bold',color:'#fff4d8',backgroundColor:'rgba(122,40,24,.9)',padding:{x:3,y:1}}).setOrigin(.5,1).setResolution(3),x:this.hp.x,y:this.hp.y}}
  const q=this.sq;for(const o of[q.img,q.flag,q.txt])o.setVisible(!hide);if(hide&&!this.inside){q.x=this.hp.x;q.y=this.hp.y;return}
  if(this.inside){
   const [x,y]=town.door(this.inside)||[this.inside.x,this.inside.y+this.inside.h];
   q.x=x*T+16;q.y=y*T+24;
   q.img.setPosition(q.x,q.y).setDepth(q.y);q.flag.setPosition(q.x+5,q.y-30).setDepth(q.y+.1);q.txt.setPosition(q.x,q.y-45).setDepth(q.y+.2);
   return
  }
  const lm=this.lastMv||[0,1],L=Math.hypot(lm[0],lm[1])||1,tx=this.hp.x-lm[0]/L*22,ty=this.hp.y-lm[1]/L*12+2;const dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy);if(d>1){const k=Math.min(1,.12+d/200);q.x+=dx*k;q.y+=dy*k}
  const fr=face('soldier',dx||lm[0],dy||lm[1],d>2,time);q.img.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(q.x),Math.round(q.y)).setDepth(q.y);q.flag.setPosition(Math.round(q.x+5),Math.round(q.y-30)).setDepth(q.y+.1);
  q.txt.setText('×'+n).setPosition(Math.round(q.x),Math.round(q.y-45)).setDepth(9e5)}
 // one swing of an axe, pick or bow every ~0.8s: wind up, strike, and the tree shakes or chips fly
 choreAnim(s,dir,time,a){const g=s.tl;g.clear();const k=s.kind;const cyc=k=='hunter'?2200:820,f=(time%cyc)/cyc;
  if(k=='hunter'){// draw, hold, loose
   const pull=f<.5?f*2:f<.7?1:0;const bx=dir*8,by=-24;g.lineStyle(1,0x6b4a2a).beginPath();g.arc(bx,by,7,dir>0?-1.3:Math.PI-1.3,dir>0?1.3:Math.PI+1.3);g.strokePath();
   g.lineStyle(1,0xe8e0c8).lineBetween(bx+dir*Math.cos(1.3)*7*-.1,by-6,bx-dir*4*pull,by).lineBetween(bx-dir*4*pull,by,bx,by+6);if(pull>0)g.lineStyle(1,0xc8a070).lineBetween(bx-dir*4*pull,by,bx+dir*10,by);
   if(f>=.7&&s.ph<.7){const ar=this.add.rectangle(s.c.x+dir*14,s.c.y-24,8,1,0xe8e0c8).setDepth(s.c.y+3);this.tweens.add({targets:ar,x:ar.x+dir*90,y:ar.y+6,alpha:0,duration:500,onComplete:()=>ar.destroy()});if(this.cameras.main.worldView.contains(s.c.x,s.c.y))AU.SFX.bow()}
   s.ph=f;s.w.y=0;return}
  // swing curve: slow raise, fast strike
  const ang=f<.65?-1.9+f/.65*0.6:f<.8?-1.3+(f-.65)/.15*2.3:1-(f-.8)/.2*.4;s.w.y=f>.65&&f<.85?1:0;
  const hx=dir*5,hy=-22,len=12,ex=hx+Math.cos(ang)*dir*len,ey=hy+Math.sin(ang)*len;g.lineStyle(2,0x6b4a2a).lineBetween(hx,hy,ex,ey);
  const px=-Math.sin(ang)*dir,py=Math.cos(ang);// perpendicular to the handle
  if(k=='quarry'){g.lineStyle(2,0x9aa0a8).lineBetween(ex-px*5,ey-py*5,ex+px*5,ey+py*5);g.fillStyle(0xc8ccd0).fillRect(ex+px*5-1,ey+py*5-1,2,2)}
  else{g.fillStyle(0x9aa0a8).fillTriangle(ex,ey,ex+px*5+Math.cos(ang)*dir*2,ey+py*5+Math.sin(ang)*2,ex+px*5-Math.cos(ang)*dir*3,ey+py*5-Math.sin(ang)*3);g.fillStyle(0xd8dce0).fillRect(ex+px*5-1,ey+py*5-1,2,2)}
  if(f>=.8&&s.ph<.8){// the blow lands
   const tx=a.tx*T+16,ty=a.ty*T+22;const vis=this.cameras.main.worldView.contains(tx,ty);const im=this.props[a.ty*W+a.tx];
   if(im&&k!='quarry'){const ox=im.x;this.tweens.add({targets:im,x:ox+dir*1.5,duration:50,yoyo:true,repeat:1,onComplete:()=>im.setX(ox)})}
   if(vis&&this.harvest){this.harvest.bits(tx-dir*6,ty-8,k=='quarry'?'pick_ax':'dig',k=='quarry'?'stone':'logs');if(k=='quarry')AU.SFX.pick();else AU.SFX.chop()}}
  s.ph=f}
 // digging a rare seam by hand: four seconds of pick work, shown with a bar; walking off stops it
 digDo(t,c,hx,hy){const T2=T;const bg=this.add.rectangle(this.hp.x,this.hp.y-60,30,5,0x000000,.55).setDepth(9e5),bar=this.add.rectangle(this.hp.x-14,this.hp.y-60,0,3,0xe0a63a).setOrigin(0,.5).setDepth(9e5+1);
  const tool=this.add.graphics().setDepth(9e5);const sx=this.hp.x,sy=this.hp.y;let k=0;ui.toast(`You start digging for ${GN[c.rare.g].toLowerCase()}...`);
  const D=4000,t0=this.time.now;this.digging=this.time.addEvent({delay:100,loop:true,callback:()=>{const f=(this.time.now-t0)/D;
   if(Math.hypot(this.hp.x-sx,this.hp.y-sy)>12){end();ui.toast('You stop digging.');return}
   bar.width=28*Math.min(1,f);const a=Math.sin(this.time.now/90)*1.2;tool.clear();const dir=t.x*T2+16<this.hp.x?-1:1;const hx2=this.hp.x+dir*6,hy2=this.hp.y-20;tool.lineStyle(2,0x6b4a2a).lineBetween(hx2,hy2,hx2+Math.cos(a)*dir*11,hy2+Math.sin(a)*11);tool.lineStyle(2,0x9aa0a8).lineBetween(hx2+Math.cos(a)*dir*11-3,hy2+Math.sin(a)*11-2,hx2+Math.cos(a)*dir*11+3,hy2+Math.sin(a)*11+2);
   if(++k%4==0){AU.SFX.pick();this.harvest&&this.harvest.bits(t.x*T2+16,t.y*T2+24,'pick_ax',c.rare.g)}
   if(f>=1){end();if(!c.rare)return;if(!town.addGood(c.rare.g,1)){ui.toast('Your stores are full');return}this.fly({b:{id:-1,x:t.x,y:t.y,w:1,h:1,k:'rare'},g:c.rare.g,x:hx,y:hy,force:1},1);ui.toast(`You dig out ${GN[c.rare.g].toLowerCase()}.`);S.got=S.got||{};S.got[c.rare.g]=(S.got[c.rare.g]||0)+1;if(--c.rare.n<=0){delete c.rare;ui.toast('The seam is worked out.')}this.syncTrees()}}});
  const end=()=>{if(this.digging){this.digging.remove();this.digging=null}bg.destroy();bar.destroy();tool.destroy()}}
 gatherSprites(){if(S.visiting)return[];return Object.values(gatherers).filter(a=>a.st=='out'||a.st=='work').map(a=>({x:a.x*T+16,y:a.y*T+22,n:'woodcutter',scare:()=>{const c=at(a.tx,a.ty);if(c)c.res=0;a.st='back';a.carry=0}}))}
 // v1.15: supply wagons from your villages roll in from the road gate to the store, then porters carry the loads inside
 supUpdate(time){const L=S.visiting?[]:(S.supW||[]);this.supS=this.supS||new Map();const live=new Set();
  for(const w of L){live.add(w.id);let s=this.supS.get(w.id);if(!s){const ck=cartKey({[w.g]:w.n});s={h:this.add.image(0,0,'l_horse0').setOrigin(.5,1),c:this.add.image(0,0,this.textures.exists(ck)?ck:'l_cart').setOrigin(.5,1),i:this.add.image(0,0,this.textures.exists('i_'+w.g)?'i_'+w.g:'i_logs').setOrigin(.5,1),f:this.add.text(0,0,w.n+' '+GN[w.g].toLowerCase()+' from '+((TOWNS.find(t=>t.id==w.from)||{}).n||''),{fontFamily:'Nunito',fontSize:'9px',color:'#fff',backgroundColor:'rgba(122,40,24,.85)',padding:{x:2,y:1}}).setOrigin(.5,1).setResolution(3)};this.supS.set(w.id,s)}
   const dir=w.dir||1,x=w.x*T+16,y=w.y*T+26;s.h.setScale(S.visiting?1.37:1).setPosition(x+dir*(S.visiting?31:12),y).setFlipX(dir<0).setDepth(y+1).setTexture('l_horse'+(Math.floor(time/250)%2));s.c.setPosition(x-dir*6,y+2).setFlipX(dir<0).setDepth(y);s.i.setPosition(x-dir*6,y-18+Math.sin(time/300)*1.5).setDepth(y+2);s.f.setPosition(x,y-34).setDepth(9e5)}
  for(const[id,s]of this.supS)if(!live.has(id)){s.h.destroy();s.c.destroy();s.i.destroy();s.f.destroy();this.supS.delete(id)}}
 cartUpdate(time){if(!this.train){this.train=new CT.Train(this);this.cartT=time+1500;this.events.once('shutdown',()=>{this.train=null})}if(this.unloading)return;
  // "Unload now": the carts break away and drive to the nearest store by themselves
  if(S.unloadNow&&!S.visiting&&CT.cargoOf()>0&&this.train.mem.length&&time>this.cartT){this.unloading=1;S.unloadNow=0;this.train.unload(dst=>{if(!dst){this.unloading=0;return}const moved=this.unloadInto(dst,1);ui.toast(moved?`Your carts unload ${moved} loads into the ${B[dst.k].n.toLowerCase()}.`:'Your stores are full. The carts wait.');this.time.delayedCall(4000,()=>{this.unloading=0;this.cartT=this.time.now+8000});ui.refresh()});return}
  // lead your carts up to a warehouse, storage yard or the yamen and they unload there, load by load
  if(!S.visiting&&CT.cargoOf()>0&&this.train.mem.length&&time>this.cartT&&Object.keys(S.cargo).some(g=>S.cargo[g]>Math.min((S.tradeLoad||{})[g]||0,S.cargo[g])&&!(S.deal&&!S.deal.done&&S.deal.g==g))){const hx=this.hp.x/T,hy=this.hp.y/T;
   const st=town.blds().filter(b=>!b.site&&B[b.k].kind=='store').find(b=>{const dx=Math.max(b.x-hx,0,hx-(b.x+b.w)),dy=Math.max(b.y-hy,0,hy-(b.y+b.h));return Math.hypot(dx,dy)<1.6});
   if(st){const free=B[st.k].cap-Object.values(st.st).reduce((a,n)=>a+n,0);this.cartT=time+2500;
    if(free<=0){ui.toast(`The ${B[st.k].n.toLowerCase()} is full. Try another store.`)}
    else{const moved=this.unloadInto(st,0);if(moved){ui.toast(`Unloading ${moved} loads into the ${B[st.k].n.toLowerCase()}.`);ui.refresh()}else if(S.deal&&!S.deal.done)ui.toast(`This cargo is promised to a buyer in ${(TOWNS.find(t=>t.id==S.deal.to)||{}).n||'another town'}.`)}}}
  if(time%500<20&&!S.visiting)CT.collect();this.train.sync(this.unloading||S.unloadNow||CT.cargoOf()>0?CT.shown(true):0);if(!this.inside)this.train.update(this.hp.x,this.hp.y,time,this.hpath.length>0||!!this.moving)}
 // move cargo into one store (anywhere when any=1); goods promised on the merchant's first venture stay aboard
 unloadInto(dst,any){let moved=0;const keep=S.deal&&!S.deal.done?S.deal.g:null;const hx=Math.floor(this.hp.x/T),hy=Math.floor(this.hp.y/T);
  const only=any?S.unloadG:null;if(any)S.unloadG=null;const tl=any?{}:(S.tradeLoad||{});if(any){if(only){if(S.tradeLoad)delete S.tradeLoad[only]}else S.tradeLoad={}}for(const g in S.cargo){if(g==keep||only&&g!=only)continue;while(S.cargo[g]>Math.min(tl[g]||0,S.cargo[g])){let ok=false;const room=B[dst.k].perGood?town.roomFor(dst,g):B[dst.k].cap-Object.values(dst.st).reduce((a,n)=>a+n,0);if(room>0){dst.st[g]=(dst.st[g]||0)+1;warehouseEvent(dst,g,false);ok=true}else if(any)ok=town.addGood(g,1);if(!ok)break;S.cargo[g]--;moved++;
    if(moved<=8){const d=town.door(dst)||[dst.x,dst.y+dst.h];const m0=this.train&&this.train.mem[0];const cx=m0?m0.c.x:this.hp.x-20,cy=m0?m0.c.y:this.hp.y;this.carryTo(cx,cy,d[0]*T+16,d[1]*T+20,g,(moved-1)*420)}}if(!S.cargo[g])delete S.cargo[g]}
  return moved}
 folkUpdate(dt,time){const want=Math.min(30,Math.floor(blds().reduce((a,b)=>a+(b.k=='house'?b.p:0),0)/12));const roads=[];if(this.folk.length<want){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).road)roads.push([x,y])}
  while(this.folk.length<want&&roads.length){const[x,y]=roads[Math.floor(Math.random()*roads.length)];this.folk.push({x,y,tx:x,ty:y,k:1,r:Math.floor(Math.random()*7),img:this.add.image(0,0,'c_folk0_down0').setOrigin(.5,1)})}
  while(this.folk.length>want)this.folk.pop().img.destroy();
  for(const f of this.folk){f.k+=dt*.9;if(f.k>=1){f.x=f.tx;f.y=f.ty;f.k=0;const o=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>{const c=at(f.x+dx,f.y+dy);return c&&c.road&&!(dx==-f.dx&&dy==-f.dy)});if(o.length){const[dx,dy]=o[Math.floor(Math.random()*o.length)];f.dx=dx;f.dy=dy;f.tx=f.x+dx;f.ty=f.y+dy}else{f.dx=-f.dx;f.dy=-f.dy}}
   const x=(f.x+(f.tx-f.x)*f.k)*T+16+(f.r%3-1)*5,y=(f.y+(f.ty-f.y)*f.k)*T+22+(f.r%2)*6;f.img.setPosition(Math.round(x),Math.round(y)).setDepth(y);{const fr=face('folk'+f.r,f.tx-f.x,f.ty-f.y,true,time*.8+f.r*100);f.img.setTexture(fr.k).setFlipX(fr.flip)}}}
 shutdown(){}
}

