import {resumeAmbush} from './camps.js';
import {reliefTick} from './relief.js';
import {rebuild} from './reconstruction.js';
import landscape from './landscape.webp';
import {loadRoad,registerRoad} from './roadart.js';
import sideAnimals from './capart/animals-ward.webp';
import axialAnimals from './capart/angles-ward.webp';
import {preloadArchitecture} from './architecture.js';
import * as LAG from './lagwatch.js';window.LAG=LAG;
import {reskin,preloadQ2} from './q2/atlas.js';
import {preloadQ3,registerQ3,skin as q3Skin} from './q3/atlas.js';
import {registerCrops} from './q3/crops.js';
import * as PORTERART from './porterart.js';
import {facadeTextures} from './facade.js';
import {registerQingshui} from './qingshui.js';
// main.js: boots Phaser, registers the hand-drawn textures, and runs the clock
import {qty as QTY} from './data.js';
import Phaser from 'phaser';
// performance (v0.95, Alvin: "lagging badly"): Phaser draws every object in the scene each frame, on screen or not.
// Skip images, sprites and text that lie wholly outside the camera's view (plus a margin), so a big town draws only what you see.
{const M=96;for(const C of[Phaser.GameObjects.Image,Phaser.GameObjects.Sprite,Phaser.GameObjects.Text]){const WR=C.prototype.willRender;
 C.prototype.willRender=function(cam){if(!WR.call(this,cam))return false;if(this.parentContainer||this.scrollFactorX!==1||this.scrollFactorY!==1)return true;const v=cam.worldView;if(!v.width)return true;
  const w=this.displayWidth,h=this.displayHeight,l=this.x-this.originX*w,t=this.y-this.originY*h;return l<v.right+M&&l+w>v.x-M&&t<v.bottom+M&&t+h>v.y-M}}}
import {S,load,save,bus,log} from './state.js';
import {MONTH_S,BASE as BASE0,GOODS} from './data.js';
import './foreign.js';
import './weather.js';
const fixPrices=()=>{S.price=S.price||{};for(const g in BASE0)if(!isFinite(S.price[g]))S.price[g]=BASE0[g];if(!isFinite(S.coin))S.coin=0;if(S.price.horse<80)S.price.horse=BASE0.horse};// horses got scarcer (Alvin)
import {SP,BLD,ITEM,WALK,BIG} from './art.js';
import {PEOPLE,PROPS,LIFE,actionFrame} from './chars.js';
// The SongArmy atlas supplies guard uniforms through cast.js.
import './song.js';
import {townArrival} from './settlements.js';
import {genCity,CITY_V} from './city.js';
import {raidTextures} from './raid.js';
import {wildTextures} from './wildlife.js';
import {signTextures} from './signs.js';
import {TOWNS as TW,LAIRS as LAIRS0,RW as RW0,RH as RH0,B as B0} from './data.js';
import {sparkle,checkAch,offerFor} from './quests.js';
import {waterTex} from './ground.js';
import {update as econ} from './town.js';
import * as town from './town.js';
import * as GEOM from './geo.js';
import * as ARMM from './armies.js';
import * as GAM from './garrisons.js';window.GA=GAM;
import * as ASEL from './armysel.js';window.AS=ASEL;import * as VETM from './veterans.js';window.VET=VETM;
import * as JHM from './jinhost.js';window.JH=JHM;bus.on('month',()=>JHM.monthly());
import * as ENCM from './encounters.js';
import * as GAMEM from './game.js';import {monthTick,jinTick,invasion} from './game.js';window.INV=invasion;window.MT=monthTick;window.GAME=GAMEM;
import * as TH from './teahouse.js';
import * as AU from './audio.js';window.AU=AU;
setTimeout(()=>{const mb=document.getElementById('musBtn'),sb=document.getElementById('sfxBtn');if(!mb)return;const paint=()=>{mb.classList.toggle('off',!AU.A.on.music);sb.classList.toggle('off',!AU.A.on.sfx)};paint();mb.onclick=()=>{AU.unlock();AU.setPref('music',!AU.A.on.music);paint()};sb.onclick=()=>{AU.unlock();AU.setPref('sfx',!AU.A.on.sfx);paint()}},0);
{const go=()=>{AU.unlock();removeEventListener('pointerdown',go);removeEventListener('keydown',go)};addEventListener('pointerdown',go);addEventListener('keydown',go)}
bus.on('month',()=>{if([2,5,8,11].includes(S.m))AU.SFX.gong()});bus.on('finished',()=>AU.SFX.hammer());
addEventListener('click',e=>{if(e.target.closest('button'))AU.SFX.click()},true);
import * as HO from './hosting.js';window.HO=HO;
import * as RS from './restaurant.js';window.RS=RS;
import * as CT from './carts.js';window.CT=CT;bus.on('monthHome',()=>CT.collect());
import {genRealm,walk,bandsUpdate,rat,passable,grace,hero} from './realm.js';
import {tickDay,DAY_S} from './trade.js';
import {ui,initUI,chooseHTML} from './ui.js';
import TownScene from './scenes/TownScene.js';
import {canalTextures,resourceTextures} from './canalart.js';
import RealmScene from './scenes/RealmScene.js';
import VenueScene from './scenes/VenueScene.js';
import CourtScene from './scenes/CourtScene.js';
import kaifengCourt from './capart/kaifeng-court.webp';
import liaoCourt from './capart/liao-court.webp';
import jinCourt from './capart/jin-court.webp';

