// venture.js: making a merchant's first runs readable and rewarding.
// - a starter venture: a provisional licence with two nearby towns, a free starter cargo and a delivery order
// - one pinned "next opportunity" with an estimated margin
// - cost basis on every load, so a sale reports cost, proceeds, cargo profit and licence fees separately
// - after a sale, a suggestion of what to invest in next
import {S,bus,log} from './state.js';
import {TOWNS,GN,BASE,EXPORTS} from './data.js';
import {priceAt} from './realm.js';
import {totals,count} from './town.js';
import * as PA from './pacts.js';
import * as CT from './carts.js';
import * as ST from './story.js';

const home=()=>TOWNS.find(t=>t.home);
const D=t=>{const h=home();return Math.hypot(t.x-h.x,t.y-h.y)};
const live=()=>TOWNS.filter(t=>!t.home&&!t.jin);
const now=()=>S.y*12+S.m;
// ---------- the starter venture ----------
export function starter(){if(S.path!='fu'||S.deal)return;let near=live().sort((a,b)=>D(a)-D(b)).slice(0,2);const hz=TOWNS.find(t=>t.id=='linan');if(hz&&!hz.jin&&!near.includes(hz))near=[near[0],hz];if(!near.length)return;S.pacts=S.pacts||{};
 
 // the best thing to bring the nearer town: something it wants, else whatever it pays most for
 const to=near[0];const pick=EXPORTS.filter(g=>BASE[g]>=6&&BASE[g]<=20).map(g=>[g,priceAt(to,g)/BASE[g]+(to.dem&&to.dem.includes(g)?1:0)]).sort((a,b)=>b[1]-a[1])[0][0];
 for(const t of near)S.pacts[t.id]={y:S.y,m:S.m,goods:PA.defGoods(t,t==to?pick:null)};S.cargo[pick]=(S.cargo[pick]||0)+20;S.cbasis=S.cbasis||{};S.cbasis[pick]=0;S.deal={to:to.id,g:pick,n:20,bonus:80,y:S.y};
 log(`The prefecture's merchants' office arranges limited trade contracts for you in ${near.map(t=>t.n).join(' and ')}, and twenty loads of ${GN[pick].toLowerCase()} on credit.`);
 ST.post('Your first venture',`<h2>Your first venture</h2><p>The merchants' office of Qingshui has done you a favour. Your cart is already loaded with <b>20 ${GN[pick].toLowerCase()}</b>, and you hold <b>limited trade contracts</b> in ${near.map(t=>t.n).join(' and ')}: lasting, but only for the goods they name (see each town's market).</p><p>A broker in ${to.n} has ordered the whole load. Deliver it and sell it there: he adds a bonus of <b>80 cash</b>. Use what you make to fund your next run.</p><button class="btn red" data-close>Set out</button>`)}
export const prov=id=>S.pacts&&S.pacts[id]&&S.pacts[id].prov;
// provisional licences lapse after a year unless signed properly
// old provisional licences become lasting limited contracts (Alvin)
export function monthly(){for(const id in S.pacts||{}){const p=S.pacts[id];if(p.prov){const t=TOWNS.find(x=>x.id==id);delete p.prov;delete p.until;p.goods=PA.defGoods(t,S.deal&&S.deal.to==id?S.deal.g:null)}}PA.monthly()}

// ---------- cost basis and the venture ledger ----------
const V=()=>{S.cbasis=S.cbasis||{};S.fees=S.fees||0;return S};
export function onBuy(g,n,pr){V();S.cbasis[g]=(S.cbasis[g]||0)+pr}
export function fee(n){V();S.fees+=n}
export function onSell(tw,g,n,pr,had){V();bus.emit('sold',tw,g,n);const basis=had>0?Math.round((S.cbasis[g]||0)*n/had):0;S.cbasis[g]=Math.max(0,(S.cbasis[g]||0)-basis);
 let L=S.venture;if(!L||L.tw!=tw.id||now()-L.t>0){L=S.venture={tw:tw.id,t:now(),lines:{},fees:S.fees,bonus:0};S.fees=0}
 const l=L.lines[g]||(L.lines[g]={n:0,cost:0,got:0});l.n+=n;l.cost+=basis;l.got+=pr;
 const d=S.deal;if(d&&!d.done&&d.to==tw.id&&d.g==g){d.sold=(d.sold||0)+n;if(d.sold>=d.n){d.done=1;S.coin+=d.bonus;L.bonus+=d.bonus;log(`The ${tw.n} broker pays your ${d.bonus} cash bonus for the full order.`);bus.emit('toast',`Order filled: +${d.bonus} bonus`)}}}
