import {frontierPosts,fortState} from '../border.js';
import {territory,names as realmNames,title as seatTitle} from '../territory.js';
import {roads as aidRoads,caption as aidCaption} from '../camps.js';
import {headcount} from '../reliefRoad.js';
import {roadCount,position as flightPosition} from '../displacement.js';
import {ride} from '../roadart.js';
import {dress as atlasPiece} from '../architecture.js';
import {CITIES} from '../city.js';
function settlement(sc,t,T){
 const homes=t.home?Object.values(S.home?.town?.bl||S.town?.bl||{}).filter(b=>b?.k==='house').length:0;
 const size=t.home?(homes>=40?3:homes>=18?2:homes>=8?1:homes>=3?.5:.2):CITIES[t.id]?.size??1;
 const tier=['kaifeng','yanjing','dongjing'].includes(t.id)?5:size>=3?4:size>=2?3:size>=1?2:size>=.5?1:0;
 const w=[52,63,76,90,104,128][tier];
 if(sc.textures.exists('cc_contact_shadow'))sc.over['base-'+t.id]=sc.add.image(t.x*T+35,(t.y+2)*T-3,'cc_contact_shadow').setDisplaySize(w*1.36,w*.36).setDepth((t.y+2)*T-1);
 return atlasPiece(sc.add.image(t.x*T+32,(t.y+2)*T,'architecture-realmWard').setTint(0xfff4df).setOrigin(.5,1).setDepth((t.y+2)*T),'realmWard',tier,w)
}
import * as CT from '../carts.js';
import {waterLayer} from '../waterlayer.js';
// RealmScene: the map of the Southern Song you travel across
import Phaser from 'phaser';
import {S,bus} from '../state.js';
import {RW,RH,TOWNS,LAIRS} from '../data.js';
import * as GA from '../garrisons.js';
import {P} from '../geo.js';
import {SP,seasonOf,T} from '../art.js';
import {armed as RM_armed,RT,rat,passable,realmPath,travelTo,pathDays,hero,heroPos,bands,cleared,blockedWhy} from '../realm.js';
import {ui,armyModal} from '../ui.js';
import {realmStart,realmStep,realmFlush,realmReady,realmNearDone,realmTiles,realmDirty} from '../painter.js';
import {face,heroKey} from '../chars.js';
import * as CV from '../convoy.js';
import * as SV from '../supplyview.js';
import * as TMS from '../teams.js';
import {cartKey} from '../canalart.js';
import {open as econOpen} from '../econ.js';
import * as TF from '../traffic.js';
import * as FT from '../fortress.js';
import * as OP from '../outposts.js';
import * as TR from '../ruins.js';
import * as WAR from '../war.js';
import * as RL from '../realmlife.js';
import * as LD from '../leads.js';
import {Squad} from '../bannerview.js';
import * as AS from '../armysel.js';
import * as JH from '../jinhost.js';
import {nightF} from '../trade.js';
import * as WX from '../weather.js';
import * as ARM from '../armies.js';

// v1.43 (lag): town names on the realm map were Phaser Text objects, each a fresh canvas and texture on every
// realm redraw (entering the realm, a new season, a lair cleared). They are drawn once into cached textures now.
function nameTex(sc,n,col){const ok=!document.fonts||document.fonts.check('bold 11px Nunito');const k='rn_'+(ok?'':'f')+col+'_'+n;if(sc.textures.exists(k))return k;const R=3,f="bold "+(11*R)+"px Nunito, sans-serif";
 const m=document.createElement('canvas').getContext('2d');m.font=f;const w=Math.ceil(m.measureText(n).width)+16*R,h=18*R;const c=sc.textures.createCanvas(k,w,h),x=c.getContext();
 x.beginPath();x.roundRect(R,R,w-2*R,h-2*R,4*R);x.fillStyle='#412615eb';x.fill();x.lineWidth=R;x.strokeStyle='#edbb63';x.stroke();
 x.font=f;x.textAlign='center';x.textBaseline='top';x.lineJoin='round';x.lineWidth=3*R;x.strokeStyle='#2b1b14';x.strokeText(n,w/2,2*R);x.fillStyle=col;x.fillText(n,w/2,2*R);c.refresh();return k}