class Boot extends Phaser.Scene{constructor(){super('boot')}
 preload(){this.load.image("landscape",landscape);loadRoad(this);this.load.image("wild-side",sideAnimals);this.load.image("wild-axial",axialAnimals);preloadArchitecture(this);preloadQ2(this);preloadQ3(this);for(const [k,url] of Object.entries({kaifeng:kaifengCourt,liao:liaoCourt,jin:jinCourt}))this.load.image('court_'+k,url)}
 create(){registerRoad(this);registerQ3(this);registerCrops(this);const add=(k,c)=>{if(!this.textures.exists(k))this.textures.addCanvas(k,reskin(this,k,c))};
  sparkle().forEach((c,i)=>add('q_spark'+i,c));leadTex(add);TR.ruinTex(add);OPM.tex(add);raidTextures(add);wildTextures(add,this);CT.cartTex(add);FTM.tex(add);for(const k in SP)add('sp_'+k,SP[k]);for(const k in BLD)add('b_'+k,BLD[k]);for(const g of GOODS){const c=q3Skin(this,'i_'+g);if(c)ITEM[g]=c}for(const k in ITEM)add('i_'+k,ITEM[k]);signTextures(add);for(const k in WALK)add('w_'+k,WALK[k]);for(const k in BIG){add('big_'+k+'_in',BIG[k].inner);add('big_'+k+'_roof',BIG[k].roof)}
  for(const n in PEOPLE)for(const f in PEOPLE[n])add('c_'+n+'_'+f,actionFrame(this,n,f,PEOPLE[n])||PEOPLE[n][f]);for(const k in PROPS)add('pr_'+k,PROPS[k]);for(const k in LIFE)add('l_'+k,LIFE[k]);add('water',waterTex(false));canalTextures(add);resourceTextures(add);facadeTextures(add);registerQingshui(this);
  genRealm();this.scene.launch('clock');bus.emit('booted')}}
// v1.16: the route bar says where you are headed, and why you have stopped (a fight, a pause, a closed border)
let rbLast='';function routeBar(){const el=document.getElementById('route');if(!el)return;const g=hero.goal;let h='';
 if(ui.mode=='realm'&&S.town&&g&&!ui.modalOpen){const to=g.n||'your destination';
  if(hero.path.length&&!ui.speed)h=`<span>Paused on the road to <b>${to}</b>.</span><button data-rt="go">Travel on (Space)</button>`;
  else if(hero.path.length)h=`<span>On the road to <b>${to}</b></span><button data-rt="stop" class="x">Stop</button>`;
  else if(hero.held)h=`<span>Stopped on the road to <b>${to}</b>.</span><button data-rt="go">Continue (C)</button><button data-rt="stop" class="x">Cancel</button>`}
 if(h!=rbLast){rbLast=h;el.innerHTML=h;el.style.display=h?'flex':'none'}}
