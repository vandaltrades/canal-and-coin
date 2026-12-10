// wildlife.js: the wilds of your prefecture are alive. Tigers, moon bears, wolf packs and wild boar live in the
// forests and hills, and a bandit gang camps in the deep woods. They are physical: they prowl around their dens,
// maul villagers and woodcutters who come too close, and must be fought down one by one. Clearing a wild area
// means cutting a mountain path in, then fighting until every beast in it is dead. Your yamen soldiers come
// along when you go hunting, and can be lost.
import {S,log,bus} from './state.js';
import {T,mk} from './art.js';
import {face} from './chars.js';
import {W,H,at,blds,ZONES,addGood,door} from './town.js';
import {lv,grow} from './quests.js';
import {eqPow} from './crafts.js';
import {SFX} from './audio.js';

export const KINDS={
 tiger:{n:'tiger',hp:170,dmg:13,spd:70,aggro:110,cd:1.1,loot:{game:3},w:44},
 bear:{n:'moon bear',hp:200,dmg:15,spd:46,aggro:80,cd:1.4,loot:{game:4},w:40},
 wolf:{n:'wolf',hp:55,dmg:7,spd:78,aggro:120,cd:.8,loot:{game:1},w:34},
 boar:{n:'wild boar',hp:80,dmg:9,spd:62,aggro:70,cd:1,loot:{game:2},w:32},
 bandit:{n:'bandit',hp:70,dmg:9,spd:52,aggro:120,cd:.9,loot:{},w:24,person:1}};

// ---------- sprites: side view, facing right; frames 0,1 walk, 2 lunge, 3 down ----------
function beast(k,f){const A=f==2,s0=f==0?1:-1;
 // four legs: far pair darker; walk frames swing them in opposition and lift the swinging foot; the lunge rears the front legs
 const legs=(r,bx,fx,y,len,w,cD,cL,foot,late)=>{const sw=A?0:3*s0;const L=[[bx+sw,cD,0],[fx-sw,cD,1],[bx-sw,cL,0],[fx+sw,cL,1]];
  for(const[x,c,front]of L){if(!!late!=!!(A&&front))continue;let yy=y,ln=len,xx=x;if(A&&front){const o2=c==cD?-2:1;for(let i=0;i<ln;i++)r(x+3+o2+Math.round(i*.9),y-3+Math.round(i*.6),w,2,c);if(foot)r(x+3+o2+Math.round(ln*.9),y-3+Math.round(ln*.6),w+1,1,foot);continue}else if(A){xx-=2}if(!A&&((c==cL)==(s0>0))&&front)ln-=2;if(!A&&((c==cD)==(s0>0))&&!front)ln-=1;r(xx,yy,w,ln,c);if(foot)r(xx,yy+ln-1,w+1,1,foot)}};
 if(k=='tiger')return mk(50,32,({r,p,el})=>{const o='#e0882a',d='#a85a18',l='#f4c070',s='#2a1a10';const up=A?-2:0;
  legs(r,9,29,19,9,3,d,o,'#f4e8d0');el(22,15+up,15,6,o);r(8,17+up,28,3,l);legs(r,9,29,19,9,3,d,o,'#f4e8d0',1);for(const x of[12,17,22,27])r(x,10+up,2,6,s);
  r(5,10,3,2,o);r(2,7,3,3,o);r(1,4,2,3,o);p(1,3,s);p(2,8,s);
  r(34,5+up*2,10,10,o);r(36,3+up*2,2,3,o);r(41,3+up*2,2,3,o);p(36,3+up*2,s);p(42,3+up*2,s);r(41,10+up*2,4,4,'#f4e8d0');r(37,7+up*2,2,2,'#f8e060');p(38,8+up*2,s);p(44,10+up*2,s);r(35,6+up*2,1,3,s);r(39,5+up*2,1,2,s);if(A){r(41,13+up*2,4,2,'#7a2a20');p(42,13+up*2,'#fff');p(44,13+up*2,'#fff')}},1);
 if(k=='bear')return mk(46,34,({r,p,el})=>{const o='#2a2422',d='#1a1614',w='#e8e0d0';const up=A?-3:0;
  legs(r,8,26,21,10,5,d,o,null);el(20,16+up,15,8,o);legs(r,8,26,21,10,5,d,o,null,1);
  r(32,6+up*2,10,10,o);r(32,4+up*2,3,3,o);r(39,4+up*2,3,3,o);r(38,11+up*2,5,4,'#5a4a40');p(42,11+up*2,'#111');p(36,8+up*2,'#e0b040');
  for(let i=0;i<5;i++){p(26+i,12+i+up,w);p(36-i,12+i+up,w)}r(29,16+up,4,2,w);if(A){r(39,14+up*2,4,2,'#7a2a20');p(40,14+up*2,'#fff')}},1);
 if(k=='wolf')return mk(38,26,({r,p,el})=>{const o='#8a8a86',d='#5e5e5a',l='#c8c8c0';const up=A?-2:0;
  legs(r,7,21,14,8,2,d,o,null);el(16,12+up,11,4,o);r(8,13+up,16,2,l);legs(r,7,21,14,8,2,d,o,null,1);
  r(1,8,6,3,o);r(0,9,2,3,o);r(2,7,4,1,l);r(25,5+up*2,7,6,o);r(31,8+up*2,4,3,o);r(26,2+up*2,2,3,o);r(29,2+up*2,2,3,o);p(29,6+up*2,'#f0d040');p(34,8+up*2,'#111');if(A){r(31,10+up*2,4,1,'#7a2a20');p(32,10+up*2,'#fff')}},1);
 return mk(36,24,({r,p,el})=>{const o='#5a4030',d='#3a2a20',l='#7a5a40';const up=A?-1:0;// boar
  legs(r,8,20,14,7,3,d,o,null);el(16,11+up,12,6,o);legs(r,8,20,14,7,3,d,o,null,1);for(let x=8;x<24;x+=2)p(x,4+up,d);
  r(25,7+up,7,7,o);r(31,9+up,3,4,l);p(33,10+up,'#111');p(28,8+up,'#e05030');r(30,13+up,1,2,'#f4e8d0');r(32,12+up,1,2,'#f4e8d0');r(26,5+up,2,2,d);r(3,8,2,2,o);p(2,9,d)},1)}