export function ventureHTML(tw,esc){const L=S.venture;if(!L||L.tw!=tw.id)return'';let cost=0,got=0;const rows=Object.entries(L.lines).map(([g,l])=>{cost+=l.cost;got+=l.got;return`<tr><td>${GN[g]} x${l.n}</td><td>${l.cost||'free'}</td><td>${l.got}</td><td class="${l.got-l.cost>=0?'ok':'bad'}">${l.got-l.cost>=0?'+':''}${l.got-l.cost}</td></tr>`}).join('');
 const profit=got-cost,net=profit-L.fees+L.bonus;
 return`<div class="card2 venture"><h3>Your venture in ${esc(tw.n)}</h3><table><tr><th>Cargo</th><th>Cost</th><th>Sold for</th><th>Profit</th></tr>${rows}</table>`+
  `<div class="row"><span>Cargo profit</span><span class="${profit>=0?'ok':'bad'}">${profit>=0?'+':''}${profit}</span></div>`+(L.bonus?`<div class="row"><span>Order bonus</span><span class="ok">+${L.bonus}</span></div>`:'')+
  `<div class="row"><span>Licences and gifts since your last sale</span><span class="bad">-${L.fees}</span></div><div class="row"><b>Net for this run</b><b class="${net>=0?'ok':'bad'}">${net>=0?'+':''}${net}</b></div>`+invest()+'</div>'}
// what to put the money into next
export function invest(){const o=[];const cap=CT.carts()*CT.PER;
 if(CT.carts()<5)o.push(`<b>More carrying capacity:</b> a cartwright at home turns planks and a horse into a cart (+${CT.PER} loads). You can haul ${cap} now.`);
 if(!(S.party.biaoju>0))o.push('<b>Protection:</b> hire biaoju escorts at an escort agency so bandits on the mountain roads leave your carts alone.');
 if(!count('boatyard'))o.push('<b>Go by water:</b> a boatyard on your river builds barges that carry 60 loads.');
 o.push('<b>Production at home:</b> build the workshop for a good this town wants, so your next load costs you nothing but labour.');
 return'<p class="hint" style="margin-top:6px">Invest next:</p><ul class="invest">'+o.slice(0,3).map(x=>`<li>${x}</li>`).join('')+'</ul>'}

// ---------- the pinned opportunity ----------
// candidates: loads on your carts, goods in your stores, or buying cheap in one licensed town to sell in another
export function opportunity(){if(!S.town)return null;const cap=Math.max(1,CT.carts()*CT.PER);const T=live().filter(t=>PA.has(t.id));if(!T.length)return null;let best=null;
 const consider=(g,n,unit,dest,src)=>{if(n<=0)return;const m=Math.round((priceAt(dest,g)*.9-unit)*n);if(m>0&&(!best||m>best.m))best={g,n,m,to:dest,src}};
 for(const g in S.cargo||{}){const n=S.cargo[g];if(n>0)for(const t of T)consider(g,n,(S.cbasis&&S.cbasis[g]||0)/n,t,'cart')}
 if(!best){const st=S.visiting?{}:totals();for(const g of EXPORTS){const n=Math.min(cap,Math.max(0,(st[g]||0)-(S.keep||0)));for(const t of T)consider(g,n,S.price[g]||BASE[g],t,'stores')}}
 if(!best)for(const a of T)for(const b of T)if(a!=b)for(const g of EXPORTS){const buy=priceAt(a,g);consider(g,Math.min(cap,Math.floor(S.coin/buy)),buy,b,'buy:'+a.id)}
 return best}
export function oppHTML(esc){const o=opportunity();if(!o)return'';const src=o.src=='cart'?`on your carts`:o.src=='stores'?'from your stores':`bought in ${esc(TOWNS.find(t=>t.id==o.src.slice(4)).n)}`;
 return`<b>Next opportunity</b><p>${esc(o.to.n)} wants ${GN[o.g].toLowerCase()}. ${o.n} loads ${src}: estimated margin <b class="ok">${o.m} cash</b>.</p><button class="mini" data-opp="${o.to.id}">Show the road</button>`}
