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
  key:['His herbs are the kind that cure, not harm; he treated the sick for free.','His steward bought the herb from a market in the next county, and the tenants refused to leave.','She was sick herself for three days.'],culprit:1},
 // v1.07: the consequential cases that come with a scholar's promotion (never drawn at random)
 {t:'The dyke funds of Willow Bend',big:1,q:'The Willow Bend dyke broke in the spring floods. Forty households lost their fields, and the money paid for its repair three years ago cannot be found. Whoever you name must rebuild it, and the fields of the guilty go back to the flooded families.',
  roles:['the dyke overseer','a landlord who sat on the repair board','the village headman'],
  says:['I reported the cracks twice. Nobody sent me stone.','The board spent every string honestly. Ask the overseer where it went.','We gave our corvee days. We were never told the money had come.'],
  key:['His two reports are in the yamen archive, dated and sealed, with no reply.','The stone merchant\'s ledger shows the repair money paid for rammed earth and lime for his own new granary.','He signed for the corvee labour and nothing else; his family lost fields too.'],culprit:1},
 {t:'The salt quota of the coastal villages',big:2,q:'Six salt villages failed their quota and their headmen face the cangue. The villages say the salt intendant\'s measures are false; the intendant says the villages smuggle. A whole coast waits on your verdict.',
  roles:['the salt intendant\'s clerk','a smuggler captain caught last winter','the eldest headman'],
  says:['Our measures are the measures of the Salt Commission.','I carried salt, yes, but for the clerk, not for the villages.','We boil the same pans our grandfathers did, and we come up short every year now.'],
  key:['His measuring scoop holds a fifth more than the standard bronze measure kept in your yamen.','His story fits the dates in the harbour log, but he would say anything to save himself.','The village pans and firewood tallies are honest and match past years.'],culprit:0}];
const NORMAL=5;
// later cases are harder: a lying witness, a suspect with powerful kin, a superior demanding a quick verdict,
// or evidence too thin to read at first look
const TWISTS=['conflict','influential','pressure','murky'];
// v1.18 (Alvin): the civil path is the governor of Qingshui, who sits in judgement and runs the yamen's duties from day one
export const can=()=>S.path=='wen';
export function lockWhy(){return S.path=='wen'?'Court cases and yamen duties are for the governor.':S.path=='wu'?'Cases and civil duties belong to the civil governor, not a military officer. Your yamen still hires and trains soldiers.':'A merchant has no standing in the governor\'s court. The yamen still stores goods and hires soldiers.'}
export function newCase(){if(S.visiting||!can())return;const g=R(now()*13+(S.seed||3));const big=S.bigCase&&CASES.find(x=>x.big==S.bigCase);delete S.bigCase;const c=big||CASES[Math.floor(g()*NORMAL)];
 const n=S.cases||0;const tw=big||n<1?null:TWISTS[Math.floor(g()*TWISTS.length)];const inn=[0,1,2].filter(i=>i!=c.culprit);
 S.case={k:CASES.indexOf(c),names:c.roles.map(()=>name(g)),seen:[false,false,false],at:now(),tw,dec:inn[Math.floor(g()*2)],kin:g()<.5?c.culprit:inn[0],due:tw=='pressure'?now()+1:null,deep:[false,false,false],conf:false,big:big?big.big:0};
 if(tw=='influential'){const f=FA.of(FA.homeId()).find(x=>x.type=='clan'||x.type=='guild');S.case.fac=f?f.n:'the great families';S.case.lead=f?f.leader:'an elder'}}
export const caseOf=()=>S.case?CASES[S.case.k]:null;
export function examine(i){if(!can())return lockWhy();const c=S.case;if(!c||c.seen[i])return'';if(c.tw=='pressure'&&c.seen.some(x=>x))return'There is no time: the superior prefecture wants a verdict now. You can only look into one suspect.';
 if(S.coin<30)return'Sending runners costs 30.';S.coin-=30;c.seen[i]=true;return c.tw=='murky'?'Your runners come back with little that is certain.':'Your runners report back.'}
