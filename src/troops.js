// troops.js: the soldier's own trades and troop types (Alvin). Weapon workshops make bows, spears and armour from
// your stores; the garrison trains archers, spearmen, crossbowmen and (with a stable and horses) cavalry. Each type
// counts differently in a fight, and armour keeps men alive.
import {S,log,bus} from './state.js';
import {count,total,takeGood} from './town.js';
export const TYPES={
 archer:{n:'Archers',need:{bows:5},cash:30,str:3,d:'Shoot from cover. Strong against bandits and beasts.'},
 spear:{n:'Spearmen',need:{spears:5},cash:30,str:3,d:'A wall of points. Strong against Jin and Xia horsemen.'},
 xbow:{n:'Crossbowmen',need:{bows:5,iron:3},cash:40,str:4,d:'Powerful volleys. Best behind walls: they add to your town defence.'},
 cav:{n:'Cavalry',need:{horse:5,spears:5},cash:60,str:6,stable:1,d:'Fast riders. A quick strike hits much harder with them.'}};
const T=()=>S.troops||(S.troops={archer:0,spear:0,xbow:0,cav:0});
export const men=()=>Object.values(T()).reduce((a,b)=>a+b,0);
export const cap=()=>count('garrison')*30+(S.path=='wu'?10:0);
export function str(){const t=T();let s=0;for(const k in TYPES)s+=(t[k]||0)*TYPES[k].str;return s}
// a bonus that depends on the enemy and the plan
export function edge(en,plan){const t=T();let b=0;if(en&&(en.k=='bandit'||['wolf','tiger','boar','bear'].includes(en.k)))b+=t.archer*1.5;if(en&&(en.k=='jin'||en.k=='xia'||en.k=='liao'))b+=t.spear*2;if(plan=='fast')b+=t.cav*3;return b}
export const wallBonus=()=>T().xbow*3;
// armour issued to the men cuts losses, up to 40%
export function armourCut(allMen){const a=Math.min(S.armour||0,allMen+men());return 1-Math.min(.4,a/Math.max(1,allMen+men())*.4)}
export function losses(frac){const t=T();const L={};for(const k in t){const l=Math.min(t[k],Math.round(t[k]*frac*(.6+Math.random()*.6)));t[k]-=l;if(l)L[k]=l}return L}
export function train(k){if(S.path!='wu')return'Only the soldier path trains troops.';const D=TYPES[k];if(!D)return'';if(!count('garrison'))return'You need a garrison.';if(D.stable&&!count('stable'))return'Cavalry need a stable.';
 if(men()+5>cap())return`Your garrisons can hold ${cap()} trained men. Build another garrison.`;if(S.coin<D.cash)return`Training costs ${D.cash} cash.`;
 for(const g in D.need)if(total(g)<D.need[g])return`You need ${Object.entries(D.need).map(([g2,n])=>n+' '+g2).join(' and ')} in your stores.`;
 for(const g in D.need)takeGood(g,D.need[g]);S.coin-=D.cash;T()[k]+=5;log(`Five ${D.n.toLowerCase()} finished their training.`);return''}
export function issueArmour(){const n=total('armour');if(n<=0)return'No armour in your stores. An armourer makes it from iron and hides.';takeGood('armour',n);S.armour=(S.armour||0)+n;return`${n} suits of armour handed out.`}
export function html(row){if(S.path!='wu')return'';const t=T();let h=`<h3>Trained troops</h3><p class="hint">Weapons come from the bowyer, spear-maker and armourer. Each training takes 5 men. Upkeep 1 cash a man each month.</p>`+row('Trained men',men()+' / '+cap());
 for(const k in TYPES){const D=TYPES[k];h+=`<div style="margin:6px 0;padding-bottom:4px;border-bottom:1px dashed #d8c098"><b>${D.n}: ${t[k]||0}</b> <small>${D.d} Strength ${D.str} each.</small><br><button class="mini" data-act="train" data-k="${k}">Train 5 for ${Object.entries(D.need).map(([g,n])=>n+' '+g).join(', ')} and ${D.cash} cash</button></div>`}
 h+=row('Armour issued',(S.armour||0)+' suits')+`<p><button class="mini" data-act="armour">Hand out armour from the stores (${total('armour')})</button></p>`;return h}
bus.on('month',()=>{const n=men();if(n&&S.rep_last){S.coin-=n;S.rep_last.up+=n}});
