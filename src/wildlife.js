// wildlife.js: the wilds of your prefecture are alive. Tigers, moon bears, wolf packs and wild boar live in the
// forests and hills, and a bandit gang camps in the deep woods. They are physical: they prowl around their dens,
// maul villagers and woodcutters who come too close, and must be fought down one by one. Clearing a wild area
// means cutting a mountain path in, then fighting until every beast in it is dead. Your yamen soldiers come
// along when you go hunting, and can be lost.
import {S,log,bus} from './state.js';
import {T,mk} from './art.js';
import {face} from './chars.js';
import {W,H,at,blds,ZONES,addGood,door,early} from './town.js';
import {lv,grow} from './quests.js';
import {eqPow} from './crafts.js';
import {SFX} from './audio.js';
import {GN,qty} from './data.js';
import * as FX from './fightfx.js';
import * as BA from './beastart.js';

export const KINDS={
 tiger:{n:'tiger',hp:170,dmg:13,spd:70,aggro:110,cd:1.1,loot:{game:4,hide:3},fame:3,w:44},
 bear:{n:'moon bear',hp:200,dmg:15,spd:46,aggro:80,cd:1.4,loot:{game:5,hide:2},fame:3,w:40},
 wolf:{n:'wolf',hp:55,dmg:7,spd:78,aggro:120,cd:.8,loot:{game:1,hide:1},fame:1,w:34},
 boar:{n:'wild boar',hp:80,dmg:9,spd:62,aggro:70,cd:1,loot:{game:3,hide:1},fame:1,w:32},
 bandit:{n:'bandit',hp:70,dmg:9,spd:52,aggro:120,cd:.9,loot:{},fame:1,w:24,person:1}};

export function wildTextures(add,scene){
 for(const [row,k] of ['tiger','bear','wolf','boar'].entries()){
  for(const [sheet,order] of [['side',[1,0,2,0,3,0]],['axial',[0,1,2,3]]]){
   const tex=scene?.textures.get('wild-'+sheet).getSourceImage();
   order.forEach((col,f)=>{
    const key='bz_'+k+(sheet==='side'?f:6+f);
    if(!tex){add(key,BA.draw(k,f));return}
    const c=document.createElement('canvas'),w=tex.width/4,h=tex.height/4;
    const size=[54,50,43,38][row];
    c.width=size;c.height=Math.round(size*.75);
    const g=c.getContext('2d');g.imageSmoothingQuality='high';
    g.drawImage(tex,col*w,row*h,w,h,0,0,c.width,c.height);add(key,c)
   })
  }
 }

 const c=document.createElement('canvas');c.width=26;c.height=4;const x=c.getContext('2d');x.fillStyle='#1d140e';x.fillRect(0,0,26,4);add('bz_barbg',c);
 const g=document.createElement('canvas');g.width=24;g.height=2;const y=g.getContext('2d');y.fillStyle='#d4503a';y.fillRect(0,0,24,2);add('bz_bar',g)}

// ---------- where the beasts live ----------
const walkable=c=>c&&c.t!='R'&&c.t!='C'&&c.t!='S'&&c.bi<0;
const wildish=c=>c&&(c.t=='F'||c.t=='H'||c.t=='K')&&c.bi<0&&!c.road;
let nid=1;
function mkB(k,tx,ty,zone){const K=KINDS[k];return{id:nid++,k,x:tx*T+16,y:ty*T+24,hx:tx,hy:ty,hp:K.hp,zone,st:'idle',t:Math.random()*3,cd:0}}
// v1.18 (playtest): on some maps the tiger hills reach down to the yamen and the tiger's den sat on the main street,
// killing guards before the first tip was read. Dens and camps keep at least SAFE tiles from the yamen.
const SAFE=13;
function yamenAt(){const ym=blds().find(b=>b.k=='yamen');return ym?[ym.x+(ym.w||1)/2,ym.y+(ym.h||1)/2]:[W/2,H/2]}
function farFromYamen(tiles){const[yx,yy]=yamenAt();const d=t=>Math.hypot(t[0]-yx,t[1]-yy);const far=tiles.filter(t=>d(t)>=SAFE);if(far.length)return far;const s=[...tiles].sort((a,b)=>d(b)-d(a));return s.slice(0,Math.max(1,Math.ceil(s.length/4)))}
function rehome(){if(S._wildSafe)return;S._wildSafe=1;const[yx,yy]=yamenAt();for(const b of S.beasts){if(!b.zone||b.hp<=0||Math.hypot(b.hx-yx,b.hy-yy)>=SAFE)continue;
  const tiles=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c&&c.wild==b.zone&&walkable(c))tiles.push([x,y])}if(!tiles.length)continue;
  const f=farFromYamen(tiles);const t=f[Math.floor(Math.random()*f.length)];b.hx=t[0];b.hy=t[1];b.x=t[0]*T+16;b.y=t[1]*T+24;b.st='idle'}}
