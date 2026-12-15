// venture.js: making a merchant's first runs readable and rewarding.
// - a starter venture: a provisional licence with two nearby towns, a free starter cargo and a delivery order
// - one pinned "next opportunity" with an estimated margin
// - cost basis on every load, so a sale reports cost, proceeds, cargo profit and licence fees separately
// - after a sale, a suggestion of what to invest in next
import {S,bus,log} from './state.js';
import {TOWNS,GN,BASE,EXPORTS,qty} from './data.js';
import {priceAt,heroTown} from './realm.js';
import {totals,count,spareFood} from './town.js';
import * as PA from './pacts.js';
import * as CT from './carts.js';
import * as ST from './story.js';
import * as TS from './townstock.js';
import * as FA from './factions.js';
import {cargoCap,cargoUsed} from './game.js';
import {DAY_S} from './trade.js';

const home=()=>TOWNS.find(t=>t.home);
const D=t=>{const h=home();return Math.hypot(t.x-h.x,t.y-h.y)};
const live=()=>TOWNS.filter(t=>!t.home&&!t.jin);
const now=()=>S.y*12+S.m;
// ---------- the starter venture ----------
export function starter(){if(S.path!='fu'||S.deal)return;let near=live().sort((a,b)=>D(a)-D(b)).slice(0,2);const hz=TOWNS.find(t=>t.id=='linan');if(hz&&!hz.jin&&!near.includes(hz))near=[near[0],hz];
 // v1.20: the opening order always goes to Mingzhou when it stands (the Shen clan's home market)
 const mz=live().find(t=>t.id=='mingzhou');if(mz&&!near.includes(mz))near=[mz,near[1]||near[0]];else if(mz)near=[mz,...near.filter(t=>t!=mz)].slice(0,2);if(!near.length)return;S.pacts=S.pacts||{};
 // the best thing to bring the nearer town: something it wants, else whatever it pays most for
 const to=near[0];const pick=EXPORTS.filter(g=>BASE[g]>=6&&BASE[g]<=20).map(g=>[g,priceAt(to,g)/BASE[g]+(to.dem&&to.dem.includes(g)?1:0)]).sort((a,b)=>b[1]-a[1])[0][0];
 for(const t of near)S.pacts[t.id]={y:S.y,m:S.m,goods:PA.defGoods(t,t==to?pick:null)};S.cargo[pick]=(S.cargo[pick]||0)+20;S.cbasis=S.cbasis||{};S.cbasis[pick]=0;S.deal={to:to.id,g:pick,n:20,bonus:80,y:S.y,due:now()+4,first:1};
 // v1.20 (outside review): a named creditor, a shortage with a cause, and a choice of how to deliver
 S.open={cred:'Gu Wenhui',debt:200,due:S.y*12+11,to:to.id,g:pick,near:near.map(t=>t.id)};S.dayT=DAY_S*.08;
 log(`Gu Wenhui, the grain factor by the east bridge, fronts you twenty loads of ${GN[pick].toLowerCase()} on credit. The merchants' office arranges limited contracts in ${near.map(t=>t.n).join(' and ')}.`)}
export const prov=id=>S.pacts&&S.pacts[id]&&S.pacts[id].prov;
// provisional licences lapse after a year unless signed properly
// old provisional licences become lasting limited contracts (Alvin)
export function monthly(){for(const id in S.pacts||{}){const p=S.pacts[id];if(p.prov){const t=TOWNS.find(x=>x.id==id);delete p.prov;delete p.until;p.goods=PA.defGoods(t,S.deal&&S.deal.to==id?S.deal.g:null)}}PA.monthly();const d=S.deal;if(d&&!d.done&&d.due&&now()>d.due){const tw=TOWNS.find(t=>t.id==d.to);log(`The broker in ${tw?tw.n:'the city'} gave up on your order and bought elsewhere.`);bus.emit('toast','Order lapsed: '+(tw?tw.n:''));d.done=1;d.lapsed=1;const nx=nextOrder(d);if(nx){S.deal=nx;ST.post('A new order',`<h2>A new order</h2><p>${orderPitch(nx)}</p><button class="btn" data-close>Noted</button>`)}}}

