// garrisons.js (v1.29, Alvin): "since the merchant route can't build different varieties of soldiers, the alternative
// is to influence military cities to borrow or buy troops. Have some cities designated as garrison cities so I know
// which to target."
// Eight Song cities hold standing garrisons, each known for one kind of soldier. Win the commander over (feasts,
// selling his quartermaster the grain, iron, hides and horses the army needs, paying his debts) and he will lend you
// men for a season, and later sell you men outright. Borrowed men march under a banner of yours and go home when the
// loan ends: lose them and you pay for every man. Bought men are yours: stand their banner down at Qingshui and they
// join your trained troops. Banners raised this way do not count against the one-banner-per-garrison limit.
import {S,bus,log} from './state.js';
import {TOWNS,GN} from './data.js';
import * as ARM from './armies.js';
import * as ST from './story.js';
import {heroTown,priceAt} from './realm.js';

// the troop kinds (the same four the soldier path trains in troops.js); 'l'+kind is the same man on loan
export const KIND={archer:{n:'Archers',one:'archer',buy:45},spear:{n:'Spearmen',one:'spearman',buy:40},xbow:{n:'Crossbowmen',one:'crossbowman',buy:60},cav:{n:'Cavalry',one:'horseman',buy:110}};
export const GARRISONS={
 yanan:{k:'xbow',pool:140,cmd:'Commander Zhong Shidao',d:'The Shaanxi army facing the Xia: Shenbi crossbowmen who can pierce armour at two hundred paces.',want:['rice','iron','hide']},
 xiongzhou:{k:'cav',pool:70,cmd:'Commander He Guan',d:'Hebei border horse, mounted on the Khitan horses bought at the Baigou market.',want:['rice','horse','hide','salt']},
 daming:{k:'spear',pool:160,cmd:'Commander Liang Zhongshu',d:'The Northern Capital\'s spear wall, first line against riders from the north.',want:['rice','iron','salt']},
 daizhou:{k:'archer',pool:110,cmd:'Commander Yang Ke',d:'Mountain archers who hold Yanmen pass, sons of the old Yang family generals.',want:['rice','hide','wine']},
 changan:{k:'cav',pool:90,cmd:'Commander Liu Yanqing',d:'The western capital\'s mounted bowmen, riding horses from the Qinghai pastures.',want:['rice','horse','iron']},
 lanzhou:{k:'archer',pool:80,cmd:'Commander Wang Hou',d:'Fortress bowmen on the Yellow River, half of them Tibetan and Qiang recruits.',want:['rice','tea','silk']},
 jiankang:{k:'xbow',pool:120,cmd:'Commander Han Shizhong',d:'River-fort crossbowmen who guard the Yangzi crossings.',want:['rice','iron','salt']},
 yangzhou:{k:'spear',pool:100,cmd:'Commander Liu Guangshi',d:'Huainan spearmen on the canal front, where the Jin will come first.',want:['rice','iron','wine']}};
export const NEED={borrow:30,buy:60};
const LOAN_M=3;// a loan runs three months
const mnow=()=>S.y*12+S.m;
export const isGarrison=id=>!!GARRISONS[id]&&!(TOWNS.find(t=>t.id==id)||{}).jin;
export const kindOf=id=>GARRISONS[id]&&KIND[GARRISONS[id].k];
export function G(id){S.garr=S.garr||{};if(!S.garr[id])S.garr[id]={inf:Math.max(0,Math.min(20,Math.round(((S.rep&&S.rep.court)||0)/4))),lent:0,sold:0,fed:-1};return S.garr[id]}
export const loans=()=>S.loans||(S.loans=[]);
// men the commander still has to spare
export const left=id=>Math.max(0,GARRISONS[id].pool-G(id).lent-G(id).sold);
export const canLend=id=>Math.min(left(id),Math.floor(GARRISONS[id].pool*.6*G(id).inf/100));
export const canSell=id=>G(id).inf<NEED.buy?0:Math.min(left(id),Math.floor(GARRISONS[id].pool*.4)-G(id).sold);
export const price=id=>Math.round(kindOf(id).buy*(S.path=='fu'?1:1.3));
const tw=id=>TOWNS.find(t=>t.id==id);
const here=id=>{const c=heroTown();return S.visiting==id||(c&&c.id==id)};
const add=(id,v)=>{const g=G(id);g.inf=Math.max(0,Math.min(100,g.inf+v));return g.inf};
// where the men muster: the city's gate
const muster=t=>t.gate||[t.x,t.y+2];

