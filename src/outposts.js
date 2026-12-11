// outposts.js: resource sites across the realm (Alvin): copper, iron, silver and jade in the hills, gold in streams,
// salt pans on the coast, herb gardens under the peaks, horse pastures on the northern frontier. Many start in
// bandit, beast or Jin hands. Drive them out,
// pay to set up and leave a garrison, and the outpost yields every month. Bandits come back to take them.
import * as GEO from './geo.js';
import {S,bus,log} from './state.js';
import {rat,passable,bands} from './realm.js';
import {mk,gName} from './art.js';
import {TOWNS,GN} from './data.js';
import {addGood} from './town.js';
import * as ST from './story.js';
import {cargoCap,cargoUsed} from './game.js';

// Alvin: realm sites are rare and strategic, never what a town already makes (no timber or fishing camps).
// Horses are scarce in Song lands: one pasture on the northern frontier; the great herds are in Jin and Xia country.
export const KINDS={
 copper:{n:'Copper diggings',out:{copper:4},coin:150,gar:4,ok:c=>c.t=='H'||c.t=='m',occ:'bandit',d:'Shallow pits and a crushing floor in the hills. Copper is minted into coin.'},
 iron:{n:'Iron diggings',out:{iron:4},coin:150,gar:4,ok:c=>c.t=='H'||c.t=='m',occ:'bandit',d:'Red earth seams worked by charcoal-burners and diggers. Iron makes spears, crossbows and armour.'},
 salt:{n:'Salt pans',out:{salt:3},coin:200,gar:3,ok:c=>c.t=='B',occ:'bandit',permit:1,d:'Brine boiled in iron pans on the shore. Salt is a state monopoly: you need a permit.'},
 herbs:{n:'Herb gardens',out:{herbs:1},coin:120,gar:3,ok:(c,x,y)=>(c.t=='H'||c.t=='m')&&nearT(x,y,['M']),occ:'beast',d:'Hermit gatherers dig ginseng and lingzhi on the high slopes.'},
 jade:{n:'Jade quarry',out:{jade:1},coin:220,gar:4,ok:(c,x,y)=>(c.t=='H'||c.t=='m')&&nearT(x,y,['M']),occ:'bandit',d:'Green stone cut from a mountain seam. Each block is worth a small fortune.'},
 silver:{n:'Silver mine',out:{silver:2},coin:240,gar:5,ok:c=>c.t=='H'||c.t=='m',occ:'bandit',d:'Galena galleries in the southern hills. Silver pays tribute and buys armies.'},
 gold:{n:'Gold placer',out:{gold:1},coin:260,gar:5,ok:(c,x,y)=>(c.t=='H'||c.t=='m')&&nearT(x,y,['R']),occ:'bandit',d:'Gold washed from a mountain stream. Every gang in the hills wants it.'},
 horses:{n:'Horse pasture',out:{horse:1},coin:300,gar:5,ok:(c,x,y)=>(c.t=='P'||c.t=='H'||c.t=='N')&&y<GEO.ty(36.9)&&y>GEO.ty(41.5)&&x>GEO.tx(109)&&(!c.realm||c.realm=='liao'),occ:'jin',d:'Frontier grassland where a herd can be raised. Song has few: every warhorse counts.'}};
