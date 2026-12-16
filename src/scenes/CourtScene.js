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

// The room is deliberately deep enough for the ruler, guards and four ranks of
// petitioners. Mechanics can later use the same actor positions as court slots.
export default class CourtScene extends Phaser.Scene{
 constructor(){super('court')}
 create(){
  this.leaving=false;
  const c=courtFor(S.visiting);if(!c){this.scene.start('town');return}
  this.court=c;this.scene.sleep('town');ui.mode='court';bus.emit('scene','court');
  const w=1536,h=1024;this.cameras.main.setBounds(0,0,w,h);this.cameras.main.setZoom(1);
  this.back=this.add.image(0,0,'court_'+c.key).setOrigin(0).setDepth(0);
  this.shade=this.add.rectangle(0,0,w,h,0x263e61,0).setOrigin(0).setDepth(2).setBlendMode(Phaser.BlendModes.MULTIPLY);
  this.fire=[];for(const x of [245,385,1150,1290]){
   const glow=this.add.circle(x,510,55,0xffbc62,.04).setBlendMode(Phaser.BlendModes.ADD).setDepth(3);
   this.fire.push(glow)
  }
  const sack=S.ecity&&S.ecity[S.visiting]&&S.ecity[S.visiting].sacked;
  const decline=!!((sack&&S.y*12+S.m-sack<24)||(S.fallen||[]).includes(S.visiting)||(S.visiting=='yanjing'&&S.jk&&S.jk.liao));
  this.decline=decline;
  this.actors=[];
  const actor=(kind,x,y,scale=3.3)=>{const im=this.add.image(x,y,'c_'+kind+'_down0').setOrigin(.5,1).setScale(scale).setDepth(100+y),a={im,kind,x,y};this.actors.push(a);return a};
  if(!decline)actor(c.ruler,768,322,4.1);
  for(const [x,y] of [[588,348],[948,348],[506,468],[1030,468]])actor(c.guard,x,y,3.3);
  const rows=decline?2:4,per=decline?4:6;
  for(let row=0;row<rows;row++)for(let i=0;i<per;i++){
   const x=426+i*(684/(per-1)),y=490+row*94+(i%2)*5;
   actor(c.officials[(row*per+i)%c.officials.length],x,y,3.15)
  }
  this.hero={x:768,y:895};this.heroS=actor(heroKey(S),this.hero.x,this.hero.y,3.3);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E,ESC',false);
  this.input.keyboard.on('keydown-ESC',()=>this.leave());
  this.input.keyboard.on('keydown-E',()=>{if(this.hero.y>805)this.leave()});
  this.exit=this.add.text(768,975,'EXIT COURT  [E / ESC]',{fontFamily:'Nunito',fontSize:'25px',color:'#f7e8c4',backgroundColor:'#251b18dd',padding:{x:18,y:9}}).setOrigin(.5).setDepth(9999).setInteractive({useHandCursor:true});
  this.exit.on('pointerdown',()=>this.leave());
  this.title=this.add.text(32,22,c.name+(decline?' · court dispersed':''),{fontFamily:'Nunito',fontSize:'27px',fontStyle:'bold',color:'#f8ebc9',stroke:'#2b1c17',strokeThickness:5}).setDepth(9999);
  this.cameras.main.startFollow(this.heroS.im,true,.1,.1);
  this.resize();this.scale.on('resize',this.resize,this);this.events.once('shutdown',()=>this.scale.off('resize',this.resize,this));
 }
 resize(){const z=Math.min(this.scale.width/1050,this.scale.height/700,1.15);this.cameras.main.setZoom(Math.max(.48,z))}
 leave(){if(this.leaving)return;this.leaving=true;ui.mode='town';this.scene.stop('court');this.scene.wake('town');bus.emit('scene','town')}
 update(time,delta){
  if(this.leaving)return;const dt=Math.min(.1,delta/1000),k=this.keys,s=170*dt;
  let dx=(k.D.isDown||k.RIGHT.isDown?1:0)-(k.A.isDown||k.LEFT.isDown?1:0),dy=(k.S.isDown||k.DOWN.isDown?1:0)-(k.W.isDown||k.UP.isDown?1:0);
  if(dx&&dy){dx*=.707;dy*=.707}
  this.hero.x=Phaser.Math.Clamp(this.hero.x+dx*s,335,1200);this.hero.y=Phaser.Math.Clamp(this.hero.y+dy*s,430,928);
  this.heroS.im.setPosition(this.hero.x,this.hero.y).setDepth(100+this.hero.y);
  const f=Math.floor(time/180)%4,dir=dy<0?'up':dx?'side':'down';this.heroS.im.setTexture('c_'+this.heroS.kind+'_'+dir+f).setFlipX(dx<0);
  for(let i=0;i<this.actors.length-1;i++){const a=this.actors[i];if((i+Math.floor(time/900))%7===0)a.im.setTexture('c_'+a.kind+'_down'+(Math.floor(time/400)%2));else a.im.setTexture('c_'+a.kind+'_down0')}
  const n=nightF(),storm=WX.now()=='rain'||WX.now()=='snow';this.shade.setAlpha(Math.min(.34,n*.28+(storm?.07:0)+(this.decline?.08:0)));
  this.fire.forEach((g,i)=>g.setAlpha(n*(.13+.035*Math.sin(time/150+i*2))));
  tickDay(dt*ui.speed)
 }
}