// winning the commander over
export function feast(id){if(!isGarrison(id))return'';if(!here(id))return`Travel to ${tw(id).n} first.`;const g=G(id),c=S.path=='fu'?150:200;
 if(g.fed==mnow())return'The officers are still sleeping off the last feast. Come back next month.';if(S.coin<c)return`A feast for the officers costs ${c} cash.`;
 S.coin-=c;g.fed=mnow();add(id,12);bus.emit('realmChanged');return`You feast ${GARRISONS[id].cmd} and his officers at the best wine house in ${tw(id).n}. Influence ${g.inf}.`}
export function supply(id,good){if(!isGarrison(id)||!GARRISONS[id].want.includes(good))return'';if(!here(id))return`Travel to ${tw(id).n} first.`;const n=Math.min(20,Math.floor(S.cargo[good]||0));
 if(n<5)return`The quartermaster wants at least 5 ${(GN[good]||good).toLowerCase()} from your cargo.`;
 const pr=priceAt(tw(id),good)||10;const pay=Math.round(pr*n*.9);S.cargo[good]-=n;S.coin+=pay;
 const g=add(id,Math.round(n*(S.path=='fu'?.5:.4)));bus.emit('realmChanged');return`The quartermaster takes ${n} ${(GN[good]||good).toLowerCase()} for the granaries and pays ${pay}. The commander notes your name. Influence ${g}.`}
export function bribe(id){if(!isGarrison(id))return'';if(!here(id))return`Travel to ${tw(id).n} first.`;if(S.coin<500)return'Settling the commander\'s debts costs 500 cash.';
 S.coin-=500;add(id,25);if(S.rep)S.rep.court=Math.max(0,(S.rep.court||0)-3);bus.emit('realmChanged');return`You quietly settle ${GARRISONS[id].cmd}'s gambling debts. He is in your debt now (influence ${G(id).inf}), though a censor hears of it: court favour -3.`}

// a banner of yours camped beside the city takes the men in; otherwise they muster under a new banner at the gate
function deliver(id,men){const t=tw(id),[x,y]=muster(t);const near=ARM.list().filter(a=>!a.path.length&&Math.hypot(a.x-x,a.y-y)<=2).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 if(near){for(const k in men)near.men[k]=(near.men[k]||0)+men[k];bus.emit('realmChanged');return near}return ARM.raiseAt(x,y,men,id)}
export function borrow(id,n){if(!isGarrison(id))return'';if(!here(id))return`Travel to ${tw(id).n} first.`;const g=G(id),K=kindOf(id);
 if(g.inf<NEED.borrow)return`${GARRISONS[id].cmd} will lend men only at influence ${NEED.borrow} (now ${g.inf}).`;n=Math.min(Math.floor(+n),canLend(id));if(n<5)return'He has no men to spare for you right now.';
 const fee=n*3*LOAN_M;if(S.coin<fee)return`Their rations for ${LOAN_M} months cost ${fee} cash, paid up front.`;
 S.coin-=fee;g.lent+=n;add(id,-8);const k=GARRISONS[id].k;loans().push({g:id,k,n,due:mnow()+LOAN_M});const a=deliver(id,{['l'+k]:n});
 log(`${tw(id).n} lends you ${n} ${K.n.toLowerCase()} for ${LOAN_M} months.`);return`${n} ${K.n.toLowerCase()} of ${tw(id).n} march out under the ${a.n} for ${LOAN_M} months. Bring them back alive: each man lost costs 30 and the commander's goodwill.`}