export function wildTextures(add){for(const k of['tiger','bear','wolf','boar'])for(let f=0;f<3;f++)add('bz_'+k+f,beast(k,f));
 const c=document.createElement('canvas');c.width=26;c.height=4;const x=c.getContext('2d');x.fillStyle='#1d140e';x.fillRect(0,0,26,4);add('bz_barbg',c);
 const g=document.createElement('canvas');g.width=24;g.height=2;const y=g.getContext('2d');y.fillStyle='#d4503a';y.fillRect(0,0,24,2);add('bz_bar',g)}

// ---------- where the beasts live ----------
const walkable=c=>c&&c.t!='R'&&c.t!='C'&&c.t!='S'&&c.bi<0;
const wildish=c=>c&&(c.t=='F'||c.t=='H'||c.t=='K')&&c.bi<0&&!c.road;
let nid=1;
function mkB(k,tx,ty,zone){const K=KINDS[k];return{id:nid++,k,x:tx*T+16,y:ty*T+24,hx:tx,hy:ty,hp:K.hp,zone,st:'idle',t:Math.random()*3,cd:0}}
export function beasts(){
 if(!S.beasts){const L=[];
  for(const z of ZONES){if(S.zones&&S.zones[z.id])continue;const tiles=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c&&c.wild==z.id&&walkable(c))tiles.push([x,y])}if(!tiles.length)continue;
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
 for(const b of S.beasts)nid=Math.max(nid,b.id+1);return S.beasts}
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
   const home=[b.hx*T+16,b.hy*T+24],leash=Math.hypot(b.x-home[0],b.y-home[1])>7*T;
   const dh=Math.hypot(hero.x-b.x,hero.y-b.y);
   if(!leash&&dh<K.aggro&&this.heroHP>0){tgt={k:'hero'};tx=hero.x;ty=hero.y}
   if(!tgt&&!leash){let bd=K.aggro*.7;for(const h of this.help){if(h.hp<=0)continue;const d=Math.hypot(h.x-b.x,h.y-b.y);if(d<bd){bd=d;tgt={k:'help',h};tx=h.x;ty=h.y}}}
   if(!tgt&&!leash&&!(b.rest>time)){let bd=K.aggro*.7;for(const f of folk){const d=Math.hypot(f.x-b.x,f.y-b.y);if(d<bd){bd=d;tgt={k:'folk',f};tx=f.x;ty=f.y}}
    for(const g of GA){const d=Math.hypot(g.x-b.x,g.y-b.y);if(d<bd){bd=d;tgt={k:'gath',g};tx=g.x;ty=g.y}}}
   if(tgt){const d=Math.hypot(tx-b.x,ty-b.y);b.st='hunt';
    if(d<22){if(b.cd<=0){b.cd=K.cd*(.85+Math.random()*.3);b.lunge=time+220;this.strike(b,tgt,time)}}
    else this.move(b,tx,ty,K.spd*1.15,dt)}
   else if(leash||b.st=='home'){b.st=Math.hypot(b.x-home[0],b.y-home[1])<10?'idle':'home';this.move(b,home[0],home[1],K.spd*.8,dt)}
   else{if(b.t<=0||!b.wx){b.t=2+Math.random()*4;for(let k=0;k<6;k++){const wx=b.hx+Math.round((Math.random()-.5)*8),wy=b.hy+Math.round((Math.random()-.5)*6);if(walkable(at(wx,wy))){b.wx=wx*T+16;b.wy=wy*T+24;break}}}
    if(b.wx&&Math.hypot(b.wx-b.x,b.wy-b.y)>4)this.move(b,b.wx,b.wy,K.spd*.35,dt)}}
  this.helpers(dt,time,fighting,L);this.heroFight(dt,time,L);this.draw(time,L)}
 move(b,tx,ty,spd,dt){const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);if(d<1)return;const s=Math.min(d,spd*dt),nx=b.x+dx/d*s,ny=b.y+dy/d*s;
  const c=at(Math.floor(nx/T),Math.floor((ny-8)/T));if(walkable(c)||b.k=='bandit'&&c&&c.road){b.x=nx;b.y=ny}else{b.wx=null;b.t=0}b.dir=dx<0?-1:1;b.mv=1}
 strike(b,tgt,time){const K=KINDS[b.k],sc=this.sc;SFX&&SFX.hit&&SFX.hit();
  if(tgt.k=='hero'){this.heroHP-=K.dmg*(S.path=='wu'?.55:.75);sc.heroS.setTintFill(0xff6060);sc.time.delayedCall(90,()=>sc.heroS&&sc.heroS.clearTint&&sc.heroS.clearTint());
   if(this.heroHP<=0){const ym=blds().find(x=>x.k=='yamen');if(ym){sc.hp.x=(ym.x+ym.w/2)*T;sc.hp.y=(ym.y+ym.h)*T+30;sc.hpath=[]}bus.emit('heroDown');log(`A ${K.n} mauled you. Your men carried you back to the yamen.`);bus.emit('toast',`The ${K.n} drove you off. Rest and try again with more men.`);this.heroHP=35;for(const x of beasts())if(x.hp>0)x.hp=Math.min(KINDS[x.k].hp,x.hp+KINDS[x.k].hp*.3)}}
  else if(tgt.k=='help'){tgt.h.hp-=K.dmg;tgt.h.img.setTintFill(0xff6060);sc.time.delayedCall(90,()=>tgt.h.img&&tgt.h.img.clearTint());if(tgt.h.hp<=0){S.party.yamen=Math.max(0,(S.party.yamen||0)-5);log(`A soldier of your yamen fell to a ${K.n}.`);this.say(`A yamen soldier is killed by the ${K.n}!`)}}
  else if(tgt.k=='folk'){const f=tgt.f;const p=f.person;b.rest=time+20000;S.happy=Math.max(0,S.happy-2);if(p){p.mood=Math.max(0,(p.mood||50)-15)}
   const hs=blds().filter(x=>x.k=='house'&&!x.site);const h=hs.sort((a,c)=>Math.hypot(a.x*T-f.x,a.y*T-f.y)-Math.hypot(c.x*T-f.x,c.y*T-f.y))[0];const d=h&&door(h);if(d){f.flee=1;f.fx=d[0]*T+16;f.fy=d[1]*T+18;f.path=[]}
   if(sc.life)sc.life.say(f,'bang',1.4);const nm=p&&p.name||'a villager';log(`A ${K.n} attacked ${nm} at the edge of the wilds.`);this.say(`A ${K.n} attacks ${nm}! Clear the wilds to keep your people safe.`)}
  else if(tgt.k=='gath'){b.rest=time+25000;tgt.g.scare&&tgt.g.scare();S.happy=Math.max(0,S.happy-1);this.say(`A ${K.n} chases off your ${tgt.g.n||'woodcutter'}!`)}}
 helpers(dt,time,fighting,L){const sc=this.sc;const want=fighting&&this.heroHP>0?Math.min(4,Math.ceil((S.party.yamen||0)/5)):0;
  while(this.help.filter(h=>h.hp>0).length<want&&this.help.length<8){const img=sc.add.image(sc.hp.x,sc.hp.y,'c_soldier_down0').setOrigin(.5,1);this.help.push({img,x:sc.hp.x+(Math.random()-.5)*30,y:sc.hp.y+10,hp:40,cd:0,i:this.help.length})}
  for(const h of this.help){if(h.hp<=0){if(!h.gone){h.gone=1;sc.tweens.add({targets:h.img,alpha:0,angle:90,duration:500,onComplete:()=>h.img.destroy()})}continue}
   h.cd-=dt;let tgt=null,bd=160;for(const b of L){if(b.hp<=0)continue;const d=Math.hypot(b.x-h.x,b.y-h.y);if(d<bd){bd=d;tgt=b}}
   let tx,ty;if(tgt&&fighting){tx=tgt.x-(tgt.x>h.x?16:-16);ty=tgt.y;if(bd<26&&h.cd<=0){h.cd=.9;this.hit(tgt,7,time)}}else{tx=sc.hp.x+((h.i%2)?-22:22);ty=sc.hp.y+8+Math.floor(h.i/2)*10}
   const dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy);const mv=d>3;if(mv){const s=Math.min(d,80*dt);h.x+=dx/d*s;h.y+=dy/d*s}
   const fr=face('soldier',dx||1,dy,mv,time+h.i*90);h.img.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(h.x),Math.round(h.y)).setDepth(h.y)}
  if(!fighting&&!want){for(const h of this.help)if(h.hp>0)h.img.destroy();this.help=[]}}
 heroFight(dt,time,L){const sc=this.sc,hero=sc.hp;this.heroCD-=dt;
  const near=L.filter(b=>b.hp>0&&Math.hypot(b.x-hero.x,b.y-hero.y)<34).sort((a,b)=>Math.hypot(a.x-hero.x,a.y-hero.y)-Math.hypot(b.x-hero.x,b.y-hero.y))[0];
  if(near&&this.heroCD<=0&&this.heroHP>0&&!sc.raid){this.heroCD=S.path=='wu'?.45:.7;const dmg=((S.path=='wu'?22:12)+eqPow()*.6)*(1+lv('valor')*.15);this.hit(near,dmg,time);this.hits=(this.hits||0)+1;
   const sl=sc.add.image(near.x,near.y-14,'fx_slash').setDepth(9e5).setFlipX(near.x<hero.x);sc.tweens.add({targets:sl,alpha:0,scale:1.4,duration:220,onComplete:()=>sl.destroy()})}
  const inFight=L.some(b=>b.hp>0&&Math.hypot(b.x-hero.x,b.y-hero.y)<200);if(!inFight)this.heroHP=Math.min(100,this.heroHP+dt*4);
  const show=this.heroHP<100;this.hbg.setVisible(show).setPosition(Math.round(hero.x-13),Math.round(hero.y-58));this.hbar.setVisible(show).setPosition(Math.round(hero.x-12),Math.round(hero.y-58)).setScale(Math.max(0,this.heroHP/100),1)}
 hit(b,dmg,time){b.hp-=dmg;b.flash=time+90;b.st='hunt';const s=this.spr.get(b.id);if(s){const t=this.sc.add.text(b.x,b.y-30,String(Math.round(dmg)),{fontFamily:'monospace',fontSize:'11px',color:'#ff6a4a',stroke:'#1d140e',strokeThickness:3}).setOrigin(.5).setDepth(9e5+2);this.sc.tweens.add({targets:t,y:t.y-16,alpha:0,duration:700,onComplete:()=>t.destroy()})}
  if(b.hp<=0)this.kill(b)}
 kill(b){const K=KINDS[b.k];for(const g in K.loot)addGood(g,K.loot[g]);if(b.k=='bandit')S.coin+=15;grow('valor',2);log(b.k=='bandit'?'You cut down a bandit in the woods.':`You killed a ${K.n}.`+(K.loot.game?` Its meat and hide go to your stores.`:''));
  if(b.zone&&!alive(b.zone).length){const z=ZONES.find(z=>z.id==b.zone);S.zones[z.id]=1;S.cleared=(S.cleared||0)+1;for(const c of S.town.t)if(c.wild==z.id)c.wild=0;S.coin+=z.loot;S.happy=Math.min(100,S.happy+5);
   log(`You cleared the ${z.n.toLowerCase()}. Its stone and timber are yours, and ${z.loot} cash in bounties.`);bus.emit('toast',`${z.n} cleared! +${z.loot} cash`);bus.emit('zoneCleared',z);bus.emit('ground')}}
 draw(time,L){const sc=this.sc;const seen=new Set();
  for(const b of L){let s=this.spr.get(b.id);if(b.hp<=0){if(s&&!s.dead){s.dead=1;sc.tweens.add({targets:[s.img],alpha:0,angle:b.dir<0?-90:90,duration:700,onComplete:()=>{s.img.destroy()}});s.bg.destroy();s.bar.destroy()}continue}
   seen.add(b.id);if(!s){const key=b.k=='bandit'?'c_bandit_down0':'bz_'+b.k+'0';s={img:sc.add.image(b.x,b.y,key).setOrigin(.5,1),bg:sc.add.image(0,0,'bz_barbg').setOrigin(0,.5),bar:sc.add.image(0,0,'bz_bar').setOrigin(0,.5)};this.spr.set(b.id,s)}
   if(b.k=='bandit'){const fr=face('bandit',b.dir||1,0,b.mv,time+b.id*70);s.img.setTexture(fr.k).setFlipX(fr.flip)}
   else{const f=b.lunge>time?2:b.mv?Math.floor(time/(b.st=='hunt'?110:180))%2:0;s.img.setTexture('bz_'+b.k+f).setFlipX((b.dir||1)<0)}
   s.img.setPosition(Math.round(b.x),Math.round(b.y)).setDepth(b.y);if(b.flash>time)s.img.setTintFill(0xffffff);else s.img.clearTint();
   const K=KINDS[b.k],hurt=b.hp<K.hp;s.bg.setVisible(hurt).setPosition(Math.round(b.x-13),Math.round(b.y-(K.person?52:34))).setDepth(9e5);s.bar.setVisible(hurt).setPosition(Math.round(b.x-12),Math.round(b.y-(K.person?52:34))).setDepth(9e5+1).setScale(Math.max(0,b.hp/K.hp),1);b.mv=0}
  for(const[id,s]of this.spr)if(!seen.has(id)&&!s.dead){s.img.destroy();s.bg.destroy();s.bar.destroy();this.spr.delete(id)}}
 clear(){for(const[,s]of this.spr){if(!s.dead){s.img.destroy();s.bg.destroy();s.bar.destroy()}}this.spr.clear();for(const h of this.help)if(h.hp>0)h.img.destroy();this.help=[]}
 destroy(){this.clear();this.hbg.destroy();this.hbar.destroy()}}