const PLAN={copper:2,iron:2,salt:2,herbs:2,jade:2,silver:2,gold:1,horses:2};
// old saves: timber, fishing and tea camps turn into rarer finds
const OLDK={timber:'silver',fish:'jade',tea:'herbs'};
const nearT=(x,y,ts)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const o=rat(x+dx,y+dy);if(o&&ts.includes(o.t))return true}return false};
const now=()=>S.y*12+S.m;
export function sites(){if(!S.sites)gen();for(const x of S.sites)if(OLDK[x.k])x.k=OLDK[x.k];return S.sites}
function gen(){S.sites=[];let id=0;const taken=[];const far=(x,y)=>TOWNS.every(t=>Math.hypot(t.x-x,t.y-y)>4)&&taken.every(([a,b])=>Math.hypot(a-x,b-y)>5);
 for(const k in PLAN){const K=KINDS[k];let n=PLAN[k];for(let tries=0;tries<4000&&n>0;tries++){const x=Math.floor(Math.random()*76),y=Math.floor(Math.random()*66);const c=rat(x,y);
   if(!c||(c.realm&&!(k=='horses'&&c.realm=='liao'))||c.town||c.ring||c.ecity||c.lair||c.fort||c.ruin||!passable(x,y)||!K.ok(c,x,y)||!far(x,y))continue;taken.push([x,y]);n--;
   const held=K.occ=='jin'||Math.random()<.6;const beast=K.occ=='jin'?'jin':K.occ=='beast'?(Math.random()<.5?'tiger':Math.random()<.5?'wolf':'bear'):'bandit';
   S.sites.push({id:id++,k,x,y,own:0,gar:0,st:{},fort:0,cart:0,occ:held?{k:beast,str:beast=='jin'?60+Math.floor(Math.random()*30):beast=='bandit'?25+Math.floor(Math.random()*30)+(K.coin>200?20:0):18+Math.floor(Math.random()*24)}:null})}}}
// mark the tiles so the hero stops there, like lairs and ruins
export function place(){for(const s of sites()){const c=rat(s.x,s.y);if(c)c.site=s.id+1}}
export const get=id=>sites().find(s=>s.id==id);
export const owned=()=>sites().filter(s=>s.own);
const guards=()=>(S.party.yamen||0)+(S.party.biaoju||0)+(S.party.merc||0)+(S.party.army||0);
export const defense=s=>s.gar*5+(s.fort?30:0);
export function why(s){const K=KINDS[s.k];if(s.own)return'';if(s.occ)return s.occ.k=='jin'?'Jin riders graze their herds here. Drive them out first.':s.occ.k=='bandit'?'Bandits hold it. Drive them out first.':`A ${s.occ.k=='bear'?'moon bear':s.occ.k} prowls here. Kill it first.`;
 if(S.coin<cost(s))return`Setting it up costs ${cost(s)} cash`+(K.permit&&!permit()?' (with the salt permit)':'');if(guards()<K.gar)return`You need ${K.gar} men to leave as a garrison (you have ${guards()})`;return''}
const permit=()=>S.path=='wen'||(S.rep.court||0)>=55;
export const cost=s=>{const K=KINDS[s.k];return K.coin+(K.permit&&!permit()?150:0)};
// men for the garrison come from mercenaries first, then escorts, then yamen soldiers, then the army
function takeMen(n){const out={};for(const k of['merc','biaoju','yamen','army']){const t=Math.min(n,S.party[k]||0);if(t){S.party[k]-=t;out[k]=t;n-=t}}return out}
export function claim(id){const s=get(id);const w=why(s);if(w)return w;const K=KINDS[s.k];S.coin-=cost(s);s.men=takeMen(K.gar);s.gar=K.gar;s.own=1;s.since=now();
 log(`You set up the ${K.n.toLowerCase()} and leave ${K.gar} men to guard it.`);bus.emit('realmChanged');return''}
