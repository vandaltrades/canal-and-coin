// restaurant.js: the wine restaurant's menu. Every dish is cooked from goods in your stores, so what you plant and
// raise decides what you can serve. Dishes that a neighbouring town does not know draw diners from there: they
// travel in, eat, pay well and spread your name.
import {S,log} from './state.js';
import {total,takeGood,count,spareFood} from './town.js';
import {TOWNS,GN} from './data.js';
// known: towns where the dish is already a local staple (so it draws no one from there)
export const DISHES=[
 {k:'noodles',n:'Hand-pulled noodles',d:'Wheat dough stretched and folded into long strands, in a mutton broth.',in:{wheat:1},p:4,known:['kaifeng','luoyang','changan','daming','jiankang']},
 {k:'dumplings',n:'Mutton dumplings (jiaozi)',d:'Crescent dumplings filled with minced mutton and scallion.',in:{wheat:1,stock:1},p:8,known:['kaifeng','daming','changan']},
 {k:'tofu',n:'Tofu with mustard greens',d:'Fresh bean curd simmered with greens and a little pork fat.',in:{soy:1,greens:1},p:4,known:[],common:1},
 {k:'lotussoup',n:'Lotus root and pork soup',d:'Slices of lotus root stewed until sweet and soft.',in:{lotus:1,stock:1},p:8,known:['jiangling','hongzhou','linan','suzhou']},
 {k:'pepperfish',n:'Sichuan pepper fish',d:'River fish in a broth that numbs the lips with Sichuan pepper.',in:{fish:1,pepper:1},p:9,known:['chengdu']},
 {k:'dongpo',n:'Dongpo braised pork',d:'Pork belly braised slowly in wine and sauce, after the poet Su Dongpo.',in:{stock:1,wine:1,soy:1},p:11,known:['linan']},
 {k:'vinegarfish',n:'Vinegar-glazed carp',d:'Whole carp poached and glazed in sweet vinegar sauce, as on the lakes of Jiangnan.',in:{fish:1,wine:1},p:7,known:['linan','suzhou']},
 {k:'lotusrice',n:'Rice steamed in lotus leaf',d:'Sticky rice with mushrooms and meat, wrapped and steamed in a lotus leaf.',in:{rice:1,lotus:1,stock:1},p:9,known:['suzhou','yangzhou']},
 {k:'scallioncake',n:'Scallion pancakes',d:'Flaky griddle cakes of wheat flour and scallion.',in:{wheat:1,greens:1},p:3,known:['daming','kaifeng']},
 {k:'saltfish',n:'Salt-cured sea fish',d:'Coastal fish salted and steamed with ginger.',in:{fish:1,salt:1},p:5,known:['mingzhou','quanzhou','fuzhou']},
 {k:'teaeggs',n:'Tea-smoked duck',d:'Duck smoked over tea leaves and rice, a Shu speciality.',in:{game:1,tea:1},p:12,known:['chengdu']},
 {k:'congee2',n:'Plain congee and pickles',d:'The cheapest bowl in the house.',in:{rice:1},p:2,known:[],common:1}];
const home=()=>TOWNS.find(t=>t.home);
// neighbouring towns: within a few days' walk on the realm map
export function neighbours(){const h=home();if(!h)return[];return TOWNS.filter(t=>!t.home&&!t.jin&&Math.hypot(t.x-h.x,t.y-h.y)<=16)}
const on=()=>{S.rest=S.rest||{menu:{noodles:1,tofu:1},last:null};return S.rest};
export const toggle=k=>{const t=on();t.menu[k]=t.menu[k]?0:1;return''};
const has=d=>Object.entries(d.in).every(([g,n])=>spareFood(g)>=n);// families eat first (Alvin v0.93)
export const draws=d=>d.common?[]:neighbours().filter(t=>!d.known.includes(t.id));
export function monthly(){const n=count('jiulou');if(!n)return;const t=on();const items=DISHES.filter(d=>t.menu[d.k]);let cash=0,served=0,diners=0;const from={},out=[];
 for(const d of items){// local diners, then travellers who come for a dish their town lacks
  let want=Math.round(4+S.happy/20)*n;const pull=draws(d);want+=pull.length*3;let fed=0;
  while(fed<want){if(!has(d)){out.push(d.n);break}for(const g in d.in)takeGood(g,d.in[g],false,'Wine restaurant dishes');fed+=8}
  const got=Math.min(fed,want),local=Math.min(got,Math.round(4+S.happy/20)*n),trav=got-local;served+=got;diners+=trav;cash+=local*d.p+trav*d.p*1.3;
  if(trav>0)for(const tw of pull)from[tw.n]=(from[tw.n]||0)+Math.round(trav/pull.length)}
 cash=Math.round(cash);S.coin+=cash;if(S.rep_last)S.rep_last.com=(S.rep_last.com||0)+cash;S.diners=diners;if(diners)S.qfame=(S.qfame||0)+Math.min(3,diners/20);
 t.last={cash,served,diners,from,out:[...new Set(out)]};
 if(served)log(`The wine restaurant fed ${served} diners and took ${cash} cash.`+(diners?` ${diners} came from ${Object.keys(from).join(', ')} for dishes they cannot get at home.`:'')+(out.length?` Ran out of: ${[...new Set(out)].join(', ')}.`:''))
 else log('The wine restaurant stood idle: nothing in store to cook.')}
export function html(esc,row,home_){const t=on(),nb=neighbours();let h=`<h3>Menu</h3><p class="hint">Neighbouring towns: ${nb.map(x=>esc(x.n)).join(', ')||'none within reach'}. A dish they do not know draws diners from there.</p><div class="menu-t">`;
 for(const d of DISHES){const ok=has(d),sel=!!t.menu[d.k],pull=draws(d);h+=`<div class="dish${sel?' on':''}"><div class="dish-h"><b>${esc(d.n)}</b><span>${d.p} a bowl</span></div><p>${esc(d.d)}</p><small>${Object.entries(d.in).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(' + ')} for 8 servings${!ok?' <em class="bad">not in stores</em>':''}</small>`+
  (pull.length?`<small class="ok">Draws diners from ${pull.map(x=>esc(x.n)).join(', ')}</small>`:'')+(home_?`<div><button class="mini${sel?' red':''}" data-act="rmenu" data-k="${d.k}">${sel?'On the menu':'Add to menu'}</button></div>`:'')+'</div>'}
 h+='</div>';const L=t.last;if(home_&&L)h+=row('Last month',`${L.served} diners, ${L.cash} cash`)+(L.diners?`<p class="ok">${L.diners} travelled in from ${esc(Object.keys(L.from).join(', '))}.</p>`:'')+(L.out.length?`<p class="bad">Ran out of ${esc(L.out.join(', '))}.</p>`:'');return h}
