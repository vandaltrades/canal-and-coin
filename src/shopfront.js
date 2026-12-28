import {closed} from './cityRecovery.js';
// shopfront.js: your own shop (Alvin). It has its own shelves, kept apart from the communal village stores: you
// choose what goes on them and at what price. Only food and finished goods may be sold here, never the raw
// materials the village builds with. Each month villagers come in and buy, more when prices are kind.
import {S,log} from './state.js';
import {GN,BASE,qty} from './data.js';
import {takeGood,addGood,total,pop,blds,done} from './town.js';
import {gName} from './art.js';
export const FOODS=['buns','rice','wheat','soy','greens','lotus','fish','game','pepper'];
export const MADE=['flour','tea','salt','wine','silk','porcelain','paper','books','arms','planks','tiles'];
export const ALLOW=[...FOODS,...MADE];
export const PRICE={cheap:{n:'Cheap',m:.85,d:1.45},fair:{n:'Fair',m:1.1,d:1},dear:{n:'Dear',m:1.45,d:.55}};
const shop=()=>blds().find(b=>b.k=='shopf'&&done(b));
const sh=b=>{b.shop=b.shop||{};b.px=b.px||{};return b};
const unit=(b,g)=>Math.max(1,Math.round((S.price&&S.price[g]||BASE[g])*PRICE[b.px[g]||'fair'].m));
export function stock(id,g,n){const b=blds().find(x=>x.id==id);if(!b||!ALLOW.includes(g))return'Only food and finished goods can go on your shelves.';sh(b);const have=total(g);n=n=='all'?have:Math.min(+n,have);const room=60-Object.values(b.shop).reduce((a,c)=>a+c,0);n=Math.min(n,room);if(n<=0)return room<=0?'Your shelves are full (60).':'None in the stores.';if(!takeGood(g,n,false,'Put on your shop shelves'))return'None in the stores.';b.shop[g]=(b.shop[g]||0)+n;return''}
export function unstock(id,g){const b=blds().find(x=>x.id==id);sh(b);let n=b.shop[g]||0,back=0;while(n>0&&addGood(g,1)){n--;back++}b.shop[g]=n;if(!n)delete b.shop[g];return back?'':'The village stores are full.'}
export function setPrice(id,g,p){const b=blds().find(x=>x.id==id);sh(b);b.px[g]=p;return''}
// villagers shop once a month
export function monthly(){const b=shop();if(!b||closed(S,b))return;sh(b);const P=pop();let cash=0;const sold={};
 for(const g in b.shop){const n=b.shop[g];if(n<=0)continue;const base=FOODS.includes(g)?P*.22:P*.035*(BASE[g]>30?.6:1);const want=Math.round(base*PRICE[b.px[g]||'fair'].d*(.75+Math.random()*.5));const k=Math.min(n,Math.max(0,want));if(!k)continue;
  b.shop[g]-=k;if(!b.shop[g])delete b.shop[g];const c=k*unit(b,g);cash+=c;sold[g]=k;if(FOODS.includes(g)){const pv=b.px[g]||'fair';S.happy=Math.max(0,Math.min(100,S.happy+(pv=='cheap'?.6:pv=='dear'?-.6:0)))}}
 S.coin+=cash;b.last={cash,sold};if(cash)log(`Your shop took ${cash} cash this month.`)}
export function html(b,esc,row){sh(b);const tot=Object.values(b.shop).reduce((a,c)=>a+c,0);let h=`<h2>Your shop</h2><p>Your own counter and shelves, apart from the village stores. Only food and finished goods are sold here; logs, stone, clay and ores stay with the village.</p>`+row('On the shelves',tot+' / 60');
 if(b.last)h+=row('Last month',b.last.cash+' cash'+(Object.keys(b.last.sold).length?' ('+Object.entries(b.last.sold).map(([g,n])=>qty(n,g)).join(', ')+')':''));
 h+='<table class="ld"><tr><th>Good</th><th>Shelf</th><th>Store</th><th>Price</th><th></th></tr>'+ALLOW.filter(g=>(b.shop[g]||0)>0||total(g)>0).map(g=>{const pv=b.px[g]||'fair';return`<tr><td>${gName(g,GN[g])}</td><td>${b.shop[g]||0}</td><td>${total(g)}</td><td><small>${unit(b,g)} each</small><br>${Object.keys(PRICE).map(p=>`<button class="mini ${p==pv?'on':''}" data-act="shpx" data-id="${b.id}" data-g="${g}" data-p="${p}">${PRICE[p].n}</button>`).join('')}</td><td><button class="mini" data-act="shst" data-id="${b.id}" data-g="${g}" data-n="5" ${total(g)?'':'disabled'}>+5</button><button class="mini" data-act="shst" data-id="${b.id}" data-g="${g}" data-n="all" ${total(g)?'':'disabled'}>All</button>${b.shop[g]?`<button class="mini" data-act="shun" data-id="${b.id}" data-g="${g}">Take back</button>`:''}</td></tr>`}).join('')+'</table>';
 return h+'<p class="hint">Villagers buy once a month. Cheap food cheers the town; dear food sours it. The more people, the more they buy.</p>'}