export function addGuard(id,n){const s=get(id);if(n>0){if(guards()<n)return'No men to spare';const m=takeMen(n);for(const k in m)s.men[k]=(s.men[k]||0)+m[k];s.gar+=n}else{const k=Object.keys(s.men).find(k=>s.men[k]>0);if(!k||s.gar<=1)return'Keep at least one man there';s.men[k]--;S.party[k]=(S.party[k]||0)+1;s.gar--}return''}
export function stockade(id){const s=get(id);if(s.fort)return'';if(S.coin<120)return'A stockade costs 120 cash';S.coin-=120;s.fort=1;return''}
export function carters(id){const s=get(id);s.cart=s.cart?0:1;return''}
export function load(id){const s=get(id);const cap=cargoCap()-cargoUsed();let moved=0;for(const g in s.st){const n=Math.min(s.st[g],cap-moved);if(n<=0)continue;s.st[g]-=n;S.cargo[g]=(S.cargo[g]||0)+n;moved+=n;if(!s.st[g])delete s.st[g]}return moved?'':'Your carts are full'}
export function cleared(id){const s=get(id);const k=s.occ&&s.occ.k;s.occ=null;if(k&&k!='bandit'&&k!='jin')log('The beast is dead and the site lies open.');else log('The bandits are driven off. The site lies open.');bus.emit('realmChanged')}
// every month: owned outposts yield; carters haul to Qingshui for 2 cash a load; bandits try to take them
export function monthly(){const home=TOWNS.find(t=>t.home);
 for(const s of owned()){const K=KINDS[s.k];for(const g in K.out){const tot=Object.values(s.st).reduce((a,b)=>a+b,0);if(tot<60)s.st[g]=(s.st[g]||0)+K.out[g]}
  if(s.cart){let n=0;for(const g in s.st){let k=s.st[g];while(k>0&&S.coin>=2&&addGood(g,1)){k--;n++;S.coin-=2}s.st[g]=k;if(!k)delete s.st[g]}if(n)log(`Carters bring ${n} loads from the ${K.n.toLowerCase()}.`)}
  // bandits: more likely with a band roaming close by, and as the years darken
  const near=bands.some(b=>b.k=='bandit'&&Math.hypot(b.x-s.x,b.y-s.y)<7);const p=.08+(near?.18:0)+(S.y-1120)*.015;if(Math.random()>p)continue;
  const str=20+Math.floor(Math.random()*30)+(S.y-1120)*5;const def=defense(s);
  if(def>=str*(.7+Math.random()*.6)){const lost=Math.random()<.4?1:0;if(lost){s.gar=Math.max(1,s.gar-1);const k=Object.keys(s.men).find(k=>s.men[k]>0);if(k)s.men[k]--}
   ST.post(`Bandits beaten off at the ${K.n.toLowerCase()}`,`<h2>The ${K.n.toLowerCase()} holds</h2><p>Some ${str} bandits came down on your ${K.n.toLowerCase()} in the night. Your ${s.gar} men${s.fort?' behind the stockade':''} drove them off${lost?', losing one of their own':''}.</p><button class="btn" data-close>Good</button>`)}
  else{const st=Object.values(s.st).reduce((a,b)=>a+b,0);s.own=0;s.gar=0;s.men={};s.st={};s.cart=0;s.occ={k:'bandit',str:str+10};
   ST.post(`The ${K.n.toLowerCase()} has fallen`,`<h2>Bandits take the ${K.n.toLowerCase()}</h2><p>A band of about ${str} overran your outpost${st?` and carried off ${st} loads`:''}. Your garrison is dead or scattered. They hold it now: march there with men to take it back.</p><button class="btn" data-close>Close</button>`)}}
 bus.emit('realmChanged')}
// panel when you stand at a site
export function html(id,esc,row){const s=get(id),K=KINDS[s.k];const out=Object.entries(K.out).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ');let h=`<h2>${esc(K.n)}</h2><p>${esc(K.d)}</p>`+row('Yields each month',out);
 if(s.occ){h+=row('Held by',s.occ.k=='jin'?`Jin herdsmen-riders (strength ${s.occ.str})`:s.occ.k=='bandit'?`Bandits (strength ${s.occ.str})`:`A ${s.occ.k=='bear'?'moon bear':s.occ.k} (strength ${s.occ.str})`,'bad')+`<p><button class="btn red" data-act="siteatk" data-s="${s.id}">${s.occ.k=='bandit'||s.occ.k=='jin'?'Drive them out':'Hunt it down'}</button></p>`;return h}
 if(!s.own){const w=why(s);h+=row('Set-up cost',cost(s)+' cash'+(K.permit?(permit()?' (your rank covers the salt permit)':' (includes a 150 cash salt permit)'):''))+row('Garrison needed',K.gar+' men (you have '+guards()+')',guards()<K.gar?'bad':'ok')+`<p><button class="btn red" data-act="siteclaim" data-s="${s.id}" ${w?'disabled':''}>Set up the outpost</button></p>${w?`<p class="hint">${esc(w)}</p>`:''}<p class="hint">Bandits will try to take it back. A bigger garrison and a stockade make it safer.</p>`;return h}
 const tot=Object.values(s.st).reduce((a,b)=>a+b,0);
 h+=row('Garrison',s.gar+' men'+(s.fort?' and a stockade':''),'ok')+row('Defence',defense(s))+row('In stock',tot?Object.entries(s.st).map(([g,n])=>gName(g,n+' '+GN[g].toLowerCase())).join(' '):'nothing yet')+
  `<p><button class="mini" data-act="siteload" data-s="${s.id}" ${tot?'':'disabled'}>Load onto your carts</button> <button class="mini ${s.cart?'on':''}" data-act="sitecart" data-s="${s.id}">${s.cart?'Carters haul to Qingshui (2 cash a load)':'Hire carters to haul home monthly'}</button></p>`+
  `<p><button class="mini" data-act="siteg" data-s="${s.id}" data-n="1" ${guards()?'':'disabled'}>Add a man</button> <button class="mini" data-act="siteg" data-s="${s.id}" data-n="-1">Recall a man</button> ${s.fort?'':`<button class="mini" data-act="sitefort" data-s="${s.id}" ${S.coin<120?'disabled':''}>Build a stockade (120 cash, +30 defence)</button>`}</p>`;return h}
