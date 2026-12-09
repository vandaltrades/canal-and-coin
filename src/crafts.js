// crafts.js: craft mastery and the hero's inventory.
// Every workshop has a master craftsman drawn from the town, rated one to five stars. Better masters work faster
// and grow more skilled with each piece. A smithy whose master has four or five stars may, very rarely (0.5% or
// 1% of each batch), forge a named weapon. Named weapons go into your inventory, and you can equip one.
import {S,bus,log} from './state.js';
import {B} from './data.js';
import {genPerson} from './villagers.js';
import * as ST from './story.js';

const SURN=['Wang','Li','Zhang','Liu','Chen','Yang','Zhao','Huang','Zhou','Wu','Xu','Sun','Hu','Zhu','Gao','Lin','He','Guo','Ma','Luo'];
const TRADE={smithy:'smith',saw:'sawyer',cartwright:'cartwright',boatyard:'shipwright',papermill:'papermaker',printer:'block-carver',tilekiln:'tiler',kiln:'potter',silk:'weaver',worm:'sericulturist',teawk:'tea roaster',saltw:'salter',brew:'brewer'};
const roll=()=>{const r=Math.random();return r<.04?5:r<.18?4:r<.5?3:r<.82?2:1};
export const stars=n=>'&#9733;'.repeat(n)+'&#9734;'.repeat(5-n);
export function master(b){if(B[b.k].kind!='make')return null;if(!b.master){const p=(S.people||[])[Math.floor(Math.random()*Math.max(1,(S.people||[]).length))];
  const name=p&&p.name?p.name:SURN[Math.floor(Math.random()*SURN.length)]+' '+['the Elder','the Younger','Third Brother','of the East Lane'][Math.floor(Math.random()*4)];b.master={n:name,sk:roll(),xp:0}}return b.master}
// a wandering master can be invited for a price; the result may be better or worse than your own
export function seek(b){const m=master(b);if(!m)return'';const c=120+m.sk*60;if(S.coin<c)return`Seeking a master costs ${c}.`;S.coin-=c;const sk=Math.max(roll(),roll());
 if(sk>m.sk){const old=m.n;b.master={n:SURN[Math.floor(Math.random()*SURN.length)]+' '+['Ironhand','the Northerner','of Longquan','the Quiet'][Math.floor(Math.random()*4)],sk,xp:0};return`${b.master.n} (${sk} stars) takes over from ${old}.`}
 return'The craftsmen you found were no better than your own master.'}
// rare named weapons
const BLADE=[['sabre','dao',14],['long-handled sabre','podao',18],['straight sword','jian',12],['spear','qiang',15],['iron whip','bian',13],['crossbow','nu',16]];
const NAME=['Autumn Frost','Dragon Spine','Cold River','Plum Blossom','Thunder Clap','Black Tortoise','White Tiger','Silent Moon','Flowing Cloud','Broken Wave','Iron Pine','Red Phoenix'];
export const items=()=>(S.items=S.items||[]);
export const equipped=()=>items().find(i=>i.id==(S.hero.eq||null));
export const eqPow=()=>{const i=equipped();return i?i.pow:0};
function forge(b){const m=b.master;const[k,cn,base]=BLADE[Math.floor(Math.random()*BLADE.length)];const nm=NAME[Math.floor(Math.random()*NAME.length)];
 const it={id:'w'+Date.now().toString(36),n:`"${nm}" ${k}`,cn,k,pow:base+m.sk*2+Math.floor(Math.random()*6),by:m.n,y:S.y};items().push(it);
 log(`Master ${m.n} has forged a blade worth a name: the ${it.n}.`);bus.emit('toast',`A rare weapon: the ${it.n}!`);
 ST.post(`The ${it.n}`,`<h2>The ${it.n}</h2><p>For three days the forge of Master ${m.n} did not go cold. On the fourth the smith came out, quenched the blade in the river and held it up to the light: a pattern like ${nm.toLowerCase()} runs down the steel.</p><p>It goes into your inventory (Hero tab). Equipped, it adds <b>${it.pow}</b> to your strength.</p><button class="btn red" data-close>Take it</button>`)}
bus.on('crafted',b=>{const m=master(b);if(!m)return;m.xp++;if(m.xp>=40&&m.sk<5){m.xp=0;m.sk++;log(`Master ${m.n} grows more skilled (${m.sk} stars).`)}
 if(b.k=='smithy'&&m.sk>=4&&Math.random()<(m.sk>=5?.01:.005))forge(b)});
export function equip(id){if(!items().some(i=>i.id==id))return'';S.hero.eq=S.hero.eq==id?null:id;const i=equipped();return i?`You take up the ${i.n}.`:'You put the weapon away.'}
export function masterHTML(b,esc){const m=master(b);if(!m)return'';const c=120+m.sk*60;
 return`<div class="card2"><h3>Master ${TRADE[b.k]||'craftsman'}</h3><div class="row"><span>${esc(m.n)}</span><span class="stars">${stars(m.sk)}</span></div><p class="hint">Works ${m.sk>3?'faster':m.sk<3?'slower':'at the usual pace'} (${m.sk>=3?'+':''}${(m.sk-3)*10}%). Grows with every piece made (${m.xp} of 40 toward the next star).${b.k=='smithy'?' A master of four or five stars may, very rarely, forge a named weapon.':''}</p><button class="mini" data-act="seekm" data-b="${b.id}" ${S.coin<c?'disabled':''}>Seek a better master (${c} cash)</button></div>`}
export function invHTML(esc){const L=items();let h='<h3>Inventory</h3>';const rel=(S.relics||[]);
 if(!L.length&&!rel.length)return h+'<p class="hint">Empty. Named weapons from master smiths and relics from ruins are kept here.</p>';
 h+=L.map(i=>`<div class="row item ${S.hero.eq==i.id?'eq':''}"><span><b>${esc(i.n)}</b> <small>(${i.cn})</small><br><small>Strength +${i.pow}. Forged by ${esc(i.by)}, ${i.y}.</small></span><span><button class="mini" data-act="equip" data-i="${i.id}">${S.hero.eq==i.id?'Unequip':'Equip'}</button></span></div>`).join('');
 if(rel.length)h+=rel.map(r=>`<div class="row item"><span>Relic: ${esc(r)}</span><span><small>always in effect</small></span></div>`).join('');return h}