setInterval(routeBar,250);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#route [data-rt]');if(!b)return;if(b.dataset.rt=='go'){if(!ui.speed){ui.speed=1;ui.refresh()}const m=RM.resume();if(m)ui.toast(m)}else{RM.cancelRoute()}routeBar()});
addEventListener('keydown',e=>{if((e.key=='c'||e.key=='C')&&ui.mode=='realm'&&!ui.modalOpen&&hero.held&&e.target.tagName!='INPUT'){const m=RM.resume();if(m)ui.toast(m)}});
class Clock extends Phaser.Scene{constructor(){super('clock')}
 update(t,delta){if(!S.town||ui.modalOpen||S.roadBattle&&resumeAmbush()||!ui.speed||ui.mode==='court'||ui.mode==='venue')return;let dt=Math.min(.1,delta/1000)*ui.speed;
  // on the realm map time is turn-based: it stands still until you move, then runs by the days the road takes
  if(ui.mode=='realm'){let days=walk(Math.min(.1,delta/1000));const walked=days;// v1.22: banners on the march (or at a siege) keep the days turning while the hero stands still
  if(!days&&(S.armies||[]).some(a=>a.path.length||a.order.k=='siege'))days=2.5*Math.min(.1,delta/1000)*Math.min(2,ui.speed);// v1.26: porters carrying goods between your towns keep the days turning too, so you see them walk
  if(!days&&(CV.convoys().some(c=>!c.halt)||S.teams?.some(t=>t.st==='go'&&!t.halt)||S.reliefRuns?.length||S.flight?.some(p=>!p.stay)))days=1*Math.min(.1,delta/1000)*Math.min(2,ui.speed);if(!days)return;dt=days*MONTH_S/30;tickDay(days*DAY_S);// v1.16: the hour hand turns with the days on the road (it used to stop at the hour you left)
  bandsUpdate(days*.35);// v1.26: road encounters only find the hero on the move, not while he stands and watches the porters or banners
  const ek=walked?ENCM.tick(days):null;if(ek){hero.path=[];ui.modal(ENCM.html(ek))}if(!hero.path.length&&hero.goal)RM.afterStop()}
  reliefTick(dt*30/MONTH_S);
  if(S.roadBattle)return;
  rebuild(dt*30/MONTH_S);
  jinTick(dt,ui.mode=='town'&&!S.visiting);CV.tick(dt*30/MONTH_S);TM.tick(dt*30/MONTH_S);OWN.tick(dt*30/MONTH_S);SUP.tick(dt);ARMM.tick(dt*30/MONTH_S);JHM.tick(dt*30/MONTH_S);if(!S.visiting)econ(dt);S.mt=(S.mt||0)+dt;if(S.mt>=MONTH_S){S.mt=0;monthTick()}}}
{const v=document.getElementById('ver');if(v)v.textContent=__VERSION__;
 // v0.96: live frame rate beside the version (Alvin's lag reports), and a note when the browser draws without the graphics card
 setInterval(()=>{const g=window.game;if(!v||!g||!g.loop)return;const f=Math.round(g.loop.actualFps),cv=g.renderer&&g.renderer.type===Phaser.CANVAS;const sv=S.savedAt?Math.round((Date.now()-S.savedAt)/60000):null;v.textContent=__VERSION__+' · '+f+' fps'+(cv?' · no GPU':'')+(S.town&&sv!=null?' · saved '+(sv<1?'just now':sv+' min ago'):'');v.title=(cv?'Your browser is drawing the game without the graphics card (WebGL is off). Turn on hardware acceleration in the browser settings for a much smoother game.':'Frames per second')+LAG.lagNote()},1000)}window.S=S;window.bus=bus;window.dbg=town;window.__PA=PORTERART;window.ui=ui;window.game=new Phaser.Game({type:Phaser.AUTO,parent:'view',pixelArt:true,roundPixels:true,backgroundColor:'#2f75a8',scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},scene:[Boot,Clock,TownScene,RealmScene,CourtScene,VenueScene],disableContextMenu:true});
// v1.28 (Alvin: "got a black screen while playing"): when the graphics card resets, the browser drops the WebGL context and
// Phaser cannot rebuild the game's drawn textures, so the picture stays black. Save, say what happened, and reload into the save.
window.game.events.once('ready',()=>{const cv=window.game.canvas;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();try{localStorage.setItem('cc-glloss',JSON.stringify({n:(JSON.parse(localStorage.getItem('cc-glloss')||'{}').n||0)+1,at:new Date().toISOString(),v:__VERSION__}))}catch(_){}
 try{autoSave()}catch(_){}const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#2b1b14;color:#f4e4c4;font:16px Nunito,sans-serif;z-index:99999;text-align:center;padding:20px';
 d.textContent='The graphics card reset and the picture was lost. Your game is saved; reloading where you were...';document.body.appendChild(d);setTimeout(()=>location.reload(),2500)},false)});