export default class RealmScene extends Phaser.Scene{
 constructor(){super('realm')}
 create(){this.flightSpr=new Map();this.watchFlight=null;this.dead=0;this.armSpr=null;this.cvSpr=null;this.supSpr=null;this.tfSpr=null;this.sqTxt=null;this.events.once('shutdown',()=>{this.dead=1});this.ground=realmStart(this.textures);realmStep(3,{x:S.hero.rx??64,y:S.hero.ry??51,r:24});realmFlush(1);this.wf=0;this.season=-1;this.over={};this.bandSpr=new Map();// v1.17: a pulsing ring marks the lair you are headed for, or the soldier's lead lair
 this.ring=this.add.circle(0,0,26).setStrokeStyle(3,0xffd040).setFillStyle(0xffd040,.12).setDepth(9e5-1).setVisible(false);this.tweens.add({targets:this.ring,scale:{from:.8,to:1.25},alpha:{from:1,to:.45},duration:900,yoyo:true,repeat:-1});this.time.addEvent({delay:400,loop:true,callback:()=>this.markLair()});
  this.waterL=waterLayer(this);
  for(const t of realmTiles(this.textures))this.add.image(t.x,t.y,t.k).setOrigin(0).setDepth(0);this.cameras.main.setBounds(0,0,RW*T,RH*T);this.cameras.main.setZoom(ui.zoom);this.cameras.main.roundPixels=true;
  this.realmNight=this.add.rectangle(0,0,1,1,0x355179,0).setOrigin(0).setScrollFactor(0).setDepth(8e5).setBlendMode(Phaser.BlendModes.MULTIPLY);
  this.realmWeather=Array.from({length:48},(_,i)=>{const im=this.add.image(0,0,'sp_wx_rain').setScrollFactor(0).setDepth(8e5+1).setVisible(false);return{im,x:Math.random(),y:Math.random(),phase:i*.73}});
  this.heroC=this.add.container(0,0);this.heroS=this.add.image(0,0,'c_'+heroKey(S)+'_down0').setOrigin(.5,1);this.heroC.add(this.heroS);this.follow=[];for(let i=0;i<3;i++)this.follow.push(this.add.image(0,0,'c_soldier_down0').setOrigin(.5,1).setVisible(false));
  this.dest=this.add.rectangle(0,0,T,T).setStrokeStyle(2,0xe0a63a).setOrigin(0).setDepth(9e5).setVisible(false);
  this.label=this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'11px',color:'#fff',backgroundColor:'rgba(43,27,20,.85)',padding:{x:4,y:2}}).setDepth(9e5+1).setVisible(false).setResolution(3);
  this.heroC.setPosition(S.hero.rx*T+16,S.hero.ry*T+28);this.redraw();this.cameras.main.startFollow(this.heroC,true,.12,.12);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT',false);
  this.input.on('pointerdown',p=>{this.ds={x:p.x,y:p.y,sx:this.cameras.main.scrollX,sy:this.cameras.main.scrollY,m:0}});
  this.input.on('pointermove',p=>{const w=this.cameras.main.getWorldPoint(p.x,p.y);{const a=this.armyAt(w.x,w.y);for(const[id,q]of (this.armSpr||new Map()))q.hover=a&&a.id==id;this.game.canvas.style.cursor=a?'pointer':'';if(a&&!p.isDown){this.label.setText(a.n+': click for orders').setPosition(w.x+12,w.y-24).setVisible(true);return}}const x=Math.floor(w.x/T),y=Math.floor(w.y/T),c=rat(x,y);
   let name='';if(c){const ld=(S.leads||[]).find(l=>l.kind!='market'&&l.x==x&&l.y==y);if(ld)name=ld.title;else if(c.ruin){const r=TR.ruinAt(x,y);name=r.n+(TR.explored(r.id)?' (emptied)':TR.maps().includes(r.id)?' (you have the map)':' (no map)')}else if(c.town)name=TOWNS.find(t=>t.id==c.town).n+GA.hoverTag(c.town);else if(c.ecity){const e=WAR.ec(c.ecity),st=WAR.state(e.id);name=e.n+(st.held?' (your holding)':' ('+WAR.ONAME[WAR.owner(e)]+')')}else if(c.rpl){const pl=RL.get(c.rpl);name=pl?RL.label(pl):''}else if(c.lair&&!S.lairs[c.lair])name=LAIRS.find(l=>l.id==c.lair).n;else name=blockedWhy(x,y);if(Math.abs(x-S.hero.rx)<=1&&Math.abs(y-S.hero.ry)<=1&&RM_armed()){const P=S.party,t=S.troops||{};name=[['Yamen',P.yamen],['Army',P.army],['Troops',(t.archer||0)+(t.spear||0)+(t.xbow||0)+(t.cav||0)],['Retainers',P.priv],['Mercenaries',P.merc],['Escorts',P.biaoju]].filter(a=>a[1]>0).map(a=>a[0]+' '+a[1]).join(', ')}}if(AS.sel().length&&c)name=AS.intent(x,y);this.label.setVisible(!!name).setText(name).setPosition(x*T,y*T-16);
   if(p.isDown&&this.ds){const dx=p.x-this.ds.x,dy=p.y-this.ds.y;if(Math.abs(dx)+Math.abs(dy)>6){this.ds.m=1;this.watchFlight=null;this.cameras.main.stopFollow();this.cameras.main.setScroll(this.ds.sx-dx/this.cameras.main.zoom,this.ds.sy-dy/this.cameras.main.zoom)}}});
  this.input.on('pointerup',p=>{const ds=this.ds;this.ds=null;if(!ds||ds.m||ui.modalOpen)return;this.travelClick(p,this.cameras.main.getWorldPoint(p.x,p.y))});
  this.travelClick=(p,w)=>{let x=Math.floor(w.x/T),y=Math.floor(w.y/T);const c=rat(x,y);if(!c)return;
   if(p.button==2){AS.clear();return}
   {const tm=this.teamAt(w.x,w.y);if(tm&&!AS.sel().length){econOpen('teams');return}}
   {const a=this.armyAt(w.x,w.y);if(a){const add=p.event&&(p.event.shiftKey||p.event.ctrlKey||p.event.metaKey);if(!add&&AS.sel().length==1&&AS.isSel(a.id)){armyModal(a.id);return}AS.pick(a.id,add);return}}
   {const h=this.hostAt(w.x,w.y);if(h){if(AS.sel().length&&h.side=='jin'){AS.march(Math.round(h.x),Math.round(h.y));return}ui.modal(JH.html(h.id,s=>String(s)));return}}
   // v1.22: with banners selected, a click on the map is their order; a click on the hero hands control back
   if(AS.sel().length){if(x==S.hero.rx&&(y==S.hero.ry||y==S.hero.ry-1)){AS.clear();return}AS.march(x,y);this.dest.setPosition(x*T,y*T).setVisible(true);return}
   // v1.07: when more than one place shares the tile, ask which one you mean instead of guessing
   const gate=frontierPosts().posts.find(q=>Math.hypot(q.x+.5-w.x/T,q.y+.5-w.y/T)<.32);
   if(gate){bus.emit('inspectCrossing',gate.id);return}
   const opts=[];if(c.town){const tw=TOWNS.find(t=>t.id==c.town);opts.push({k:'town',n:tw.n,x:tw.x,y:tw.y+1})}if(c.ecity){const e=WAR.ec(c.ecity);opts.push({k:'ecity',n:e.n||'the city',x:e.x,y:e.y+1})}
   if(c.lair){const L=LAIRS.find(l=>l.id==c.lair);opts.push({k:'lair',n:L?L.n:'the lair',x,y})}if(c.fort)opts.push({k:'fort',n:'the outlaw fortress',x,y});if(c.ruin)opts.push({k:'ruin',n:(TR.RUINS.find(r=>r.id==c.ruin)||{}).n||'the ruin',x,y});
   if(c.site)opts.push({k:'site',n:'your outpost',x,y});{const ld=(S.leads||[]).find(l=>l.kind!='market'&&l.x==x&&l.y==y);if(ld)opts.push({k:'lead',n:ld.title||'a rumour',x,y})}
   const go=(o)=>{const r=travelTo(o?o.x:x,o?o.y:y,o?o.k:null,o?o.n:'');if(r.err){ui.toast(r.err);return}if(!ui.speed){ui.speed=1;ui.refresh()}if(r.note)ui.toast(r.note);else if(r.path.length>3)ui.toast('About '+pathDays(r.path)+' days on the road');this.dest.setPosition(r.x*T,r.y*T).setVisible(true);this.cameras.main.startFollow(this.heroC,true,.12,.12)};
   if(opts.length>1){ui.modal('<h2>Which place?</h2><p>Several places share this spot on the map.</p>'+opts.map((o,i)=>`<p><button class="btn ${i?'':'red'}" data-rgo="${i}">${o.n}</button></p>`).join('')+'<button class="btn" data-close>Cancel</button>');
    document.querySelectorAll('#modal [data-rgo]').forEach(b=>b.onclick=()=>{ui.close();go(opts[+b.dataset.rgo])});return}
   go(opts[0]||null)};
  this.input.on('wheel',(p,o,dx,dy)=>ui.setZoom(ui.zoom*(dy<0?1.25:.8)));
  const invalidate=()=>{if(this.scene.isSleeping())this.needsMap=true;else this.redraw()};
  const resume=()=>{
   this.ds=null;this.label.setVisible(false);
   if(this.train)this.train.trail.length=0;
   this.heroC.setPosition(S.hero.rx*T+16,S.hero.ry*T+28);
   this.watchFlight=null;this.cameras.main.setZoom(ui.zoom).startFollow(this.heroC,true,.12,.12);
   if(this.needsMap||this.season!==seasonOf(S.m))this.redraw();
   else{
    const home=TOWNS.find(t=>t.home);
    if(home){this.over['t'+home.id]?.destroy();this.over['base-'+home.id]?.destroy();this.over['t'+home.id]=settlement(this,home,T)}
   }
   bus.emit('scene','realm');
   if(ui.findHost){const id=ui.findHost;ui.findHost=null;this.time.delayedCall(100,()=>this.findHost(id))}
   if(ui.findArmy){const id=ui.findArmy;ui.findArmy=null;this.time.delayedCall(100,()=>this.findArmy(id))}
  };
  this.events.on('wake',resume);
  this.events.once('shutdown',()=>this.events.off('wake',resume));
  const offs=[bus.on('month',()=>{if(this.season!=seasonOf(S.m)||this.chart!==territory())invalidate()}),bus.on('lairCleared',invalidate),bus.on('realmChanged',invalidate),bus.on('findArmy',id=>this.findArmy(id)),bus.on('findHost',id=>this.findHost(id)),bus.on('leads',()=>{for(const r of TR.RUINS)if(this.over['r'+r.id])this.over['r'+r.id].setAlpha(TR.explored(r.id)?.55:1)})];this.events.once('shutdown',()=>offs.forEach(f=>f&&f()));if(ui.findHost){const id=ui.findHost;ui.findHost=null;this.time.delayedCall(300,()=>this.findHost(id))}if(ui.findArmy){const id=ui.findArmy;ui.findArmy=null;this.time.delayedCall(300,()=>{this.drawArmies(this.time.now);this.findArmy(id)})}
  bus.emit('scene','realm')}
 isWater(c){return c&&(c.t=='R'||c.t=='C'||c.t=='L')}
 redraw(){this.chart=territory();this.pendingArt=[];this.needsMap=false;this.season=seasonOf(S.m);const s=this.season;realmStart(this.textures);
  RL.tag();for(const k in this.over)this.over[k].destroy();this.over={};
  const atlas=this.textures.get('landscape');
  if(!atlas.has('land0'))for(let i=0;i<16;i++){
   const col=i%4,row=i>>2;
   atlas.add('land'+i,0,[3,194,386,578][col],[20,215,393,588][row],186,[160,135,150,150][row])
  }
  const scatter=(x,y)=>{
   const c=rat(x,y),i=y*RW+x;
   if(c.rpl||c.town||c.ecity||c.lair||c.road||c.trail||!('MmFfHPN'.includes(c.t)))return;
   let h=Math.imul(x+1,374761393)^Math.imul(y+7,668265263);
   h=Math.imul(h^(h>>>13),1274126177)>>>0;
   const r=h%100;
   let f=-1,w=0;
   if(c.t==='M'||c.t==='m'){
    if(r>38)return;
    f=r===0?3:r<4?1:r<21?0:2;w=(f===2?52:77)+h%19
   }else if(c.t==='F'){
    if(r>64)return;f=r<30?4:r<48?6:r<57?5:13;w=39+h%20
   }else if(c.t==='f'){
    if(r>58)return;f=r<15?4:r<23?5:8+(h>>9&3);w=47+h%20
   }else if(c.t==='H'){
    if(r>24)return;f=r<2?12:r<10?6:13;w=f===12?57:30+h%20
   }else{
    if(r>27)return;
    const near=[[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>rat(x+a,y+b));
    const bank=near.some(o=>o&&'RLC'.includes(o.t));
    f=bank?(r<5?7:15):r===0&&near.some(o=>o?.road)?14:r<5?5:r<13?4:r<19?13:15;
    if(c.t==='N'&&f<13)return;
    if(!bank&&r<4&&near.some(o=>o?.road))f=14;
    w=(f===15?13:f===14?23:f===13?25:43)+h%12
   }
   // Reserve the approaches to town gates and keep roads clear of tall scenery.
   if(w>33)for(let j=-1;j<=0;j++)for(let k=-1;k<=1;k++){
    const n=rat(x+k,y+j);if(n?.town||n?.ecity||n?.lair)return;
    if(n?.road||n?.trail)w=Math.min(w,j?32:45)
   }
   const im=this.add.image(x*T+16+(h%7)-3,(y+1)*T-2,'landscape','land'+f).setOrigin(.5,1).setDepth((y+1)*T-2);
   im.setScale(w/im.width);if(f!==14)im.setFlipX(!!(h&256));
   if(s===3)im.setTint(0xc6d8eb);else if(s===2)im.setTint(0xffcf8a);
   this.over[i]=im
  }
  // Stage distant scenery in strips. The visible cells are drawn immediately.
  for(let y=0;y<RH;y++){
   const visible=Math.abs(y-S.hero.ry)<=16;
   const left=visible?Math.max(0,Math.floor(S.hero.rx)-24):0,right=visible?Math.min(RW,Math.floor(S.hero.rx)+25):0;
   for(let x=left;x<right;x++)scatter(x,y);
   this.pendingArt.push(()=>{for(let x=0;x<left;x++)scatter(x,y);for(let x=right;x<RW;x++)scatter(x,y)})
  }
  // Sparse illustrated vignettes echo the supplied realm concept while retaining
  // the actual road, water and travel grid underneath.
  for(let y=5;y<RH-5;y+=9)for(let x=5;x<RW-5;x+=9){const c=rat(x,y),v=((x*29+y*37)>>>0)%5;if(!c||c.road||c.town||c.ecity||c.rpl||c.lair)continue;
   if((c.t=='P'||c.t=='f'||c.t=='N')&&v==4){const animal=c.t=='N'?(c.realm=='jin'?'jinhorse':'khitanhorse'):((x+y)%2?'sheep':'ox');this.over['liv'+x+'_'+y]=this.add.image(x*T+16,(y+1)*T,'q3-animals',animal).setOrigin(.5,1).setDisplaySize(animal.includes('horse')?56:44,animal.includes('horse')?38:32).setDepth((y+1)*T-1)}
  }
  this.realmMotifs=[];let bridges=0,junks=0;
  for(let y=4;y<RH-4;y++)for(let x=4;x<RW-4;x++){const c=rat(x,y);if(!c)continue;
   if(bridges<9&&c.road&&(c.t=='R'||c.t=='C')&&(x*7+y*11)%13==0){const im=this.add.image(x*T+16,(y+1)*T,'q3-realm','bridge').setOrigin(.5,1).setDisplaySize(82,53).setDepth((y+1)*T-1);this.over['bridge'+x+'_'+y]=im;bridges++}
   if(junks<8&&c.t=='S'&&!c.road&&(x*19+y*23)%61==0){const im=this.add.image(x*T+16,(y+1)*T,'q3-realm','junks').setOrigin(.5,1).setDisplaySize(88,63).setDepth((y+1)*T-1);this.over['junk'+x+'_'+y]=im;this.realmMotifs.push({im,y:im.y,phase:x+y});junks++}}
  for(const tw of TOWNS){const im=settlement(this,tw,T);this.over['t'+tw.id]=im;if(tw.id=='kaifeng'&&(S.fallen||[]).includes('kaifeng')){im.setTint(0x8c8175);this.over['fall'+tw.id]=this.add.image(tw.x*T+32,(tw.y+2)*T,'q3-realm','ruins').setOrigin(.5,1).setDisplaySize(92,72).setDepth((tw.y+2)*T+1).setAlpha(.75)}const idx=TOWNS.indexOf(tw);if(S.towns.includes(idx)||tw.home)this.over['f'+tw.id]=this.add.image(tw.x*T+50,tw.y*T-6,'sp_flag').setOrigin(0,1).setDepth((tw.y+2)*T+2);
   const name=()=>{this.over['n'+tw.id]=this.add.image(tw.x*T+32,(tw.y+2)*T+2,nameTex(this,seatTitle(tw),tw.jin?'#f4c0b0':'#fff')).setOrigin(.5,0).setDepth(9e5).setScale(1/3)};
   if(Math.hypot(tw.x-S.hero.rx,tw.y-S.hero.ry)<22)name();else this.pendingArt.push(name)}
  GA.draw(this,T,this.over);
  for(const r of TR.ruinTiles()){this.over['r'+r.id]=this.add.image(r.x*T+16,(r.y+1)*T,'sp_ruin').setOrigin(.5,1).setDepth((r.y+1)*T).setAlpha(TR.explored(r.id)?.55:1)}
  {const fp=FT.place();if(fp&&!FT.fort().gone){this.over.fort=this.add.image(fp[0]*T+16,(fp[1]+1)*T,'outlaw-keep').setOrigin(.5,1).setDepth((fp[1]+1)*T);const off=bus.on('fortGone',()=>{this.over.fort&&this.over.fort.destroy()});this.events.once('shutdown',off)}}
  OP.place();OP.draw(this,T,this.over);RL.tag();
  // villages, nomad camps and landmarks (v0.99)
  for(const pl of RL.places()){const k='p'+pl.id;if(this.over[k])continue;this.over[k]=pl.k==='hamlet'?atlasPiece(this.add.image(pl.x*T+16,(pl.y+1)*T+2,'architecture-realmWard').setOrigin(.5,1).setDepth((pl.y+1)*T),'realmWard',0,39):this.add.image(pl.x*T+16,(pl.y+1)*T+2,'sp_'+RL.sprite(pl)).setOrigin(.5,1).setDepth((pl.y+1)*T);
   if(pl.k=='hamlet'&&(S.rpl||{})[pl.id]&&S.rpl[pl.id].pat)this.over['pf'+pl.id]=this.add.image(pl.x*T+30,pl.y*T+4,'sp_flag').setOrigin(0,1).setScale(.6).setDepth((pl.y+1)*T+1)}
  // enemy cities of the Xia and the north (Alvin): tinted by owner, our flag once held, darkened while in ruins
  for(const e of WAR.ECITIES){for(let y=e.y;y<e.y+2;y++)for(let x=e.x;x<e.x+2;x++){const c=rat(x,y);if(c)c.ecity=e.id}const st=WAR.state(e.id),o=WAR.owner(e);
   const im=settlement(this,e,T);if(!st.held&&st.sacked&&S.y*12+S.m-st.sacked<24){im.setTint(0x7a6a60);this.over['fallen'+e.id]=this.add.image(e.x*T+32,(e.y+2)*T,'q3-realm','ruins').setOrigin(.5,1).setDisplaySize(86,68).setDepth((e.y+2)*T+1).setAlpha(.7)}this.over['e'+e.id]=im;
   this.over['ef'+e.id]=this.add.image(e.x*T+50,e.y*T-6,'sp_flag').setOrigin(0,1).setDepth((e.y+2)*T+1).setTint(st.held?0xffffff:o=='xia'?0xe8e0c8:0x3a3a44);
   const name=()=>{this.over['en'+e.id]=this.add.image(e.x*T+32,(e.y+2)*T+2,nameTex(this,e.n,st.held?'#d8f0c0':'#f4c0b0')).setOrigin(.5,0).setDepth(9e5).setScale(1/3)};
   if(Math.hypot(e.x-S.hero.rx,e.y-S.hero.ry)<22)name();else this.pendingArt.push(name)}
  // borders of the neighbour states (v0.95): a dashed line in each state's colour, and its name across its land
  {const segs=[];const g={lineStyle:(w,c,a)=>{g.w=w;g.c=c;g.a=a},lineBetween:(x1,y1,x2,y2)=>segs.push([g.w,g.c,g.a,x1,y1,x2,y2])};const COL={xia:0xd8b060,liao:0x6a8ab0,jin:0x2a2a30,tubo:0x9a6ab0,dali:0x5aa070};
   const who=(x,y)=>{const r=this.chart.at(x,y);return r==='sea'||r==='liuqiu'?null:r==='song'?'':r};
   for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const a=who(x,y);if(a==null)continue;for(const[dx,dy]of[[1,0],[0,1]]){const b=who(x+dx,y+dy);if(b==null||a==b)continue;const r=a||b;const col=COL[a&&b?a:r]??0xffffff;for(const[w,cc,al]of[[8,0x2b1b14,.55],[4,col,1]]){g.lineStyle(w,cc,al);if(dx)g.lineBetween((x+1)*T,y*T+6,(x+1)*T,(y+1)*T-6);else g.lineBetween(x*T+6,(y+1)*T,(x+1)*T-6,(y+1)*T)}}}
   // v1.14 perf: the border lines are baked into 512px canvas tiles (a live Graphics with thousands of lines was rebuilt every frame)
   {const TS=512,sig=segs.length+':'+segs.reduce((h,q)=>(h*31+q[1]+q[3]*7+q[4]*13)>>>0,0),bk={};
    for(const q of segs){const i0=Math.floor((Math.min(q[3],q[5])-4)/TS),i1=Math.floor((Math.max(q[3],q[5])+4)/TS),j0=Math.floor((Math.min(q[4],q[6])-4)/TS),j1=Math.floor((Math.max(q[4],q[6])+4)/TS);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)(bk[i+'_'+j]=bk[i+'_'+j]||[]).push(q)}
    for(const id in bk)this.pendingArt.push(()=>{const k='rb_'+id;const[i,j]=id.split('_').map(Number);if(this.textures.exists(k)&&this.textures.get(k).customData&&this.textures.get(k).customData.sig==sig){}else{if(this.textures.exists(k))this.textures.remove(k);const ct=this.textures.createCanvas(k,TS,TS),c=ct.getContext();c.lineCap='butt';
      for(const q of bk[id]){c.lineWidth=q[0];c.strokeStyle='rgba('+(q[1]>>16&255)+','+(q[1]>>8&255)+','+(q[1]&255)+','+q[2]+')';c.beginPath();c.moveTo(q[3]-i*TS,q[4]-j*TS);c.lineTo(q[5]-i*TS,q[6]-j*TS);c.stroke()}ct.customData={sig};ct.refresh()}
     this.over['bd'+id]=this.add.image(i*TS,j*TS,k).setOrigin(0).setDepth(9e5-10)})}
   const countryNames=new Set();
   const LBL=[['WESTERN XIA',105.2,40.2,'#e8c880'],['LIAO',113.5,42.6,'#b8c8e0'],['JIN',121.6,42.9,'#f0b0a0'],['QINGTANG TRIBES',99.5,34.0,'#d0b8e0'],['DALI',103.8,24.6,'#b8e0b8'],['GREAT SONG',113.5,31.6,'#fff0c0']];
   for(const[t,lo,la,c]of LBL)this.pendingArt.push(()=>{const[px,py]=P(lo,la),realm=this.chart.at(Math.floor(px),Math.floor(py));if(countryNames.has(realm)||realm==='sea')return;countryNames.add(realm);this.over['lb'+t]=this.add.text(px*T,py*T,realm==='song'?'GREAT SONG':realmNames[realm].toUpperCase(),{fontFamily:'serif',fontSize:'44px',fontStyle:'bold',color:c,stroke:'#2b1b14',strokeThickness:6}).setOrigin(.5).setAlpha(.55).setDepth(9e5-9).setResolution(2)})}
  for(const p of frontierPosts().posts){
   const x=(p.x+.5)*T,y=(p.y+.5)*T;
   this.over['crossing-'+p.id]=this.add.text(x,y,p.kind==='Fort'?'城':p.kind==='Pass'?'關':'哨',{fontSize:'13px',color:'#ffdd89',backgroundColor:fortState(p)?.taken?'#245c3e':'#552711',padding:{x:3,y:2}}).setOrigin(.5).setDepth(900003).setResolution(2)
  }
  for(const L of LAIRS){if(S.lairs[L.id]||L.k!=='bandit')continue;this.over['l'+L.id]=this.add.image(L.x*T+16,(L.y+1)*T,'outlaw-camp').setOrigin(.5,1).setDepth((L.y+1)*T);
   // v1.17 (Alvin: no tiger-den marker on the realm map): every lair is named on the map, in red, like the towns
   this.over['ln'+L.id]=this.add.text(L.x*T+16,(L.y+1)*T+2,L.n.split(/ (of|at|in) the | of | at | in /)[0],{fontFamily:'Nunito',fontSize:'11px',fontStyle:'bold',color:'#ffb4a0',stroke:'#2b1b14',strokeThickness:3}).setOrigin(.5,0).setDepth(9e5).setResolution(3)}}
 drawArmies(time){
  {// bannered armies (v0.95; v1.22 squads): a few soldiers in ranks under the army's own flag, clickable.
   // An army in camp stands beside its tile, so it is never hidden under the hero or a town picture.
   this.armSpr=this.armSpr||new Map();const live=new Set();let camp=0;for(const a of (S.armies||[])){live.add(a.id);let s=this.armSpr.get(a.id);if(!s){s=new Squad(this,a);this.armSpr.set(a.id,s)}
    const mv=a.path.length>0,nx=mv?a.path[0][0]:a.x,ny=mv?a.path[0][1]:a.y,dx=nx-a.x,dy=ny-a.y;let px=a.x*T+16,py=a.y*T+28;
    let ci=-1;if(!mv){ci=camp;px-=72+camp*80;py+=8;camp++}
    s.sel=AS.isSel(a.id);
    s.place(a,px,py,dx,dy,mv,time,`${a.n.replace(' Banner','')} \u00d7${ARM.size(a)}${a.order.k=='siege'&&!mv?' (siege)':''}`);if(ci%2==1)s.txt.y-=16}
   for(const[id,s]of this.armSpr)if(!live.has(id)){s.destroy();this.armSpr.delete(id)}}
 }
 // v1.27: hired trade teams walk the map: the factor, a loaded cart and horse, and the escort behind
 drawTeams(time,moving){const T=32;this.tmSpr=this.tmSpr||new Map();const live=new Set();
  for(const t of TMS.teams()){const at=TMS.where(t,0);if(!at)continue;live.add(t.id);let s=this.tmSpr.get(t.id);const men=TMS.ESC[t.esc].men;
   if(!s||s.men!=men){if(s)this.killTeam(s);s={men,m:this.add.image(0,0,'c_horsemerch_down0').setOrigin(.5,1),h:this.add.image(0,0,'l_horse0').setOrigin(.5,1),c:this.add.image(0,0,'l_cart').setOrigin(.5,1),e:[],
     f:this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'9px',color:'#fff',backgroundColor:'rgba(32,82,52,.9)',padding:{x:2,y:1}}).setOrigin(.5,1).setResolution(3),
     flag:t.esc=='biaoju'?this.add.text(0,0,'鏢',{fontFamily:'Noto Serif SC',fontSize:'9px',color:'#7a1a10',backgroundColor:'#f0c040',padding:{x:1,y:0}}).setOrigin(0,1).setResolution(3):null};
    for(let i=0;i<men;i++)s.e.push(this.add.image(0,0,'c_escort_down0').setOrigin(.5,1));this.tmSpr.set(t.id,s)}
   const go=t.st=='go'&&moving,wt=t.st!='go'?(t.id%3-1)*10:0;const put=(img,back,kind,ox=0)=>{const p=TMS.where(t,back)||at;const px=p[0]*T+16+ox+wt,py=p[1]*T+28;const dx=p[2]||0,dy=p[3]||0;
     if(kind){const fr=face(kind,dx,dy,go,time+back*300);img.setTexture(fr.k).setFlipX(fr.flip)}else img.setFlipX(dx<0);img.setPosition(px,py).setDepth(py+1+(t.st!='go'?70:0));return[px,py,dx]};
   const[lx,ly]=put(s.m,0,'horsemerch');const[hx,hy,hd]=put(s.h,.35,null);const vertical=Math.abs(at[3])>Math.abs(at[2]);s.h.setTexture(vertical?(at[3]<0?'draft-up':'draft-down'):'draft-side');put(s.c,.6,null,0);{const ck=cartKey(t.cargo);const k=vertical?(at[3]<0?'wagon-up':'wagon-down'):ck&&this.textures.exists(ck)?ck:'l_cart';if(s.c.texture.key!=k)s.c.setTexture(k)}
   s.e.forEach((img,i)=>put(img,.85+i*.3,'escort',(i%2?5:-5)));if(s.flag){const p=s.e.length?s.e[0]:s.c;s.flag.setPosition(p.x+3,p.y-30).setDepth(p.depth+1)}
   s.f.setText(t.st=='off'?t.n+' (stood down)':t.st=='wait'?t.n+': waiting':(t.lbl||t.n)).setPosition(lx,ly-40).setDepth(9e5);s.x=lx;s.y=ly}
  for(const[id,s]of this.tmSpr)if(!live.has(id)){this.killTeam(s);this.tmSpr.delete(id)}}
 killTeam(s){for(const o of[s.m,s.h,s.c,s.f,s.flag,...s.e])if(o)o.destroy()}
 teamAt(wx,wy){if(!this.tmSpr)return null;for(const[id,s]of this.tmSpr)if(s.x!=null&&Math.abs(wx-s.x)<18&&wy<s.y+4&&wy>s.y-48)return TMS.teams().find(t=>t.id==id)||null;return null}
 // v1.31: Jin hosts (black flags) and Song court armies (red flags) on the march, clickable
 drawHosts(time){this.hostSpr=this.hostSpr||new Map();const live=new Set();for(const h of JH.live()){live.add(h.id);let q=this.hostSpr.get(h.id);
   if(!q){q=new Squad(this,{id:h.id,n:h.n,men:{}},9e5,h.side=='jin'?{kinds:['jinrider','jinfoot','jinchief','jinfoot','jinrider','jinfoot','jinrider','jinfoot'],n:8,col:'#1d1d1d',bg:'rgba(30,26,24,.92)'}:{kinds:['soldier'],n:6,col:'#c0302a',bg:'rgba(36,70,130,.92)'});this.hostSpr.set(h.id,q)}
   let px=h.x*T+16,py=h.y*T+28;if(h.doing=='siege'){px-=60;py+=14}else if(h.side=='song'&&h.doing!='march'){px+=60;py+=14}q.place({n:h.n,men:{}},px,py,h.dx,h.dy,h.doing=='march',time,`${h.side=='jin'?'Jin ':''}${h.n.replace(' Army','')} \u00d7${h.men.toLocaleString()}${h.doing=='siege'?' (siege)':h.doing=='mass'?(h.side=='song'?' (mustering)':' (gathering)'):''}`)}
  for(const[id,q]of this.hostSpr)if(!live.has(id)){q.destroy();this.hostSpr.delete(id)}}
 hostAt(wx,wy){if(!this.hostSpr)return null;for(const[id,q]of this.hostSpr)if(q.hit(wx,wy))return JH.live().find(h=>h.id==id)||null;return null}
 findHost(id){const h=JH.live().find(x=>x.id==id);if(!h)return;const cm=this.cameras.main;cm.stopFollow();cm.pan(h.x*32+16,h.y*32,600,'Sine.easeInOut')}
 armyAt(wx,wy){if(!this.armSpr)return null;for(const[id,q]of this.armSpr)if(q.hit(wx,wy))return(S.armies||[]).find(a=>a.id==id)||null;return null}
 findArmy(id,quiet){const q=this.armSpr&&this.armSpr.get(id);const a=(S.armies||[]).find(a=>a.id==id);if(!a)return;const cm=this.cameras.main;cm.stopFollow();cm.pan(q?q.box.x+q.box.w/2:a.x*T+16,q?q.box.y+q.box.h/2:a.y*T,500,'Sine.easeInOut');if(!quiet)ui.toast(`The ${a.n}: click the flag for orders.`)}
 markLair(){if(this.dead||!this.ring)return;const g=hero.goal;let L=g&&g.want=='lair'?LAIRS.find(l=>l.x==g.x&&l.y==g.y):null;if(!L&&S.path=='wu')L=LD.nearLair();if(L&&S.lairs[L.id])L=null;this.ring.setVisible(!!L);if(L)this.ring.setPosition(L.x*T+16,L.y*T+16-8)}
 realmAtmos(time,dt){const z=this.cameras.main.zoom||1,w=this.scale.width/z,h=this.scale.height/z,n=nightF(),kind=WX.now();this.realmNight.setSize(w,h).setAlpha(Math.min(.48,n*.42));const k=kind=='rain'?'sp_wx_rain':kind=='snow'?'sp_wx_snow':kind=='petals'?'sp_wx_petal':null;
  for(const m of this.realmMotifs||[])m.im.y=m.y+Math.sin(time/480+m.phase)*1.4;
  for(const p of this.realmWeather){const im=p.im;if(!k){im.setVisible(false);continue}if(im.texture.key!=k)im.setTexture(k);const speed=kind=='rain'?390:kind=='snow'?52:35;const sway=kind=='rain'?0:Math.sin(time/650+p.phase)*18;p.y=(p.y+speed*dt/Math.max(1,h))%1;p.x=(p.x+(kind=='rain'?70:8)*dt/Math.max(1,w))%1;im.setPosition(p.x*w+sway,p.y*h).setAlpha(kind=='rain'?.68:.72).setVisible(true)}
 }
 update(time,delta){if(this.dead)return;
  const walking=new Set();
  for(const p of aidRoads()){
   walking.add(p.id);
   let group=this.flightSpr.get(p.id);
   if(!group){
    group={people:[],sign:this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'11px',color:'#ffedbe',backgroundColor:'#442918ec',padding:{x:4,y:2}}).setOrigin(.5,1).setDepth(899998).setResolution(3)};
    this.flightSpr.set(p.id,group)
   }
   const [x,y]=flightPosition(p);
   if(this.watchFlight===p.id)this.cameras.main.centerOn(x*32+16,y*32+16);
   if(p.camp||p.cart||p.follow){
    const X=x*32+16,Y=y*32+16;
    group.sign.setPosition(X,Y-(p.follow?54:34)).setText(aidCaption(p));
    if(p.camp){
     if(!group.site){
      const g=group.site=this.add.graphics().setPosition(X,Y).setDepth(Y+12);
      g.fillStyle(0x4b351f,.35).fillEllipse(0,4,68,26);
      for(const j of [-1,1]){
       const x=j*15,y=j*5;
       g.fillStyle(0x69452b).fillTriangle(x-18,y+9,x,y-19,x+19,y+9);
       g.fillStyle(0xe5c492).fillTriangle(x-16,y+8,x,y-18,x+16,y+8);
       g.fillStyle(0x69452b).fillTriangle(x-6,y+8,x,y-8,x+6,y+8)
      }
     }
     continue
    }
    const [,,dx,dy]=flightPosition(p);
    if(p.cart){
     group.site??=this.add.image(X,Y,'l_cart');
     group.site.setTexture(dy?(dy<0?'wagon-up':'wagon-down'):'l_cart').setFlipX(dx<0).setPosition(X,Y).setDepth(Y+12)
    }
    const n=headcount(p);
    while(group.people.length>n)group.people.pop().destroy();
    for(let i=0;i<n;i++){
     const fr=face('soldier',dx,dy,ui.speed&&!ui.modalOpen,time+70*i);
     const m=group.people[i]??=this.add.image(0,0,fr.k).setOrigin(.5,1).setScale(.72);
     const side=i%2?17:-17,row=12*Math.floor(i/2);
     m.setTexture(fr.k).setFlipX(fr.flip).setPosition(X+side*dy-row*dx,Y+9-side*dx-row*dy).setDepth(Y+20)
    }
    continue
   }
   const total=roadCount(S.flight,p);
   group.sign.setVisible(total>0).setPosition(x*32+16,y*32-18).setText((p.back?'Returning ':'Refugees ')+total);
   while(group.people.length>p.n)group.people.pop().destroy();
   for(let i=0;i<p.n;i++){
    const key='folk'+i%3,[u,v,dx,dy]=flightPosition(p,i*.52);
    const fr=face(key,dx,dy,ui.speed&&!ui.modalOpen,time+84*i);
    const m=group.people[i]??=this.add.image(0,0,fr.k).setOrigin(.5,1);
    m.setTexture(fr.k).setFlipX(fr.flip).setPosition(u*32+16+dy*((p.id%2?6:-6)+(i%2?2:-2)),v*32+28-dx*((p.id%2?6:-6)+(i%2?2:-2))).setDepth(v*32+64)
   }
  }
  for(const [id,g] of this.flightSpr)if(!walking.has(id)){
   g.site?.destroy();g.sign.destroy();g.people.forEach(m=>m.destroy());this.flightSpr.delete(id);
   if(this.watchFlight===id)this.watchFlight=null
  }
  // Build distant labels and border tiles within a small per-frame budget.
  const limit=performance.now()+2;
  while(this.pendingArt.length&&performance.now()<limit)this.pendingArt.shift()();
  const dt=Math.min(.1,delta/1000);this.realmAtmos(time,dt);{const cm=this.cameras.main,v=cm.worldView,near={x:(v.x+v.width/2)/32,y:(v.y+v.height/2)/32,r:Math.hypot(v.width,v.height)/64+5};realmStep(3,near);if(realmDirty()&&time-(this._fl||0)>(realmNearDone(near)?24:16)){this._fl=time;realmFlush(1)}/* v1.28: one 512px tile upload per call, spread over frames */}
  if(!ui.speed&&!ui.modalOpen){SV.draw(this,time,false);this.drawArmies(time);this.drawHosts(time);this.drawTeams(time,false);return}
  const k=this.keys;if(!hero.path.length&&!ui.modalOpen){const mx=(k.D.isDown||k.RIGHT.isDown)-(k.A.isDown||k.LEFT.isDown),my=(k.S.isDown||k.DOWN.isDown)-(k.W.isDown||k.UP.isDown);if(mx||my){this.watchFlight=null;const nx=S.hero.rx+(mx||0),ny=S.hero.ry+(mx?0:my);if(passable(nx,ny)||(rat(nx,ny)&&rat(nx,ny).lair)){hero.path=[[nx,ny]];hero.k=0;hero.nudge=1;if(hero.goal)hero.held=1;this.cameras.main.startFollow(this.heroC,true,.12,.12)}}}
  {const L=(S.leads||[]).filter(l=>l.kind!='market').concat(TR.maps().map(id=>TR.RUINS.find(r=>r.id==id)).filter(r=>r&&r.x!=null)),k=L.map(l=>l.id).join(',');if(k!==this.leadKey){this.leadKey=k;(this.leadSpr||[]).forEach(s=>s.destroy());this.leadSpr=L.map(l=>this.add.image(l.x*T+16,(l.y+1)*T-2,'q_lead0').setOrigin(.5,1).setDepth((l.y+1)*T+5))}
   const f=Math.floor(time/500)%2;for(const s of this.leadSpr)s.setTexture('q_lead'+f)}
  {this.cvSpr=this.cvSpr||new Map();const live=new Set();for(const c of (S.convoys||[])){if(c.sup&&!c.water)continue;live.add(c.id);let s=this.cvSpr.get(c.id);if(!s){s={m:this.add.image(0,0,'c_horsemerch_down0').setOrigin(.5,1),h:this.add.image(0,0,'l_horse0').setOrigin(.5,1),f:this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'9px',color:'#fff',backgroundColor:'rgba(122,40,24,.85)',padding:{x:2,y:1}}).setOrigin(.5,1).setResolution(3)};this.cvSpr.set(c.id,s)}
    const[x,y,dx,dy]=CV.where(c),px=x*T+16,py=y*T+28;if(c.water){s.m.setVisible(false);s.h.setTexture(c.boat=='junk'?'sp_junk':'sp_boat').setScale(c.boat=='junk'?1:1.6).setFlipX(dx<0).setPosition(px,py+Math.sin(time/300+c.id)*1.5).setDepth(py);s.f.setText(c.lbl||(c.st=='out'?'to '+TOWNS.find(t=>t.id==c.to).n:'home')).setPosition(px,py-(c.boat=='junk'?38:26)).setDepth(9e5);continue}const fr=face('horsemerch',dx,dy,true,time);s.m.setTexture(fr.k).setFlipX(fr.flip).setPosition(px+(dx<0?6:-6),py).setDepth(py+1);s.h.setTexture(Math.abs(dy)>Math.abs(dx)?dy<0?'draft-up':'draft-down':'draft-side').setFlipX(dx<0).setPosition(px+(dx<0?-8:8),py).setDepth(py);s.f.setText(c.lbl||(c.st=='out'?'to '+TOWNS.find(t=>t.id==c.to).n:'home')).setPosition(px,py-40).setDepth(9e5)}
   for(const[id,s]of this.cvSpr)if(!live.has(id)){s.m.destroy();s.h.destroy();s.f.destroy();this.cvSpr.delete(id)}}
  SV.draw(this,time,true);
  this.drawArmies(time);this.drawHosts(time);this.drawTeams(time,true);
  {// traffic between towns
   const[hx2,hy2]=heroPos();if(ui.speed&&!ui.modalOpen)TF.update(dt*Math.min(2,ui.speed),hx2,hy2);this.tfSpr=this.tfSpr||new Map();const seen=new Set();
   for(const m of TF.movers){seen.add(m.id);let g=this.tfSpr.get(m.id);const K=TF.KIND[m.k];
    if(!g){g={ppl:K.who.map(k=>this.add.image(0,0,'c_'+k+'_down0').setOrigin(.5,1)),hs:K.who.map((k,i)=>K.horse.includes(i)?this.add.image(0,0,'l_horse0').setOrigin(.5,1).setTint(m.k=='foreign'?(m.xia?0xe8d8b8:0x8a909c):0xffffff):null),cart:K.cart?this.add.image(0,0,'l_cart').setOrigin(.5,1):null,
      f:m.label?this.add.text(0,0,m.label,{fontFamily:'Nunito',fontSize:'9px',color:'#fff',backgroundColor:K.col+'d0',padding:{x:2,y:1}}).setOrigin(.5,1).setResolution(3):null};
     if(m.k=='foreign')g.ppl.forEach(p=>p.setData('k',m.xia?'xiarider':'jinrider'));this.tfSpr.set(m.id,g)}
    const[x,y,dx,dy]=TF.where(m);const L=Math.hypot(dx,dy)||1;g.ppl.forEach((p,i)=>{const k=p.getData('k')||K.who[i];const px=(x-dx/L*i*(m.k==='envoy'?1.25:.45))*T+16,py=(y-dy/L*i*(m.k==='envoy'?1.25:.45))*T+28;const fr=face(k,dx,dy,!m.robbed,time+i*80+m.id*37);
     const mounted=!!g.hs[i];
     if(mounted&&m.k!=='merchant'){
      g.hs[i].setVisible(false);
      ride(p,k,Math.round(px),Math.round(py),dx,dy,!m.robbed,time+i*80).setAlpha(m.robbed?.5:1);
      return
     }
     p.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(px),Math.round(py)-(mounted?9:0)).setDepth(py+1).setAlpha(m.robbed?.5:1);if(mounted)g.hs[i].setPosition(Math.round(px),Math.round(py)+4).setFlipX(dx<0).setDepth(py).setTexture(Math.abs(dy)>Math.abs(dx)?dy<0?'draft-up':'draft-down':'draft-side')});
    if(g.cart){const px=(x-dx/L*.9)*T+16,py=(y-dy/L*.9)*T+30;g.cart.setTexture(Math.abs(dy)>Math.abs(dx)?dy<0?'wagon-up':'wagon-down':'l_cart').setPosition(px,py).setFlipX(dx<0).setDepth(py)}
    if(g.f){g.f.setPosition(x*T+16,y*T-16).setDepth(9e5-1).setText(m.robbed?'Robbed!':m.label)}}
   for(const[id,g]of this.tfSpr)if(!seen.has(id)){g.ppl.forEach(p=>p.destroy());g.hs.forEach(h=>h&&h.destroy());g.cart&&g.cart.destroy();g.f&&g.f.destroy();this.tfSpr.delete(id)}}
  if(hero.goal)this.dest.setPosition(hero.goal.x*T,hero.goal.y*T).setVisible(true);else if(!hero.path.length)this.dest.setVisible(false);
  const[hx,hy]=heroPos();const px=hx*T+16,py=hy*T+28;this.heroC.setPosition(Math.round(px),Math.round(py)).setDepth(py+70);if(!this.train){this.train=new CT.Train(this);this.events.once('shutdown',()=>{this.train=null})}this.train.sync(CT.shown());this.train.update(px,py,time,hero.path.length>0);{const m=S.jinMarch;if(m&&!this.jinC){this.jinC=[0,1,2,3,4,5].map(i=>this.add.image(0,0,i<4?'c_jinrider_down0':'c_jinfoot_down0').setOrigin(.5,1));this.jinH=[0,1,2,3].map(()=>this.add.image(0,0,'l_horse0').setOrigin(.5,1).setTint(0x8a909c));this.jinF=this.add.text(0,0,'Jin army',{fontFamily:'monospace',fontSize:'11px',color:'#fff',backgroundColor:'#2a1a1acc',padding:{x:3,y:1}}).setOrigin(.5,1)}
 if(!m&&this.jinC){this.jinC.forEach(c=>c.destroy());this.jinH.forEach(c=>c.destroy());this.jinF.destroy();this.jinC=null}
 if(m&&this.jinC){const hm=TOWNS.find(t=>t.home);const g=hm.gate||[hm.x,hm.y+1];const f=Math.max(0,Math.min(1,1-m.t/m.T));const sx=g[0]+2,sy=g[1]-16;const x=(sx+(g[0]-sx)*f)*T+16,y=(sy+(g[1]-sy)*f)*T+28;
  this.jinC.forEach((c,i)=>{const px=x+(i%2?13:-13),py=y-Math.floor(i/2)*21;if(i<4){this.jinH[i].setVisible(false);ride(c,'jin',px,py,-2,16,true,time+i*90).setDepth(py+61)}else c.setTexture(face('jinfoot',-2,16,true,time+i*90).k).setPosition(px,py).setDepth(py+61)});this.jinF.setPosition(x,y-56).setDepth(y+80)}}{const nx=hero.path[0];const fr=face(heroKey(S),nx?nx[0]-S.hero.rx:0,nx?nx[1]-S.hero.ry:1,hero.path.length>0,time);this.heroS.setTexture(fr.k).setFlipX(fr.flip)}
  const nmen=RM_armed();const nf=nmen?Math.min(3,1+Math.floor(nmen/20)):0;if(!this.sqTxt)this.sqTxt=this.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'10px',fontStyle:'bold',color:'#fff4d8',backgroundColor:'rgba(122,40,24,.9)',padding:{x:3,y:1}}).setOrigin(.5,1).setResolution(3).setDepth(9e5);this.sqTxt.setVisible(nmen>0).setText('\u00d7'+nmen).setPosition(Math.round(px-18*(hero.dir||1)),Math.round(py-44));this.follow.forEach((f,i)=>{f.setVisible(i<nf);f.setPosition(Math.round(px-(i+1)*9*(hero.dir||1)),Math.round(py-2+(i%2)*4)).setDepth(py);{const fr=face('soldier',hero.path.length?hero.path[0][0]-S.hero.rx:hero.dir||1,hero.path.length?hero.path[0][1]-S.hero.ry:0,hero.path.length>0,time+i*70);f.setTexture(fr.k).setFlipX(fr.flip)}});
  for(const[b,s]of this.bandSpr)if(!bands.includes(b)){if(s.mount)s.mount.destroy();if(s.pk)s.pk.forEach(q=>q.destroy());s.destroy();this.bandSpr.delete(b)}
  for(const b of bands){let s=this.bandSpr.get(b);if(!s){const BZ=['wolf','tiger','boar','bear'].includes(b.k);s=this.add.image(0,0,b.k=='xia'||b.k=='xiap'?'c_xiarider_downi':b.k=='jinp'?'c_jinrider_downi':BZ?'bz_'+b.k+'0':'sp_'+b.k).setOrigin(.5,1);if(BZ){s.setScale(.6);s.pk=[];for(let i=1;i<(b.pack||1);i++)s.pk.push(this.add.image(0,0,'bz_'+b.k+'0').setOrigin(.5,1).setScale(.5))}this.bandSpr.set(b,s);if(['jin','xia','jinp','xiap'].includes(b.k)){s.mount=this.add.image(0,0,'l_horse0').setOrigin(.5,1).setScale(1.1).setTint(b.k[0]=='x'?0xe8d8b8:0x8a909c)}}const ppl={jin:'jinrider',xia:'xiarider',jinp:'jinrider',xiap:'xiarider',bandit:'bandit'}[b.k];if(ppl){const fr=face(ppl,b.tx-b.x,b.ty-b.y,true,time);s.setTexture(fr.k).setFlipX(fr.flip)}const x=(b.x+(b.tx-b.x)*b.t)*T+16,y=(b.y+(b.ty-b.y)*b.t)*T+28;s.setPosition(Math.round(x),Math.round(y)-(s.mount?9:0)).setDepth(y+1);if(s.mount){s.mount.setVisible(false);ride(s,ppl,Math.round(x),Math.round(y),b.tx-b.x,b.ty-b.y,b.tx!==b.x||b.ty!==b.y,time)}if(!ppl)s.setFlipX((b.dir||1)<0);if(s.pk){const mv=b.tx!=b.x||b.ty!=b.y;const fr=mv?Math.floor(time/140)%4:5;const axial=Math.abs(b.ty-b.y)>Math.abs(b.tx-b.x)?b.ty<b.y?8:6:0;
  s.setTexture('bz_'+b.k+(axial?axial+fr%2:fr));s.pk.forEach((q,i)=>{const ox=-(b.dir||1)*(14+i*12),oy=(i%2?7:-5);q.setTexture('bz_'+b.k+(axial?axial+(fr+i)%2:mv?(Math.floor(time/140)+i+1)%4:5)).setFlipX((b.dir||1)<0).setPosition(Math.round(x+ox),Math.round(y+oy)).setDepth(y+oy)})}}}
}
