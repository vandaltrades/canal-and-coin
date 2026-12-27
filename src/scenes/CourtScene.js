import {indoor} from '../indoor.js';
import {portrait,offices} from '../regalia.js';
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {ui} from '../ui.js';
import {heroKey} from '../chars.js';
import {nightF,tickDay} from '../trade.js';
import * as WX from '../weather.js';

const COURTS={
 kaifeng:{name:'Kaifeng Imperial Court',key:'kaifeng',ruler:'court_song_ruler',officials:['court_song_purple','court_song_scarlet','court_song_green','court_song_scribe'],guard:'soldier',floor:'#b9a16c'},
 yanjing:{name:'Liao Court',key:'liao',ruler:'court_liao_ruler',officials:['court_liao_noble','court_liao_monk'],guard:'court_liao_guard',floor:'#9c8a69'},
 dongjing:{name:'Jin Court',key:'jin',ruler:'court_jin_ruler',officials:['court_jin_chief','court_jin_envoy'],guard:'court_jin_guard',floor:'#987f69'}
};
export const courtFor=id=>COURTS[id]||null;

import * as ST from '../story.js';
import * as CO from '../court.js';
import {face} from '../chars.js';
const label={fontFamily:'Nunito',fontSize:'26px',fontStyle:'bold',color:'#ffedbc',backgroundColor:'#291917df',padding:{x:18,y:9}};
export default class CourtScene extends Phaser.Scene{
 constructor(){super('court')}
 create(data={}){
  this.leaving=false;this.auto=false;this.prompt=null;this.greeted=false;
  this.origin=data.origin||'town';
  const city=data.audience?'kaifeng':S.visiting,c=courtFor(city);
  this.scene.sleep(this.origin);ui.mode='court';bus.emit('scene','court');
  const sack=S.ecity?.[city]?.sacked;
  const decline=!!((sack&&S.y*12+S.m-sack<24)||(S.fallen||[]).includes(city)||(city==='yanjing'&&S.jk?.liao));
  this.decline=decline;this.court=c;
  this.back=this.add.image(1152,768,'court_'+c.key).setDisplaySize(2304,1536);
  this.shade=this.add.rectangle(1152,768,2304,1536,0x263e61,0).setDepth(3000).setBlendMode(Phaser.BlendModes.MULTIPLY);
  this.fire=[350,570,1734,1954].map(x=>this.add.circle(x,735,82,0xffbc62,.04).setBlendMode('ADD').setDepth(3001));
  this.actors=[];
  const actor=(kind,x,y,scale=3)=>{
   const official=kind.startsWith('court_song_');
   const key=official?'regalia_'+kind:'c_'+kind+'_upi';
   if(official&&!this.textures.exists(key))this.textures.addCanvas(key,portrait(kind));
   const im=this.add.image(x,y,official?key:indoor(this,key)).setOrigin(.5,1).setScale(official?scale*.24:scale/3).setDepth(y);
   this.actors.push({kind,im});return im
  };
  this.throne={kaifeng:618,yanjing:510,dongjing:555}[city];
  if(!decline){
   const draw=(id,kind,x,y,height)=>{
    const key='regalia_'+id;
    if(!this.textures.exists(key))this.textures.addCanvas(key,portrait(id));
    const im=this.add.image(x,y,key).setOrigin(.5,1).setDisplaySize(height*.8,height).setDepth(y);
    this.actors.push({kind,im});return im
   };
   const ruler=draw(c.key,c.ruler,1152,this.throne-13,101);
   if(city==='kaifeng'){
    const hint=this.add.text(1152,320,'',label).setOrigin(.5).setDepth(3150).setVisible(false);
    offices.forEach(([id,title,duty],i)=>{
     const minister=draw(id,'minister_'+id,[975,1329,845][i],this.throne+44,114);
     const name='Chief Minister of '+title;
     minister.setInteractive({useHandCursor:true})
      .on('pointerover',()=>hint.setText(name).setVisible(true))
      .on('pointerout',()=>hint.setVisible(false))
      .on('pointerdown',()=>{hint.setVisible(false);ui.modal('<h2>'+name+'</h2><p>'+duty+'</p><button class="btn red" data-close>Close</button>')})
    })
   }
   if(city==='kaifeng'&&S.court?.boon){
    this.prompt=this.add.text(1152,1160,'Approach the emperor',label).setOrigin(.5).setDepth(3100);
    for(const obj of [ruler,this.prompt])obj.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.approach())
   }
  }
  for(const side of [-1,1]){
   actor(c.guard,1152+side*(city==='kaifeng'?448:255),this.throne+66);
   for(let row=0;row<(decline?2:5);row++){
    const y=(city==='kaifeng'?808:city==='yanjing'?700:718)+row*120;
    for(let col=0;col<5;col++){
     if(decline&&col<3)continue;
     const official=c.officials[Math.min(2,Math.floor(row*.6),c.officials.length-1)];
     actor(col<3?official:c.guard,1152+side*(278+col*133),y,2.85)
    }
   }
  }
  this.entryY=city==='kaifeng'?1340:1190;
  this.hero=actor(heroKey(S),1152,this.entryY,3.3);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ESC',false);
  
