// life.js: the town's everyday bustle. Townsfolk run errands between doors, stop to chat, shop at the market and
// sip tea; guards stand at the yamen gate; a hawker calls his wares; children play; hens peck; a dog roams;
// sampans pole along the river and canal; chimney smoke rises and birds cross the sky.
import {offerFor} from './quests.js';
import {S} from './state.js';
import {T} from './art.js';
import {face} from './chars.js';
import {W,H,at,isW,blds,done,door,roadPath,pop,bld} from './town.js';
import {residents,visitor,traveller,ensureTex,lookOf} from './villagers.js';
import {TOWNS,B,SEAS} from './data.js';
import {assist,release} from './town.js';
const trade={farmer:['paddy','greens','soy','wheat'],smith:['smithy','armourer'],weaver:['silk','worm'],carpenter:['saw','cartwright'],potter:['kiln','tilekiln'],'tea picker':['tea','teawk'],cook:['mill','brew'],scribe:['printer','papermill']};
const upkeep=b=>['yard','warehouse'].includes(b.k)?'Sorting':b.k==='house'?'Sweeping':'';
function ready(b){
 if(!b||bld(b.id)!==b||b.site||b.upg||b.out>=4||S.visiting||S.night)return false;
 if(upkeep(b))return true;
 const d=B[b.k];
 if(!(b.prio?S.staffP??1:S.staff??1))return false;
 return d.kind==='make'?b.working:d.kind==='farm'&&(!d.seas||SEAS[d.seas][S.m]>0)
}
function offDuty(f){
 if(!f.duty)return;
 release(f.duty.site,f);f.duty=null;f.goal=null;f.wait=.6;f.path=[];f.jx=f.jy=null
}
function clockIn(f){
 f.duty.here=true;f.wait=12;f.vx=f.vy=0;assist(f.duty.site,f)
}
function shift(life,f){
 if(S.visiting||S.night||f.person.home==null||f.person.age==='youth'||life.t<(f.breakUntil||0))return false;
 f.breakUntil=life.t+3;
 const booked=new Set(life.folk.map(o=>o.duty?.site));
 const match=b=>trade[f.person.job]?.includes(b.k)?10:0;
 const score=b=>(upkeep(b)?(b.k==='house'?0:4):20)+match(b)+(b.prio?4:0)-Math.hypot(b.x-f.tile[0],b.y-f.tile[1])*.08;
 for(const b of blds().filter(b=>!booked.has(b)&&ready(b)).sort((a,b)=>score(b)-score(a))){
  const d=door(b),r=d&&roadPath(f.tile,d);if(!r?.length)continue;
  f.path=r.slice(1);f.goal={b,d};f.duty={site:b,here:false,chore:upkeep(b)};
  if(!f.path.length)clockIn(f);
  return true
 }
 return false
}
import * as PA from './pacts.js';
import * as WX from './weather.js';
import {DAY_S} from './trade.js';
import {SFX} from './audio.js';
const dayP=()=>((S.dayT||0)%DAY_S)/DAY_S;
// places a traveller comes to see
const VENUES=['teahouse','jiulou','qinglou','inn','market','nightmkt','den','shopf','silkshop','chinashop','teashop','wineshop','pharmacy','moneychg','temple','bunshop','wuguan'];
const trips=[];