export function deep(i){if(!can())return lockWhy();const c=S.case;if(!c||c.deep[i])return'';if(S.coin<60)return'A careful inquiry costs 60.';S.coin-=60;c.deep[i]=true;return'Your best clerk spends days on it and comes back sure.'}
export function confront(){if(!can())return lockWhy();const c=S.case;if(!c||c.conf)return'';if(S.coin<50)return'Bringing the witness before the court costs 50.';S.coin-=50;c.conf=true;return'You set the witness against the evidence in open court.'}
export function bribe(){if(!can())return lockWhy();const c=S.case,C=caseOf();if(!c||c.tw!='influential')return'';S.coin+=150;S.case=null;S.cases=(S.cases||0)+1;S.rep.court=Math.max(0,S.rep.court-3);S.rep.people=Math.max(0,(S.rep.people||50)-4);S.happy=Math.max(0,S.happy-3);log(`Case dropped: ${C.t}. A gift of 150 cash from ${c.fac} changed hands. People talk.`);return`You accept a "gift" of 150 cash and release ${c.names[c.kin]}. The plaintiffs leave the yamen in silence.`}
// what a suspect's clue reads like, given the twist
export function clue(i){const c=S.case,C=caseOf();if(!c.seen[i])return null;if(c.tw=='murky'&&!c.deep[i])return'The trail is muddy: neighbours contradict each other and nothing is certain.';return C.key[i]}
export function judge(i){if(!can())return lockWhy();const c=S.case,C=caseOf();if(!c)return'';const ok=i==C.culprit;S.case=null;S.cases=(S.cases||0)+1;let extra='';
 if(c.tw=='influential'&&i==c.kin){const f=FA.of(FA.homeId()).find(x=>x.n==c.fac);if(f)f.att=Math.max(0,f.att-15);extra=` ${c.fac} will not forget that you sentenced one of their own.`}
 if(ok&&c.big){S.judged=(S.judged||0)+1;S.inf=(S.inf||0)+12;S.happy=Math.min(100,S.happy+10);S.rep.court=Math.min(100,S.rep.court+6);S.rep.people=Math.min(100,(S.rep.people||50)+8);S.coin+=300;S.qfame=(S.qfame||0)+8;
  const life=c.big==1?`The landlord's granary is sold to rebuild the dyke, and his fields at Willow Bend go back to the forty flooded households. By autumn rice stands where the flood lay. Mood +10, the people +8, influence +12, court favour +6, and 300 cash of the stolen funds recovered for the yamen.`:`The false scoop is broken in the market square and the headmen are freed from the cangue. The salt villages meet their quota by the true measure, and the coast sings your name. Mood +10, the people +8, influence +12, court favour +6, and 300 cash in back duties recovered.`;
  log(`Great case closed: ${C.t}. ${c.names[i]} is found guilty.`);bus.emit('promoNews',`<h2>Judgement: ${C.t}</h2><p>${c.names[i]} is found guilty before a packed hall.</p><p class="ok"><b>What changes:</b> ${life}</p><p class="hint"><b>Next ambition:</b> rise to the next rank on your career card. Its leads show the way.</p><button class="btn red" data-close>Continue</button>`);return`${c.names[i]} is found guilty. ${life}`}
 if(!ok&&c.big){S.happy=Math.max(0,S.happy-8);S.rep.people=Math.max(0,(S.rep.people||50)-8);S.rep.court=Math.max(0,S.rep.court-4);log(`Great case closed badly: ${C.t}.`);return`${c.names[i]} is sentenced, but the evidence never fit. The guilty party goes free and the families who lost everything see no justice. Mood -8, the people -8, court favour -4.`}
 if(ok){const inf=S.path=='wen'?4:2;S.inf=(S.inf||0)+inf;S.happy=Math.min(100,S.happy+4);S.rep.court=Math.min(100,S.rep.court+2+(c.tw?2:0));S.rep.people=Math.min(100,(S.rep.people||50)+3+(c.tw=='influential'&&i==c.kin?3:0));S.judged=(S.judged||0)+1;log(`Case closed: ${C.t}. ${c.names[i]} confesses. The town praises your judgement.`);return`${c.names[i]} breaks down and confesses. The lane cheers your judgement. Influence +${inf}, court favour +${2+(c.tw?2:0)}: the record of a just magistrate is noted at court.${extra}`}
 S.happy=Math.max(0,S.happy-6);S.rep.people=Math.max(0,(S.rep.people||50)-4);log(`Case closed badly: ${C.t}. ${c.names[i]} was sentenced, but whispers say the wrong one.`);return`${c.names[i]} is flogged and sentenced. Within a week the town whispers that you punished the wrong one.`}

