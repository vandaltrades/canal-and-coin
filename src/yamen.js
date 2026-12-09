// yamen.js: the prefect's daily work in the yamen hall. A Song prefect sat in judgement over cases, called up
// corvee labour, opened the ever-normal granary in hard times, posted bounties on bandits, sent memorials to the
// throne and ran the census and land survey that the tax quotas rested on.
import {S,bus,log} from './state.js';
import {takeGood,total,pop} from './town.js';
import * as FA from './factions.js';

const now=()=>S.y*12+S.m;
const SURN=['Wang','Li','Zhang','Liu','Chen','Yang','Zhao','Huang','Zhou','Wu','Xu','Sun','Hu','Zhu','Gao','Lin','He','Guo','Ma','Luo'];
const GIV=['Dalang','Erlang','Sanniang','Bao','Shun','Lan','Mei','Fu','Gui','Heng','Xiu','Ying','Kang','Qiao','Rui'];
const name=g=>SURN[Math.floor(g()*SURN.length)]+' '+GIV[Math.floor(g()*GIV.length)];
const R=seed=>{let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};

// each case: what happened, three suspects with what they say, and the one detail that gives the culprit away
const CASES=[
 {t:'The silver from the pawnshop',q:'Forty taels vanished from the pawnshop strongbox overnight. The lock was not forced.',
  roles:['the pawnbroker\'s apprentice','a night-soil collector','the pawnbroker\'s brother-in-law'],
  says:['I sleep in the back room. I heard nothing.','I pass the shop before dawn every day. The door was shut.','I came only to borrow a little rice. I left at dusk.'],
  key:['He alone carries a copy of the key, and new boots were bought yesterday.','His cart was seen two streets away all night; the watchman vouches for him.','He paid off a gambling debt this morning, but in copper, not silver.'],culprit:0},
 {t:'The drowned boatman',q:'A boatman was found in the canal with a wound on his head. His purse was gone.',
  roles:['his partner on the boat','a rival boatman','a wine-shop keeper'],
  says:['We quarrelled about the fares, yes, but I went home early.','I was at the wharf loading salt until late.','He drank here and left alone, owing me money.'],
  key:['Mud from the towpath is on his sandals, and his oar has a dark stain.','Six porters swear he loaded salt with them until midnight.','Her shop was full of customers until the curfew drum.'],culprit:0},
 {t:'The stolen ox',q:'A farmer\'s plough ox was led away from its pen. Without it, his fields will lie fallow.',
  roles:['a neighbouring farmer','a travelling butcher','the farmer\'s hired hand'],
  says:['We share a well, not a grudge.','I buy beasts honestly at the market.','I was asleep in the barn loft.'],
  key:['His own ox is old and lame; a new one would suit him, but the tracks lead the other way.','Fresh hide and horns are hidden under the straw in his cart.','The loft ladder was pulled up; he could not have come down without a noise.'],culprit:1},
 {t:'The forged land deed',q:'Two families claim the same rice field, each with a deed bearing the county seal.',
  roles:['the elder of the first family','a yamen copy clerk','the elder of the second family'],
  says:['My grandfather bought this land in the Yuanfeng years.','I only copy what I am given.','Our deed is as old as theirs.'],
  key:['The ink on his deed has faded as old ink does.','Fresh vermilion seal paste is under his fingernails, and he has new silk at home.','He cannot read; he could not have written the deed himself.'],culprit:1},
 {t:'The poisoned well',q:'Half a lane fell sick after drinking from the well. Someone had thrown in a bundle of herbs.',
  roles:['a herbalist','a landlord who wants the lane cleared','a widow who lives by the well'],
  says:['I sell remedies, not poison.','My tenants are dear to me.','I drink from that well myself.'],
  key:['His herbs are the kind that cure, not harm; he treated the sick for free.','His steward bought the herb from a market in the next county, and the tenants refused to leave.','She was sick herself for three days.'],culprit:1}];
export function newCase(){if(S.visiting)return;const g=R(now()*13+(S.seed||3));const c=CASES[Math.floor(g()*CASES.length)];
 S.case={k:CASES.indexOf(c),names:c.roles.map(()=>name(g)),seen:[false,false,false],at:now()};}
