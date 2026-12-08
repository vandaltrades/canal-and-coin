// main.js: boots Phaser, registers the hand-drawn textures, and runs the clock
import Phaser from 'phaser';
import {S,load,save,bus} from './state.js';
import {MONTH_S} from './data.js';
import {SP,BLD,ITEM,WALK,BIG} from './art.js';
import {PEOPLE,PROPS,LIFE} from './chars.js';
import './song.js';
import {genCity} from './city.js';
import {raidTextures} from './raid.js';
import {TOWNS as TW} from './data.js';
import {sparkle,checkAch,offerFor} from './quests.js';
import {waterTex} from './ground.js';
import {update as econ} from './town.js';
import * as town from './town.js';
import {monthTick} from './game.js';
import {genRealm,walk,bandsUpdate,rat,passable,grace} from './realm.js';
import {ui,initUI,chooseHTML} from './ui.js';
import TownScene from './scenes/TownScene.js';
import RealmScene from './scenes/RealmScene.js';

class Boot extends Phaser.Scene{constructor(){super('boot')}
 create(){const add=(k,c)=>{if(!this.textures.exists(k))this.textures.addCanvas(k,c)};
  sparkle().forEach((c,i)=>add('q_spark'+i,c));raidTextures(add);for(const k in SP)add('sp_'+k,SP[k]);for(const k in BLD)add('b_'+k,BLD[k]);for(const k in ITEM)add('i_'+k,ITEM[k]);for(const k in WALK)add('w_'+k,WALK[k]);for(const k in BIG){add('big_'+k+'_in',BIG[k].inner);add('big_'+k+'_roof',BIG[k].roof)}
  for(const n in PEOPLE)for(const f in PEOPLE[n])add('c_'+n+'_'+f,PEOPLE[n][f]);for(const k in PROPS)add('pr_'+k,PROPS[k]);for(const k in LIFE)add('l_'+k,LIFE[k]);add('water',waterTex(false));
  genRealm();this.scene.launch('clock');bus.emit('booted')}}
class Clock extends Phaser.Scene{constructor(){super('clock')}
 update(t,delta){if(!S.town||ui.modalOpen||!ui.speed)return;const dt=Math.min(.1,delta/1000)*ui.speed;if(!S.visiting)econ(dt);S.mt=(S.mt||0)+dt;if(S.mt>=MONTH_S){S.mt=0;monthTick()}
  if(ui.mode=='realm'){walk(Math.min(.1,delta/1000));bandsUpdate(dt)}}}
window.S=S;window.bus=bus;window.dbg=town;window.ui=ui;window.game=new Phaser.Game({type:Phaser.AUTO,parent:'view',pixelArt:true,roundPixels:true,backgroundColor:'#2f75a8',scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},scene:[Boot,Clock,TownScene,RealmScene],disableContextMenu:true});
function go(scene){const g=window.game;for(const k of['town','realm'])if(g.scene.isActive(k)||g.scene.isSleeping(k))g.scene.stop(k);g.scene.start(scene)}
function start(fresh){S.hero.mode=S.hero.mode||'town';go(S.hero.mode=='realm'?'realm':'town');ui.refresh()}
bus.on('booted',()=>{initUI(start);ui.title(load()?{path:S.path,y:S.y}:null)});
bus.on('leaveTown',()=>{if(ui.mode!='town')return;S.hero.mode='realm';if(S.visiting){const tw=TW.find(t=>t.id==S.visiting);goHome();S.hero.rx=tw.x;S.hero.ry=tw.y+2;if(!passable(S.hero.rx,S.hero.ry)){S.hero.rx=tw.x+2;S.hero.ry=tw.y}}else{S.hero.rx=40;S.hero.ry=35;if(!passable(40,35)){S.hero.rx=41;S.hero.ry=35}}save();grace();go('realm')});
// visiting a great city: swap its map and people in, keep your own town safe in S.home
function goHome(){if(!S.visiting)return;S.xt[S.visiting]={town:S.town,people:S.people};S.town=S.home.town;S.people=S.home.people;delete S.home;delete S.visiting}
bus.on('enterCity',id=>{S.xt=S.xt||{};if(!S.xt[id])S.xt[id]=genCity(id);if(!S.visiting){S.home={town:S.town,people:S.people};S.town=S.xt[id].town;S.people=S.xt[id].people;S.visiting=id}S.hero.mode='town';S.hero.x=26;S.hero.y=33;ui.ctx=null;save();go('town')});
bus.on('enterTown',()=>{goHome();S.hero.mode='town';S.hero.x=26;S.hero.y=30;save();go('town')});
bus.on('sendHome',()=>{S.hero.rx=40;S.hero.ry=35});
setInterval(()=>{if(S.town)checkAch()},3000);
import * as Q from './quests.js';window.Q=Q;window.TOWNS=TW;window.offerTest=offerFor;