// the other duties
export const DUTIES={
 corvee:{n:'Call up corvee labour',d:'Three extra builders for three months. The villagers resent it.',ok:()=>!(S.corvee>=now()),do:()=>{S.corvee=now()+3;S.happy=Math.max(0,S.happy-5);return'Drums call every household to send a man. Three more builders work your sites this season.'}},
 relief:{n:'Open the granary',d:'Give 20 rice to the poor. Mood rises and the gentry approve.',ok:()=>total('rice')>=20,do:()=>{takeGood('rice',20,false,'Granary opened to the poor');S.happy=Math.min(100,S.happy+6);const cl=FA.of(FA.homeId()).find(f=>f.type=='clan');cl.att=Math.min(100,cl.att+8);return'Porridge kitchens open at the yamen gate. The poor bless your name.'}},
 bounty:{n:'Post a bounty on bandits',d:'200 cash. Bandit raids are far less likely for six months.',ok:()=>S.coin>=200&&!(S.bounty>=now()),do:()=>{S.coin-=200;S.bounty=now()+6;const g=FA.of(FA.homeId()).find(f=>f.type=='gang');g.att-=10;return'Notices go up on every gate. Hunters and escort men start bringing in heads.'}},
 memorial:{n:'Send a memorial to the throne',d:'10 influence and 100 cash. Court favour rises. Once a season.',ok:()=>S.inf>=10&&S.coin>=100&&!(S.memo>=now()),do:()=>{S.inf-=10;S.coin-=100;S.memo=now()+3;S.rep.court=Math.min(100,S.rep.court+6);return'Your memorial on river works and coastal defence is read at court. The ministers note your name.'}},
 works:{n:'Order public works',d:'Dredge the river and mend the dykes: 120 cash, 10 stone and 10 logs. Mood +5, the people +5, court favour +3. Once a season.',ok:()=>S.coin>=120&&total('stone')>=10&&total('logs')>=10&&!(S.worksT>=now()),do:()=>{S.coin-=120;takeGood('stone',10,false,'Public works');takeGood('logs',10,false,'Public works');S.worksT=now()+3;S.works=(S.works||0)+1;S.happy=Math.min(100,S.happy+5);S.rep.people=Math.min(100,(S.rep.people||50)+5);S.rep.court=Math.min(100,S.rep.court+3);log('Public works: the river is dredged and the dykes mended.');return'Labourers dredge the river and pack the dykes with stone and timber. Boats move freely and the fields are safe from the next flood. Mood +5, court favour +3.'}},
 census:{n:'Run the census and land survey',d:'Once a year. Brings in back taxes, but people dislike the counting.',ok:()=>!(S.census>=S.y),do:()=>{S.census=S.y;const t=Math.round(pop()*2.5);S.coin+=t;S.happy=Math.max(0,S.happy-2);const ck=FA.of(FA.homeId()).find(f=>f.type=='clerks');ck.att=Math.min(100,ck.att+5);return`Clerks walk every field and count every household. ${t} cash in back taxes comes in.`}}};
export function duty(k){if(!can())return lockWhy();const D=DUTIES[k];if(!D||!D.ok())return'Not possible right now.';return D.do()}
export const corveeCrew=()=>S.corvee>=now()?3:0;
export const raidMult=()=>S.bounty>=now()?.3:1;
export function monthly(){if(!can()){S.case=null;return}const c=S.case;if(c&&c.due&&now()>c.due){S.case=null;S.cases=(S.cases||0)+1;S.rep.court=Math.max(0,S.rep.court-4);log(`The superior prefecture took the case of ${caseOf()?caseOf().t.toLowerCase():'the plaintiffs'} out of your hands. Court favour falls.`)}
 if(!S.case&&(S.bigCase||Math.random()<.5))newCase()}