  this.input.keyboard.on('keydown-E',()=>{if(this.hero.y>this.entryY-80)this.leave();else if(this.hero.y<this.throne+250)this.receive()});
  this.exit=this.add.text(1152,1476,'Exit court   [E / Esc]',label).setOrigin(.5).setDepth(3100).setInteractive({useHandCursor:true});
  this.exit.on('pointerdown',()=>this.leave());
  this.add.text(1152,55,c.name+(decline?' · court dispersed':''),label).setOrigin(.5).setDepth(3100);
  const fit=()=>this.cameras.main.setBackgroundColor('#21160f').setZoom(Math.min(this.scale.width/2304,this.scale.height/1536)).centerOn(1152,768);
  fit();this.scale.on('resize',fit);this.events.once('shutdown',()=>this.scale.off('resize',fit))
 }
 approach(){if(this.decline||ui.modalOpen)return;this.greeted=false;this.auto=true;this.prompt?.setVisible(false)}
 receive(){
  this.auto=false;
  if(ui.modalOpen||this.decline)return;
  if(this.court.key!=='kaifeng'||!S.court?.boon)return this.greet();
  const e=ST.get(S.court.boon);if(!e||e.done)return;
  this.prompt?.setVisible(false);ui.storyId=e.id;ST.open(e.id);ui.modal(e.html)
 }
 // v2.01 (Alvin: "why cant i enter the palace and see the emperor"): without an audience the throne used to stay
 // silent. The chamberlain now says what it takes, and an audience can be asked for on the spot.
 greet(){
  this.greeted=true;ui.modal(CO.throneHTML(this.court.key));
  const on=(k,fn)=>document.querySelector('#modal [data-throne="'+k+'"]')?.addEventListener('click',fn);
  on('bow',()=>{const r=CO.bow();ui.close();ui.toast(r);ui.refresh()});
  on('ask',()=>{const r=CO.act('emperor');ui.close();if(S.court?.boon)this.receive();else ui.toast(r);ui.refresh()})
 }
 leave(){if(this.leaving||ui.modalOpen)return;this.leaving=true;ui.mode=this.origin;this.scene.stop();this.scene.wake(this.origin);bus.emit('scene',this.origin)}
 update(time,delta){
  if(this.leaving||ui.modalOpen)return;
  const dt=Math.min(.1,delta/1000),k=this.keys,h=this.hero;
  let dx=Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown),dy=Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown);
  if(dx||dy)this.auto=false;
  if(this.auto)dy=-1;
  const step=310*dt/(Math.hypot(dx,dy)||1);
  h.x=Phaser.Math.Clamp(h.x+dx*step,1015,1289);h.y=Phaser.Math.Clamp(h.y+dy*step,this.throne+135,this.entryY+20);
  const f=face(heroKey(S),dx,dy||(!dx?-1:0),!!(dx||dy),time);
  h.setTexture(indoor(this,f.k)).setFlipX(f.flip).setDepth(h.y);
  if(h.y>this.throne+240)this.greeted=false;
  if(h.y<=this.throne+140&&!this.greeted)this.receive();
  this.shade.setAlpha(Math.min(.34,nightF()*.28+(['rain','snow'].includes(WX.now())?.07:0)+(this.decline?.08:0)));
  this.fire.forEach((g,i)=>g.setAlpha(nightF()*(.13+.035*Math.sin(time/150+i*2))));
  
 }
}