export function buy(id,n){if(!isGarrison(id))return'';if(!here(id))return`Travel to ${tw(id).n} first.`;const g=G(id),K=kindOf(id);
 if(g.inf<NEED.buy)return`${GARRISONS[id].cmd} will sell men only at influence ${NEED.buy} (now ${g.inf}).`;n=Math.min(Math.floor(+n),canSell(id));if(n<5)return'He cannot spare more men for sale this year.';
 const c=n*price(id);if(S.coin<c)return`${n} ${K.n.toLowerCase()} cost ${c} cash.`;S.coin-=c;g.sold+=n;add(id,-5);const a=deliver(id,{[GARRISONS[id].k]:n});
 log(`You buy ${n} ${K.n.toLowerCase()} from the ${tw(id).n} garrison.`);return`${n} ${K.n.toLowerCase()} of ${tw(id).n} are yours now, under the ${a.n}. Stand the banner down at Qingshui and they join your trained troops.`}
export function extend(id){const L=loans().filter(l=>l.g==id);if(!L.length)return'';if(!here(id))return`Travel to ${tw(id).n} first.`;const g=G(id);if(g.inf<15)return'The commander wants his men back. Win more influence first.';
 const n=L.reduce((s,l)=>s+l.n,0),fee=n*3*2;if(S.coin<fee)return`Two more months of rations cost ${fee} cash.`;S.coin-=fee;add(id,-6);for(const l of L)l.due+=2;bus.emit('realmChanged');return`The loan of ${n} men is extended by two months.`}

// lent men in your banners, by kind
const lentIn=k=>ARM.list().reduce((s,a)=>s+(a.men['l'+k]||0),0);
// men going home: taken from the banners nearest their garrison. Anyone missing died in your service.
function recall(l,why){const t=tw(l.g),[x,y]=muster(t);let need=l.n;const bs=ARM.list().slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
 for(const a of bs){const h=a.men['l'+l.k]||0,tk=Math.min(h,need);if(tk){a.men['l'+l.k]-=tk;need-=tk}}
 ARM.prune();const g=G(l.g);g.lent=Math.max(0,g.lent-l.n);S.loans=loans().filter(x=>x!==l);const back=l.n-need;
 if(need>0){const c=need*30;S.coin-=c;add(l.g,-Math.min(30,need*2));return`${back} of the ${l.n} ${KIND[l.k].n.toLowerCase()} lent by ${t.n} march home${why}. ${need} fell in your service: you pay ${c} to their families, and ${GARRISONS[l.g].cmd} trusts you less.`}
 add(l.g,5);return`All ${l.n} ${KIND[l.k].n.toLowerCase()} lent by ${t.n} march home${why}, every man alive. ${GARRISONS[l.g].cmd} will lend again gladly.`}
// standing a banner down sends its borrowed men straight home
export function standDown(a){const out=[];for(const k in KIND){let n=a.men['l'+k]||0;if(!n)continue;for(const l of loans().filter(l=>l.k==k)){if(!n)break;const tk=Math.min(n,l.n);
 a.men['l'+k]-=tk;n-=tk;const g=G(l.g);g.lent=Math.max(0,g.lent-tk);l.n-=tk;out.push(`${tk} ${KIND[k].n.toLowerCase()} go back to ${tw(l.g).n}`)}a.men['l'+k]=0}
 S.loans=loans().filter(l=>l.n>0);return out.join('; ')}
bus.on('month',()=>{for(const id in S.garr||{}){const g=S.garr[id];if(g.inf>10)g.inf-=1;if(g.sold>0&&S.m==1)g.sold=Math.max(0,g.sold-Math.round(GARRISONS[id].pool*.15))}
 for(const l of loans().slice()){if(l.due-mnow()==1)log(`The ${KIND[l.k].n.toLowerCase()} lent by ${tw(l.g).n} go home next month.`);if(mnow()>=l.due){const t=recall(l,', their loan ended');ST.post('A loan of men ends',`<h2>The men of ${tw(l.g).n} go home</h2><p>${t}</p><button class="btn" data-close>Good</button>`)}}
 // bought regulars draw a soldier's wage on top of field pay
 let paid=0;for(const a of ARM.list())for(const k in KIND)paid+=a.men[k]||0;if(paid)S.coin-=paid});

