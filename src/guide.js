// guide.js: the production guide (Alvin). Pick any good to see where it comes from, what it is made of, and every
// use it has in the game: workshops it feeds, buildings it raises, dishes and teas it goes into, hosting, food for
// houses, markets and export. Built from the game's own data, so it stays true as buildings are added.
import {B,GN,GOODS,BASE,EXPORTS,MARKETG,TOWNS} from './data.js';
import {DISHES} from './restaurant.js';
import {MENU} from './teahouse.js';
import {VENUES} from './hosting.js';
import {FOOD} from './town.js';
import {KINDS as OUTP} from './outposts.js';
import {gIcon} from './art.js';
const SKIP=['water','cart','barge'];
const ORE={copper:1,iron:1,gold:1};
export function html(sel,bIcon,esc){const gi=g=>`<img class="gimg" src="${gIcon(g)}" alt="">`;const bi=k=>{const u=bIcon(k);return u?`<img class="bimg" src="${u}" alt="">`:''};
 const chip=g=>`<button class="gchip ${g==sel?'on':''}" data-fx="guide:${g}" title="${esc(GN[g])}">${gi(g)}<span>${esc(GN[g])}</span></button>`;
 const gl=g=>`<button class="glink" data-fx="guide:${g}">${gi(g)}${esc(GN[g])}</button>`;
 let h=`<h2>Production guide</h2><p class="hint">Pick a good to see where it comes from and everything it can become.</p><div class="gchips">${GOODS.filter(g=>!SKIP.includes(g)||g=='cart').map(chip).join('')}</div>`;
 if(!sel){h+='<h3>Every workshop</h3>'+Object.entries(B).filter(([,b])=>b.kind=='make'&&b.in).map(([k,b])=>`<div class="chain">${Object.entries(b.in).map(([g,n])=>`${n} ${gl(g)}`).join(' + ')} <span class="arr">→</span> ${bi(k)}<b>${esc(b.n)}</b> <span class="arr">→</span> ${b.n_out||1} ${gl(b.out)}</div>`).join('');return h+'<p><button class="btn" data-close>Close</button></p>'}
 const g=sel;const from=[],made=[],uses=[];
 // where it comes from
 for(const[k,b]of Object.entries(B)){if(b.out==g&&b.kind!='make')from.push(`${bi(k)}<b>${esc(b.n)}</b><small>${esc(b.d||'')}</small>`);if(b.out==g&&b.kind=='make')made.push(`${Object.entries(b.in).map(([x,n])=>`${n} ${gl(x)}`).join(' + ')} <span class="arr">→</span> ${bi(k)}<b>${esc(b.n)}</b> <span class="arr">→</span> ${b.n_out||1} ${gi(g)}`)}
 if(ORE[g])from.push(`${bi('mine')}<b>Mine</b><small>A mine on a ${g} vein in the hills.</small>`);
 if(g=='game'||g=='hide')from.push(`<b>Hunting</b><small>Every tiger, bear, wolf or boar you kill, in town or on the road.</small>`);
 for(const[k,K]of Object.entries(OUTP))if(K.out[g])from.push(`<b>${esc(K.n)}</b><small>An outpost on the realm map: ${K.out[g]} a month.</small>`);
 const cheap=TOWNS.filter(t=>t.pro&&t.pro.includes(g)).map(t=>t.n);if(cheap.length)from.push(`<b>Buy it</b><small>Cheap in ${esc(cheap.join(', '))}.</small>`);
 // uses
 for(const[k,b]of Object.entries(B))if(b.kind=='make'&&b.in&&b.in[g])uses.push(`<div class="chain">${Object.entries(b.in).map(([x,n])=>`${n} ${x==g?gi(x):gl(x)}`).join(' + ')} <span class="arr">→</span> ${bi(k)}<b>${esc(b.n)}</b> <span class="arr">→</span> ${b.n_out||1} ${gl(b.out)}</div>`);
 const mats=Object.entries(B).filter(([,b])=>b.mat&&b.mat[g]);if(mats.length)uses.push(`<div class="chain"><b>Building material</b> for ${mats.map(([k,b])=>`${bi(k)}${esc(b.n)} (${b.mat[g]})`).join(', ')}</div>`);
 if(FOOD.includes(g))uses.push(`<div class="chain">${bi('house')}<b>Food for houses</b>: families eat it from your stores or market${g=='rice'?' (rice first)':''}.</div>`);
 const ds=DISHES.filter(d=>d.in[g]);if(ds.length)uses.push(`<div class="chain">${bi('jiulou')}<b>Wine restaurant dishes</b>: ${ds.map(d=>`${esc(d.n)} (${Object.keys(d.in).map(x=>GN[x].toLowerCase()).join(' + ')})`).join('; ')}. Dishes a town nearby does not know draw diners from there.</div>`);
 const ts=MENU.filter(m=>m.in[g]);if(ts.length)uses.push(`<div class="chain">${bi('teahouse')}<b>Teahouse menu</b>: ${ts.map(m=>esc(m.n)).join('; ')}.</div>`);
 const vs=Object.entries(VENUES).filter(([,v])=>v.need[g]);if(vs.length)uses.push(`<div class="chain"><b>Hosting famous guests</b>: ${vs.map(([k,v])=>`${esc(v.n.toLowerCase())} (${v.need[g]})`).join('; ')}.</div>`);
 if(MARKETG.includes(g))uses.push(`<div class="chain">${bi('market')}<b>Market stall</b>: houses near a market buy it, which raises them a level and brings commerce.</div>`);
 if(EXPORTS.includes(g))uses.push(`<div class="chain">${bi('wharf')}<b>Export</b>: horse caravans, the canal wharf and convoys buy it.</div>`);
 const SPEC={flour:'A bun shop steams it into buns; sells to cities and to villagers in your shop.',buns:'Houses eat them gladly; sell them cheap in your own shop to cheer the town.',books:'Scholar ranks and the palace examination need books in your stores.',arms:'Weapons arm your soldiers: they add to your strength.',horse:'Horses carry cargo, mount your defenders in raids, and a cartwright makes carts from them.',hide:'Sells well in the cities; trappers and merchants want furs.',paper:'Printing houses turn it into books.',silk:'Raises houses to their top level; a courtesan house needs it to be built.',salt:'Houses grow with tea or salt.',tea:'Houses grow with tea or salt; trades for horses on the tea-horse road.',wine:'Houses at the top level want wine.'};
 if(SPEC[g])uses.push(`<div class="chain">${esc(SPEC[g])}</div>`);
 const want=TOWNS.filter(t=>t.dem&&t.dem.includes(g)).map(t=>t.n);
 uses.push(`<div class="chain"><b>Sell it</b>: worth about ${BASE[g]} cash a load${want.length?`, more in ${esc(want.join(', '))}`:''}.</div>`);
 h+=`<div class="gsel">${gi(g)}<h3>${esc(GN[g])}</h3></div>`;
 if(from.length)h+='<h4>Where it comes from</h4>'+from.map(x=>`<div class="chain src">${x}</div>`).join('');
 if(made.length)h+='<h4>How it is made</h4>'+made.map(x=>`<div class="chain">${x}</div>`).join('');
 h+='<h4>What you can do with it</h4>'+uses.join('');
 return h+`<p><button class="btn" data-fx="guide:">All workshops</button> <button class="btn" data-close>Close</button></p>`}