// the governor's desk on the career card: what waits in the yamen right now
export function deskLine(){if(!can())return'';const C=caseOf();const ready=Object.values(DUTIES).filter(D=>D.ok()).map(D=>D.n.toLowerCase());
 return(C?`A case waits: <b>${C.t}</b>. `:'No case waits. ')+(ready.length?`Duties you can do now: ${ready.slice(0,3).join(', ')}.`:'No duty can be done right now.')}
export function html(esc,row){if(!can())return`<h3>The court</h3><p class="hint">${esc(lockWhy())}</p>`;let h='';const C=caseOf();
 h+='<h3>The court</h3>';
 if(C){const c=S.case;const fn=i=>esc(c.names[i].split(' ')[0]);let tw='';
  if(c.tw=='conflict')tw=`<p class="bad">A witness swears he saw ${esc(c.names[c.dec])} near the place that night.</p>`;
  if(c.tw=='influential')tw=`<p class="bad">${esc(c.names[c.kin])} is a nephew of ${esc(c.lead)} of ${esc(c.fac)}. A servant hints that a gift of 150 cash awaits if the case goes away.</p><button class="mini" data-act="ybribe">Accept the gift and release ${fn(c.kin)}</button>`;
  if(c.tw=='pressure')tw=`<p class="bad">The superior prefecture demands a verdict by ${['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'][c.due%12]} ${Math.floor(c.due/12)}. There is time to look into only one suspect.</p>`;
  if(c.tw=='murky')tw=`<p class="hint">The evidence here is thin. Runners may come back with nothing certain; a careful inquiry costs more.</p>`;
  h+=`<div class="card2 case"><b>${esc(C.t)}</b><p>${esc(C.q)}</p>${tw}`+C.roles.map((r,i)=>{const cl=clue(i);let lines=`<br><small>"${esc(C.says[i])}"</small>`;
   if(cl)lines+=`<br><small class="clue">${esc(cl)}</small>`;
   if(c.tw=='conflict'&&i==c.dec&&c.seen[i])lines+=c.conf?`<br><small class="clue">Faced with the evidence, the witness admits he owed ${fn(i)} money and wanted him gone.</small>`:`<br><small class="clue">The witness repeats his story and will not budge.</small> <button class="mini" data-act="yconf">Confront the witness in court (50)</button>`;
   if(!c.seen[i]&&!(c.tw=='pressure'&&c.seen.some(x=>x)))lines+=`<br><button class="mini" data-act="yexam" data-i="${i}">Send runners to look into this (30)</button>`;
   else if(c.tw=='murky'&&!c.deep[i])lines+=` <button class="mini" data-act="ydeep" data-i="${i}">Careful inquiry (60)</button>`;
   return`<div class="sus"><b>${esc(c.names[i])}</b>, ${esc(r)}${lines}<br><button class="mini red" data-act="yjudge" data-i="${i}">Sentence ${fn(i)}</button></div>`}).join('')+'</div>'}
 else h+='<p class="hint">No case waits for judgement. Plaintiffs beat the drum at the gate every month or two.</p>';
 if(S.judged)h+=row('Cases judged rightly',S.judged+' of '+S.cases);
 h+=`<h3>Taxes: <span id="taxv">${Math.round(S.tax*100)}</span>%</h3><input type="range" id="tax" min="0" max="30" value="${Math.round(S.tax*100)}"><p class="hint">Higher taxes fill the treasury and sour the mood. 10% is the customary rate.</p>`;
 h+='<h3>Duties of the governor</h3>'+Object.entries(DUTIES).map(([k,D])=>`<p><button class="btn" data-act="yduty" data-k="${k}" ${D.ok()?'':'disabled'}>${esc(D.n)}</button><br><small>${esc(D.d)}</small></p>`).join('');
 return h}
