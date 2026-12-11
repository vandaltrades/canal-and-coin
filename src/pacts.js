// pacts.js: trade contracts. In the Song a stranger could not simply walk into a city market and deal in bulk:
// wholesale went through the local guild (hang) and licensed brokers (yaren). You sign a contract with a town's
// guild in person; only then can your carts buy and sell there and your convoys be received.
import {S,log} from './state.js';
import {TOWNS} from './data.js';
import * as FA from './factions.js';
import * as VE from './venture.js';
import {GN} from './data.js';
import * as ST from './story.js';

const home=()=>TOWNS.find(t=>t.home);
const dist=tw=>{const h=home();return h?Math.hypot(tw.x-h.x,tw.y-h.y):0};
export function has(twid){if(!S.pacts)migrate();const tw=TOWNS.find(t=>t.id==twid);if(!tw)return false;if(tw.home)return true;
 if(S.towns&&S.towns.includes(TOWNS.indexOf(tw)))return true;return !!S.pacts[twid]}
// old saves already traded freely: keep the towns they had sold in
function migrate(){S.pacts={};if((S.traded||0)>0)for(const t of TOWNS)if(!t.home&&!t.jin&&dist(t)<14)S.pacts[t.id]={y:S.y,old:1}}
const now=()=>S.y*12+S.m;
// a limited contract lets your carts deal only in the goods it names; a full contract opens the whole market
export const limited=twid=>{const p=S.pacts&&S.pacts[twid];return p&&p.goods?p.goods:null};
export function allows(twid,g){if(!has(twid))return false;const L=limited(twid);return !L||L.includes(g)}
export function defGoods(tw,extra){const L=[...new Set([...(extra?[extra]:[]),...(tw.dem||[]).slice(0,3),...(tw.pro||[]).slice(0,2)])];return L.slice(0,5)}
const guild=twid=>FA.of(twid).find(f=>f.type=='guild');
export function cost(tw){const c=Math.round((120+dist(tw)*9+(tw.c||0)*.02)/10)*10;return Math.round(c*(S.path=='fu'?.6:1))}
export function why(tw){if(has(tw.id)&&!limited(tw.id))return'';if(tw.jin)return'The Jin hold this city.';const g=guild(tw.id);
 if(g&&g.st=='feud')return`The ${g.n} is feuding with you. Make peace first.`;if(g&&g.att<25)return`The ${g.n} does not trust you yet (regard ${Math.round(g.att)}). Send a gift first.`;
 if(S.coin<cost(tw))return`Brokers' fees and guild dues come to ${cost(tw)} cash.`;return''}
export function sign(tw){if(S.visiting==null&&false)return'';const w=why(tw);if(w)return w;const c=cost(tw);S.coin-=c;VE.fee(c);S.pacts[tw.id]={y:S.y,m:S.m};if(S.offer&&S.offer.tw==tw.id)S.offer=null;
 const g=guild(tw.id);if(g)g.att=Math.min(100,g.att+5);log(`Trade contract signed with ${tw.n}. Your carts may now buy and sell there.`);return''}
export function html(tw,esc){const L=limited(tw.id);if(L){const w=why(tw);return`<div class="pact"><b class="ok">Limited contract</b><p>The guild lets your carts deal here in <b>${L.map(g=>GN[g].toLowerCase()).join(', ')}</b> only. The contract does not lapse. Traders may offer to add more goods, or sign the full contract to deal in everything.</p><button class="mini" data-act="pact" ${w?'disabled':''}>Sign the full contract (${cost(tw)} cash)</button>${w?`<p class="hint">${esc(w)}</p>`+guildBtn(tw,esc):''}</div>`}if(has(tw.id))return tw.home?'':`<p class="ok">You hold a trade contract here${S.pacts[tw.id]&&S.pacts[tw.id].y?' since '+S.pacts[tw.id].y:''}.</p>`;
 const w=why(tw),g=guild(tw.id);return`<div class="pact"><b>No trade contract</b><p>Without a contract with ${esc(g?g.n:'the local guild')} and its licensed brokers, the market will not deal with your carts. You can still look at the prices.</p>`+
 `<button class="btn red" data-act="pact" ${w?'disabled':''}>Sign a trade contract (${cost(tw)} cash)</button>${w?`<p class="hint">${esc(w)}</p>`:''}${guildBtn(tw,esc)}</div>`}
