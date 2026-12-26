import {indoor} from '../indoor.js';
import domestic from '../capart/homes-ward.webp';
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {ui} from '../ui.js';
import {B,GN} from '../data.js';
import {face,heroKey} from '../chars.js';
import song from '../capart/kaifeng-rooms.webp';
import liao from '../capart/yanjing-rooms.webp';
import jin from '../capart/dongjing-rooms.webp';

function roomKind(name,g){
 if(/court(yard)?|dwelling|residence|home|lodge|tent/i.test(name))return 'house';
 if(/forge|smith|iron|kiln|carpenter|loom|weav|tannery|arsenal/i.test(name))return 'craft';
 if(/guard|tower|gate|watch/i.test(name))return 'garrison';
 if(/office|hall of state|prefect|library|academy|chancellery|secretariat|temple/i.test(name))return 'yamen';
 if(/inn|hostel|tea house|kitchen|tavern|restaurant/i.test(name))return 'teahouse';
 return ['silk','iron','logs','planks','hide','cocoon'].includes(g)?'craft':'market'
}
const art={kaifeng:song,yanjing:liao,dongjing:jin};
const crews={kaifeng:['q3_merchantwife','vendor','vendor','court_song_scribe'],yanjing:['court_liao_monk','court_liao_noble','q3_khitan','court_liao_guard'],dongjing:['q3_jinworker','court_jin_envoy','q3_jinworker','court_jin_guard']};
const style={fontFamily:'Nunito',fontSize:'20px',fontStyle:'bold',color:'#ffe9b8',backgroundColor:'#291913df',padding:{x:14,y:7}};
export default class VenueScene extends Phaser.Scene{
 constructor(){super('venue')}
 init(d){this.domestic=!!d.domestic||!art[S.visiting]}
 preload(){
  const key=this.domestic?'rooms-domestic':'rooms-'+S.visiting;
  if(!this.textures.exists(key))this.load.image(key,this.domestic?domestic:art[S.visiting])
 }
 create(d){
  this.leaving=false;this.target=null;this.elapsed=0;
  this.scene.sleep('town');ui.mode='venue';bus.emit('scene','venue');
  const key=this.domestic?'rooms-domestic':'rooms-'+S.visiting,tex=this.textures.get(key),img=tex.getSourceImage(),w=img.width>>1,h=img.height>>1;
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
  const actor=(k,x,y)=>this.add.image(x,y,indoor(this,'c_'+k+'_downi')).setOrigin(.5,1).setScale(.79).setDepth(y);
  this.hero=actor(heroKey(S),480,563);
  const sheet=this.textures.get('road-folk');sheet.setFilter(0);
  const row=['kaifeng','yanjing','dongjing'].indexOf(S.visiting);
  const sy=1092,sh=340;
  for(const [i,sx,sw] of [[0,78,273],[1,413,238],[2,758,239]]){
   const key=row+'-'+i;
   if(!sheet.has(key))sheet.add(key,0,sx,sy,sw,sh)
  }
  const stock='i_'+good;
  this.qty=qty;this.roomName=d.name;this.good=good;
  this.sourceBuilding=local;this.kind=local?.k||roomKind(d.name,good);
  this.team=[0,1].map(i=>{
   const y=i?508:409,a=i?270:360,b=i?700:605;
   const pads=[a,b].map((x,j)=>{
    const table=this.add.graphics().setDepth(y-4);
    for(const r of [0,1,2,3])table.fillStyle(0x261613,.095).fillEllipse(x+5,y+3,94-r*9,20-r*4);
    table.fillStyle(0x673419).fillRect(x-29,y-6,58,4);
    for(const dx of [-31,25])table.fillStyle(0x492518).fillRect(x+dx,y-14,7,17);
    table.fillStyle(0x512819).fillRect(x-38,y-18,76,9).fillStyle(0xc58c4a).fillRect(x-38,y-19,76,4);
    table.fillStyle(0x8e4a23).fillRect(x-37,y-14,74,3);
    for(const dx of [-32,28])table.fillStyle(0xdc9d53).fillRect(x+dx,y-14,3,3);
    for(let k=0;k<4;k++)table.fillStyle(k%2?0x9d572a:0xbe7842).fillRect(x-35,y-26+k*2,70,2);
    const offset=j?23:-23;
    return [0,1].map(n=>this.add.image(x+offset,y-18-n*18,stock).setDisplaySize(28,28).setOrigin(.5,1).setDepth(y-3))
   });
   const body=this.add.image(a,y,'road-folk',row+'-1').setOrigin(.5,1).setDepth(y);
   body.setInteractive({useHandCursor:true}).on('pointerdown',()=>ui.toast(d.name+' · '+GN[good]+(qty()==null?'':' · '+qty()+' in stock')));
   const shadow=this.add.ellipse(a,y,53,10,0x30190e,.24).setDepth(y-1);
   const load=this.add.image(a,y-18,stock).setDisplaySize(31,31).setOrigin(.5,1);
   const hands=this.add.image(a,y,'road-folk',row+'-1').setOrigin(.5,1).setDepth(y+2);
   const tint=[0xfff7ec,0xe1edff,0xffebd6][row];body.setTint(tint);hands.setTint(tint);
   return {body,shadow,load,hands,pads,y,a,b,i,row};
  });
 }
 leave(){if(this.leaving)return;this.leaving=true;ui.mode='town';this.scene.stop();this.scene.wake('town');bus.emit('scene','town')}
 update(time,delta){
  if(this.leaving||ui.modalOpen)return;
  const dt=Math.min(delta,80)/1000,k=this.keys,h=this.hero;
  let dx=Number(k.D.isDown||k.RIGHT.isDown)-Number(k.A.isDown||k.LEFT.isDown),dy=Number(k.S.isDown||k.DOWN.isDown)-Number(k.W.isDown||k.UP.isDown);
  if(dx||dy){
   this.target=null;const a=this.viewYaw||0;
   [dx,dy]=[dx*Math.cos(a)+dy*Math.sin(a),dy*Math.cos(a)-dx*Math.sin(a)]
  }
  if(this.target){dx=this.target.x-h.x;dy=this.target.y-h.y;if(Math.hypot(dx,dy)<6){this.target=null;dx=dy=0}}
  const dist=Math.hypot(dx,dy),step=Math.min(210*dt,dist>1.5?dist:Infinity)/(dist||1);
  h.x=Phaser.Math.Clamp(h.x+dx*step,250,710);h.y=Phaser.Math.Clamp(h.y+dy*step,410,609);
  if(h.y>=601&&Math.abs(h.x-480)<86)return this.leave();
  const f=face(heroKey(S),dx,dy,!!dist,time);h.setTexture(indoor(this,f.k)).setFlipX(f.flip).setDepth(h.y);
  this.elapsed+=dt*Math.min(ui.speed,2);
  const stock=this.qty()??6;
  for(const w of this.team)this.handleLoad(w,Math.min(5,Math.max(0,Math.ceil((stock-w.i)/2))))
 }
 handleLoad({body,hands,shadow,load,pads,y,a,b,i,row},count){
  // Each worker takes one real display item from the bench. Its world
  // coordinates stay fixed until contact, including while the worker turns.
  const duration=i?5.8:4.5,t=this.elapsed+i*2.7,reverse=Math.floor(t/duration)%2;
  const start=reverse?b:a,end=reverse?a:b,dir=reverse?-1:1;
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const u=t%duration;
  const walk=smooth((u-.92)/(duration-2.15)),walking=count&&walk>0&&walk<1;
  const lift=count?Math.min(smooth((u-.48)/.44),smooth((duration-.79-u)/.44)):0;
  const crouch=count&&(u<.7||u>duration-1.02&&u<duration-.44);
  const foot=walking?Math.floor(Math.abs(walk*(b-a))/19)%2:0;
  const pose=crouch?0:1+foot;
  const step=walking?Math.sin(walk*(b-a)*Math.PI/19):0;
  const target=start+(end-start)*walk;
  const turn=smooth((u-duration+.44)/.44);
  const x=count?target-dir*(20-40*turn):a-22;
  const flip=count>0&&(turn>.5?-dir:dir)<0,scale=i?1:.9;
  const size=98*scale;
  const base=y-4-Math.abs(step)*3-(crouch?6:0);
  const key=row+'-'+pose;
  if(body.frame.name!==key||!hands.isCropped){
   body.setFrame(key);hands.setFrame(key);
   const f=hands.frame;
   hands.setCrop(f.width*.67,f.height*(pose===0?.82:.533),f.width*.32,f.height*.09)
  }
  for(const part of [body,hands])part.setDisplaySize(size*part.frame.width/part.frame.height,size).setPosition(x,base).setFlipX(flip);
  shadow.setX(x);
  const carried=lift>0;
  hands.setVisible(carried);
  load.setVisible(count>0).setPosition(target,y-18-lift*(42*scale+Math.abs(step)*3-18)).setDepth(carried?y+1:y+.1);
  pads.forEach((pair,j)=>pair.forEach((item,k)=>item.setVisible(j+2*k<count-1)))
 }
}