bus.on('imperialAudience',()=>setTimeout(()=>{
 const manager=window.game.scene;
 const origin=['town','realm','venue'].find(k=>manager.isActive(k));
 if(!origin||!S.court?.boon)return;
 ui.close();manager.getScene(origin).scene.launch('court',{origin,audience:true})
},0));
function go(scene,reset=false){
 const manager=window.game.scene;
 for(const k of ['court','venue','town','realm']){
  if(k==='realm'&&!reset){
   if(scene==='town'&&manager.isActive(k))manager.sleep(k);
   continue
  }
  if(manager.isActive(k)||manager.isSleeping(k))manager.stop(k)
 }
 if(scene==='realm'&&manager.isSleeping('realm'))manager.wake('realm');
 else manager.start(scene)
}
function start(fresh){fixPrices();S.hero.mode=S.hero.mode||'town';if(fresh){VEN.starter();S.hero.mode='realm';[S.hero.rx,S.hero.ry]=TW.find(t=>t.home).gate;ui.zoom=1}if(growTown(S.town)){S.hero.x=Math.min(S.hero.x||24,70);log('Your prefecture has been granted more land to the east and south.')}if(S.home)growTown(S.home.town);if(!S.prioFix){// v0.97 (Alvin): stars left on finished buildings by older versions are cleared once
 for(const t of[S.town,S.home&&S.home.town])if(t&&t.bl)for(const b of Object.values(t.bl))if(!b.site&&!b.upg)b.prio=0;S.prioFix=1}JK.applyFallen();{const t=S.home?S.home.town:S.town;const n=town.mendRoads(t);if(n)log(`Road crews filled ${n} gap${n>1?'s':''} in your roads.`)}if(S.geo==1120){// v0.95 the realm grew north and west: move everything placed on the old map by the same offset
 const sh=o=>{if(o&&typeof o.x=='number'){o.x+=GEOM.DX;o.y+=GEOM.DY}};if(S.hero.rx!=null){S.hero.rx+=GEOM.DX;S.hero.ry+=GEOM.DY}(S.sites||[]).forEach(sh);(S.leads||[]).forEach(sh);for(const c of S.convoys||[])if(c.path)c.path=c.path.map(([x,y])=>[x+GEOM.DX,y+GEOM.DY]);S.geo=1121}
 if(S.geo!=1121){S.geo=1121;[S.hero.rx,S.hero.ry]=TW.find(t=>t.home).gate}go(S.hero.mode=='realm'?'realm':'town',true);live=1;// a route that was under way when the game saved waits for Continue (C)
 if(S.hero.mode=='realm'&&S.hero.goal&&(S.hero.goal.x!=S.hero.rx||S.hero.goal.y!=S.hero.ry)){hero.path=[];hero.goal=S.hero.goal;hero.held=1}else{hero.goal=null;hero.held=0;hero.path=[]}ui.refresh()}
