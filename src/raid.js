import {SFX} from './audio.js';
import * as FX from './fightfx.js';
// raid.js: bandits come in person. They march in from the edge of the map, go for your stores and houses,
// cut down anyone they catch, and run off with what they carry. Villagers flee indoors; yamen soldiers and
// escorts pour out of the yamen; the hero fights anyone who comes within reach.
import {S,log,bus} from './state.js';
import {T} from './art.js';
import {face} from './chars.js';
import {W,H,at,blds,done,takeGood,totals,bld} from './town.js';
import {lv,grow} from './quests.js';
import * as MA from './martial.js';
import * as ARM from './armies.js';
import * as VET from './veterans.js';

const SLASH=(()=>{const c=document.createElement('canvas');c.width=22;c.height=22;const x=c.getContext('2d');x.strokeStyle='#ffffff';x.lineWidth=2;x.beginPath();x.arc(11,11,8,-2.4,.2);x.stroke();x.strokeStyle='rgba(255,230,160,.8)';x.lineWidth=1;x.beginPath();x.arc(11,11,6,-2.2,0);x.stroke();return c})();
export function raidTextures(add){add('fx_slash',SLASH);FX.fightTextures(add);const g=document.createElement('canvas');g.width=g.height=48;const x=g.getContext('2d');const gr=x.createRadialGradient(24,24,1,24,24,24);gr.addColorStop(0,'rgba(255,200,110,.9)');gr.addColorStop(.35,'rgba(255,140,60,.35)');gr.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=gr;x.fillRect(0,0,48,48);add('fx_glow',g)}