export function tex(add){
 const flag=mk(12,18,({r,p})=>{r(1,0,1,18,'#5a3a20');r(2,1,9,6,'#c2412d');r(2,1,9,1,'#e05a40');p(5,3,'#f4d27a');p(6,4,'#f4d27a')});add('os_flag',flag);
 const camp=mk(22,16,({r,p})=>{r(3,6,16,9,'#6a5040');r(5,3,12,4,'#8a6a50');r(9,1,4,3,'#8a6a50');r(9,9,4,6,'#2a1a10');r(2,14,18,2,'#4a3828');p(4,5,'#c2412d')});add('os_camp',camp);
 const I={copper:({r,p})=>{r(2,9,18,7,'#8a6a50');r(5,6,12,4,'#a08060');r(8,10,6,6,'#2a1a10');p(14,7,'#d08a4a');p(6,8,'#d08a4a');r(17,4,2,9,'#7a5230');r(15,4,6,1,'#7a5230')},
  iron:({r,p})=>{r(2,9,18,7,'#7a4a3a');r(5,6,12,4,'#9a5a44');r(8,10,6,6,'#2a1a10');p(14,7,'#5a5a64');p(6,8,'#5a5a64');r(17,4,2,9,'#7a5230');r(15,4,6,1,'#7a5230')},
  timber:({r,p})=>{for(let i=0;i<3;i++){r(2,10+i*2-i,16,2,'#8a5a32');p(2,10+i,'#d8b080')}r(14,3,6,8,'#6a4a30');r(13,2,8,2,'#8a6a40');p(16,6,'#b07a48')},
  salt:({r,p})=>{r(1,8,20,8,'#9ab0c0');r(3,10,6,4,'#f4f4f0');r(12,10,6,4,'#f4f4f0');r(8,3,6,5,'#6a5a50');r(10,1,2,3,'#8a8a8a')},
  fish:({r,p})=>{r(2,12,18,4,'#4a7ab0');for(let x=4;x<18;x+=3)r(x,4,1,9,'#7a5230');r(4,5,14,1,'#7a5230');p(8,8,'#c8d8e0');p(12,8,'#c8d8e0')},
  herbs:({r,p})=>{r(2,12,18,4,'#6a5a40');for(const[x,h]of[[4,6],[8,8],[12,5],[16,7]]){r(x,12-h,2,h,'#3a7a3a');p(x+1,11-h,'#c2412d')}},
  horses:({r,p})=>{r(1,13,20,3,'#7a9a4a');for(let x=2;x<20;x+=4)r(x,8,1,5,'#7a5230');r(2,9,18,1,'#7a5230');r(7,5,8,4,'#8a5a32');r(14,3,3,3,'#8a5a32');r(8,9,1,3,'#5a3a20');r(13,9,1,3,'#5a3a20')},
  tea:({r,p})=>{for(let y=4;y<16;y+=4){r(1,y+2,20,2,'#6a5a40');for(let x=2;x<20;x+=4)r(x,y,3,3,'#3a8a4a')}},
  jade:({r,p})=>{r(2,10,18,6,'#7a6a5a');r(4,6,7,5,'#5aa87a');r(5,7,3,2,'#9ad8a8');r(12,8,6,4,'#4a9a6a');p(13,9,'#9ad8a8');r(17,3,2,9,'#7a5230');r(15,3,6,1,'#7a5230')},
  silver:({r,p})=>{r(2,9,18,7,'#6a6a72');r(5,6,12,4,'#8a8a94');r(8,10,6,6,'#2a1a10');p(14,7,'#e8eef4');p(6,8,'#e8eef4');p(11,6,'#e8eef4');r(17,4,2,9,'#7a5230');r(15,4,6,1,'#7a5230')},
  gold:({r,p})=>{r(1,12,20,4,'#4a7ab0');r(5,8,12,4,'#8a6a50');r(7,9,3,1,'#f4d27a');p(12,9,'#f4d27a');p(14,10,'#f4d27a');r(3,10,4,2,'#a07a50')}};
 for(const k in I)add('os_'+k,mk(22,16,I[k]))}