// v1.17 (Alvin: reloading in Mingzhou at 11 am put him back on the road at 4 am): the game used to save only on
// entering or leaving a town, opening the menu and at month's end. Now it also saves every 20 seconds of play and when
// the page is closed, reloaded or hidden, with the realm route in hand, so a reload resumes the exact spot and hour.
let live=0;function autoSave(){if(!live||!S.town||!S.hero)return;S.hero.goal=hero.goal&&(hero.path.length||hero.held)?{...hero.goal}:null;save()}
setInterval(()=>{if(ui.speed&&!document.hidden)autoSave()},20000);addEventListener('pagehide',autoSave);addEventListener('beforeunload',autoSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoSave()});window.autoSave=autoSave;
import {installQingshui} from './qzoom.js';
bus.on('booted',()=>{initUI(start);installQingshui();if(sessionStorage.getItem('cc-autoload')){sessionStorage.removeItem('cc-autoload');if(load()){start(false);ui.toast('Game loaded');return}}ui.title(load()?{path:S.path,y:S.y}:null)});
bus.on('leaveTown',()=>{if(ui.mode!='town')return;S.hero.mode='realm';if(S.visiting){const tw=TW.find(t=>t.id==S.visiting)||WARM.ec(S.visiting);goHome();[S.hero.rx,S.hero.ry]=tw.gate||RM.gateOf(tw)}else{[S.hero.rx,S.hero.ry]=TW.find(t=>t.home).gate}save();grace();go('realm')});
// visiting a great city: swap its map and people in, keep your own town safe in S.home
function goHome(){if(!S.visiting)return;S.xt[S.visiting]={town:S.town,people:S.people,v:CITY_V};S.town=S.home.town;S.people=S.home.people;delete S.home;delete S.visiting}
bus.on('enterCity',id=>{S.xt=S.xt||{};if(!S.xt[id]||(S.xt[id].v||1)<CITY_V&&S.visiting!=id&&!OWN.isOwned(id))S.xt[id]=genCity(id);if(!S.visiting){S.home={town:S.town,people:S.people};S.town=S.xt[id].town;S.people=S.xt[id].people;S.visiting=id}S.hero.mode='town';[S.hero.x,S.hero.y]=townArrival();const hp=S.town.heart&&({kaifeng:[26,14],yanjing:[26,13],dongjing:[25,12]}[id]||S.town.heart);if(hp){S.hero.x=hp[0];S.hero.y=hp[1];ui.setZoom(1.6)}else ui.setZoom(1.25);ui.ctx=null;save();go('town')});// v1.35: a capital opens close up on its heart
bus.on('enterTown',options=>{goHome();S.tradeLoad={};S.hero.mode='town';const hall=town.blds().find(b=>b.k==='yamen'),arrival=hall&&town.door(hall);const back=options?.zoomReturn;[S.hero.x,S.hero.y]=back?.town===S.town&&town.at(back.x,back.y)?[back.x,back.y]:arrival||[26,30];save();go('town')});
bus.on('sendHome',()=>{[S.hero.rx,S.hero.ry]=TW.find(t=>t.home).gate});
setInterval(()=>{if(S.town)checkAch()},3000);
import * as Q from './quests.js';window.Q=Q;window.TOWNS=TW;window.LAIRS=LAIRS0;window.B=B0;window.RWH=[RW0,RH0];window.offerTest=offerFor;
import * as RM from './realm.js';window.RM=RM;window.QTY=QTY;RM.setModalCheck(()=>ui.modalOpen);import * as PA from './pacts.js';window.PA=PA;window.TH=TH;
import {leadTex,monthly as leadsMonthly} from './rumours.js';bus.on('month',leadsMonthly);import * as RU from './rumours.js';window.RU=RU;
import * as CV from './convoy.js';window.CV=CV;import * as OWN from './owned.js';window.OWN=OWN;import * as TM from './teams.js';import './econ.js';import * as SUP from './supply.js';window.SUP=SUP;import * as MK from './market.js';bus.on('month',MK.monthly);window.MK=MK;import * as GU from './guests.js';bus.on('monthHome',GU.monthly);bus.on('monthHome',TH.monthly);bus.on('monthHome',HO.monthly);bus.on('monthHome',RS.monthly);window.GU=GU;import * as TR from './ruins.js';bus.on('month',TR.monthly);window.TR=TR;import * as SE from './secrets.js';bus.on('monthHome',SE.monthly);window.SE=SE;import * as JK from './jingkang.js';bus.on('monthHome',JK.monthly);window.JK=JK;import * as DN from './den.js';bus.on('monthHome',DN.monthly);window.DN=DN;import * as HH from './household.js';bus.on('monthHome',HH.monthly);window.HH=HH;import * as YM from './yamen.js';bus.on('monthHome',YM.monthly);window.YM=YM;import * as FA from './factions.js';bus.on('monthHome',town.rareMonthly);bus.on('month',FA.monthly);bus.on('monthHome',FA.monthlyHome);window.FA=FA;import * as FAM from './family.js';bus.on('monthHome',FAM.monthly);bus.on('monthHome',FAM.linkMonthly);window.FAM=FAM;import * as RV from './rival.js';window.RV=RV;bus.on('month',RV.monthly);
import * as CO from './court.js';import * as STY from './story.js';window.CO=CO;window.STY=STY;bus.on('month',CO.monthly);
import * as RLM from './realmlife.js';window.RL=RLM;
import * as SH from './shipping.js';window.SH=SH;bus.on('monthHome',SH.collect);
import * as EXM from './exam.js';window.EX=EXM;
import * as FTM from './fortress.js';window.FT=FTM;bus.on('month',FTM.monthly);
import {growTown} from './town.js';
import * as VEN from './venture.js';window.VE=VEN;import * as LDM from './leads.js';window.LD=LDM;import * as PAM from './pacts.js';window.PA=PAM;import * as FXM from './fightfx.js';window.FX=FXM;import './shops.js';import * as OPM from './outposts.js';window.OP=OPM;bus.on('monthHome',OPM.monthly);import * as SFM from './shopfront.js';bus.on('monthHome',SFM.monthly);import * as AUM from './auction.js';bus.on('month',AUM.monthly);window.AUM=AUM;bus.on('month',VEN.monthly);import * as OPNM from './opening.js';bus.on('month',OPNM.monthly);window.OPN=OPNM;
bus.on('leaveTown',()=>{if(S.deal)S.deal.left=1});
import * as CRM from './crafts.js';window.CR=CRM;
import * as HEM from './heirs.js';window.HE=HEM;bus.on('month',HEM.monthly);
bus.on('heroDown',()=>HEM.wounded());
import * as ENM from './envoy.js';window.EN=ENM;bus.on('monthHome',ENM.monthly);
import * as UNM from './undertake.js';window.UN=UNM;
import * as MAM from './martial.js';window.MA=MAM;bus.on('month',MAM.monthly);
bus.on('month',()=>{fixPrices();S.coin=Math.round(S.coin)});
import * as YMOD from './yamen.js';window.YMOD=YMOD;
import * as WXM from './weather.js';window.WX=WXM;import * as QRM from './quarrels.js';window.QR=QRM;import * as LMM from './landmark.js';window.LM=LMM;
import * as WARM from './war.js';import {TOWNS as TOWNS_W} from './data.js';WARM.setTowns(TOWNS_W);window.WAR=WARM;
import {PEOPLE as PEOPLE_X} from './chars.js';window.PEOPLE=PEOPLE_X;