export function beasts(){
 if(!S.beasts){const L=[];
  for(const z of ZONES){if(S.zones&&S.zones[z.id])continue;const tiles=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c&&c.wild==z.id&&walkable(c))tiles.push([x,y])}if(!tiles.length)continue;
   {const safe=farFromYamen(tiles);tiles.length=0;tiles.push(...safe)}
   const pick=()=>tiles[Math.floor(Math.random()*tiles.length)];const cx=z.lx,cy=z.ly;tiles.sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));
   const near=tiles.slice(0,Math.max(4,Math.floor(tiles.length/3)));const pn=()=>near[Math.floor(Math.random()*near.length)];
   if(z.k=='tiger'){L.push(mkB('tiger',...near[0],z.id));for(let i=0;i<2;i++)L.push(mkB('boar',...pick(),z.id))}
   else for(let i=0;i<4;i++)L.push(mkB('bandit',...pn(),z.id))}
  // a few roaming packs in the other forests and hills, away from the town centre
  const ym=blds().find(b=>b.k=='yamen');const yx=ym?ym.x:W/2,yy=ym?ym.y:H/2;const spots=[];
  for(let y=2;y<H-2;y+=3)for(let x=2;x<W-2;x+=3){const c=at(x,y);if(!wildish(c)||c.wild)continue;let n=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(wildish(at(x+i,y+j)))n++;if(n>=16&&Math.hypot(x-yx,y-yy)>14)spots.push([x,y,n])}
  spots.sort(()=>Math.random()-.5);const used=[];
  for(const[x,y]of spots){if(used.length>=3)break;if(used.some(([a,b])=>Math.hypot(a-x,b-y)<12))continue;used.push([x,y]);const c=at(x,y);
   const kind=used.length==1?(c.t=='F'?'bear':'wolf'):c.t=='F'?'boar':'wolf';const n=kind=='wolf'?3:kind=='boar'?2:1;for(let i=0;i<n;i++)L.push(mkB(kind,x+(i%2),y+Math.floor(i/2),0))}
  S.beasts=L}
 for(const b of S.beasts)nid=Math.max(nid,b.id+1);if(!S.visiting)rehome();return S.beasts}
export const alive=zone=>beasts().filter(b=>b.hp>0&&(zone==null||b.zone==zone));