// ---------- cost basis and the venture ledger ----------
const V=()=>{S.cbasis=S.cbasis||{};S.fees=S.fees||0;return S};
export function onBuy(g,n,pr){V();S.cbasis[g]=(S.cbasis[g]||0)+pr}
export function fee(n){V();S.fees+=n}
export function onSell(tw,g,n,pr,had){V();bus.emit('sold',tw,g,n);const basis=had>0?Math.round((S.cbasis[g]||0)*n/had):0;S.cbasis[g]=Math.max(0,(S.cbasis[g]||0)-basis);
 let L=S.venture;if(!L||L.tw!=tw.id||now()-L.t>0){L=S.venture={tw:tw.id,t:now(),lines:{},fees:S.fees,bonus:0};S.fees=0}
 const l=L.lines[g]||(L.lines[g]={n:0,cost:0,got:0});l.n+=n;l.cost+=basis;l.got+=pr;
 const d=S.deal;if(d&&!d.done&&d.to==tw.id&&d.g==g){d.sold=(d.sold||0)+n;if(d.sold>=d.n){L.bonus+=d.bonus;orderDone(tw,d)}else bus.emit('toast',`Order for ${tw.n}: ${d.n-d.sold} ${GN[g].toLowerCase()} still to deliver`)}}
export function ventureHTML(tw,esc){const L=S.venture;if(!L||L.tw!=tw.id)return'';let cost=0,got=0;const rows=Object.entries(L.lines).map(([g,l])=>{cost+=l.cost;got+=l.got;return`<tr><td>${GN[g]} x${l.n}</td><td>${l.cost||'free'}</td><td>${l.got}</td><td class="${l.got-l.cost>=0?'ok':'bad'}">${l.got-l.cost>=0?'+':''}${l.got-l.cost}</td></tr>`}).join('');
 const profit=got-cost,net=profit-L.fees+L.bonus;
 return`<div class="card2 venture"><h3>Your venture in ${esc(tw.n)}</h3><table><tr><th>Cargo</th><th>Cost</th><th>Sold for</th><th>Profit</th></tr>${rows}</table>`+
  `<div class="row"><span>Cargo profit</span><span class="${profit>=0?'ok':'bad'}">${profit>=0?'+':''}${profit}</span></div>`+orderRow(esc)+(L.bonus?`<div class="row"><span>Order bonus</span><span class="ok">+${L.bonus}</span></div>`:'')+
  `<div class="row"><span>Licences and gifts since your last sale</span><span class="bad">-${L.fees}</span></div><div class="row"><b>Net for this run</b><b class="${net>=0?'ok':'bad'}">${net>=0?'+':''}${net}</b></div>`+invest()+'</div>'}
// what to put the money into next
export function invest(){const o=[];const cap=CT.carts()*CT.PER;
 if(CT.carts()<5)o.push(`<b>More carrying capacity:</b> a cartwright at home turns planks and a horse into a cart (+${CT.PER} loads). You can haul ${cargoCap()} now.`);
 if(!(S.party.biaoju>0))o.push('<b>Protection:</b> hire biaoju escorts at an escort agency so bandits on the mountain roads leave your carts alone.');
 if(!count('boatyard'))o.push('<b>Go by water:</b> a boatyard on your river builds barges that carry 60 loads.');
 o.push('<b>Production at home:</b> build the workshop for a good this town wants, so your next load costs you nothing but labour.');
 return'<p class="hint" style="margin-top:6px">Invest next:</p><ul class="invest">'+o.slice(0,3).map(x=>`<li>${x}</li>`).join('')+'</ul>'}

// ---------- delivery orders (v1.07, Alvin's playtest) ----------
// The broker's order is reserved in the buyer's market (townstock room/purse), the cart card, market and venture
// panel show how many loads are still owed, and filling it pays out and hands you the next order at once.
export const left=()=>{const d=S.deal;return d&&!d.done?Math.max(0,d.n-(d.sold||0)):0};
const due=d=>d.due?` by the ${['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'][d.due%12]} month of ${Math.floor(d.due/12)}`:'';
export function orderLine(esc,short){const d=S.deal;if(!d||d.done)return'';const tw=TOWNS.find(t=>t.id==d.to);if(!tw)return'';const n=left(),g=GN[d.g].toLowerCase();
 const have=Math.min(n,S.cargo[d.g]||0),src=d.from?TOWNS.find(t=>t.id==d.from):null;
 return`<b>Order for ${esc(tw.n)}</b><p><b>${n}</b> of ${d.n} ${g} still to deliver${due(d)} (${d.sold||0} delivered). Bonus <b class="ok">${d.bonus} cash</b> when it is filled.`+
  (have>=n?` You carry all ${n}.`:have?` You carry ${have}; ${n-have} more needed${src?`, cheap in ${esc(src.n)}`:''}.`:src?` Buy them in ${esc(src.n)}.`:'')+`</p>`+(short?'':orderStep(esc,d,tw,src,have,n,g))}
