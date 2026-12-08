// secrets.js: the private lives of your residents. Some hide secrets, some owe money, some feud with a neighbour.
// It all shows in the residents ledger, and how you handle it changes their mood, your standing and the town.
import {S,bus,log} from './state.js';
import {grow,lv} from './quests.js';

const R=s=>{let x=s|0;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff}};
const ppl=()=>Object.values(S.people||{}).filter(p=>p.home&&!S.visiting);
const nm=id=>(S.people[id]||{}).name||'someone';
export const SECRETS={
 liao:{hint:'Has an old scar and flinches at horses',t:'Fought for the Liao in the north before fleeing south.',o:[['Ask them to drill your yamen men',p=>{S.party.yamen+=3;grow('valor',5);return`${p.name} drills your men in northern horse-killing tricks. Three volunteers join the yamen.`}],['Keep the secret',p=>{p.mood=Math.min(100,p.mood+15);return`${p.name} bows low. "I will not forget this."`}]]},
 smuggler:{hint:'Is out at strange hours',t:'Runs untaxed salt up the river at night.',o:[['Report them',p=>{S.rep.court+=5;S.rep.outlaw-=5;p.mood=Math.max(0,p.mood-40);return`The salt office fines ${p.name} heavily. The court approves. Your neighbours are quieter around you now.`}],['Take a cut',p=>{S.saltCut=(S.saltCut||0)+12;S.rep.outlaw+=5;return`${p.name} grins. Twelve cash a month will find its way to you.`}]]},
 poet:{hint:'Has ink-stained fingers',t:'Writes poems in secret, too shy to show anyone.',o:[['Have them printed',p=>{S.qfame=(S.qfame||0)+3;p.mood=Math.min(100,p.mood+20);return`The little book sells out at the teahouse. ${p.name} is the talk of the town.`}],['Praise them in private',p=>{p.mood=Math.min(100,p.mood+10);grow('charm',3);return`${p.name} blushes and reads you one more.`}]]},
 noble:{hint:'Speaks like a scholar, dresses like a porter',t:'Child of an official family disgraced in the faction purges.',o:[['Write to the court for them (10 influence)',p=>{if(S.inf<10)return null;S.inf-=10;S.rep.court+=3;p.mood=Math.min(100,p.mood+25);grow('learning',3);return`The family name is cleared. ${p.name} weeps with relief.`}],['Say nothing',p=>`${p.name} thanks you for your discretion.`]]},
 lover:{hint:'Keeps looking down the street',t:'Is secretly in love with a neighbour.',o:[['Arrange a match (100)',p=>{if(S.coin<100)return null;S.coin-=100;p.mood=Math.min(100,p.mood+20);S.happy=Math.min(100,S.happy+2);S.weddings=(S.weddings||0)+1;return`A wedding with drums and red lanterns. The whole street comes.`}],['Leave them be',p=>'Some things are better left alone.']]},
 thief:{hint:'Has new shoes nobody can explain',t:'Has been stealing from your storehouse.',o:[['Make them repay',p=>{S.coin+=60;p.mood=Math.max(0,p.mood-10);return`${p.name} pays back 60 cash, red-faced.`}],['Forgive them',p=>{p.mood=Math.min(100,p.mood+20);S.rep.people+=2;return`${p.name} swears to work twice as hard. People hear you are merciful.`}]]},
 spy:{hint:'Gets letters with northern seals',t:'Sends reports north. A Jin spy.',o:[['Arrest them',p=>{S.jin=Math.max(0,S.jin-5);S.rep.court+=4;p.gone=1;return`The yamen takes ${p.name} away in chains. Their letters reveal Jin interest in the river forts.`}],['Feed them false reports',p=>{if(lv('learning')<1)return null;S.jin=Math.max(0,S.jin-8);return`For months the Jin read your careful lies.`}]]}};
const CRED=['the moneylender Wu','a pawnshop in Mingzhou','the Shen clan','a gambling den boss'];
const WHY=['a boundary stone moved in the night','a pig that ate the other one\'s vegetables','a broken betrothal','an insult at the New Year feast','water from the shared well'];

