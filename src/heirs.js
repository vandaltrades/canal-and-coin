// heirs.js: the house outlives the man. The hero ages (25 in 1120) and in time dies: of old age, or of wounds.
// Then the house passes on. Song custom divides the family property equally among sons (fenjia); keeping the house
// undivided under one heir is admired but breeds resentment in passed-over brothers, who may turn into feuding
// branches. Without a grown son the clan adopts a nephew as heir, at a cost. A clan temple keeps the ancestors'
// rites, steadies the family and lets you reconcile feuding branches.
import {S,bus,log} from './state.js';
import {count} from './town.js';
import * as FAM from './family.js';
import * as ST from './story.js';

const now=()=>S.y*12+S.m;
const GIVEN=['Wenbo','Zhongyi','Shouzhen','Jingchen','Boyan','Ziming','Deyuan','Hongjian','Shiliang','Yanqing'];
export function hero(){const h=S.hero;if(!h.name){try{h.name=FAM.fam().sur+' '+GIVEN[Math.floor(Math.random()*GIVEN.length)]}catch(e){}}if(h.born==null)h.born=1095*12+2;if(!h.gen)h.gen=1;return h}
export const age=()=>Math.floor((now()-hero().born)/12);
const sons=()=>FAM.fam().kids.filter(k=>k.boy&&FAM.stageOf(k)=='adult'&&k.done!='married'&&!k.dead);
export const feuds=()=>(S.feuds=S.feuds||[]);
// chance of death this month
function risk(){const a=age();let r=a<50?0:a<60?.003:a<70?.01:.03;if(count('clanhall'))r*=.85;return r}
export function monthly(){const h=hero();if(h.dying)return;
 if(Math.random()<risk())die('old age');
 // feuding branches make trouble unless the clan temple keeps the peace
 for(const f of feuds()){if(f.ok)continue;if(Math.random()<.2){const c=Math.min(S.coin,40+Math.floor(Math.random()*60));S.coin-=c;log(`Your brother ${f.n}'s branch of the family undercuts your agents and spreads slander. You lose ${c} cash.`)}}}
// called when the hero falls in battle
export function wounded(){if(S.y<1122)return;if(Math.random()<(age()<40?.01:.04))die('wounds')}
export function die(cause){const h=hero();if(h.dying)return;h.dying=1;const nm=h.name||FAM.fam().sur+' the Elder';const S0=sons();
 log(cause=='retirement'?`${nm} retires at ${age()}.`:`${nm} has died of ${cause}, aged ${age()}.`);bus.emit('toast',cause=='retirement'?'You hand over the house':'The head of your house has died');
 const ret=cause=='retirement';let html=ret?`<h2>${nm} retires</h2><p>At ${age()}, ${nm} withdraws to a garden pavilion with his books and his tea. Now the house must pass on.</p>`:`<h2>The head of the house is dead</h2><p>${nm} has died of ${cause} at ${age()}. White mourning cloth hangs on the gate; monks chant for seven days. Now the house must pass on.</p>`;
 if(S0.length){html+=`<p>Song custom divides the property equally among the sons. You may instead keep the house whole under one heir, as the great families admire, but the brothers passed over will resent it.</p><div class="btns" style="flex-direction:column;align-items:stretch">`+
   S0.map((s,i)=>`<button class="btn ${i==0?'red':''}" data-fx="heir${i}d">${s.n} inherits, the estate divided among ${S0.length} son${S0.length>1?'s':''}${S0.length>1?` (keep 1/${S0.length} of the cash)`:''}</button>`+(S0.length>1?`<button class="btn" data-fx="heir${i}u">${s.n} inherits the undivided house (brothers may feud)</button>`:'')).join('')+'</div>'}
 else html+=`<p>No son of yours has come of age. The clan elders propose to adopt a nephew as your heir. The clan will take its share, and the court will treat the young man as a newcomer.</p><div class="btns"><button class="btn red" data-fx="heirA">Adopt a nephew as heir</button></div>`;
 ST.post(ret?'Handing over the house':'The head of the house is dead',html)}
export function succeed(k){const h=hero();if(!h.dying)return'';const S0=sons();const F=FAM.fam();let t='';
 if(k=='A'){S.coin=Math.round(S.coin*.7);S.rank=Math.max(0,S.rank-1);h.name=F.sur+' '+['Wen','Jun','Ping','Heng','Shou','An'][Math.floor(Math.random()*6)];h.born=now()-20*12;t=`${h.name}, a nephew of twenty, is adopted as heir. The clan keeps 30% of the cash and the court ranks him one step lower.`}
 else{const i=+k.slice(0,-1),mode=k.slice(-1);const s=S0[i];if(!s)return'';h.name=s.n;h.born=now()-FAM.monthsOld(s);s.dead=1;s.done='head of the house';
  if(mode=='d'){const n=S0.length;const keep=Math.round(S.coin/n);for(const o of S0)if(o!==s){o.done='own branch';(F.links=F.links||[]).push({fam:'merchant',n:o.n,branch:1})}S.coin=keep;t=`${s.n} becomes head of the house. The estate is divided ${n} ways; his brothers set up their own branches and stay on good terms.`}
  else{for(const o of S0)if(o!==s){o.done='feuding';if(o.talent!='filial'&&Math.random()<.6)feuds().push({n:o.n,since:S.y});else o.done='own branch'}t=`${s.n} inherits the undivided house.${feuds().some(f=>!f.ok)?' Some of his brothers storm out, swearing the house was stolen from them.':' His brothers bow, though not happily.'}`}
  S.rank=Math.max(0,S.rank-(S.path=='wen'?1:0))}
 h.gen++;h.dying=0;log(t+` The ${['','second','third','fourth','fifth','sixth'][h.gen-1]||h.gen+'th'} generation begins.`);bus.emit('toast','A new head of the house');return t}
export function reconcile(i){const f=feuds()[i];if(!f||f.ok)return'';if(!count('clanhall'))return'You need a clan temple to hold the rites of reconciliation.';if(S.coin<300)return'A feast and offerings cost 300.';S.coin-=300;f.ok=1;
 return`Before the ancestral tablets, you and ${f.n} burn incense together. The branches of the house are at peace again.`}
export function html(esc){const h=hero();const F=FAM.fam();let o=`<h3>Your house</h3><div class="row"><span>${esc(h.name||F.sur+' the Elder')}</span><span>age ${age()}, generation ${h.gen}</span></div>`;
 const S0=sons();o+=`<p class="hint">${S0.length?`Heirs of age: ${S0.map(s=>esc(s.n)).join(', ')}.`:'No son has come of age yet. Without one, the clan will adopt a nephew when you die.'}${age()>=50?' At your age, death may come any month.':''}</p>`;
 const L=feuds().filter(f=>!f.ok);if(L.length)o+='<p class="bad">Feuding branches: '+L.map((f,i)=>`${esc(f.n)} <button class="mini" data-act="reconcile" data-i="${feuds().indexOf(f)}">Reconcile at the clan temple (300)</button>`).join(' ')+'</p>';
 o+=`<p><button class="mini" data-act="retire" ${S0.length?'':'disabled'}>Retire and hand the house to an heir</button></p>`;return o}
