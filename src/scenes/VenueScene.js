import domestic from '../capart/homes-ward.webp';
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {ui} from '../ui.js';
import {B,GN} from '../data.js';
import {face,heroKey} from '../chars.js';
import song from '../capart/kaifeng-rooms.webp';
import liao from '../capart/yanjing-rooms.webp';
import jin from '../capart/dongjing-rooms.webp';

const art={kaifeng:song,yanjing:liao,dongjing:jin};
const crews={kaifeng:['q3_merchantwife','vendor','vendor','court_song_scribe'],yanjing:['court_liao_monk','court_liao_noble','q3_khitan','court_liao_guard'],dongjing:['q3_jinworker','court_jin_envoy','q3_jinworker','court_jin_guard']};
const style={fontFamily:'Nunito',fontSize:'20px',fontStyle:'bold',color:'#ffe9b8',backgroundColor:'#291913df',padding:{x:14,y:7}};
export default class VenueScene extends Phaser.Scene{
 constructor(){super('venue')}
 preload(){if(!this.textures.exists('rooms-domestic'))this.load.image('rooms-domestic',domestic);const key='rooms-'+S.visiting;if(!this.textures.exists(key))this.load.image(key,art[S.visiting])}
 create(d){
  this.leaving=false;this.target=null;this.elapsed=0;
  this.scene.sleep('town');ui.mode='venue';bus.emit('scene','venue');
  const key=d.domestic?'rooms-domestic':'rooms-'+S.visiting,tex=this.textures.get(key),img=tex.getSourceImage(),w=img.width>>1,h=img.height>>1;
  if(!tex.has('room'+d.room))tex.add('room'+d.room,0,d.room%2*w+3,(d.room>>1)*h+3,w-6,h-6);
  this.add.image(480,320,key,'room'+d.room).setDisplaySize(960,640);
  this.cameras.main.setBackgroundColor('#231711');
  const fit=()=>{this.cameras.main.setZoom(Math.min(this.scale.width/960,this.scale.height/640)).centerOn(480,320)};
  fit();this.scale.on('resize',fit);this.events.once('shutdown',()=>this.scale.off('resize',fit));
  const buildings=Object.values(S.town.bl).filter(Boolean),local=S.town.bl[d.building];
  const listing=local||buildings.find(b=>b.st?.[d.g]>0)||buildings.find(b=>b.k==='market');
  const available=Object.keys(listing?.st||{}).filter(g=>listing.st[g]>0);
  const good=local?.ore||B[local?.k]?.out||d.g||available[0]||'rice';
  const qty=()=>listing?.st?.[good]??local?.out??null;
  this.add.text(480,20,d.name,style).setOrigin(.5,0);
  const exit=this.add.text(480,618,'Return to street   [Esc]',style).setOrigin(.5,1).setDepth(1200).setInteractive({useHandCursor:true});
  exit.on('pointerdown',()=>this.leave());
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT',false);
  this.input.on('pointerdown',p=>{const q=this.cameras.main.getWorldPoint(p.x,p.y);this.target={x:q.x,y:q.y}});
  const actor=(k,x,y)=>this.add.image(x,y,'c_'+k+'_downi').setOrigin(.5,1).setScale(2.35).setDepth(y);
  this.hero=actor(heroKey(S),480,563);
  // Keep the rear workbench, front delivery lane and entrance separate.
  this.forge=!d.domestic&&S.visiting==='dongjing'&&d.room===0;
  this.racks=[0,1].map(side=>{
   const x=side?735:222,y=488;
   const bench=this.add.graphics().setDepth(y-2);
   bench.fillStyle(0x281408,.3).fillEllipse(x,y+16,104,19);
   for(const dx of [-34,26])bench.fillStyle(0x482615).fillRect(x+dx,y,8,17);
   bench.fillStyle(0x472310).fillRect(x-45,y-10,90,15).fillStyle(0xb97a3c).fillRect(x-43,y-9,86,7).fillStyle(0xf8c784).fillRect(x-43,y-4,86,2);
   return Array.from({length:4},(_,i)=>this.add.image(x-16+i%2*32,y-6-(i>>1)*20,'i_'+good).setOrigin(.5,1).setDisplaySize(37,37).setDepth(y+1))
  });
  this.craft=this.add.image(0,0,'i_'+good).setDisplaySize(36,36);
  this.sparks=this.add.graphics().setDepth(424);
  this.qty=qty;
  this.team=[d.domestic?['q3_wife','q3_khitan','q3_jinworker','vendor'][d.room]:crews[S.visiting][d.room],S.visiting==='dongjing'?'q3_jinworker':S.visiting==='yanjing'?'q3_khitan':'q3_apprentice'].map((k,i)=>{
   const man=actor(k,0,0),load=this.add.image(0,0,'i_'+good).setDisplaySize(40,40);
   man.setInteractive({useHandCursor:true}).on('pointerdown',()=>ui.toast(d.name+' · '+GN[good]+(qty()==null?'':' · '+qty()+' in stock')));
   return {k,man,load,i}
  });
  this.phase=[...d.name].reduce((v,c)=>v+c.charCodeAt(0),0)%3;
 }
 leave(){if(this.leaving)return;this.leaving=true;ui.mode='town';this.scene.stop();this.scene.wake('town');bus.emit('scene','town')}
 update(time,delta){
  if(this.leaving||ui.modalOpen)return;
  const dt=Math.min(delta,80)/1000,k=this.keys,h=this.hero;
  let dx=Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown),dy=Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown);
  if(dx||dy)this.target=null;
  if(this.target){dx=this.target.x-h.x;dy=this.target.y-h.y;if(Math.hypot(dx,dy)<6){this.target=null;dx=dy=0}}
  const dist=Math.hypot(dx,dy),step=Math.min(210*dt,dist>1.5?dist:Infinity)/(dist||1);
  h.x=Phaser.Math.Clamp(h.x+dx*step,250,710);h.y=Phaser.Math.Clamp(h.y+dy*step,410,609);
  if(h.y>=601&&Math.abs(h.x-480)<86)return this.leave();
  const f=face(heroKey(S),dx,dy,!!dist,time);h.setTexture(f.k).setFlipX(f.flip).setDepth(h.y);
  this.elapsed+=dt*Math.min(ui.speed,2);
  const n=this.qty(),count=n==null?4:Math.min(8,n),t=this.elapsed+this.phase;
  // One load moves between the stations. Keep the displayed total constant.
  const a=t%8,away=a>=1&&a<4,back=a>=5;
  const held=count>0&&(away||back)?1:0;
  const left=Math.max(0,Math.ceil(count/2)-(a>=1?1:0));
  this.racks.forEach((rack,i)=>rack.forEach((im,j)=>im.setVisible(j<(i?count-held-left:left))));
  for(const {k,man,load,i} of this.team){
   if(!i){
    const wave=Math.sin(t*5),x=this.forge?312:613,y=407,dir=this.forge?-1:1;
    man.setTexture('c_'+k+'_sidei').setFlipX(dir<0).setPosition(x,y).setAngle(dir*(4+wave*5)).setDepth(y);
    load.setVisible(false);
    this.craft.setVisible(count>1).setPosition(x+dir*34,y-38+wave*9).setDepth(y+1);
    this.sparks.clear();
    if(this.forge&&wave>.6)for(let j=0;j<6;j++)this.sparks.fillStyle(j%2?0xffde68:0xff8033).fillRect(268+Math.sin(j*5)*24*wave,375-j*7*wave,4,4);
    continue
   }
   const u=away?(a-1)/3:back?1-(a-5)/3:a<1?0:1;
   const x=289+382*u,y=495,dir=back||a<1?-1:1;
   const fr=face(k,dir,0,away||back,t*1000);
   man.setPosition(x,y).setTexture(fr.k).setFlipX(fr.flip).setDepth(y).setAngle(away||back?0:dir*9*Math.sin(a*Math.PI));
   load.setVisible(!!held).setPosition(x+dir*22,y-29+Math.sin(t*12)*2).setDepth(y+1)
  }
 }
}
