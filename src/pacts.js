// pacts.js: trade contracts. In the Song a stranger could not simply walk into a city market and deal in bulk:
// wholesale went through the local guild (hang) and licensed brokers (yaren). You sign a contract with a town's
// guild in person; only then can your carts buy and sell there and your convoys be received.
import {S,log} from './state.js';
import {TOWNS} from './data.js';
import * as FA from './factions.js';
import * as VE from './venture.js';

const home=()=>TOWNS.find(t=>t.home);
const dist=tw=>{const h=home();return h?Math.hypot(tw.x-h.x,tw.y-h.y):0};
export function has(twid){if(!S.pacts)migrate();const tw=TOWNS.find(t=>t.id==twid);if(!tw)return false;if(tw.home)return true;
 if(S.towns&&S.towns.includes(TOWNS.indexOf(tw)))return true;return !!S.pacts[twid]}
// old saves already traded freely: keep the towns they had sold in
function migrate(){S.pacts={};if((S.traded||0)>0)for(const t of TOWNS)if(!t.home&&!t.jin&&dist(t)<14)S.pacts[t.id]={y:S.y,old:1}}
const guild=twid=>FA.of(twid).find(f=>f.type=='guild');
export function cost(tw){const c=Math.round((120+dist(tw)*9+(tw.c||0)*.02)/10)*10;return Math.round(c*(S.path=='fu'?.6:1))}
export function why(tw){if(has(tw.id)&&!(S.pacts[tw.id]||{}).prov)return'';if(tw.jin)return'The Jin hold this city.';const g=guild(tw.id);
 if(g&&g.st=='feud')return`The ${g.n} is feuding with you. Make peace first.`;if(g&&g.att<25)return`The ${g.n} does not trust you yet (regard ${Math.round(g.att)}). Send a gift first.`;
 if(S.coin<cost(tw))return`Brokers' fees and guild dues come to ${cost(tw)} cash.`;return''}
export function sign(tw){if(S.visiting==null&&false)return'';const w=why(tw);if(w)return w;const c=cost(tw);S.coin-=c;VE.fee(c);S.pacts[tw.id]={y:S.y,m:S.m};
 const g=guild(tw.id);if(g)g.att=Math.min(100,g.att+5);log(`Trade contract signed with ${tw.n}. Your carts may now buy and sell there.`);return''}
export function html(tw,esc){const pv=S.pacts&&S.pacts[tw.id]&&S.pacts[tw.id].prov;if(pv){const w=why(tw);return`<div class="pact"><b class="ok">Provisional licence</b><p>You may trade here until the ${['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'][S.pacts[tw.id].until%12]} month of ${Math.floor(S.pacts[tw.id].until/12)}. Sign a full contract before then to keep trading.</p><button class="mini" data-act="pact" ${w?'disabled':''}>Sign the full contract (${cost(tw)} cash)</button>${w?`<p class="hint">${esc(w)}</p>`+guildBtn(tw,esc):''}</div>`}if(has(tw.id))return tw.home?'':`<p class="ok">You hold a trade contract here${S.pacts[tw.id]&&S.pacts[tw.id].y?' since '+S.pacts[tw.id].y:''}.</p>`;
 const w=why(tw),g=guild(tw.id);return`<div class="pact"><b>No trade contract</b><p>Without a contract with ${esc(g?g.n:'the local guild')} and its licensed brokers, the market will not deal with your carts. You can still look at the prices.</p>`+
 `<button class="btn red" data-act="pact" ${w?'disabled':''}>Sign a trade contract (${cost(tw)} cash)</button>${w?`<p class="hint">${esc(w)}</p>`:''}${guildBtn(tw,esc)}</div>`}
// improving guild relations sits right beside the locked contract
function guildBtn(tw,esc){const L=FA.of(tw.id),i=L.findIndex(f=>f.type=='guild'),g=L[i];if(!g||g.att>=25||g.st=='feud')return'';const c=Math.round(g.wealth*.2/10)*10+50;
 return`<div class="row"><span><small>${esc(g.n)} regard ${Math.round(g.att)} of 25 needed</small></span><span><button class="mini" data-act="fac" data-t="${tw.id}" data-i="${i}" data-w="gift" ${S.coin<c?'disabled':''}>Improve guild relations (${c} cash, +15)</button></span></div>`}
export const count=()=>{if(!S.pacts)migrate();return Object.keys(S.pacts).length};
