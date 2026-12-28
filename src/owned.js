import {closed} from './cityRecovery.js';
// owned.js (v1.26, Alvin: "once I own the villages, they stop being randomly generated when entered. My buildings I
// built stay"). A town you own keeps its map in your save (state.js), and you can build in it. Its headman buys the
// materials for you (paid in cash with the building), and the town's own builders put it up over a few days, whether
// you stay or not. What you build there helps it: stores widen its storehouse, workshops and farms make more of its
// speciality (supply.js).
import {S,bus,log,OWNED_IDS} from './state.js';
import {TOWNS,B,GN} from './data.js';
import {AWAY} from './town.js';

export const isOwned=id=>!!id&&(S.towns||[]).some(i=>TOWNS[i]&&TOWNS[i].id==id);
OWNED_IDS.fn=()=>(S.towns||[]).map(i=>TOWNS[i]&&TOWNS[i].id).filter(Boolean);
const NO=new Set(['manor','pagoda','yamen','garrison','wuguan','archive','spyhall','boatyard','port']);
const matCost=k=>{let n=0;for(const g in B[k].mat||{})n+=B[k].mat[g];return n*4};
AWAY.ok=()=>isOwned(S.visiting);
AWAY.extra=k=>matCost(k);
AWAY.why=k=>NO.has(k)?`${B[k].n}: only in Qingshui`:'';
const days=b=>Math.round(4+Object.values(b.site.need||{}).reduce((a,c)=>a+c,0)/5);
// buildings placed while you stand in a town you own
bus.on('built',b=>{if(!S.visiting||!isOwned(S.visiting))return;b.mine=1;if(b.site){b.site.have={...b.site.need};b.site.away=1;b.site.days=days(b)}
 const tw=TOWNS.find(t=>t.id==S.visiting);if(b.site)log(`${tw.n}'s headman buys the materials; the ${B[b.k].n.toLowerCase()} will stand in about ${b.site.days} days.`)});
export function mapOf(id){if(S.visiting==id&&S.town)return S.town;const x=S.xt&&S.xt[id];return x&&x.town}
// the town's builders work every day, also while you are away
export function tick(d){if(!d)return;for(const id of OWNED_IDS.fn()){const m=mapOf(id);if(!m)continue;
 for(const b of Object.values(m.bl)){const s=b&&b.site;if(!s||!s.away)continue;s.prog=Math.min(1,s.prog+d/(s.days||6));
  if(s.prog>=1){delete b.site;b.prog=0;const tw=TOWNS.find(t=>t.id==id);log(`The ${B[b.k].n.toLowerCase()} you ordered in ${tw.n} is finished.`);bus.emit('toast',`${tw.n}: ${B[b.k].n} finished`);if(S.visiting==id)bus.emit('built',b)}}}}
// what your own buildings add to an owned town's storehouse and output
export function bonus(id){const m=mapOf(id);const o={cap:0,rate:0,n:0};if(!m)return o;
 for(const b of Object.values(m.bl)){if(!b||!b.mine||b.site||closed(S,b,id))continue;o.n++;const K=B[b.k].kind;if(K=='store')o.cap+=10;else if(K=='make'||K=='farm'||K=='gather'||B[b.k].out)o.rate++}
 o.rate=Math.min(4,o.rate);return o}
export function list(id){const m=mapOf(id);if(!m)return[];return Object.values(m.bl).filter(b=>b&&b.mine).map(b=>B[b.k].n+(b.site?` (${Math.round(b.site.prog*100)}%)`:''))}
