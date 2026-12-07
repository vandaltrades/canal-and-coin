// RealmScene: the map of the Southern Song you travel across
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {RW,RH,TOWNS,LAIRS} from '../data.js';
import {SP,seasonOf,T} from '../art.js';
import {RT,rat,passable,realmPath,hero,heroPos,bands,cleared,blockedWhy} from '../realm.js';
import {ui} from '../ui.js';
import {paint,sprinkle,K,vn} from '../ground.js';
import {face} from '../chars.js';

export default class RealmScene extends Phaser.Scene{
 constructor(){super('realm')}
 create(){this.ground=this.textures.createCanvas('rground',RW*T,RH*T);this.g=this.ground.getContext();this.wf=0;this.season=-1;this.over={};this.bandSpr=new Map();
  this.waterL=this.add.tileSprite(0,0,RW*T,RH*T,'water').setOrigin(0).setDepth(-2);this.add.image(0,0,'rground').setOrigin(0).setDepth(0);this.cameras.main.setBounds(0,0,RW*T,RH*T);this.cameras.main.setZoom(ui.zoom);this.cameras.main.roundPixels=true;
  this.heroC=this.add.container(0,0);this.heroS=this.add.image(0,0,'c_hero_'+S.path+'_down0').setOrigin(.5,1);this.heroC.add(this.heroS);this.follow=[];for(let i=0;i<3;i++)this.follow.push(this.add.image(0,0,'c_soldier_down0').setOrigin(.5,1).setVisible(false));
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
 classOf(x,y){const c=rat(x,y);if(!c)return K.sea;if(c.t=='T'||c.road&&!this.isWater(c))return K.dirt;switch(c.t){case'S':return K.sea;case'R':case'L':return K.water;case'C':return K.canal;case'B':return K.sand;case'N':return K.north;case'f':return K.farm;case'H':return K.hill;case'm':return K.rock;case'M':return K.mtn}return K.grass}
 heights(){const hd=this.hd=new Int8Array(RW*RH),q=[];for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y);if(c.t=='m'||c.t=='M')hd[y*RW+x]=99;else q.push([x,y])}
  while(q.length){const[x,y]=q.shift(),d=hd[y*RW+x];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=RW||ny>=RH)continue;const i=ny*RW+nx;if(hd[i]>d+1){hd[i]=d+1;q.push([nx,ny])}}}}
 heightAt(px,py){const fx=px/T-.5,fy=py/T-.5,x=Math.floor(fx),y=Math.floor(fy),tx=fx-x,ty=fy-y;if(!this.hd)this.heights();const v=(i,j)=>{i=Math.max(0,Math.min(RW-1,i));j=Math.max(0,Math.min(RH-1,j));const c=rat(i,j);if(c.road||c.t=='T')return 0;return c.t=='M'?5.6:c.t=='m'?Math.min(5.4,.9+this.hd[j*RW+i]*1.05):c.t=='H'?1.5:0};
  const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);return a+(b-a)*tx+(c-a)*ty+(a-b-c+d)*tx*ty+(vn(px,py,22,41)-.5)*1.1+(vn(px,py,7,43)-.5)*.3}
 redraw(){this.season=seasonOf(S.m);const s=this.season,g=this.g,cf=(x,y)=>this.classOf(x,y);
  paint(g,RW,RH,T,cf,s,0,0,RW,RH,(x,y)=>{const c=rat(x,y);return c&&c.t=='m'&&!cleared(c.reg)},(px,py)=>this.heightAt(px,py));sprinkle(g,RW,RH,T,cf,s);
  for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y);if(c.road&&this.isWater(c)){const h=passable(x-1,y)&&!this.isWater(rat(x-1,y));g.drawImage(h?SP.bridgeH:SP.bridgeV,x*T,y*T)}}
  this.ground.refresh();
  for(const k in this.over)this.over[k].destroy();this.over={};
  for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=rat(x,y),i=y*RW+x;let key=null;const hr=((x*374761393+y*668265263)>>>0)%100;if(c.t=='F'&&!c.road)key=hr<40?'pr_pine'+s+(hr%2):'pr_tree'+s+(hr%3);else if((c.t=='M'||c.t=='m')&&!c.road&&!c.lair&&hr<22)key=hr<14?'pr_pine'+s+(hr%2):'pr_rock'+(hr%2);else if(c.t=='H'&&hr<15)key='pr_bush'+s+(hr%3);else if((c.t=='P'||c.t=='f')&&!c.road&&hr<4)key='pr_tree'+s+(hr%3);else if(c.t=='N'&&(x*7+y*5)%23==0)key='sp_camp';
   if(key){const pr=key.startsWith('pr_');const im=this.add.image(x*T+(pr?16+(hr%9)-4:0),(y+1)*T,key).setOrigin(pr?.5:0,1).setDepth((y+1)*T);if(pr&&key.includes('tree')||key.includes('pine'))im.setScale(.8);if(c.t=='m'&&!cleared(c.reg))im.setTint(0x9a8a8a);this.over[i]=im}}
  for(const tw of TOWNS){const im=this.add.image(tw.x*T,(tw.y+2)*T,'sp_'+tw.spr).setOrigin(0,1).setDepth((tw.y+2)*T);this.over['t'+tw.id]=im;const idx=TOWNS.indexOf(tw);if(S.towns.includes(idx)||tw.home)this.over['f'+tw.id]=this.add.image(tw.x*T+50,tw.y*T-6,'sp_flag').setOrigin(0,1).setDepth((tw.y+2)*T+1);
   this.over['n'+tw.id]=this.add.text(tw.x*T+32,(tw.y+2)*T+2,tw.n,{fontFamily:'Nunito',fontSize:'11px',fontStyle:'bold',color:tw.jin?'#f4c0b0':'#fff',stroke:'#2b1b14',strokeThickness:3}).setOrigin(.5,0).setDepth(9e5).setResolution(3)}
  for(const L of LAIRS){if(S.lairs[L.id])continue;this.over['l'+L.id]=this.add.image(L.x*T,(L.y+1)*T,L.k=='bandit'?'sp_lair_b':'sp_lair_t').setOrigin(0,1).setDepth((L.y+1)*T)}}
 update(time,delta){const dt=Math.min(.1,delta/1000);this.waterL.tilePositionX=time*.006;this.waterL.tilePositionY=Math.sin(time/1800)*6;
  const k=this.keys;if(!hero.path.length&&!ui.modalOpen){const mx=(k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),my=(k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown);if(mx||my){const nx=S.hero.rx+(mx||0),ny=S.hero.ry+(mx?0:my);if(passable(nx,ny)||(rat(nx,ny)&&rat(nx,ny).lair)){hero.path=[[nx,ny]];hero.k=0;this.cameras.main.startFollow(this.heroC,true,.12,.12)}}}
  if(!hero.path.length)this.dest.setVisible(false);
  const[hx,hy]=heroPos();const px=hx*T+16,py=hy*T+28;this.heroC.setPosition(Math.round(px),Math.round(py)).setDepth(py+70);{const nx=hero.path[0];const fr=face('hero_'+S.path,nx?nx[0]-S.hero.rx:0,nx?nx[1]-S.hero.ry:1,hero.path.length>0,time);this.heroS.setTexture(fr.k).setFlipX(fr.flip)}
  const nf=Math.min(3,Math.ceil((S.party.yamen+S.party.biaoju+S.party.merc+S.party.army)/12));this.follow.forEach((f,i)=>{f.setVisible(i<nf);f.setPosition(Math.round(px-(i+1)*9*(hero.dir||1)),Math.round(py-2+(i%2)*4)).setDepth(py);{const fr=face('soldier',hero.dir||1,0,hero.path.length>0,time+i*70);f.setTexture(fr.k).setFlipX(fr.flip)}});
  for(const[b,s]of this.bandSpr)if(!bands.includes(b)){s.destroy();this.bandSpr.delete(b)}
  for(const b of bands){let s=this.bandSpr.get(b);if(!s){s=this.add.image(0,0,'sp_'+b.k).setOrigin(.5,1);this.bandSpr.set(b,s)}const ppl={jin:'jinfoot',bandit:'bandit'}[b.k];if(ppl){const fr=face(ppl,b.tx-b.x||1,b.ty-b.y,true,time);s.setTexture(fr.k).setFlipX(fr.flip)}const x=(b.x+(b.tx-b.x)*b.t)*T+16,y=(b.y+(b.ty-b.y)*b.t)*T+28;s.setPosition(Math.round(x),Math.round(y)).setDepth(y);if(!ppl)s.setFlipX((b.dir||1)<0)}}
}