// the realm map: a war flag over each garrison city and a red tag under its name
function flagTex(scene){const k='gar_flag';if(scene.textures.exists(k))return k;const c=scene.textures.createCanvas(k,14,30),x=c.getContext();const r=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 r(1,0,2,30,'#4a2e18');r(0,0,4,2,'#e0b050');r(3,3,11,12,'#e0b050');r(4,4,9,10,'#9c1e18');r(4,14,3,4,'#9c1e18');r(10,14,3,4,'#9c1e18');
 r(6,6,1,1,'#f4e0a0');r(7,7,1,1,'#f4e0a0');r(8,8,1,1,'#f4e0a0');r(9,9,1,1,'#f4e0a0');r(10,10,1,1,'#f4e0a0');r(10,6,1,1,'#f4e0a0');r(9,7,1,1,'#f4e0a0');r(7,9,1,1,'#f4e0a0');r(6,10,1,1,'#f4e0a0');// crossed blades
 c.refresh();return k}
export function draw(scene,T,over){for(const id in GARRISONS){const t=tw(id);if(!t)continue;const live=isGarrison(id);
 over['gf'+id]=scene.add.image(t.x*T-4,(t.y+2)*T-14,flagTex(scene)).setOrigin(0,1).setDepth((t.y+2)*T+2).setAlpha(live?1:.45);
 const inf=S.garr&&S.garr[id]?S.garr[id].inf:null;
 over['gt'+id]=scene.add.text(t.x*T+32,(t.y+2)*T+17,`Garrison · ${KIND[GARRISONS[id].k].n}${inf!=null&&live?' · '+inf:''}`,{fontFamily:'Nunito',fontSize:'9px',fontStyle:'bold',color:'#fff4d8',backgroundColor:live?'rgba(140,28,22,.92)':'rgba(70,60,60,.85)',padding:{x:3,y:1}}).setOrigin(.5,0).setDepth(9e5).setResolution(3)}}
export const hoverTag=id=>isGarrison(id)?` (garrison: ${KIND[GARRISONS[id].k].n.toLowerCase()})`:'';