// v1.16 (Alvin): the button points at the next place you actually need to go, not always the buyer
// v1.18: standing at the town's gate on the road counts as being there
const hereId=()=>{if(S.visiting)return S.visiting;if(S.hero&&S.hero.mode=='realm'){const t=heroTown();return t?t.id:null}return null};
function orderStep(esc,d,tw,src,have,n,g){const here=hereId();
 if(have>=n)return here==d.to?`<p class="hint">Sell them at the market here.</p>`:`<button class="mini" data-opp="${tw.id}">Take them to ${esc(tw.n)}</button>`;
 if(src)return here==src.id?`<p class="hint">Buy ${n-have} ${g} at the market here, then take them to ${esc(tw.n)}.</p>`:`<button class="mini" data-opp="${src.id}">Go to ${esc(src.n)} to buy ${g}</button>`;
 return here==d.to?'':`<button class="mini" data-opp="${tw.id}">Show the road to ${esc(tw.n)}</button>`}
function orderRow(esc){const d=S.deal;if(!d||d.done)return'';return`<div class="row"><span>Order still owed in ${esc((TOWNS.find(t=>t.id==d.to)||{}).n||'')}</span><span><b>${left()}</b> of ${qty(d.n,d.g)}</span></div>`}
// how many of a good a town's market will take beyond its usual appetite because of your order
export const reserved=(tw,g)=>{const d=S.deal;return d&&!d.done&&d.to==tw.id&&d.g==g?left():0};
export function orderDone(tw,d){d.done=1;if(d.first&&S.open)S.open.sold=1;S.coin+=d.bonus;S.orders=(S.orders||0)+1;S.rep.merch=Math.min(100,(S.rep.merch||50)+4);
 const gl=FA.of(tw.id).find(f=>f.type=='guild');if(gl)gl.att=Math.min(100,gl.att+10);
 log(`The ${tw.n} broker pays your ${d.bonus} cash bonus for the full order.`);bus.emit('toast',`Order filled: +${d.bonus} bonus`);
 const nx=nextOrder(d);if(nx)S.deal=nx;
 bus.emit('modal',`<h2>Order filled in ${tw.n}</h2><p>The broker counts the last of the ${qty(d.n,d.g)} off your carts and pays.</p><table class="ld"><tr><td>Order bonus</td><td class="ok">+${d.bonus} cash</td></tr><tr><td>Merchant favour</td><td class="ok">+4 (now ${Math.round(S.rep.merch)})</td></tr>${gl?`<tr><td>${gl.n}</td><td class="ok">regard +10</td></tr>`:''}</table>`+
  (nx?`<h3>Your next order</h3><p>${orderPitch(nx)}</p><button class="btn red" data-close data-opp-go="${nx.from||nx.to}">${nx.from?'Take it: show the road to '+TOWNS.find(t=>t.id==nx.from).n:'Take it'}</button>`:'<button class="btn red" data-close>Good</button>'))}
function orderPitch(o){const to=TOWNS.find(t=>t.id==o.to),fr=o.from&&TOWNS.find(t=>t.id==o.from);
 return`Word of your reliability has spread. A broker in <b>${to.n}</b> orders <b>${qty(o.n,o.g)}</b>${due(o)}, with a <b>${o.bonus} cash</b> bonus. `+(fr?`They sell cheap in ${fr.n} (about ${o.buy} each) and fetch about ${o.sell} in ${to.n}: roughly <b>${o.est} cash</b> on the cargo before the bonus.`:`You have them in your stores; they fetch about ${o.sell} each there.`)}
// the next order: a route your contracts already cover, sized to your carts and your purse
export function nextOrder(prev){const T=live().filter(t=>PA.has(t.id));const cap=Math.max(10,cargoCap());let best=null;
 for(const a of T)for(const b of T){if(a==b)continue;for(const g of EXPORTS){if(prev&&g==prev.g&&b.id==prev.to)continue;if(!PA.allows(a.id,g)||!PA.allows(b.id,g))continue;
  const buy=priceAt(a,g),sell=Math.round(priceAt(b,g)*.9);const n=Math.min(cap,30,TS.stock(a,g),Math.floor(Math.max(S.coin,300)/buy),TS.room(b,g)+10);if(n<8)continue;const est=(sell-buy)*n;
  if(est>0&&(!best||est>best.est))best={to:b.id,from:a.id,g,n:Math.max(8,Math.floor(n/2)*2),buy,sell,est}}}
 if(!best)return null;best.est=(best.sell-best.buy)*best.n;best.bonus=Math.round((60+best.n*5+(S.orders||0)*20)/10)*10;best.y=S.y;best.due=now()+4;best.k=(S.orders||0)+1;return best}

