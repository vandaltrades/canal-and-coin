// RealmScene: the map of the Southern Song you travel across
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {RW,RH,TOWNS,LAIRS} from '../data.js';
import {SP,seasonOf,T} from '../art.js';
import {RT,rat,passable,realmPath,hero,heroPos,bands,cleared,blockedWhy} from '../realm.js';
import {ui} from '../ui.js';

export default class RealmScene extends Phaser.Scene{
 constructor(){super('realm')}
 create(){this.ground=this.textures.createCanvas('rground',RW*T,RH*T);this.g=this.ground.getContext();this.wf=0;this.season=-1;this.over={};this.bandSpr=new Map();
  this.add.image(0,0,'rground').setOrigin(0).setDepth(0);this.cameras.main.setBounds(0,0,RW*T,RH*T);this.cameras.main.setZoom(ui.zoom);this.cameras.main.roundPixels=true;
  this.heroC=this.add.container(0,0);this.heroS=this.add.image(0,0,'sp_pc_'+S.path).setOrigin(.5,1);this.heroC.add(this.heroS);this.follow=[];for(let i=0;i<3;i++)this.follow.push(this.add.image(0,0,'w_sold0').setOrigin(.5,1).setVisible(false));
  this.dest=this.add.rectangle(0,0,T,T).setStrokeStyle(2,0xe0a63a).setOrigin(0).setDepth(9e5).setVisible(false);
  this.label=this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'11px',color:'#fff',backgroundColor:'rgba(43,27,20,.85)',padding:{x:4,y:2}}).setDepth(9e5+1).setVisible(false).setResolution(3);
  this.redraw();this.cameras.main.startFollow(this.heroC,true,.12,.12);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT',false);
  this.input.on('pointerdown',p=>{this.ds={x:p.x,y:p.y,sx:this.cameras.main.scrollX,sy:this.cameras.main.scrollY,m:0}});
  this.input.on('pointermove',p=>{const w=this.cameras.main.getWorldPoint(p.x,p.y),x=Math.floor(w.x/T),y=Math.floor(w.y/T),c=rat(x,y);
   let name='';if(c){if(c.town)name=TOWNS.find(t=>t.id==c.town).n;else if(c.lair&&!S.lairs[c.lair])name=LAIRS.find(l=>l.id==c.lair).n;else name=blockedWhy(x,y)}this.label.setVisible(!!name).setText(name).setPosition(x*T,y*T-16);
   if(p.isDown&&this.ds){const dx=p.x-this.ds.x,dy=p.y-this.ds.y;if(Math.abs(dx)+Math.abs(dy)>6){this.ds.m=1;this.cameras.main.stopFollow();this.cameras.main.setScroll(this.ds.sx-dx/this.cameras.main.zoom,this.ds.sy-dy/this.cameras.main.zoom)}}});
  this.input.on('pointerup',p=>{const ds=this.ds;this.ds=null;if(!ds||ds.m||ui.modalOpen)return;const w=this.cameras.main.getWorldPoint(p.x,p.y);let x=Math.floor(w.x/T),y=Math.floor(w.y/T);const c=rat(x,y);if(!c)return;
   if(c.town){const tw=TOWNS.find(t=>t.id==c.town);x=tw.x;y=tw.y+1}const path=realmPath([S.hero.rx,S.hero.ry],[x,y]);if(path){hero.path=path;hero.k=0;this.dest.setPosition(x*T,y*T).setVisible(true);this.cameras.main.startFollow(this.heroC,true,.12,.12)}else ui.toast(blockedWhy(x,y)||'No way there from here')});
  this.input.on('wheel',(p,o,dx,dy)=>ui.setZoom(ui.zoom*(dy<0?1.25:.8)));
  bus.on('month',()=>{if(this.scene.isActive()&&this.season!=seasonOf(S.m))this.redraw()});bus.on('lairCleared',()=>{if(this.scene.isActive())this.redraw()});
  bus.emit('scene','realm')}
 isWater(c){return c&&(c.t=='R'||c.t=='C'||c.t=='L')}
 drawTile(x,y){const c=rat(x,y),g=this.g,s=seasonOf(S.m),px=x*T,py=y*T;let im;
  if(c.t=='S')im=SP['s'+this.wf];else if(this.isWater(c))im=SP['w'+this.wf];else if(c.t=='B')im=SP.sand;else if(c.t=='N')im=SP['n'+s+c.v];else if(c.t=='f')im=SP['farm'+s];else if(c.t=='H')im=SP['hill'+s];else if(c.t=='m'||c.t=='M')im=SP.rock;else im=SP['g'+s+c.v];g.drawImage(im,px,py);
  if(c.t=='S'||this.isWater(c))for(let k=0;k<4;k++){const[dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][k];const n=rat(x+dx,y+dy);if(!n||n.t=='S'||this.isWater(n))continue;g.drawImage(c.t=='S'?SP['foam'+this.wf+k]:SP[(c.t=='C'?'stone':'bank')+s+k],px,py)}
  if(c.road){if(this.isWater(c)){const h=passable(x-1,y)&&!this.isWater(rat(x-1,y));g.drawImage(h?SP.bridgeH:SP.bridgeV,px,py)}else{const arms=[[0,-1,10,0,12,11],[0,1,10,21,12,11],[-1,0,0,10,11,12],[1,0,21,10,11,12]];const con=arms.filter(([dx,dy])=>{const n=rat(x+dx,y+dy);return n&&(n.road||n.t=='T')});
   for(const pass of[0,1]){g.fillStyle=pass?'#cdb07e':'#9c8458';const o=pass?0:1;g.fillRect(px+10-o,py+10-o,12+2*o,12+2*o);for(const[,,ax,ay,aw,ah]of con)g.fillRect(px+ax-(aw==12?o:0),py+ay-(ah==12?o:0),aw+(aw==12?2*o:0),ah+(ah==12?2*o:0))}g.fillStyle='#b89a68';g.fillRect(px+13,py+14,2,1);g.fillRect(px+18,py+18,1,1)}}
  if(c.t=='m'&&!cleared(c.reg)){g.fillStyle='rgba(60,10,10,.28)';g.fillRect(px,py,T,T)}if(c.t=='N'){g.fillStyle='rgba(40,30,20,.08)';g.fillRect(px,py,T,T)}}
 redraw(){this.season=seasonOf(S.m);const s=this.season;for(let y=0;y<RH;y++)for(let x=0;x<RW;x++)this.drawTile(x,y);this.ground.refresh();this.water=[];for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y);if(c.t=='S'||this.isWater(c))this.water.push([x,y])}
  for(const k in this.over)this.over[k].destroy();this.over={};
  for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y),i=y*RW+x;let key=null;if(c.t=='F'&&!c.road)key='sp_forest'+s+((x+y)%2);else if(c.t=='M')key='sp_mtn'+s+((x*3+y)%2);else if(c.t=='m'&&!c.road&&!c.lair&&(x+y*3)%3==0)key='sp_forest'+s+'0';else if(c.t=='N'&&(x*7+y*5)%23==0)key='sp_camp';
   if(key){const im=this.add.image(x*T,(y+1)*T,key).setOrigin(0,1).setDepth((y+1)*T);if(c.t=='m'&&!cleared(c.reg))im.setTint(0x9a8a8a);this.over[i]=im}}
  for(const tw of TOWNS){const im=this.add.image(tw.x*T,(tw.y+2)*T,'sp_'+tw.spr).setOrigin(0,1).setDepth((tw.y+2)*T);this.over['t'+tw.id]=im;const idx=TOWNS.indexOf(tw);if(S.towns.includes(idx)||tw.home)this.over['f'+tw.id]=this.add.image(tw.x*T+50,tw.y*T-6,'sp_flag').setOrigin(0,1).setDepth((tw.y+2)*T+1);
   this.over['n'+tw.id]=this.add.text(tw.x*T+32,(tw.y+2)*T+2,tw.n,{fontFamily:'Nunito',fontSize:'11px',fontStyle:'bold',color:tw.jin?'#f4c0b0':'#fff',stroke:'#2b1b14',strokeThickness:3}).setOrigin(.5,0).setDepth(9e5).setResolution(3)}
  for(const L of LAIRS){if(S.lairs[L.id])continue;this.over['l'+L.id]=this.add.image(L.x*T,(L.y+1)*T,L.k=='bandit'?'sp_lair_b':'sp_lair_t').setOrigin(0,1).setDepth((L.y+1)*T)}}
 update(time,delta){const dt=Math.min(.1,delta/1000);const wf=Math.floor(time/500)%3;if(wf!=this.wf){this.wf=wf;for(const[x,y]of this.water)this.drawTile(x,y);this.ground.refresh()}
  const k=this.keys;if(!hero.path.length&&!ui.modalOpen){const mx=(k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),my=(k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown);if(mx||my){const nx=S.hero.rx+(mx||0),ny=S.hero.ry+(mx?0:my);if(passable(nx,ny)||(rat(nx,ny)&&rat(nx,ny).lair)){hero.path=[[nx,ny]];hero.k=0;this.cameras.main.startFollow(this.heroC,true,.12,.12)}}}
  if(!hero.path.length)this.dest.setVisible(false);
  const[hx,hy]=heroPos();const px=hx*T+16,py=hy*T+28;this.heroC.setPosition(Math.round(px),Math.round(py)).setDepth(py+70);if(hero.dir)this.heroS.setFlipX(hero.dir<0);this.heroS.y=hero.path.length?-(Math.floor(time/120)%2):0;
  const nf=Math.min(3,Math.ceil((S.party.yamen+S.party.biaoju+S.party.merc+S.party.army)/12));this.follow.forEach((f,i)=>{f.setVisible(i<nf);f.setPosition(Math.round(px-(i+1)*9*(hero.dir||1)),Math.round(py-2+(i%2)*4)).setDepth(py).setTexture('w_sold'+(Math.floor(time/200+i)%2))});
  for(const[b,s]of this.bandSpr)if(!bands.includes(b)){s.destroy();this.bandSpr.delete(b)}
  for(const b of bands){let s=this.bandSpr.get(b);if(!s){s=this.add.image(0,0,'sp_'+b.k).setOrigin(.5,1);this.bandSpr.set(b,s)}const x=(b.x+(b.tx-b.x)*b.t)*T+16,y=(b.y+(b.ty-b.y)*b.t)*T+28;s.setPosition(Math.round(x),Math.round(y)).setDepth(y).setFlipX((b.dir||1)<0)}}
}