// give each resident their private life once, the first time we look
export function ensure(p){if(p.lore)return;p.lore=1;const g=R(p.seed*31+7);const r=g();
 if(r<.35){const ks=Object.keys(SECRETS);p.sec={k:ks[Math.floor(g()*ks.length)],shown:0}}
 if(g()<.3)p.debt={to:CRED[Math.floor(g()*CRED.length)],amt:30+Math.floor(g()*12)*10}}
// feuds pair up two people who both live in town
export function monthly(){const L=ppl();L.forEach(ensure);for(const p of L){if(p.debt)p.mood=Math.max(0,(p.mood||50)-1);if(p.feud){if(!S.people[p.feud]){delete p.feud;continue}p.mood=Math.max(0,(p.mood||50)-2)}}
 if(S.saltCut)S.coin+=S.saltCut;
 if(L.length>=4&&Math.random()<.25){const free=L.filter(p=>!p.feud);if(free.length>=2){const a=free[Math.floor(Math.random()*free.length)];const b=free.filter(x=>x!==a)[Math.floor(Math.random()*(free.length-1))];a.feud=b.id;b.feud=a.id;a.why=b.why=WHY[Math.floor(Math.random()*WHY.length)];log(`${a.name} and ${b.name} have fallen out over ${a.why}.`)}}}
export const canAsk=p=>p.sec&&!p.sec.shown&&(p.met&&(p.mood>=70||lv('charm')>=2));
export function reveal(p){if(!canAsk(p))return'They will not open up to you yet. Raise their mood, or your charm.';p.sec.shown=1;S.secrets=(S.secrets||0)+1;return SECRETS[p.sec.k].t}
export function act(p,i){if(!p.sec||!p.sec.shown||p.sec.done)return'';const t=SECRETS[p.sec.k].o[i][1](p);if(t==null)return'You cannot do that yet.';p.sec.done=1;log(t);if(p.gone){delete S.people[p.id]}bus.emit('people');return t}
export function payDebt(p){if(!p.debt)return'';if(S.coin<p.debt.amt)return'Not enough cash.';S.coin-=p.debt.amt;const t=`You pay ${p.name}'s debt of ${p.debt.amt} to ${p.debt.to}.`;delete p.debt;p.mood=Math.min(100,(p.mood||50)+25);S.debtsPaid=(S.debtsPaid||0)+1;log(t);return t}
export function mediate(p){const q=S.people[p.feud];if(!q){delete p.feud;return''}const ok=Math.random()<.4+lv('charm')*.12;
 if(ok){delete p.feud;delete q.feud;p.mood=Math.min(100,p.mood+15);q.mood=Math.min(100,q.mood+15);S.feudsEnded=(S.feudsEnded||0)+1;grow('charm',4);const t=`Over tea at the yamen, ${p.name} and ${q.name} settle the matter of ${p.why}. They even laugh about it.`;log(t);return t}
 p.mood=Math.max(0,p.mood-5);q.mood=Math.max(0,q.mood-5);return`${p.name} and ${q.name} shout at each other across your desk. It goes badly. Try again when your charm is higher.`}
// lines for the ledger card
export function tags(p,esc){ensure(p);let h='';
 if(p.sec){const s=SECRETS[p.sec.k];if(!p.sec.shown)h+=`<small>&#10067; ${esc(s.hint)}${canAsk(p)?` <button class="mini" data-act="sec" data-p="${p.id}">Ask</button>`:''}</small><br>`;
  else if(!p.sec.done)h+=`<small><b>Secret:</b> ${esc(s.t)}</small><br>`+s.o.map((o,i)=>`<button class="mini" data-act="seco" data-p="${p.id}" data-o="${i}">${esc(o[0])}</button>`).join(' ')+'<br>';
  else h+=`<small>Secret: ${esc(s.t)} (dealt with)</small><br>`}
 if(p.debt)h+=`<small><b>Debt:</b> owes ${p.debt.amt} to ${esc(p.debt.to)}</small> <button class="mini" data-act="debt" data-p="${p.id}">Pay it</button><br>`;
 if(p.feud&&S.people[p.feud])h+=`<small><b>Feud:</b> with ${esc(nm(p.feud))} over ${esc(p.why||'an old quarrel')}</small> <button class="mini" data-act="mediate" data-p="${p.id}">Mediate</button><br>`;
 return h}