export const caseOf=()=>S.case?CASES[S.case.k]:null;
export function examine(i){const c=S.case;if(!c||c.seen[i])return'';if(S.coin<30)return'Sending runners costs 30.';S.coin-=30;c.seen[i]=true;return'Your runners report back.'}
export function judge(i){const c=S.case,C=caseOf();if(!c)return'';const ok=i==C.culprit;S.case=null;S.cases=(S.cases||0)+1;
 if(ok){S.happy=Math.min(100,S.happy+4);S.rep.court=Math.min(100,S.rep.court+2);S.rep.people=Math.min(100,(S.rep.people||50)+3);S.judged=(S.judged||0)+1;log(`Case closed: ${C.t}. ${c.names[i]} confesses. The town praises your judgement.`);return`${c.names[i]} breaks down and confesses. The lane cheers your judgement.`}
 S.happy=Math.max(0,S.happy-6);S.rep.people=Math.max(0,(S.rep.people||50)-4);log(`Case closed badly: ${C.t}. ${c.names[i]} was sentenced, but whispers say the wrong one.`);return`${c.names[i]} is flogged and sentenced. Within a week the town whispers that you punished the wrong one.`}

// the other duties
export const DUTIES={
 corvee:{n:'Call up corvee labour',d:'Three extra builders for three months. The villagers resent it.',ok:()=>!(S.corvee>=now()),do:()=>{S.corvee=now()+3;S.happy=Math.max(0,S.happy-5);return'Drums call every household to send a man. Three more builders work your sites this season.'}},
 relief:{n:'Open the granary',d:'Give 20 rice to the poor. Mood rises and the gentry approve.',ok:()=>total('rice')>=20,do:()=>{takeGood('rice',20);S.happy=Math.min(100,S.happy+6);const cl=FA.of(FA.homeId()).find(f=>f.type=='clan');cl.att=Math.min(100,cl.att+8);return'Porridge kitchens open at the yamen gate. The poor bless your name.'}},
 bounty:{n:'Post a bounty on bandits',d:'200 cash. Bandit raids are far less likely for six months.',ok:()=>S.coin>=200&&!(S.bounty>=now()),do:()=>{S.coin-=200;S.bounty=now()+6;const g=FA.of(FA.homeId()).find(f=>f.type=='gang');g.att-=10;return'Notices go up on every gate. Hunters and escort men start bringing in heads.'}},
 memorial:{n:'Send a memorial to the throne',d:'10 influence and 100 cash. Court favour rises. Once a season.',ok:()=>S.inf>=10&&S.coin>=100&&!(S.memo>=now()),do:()=>{S.inf-=10;S.coin-=100;S.memo=now()+3;S.rep.court=Math.min(100,S.rep.court+6);return'Your memorial on river works and coastal defence is read at court. The ministers note your name.'}},
 census:{n:'Run the census and land survey',d:'Once a year. Brings in back taxes, but people dislike the counting.',ok:()=>!(S.census>=S.y),do:()=>{S.census=S.y;const t=Math.round(pop()*2.5);S.coin+=t;S.happy=Math.max(0,S.happy-2);const ck=FA.of(FA.homeId()).find(f=>f.type=='clerks');ck.att=Math.min(100,ck.att+5);return`Clerks walk every field and count every household. ${t} cash in back taxes comes in.`}}};
export function duty(k){const D=DUTIES[k];if(!D||!D.ok())return'Not possible right now.';return D.do()}
export const corveeCrew=()=>S.corvee>=now()?3:0;
export const raidMult=()=>S.bounty>=now()?.3:1;
export function monthly(){if(!S.case&&Math.random()<.5)newCase()}

export function html(esc,row){let h='';const C=caseOf();
 h+='<h3>The court</h3>';
 if(C){const c=S.case;h+=`<div class="card2 case"><b>${esc(C.t)}</b><p>${esc(C.q)}</p>`+C.roles.map((r,i)=>`<div class="sus"><b>${esc(c.names[i])}</b>, ${esc(r)}<br><small>"${esc(C.says[i])}"</small>${c.seen[i]?`<br><small class="clue">${esc(C.key[i])}</small>`:`<br><button class="mini" data-act="yexam" data-i="${i}">Send runners to look into this (30)</button>`}<br><button class="mini red" data-act="yjudge" data-i="${i}">Sentence ${esc(c.names[i].split(' ')[0])}</button></div>`).join('')+'</div>'}
 else h+='<p class="hint">No case waits for judgement. Plaintiffs beat the drum at the gate every month or two.</p>';
 if(S.judged)h+=row('Cases judged rightly',S.judged+' of '+S.cases);
 h+='<h3>Duties of the prefect</h3>'+Object.entries(DUTIES).map(([k,D])=>`<p><button class="btn" data-act="yduty" data-k="${k}" ${D.ok()?'':'disabled'}>${esc(D.n)}</button><br><small>${esc(D.d)}</small></p>`).join('');
 return h}