export class Raid{
 constructor(sc,en){this.sc=sc;this.en=en;this.t=0;this.units=[];this.kills=0;this.lost=0;this.stolen={};this.dead=[];this.over=false;this.heroCD=0;this.heroHP=100;
  // where they come from: the end of a road at the map edge
  const ends=[];for(let x=1;x<W-1;x++){if(at(x,1)&&at(x,1).road)ends.push([x,0]);if(at(x,H-2)&&at(x,H-2).road)ends.push([x,H-1])}for(let y=1;y<H-1;y++){if(at(1,y)&&at(1,y).road)ends.push([0,y]);if(at(W-2,y)&&at(W-2,y).road)ends.push([W-1,y])}
  const north=ends.filter(q=>q[1]==0);const e=en.k=='jin'?(north.length?north[0]:[Math.floor(W/2),0]):ends.length?ends[Math.floor(Math.random()*ends.length)]:[0,14];this.edge=[e[0]*T+16,e[1]*T+24];
  const dir=e[0]==0?'west':e[0]==W-1?'east':e[1]==0?'north':'south';
  this.jin=en.k=='jin';if(this.jin){// the Jin come from the north road in a column: riders in front, foot behind, a banner bearer
   // cavalry first: two in three ride, horse archers loose arrows on the move, lancers charge home
   const n=Math.max(10,Math.min(22,Math.round(en.str/30)));for(let i=0;i<n;i++){const rider=i<n*2/3;this.spawn(i==0?'jinchief':rider?'jinrider':'jinfoot',this.edge[0]+(i%4-1.5)*16,this.edge[1]+Math.floor(i/4)*14*(e[1]==0?-1:1),{hp:rider?75:55,dmg:rider?11:9,spd:rider?86:46,bow:rider&&i%2==1})}}
  else if(en.k=='xia'){// Tangut riders: light horse archers with a few foot behind
   const n=Math.max(8,Math.min(18,Math.round(en.str/8)));for(let i=0;i<n;i++){const rider=i<n*3/4;this.spawn(rider?'xiarider':'xiafoot',this.edge[0]+(i%4-1.5)*16,this.edge[1]+Math.floor(i/4)*14,{hp:rider?60:45,dmg:rider?9:8,spd:rider?92:46,bow:rider&&i%3!=0})}}
  else{const n=Math.max(4,Math.min(12,Math.round(en.str/7)));for(let i=0;i<n;i++)this.spawn('bandit',this.edge[0]+(Math.random()-.5)*50,this.edge[1]+(Math.random()-.5)*50,{hp:30+en.str/4,dmg:6+en.str/12,spd:44+Math.random()*10})}
  // defenders: yamen soldiers and escorts muster at the yamen gate
  const ym=blds().find(b=>b.k=='yamen');const gx=ym?(ym.x+ym.w/2)*T:24*T,gy=ym?(ym.y+ym.h)*T+24:15*T;const P=S.party;
  if(this.jin)this.turnOut(gx,gy);else{
  const ns=Math.min(10,Math.ceil((P.yamen||0)/5)),ne=Math.min(6,Math.ceil((P.biaoju||0)/5)),na=Math.min(8,Math.ceil((P.army||0)/10))+(en.k=='jin'?Math.min(8,blds().filter(b=>b.k=='garrison').length*3):0);
  for(let i=0;i<ns;i++)this.spawn('soldier',gx+(i%5-2)*14,gy+Math.floor(i/5)*12,{hp:40,dmg:7,spd:52,side:1,per:5,pool:'yamen'});
  for(let i=0;i<ne;i++)this.spawn('escort',gx+(i%3-1)*14,gy+20+Math.floor(i/3)*12,{hp:55,dmg:10,spd:56,side:1,per:5,pool:'biaoju'});
  for(let i=0;i<na;i++)this.spawn('soldier',gx+(i%4-1.5)*14,gy+40+Math.floor(i/4)*12,{hp:50,dmg:9,spd:50,side:1,per:10,pool:'army'});}
  // your own horse: every five horses in stores puts one of your soldiers in the saddle against raiders
  const nh=Math.min(6,Math.floor((totals().horse||0)/5));for(let i=0;i<nh;i++)this.spawn('soldier',gx+(i%3-1)*18,gy-24-Math.floor(i/3)*14,{hp:60,dmg:11,spd:84,side:1,mount:1});
  sc.life&&sc.life.panic();SFX.drum(this.jin?5:3);if(this.jin){log(`The Jin are here! Their column comes down the ${dir} road. Drums beat from the walls.`);bus.emit('toast','The Jin attack! Lead your men.')}else{log(`Bandits come down the ${dir} road. The people flee indoors.`);bus.emit('toast',`Bandits raid from the ${dir}! Fight them off.`)}}
 // v1.24 (Alvin): when the Jin attack, the yamen, the escort agency, the garrison and the martial school send out ALL
 // their men, and banners camped at home march out too. Up to 12 figures stand for each group; each figure is worth
 // its share of the men, and a fallen figure costs that many.
 turnOut(gx,gy){const P=S.party;let slot=0;const put=(k,o)=>{const c=slot%8,r=Math.floor(slot/8);slot++;this.spawn(k,gx+(c-3.5)*15+(r%2?7:0),gy+r*12,{side:1,...o})};const said=[];
  const group=(men,name,k,o,cap=12)=>{men=Math.floor(men||0);if(men<1)return;const n=Math.min(cap,men),base=Math.floor(men/n),extra=men%n;for(let i=0;i<n;i++)put(typeof k=='function'?k(i):k,{...o,per:base+(i<extra?1:0)});said.push(men+' '+name)};
  group(P.yamen,'yamen soldiers','soldier',{hp:40,dmg:7,spd:52,pool:'yamen'});
  group(P.biaoju,'escort guards','escort',{hp:55,dmg:10,spd:56,pool:'biaoju'});
  group(P.army,'garrison regulars','soldier',{hp:50,dmg:9,spd:50,pool:'army'});
  group(P.merc,'mercenaries','soldier',{hp:55,dmg:10,spd:52,pool:'merc'});
  group(P.priv,'household retainers','soldier',{hp:45,dmg:8,spd:52,pool:'priv'});
  {const gar=Math.min(8,blds().filter(b=>b.k=='garrison'&&done(b)).length*3);for(let i=0;i<gar;i++)put('soldier',{hp:50,dmg:9,spd:50})}
  {const G=MA.homeGrads();if(G.length){const n=Math.min(12,G.length),base=Math.floor(G.length/n),extra=G.length%n;for(let i=0;i<n;i++){const g=G[i];put(g.k||'disciple',{hp:60+g.sk*8,dmg:10+g.sk*2,spd:60,pool:'disc',per:base+(i<extra?1:0)})}said.push(G.length+' school graduates')}}
  group(MA.trainees(),'trainees','disciple2',{hp:40,dmg:7,spd:58,pool:'trainee'},6);
  for(const a of ARM.list().filter(ARM.atHome))group(ARM.size(a),'men of the '+a.n,'soldier',{hp:52,dmg:10,spd:50,pool:'ban:'+a.id});
  if(said.length)log('Every man turns out against the Jin: '+said.join(', ')+'.')}
 lose(pool,n){if(pool=='disc'){const G=MA.homeGrads();const ids=G.slice(-n).map(g=>g.id);const dead=MA.killGrads(ids);if(dead.length)(this.fallen=this.fallen||[]).push(...dead)}
  else if(pool=='trainee'){for(let i=0;i<n;i++)MA.loseTrainee()}else if(pool.startsWith('ban:'))ARM.loseMen(pool.slice(4),n);else S.party[pool]=Math.max(0,(S.party[pool]||0)-n)}
 spawn(k,x,y,o){const img=this.sc.add.image(x,y,'c_'+k+'_downi').setOrigin(.5,1);const mount=(o.mount||k=='jinrider'||k=='jinchief'||k=='xiarider')?this.sc.add.image(x,y,'l_horse0').setOrigin(.5,1).setScale(1.15).setTint(o.mount?0xb07848:k=='xiarider'?0xe8d8b8:0x8a909c):null;const bar=this.sc.add.rectangle(x,y-41,18,3,o.side?0x4f9a52:0xc2412d).setOrigin(.5).setDepth(9e5);
  const vm=o.side==1&&o.pool?(o.pool.startsWith('ban:')?VET.mult((ARM.list().find(b=>b.id==o.pool.slice(4))||{}).xp):VET.POOLS.includes(o.pool)?VET.vm(o.pool):1):1;o.hp=Math.round(o.hp*vm);o.dmg=o.dmg*vm;
  this.units.push({k,x,y,img,mount,bar,bow:o.bow,charge:mount?1:0,hp:o.hp,max:o.hp,dmg:o.dmg,spd:o.spd,side:o.side||0,cd:Math.random()*.6,carry:0,state:'in',per:o.per,pool:o.pool,tx:x,ty:y})}
 shoot(u,f){const sc=this.sc;const sx=u.x,sy=u.y-26,tx=f.x,ty=f.y-20;SFX.bow&&SFX.bow();const ar=sc.add.rectangle(sx,sy,8,1,0xe8e0c8).setDepth(9e5).setRotation(Math.atan2(ty-sy,tx-sx));
  sc.tweens.add({targets:ar,x:tx,y:ty,duration:Math.max(150,Math.hypot(tx-sx,ty-sy)*2.4),onComplete:()=>{ar.destroy();if(f.hp>0&&Math.hypot(f.x-tx,f.y-20-ty)<30)this.hit(f,u.dmg*.6,u)}})}
 foes(u){return this.units.filter(v=>v.hp>0&&v.side!=u.side)}
 num(v,dmg){const t=this.sc.add.text(v.x+(Math.random()-.5)*8,v.y-39,''+Math.round(dmg),{fontFamily:'monospace',fontSize:'10px',color:'#ffe0c0',stroke:'#3a1408',strokeThickness:3}).setOrigin(.5).setDepth(9e5+2);this.sc.tweens.add({targets:t,y:t.y-14,alpha:0,duration:650,onComplete:()=>t.destroy()})}
 nearest(u,list){let b=null,bd=1e9;for(const v of list){const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<bd){bd=d;b=v}}return[b,bd]}
 hit(v,dmg,from){if(v.hp>dmg*1.5&&!from.hero&&Math.random()<(v.side==1?.2:.12)&&FX.posedKind(v.k)){FX.block(this.sc,v,from);SFX.clash();return}v.hp-=dmg;SFX.clash();v.img.setTintFill(0xffffff);this.sc.time.delayedCall(45,()=>{if(v.img&&v.img.active){v.img.setTint(0xff8a7a);this.sc.time.delayedCall(110,()=>v.img&&v.img.active&&v.img.clearTint())}});FX.recoil(this.sc,v,from);if(from.hero||v.hp<=0)this.num(v,dmg);const s=this.sc.add.image((v.x+from.x)/2,v.y-18,'fx_slash').setDepth(9e5).setFlipX(from.x>v.x);this.sc.tweens.add({targets:s,alpha:0,duration:220,onComplete:()=>s.destroy()});
  if(v.hp<=0){v.bar.destroy();const hadMount=!!v.mount;if(v.mount){const m=v.mount;this.sc.tweens.add({targets:m,alpha:0,x:m.x+(Math.random()<.5?-40:40),duration:900,onComplete:()=>m.destroy()});v.mount=null}v.dying=1;const dir=v.x<from.x?-1:1;this.sc.tweens.add({targets:v.img,x:v.img.x+dir*8,y:v.y-6,angle:dir*20,duration:160,ease:'Quad.easeOut',onComplete:()=>{this.sc.tweens.add({targets:v.img,y:v.y+2,angle:dir*90,duration:240,ease:'Quad.easeIn',onComplete:()=>{FX.dust(this.sc,v.img.x,v.y+2,6);this.sc.tweens.add({targets:v.img,alpha:0,duration:700,delay:900,onComplete:()=>v.img.destroy()})}})}});
   if(v.side==0){this.kills++;if(v.carry)for(const g in v.loot||{})this.stolen[g]=(this.stolen[g]||0)-v.loot[g]}else{this.lost++;if(v.pool)this.lose(v.pool,v.per);if(hadMount&&!v.pool)takeGood('horse',1)}}}
 target(u){// bandits go for the richest building: stores first, then houses
  const st=blds().filter(b=>done(b)&&(b.k=='yard'||b.k=='warehouse'||b.k=='yamen'||b.k=='market'||b.k=='house'));if(!st.length)return null;let best=null,bd=1e9;for(const b of st){const cx=(b.x+b.w/2)*T,cy=(b.y+b.h)*T+6;const w=b.k=='house'?1.6:1;const d=Math.hypot(cx-u.x,cy-u.y)*w;if(d<bd){bd=d;best={b,x:cx,y:cy}}}return best}
 update(dt,time,hero){if(this.over)return;this.t+=dt;const live=this.units.filter(u=>u.hp>0);
  // who is fighting whom: each fighter keeps a foe, and spreads to foes with fewer attackers so the melee forms rings, not a heap
  const eng=new Map();for(const u of live)if(u.foe&&u.foe.hp>0)eng.set(u.foe,(eng.get(u.foe)||0)+1);
  for(const u of live){u.cd-=dt;let mx=0,my=0;const foes=this.foes(u);let f=null,fd=1e9;
   if(u.foe&&(u.foe.hp<=0||!foes.includes(u.foe)))u.foe=null;
   if(u.foe){f=u.foe;fd=Math.hypot(f.x-u.x,f.y-u.y);if(fd>90&&(u.rt=(u.rt||0)-dt)<=0){eng.set(f,(eng.get(f)||1)-1);u.foe=null;f=null}}
   if(!u.foe){let best=null,bs=1e9;for(const o of foes){const d=Math.hypot(o.x-u.x,o.y-u.y),n=eng.get(o)||0;const sc=d+n*n*40;if(sc<bs){bs=sc;best=o}}if(best){u.foe=best;u.rt=1.5;eng.set(best,(eng.get(best)||0)+1);f=best;fd=Math.hypot(f.x-u.x,f.y-u.y);
     // take a place round the foe on the side we came from, fanned out from the others already there
     const n=eng.get(best)-1;u.slotA=Math.atan2((u.y-best.y)*2,u.x-best.x)+(n%2?1:-1)*Math.ceil(n/2)*.95}}
   // the hero counts as a defender
   if(u.side==0&&this.heroHP>0){const hd=Math.hypot(hero.x-u.x,hero.y-u.y);if(hd<fd){f={x:hero.x,y:hero.y,hero:1};fd=hd}}
   if(u.side==0&&u.state=='flee'){mx=this.edge[0]-u.x;my=this.edge[1]-u.y;if(Math.hypot(mx,my)<20){u.hp=0;u.img.destroy();u.bar.destroy();if(u.mount){u.mount.destroy();u.mount=null}u.gone=1;continue}}
   else if(f&&fd<24){// in reach: hold the ring place and strike
    if(u.slotA==null)u.slotA=Math.atan2((u.y-f.y)*2,u.x-f.x);mx=(f.x+Math.cos(u.slotA)*17-u.x)*.6;my=(f.y+Math.sin(u.slotA)*8-u.y)*.6;if(u.cd<=0){u.cd=.8+Math.random()*.3;FX.swing(this.sc,u,f,u.k);if(f.hero){this.heroHP-=u.dmg*.6;this.sc.heroS.setTint(0xff7a6a);FX.recoil(this.sc,Object.assign(this.sc.heroFX||(this.sc.heroFX={}),{x:hero.x,y:hero.y}),u);this.sc.time.delayedCall(90,()=>this.sc.heroS.clearTint());if(this.heroHP<=0){const ym=blds().find(b=>b.k=='yamen');if(ym){hero.x=(ym.x+ym.w/2)*T;hero.y=(ym.y+ym.h)*T+20}log('You are struck down and carried to the yamen.');bus.emit('heroDown');bus.emit('toast','You are wounded! The fight goes on without you.')}}else{this.hit(f,u.dmg*(u.charge?2.2:1),u);if(u.charge){u.charge=0;SFX.thud&&SFX.thud()}}}}
   else if(f&&u.bow&&fd<130&&!f.hero&&u.cd<=0){u.cd=1.3+Math.random()*.5;this.shoot(u,f);mx=f.x-u.x;my=f.y-u.y}
   else if(f&&(u.side==1||fd<(u.mount?110:70))){// close in on a free spot around the foe, so fighters ring the enemy instead of piling up
    if(u.slotA==null)u.slotA=Math.atan2((u.y-f.y)*2,u.x-f.x);const R=fd<70?17:0;mx=f.x+Math.cos(u.slotA)*R-u.x;my=f.y+Math.sin(u.slotA)*R*.5-u.y}
   else if(u.side==0){// go loot
    if(!u.goal||u.goal.b&&!bld(u.goal.b.id))u.goal=this.target(u);if(u.goal){mx=u.goal.x-u.x;my=u.goal.y-u.y;if(Math.hypot(mx,my)<16){mx=my=0;u.lt=(u.lt||0)+dt;
     if(u.lt>1.2){u.lt=0;const t=totals();const gs=Object.keys(t).filter(g=>t[g]>0);if(gs.length&&u.carry<6){const g=gs[Math.floor(Math.random()*gs.length)];if(takeGood(g,1,false,'Stolen by raiders')){u.carry++;u.loot=u.loot||{};u.loot[g]=(u.loot[g]||0)+1;this.stolen[g]=(this.stolen[g]||0)+1}}else u.carry=6;
      if(u.goal.b.k=='house'&&u.goal.b.p>0&&Math.random()<.25){u.goal.b.p=Math.max(0,u.goal.b.p-1);this.dead.push(1)}if(u.carry>=6)u.state='flee'}}}}
   // keep a little room between comrades
   for(const o of live){if(o===u)continue;const lim=o.side==u.side?19:14;const ex=u.x-o.x,ey=(u.y-o.y)*1.8,ed=Math.hypot(ex,ey);if(ed<.01){mx+=Math.random()-.5;continue}if(ed<lim){const k=(lim-ed)/lim;mx+=ex/ed*14*k;my+=ey/ed*7*k}}
   const d=Math.hypot(mx,my);if(d>1){const v=Math.min(d,u.spd*dt*(u.carry?.8:1));u.x+=mx/d*v;u.y+=my/d*v}
   const fr=FX.frame(u,u.k,time)||face(u.k,mx,my,d>1&&!u.atk,time+u.x);const[ox,oy,oa]=FX.offset(u,time);u.img.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(u.x+ox),Math.round(u.y+oy)-(u.mount?9:0)).setAngle(u.mount?oa*.4:oa).setDepth(u.y+1);if(u.mount){u.mount.setPosition(Math.round(u.x+ox*.6),Math.round(u.y+oy*.6)+4).setFlipX(mx<0).setDepth(u.y).setTexture('l_horse'+(d>1?Math.floor(time/200)%2:0))}u.bar.setPosition(Math.round(u.x),Math.round(u.y-50)).setScale(Math.max(0,u.hp/u.max),1)}
  if(!this.hbar){this.hbg=this.sc.add.rectangle(0,0,26,4,0x000000,.5).setDepth(9e5);this.hbar=this.sc.add.rectangle(0,0,24,2,0x4fc0ff).setOrigin(0,.5).setDepth(9e5+1)}
  this.hbg.setPosition(Math.round(hero.x),Math.round(hero.y-56));this.hbar.setPosition(Math.round(hero.x-12),Math.round(hero.y-56)).setScale(Math.max(0,this.heroHP/100),1);
  // the hero strikes anyone in reach
  this.heroCD-=dt;if(this.heroHP>0&&this.heroCD<=0){const bs=this.units.filter(u=>u.hp>0&&u.side==0);const[b,bd]=this.nearest(hero,bs);if(b&&bd<34){this.heroCD=S.path=='wu'?.45:.7;const dmg=(S.path=='wu'?22:12)*(1+lv('valor')*.15);FX.swing(this.sc,Object.assign(this.sc.heroFX||(this.sc.heroFX={}),{x:hero.x,y:hero.y}),b,'hero');this.hit(b,dmg,hero);this.heroHits=(this.heroHits||0)+1}}
  // bandits whose comrades have fallen lose heart
  const bl=this.units.filter(u=>u.hp>0&&u.side==0),start=this.units.filter(u=>u.side==0).length;if(bl.length&&bl.length<=start*(this.jin?.25:.35))for(const u of bl)u.state='flee';
  const df=this.units.filter(u=>u.hp>0&&u.side==1).length;if(!bl.length||this.t>150||(this.jin&&!df&&this.heroHP<=0))this.end()}
 end(){if(this.over)return;this.over=true;for(const u of this.units){if(u.mount&&u.mount.active&&u.hp>0){this.sc.tweens.add({targets:u.mount,alpha:0,duration:600,onComplete:()=>u.mount.destroy()})}if(u.img&&u.img.active&&u.hp>0){this.sc.tweens.add({targets:u.img,alpha:0,duration:600,onComplete:()=>u.img.destroy()})}if(u.bar&&u.bar.active)u.bar.destroy()}
  const lostG=Object.entries(this.stolen).filter(([,n])=>n>0);let restored=0;for(const[g,n]of Object.entries(this.stolen))if(n<0)restored-=n;
  const won=this.kills>=this.units.filter(u=>u.side==0).length*(this.jin?.6:.5);const bounty=this.kills*Math.round(4+this.en.str/10);S.coin+=bounty;
  if(won){S.wins++;{const ps=new Set(this.units.filter(u=>u.side==1&&u.pool).map(u=>u.pool));VET.partyWin(this.jin?2:1,VET.POOLS.filter(k=>ps.has(k)));for(const k of ps)if(k.startsWith('ban:')){const a=ARM.list().find(b=>b.id==k.slice(4));if(a)VET.bannerWin(a,this.jin?2:1)}}S.rep.outlaw=Math.max(0,S.rep.outlaw-4);S.rep.people=Math.min(100,S.rep.people+3);S.happy=Math.min(100,S.happy+3)}else{S.happy=Math.max(0,S.happy-6);S.rep.outlaw=Math.min(100,S.rep.outlaw+3)}
  if(this.heroHits)grow('valor',Math.min(20,4+this.heroHits));
  const who=this.jin?'Jin soldiers':'bandits';const msg=`${this.jin?(won?'The Jin assault is thrown back':'The Jin break into the town'):won?'The bandits are driven off':'The bandits got away with plunder'}. ${this.kills} ${who} fell, ${this.lost} of your men lost${this.dead.length?', '+this.dead.length+' villagers killed':''}. `+(lostG.length?'Stolen: '+lostG.map(([g,n])=>n+' '+g).join(', ')+'.':'Nothing was stolen.')+(bounty?' Bounty on the dead: '+bounty+' cash.':'')+(this.fallen&&this.fallen.length?' Your school mourns '+this.fallen.join(', ')+'.':'');
  log(msg);bus.emit('toast',won?(this.jin?'The Jin are thrown back!':'Raid repelled!'):(this.jin?'The Jin break through!':'The raiders escaped.'));if(this.jin)bus.emit('jinOver',won);this.sc.life&&this.sc.life.allClear();this.heroHP=100;if(this.hbar){this.hbar.destroy();this.hbg.destroy()}this.done=1;bus.emit('raidOver',{won,msg})}
 destroy(){if(this.hbar&&this.hbar.active){this.hbar.destroy();this.hbg.destroy()}for(const u of this.units){if(u.mount&&u.mount.active)u.mount.destroy();if(u.img&&u.img.active)u.img.destroy();if(u.bar&&u.bar.active)u.bar.destroy()}}}