// ---------- the pinned opportunity ----------
// Every suggestion must be something you can actually do now: the buyer's contract covers the good, the seller has
// stock, the buyer has room and cash, and the load fits your carts. Where a contract would still need signing,
// the fee is shown and taken off the estimate.
let memo={k:'',v:null};
export function opportunity(){if(!S.town)return null;const key=[S.y,S.m,Math.floor(S.mt||0),Math.floor(S.coin),JSON.stringify(S.cargo),JSON.stringify(S.pacts),S.visiting||''].join('|');if(memo.k==key)return memo.v;memo={k:key,v:opp0()};return memo.v}
function opp0(){const free=Math.max(0,cargoCap()-cargoUsed());const T=live().filter(t=>PA.has(t.id));if(!T.length)return null;let best=null;
 const hz=S.hero&&S.hero.rx!=null?[S.hero.rx,S.hero.ry]:null;
 const signable=live().filter(t=>!T.includes(t)&&PA.accessCost(t,'salt')).sort((a,b)=>hz?Math.hypot(a.x-hz[0],a.y-hz[1])-Math.hypot(b.x-hz[0],b.y-hz[1]):0).slice(0,8);
 const access=(dest,g)=>{const a=PA.accessCost(dest,g);return a&&a.fee<=S.coin?a.fee:null};
 const consider=(g,n,unit,dest,src)=>{if(n<=0)return;const fee=access(dest,g);if(fee==null)return;const res=reserved(dest,g);
  const price=Math.round(priceAt(dest,g)*.9);n=Math.min(n,Math.max(TS.room(dest,g),res));if(res<n)n=Math.min(n,res+Math.floor(TS.purse(dest)/Math.max(1,price)));if(n<=0)return;
  const m=Math.round((price-unit)*n),net=m-fee;if(net>0&&(fee==0||net>=40)&&(!best||net>best.net))best={g,n,m,fee,net,to:dest,src,unit:Math.round(unit),price}};
 const dests=[...T,...signable];
 for(const g in S.cargo||{}){const n=S.cargo[g];if(n>0)for(const t of dests)consider(g,n,(S.cbasis&&S.cbasis[g]||0)/n,t,'cart')}
 if(!best&&free>0&&!S.visiting){const st=totals();for(const g of EXPORTS){const n=Math.min(free,Math.max(0,Math.min(spareFood(g),(st[g]||0)-(S.keep||0))));for(const t of dests)consider(g,n,S.price[g]||BASE[g],t,'stores')}}
 if(!best&&free>0)for(const a of T)for(const g of EXPORTS){if(!PA.allows(a.id,g))continue;const buy=priceAt(a,g);const n=Math.min(free,Math.floor(S.coin/buy),TS.stock(a,g));if(n<=0)continue;for(const b of dests)if(a!=b)consider(g,n,buy,b,'buy:'+a.id)}
 return best}
export function oppHTML(esc){const ord=orderLine(esc);const op=oppOnly(esc);return ord&&op?ord+'<hr>'+op:ord||op}
// v1.20: the opportunity on its own, so the objective card can track it apart from the order
export function oppOnly(esc){const o=opportunity();
 if(!o)return S.deal&&!S.deal.done?'':'<b>Next opportunity</b><p class="hint">Nothing pays right now with the contracts, cash and carts you have. Sign a contract in a town that wants what Qingshui makes, or build another cart.</p>';
 if(S.deal&&!S.deal.done&&o.g==S.deal.g&&o.to.id==S.deal.to)return'';
 const src=o.src=='cart'?`on your carts`:o.src=='stores'?'from your stores':`bought in ${esc(TOWNS.find(t=>t.id==o.src.slice(4)).n)} at about ${o.unit}`;
 const fee=o.fee?`<br><small>Cargo margin ${o.m}, minus ${o.fee} in access costs at ${esc(o.to.n)}: ${PA.accessCost(o.to,o.g).parts.join(' and ')}</small>`:'';
 return`<b>Next opportunity</b><p>${esc(o.to.n)} will take ${qty(o.n,o.g)} ${src}, selling at about ${o.price}: estimated net <b class="ok">${o.net} cash</b>.${fee}</p>${(o.src.startsWith('buy:')?o.src.slice(4):o.to.id)==hereId()?'<p class="hint">You are here: use the market below.</p>':`<button class="mini" data-opp="${o.src.startsWith('buy:')?o.src.slice(4):o.to.id}">Show the road to ${esc(o.src.startsWith('buy:')?TOWNS.find(t=>t.id==o.src.slice(4)).n:o.to.n)}</button>`}`}
