import {production,recovery} from './cityRecovery.js';
// townstock.js: realm towns are not all alike (Alvin). A hamlet has a few sacks of what it grows and little cash;
// a great city has deep warehouses. Each town keeps its own stock of goods and a purse to buy from you.
import {S,bus} from './state.js';
import {TOWNS,GN} from './data.js';

export const TIERS={hamlet:{n:'Hamlet',w:.15,purse:300},village:{n:'Village',w:.35,purse:900},town:{n:'Market town',w:.6,purse:2500},city:{n:'Prefectural city',w:1,purse:6000},great:{n:'Great city',w:1.6,purse:15000}};
const GREAT=['linan','kaifeng','quanzhou','chengdu'],SMALL=['jiangling','tanzhou','hongzhou'];
export function tier(tw){return tw.tier||(GREAT.includes(tw.id)?'great':SMALL.includes(tw.id)?'town':'city')}
const NOT=['water','clay','mulb','leaves','cocoon','cart','barge'];
export const TRADEG=()=>Object.keys(GN).filter(g=>!NOT.includes(g));
// a steady per-town roll for each good, so the same town always has the same character
const roll=(id,g)=>{let h=2166136261;for(const c of id+'|'+g)h=Math.imul(h^c.charCodeAt(0),16777619);return((h>>>0)%1000)/1000};
const COMMON=['rice','logs','fish','salt','wine','tea','greens','soy','wheat','planks','stone'];
const LUX=['silk','porcelain','arom','jade','silver','gold','books','arms','horse','pepper'];
export function target(tw,g){if(tw.home)return 0;const T=TIERS[tier(tw)],r=roll(tw.id,g);
 if(tw.pro&&tw.pro.includes(g))return Math.round(70*T.w*(.7+r*.6))+4;
 if(tw.dem&&tw.dem.includes(g))return Math.round(6*T.w*r);// they want it because they have little
 const base=COMMON.includes(g)?22:LUX.includes(g)?8:12;const keep=COMMON.includes(g)?.15+T.w*.5:LUX.includes(g)?T.w*.35:.1+T.w*.4;
 if(r>keep)return 0;return Math.round(base*T.w*(.5+r))}
function init(){S.tstock=S.tstock||{};S.tpurse=S.tpurse||{}}
export function stock(tw,g){init();const m=S.tstock[tw.id]||(S.tstock[tw.id]={});if(m[g]==null)m[g]=target(tw,g);return m[g]}
export function purse(tw){init();if(S.tpurse[tw.id]==null)S.tpurse[tw.id]=TIERS[tier(tw)].purse;return S.tpurse[tw.id]}
// scarce goods cost more, a glut costs less
export function scarce(tw,g){const t=target(tw,g),s=stock(tw,g);if(t<=0)return s>0?1.1:1.4;return s<t*.3?1.15:s>t*1.6?.9:1}
export function take(tw,g,n){stock(tw,g);S.tstock[tw.id][g]-=n}
export function give(tw,g,n,cash){stock(tw,g);S.tstock[tw.id][g]+=n;purse(tw);S.tpurse[tw.id]-=cash}
// what a town can still absorb of a good before it is glutted
export function room(tw,g){const t=target(tw,g),cap=Math.round(Math.max(8,t*2)+(tw.dem&&tw.dem.includes(g)?40:10)*TIERS[tier(tw)].w);const d=S.deal,res=d&&!d.done&&d.to==tw.id&&d.g==g?Math.max(0,d.n-(d.sold||0)):0;return Math.max(res,cap-stock(tw,g))}
export function monthly(){init();for(const tw of TOWNS){if(tw.home)continue;const m=S.tstock[tw.id];if(m)for(const g in m){const t=target(tw,g);const rate=m[g]<t&&(S.siegeDamage?.[tw.id]||S.flight?.length||S.civilLosses?.[tw.id])?production(S,tw.id,g):1;
 m[g]=Math.round(m[g]+rate*((t-m[g])*.3+(t>0&&m[g]<t?1:0)))}
 const P=TIERS[tier(tw)].purse*recovery(S,tw.id).prosperity;if(S.tpurse[tw.id]!=null)S.tpurse[tw.id]=Math.round(S.tpurse[tw.id]+(P-S.tpurse[tw.id])*.35)}}
export function label(tw){const t=tier(tw);const p=purse(tw);return `${TIERS[t].n}${t=='hamlet'?', poor':t=='great'?', very rich':''} · merchants here can pay out about ${p} cash`}
bus.on('month',monthly);