window.ARM=ARMM;window.ENC=ENCM;ENCM.setUI(ui);
// v1.17 small screens (itch.io embeds at 960x600): hide or show the side panel (P) and go full screen (F)
{const pb=document.getElementById('panelBtn'),fb=document.getElementById('fsBtn');const fit1=()=>{const g=window.game,v=document.getElementById('view');if(g&&g.scale&&v&&v.clientWidth&&(g.scale.width!=v.clientWidth||g.scale.height!=v.clientHeight))g.scale.resize(v.clientWidth,v.clientHeight)};const fit=()=>{dispatchEvent(new Event('resize'));for(const t of[30,250,700])setTimeout(fit1,t)};
 const setPanel=(off,auto)=>{document.body.classList.toggle('nopanel',off);pb.classList.toggle('on',off);pb.title=off?'Show the side panel (P)':'Hide the side panel (P)';if(!auto)try{localStorage.setItem('cc-nopanel',off?'1':'')}catch(e){}fit()};
 // v1.20: the panel folds itself away on the road and opens when you pick something; P or the button sets your own default
 window.autoPanel=off=>{if(document.body.classList.contains('nopanel')!=off)setPanel(off,1)};window.panelPref=()=>{try{const v=localStorage.getItem('cc-nopanel');return v===null?true:v=='1'}catch(e){return false}};// v1.33: settlement details stay folded until opened, unless the player chose otherwise
 setPanel(window.panelPref(),1);window.togglePanel=()=>setPanel(!document.body.classList.contains('nopanel'));pb.onclick=window.togglePanel;
 const fsOk=document.fullscreenEnabled||document.webkitFullscreenEnabled;if(!fsOk)fb.style.display='none';
 window.toggleFull=()=>{const d=document,el=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const r=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(r&&r.catch)r.catch(()=>ui.toast('This page is not allowed to go full screen here.'))}};fb.onclick=window.toggleFull;
 document.addEventListener('fullscreenchange',()=>{fb.classList.toggle('on',!!document.fullscreenElement);fit()});
 addEventListener('keydown',e=>{if(e.target.tagName=='INPUT'||e.target.tagName=='TEXTAREA'||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key=='p'||e.key=='P'){window.togglePanel()}else if((e.key=='f'||e.key=='F')&&fsOk){window.toggleFull()}})}

import * as GRADE from './grade.js';window.GRADE=GRADE;// v1.45 personal grades
