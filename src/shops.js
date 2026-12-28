import {closed} from './cityRecovery.js';
// shops.js: the merchant's own trades (Alvin: each path gets its own buildings). Specialist shops take one good from
// your stores every month and sell it to townsfolk and travellers at a markup; the money-changer and the inn earn
// from trade and traffic. Only a merchant can open them.
import {S,bus} from './state.js';
import {BASE,GN,qty} from './data.js';
import {blds,done,pop,takeGood,totals,door} from './town.js';
export const SHOPS={
 silkshop:{g:'silk',n:'Silk shop',sell:3,mult:1.6},
 chinashop:{g:'porcelain',n:'Porcelain shop',sell:3,mult:1.6},
 teashop:{g:'tea',n:'Tea shop',sell:4,mult:1.5},
 wineshop:{g:'wine',n:'Wine shop',sell:4,mult:1.5},
 pharmacy:{g:'herbs',n:'Pharmacy',sell:2,mult:1.8,mood:2},
 moneychg:{n:'Money-changer'},
 inn:{n:'Inn',g:'rice',sell:3,mult:1.2},
 // Alvin: too many look-alike eateries. The teahouse now sells leaf tea over its counter and the wine restaurant sells
 // wine by the jar, so the separate tea and wine shops are gone from the build menu (old ones keep trading)
 teahouse:{n:'Teahouse counter',g:'tea',sell:4,mult:1.5},
 jiulou:{n:'Wine counter',g:'wine',sell:4,mult:1.5}};
export function earn(b){const D=SHOPS[b.k];if(!D||closed(S,b))return null;const P=pop();
 if(b.k=='moneychg')return{cash:Math.round(30+P*.2+((S.rep_last&&S.rep_last.trade)||0)*.1),sold:0};
 const cap=Math.min(D.sell,Math.max(1,Math.floor(P/20)));const have=totals()[D.g]||0;const n=Math.min(cap,have);
 let cash=Math.round(n*BASE[D.g]*D.mult);if(b.k=='inn')cash+=40+Math.round(P*.3);return{cash,sold:n}}
export function monthly(){let tot=0;const L=[];for(const b of blds()){if(!SHOPS[b.k]||closed(S,b)||!done(b)||!door(b)){if(SHOPS[b.k])b.last=null;continue}const r=earn(b);if(!r)continue;const D=SHOPS[b.k];
 if(r.sold)takeGood(D.g,r.sold,false,'Sold in your shops');if(D.mood&&r.sold)S.happy=Math.min(100,S.happy+D.mood);b.last=r;tot+=r.cash}
 if(tot){S.coin+=tot;if(S.rep_last)S.rep_last.shops=tot}}
export function html(b,row){const D=SHOPS[b.k];if(!D)return'';let h='';
 if(b.k=='moneychg')h+=row('Earns','30 + 0.2 a citizen + a tenth of your boat and ship trade each month');
 else h+=row('Sells',`up to ${qty(D.sell,D.g)} a month from your stores at ${Math.round(D.mult*100)}% of the base price`)+(b.k=='inn'?row('Rooms','40 + 0.3 a citizen in lodging, every month'):'')+(D.mood?row('Health','A stocked pharmacy cheers the town'):'');
 if(b.last)h+=row('Last month','+'+b.last.cash+' cash'+(b.last.sold?` (${b.last.sold} sold)`:''),'ok');return h}
bus.on('monthHome',monthly);