const rnd=a=>a[Math.floor(Math.random()*a.length)];
const BUBBLES=['dots','dots','note','heart','coin','tea','bang'];
export default class Life{
 constructor(sc){this.sc=sc;this.folk=[];this.extra=[];this.boats=[];this.puffs=[];this.birds=[];this.t=0;this.roadsAt=-1;this.scanT=0;this.smokeT=0;this.birdT=6;this.setup()}
 setup(){const sc=this.sc;
  // guards at the yamen gate
  const ym=blds().find(b=>b.k=='yamen');if(ym){const dx=(ym.x+Math.floor(ym.w/2))*T+16,dy=(ym.y+ym.h)*T+30;for(const o of[-26,26]){const g=sc.add.image(dx+o,dy,'c_soldier_downi').setOrigin(.5,1).setDepth(dy);this.extra.push({img:g,k:'guard',t:Math.random()*5,o})}}
  // hens near houses, a dog, two children
  const houses=blds().filter(b=>b.k=='house');for(let i=0;i<Math.min(6,2+houses.length);i++){const h=houses[i%Math.max(1,houses.length)];const x=h?h.x*T+Math.random()*40:24*T,y=h?(h.y+1)*T+8+Math.random()*16:15*T;
   this.extra.push({k:'hen',img:sc.add.image(x,y,'l_hen0').setOrigin(.5,1),x,y,hx:x,hy:y,t:Math.random()*3,dx:0,dy:0})}
  this.extra.push({k:'dog',img:sc.add.image(25*T,15*T,'l_dog0').setOrigin(.5,1),x:25*T,y:15*T,t:0,tx:25*T,ty:15*T});
  for(let i=0;i<2;i++)this.extra.push({k:'kid',img:sc.add.image(17*T,16*T,'c_child_downi').setOrigin(.5,1),x:16*T+i*20,y:16*T+20,t:0,tx:17*T,ty:16*T,ph:i});
  // grazing herds at pastures, deer and boar in the woods, fish leaping in the water
  const animal=(k,x,y,rng)=>this.extra.push({k:'beast',sp:k,img:sc.add.image(x,y,'l_'+k+'0').setOrigin(.5,1),x,y,hx:x,hy:y,rng,t:Math.random()*3,dx:0,dy:0});
  for(const b of blds().filter(b=>b.k=='ranch'&&done(b)))for(let i=0;i<4;i++)animal(i%2?'sheep':'ox',(b.x+1)*T+(Math.random()-.5)*60,(b.y+b.h)*T+6+Math.random()*24,40);
  const woods=[],water=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c.t=='F'&&!c.wild)woods.push([x,y]);if(c.t=='R'&&!c.road)water.push([x,y])}
  const nw=Math.min(8,Math.floor(woods.length/18));for(let i=0;i<nw;i++){const[x,y]=rnd(woods);animal(Math.random()<.6?'deer':'boar',x*T+16,y*T+28,56)}
  for(let i=0;i<Math.min(4,Math.floor(water.length/25));i++){const[x,y]=rnd(water);this.extra.push({k:'fish',img:sc.add.image(x*T+16,y*T+20,'l_fish0').setOrigin(.5,1).setVisible(false),x:x*T+16,y:y*T+20,t:2+Math.random()*8,ph:0,cells:water})}
  // boats on the river and the Grand Canal
  this.water=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c.t=='R'||c.t=='C')this.water.push([x,y])}
  for(let i=0;i<5;i++)this.spawnBoat(i);
  // v1.04 moored covered boats tied up beside streets and steps (static images, no per-frame cost)
  this.moored=[];const isWt=c=>c&&(c.t=='R'||c.t=='C')&&!c.road;const taken=new Set();
  for(const[x,y]of this.water){if(this.moored.length>=8)break;const c=at(x,y);if(!isWt(c)||Math.random()<.6)continue;if([[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>{const n=at(x+a,y+b);return!n||!n.road||isW(n)}))continue;
   let near=0;for(const k of taken){const[a,b]=k.split(',').map(Number);if(Math.abs(a-x)+Math.abs(b-y)<5)near=1}if(near)continue;taken.add(x+','+y);
   const ew=isWt(at(x-1,y))&&isWt(at(x+1,y));const img=sc.add.image(x*T+16,y*T+(ew?24:30),ew?'l_wupengm':'l_wupengmv').setOrigin(.5,.8).setDepth(y*T).setFlipX(Math.random()<.5);this.moored.push(img)}}
 spawnBoat(i){const sc=this.sc;const canal=i==0||i==3;const lane=[];if(canal){for(let y=0;y<H;y++){const c=at(12,y);if(c&&c.t=='C')lane.push([12,y])}}else{for(let x=0;x<W;x++){let best=null;for(let y=18;y<H;y++){const c=at(x,y);if(c&&c.t=='R'){best=[x,y];if(Math.abs(y-25)<3)break}}if(best)lane.push(best)}}
  if(lane.length<4)return;const dir=Math.random()<.5?1:-1;const img=sc.add.image(0,0,canal?'l_wupengv0':'l_wupeng0').setOrigin(.5,.7);
  this.boats.push({img,lane,k:dir>0?0:lane.length-1,dir,f:Math.random(),spd:.25+Math.random()*.15,canal,cargo:i%2==1})}
 roads(){if(this.roadsAt>0&&this.t-this.roadsAt<8)return this.rd;this.roadsAt=this.t;this.rd=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(at(x,y).road)this.rd.push([x,y]);
  // the way in from the wider world: road tiles at the map edge, or else the road nearest to an edge
  this.gates=this.rd.filter(([x,y])=>x<=0||y<=0||x>=W-1||y>=H-1);if(!this.gates.length&&this.rd.length){const e=([x,y])=>Math.min(x,y,W-1-x,H-1-y);const m=Math.min(...this.rd.map(e));this.gates=this.rd.filter(r=>e(r)==m)}
  this.venues=blds().filter(b=>done(b)&&VENUES.includes(b.k)&&door(b));
  this.poi=[];for(const b of blds()){if(!done(b))continue;const d=door(b);if(!d)continue;const w=b.k=='market'||b.k=='teahouse'?4:b.k=='house'?1:2;for(let i=0;i<w;i++)this.poi.push({d,b})}return this.rd}
 // the cast: every resident of a finished house, plus a few visitors passing through
 cast(){const res=residents(blds().filter(b=>b.k=='house'&&done(b)));const nv=Math.max(2,6-Math.floor(res.length/3));const vis=[];for(let i=0;i<nv;i++)vis.push(visitor(i));
  if(S.visiting)return res.concat(vis);
  // travellers: more as the town grows, as trade contracts link it to other towns, and as its venues draw custom
  this.roads();const nt=this.venues&&this.venues.length?Math.min(24,2+Math.floor(pop()/40)+Object.keys(S.pacts||{}).length*2+Math.round((S.diners||0)/6)+this.venues.length):0;
  const from=this.fromList();for(let i=0;i<nt;i++){trips[i]=trips[i]||0;vis.push(traveller(i,trips[i],from[(i*7+trips[i]*3)%from.length]))}return res.concat(vis)}
 // where travellers come from: towns you trade with first, then the nearest towns on the realm map
 fromList(){if(this._from&&this.t-this._fromT<20)return this._from;const home=TOWNS.find(t=>t.home);const near=TOWNS.filter(t=>!t.home).sort((a,b)=>Math.hypot(a.x-home.x,a.y-home.y)-Math.hypot(b.x-home.x,b.y-home.y)).slice(0,6);
  const pk=TOWNS.filter(t=>!t.home&&(S.pacts||{})[t.id]);this._from=[...pk,...pk,...near].map(t=>t.n);this._fromT=this.t;return this._from}
 spawn(person){const rd=this.roads();if(!rd.length)return null;let start=null;if(person.traveller&&this.gates.length)start=rnd(this.gates);const h=person.home&&bld(person.home);if(h){const d=door(h);if(d)start=d}if(!start)start=rnd(rd);
  const look=lookOf(person);
  // Share the walking frames, keeping each resident's identity and job separate.
  const key=look.cast?'cast_'+look.cast:'v'+person.id;
  ensureTex(this.sc,key,look);const[x,y]=start;const img=this.sc.add.image(x*T+16,y*T+22,'c_'+key+'_downi').setOrigin(.5,1);
  return{person,key,x:x*T+16,y:y*T+22,tile:[x,y],path:[],wait:person.traveller?.2:Math.random()*2,visits:0,img,spd:32+Math.random()*18,lane:(Math.random()-.5)*14,bub:null,bt:0,vx:0,vy:0,walkT:Math.random()*999,inside:0}}
 pick(f){const rd=this.roads();const h=f.person.home&&bld(f.person.home);let goal;
  if(f.person.traveller){const want=2+(f.person.seed%2);let g2=null;if(f.visits<want&&this.venues.length){const b=rnd(this.venues);g2={d:door(b),b,venue:1}}else if(this.gates.length)g2={d:rnd(this.gates),leave:1};
   if(g2){const p=roadPath(f.tile,g2.d);if(p&&p.length>1){f.path=p.slice(1);f.goal=g2;return}if(g2.leave||!p){f.goal={leave:1};f.path=[];this.leave(f);return}}f.wait=1;return}
  if(shift(this,f))return;
  if(S.night&&Math.random()<.55){const nm=blds().find(b=>b.k=='nightmkt'&&done(b));const d=nm&&door(nm);if(d){const p=roadPath(f.tile||[Math.round(f.x/T-.5),Math.round(f.y/T-.7)],d);if(p&&p.length){f.path=p;f.goal={b:nm};return}}}
  // v1.03 daily rhythm (Alvin): streets fill in the morning, rush at noon, empty after dusk except the night market
  const ph=dayP(),homeP=ph<.06?.75:ph<.2?.3:ph<.42?.12:ph<.55?.3:ph<.68?.6:.9;if(h&&Math.random()<homeP){const d=door(h);if(d)goal={d,home:1}}if(!goal){if(this.poi.length&&Math.random()<.7)goal=rnd(this.poi);else goal={d:rnd(rd)}}
  const p=roadPath(f.tile,goal.d);if(p&&p.length>1){f.path=p.slice(1);f.goal=goal}else if(goal.home&&p){f.goal=goal;f.inside=4+Math.random()*8;f.img.setVisible(false)}else f.wait=1+Math.random()*2}
 // a traveller walks off the map: the next one from that slot sets out from another town
 leave(f){f.img.setVisible(false);f.inside=1e9;f.gone=1;trips[f.person.slot]=(trips[f.person.slot]||0)+1;this.castT=Math.min(this.castT,.5)}
 // who is under the pointer?
 at(wx,wy){let best=null,bd=1e9;for(const f of this.folk){if(!f.img.visible)continue;const dx=wx-f.x,dy=wy-(f.y-14);const d=Math.abs(dx)*1.2+Math.abs(dy);if(Math.abs(dx)<12&&Math.abs(dy)<18&&d<bd){bd=d;best=f}}return best}
 say(f,k,secs=2.2){if(f.bub)f.bub.destroy();f.bub=this.sc.add.image(f.x,f.y-39,'l_b_'+k).setOrigin(.5,1).setDepth(9e5-1);f.bt=secs}
 update(dt,time){const sc=this.sc;this.t+=dt;this.rhythm(dt,time);
  // ---- townsfolk ----
  this.castT=(this.castT||0)-dt;if(this.castT<=0){this.castT=2;const cast=this.cast(),ids=new Set(cast.map(p=>p.id));
   for(let i=this.folk.length-1;i>=0;i--){const f=this.folk[i];if(!ids.has(f.person.id)){offDuty(f);f.img.destroy();if(f.bub)f.bub.destroy();this.folk.splice(i,1)}}
   const have=new Set(this.folk.map(f=>f.person.id));for(const p of cast)if(!have.has(p.id)){const f=this.spawn(p);if(f)this.folk.push(f)}}
  for(const f of this.folk){if(f.bub){f.bt-=dt;f.bub.setPosition(Math.round(f.x),Math.round(f.y-35));if(f.bt<=0){f.bub.destroy();f.bub=null}}
   if(f.duty){
    const next=f.path[0],d=door(f.duty.site);
    if(f.flee||!ready(f.duty.site)||!d||d[0]!==f.goal?.d?.[0]||d[1]!==f.goal?.d?.[1]||(next&&!at(...next)?.road))offDuty(f);
    else if(f.duty.here&&!f.talking&&f.wait<=dt){offDuty(f);f.breakUntil=this.t+6}
   }
   if(f.talking){f.img.setTexture(face(f.key,f.lx||0,f.ly||1,false,0).k).setFlipX(face(f.key,f.lx||0,f.ly||1,false,0).flip);continue}
   if(f.flee){const dx=f.fx-f.x,dy=f.fy-f.y,d=Math.hypot(dx,dy);if(d<4){f.flee=0;f.hid=1;f.inside=1e9;f.img.setVisible(false);if(f.bub){f.bub.destroy();f.bub=null}continue}const v=Math.min(d,98*dt);f.x+=dx/d*v;f.y+=dy/d*v;const fr=face(f.key,dx,dy,true,time*1.6);f.img.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(f.x),Math.round(f.y)).setDepth(f.y);continue}
   if(f.inside>0){f.inside-=dt;if(f.inside<=0){f.img.setVisible(true);f.wait=.5}continue}
   let tvx=0,tvy=0;
   if(f.wait>0){f.wait-=dt;if(f.wait<=0&&!f.path.length)this.pick(f)}
   else if(f.path.length){const[tx,ty]=f.path[0];const last=f.path.length==1;if(last&&f.jx==null){f.jx=f.goal&&f.goal.home?0:(Math.random()-.5)*22;f.jy=f.goal&&f.goal.home?-4:(Math.random()-.5)*10}const gx=tx*T+16+(last?f.jx:f.lane*(ty!=f.tile[1]?1:0)),gy=ty*T+22+(last?f.jy:f.lane*.5*(tx!=f.tile[0]?1:0));const dx=gx-f.x,dy=gy-f.y,d=Math.hypot(dx,dy);
    if(d<4){f.tile=[tx,ty];f.path.shift();if(!f.path.length){f.jx=f.jy=null;f.wait=2+Math.random()*5;const g=f.goal||{},b=g.b;
     if(f.duty){clockIn(f);continue}
     if(g.leave){this.leave(f);continue}
     if(g.venue){f.visits++;f.inside=4+Math.random()*7;f.img.setVisible(false);f.vx=f.vy=0;continue}
     if(g.home){const ph=dayP();f.inside=(ph>.62||ph<.05?40+Math.random()*50:ph>.25&&ph<.42?2+Math.random()*4:5+Math.random()*10)*(WX.raining()?1.8:1);f.img.setVisible(false);f.vx=f.vy=0}
     else if(b){if(b.k=='market')this.say(f,Math.random()<.6?'coin':'dots');else if(b.k=='teahouse')this.say(f,'tea');else if(Math.random()<.3)this.say(f,'dots')}}}
    else{tvx=dx/d*f.spd;tvy=dy/d*f.spd}}
   else this.pick(f);
   const a=Math.min(1,dt*8);f.vx+=(tvx-f.vx)*a;f.vy+=(tvy-f.vy)*a;f.x+=f.vx*dt;f.y+=f.vy*dt;const sp=Math.hypot(f.vx,f.vy);f.walkT+=dt*1000*Math.max(.5,sp/45);
   const fr=face(f.key,f.vx||f.lx||0,f.vy||f.ly||1,sp>8,f.walkT);if(sp>8){f.lx=f.vx;f.ly=f.vy}f.img.setTexture(fr.k).setFlipX(fr.flip).setPosition(Math.round(f.x),Math.round(f.y)).setDepth(f.y)}
  // neighbours who stop near each other strike up a chat
  this.scanT-=dt;if(this.scanT<=0){this.scanT=.8;const idle=this.folk.filter(f=>!f.duty&&f.wait>0&&!f.bub&&f.img.visible&&!f.talking);for(let i=0;i<idle.length;i++)for(let j=i+1;j<idle.length;j++){const A=idle[i],B=idle[j];if(Math.hypot(A.x-B.x,A.y-B.y)<40&&Math.random()<.5){this.say(A,rnd(BUBBLES));B.wait=Math.max(B.wait,2);setTimeout(()=>{if(B.img.active)this.say(B,rnd(BUBBLES))},900);A.lx=B.x-A.x;A.ly=B.y-A.y;B.lx=A.x-B.x;B.ly=A.y-B.y}}
   // the odd passer-by calls out at random
   for(const f of this.folk)if(!f.bub&&f.img.visible&&!f.talking&&offerFor(f.person)&&Math.random()<.5)this.say(f,'bang',1.4);
   const w=this.folk.filter(f=>!f.bub&&f.path.length&&f.img.visible);if(w.length&&Math.random()<.25)this.say(rnd(w),rnd(['dots','note','bang']),1.6)}
  // ---- guards, hens, dog, kids ----
  for(const e of this.extra){e.t-=dt;
   if(e.k=='guard'){if(e.t<=0){e.t=3+Math.random()*5;const d=Math.random();e.img.setTexture(d<.6?'c_soldier_downi':'c_soldier_sidei').setFlipX(e.o<0?d>.8:d<.8)}}
   else if(e.k=='beast'){if(e.dead)continue;const hp=this.sc.hp;const fx=hp?e.x-hp.x:99,fy=hp?e.y-hp.y:99,hd=Math.hypot(fx,fy),wild=e.sp=='deer'||e.sp=='boar';
    if(wild&&hd<70){e.dx=fx/hd*(e.sp=='deer'?80:50);e.dy=fy/hd*50;e.t=.6;e.hx=e.x+e.dx*.6;e.hy=e.y+e.dy*.6}
    else if(e.t<=0){e.t=1.5+Math.random()*3;if(Math.random()<.45){e.dx=(Math.random()-.5)*24;e.dy=(Math.random()-.5)*12}else e.dx=e.dy=0}
    const px=e.x,py=e.y,wet=(x,y)=>{const c=at(Math.floor(x/T),Math.floor((y-4)/T));return c&&(isW(c)||c.t=='S')};
    e.x=Math.max(e.hx-e.rng,Math.min(e.hx+e.rng,e.x+e.dx*dt));e.y=Math.max(e.hy-e.rng/2,Math.min(e.hy+e.rng/2,e.y+e.dy*dt));const mv=e.dx||e.dy;
    // v2.04: at the water a frightened deer runs along the bank; it used to bounce in and out of it every frame
    if(wet(e.x,e.y)&&!wet(px,py)){if(!wet(e.x,py))e.y=py;else if(!wet(px,e.y))e.x=px;else{e.x=px;e.y=py}if(!(wild&&hd<70)){e.dx=-e.dx;e.dy=-e.dy}}
    e.img.setTexture('l_'+e.sp+(mv?Math.floor(time/(wild?120:220))%2:0)).setFlipX(e.dx<0).setPosition(Math.round(e.x),Math.round(e.y)).setDepth(e.y)}
   else if(e.k=='fish'){if(e.t<=0){if(e.ph==0){e.ph=1;e.t=.35;e.img.setTexture('l_fish0').setVisible(true)}else if(e.ph==1){e.ph=2;e.t=.5;e.img.setTexture('l_fish1')}else{e.ph=0;e.t=3+Math.random()*9;e.img.setVisible(false);const[x,y]=rnd(e.cells);e.x=x*T+16;e.y=y*T+20}}
    e.img.setPosition(e.x,e.y-(e.ph==1?4:0)).setDepth(e.y)}
   else if(e.k=='hen'){if(e.t<=0){e.t=.6+Math.random()*1.6;if(Math.random()<.5){e.dx=(Math.random()-.5)*30;e.dy=(Math.random()-.5)*16;e.peck=0}else{e.dx=e.dy=0;e.peck=1}}
    const tx=Math.max(e.hx-30,Math.min(e.hx+30,e.x+e.dx*dt)),ty=Math.max(e.hy-12,Math.min(e.hy+12,e.y+e.dy*dt));e.x=tx;e.y=ty;const moving=e.dx||e.dy;
    e.img.setTexture(e.peck&&Math.floor(time/260)%2?'l_hen0p':'l_hen'+(moving?Math.floor(time/150)%2:0)).setFlipX(e.dx<0).setPosition(Math.round(e.x),Math.round(e.y)).setDepth(e.y)}
   else if(e.k=='dog'||e.k=='kid'){const fast=e.k=='kid'?46:38;if(e.t<=0||Math.hypot(e.tx-e.x,e.ty-e.y)<4){e.t=2+Math.random()*4;const rd=this.roads();if(e.k=='kid'&&e.ph==1){const o=this.extra.find(x=>x.k=='kid'&&x.ph==0);e.tx=o.x+(Math.random()-.5)*20;e.ty=o.y+(Math.random()-.5)*10;e.t=.8}else if(rd.length){const[x,y]=rnd(rd);const d=Math.hypot(x*T-e.x,y*T-e.y);if(d<T*10){e.tx=x*T+16;e.ty=y*T+20}}}
    const dx=e.tx-e.x,dy=e.ty-e.y,d=Math.hypot(dx,dy),mv=d>3&&e.t<(e.k=='kid'?99:3);if(mv){e.x+=dx/d*fast*dt;e.y+=dy/d*fast*dt}
    if(e.k=='dog')e.img.setTexture('l_dog'+(mv?Math.floor(time/140)%2:0)).setFlipX(dx<0);else{const fr=face('child',dx,dy,mv,time*1.3+e.ph*200);e.img.setTexture(fr.k).setFlipX(fr.flip)}
    e.img.setPosition(Math.round(e.x),Math.round(e.y)).setDepth(e.y)}}
  // ---- boats ----
  for(const b of this.boats){b.f+=dt*b.spd;while(b.f>=1){b.f-=1;b.k+=b.dir;if(b.k<=0||b.k>=b.lane.length-1){b.dir*=-1;b.k=Math.max(0,Math.min(b.lane.length-1,b.k))}}
   const a=b.lane[b.k],n=b.lane[Math.max(0,Math.min(b.lane.length-1,b.k+b.dir))];const x=(a[0]+(n[0]-a[0])*b.f)*T+16,y=(a[1]+(n[1]-a[1])*b.f)*T+20+Math.sin(time/500+b.k)*1.2;
   b.img.setPosition(Math.round(x),Math.round(y)).setDepth(y-10).setTexture((b.canal?'l_wupengv':b.cargo?'l_wupengc':'l_wupeng')+(Math.floor(time/600)%2)).setFlipX(b.canal?false:b.dir<0).setFlipY(b.canal&&b.dir<0)}
  // ---- chimney smoke ----
  this.smokeT-=dt;if(this.smokeT<=0){this.smokeT=.35;const hs=blds().filter(b=>(b.k=='house'&&b.p>0&&b.l<=2)||(b.working&&['kiln','brew','teawk','saltw'].includes(b.k)));if(hs.length){const h=rnd(hs);const x=h.x*T+(h.k=='house'?28:16),y=h.y*T-6;
   const p=sc.add.image(x,y,'l_smoke').setDepth(9e5-5).setAlpha(.7).setScale(.6);sc.tweens.add({targets:p,y:y-30,x:x+8+Math.random()*6,alpha:0,scale:1.6,duration:2600,onComplete:()=>p.destroy()})}}
  // ---- birds crossing ----
  this.birdT-=dt;if(this.birdT<=0){this.birdT=10+Math.random()*14;const cam=sc.cameras.main,v=cam.worldView;const y0=v.y+Math.random()*v.height*.6,dir=Math.random()<.5?1:-1,x0=dir>0?v.x-40:v.right+40;
   for(let i=0;i<5;i++){const b=sc.add.image(x0-dir*i*10,y0+Math.abs(i-2)*7,'l_bird0').setDepth(9e5-2).setFlipX(dir<0);const sh=sc.add.image(b.x,b.y+60,'l_bird0').setTint(0).setAlpha(.18).setDepth(5);
    this.birds.push({b,sh,dir,ph:i})}}
  for(let i=this.birds.length-1;i>=0;i--){const o=this.birds[i];o.b.x+=o.dir*60*dt;o.sh.x=o.b.x+10;o.b.setTexture('l_bird'+(Math.floor(time/180+o.ph)%2));o.sh.setTexture(o.b.texture.key);const v=sc.cameras.main.worldView;if(o.b.x<v.x-200||o.b.x>v.right+200){o.b.destroy();o.sh.destroy();this.birds.splice(i,1)}}}
 // a raid: everyone runs for the nearest house and bars the door
 panic(){const hs=blds().filter(b=>b.k=='house'&&done(b));for(const f of this.folk){if(!f.img.visible||f.talking)continue;let best=null,bd=1e9;for(const h of hs){const d=door(h);if(!d)continue;const dd=Math.hypot(d[0]*T+16-f.x,d[1]*T+16-f.y);if(dd<bd){bd=dd;best=d}}
  if(best){f.flee=1;f.fx=best[0]*T+16;f.fy=best[1]*T+18;f.path=[];this.say(f,'bang',1.2)}}for(const e of this.extra)if(e.k=='kid'||e.k=='hen'){e.img.setVisible(false);e.hidden=1}}
 allClear(){for(const f of this.folk){if(f.flee||f.hid){f.flee=0;f.hid=0;f.inside=.5+Math.random()*3}}for(const e of this.extra)if(e.hidden){e.img.setVisible(true);e.hidden=0}}
 // umbrellas in the rain; a night watchman walks the main street striking his bamboo clapper each watch
 rhythm(dt,time){const sc=this.sc,rain=WX.raining();
  for(const f of this.folk){if(rain&&f.img.visible&&!f.flee){if(!f.umb)f.umb=sc.add.image(0,0,'sp_umb').setOrigin(.5,1);f.umb.setVisible(true).setPosition(Math.round(f.x),Math.round(f.y-33)).setDepth(f.y+1)}else if(f.umb){f.umb.destroy();f.umb=null}}
  const ph=dayP(),night=ph>.64||ph<.04;
  if(night){if(!this.watch){const rd=this.roads();if(rd.length){const a=rnd(rd);this.watch={img:sc.add.image(a[0]*T+16,a[1]*T+22,'c_soldier_downi').setOrigin(.5,1),lamp:sc.add.image(0,0,'sp_wx_snow').setTint(0xffc860).setScale(1.6),x:a[0]*T+16,y:a[1]*T+22,path:[],tile:a,clap:2}}}
   const w=this.watch;if(w){if(!w.path.length){const rd=this.roads();const g=rnd(rd);const p=g&&roadPath(w.tile,g);if(p&&p.length>1)w.path=p.slice(1)}
    if(w.path.length){const[tx,ty]=w.path[0],gx=tx*T+16,gy=ty*T+22,dx=gx-w.x,dy=gy-w.y,d=Math.hypot(dx,dy);if(d<3){w.tile=[tx,ty];w.path.shift()}else{const v=Math.min(d,26*dt);w.x+=dx/d*v;w.y+=dy/d*v}const fr=face('soldier',dx,dy,true,time);w.img.setTexture(fr.k).setFlipX(fr.flip)}
    w.img.setPosition(Math.round(w.x),Math.round(w.y)).setDepth(w.y);w.lamp.setPosition(Math.round(w.x)+9,Math.round(w.y)-22).setDepth(w.y+1).setAlpha(.7+Math.sin(time/120)*.2);
    w.clap-=dt;if(w.clap<=0){w.clap=7;const t=sc.add.text(w.x,w.y-39,'tok tok!',{fontFamily:'Nunito',fontSize:'10px',fontStyle:'bold',color:'#ffe8b0',stroke:'#2a1a10',strokeThickness:3}).setOrigin(.5,1).setDepth(9e5).setResolution(2);sc.tweens.add({targets:t,y:t.y-14,alpha:0,duration:1400,onComplete:()=>t.destroy()});
     if(sc.cameras.main.worldView.contains(w.x,w.y)&&SFX.clap)SFX.clap()}}}
  else if(this.watch){this.watch.img.destroy();this.watch.lamp.destroy();this.watch=null}}
 destroy(){(this.moored||[]).forEach(m=>m.destroy());this.moored=[];if(this.watch){this.watch.img.destroy();this.watch.lamp.destroy();this.watch=null}for(const f of this.folk)if(f.umb)f.umb.destroy();for(const f of this.folk){f.img.destroy();if(f.bub)f.bub.destroy()}for(const e of this.extra)e.img.destroy();for(const b of this.boats)b.img.destroy();for(const o of this.birds){o.b.destroy();o.sh.destroy()}this.folk=[];this.extra=[];this.boats=[];this.birds=[]}
}