// improving guild relations sits right beside the locked contract
function guildBtn(tw,esc){const L=FA.of(tw.id),i=L.findIndex(f=>f.type=='guild'),g=L[i];if(!g||g.att>=25||g.st=='feud')return'';const c=Math.round(g.wealth*.2/10)*10+50;
 return`<div class="row"><span><small>${esc(g.n)} regard ${Math.round(g.att)} of 25 needed</small></span><span><button class="mini" data-act="fac" data-t="${tw.id}" data-i="${i}" data-w="gift" ${S.coin<c?'disabled':''}>Improve guild relations (${c} cash, +15)</button></span></div>`}
// v1.07: what it would cost in all to deal in a good here: any guild gifts still needed, then the full contract
export function accessCost(tw,g){if(allows(tw.id,g))return{fee:0,parts:[]};if(tw.jin)return null;const L=FA.of(tw.id),gl=L.find(f=>f.type=='guild');if(gl&&gl.st=='feud')return null;const parts=[];let fee=0;
 if(gl&&gl.att<25){const k=Math.ceil((25-gl.att)/15),c=Math.round(gl.wealth*.2/10)*10+50;fee+=k*c;parts.push(`${k} gift${k>1?'s':''} to the ${gl.n} (${k*c})`)}const c=cost(tw);fee+=c;parts.push(`the full contract (${c})`);return{fee,parts}}
export const count=()=>{if(!S.pacts)migrate();return Object.keys(S.pacts).length};

// traders from other towns sometimes ride into Qingshui to propose a contract for a few goods
export function offerGoods(tw){const L=limited(tw.id)||[];if(has(tw.id)&&!limited(tw.id))return[];const pool=[...new Set([...(tw.pro||[]),...(tw.dem||[])])].filter(g=>!L.includes(g));return pool.sort(()=>Math.random()-.5).slice(0,2)}
export function monthly(){if(S.visiting==null&&false)return;if(S.offer&&now()>S.offer.until){const tw=TOWNS.find(t=>t.id==S.offer.tw);log(`The trader from ${tw?tw.n:'afar'} gave up waiting and rode home.`);S.offer=null}
 if(S.offer||Math.random()>(S.path=='fu'?.3:.15))return;const h=home();const c=TOWNS.filter(t=>!t.home&&!t.jin&&offerGoods(t).length&&dist(t)<40);if(!c.length)return;
 const tw=c[Math.floor(Math.random()*c.length)];const goods=offerGoods(tw);const fee=Math.max(20,Math.round(cost(tw)*.3/10)*10);
 S.offer={tw:tw.id,goods,fee,until:now()+2,seed:Math.floor(Math.random()*1e6)};
 ST.post(`A trader from ${tw.n}`,offerHTML(),{kind:'story'})}
export function offerHTML(){const o=S.offer;if(!o)return'<h2>The trader has gone</h2><p>He rode home.</p><button class="btn" data-close>Close</button>';const tw=TOWNS.find(t=>t.id==o.tw);
 const sells=o.goods.map(g=>`<b>${GN[g].toLowerCase()}</b>`+(tw.pro&&tw.pro.includes(g)?' (cheap there)':tw.dem&&tw.dem.includes(g)?' (wanted there)':'')).join(' and ');
 return`<h2>A trader from ${tw.n}</h2><p>A broker of the ${tw.n} guild has ridden into Qingshui. He is waiting by the yamen with a contract already written out: your carts may deal in ${sells} at ${tw.n}'s market, for good.</p><p>Brokers' fee: <b>${o.fee} cash</b>. He waits until the end of next month.</p>`+
 `<button class="btn red" data-fx="offerY" ${S.coin<o.fee?'disabled':''}>Sign for ${o.fee} cash</button> <button class="btn" data-fx="offerN">Send him away</button>`}
export function accept(){const o=S.offer;if(!o)return'He has gone.';if(S.coin<o.fee)return'Not enough cash.';const tw=TOWNS.find(t=>t.id==o.tw);S.coin-=o.fee;VE.fee&&VE.fee(o.fee);S.pacts=S.pacts||{};
 const p=S.pacts[tw.id];if(p&&!p.goods){}else if(p)p.goods=[...new Set([...p.goods,...o.goods])];else S.pacts[tw.id]={y:S.y,m:S.m,goods:o.goods.slice()};
 log(`You signed with the ${tw.n} trader: your carts may now deal in ${o.goods.map(g=>GN[g].toLowerCase()).join(' and ')} there.`);S.offer=null;return''}
export function decline(){if(S.offer){const tw=TOWNS.find(t=>t.id==S.offer.tw);log(`You sent the trader from ${tw.n} away.`)}S.offer=null}