// draw sites on the realm map (called from RealmScene.redraw)
// Alvin: resource sites must stand out on the realm map. A coloured badge says who holds it (red bandits, amber beasts,
// green yours, pale free), the resource icon sits on top, with a short label under it. Clicking it walks there.
export const HOLD={bandit:[0xc2412d,'Held by bandits'],beast:[0xd08a2a,'Wild beasts roam it'],own:[0x3f9a4a,'Yours'],free:[0x4a8ac8,'Unclaimed: yours to claim']};
export const holder=s=>s.own?'own':s.occ?(s.occ.k=='bandit'||s.occ.k=='jin'?'bandit':'beast'):'free';
const SHORT={copper:'Copper',iron:'Iron',salt:'Salt',herbs:'Herbs',horses:'Horses',jade:'Jade',silver:'Silver',gold:'Gold'};
// v1.13 perf: the round badge is baked once per colour (a live Graphics was re-triangulated every frame for every site)
function badge(sc,col){const k='og_'+col.toString(16);if(sc.textures.exists(k))return k;const g=sc.make.graphics({x:0,y:0},false);g.fillStyle(0x000000,.35).fillEllipse(21,36,34,10);g.fillStyle(col,1).fillCircle(21,22,17);g.fillStyle(0xf6ecd0,1).fillCircle(21,22,12);g.lineStyle(2,0x2a1a10,1).strokeCircle(21,22,17);g.generateTexture(k,42,44);g.destroy();return k}
export function draw(sc,T,over){for(const s of sites()){const y=(s.y+1)*T,x=s.x*T+16;const h=HOLD[holder(s)];
 const g=sc.add.image(x,y,badge(sc,h[0])).setOrigin(21/42,38/44).setDepth(4e5+y);over['og'+s.id]=g;
 over['os'+s.id]=sc.add.image(x,y-16,'os_'+s.k).setOrigin(.5,.5).setScale(.95).setDepth(4e5+y+.1);
 over['ol'+s.id]=sc.add.text(x,y+1,SHORT[s.k]+{own:'',bandit:' · bandits',beast:' · beasts',free:''}[holder(s)],{fontFamily:'system-ui,sans-serif',fontSize:'11px',fontStyle:'bold',color:'#fff6dc',stroke:'#2a1a10',strokeThickness:3}).setOrigin(.5,0).setDepth(4e5+y+.2);
 if(s.own)over['of'+s.id]=sc.add.image(x+14,y-26,'os_flag').setOrigin(.5,1).setDepth(y+1);else if(s.occ&&(s.occ.k=='bandit'||s.occ.k=='jin'))over['oc'+s.id]=sc.add.image(x-26,y-4,'os_camp').setOrigin(.5,1).setDepth(y+1);
 else if(s.occ)over['oc'+s.id]=sc.add.image(x-26,y-4,'bz_'+s.occ.k+'5').setOrigin(.5,1).setScale(.6).setDepth(y+1)}}
export function legendHTML(){return '<div class="oslegend"><b>Resource sites on the map</b>'+Object.entries(HOLD).map(([k,[c,t]])=>`<span><i style="background:#${c.toString(16).padStart(6,'0')}"></i>${t}</span>`).join('')+'<small>'+Object.values(KINDS).map(k=>k.n).join(' · ')+'</small></div>'}