// the town panel's garrison box
export function townHTML(t,esc,row){const D=GARRISONS[t.id];if(!D)return'';const K=KIND[D.k];
 if(t.jin)return`<div class="card2"><h3>Garrison of ${esc(t.n)}</h3><p class="bad">The garrison is gone: Jin banners fly over the walls.</p></div>`;
 const g=G(t.id),at=here(t.id),bar=`<span style="display:inline-block;width:90px;height:8px;background:#3a2a20;border:1px solid #7a5a3a;vertical-align:middle"><span style="display:block;height:100%;width:${g.inf}%;background:${g.inf>=NEED.buy?'#5cae5c':g.inf>=NEED.borrow?'#e0a63a':'#b8342a'}"></span></span>`;
 let h=`<div class="card2"><h3>Garrison of ${esc(t.n)}: ${K.n}</h3><p>${esc(D.d)}</p>`+row('In command',esc(D.cmd))+row('Your influence',`${bar} ${g.inf} / 100`)+row('Men he can spare',`${left(t.id)} of ${D.pool}`)+
  `<p class="hint">Influence ${NEED.borrow}: he lends men for ${LOAN_M} months. Influence ${NEED.buy}: he sells men outright (${price(t.id)} cash each${S.path=='fu'?', a merchant\'s price':''}). His men fight under their own sergeants, at full strength even under a merchant's banner.</p>`;
 if(!at)return h+`<p class="hint">Travel to ${esc(t.n)} to deal with the commander.</p></div>`;
 h+=`<h3>Win him over</h3><p><button class="btn" data-ga="feast:${t.id}" ${g.fed==mnow()?'disabled':''}>Feast the officers (${S.path=='fu'?150:200}, +12)</button> <button class="btn" data-ga="bribe:${t.id}">Pay his debts (500, +25, court -3)</button></p>`;
 const sup=D.want.filter(x=>(S.cargo[x]||0)>=5);h+=`<p>${D.want.map(x=>`<button class="mini" data-ga="supply:${t.id}:${x}" ${(S.cargo[x]||0)>=5?'':'disabled'}>Sell ${GN[x]||x} to the quartermaster</button>`).join(' ')}</p><p class="hint">He buys up to 20 of what the army needs from your cargo at a fair price, and remembers who fed his men.${sup.length?'':' Carry some here to sell.'}</p>`;
 const cl=canLend(t.id),cs=canSell(t.id);
 h+=`<h3>Borrow ${K.n.toLowerCase()}</h3>`+(g.inf<NEED.borrow?`<p class="hint">Reach influence ${NEED.borrow} first.</p>`:`<p>${[10,20,50].filter(v=>v<=cl).map(v=>`<button class="btn red" data-ga="borrow:${t.id}:${v}">Borrow ${v} (${v*3*LOAN_M})</button>`).join(' ')}${cl>=5&&![10,20,50].includes(cl)?` <button class="btn red" data-ga="borrow:${t.id}:${cl}">All ${cl} (${cl*3*LOAN_M})</button>`:''}${cl<5?'<span class="hint">No men to lend now.</span>':''}</p>`);
 h+=`<h3>Buy ${K.n.toLowerCase()}</h3>`+(g.inf<NEED.buy?`<p class="hint">Reach influence ${NEED.buy} first.</p>`:`<p>${[5,10,20].filter(v=>v<=cs).map(v=>`<button class="btn red" data-ga="buy:${t.id}:${v}" ${S.coin>=v*price(t.id)?'':'disabled'}>Buy ${v} (${v*price(t.id)})</button>`).join(' ')}${cs<5?'<span class="hint">None for sale until the new year.</span>':''}</p>`);
 const L=loans().filter(l=>l.g==t.id);if(L.length)h+=`<h3>Men on loan</h3>`+L.map(l=>row(`${l.n} ${KIND[l.k].n.toLowerCase()}`,`home in ${Math.max(0,l.due-mnow())} month(s)`)).join('')+`<p><button class="btn" data-ga="extend:${t.id}">Extend two months</button></p>`;
 return h+'</div>'}
// the realm tab: every garrison city, so you know where to go
export function listHTML(esc){const hx=S.hero?Math.round(S.hero.rx):0,hy=S.hero?Math.round(S.hero.ry):0;
 return`<h3>Garrison cities</h3><p class="hint">Red war flags on the map. Win a commander's favour to borrow or buy his soldiers.</p>`+Object.keys(GARRISONS).map(id=>{const t=tw(id);if(!t)return'';const g=S.garr&&S.garr[id];const d=Math.round(Math.hypot(t.x-hx,t.y-hy));
  return`<div class="plan"><div><b>${esc(t.n)}</b> <small>${KIND[GARRISONS[id].k].n}, ${isGarrison(id)?`influence ${g?g.inf:G(id).inf}, ${d} leagues`:'<span class="bad">fallen to the Jin</span>'}</small></div><button class="mini" data-goto="${id}">Go</button></div>`}).join('')+(loans().length?row('Men on loan',loans().map(l=>`${l.n} ${KIND[l.k].n.toLowerCase()} (${tw(l.g).n})`).join(', ')):'')}
export function sendHome(id){const a=ARM.list().find(b=>b.id==id);if(!a)return'';const t=standDown(a);ARM.prune();bus.emit('realmChanged');return t?t+'. Their commanders thank you.':''}
export function act(v){const[a,id,x]=v.split(':');return a=='home'?sendHome(id):a=='feast'?feast(id):a=='bribe'?bribe(id):a=='supply'?supply(id,x):a=='borrow'?borrow(id,x):a=='buy'?buy(id,x):a=='extend'?extend(id):''}
export {lentIn};