// ---------- the scene side ----------
export class Wild{
 constructor(sc){this.sc=sc;this.spr=new Map();this.help=[];this.heroHP=100;this.heroCD=0;this.fx=[];this.toastT=0;
  this.hbg=sc.add.image(0,0,'bz_barbg').setOrigin(0,.5).setDepth(9e5).setVisible(false);this.hbar=sc.add.image(0,0,'bz_bar').setOrigin(0,.5).setDepth(9e5+1).setVisible(false)}
 say(m){if(this.sc.time.now<this.toastT)return;this.toastT=this.sc.time.now+6000;bus.emit('toast',m)}
 update(dt,time){if(S.visiting){this.clear();return}const sc=this.sc,hero=sc.hp,L=beasts();
  const fighting=L.some(b=>b.hp>0&&Math.hypot(b.x-hero.x,b.y-hero.y)<200);
  // villagers and gatherers nearby are prey
  const folk=(sc.life?sc.life.folk:[]).filter(f=>f.img&&f.img.visible&&!f.flee);const GA=sc.gatherSprites?sc.gatherSprites():[];
  for(const b of L){if(b.hp<=0)continue;const K=KINDS[b.k];b.cd-=dt;b.t-=dt;let tx=null,ty=null,tgt=null;
   const home=[b.hx*T+16,b.hy*T+24],away=Math.hypot(b.x-home[0],b.y-home[1]);
   // v2.04: once it has strayed too far it goes most of the way home before it hunts again. It used to turn back and
   // forth every frame at the edge of its range. It still turns on a hero who is right on top of it.
   b.far=away>(b.far?4:7)*T;const dh=Math.hypot(hero.x-b.x,hero.y-b.y),leash=b.far&&dh>30;
   if(!leash&&dh<K.aggro&&this.heroHP>0){tgt={k:'hero'};tx=hero.x;ty=hero.y}
   if(!tgt&&!leash){let bd=K.aggro*.7;for(const h of this.help){if(h.hp<=0)continue;const d=Math.hypot(h.x-b.x,h.y-b.y);if(d<bd){bd=d;tgt={k:'help',h};tx=h.x;ty=h.y}}}
   if(!tgt&&!leash&&!(b.rest>time)&&early()<.5){// in the first year beasts keep to the wilds and leave villagers be
    let bd=K.aggro*.7;for(const f of folk){const d=Math.hypot(f.x-b.x,f.y-b.y);if(d<bd){bd=d;tgt={k:'folk',f};tx=f.x;ty=f.y}}
    for(const g of GA){const d=Math.hypot(g.x-b.x,g.y-b.y);if(d<bd){bd=d;tgt={k:'gath',g};tx=g.x;ty=g.y}}}
   if(tgt){const d=Math.hypot(tx-b.x,ty-b.y);b.st='hunt';
    if(d<22){if(b.cd<=0){b.cd=K.cd*(.85+Math.random()*.3);b.lunge=time+220;FX.swing(this.sc,b,tgt,b.k=='bandit'?'bandit':'beast');this.strike(b,tgt,time)}}
    else this.move(b,tx,ty,K.spd*1.15,dt)}
   else if(leash||b.st=='home'){b.st=away<10?'idle':'home';this.move(b,home[0],home[1],K.spd*.8,dt)}
   else{if(b.t<=0||!b.wx){b.t=2+Math.random()*4;for(let k=0;k<6;k++){const wx=b.hx+Math.round((Math.random()-.5)*8),wy=b.hy+Math.round((Math.random()-.5)*6);if(walkable(at(wx,wy))){b.wx=wx*T+16;b.wy=wy*T+24;break}}}
    if(b.wx&&Math.hypot(b.wx-b.x,b.wy-b.y)>4)this.move(b,b.wx,b.wy,K.spd*.35,dt)}}
  this.helpers(dt,time,fighting,L);this.heroFight(dt,time,L);this.draw(time,L)}
 move(b,tx,ty,spd,dt){const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);if(d<1)return;const s=Math.min(d,spd*dt),nx=b.x+dx/d*s,ny=b.y+dy/d*s;
  const c=at(Math.floor(nx/T),Math.floor((ny-8)/T));if(walkable(c)||b.k=='bandit'&&c&&c.road){b.x=nx;b.y=ny}else{b.wx=null;b.t=0}b.dir=dx<0?-1:1;b.axial=Math.abs(dy)>Math.abs(dx)?dy<0?8:6:0;b.mv=1}
 strike(b,tgt,time){const K=KINDS[b.k],sc=this.sc;SFX&&SFX.hit&&SFX.hit();
  if(tgt.k=='hero'){this.heroHP-=K.dmg*(S.path=='wu'?.55:.75);FX.recoil(sc,Object.assign(sc.heroFX||(sc.heroFX={}),{x:sc.hp.x,y:sc.hp.y}),b);sc.heroS.setTint(0xff7a6a);sc.time.delayedCall(90,()=>sc.heroS&&sc.heroS.clearTint&&sc.heroS.clearTint());
   if(this.heroHP<=0){const ym=blds().find(x=>x.k=='yamen');if(ym){sc.hp.x=(ym.x+ym.w/2)*T;sc.hp.y=(ym.y+ym.h)*T+30;sc.hpath=[]}bus.emit('heroDown');log(`A ${K.n} mauled you. Your men carried you back to the yamen.`);bus.emit('toast',`The ${K.n} drove you off. Rest and try again with more men.`);this.heroHP=35;for(const x of beasts())if(x.hp>0)x.hp=Math.min(KINDS[x.k].hp,x.hp+KINDS[x.k].hp*.3)}}
  else if(tgt.k=='help'){tgt.h.hp-=K.dmg;FX.recoil(sc,tgt.h,b);tgt.h.img.setTint(0xff7a6a);sc.time.delayedCall(90,()=>tgt.h.img&&tgt.h.img.clearTint());if(tgt.h.hp<=0){const pl=tgt.h.pool||'yamen';S.party[pl]=Math.max(0,(S.party[pl]||0)-5);log(`A soldier of your yamen fell to a ${K.n}.`);this.say(`A yamen soldier is killed by the ${K.n}!`)}}
  else if(tgt.k=='folk'){const f=tgt.f;const p=f.person;b.rest=time+20000;S.happy=Math.max(0,S.happy-2);if(p){p.mood=Math.max(0,(p.mood||50)-15)}
   const hs=blds().filter(x=>x.k=='house'&&!x.site);const h=hs.sort((a,c)=>Math.hypot(a.x*T-f.x,a.y*T-f.y)-Math.hypot(c.x*T-f.x,c.y*T-f.y))[0];const d=h&&door(h);if(d){f.flee=1;f.fx=d[0]*T+16;f.fy=d[1]*T+18;f.path=[]}
   if(sc.life)sc.life.say(f,'bang',1.4);const nm=p&&p.name||'a villager';log(`A ${K.n} attacked ${nm} at the edge of the wilds.`);this.say(`A ${K.n} attacks ${nm}! Clear the wilds to keep your people safe.`)}
  else if(tgt.k=='gath'){b.rest=time+25000;tgt.g.scare&&tgt.g.scare();S.happy=Math.max(0,S.happy-1);this.say(`A ${K.n} chases off your ${tgt.g.n||'woodcutter'}!`)}}
 // Alvin: your men follow as one squad marker; in a fight they split into bodies (one per 5 men, up to 10), spread
 // round the beast on all sides and strike, then walk back and merge into the squad again
 helpers(dt,time,fighting,L){const sc=this.sc;const P=S.party,men=(P.yamen||0)+(P.army||0)+(P.priv||0)+(P.merc||0)+(P.biaoju||0);const want=fighting&&this.heroHP>0?Math.min(10,Math.ceil(men/5)):0;
  while(this.help.filter(h=>h.hp>0&&!h.back).length<want&&this.help.length<16){const pool=['yamen','army','priv','merc','biaoju'].find(k=>(P[k]||0)>0)||'yamen';const k=pool=='yamen'||pool=='army'?'soldier':'escort';const i=this.help.length;
   const img=sc.add.image(sc.hp.x,sc.hp.y,'c_'+k+'_down0').setOrigin(.5,1);this.help.push({img,k,pool,x:sc.hp.x+(Math.random()-.5)*16,y:sc.hp.y+6,hp:40,cd:Math.random()*.5,i,a:i*2.4+Math.random()*.4})}
  for(const h of this.help){if(h.hp<=0){if(!h.gone){h.gone=1;sc.tweens.add({targets:h.img,y:h.img.y+2,angle:(h.img.flipX?-1:1)*90,duration:380,ease:'Quad.easeIn',onComplete:()=>{FX.dust(sc,h.img.x,h.y+2,5);sc.tweens.add({targets:h.img,alpha:0,delay:700,duration:600,onComplete:()=>h.img.destroy()})}})}continue}
   h.cd-=dt;let tgt=null,bd=170;if(fighting&&!h.back)for(const b of L){if(b.hp<=0)continue;const d=Math.hypot(b.x-h.x,b.y-h.y);if(d<bd){bd=d;tgt=b}}
   let tx,ty;if(tgt){tx=tgt.x+Math.cos(h.a)*20;ty=tgt.y+Math.sin(h.a)*9;if(bd<28&&h.cd<=0){h.cd=.8+Math.random()*.4;FX.swing(sc,h,tgt,h.k);sc.time.delayedCall(170,()=>{if(tgt.hp>0&&h.hp>0)this.hit(tgt,7,time,h)})}}
   else{h.back=1;tx=sc.hp.x-(sc.lastMv&&sc.lastMv[0]>0?14:-14);ty=sc.hp.y+4}
   const dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy);const mv=d>3;
   if(h.back&&d<10){h.img.destroy();h.hp=0;h.gone=1;continue}
   let sx=0,sy=0;for(const o of this.help){if(o===h||o.hp<=0)continue;const ex=h.x-o.x,ey=(h.y-o.y)*1.6,ed=Math.hypot(ex,ey);if(ed>0&&ed<12){sx+=ex/ed*20;sy+=ey/ed*10}}
   if(mv||sx||sy){const vx=(mv?dx/d*90:0)+sx,vy=(mv?dy/d*90:0)+sy,vl=Math.hypot(vx,vy)||1,st=Math.min(mv?d:4,95*dt);h.x+=vx/vl*st;h.y+=vy/vl*st}
   const fr=FX.frame(h,h.k,time)||face(h.k,tgt&&!mv?tgt.x-h.x:dx||1,tgt&&!mv?0:dy,mv,time+h.i*90);const[hx,hy,ha]=FX.offset(h,time);h.img.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(h.x+hx),Math.round(h.y+hy)).setAngle(ha).setDepth(h.y)}
  this.help=this.help.filter(h=>!(h.gone&&!h.img.active));this.squadOut=this.help.some(h=>h.hp>0)}
 heroFight(dt,time,L){const sc=this.sc,hero=sc.hp;this.heroCD-=dt;
  const near=L.filter(b=>b.hp>0&&Math.hypot(b.x-hero.x,b.y-hero.y)<34).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0];
  if(near&&this.heroCD<=0&&this.heroHP>0&&!sc.raid){this.heroCD=S.path=='wu'?.45:.7;const dmg=((S.path=='wu'?22:12)+eqPow()*.6)*(1+lv('valor')*.15);FX.swing(sc,Object.assign(sc.heroFX||(sc.heroFX={}),{x:hero.x,y:hero.y}),near,'hero');this.hit(near,dmg,time,{x:hero.x,y:hero.y});this.hits=(this.hits||0)+1;
   const sl=sc.add.image(near.x,near.y-14,'fx_slash').setDepth(9e5).setFlipX(near.x<hero.x);sc.tweens.add({targets:sl,alpha:0,scale:1.4,duration:220,onComplete:()=>sl.destroy()})}
  const inFight=L.some(b=>b.hp>0&&Math.hypot(b.x-hero.x,b.y-hero.y)<200);if(!inFight)this.heroHP=Math.min(100,this.heroHP+dt*4);
  const show=this.heroHP<100;this.hbg.setVisible(show).setPosition(Math.round(hero.x-13),Math.round(hero.y-58));this.hbar.setVisible(show).setPosition(Math.round(hero.x-12),Math.round(hero.y-58)).setScale(Math.max(0,this.heroHP/100),1)}
 hit(b,dmg,time,from){b.hp-=dmg;if(from)FX.recoil(this.sc,b,from);b.flash=time+70;b.st='hunt';const s=this.spr.get(b.id);if(s){const t=this.sc.add.text(b.x,b.y-30,String(Math.round(dmg)),{fontFamily:'monospace',fontSize:'11px',color:'#ff6a4a',stroke:'#1d140e',strokeThickness:3}).setOrigin(.5).setDepth(9e5+2);this.sc.tweens.add({targets:t,y:t.y-16,alpha:0,duration:700,onComplete:()=>t.destroy()})}
  if(b.hp<=0)this.kill(b)}
 kill(b){const K=KINDS[b.k];for(const g in K.loot)addGood(g,K.loot[g]);if(b.k=='bandit')S.coin+=15;grow('valor',2);S.qfame=(S.qfame||0)+(K.fame||1);S.rep.people=Math.min(100,(S.rep.people||50)+(K.fame||1));S.kills=S.kills||{};S.kills[b.k]=(S.kills[b.k]||0)+1;
  log(b.k=='bandit'?'You cut down a bandit in the woods. 15 cash bounty.':`You killed a ${K.n}: ${Object.entries(K.loot).map(([g,n])=>qty(n,g)).join(' and ')} to your stores, +${K.fame} renown.`);this.spoils(b,K)
  if(b.zone&&!alive(b.zone).length){const z=ZONES.find(z=>z.id==b.zone);S.zones[z.id]=1;S.cleared=(S.cleared||0)+1;for(const c of S.town.t)if(c.wild==z.id)c.wild=0;S.coin+=z.loot;S.happy=Math.min(100,S.happy+5);
   log(`You cleared the ${z.n.toLowerCase()}. Its stone and timber are yours, and ${z.loot} cash in bounties.`);bus.emit('toast',`${z.n} cleared! +${z.loot} cash`);bus.emit('zoneCleared',z);bus.emit('ground')}}
 // the carcass yields its spoils on the spot: icons pop out and a line of what you gained rises above it
 spoils(b,K){const sc=this.sc;const items=Object.entries(K.loot);if(b.k=='bandit')items.push(['coin',15]);
  items.forEach(([g,n],i)=>{for(let j=0;j<Math.min(n,3);j++){const key=g=='coin'?null:'i_'+g;if(!key||!sc.textures.exists(key))continue;const ic=sc.add.image(b.x,b.y-10,key).setDepth(9e5).setScale(1.4);const ang=-Math.PI/2+(i*3+j-2)*.35;
   sc.tweens.add({targets:ic,x:b.x+Math.cos(ang)*26,y:b.y-10+Math.sin(ang)*22,duration:380,ease:'Quad.easeOut',onComplete:()=>sc.tweens.add({targets:ic,x:sc.hp.x,y:sc.hp.y-30,scale:.8,alpha:.2,delay:500+j*90,duration:500,ease:'Quad.easeIn',onComplete:()=>ic.destroy()})})}});
  const txt=items.map(([g,n])=>g=='coin'?`+${n} cash`:`+${n} ${g=='game'?'meat':g=='hide'?'hide':GN[g].toLowerCase()}`).join('  ')+`  +${K.fame||1} renown`;
  const t=sc.add.text(b.x,b.y-44,txt,{fontFamily:'monospace',fontSize:'11px',color:'#fff2b0',stroke:'#2a1a08',strokeThickness:3}).setOrigin(.5).setDepth(9e5+3);sc.tweens.add({targets:t,y:t.y-22,alpha:{from:1,to:0},delay:900,duration:1400,onComplete:()=>t.destroy()})}
 draw(time,L){const sc=this.sc;const seen=new Set();
  for(const b of L){let s=this.spr.get(b.id);if(b.hp<=0){if(s&&!s.dead){s.dead=1;const dr=b.dir<0?-1:1;sc.tweens.add({targets:s.img,y:s.img.y-5,x:s.img.x-dr*6,duration:150,ease:'Quad.easeOut',onComplete:()=>sc.tweens.add({targets:s.img,y:b.y+2,angle:b.k=='bandit'?dr*90:0,scaleY:b.k=='bandit'?1:.62,duration:260,ease:'Quad.easeIn',onComplete:()=>{if(b.k!='bandit')s.img.setTint(0x9a8a80);FX.dust(sc,s.img.x,b.y+2,7);sc.tweens.add({targets:s.img,alpha:0,delay:900,duration:700,onComplete:()=>s.img.destroy()})}})});s.bg.destroy();s.bar.destroy()}continue}
   seen.add(b.id);if(!s){const key=b.k=='bandit'?'c_bandit_down0':'bz_'+b.k+'5';s={img:sc.add.image(b.x,b.y,key).setOrigin(.5,1),bg:sc.add.image(0,0,'bz_barbg').setOrigin(0,.5),bar:sc.add.image(0,0,'bz_bar').setOrigin(0,.5)};this.spr.set(b.id,s)}
   if(b.k=='bandit'){const fr=FX.frame(b,'bandit',time)||face('bandit',b.dir||1,0,b.mv,time+b.id*70);s.img.setTexture(fr.k).setFlipX(fr.flip)}
   else{const f=b.lunge>time?4:b.mv?Math.floor(time/(b.st=='hunt'?95:160))%4:5;s.img.setTexture('bz_'+b.k+(b.axial?b.axial+(f<4?f%2:0):f)).setFlipX(!b.axial&&b.dir<0)}
   {const[bx,by,ba]=FX.offset(b,time);s.ox=bx;s.oy=by;s.img.setPosition(Math.round(b.x+bx),Math.round(b.y+by)).setAngle(b.k=='bandit'?ba:ba*.3).setDepth(b.y)}if(b.flash>time)s.img.setTint(0xff9a8a);else s.img.clearTint();
   const K=KINDS[b.k],hurt=b.hp<K.hp;s.bg.setVisible(hurt).setPosition(Math.round(b.x-13),Math.round(b.y-(K.person?52:34))).setDepth(9e5);s.bar.setVisible(hurt).setPosition(Math.round(b.x-12),Math.round(b.y-(K.person?52:34))).setDepth(9e5+1).setScale(Math.max(0,b.hp/K.hp),1);b.mv=0}
  for(const[id,s]of this.spr)if(!seen.has(id)&&!s.dead){s.img.destroy();s.bg.destroy();s.bar.destroy();this.spr.delete(id)}}
 clear(){for(const[,s]of this.spr){if(!s.dead){s.img.destroy();s.bg.destroy();s.bar.destroy()}}this.spr.clear();for(const h of this.help)if(h.hp>0)h.img.destroy();this.help=[]}
 destroy(){this.clear();this.hbg.destroy();this.hbar.destroy()}}
