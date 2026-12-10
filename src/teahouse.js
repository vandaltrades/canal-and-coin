// teahouse.js: the teahouse as a business. Song teahouses (chafang) in Kaifeng and Hangzhou served whipped
// powdered tea, seasonal infusions, wine, buns, noodles and small dishes, alongside the storytellers. You choose
// the menu; each month customers come in by the town's size and mood, and every dish eats real goods from stores.
import {S,log} from './state.js';
import {takeGood,total,pop,count,spareFood} from './town.js';
export const MENU=[
 {k:'diancha',n:'Whipped tea (diancha)',d:'Powdered cake tea whisked to a white froth in a black Jian bowl.',in:{tea:1},serve:12,p:3},
 {k:'herbtea',n:'Seasonal herb infusion',d:'Plum, ginger or chrysanthemum steeped for the weather.',in:{herbs:1},serve:12,p:4},
 {k:'congee',n:'Fish congee',d:'Rice simmered soft with fresh river fish and ginger.',in:{rice:1,fish:1},serve:10,p:4},
 {k:'buns',n:'Steamed buns',d:'Soft rice-flour buns from the bamboo steamer.',in:{rice:1},serve:10,p:2},
 {k:'mutton',n:'Braised mutton',d:'The dish the court loved most, stewed with pepper and wine.',in:{stock:1,wine:1},serve:8,p:9},
 {k:'venison',n:'Grilled venison skewers',d:'Game from the hills, salted and charred over coals.',in:{game:1,salt:1},serve:8,p:7},
 {k:'wine',n:'Warm rice wine',d:'Poured from a pewter flagon set in hot water.',in:{wine:1},serve:10,p:3}];
const on=()=>{S.tea=S.tea||{menu:{buns:1},last:null};return S.tea};
export const toggle=k=>{const t=on();t.menu[k]=t.menu[k]?0:1;return''};
const has=it=>Object.entries(it.in).every(([g,n])=>spareFood(g)>=n);// families eat first (Alvin v0.93)
// once a month, at home: guests by population and mood, spread over the dishes on the menu
export function monthly(){if(!count('teahouse'))return;const t=on();const items=MENU.filter(m=>t.menu[m.k]);if(!items.length){t.last={cash:0,served:0,out:[]};return}
 let guests=Math.round(pop()*.6*(.5+S.happy/100)*count('teahouse'));const per=Math.ceil(guests/items.length);let cash=0,served=0;const out=[],sold={};
 for(const m of items){let want=per;while(want>0){if(!has(m)){out.push(m.n);break}for(const g in m.in)takeGood(g,m.in[g],false,'Teahouse menu');const n=Math.min(want,m.serve);want-=n;served+=n;cash+=n*m.p;sold[m.k]=(sold[m.k]||0)+n}}
 const variety=Object.keys(sold).length;if(variety>=3)S.happy=Math.min(100,S.happy+variety*.5);cash=Math.round(cash*(1+variety*.05));
 S.coin+=cash;if(S.rep_last)S.rep_last.com=(S.rep_last.com||0)+cash;t.last={cash,served,out:[...new Set(out)],sold};
 if(served)log(`The teahouse served ${served} guests this month and took ${cash} cash.`+(out.length?` Ran out of: ${[...new Set(out)].join(', ')}.`:''))}
// the hero sits down and orders a dish
const SIT=['A waiter sings out your order down the hall.','The storyteller pauses as your bowl arrives.','A merchant at the next table asks where you are from.','Steam curls up from the bowl. Outside, a cart rumbles by.'];
export function order(k){const m=MENU.find(x=>x.k==k);if(!m)return'';if(S.coin<m.p*2)return'Not enough cash.';S.coin-=m.p*2;S.hstat=S.hstat||{};S.happy=Math.min(100,S.happy+.5);
 S.teaAte=(S.teaAte||0)+1;return`You order ${m.n.toLowerCase()} for ${m.p*2} cash. ${SIT[S.teaAte%SIT.length]}`}
export function html(esc,row,home){const t=on();let h='<h3>Menu</h3><div class="menu-t">'+MENU.map(m=>{const ok=has(m),sel=!!t.menu[m.k];
  return`<div class="dish${sel?' on':''}"><div class="dish-h"><b>${esc(m.n)}</b><span>${m.p} a serving</span></div><p>${esc(m.d)}</p><small>${Object.entries(m.in).map(([g,n])=>n+' '+g).join(' + ')} for ${m.serve} servings${home&&!ok?' <em class="bad">not in stores</em>':''}</small>`+
  `<div>${home?`<button class="mini${sel?' red':''}" data-act="tmenu" data-k="${m.k}">${sel?'On the menu':'Add to menu'}</button>`:''}<button class="mini" data-act="torder" data-k="${m.k}">Order (${m.p*2})</button></div></div>`}).join('')+'</div>';
 if(home){const L=t.last;h+=L?row('Last month',`${L.served} guests, ${L.cash} cash`)+(L.out&&L.out.length?`<p class="bad">Ran out of ${esc(L.out.join(', '))}. Stock more.</p>`:''):'<p class="hint">Guests come each month by the town\'s size and mood. Three or more dishes lift spirits and bring a bonus.</p>'}
 return h}
