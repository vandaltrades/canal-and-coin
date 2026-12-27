// opening.js (v1.20, from the outside design review): the merchant's first venture as a short story.
// 1. Morning market in Qingshui; Gu Wenhui, a named creditor, fronted your first load (200 cash, due at year's end).
// 2. A grain fleet ran aground, so Mingzhou is short: a broker there wants the load.
// 3. You choose: carry it yourself (full price + bonus), hire a carter (a fee, paid next month, smaller bonus),
//    or let Gu take it back against the debt (safe, small, Gu's goodwill).
// 4. In Mingzhou you meet Shen Wen, the Shen clan's factor; how you answer him sets the clan's mood.
// 5. Back home, Gu settles the debt and opens a door, and the Shen answer your success with competition.
import {S,log} from './state.js';
import {TOWNS,LAIRS,GN,qty} from './data.js';
import {strength} from './game.js';
import {priceAt,heroTown,hero} from './realm.js';
import * as VE from './venture.js';
import * as RV from './rival.js';
import * as TS from './townstock.js';

const now=()=>S.y*12+S.m;
const T=id=>TOWNS.find(t=>t.id==id)||{n:id};
const MON=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];
const here=()=>{if(S.visiting)return S.visiting;if(S.hero&&S.hero.mode=='realm'){const t=heroTown();return t?t.id:null}return'home'};
export const active=()=>S.path=='fu'&&S.open&&!S.open.back;
// the opening needs the player now (a choice to make, or home to settle up), so it leads the objective card
export const urgent=()=>active()&&(!S.open.how||(S.open.sold&&!S.open.back));

export function chooseHTML(){const o=S.open,to=T(o.to),g=GN[o.g].toLowerCase(),d=S.deal||{};const pr=priceAt(to,o.g);
 return`<h2>A debt and a shortage</h2><p>Morning in Qingshui. The market is already loud: fishwives, salt carts, a juggler by the bridge. <b>Gu Wenhui</b>, the old grain factor of the east bridge, catches your sleeve. Last winter he fronted you <b>20 loads of ${g}</b> on credit: <b>${o.debt} cash</b>, due by the 12th month.</p>
 <p>News off the coast road: a grain fleet bound for <b>${to.n}</b> ran aground at the river mouth, and the city's markets are short. A broker there will take your whole load at about <b>${pr}</b> a load, and add <b>${d.bonus||80} cash</b> if it arrives within four months.</p><p>How will you get it there?</p>
 <div class="ochoice"><button class="btn red" data-fx="mo:self"><b>Carry it myself</b><small>Lead the carts up the coast. Full price and the ${d.bonus||80} bonus, and you meet ${to.n}'s traders in person.</small></button>
 <button class="btn" data-fx="mo:carter" ${S.coin<40?'disabled':''}><b>Hire a carter (40 cash)</b><small>A Qingshui carter takes the load. The broker pays next month at a carter's discount, with half the bonus. You stay home and build.</small></button>
 <button class="btn" data-fx="mo:gu"><b>Let Gu take it back</b><small>Gu ships it on his own boat, cancels the debt and gives you 50 cash. Small and safe, and Gu will remember the favour.</small></button></div>`}

export function choose(k){const o=S.open,d=S.deal,to=T(o.to);if(!o||o.how)return'';o.how=k;
 if(k=='self')return`<h2>On the road, then</h2><p>Mingzhou lies up the coast road. Your objective card at the top left tracks the order; press <b>Take them to ${to.n}</b> to set out.</p><button class="btn red" data-close data-opp-go="${o.to}">Show me the road</button>`;
 if(k=='carter'){S.coin-=40;VE.fee(40);S.cargo[o.g]=Math.max(0,(S.cargo[o.g]||0)-20);o.at=now()+1;if(d){d.hired=1;d.bonus=Math.round(d.bonus/2)}log(`A carter sets out for ${to.n} with your ${GN[o.g].toLowerCase()}.`);
  return`<h2>The carter sets out</h2><p>Old Ma's carts roll out of the west gate with your load. The ${to.n} broker will pay what it fetches, less the carter's cut, by next month.</p><button class="btn" data-close>Good</button>`}
 if(k=='gu'){S.cargo[o.g]=Math.max(0,(S.cargo[o.g]||0)-20);S.coin+=50;o.debt=0;o.gu=1;o.sold=1;o.at=now()+1;if(d){d.done=1;d.gu=1;const nx=VE.nextOrder(d);if(nx)S.deal=nx}S.rep.merch=Math.min(100,(S.rep.merch||50)+2);log('Gu Wenhui takes your first load back against the debt.');
  return`<h2>A favour banked</h2><p>Gu laughs and claps your shoulder. "Prudent! My boat sails tonight." The debt is struck from his book and he presses <b>50 cash</b> into your hand.</p><p>He will remember that you made his life easy.</p><button class="btn" data-close>Good</button>`}
 return''}

// the carter's delivery
export function monthly(){const o=S.open;if(!o||o.how!='carter'||o.sold||now()<o.at)return;const d=S.deal,to=TOWNS.find(t=>t.id==o.to);if(!to)return;
 const each=Math.round(priceAt(to,o.g)*.8),cash=each*20;S.coin+=cash;S.traded=(S.traded||0)+cash;TS.give(to,o.g,20,0);
 log(`Your carter came back from ${to.n}: 20 ${GN[o.g].toLowerCase()} sold at ${each} each, ${cash} cash.`);
 if(d&&!d.done){d.sold=d.n;VE.orderDone(to,d)}o.sold=1}

// meeting the Shen clan's factor in Mingzhou
export function shenHTML(){const r=RV.rival();return`<h2>Shen Wen, factor of the Shen house</h2><p>A man in dark silk steps out from under the Shen house banner, ${r.head}'s nephew by the look of him. "So you are the Qingshui trader who brought ${GN[S.open.g].toLowerCase()} while our ships were aground. The Shen have fed this city for three generations. We notice newcomers."</p><p>How do you answer?</p>
 <div class="ochoice"><button class="btn" data-fx="ms:bow"><b>Bow and trade courtesies</b><small>The Shen stay wary but calm. He mentions what Mingzhou is short of.</small></button>
 <button class="btn red" data-fx="ms:bold"><b>"The market is open to all."</b><small>Merchant favour rises; the Shen take it as a challenge.</small></button>
 <button class="btn" data-fx="ms:split"><b>Offer to stay out of their grain</b><small>The Shen warm to you, but the coast grain trade stays theirs.</small></button></div>`}
export function shen(k){const o=S.open,r=RV.rival();o.shen=k;const to=T('mingzhou');
 if(k=='bow'){r.hate=Math.max(0,r.hate-5);const w=(to.dem||[]).map(g=>GN[g].toLowerCase()).slice(0,3).join(', ');return`<p>Shen Wen returns the bow. "Courteous, at least.${w?' This city always pays for '+w+'.':''}"</p><button class="btn" data-close>Take your leave</button>`}
 if(k=='bold'){r.hate=Math.min(100,r.hate+12);S.rep.merch=Math.min(100,(S.rep.merch||50)+3);return`<p>Shen Wen smiles thinly. "Open to all. We shall see how open." The traders who overheard nod at you with new respect.</p><button class="btn" data-close>Take your leave</button>`}
 if(k=='split'){r.hate=Math.max(0,r.hate-12);o.noGrain=1;return`<p>"Sensible." He almost smiles. "Keep to that and you will find the Shen good neighbours."</p><button class="btn" data-close>Take your leave</button>`}return''}

// home again: Gu settles up, and success draws competition
export function backHTML(){const o=S.open,d=S.deal,r=RV.rival(),g=o.g,gn=GN[g].toLowerCase();let h=o.gu?'<h2>Gu\'s boat is back</h2>':'<h2>Home again</h2>';
 if(o.debt>0){if(S.coin>=o.debt){S.coin-=o.debt;h+=`<p><b>Gu Wenhui</b> is waiting by the east bridge with his abacus. You pay the <b>${o.debt} cash</b> you owe him.</p>`;o.debt=0;o.repaid=1}
  else{o.debt=Math.round(o.debt*1.1);o.due=now()+6;h+=`<p>Gu Wenhui is waiting by the east bridge. You cannot pay him yet. He sighs and writes <b>${o.debt} cash</b> in his book, due in six months.</p>`}}
 else h+=`<p>Gu Wenhui's boat is back from ${T(o.to).n}. He sends you a jar of rice wine and his compliments.</p>`;
 // the opportunity: Gu vouches for you
 S.rep.merch=Math.min(100,(S.rep.merch||50)+(o.repaid||o.gu?5:1));
 h+=`<h3>An opening</h3><p>${o.repaid||o.gu?'Word gets round that you pay your debts. Gu vouches for you at the merchants\' hall: <b>merchant favour +5</b>.':'Your first sale is talked about in the merchants\' hall: <b>merchant favour +1</b>.'}${S.deal&&!S.deal.done&&!S.deal.first?` A broker has already sent a new order: <b>${qty(S.deal.n,S.deal.g)}</b> for ${T(S.deal.to).n}.`:''}</p>`;
 // the competition: the Shen answer according to how you met them
 S.slump=S.slump||{};const m2=now()+2;
 if(o.shen=='split'){h+=`<h3>Competition</h3><p>The Shen keep their word, for now: they leave your trade alone, but the coast grain is theirs.</p>`}
 else{const tw=o.shen=='bold'||!o.shen?o.to:(o.near||[]).find(x=>x!=o.to)||o.to;S.slump[tw+':'+g]=m2;r.hate=Math.min(100,r.hate+(o.shen=='bold'?6:3));
  h+=`<h3>Competition</h3><p>The Shen have noticed you. Their boats dump cheap ${gn} in <b>${T(tw).n}</b>: prices for it there will be low for two months. Try another good or another town.</p>`}
 o.back=1;log('Your first venture is settled: Gu Wenhui is paid, and the Shen clan has taken notice.');
 return h+'<button class="btn red" data-close>To work</button>'}

// what the objective card shows while the opening runs
export function cardHTML(esc){const o=S.open;if(!active())return'';const to=T(o.to);
 if(!o.how)return`<b>First venture</b><p>Decide how to get Gu's load to ${esc(to.n)}.</p>`;
 if(o.how=='carter'&&!o.sold)return`<b>First venture</b><p>A carter is taking your load to ${esc(to.n)}. Payment by the ${MON[o.at%12]} month.</p>`+debt();
 if(o.sold&&!o.back)return`<b>First venture</b><p>Sold. Return to Qingshui to settle with Gu Wenhui.</p>`+debt();
 return debt()?`<b>First venture</b>`+debt():''}
function debt(){const o=S.open;return o.debt>0?`<p class="hint">You owe Gu Wenhui <b>${o.debt} cash</b> by the ${MON[o.due%12]} month of ${Math.floor(o.due/12)}.</p>`:''}

// checked every moment the UI is idle: which scene, if any, should open now
export function due(){if(S.path=='wu')return wuDue();const o=S.open;if(!active()||!S.town)return null;const h=here();
 if(!o.how&&h=='home')return chooseHTML();
 // wait until the carts have stopped, so the meeting never breaks a route
 if(!o.shen&&h=='mingzhou'&&!(S.hero.mode=='realm'&&(hero.path.length||hero.goal)))return shenHTML();
 // a lapsed first order still sends you home to Gu
 if(S.deal&&S.deal.first&&S.deal.lapsed&&!o.sold){o.sold=1;o.lapsed=1}
 if(o.sold&&h=='home'&&(o.shen||o.how!='self'||o.lapsed)&&!(o.gu&&now()<o.at))return backHTML();return null}

// ---------- the soldier's opening (v2.00) ----------
// 1. A charcoal burner reaches the yamen: a tiger holds the Tianmu hills and the road to Hangzhou is empty.
// 2. You choose: march at once (a bounty if you are quick), hire hunters who know the hills, or take volunteers.
// 3. The den is marked on the realm map and leads the objective card, with a button that sets the route.
// 4. Back home the village pays its thanks, and the next enemy is named.
const DEN='tiger1',NEXT='band1',BOUNTY=120;
const lair=id=>LAIRS.find(l=>l.id==id)||{n:'the den',str:40};
export function startWu(){if(S.path=='wu'&&!S.wo)S.wo={how:null,back:0}}
export const wuActive=()=>S.path=='wu'&&!!S.wo&&!S.wo.back;
const cleared=()=>!!(S.lairs||{})[DEN];
function wuChoose(){const L=lair(DEN);
 return`<h2>The beast of the Tianmu hills</h2><p>Your first morning as captain. A charcoal burner named <b>Old Fang</b> is on his knees at the yamen gate, one sleeve black with blood. "A tiger, captain. It took my brother at the kiln, then two carters on the Hangzhou road. Nobody will walk the hills now, and Qingshui will burn its doors for fuel by winter."</p>
 <p>The clerks look at their shoes. The last captain sent a report. You have <b>${S.party.yamen} yamen soldiers</b> and a strength of <b>${strength()}</b>. The tiger counts as <b>${L.str}</b>.</p><p>What do you do?</p>
 <div class="ochoice"><button class="btn red" data-fx="mw:march"><b>March today</b><small>Go before it kills again. Bring the news home by next month and the carters' guild pays a ${BOUNTY} cash bounty.</small></button>
 <button class="btn" data-fx="mw:hunters" ${S.coin<60?'disabled':''}><b>Hire four hunters (60 cash)</b><small>Tianmu men who know every den. They join you as mercenaries: strength about +12, the surest way to win.</small></button>
 <button class="btn" data-fx="mw:levy"><b>Call for volunteers</b><small>Six young men step up as yamen soldiers, free of charge. Their mothers will not thank you: people's favour -3.</small></button></div>`}
export function wuPick(k){const o=S.wo;if(!o||o.how)return'';o.how=k;let t='';
 if(k=='march'){o.by=now()+1;t='<p>You take the spear down from the wall yourself. By the time the drum sounds, your men are already in line.</p>'}
 if(k=='hunters'){S.coin-=60;S.party.merc=(S.party.merc||0)+4;t='<p>Four lean men in goatskin arrive before noon. The eldest looks at your armour and says only, "Leave the bells off. It hears better than you do."</p>'}
 if(k=='levy'){S.party.yamen+=6;S.rep.people=Math.max(0,(S.rep.people||50)-3);t='<p>Six volunteers, none of them over twenty. You put the steadiest in front and tell the rest to hold their spears level and not to run.</p>'}
 log('You set out to hunt the tiger of the Tianmu hills.');
 return`<h2>To the hills</h2>${t}<p>The den is marked in gold on the realm map. When you get there, <b>Scout first</b> suits broken ground like this. Your strength is now <b>${strength()}</b> against its ${lair(DEN).str}.</p><div class="btns"><button class="btn red" data-lair="${DEN}">Take the road now</button><button class="btn" data-close>First, look around Qingshui</button></div>`}
function wuBack(){const o=S.wo,quick=o.how=='march'&&now()<=o.by,N=lair(NEXT);o.back=1;S.rep.people=Math.min(100,(S.rep.people||50)+5);if(quick)S.coin+=BOUNTY;
 log('The Tianmu hills are safe. Old Fang hangs the tiger skin at the yamen gate.');
 return`<h2>The skin at the gate</h2><p>Half of Qingshui is waiting at the bridge. Old Fang walks the length of the skin twice, then nails it up beside the yamen gate himself. Nobody says much. By evening there is charcoal at every door. <b>People's favour +5</b>.</p>
 ${quick?`<p>The carters' guild keeps its word: <b>${BOUNTY} cash</b>, counted out in front of everyone.</p>`:''}
 <h3>The next road</h3><p>One of the carters stays behind. "The tiger was honest, captain. At <b>Black Pine Pass</b> the bandits have built a fort, and they take one cart in three." That is a strength of <b>${N.str}</b>. You will want more men: hire soldiers at the yamen, or escorts at an escort agency, and let each win season them.</p><button class="btn red" data-close>Hold the drill at dawn</button>`}
export function wuCard(esc){if(!wuActive())return'';const o=S.wo,L=lair(DEN),line=t=>`<div class="cr">&#9675; ${t}</div>`,h='<b>The beast of the Tianmu hills</b>';
 if(!o.how)return h+line('Hear Old Fang at the yamen gate in Qingshui');
 if(cleared())return h+line('Return to Qingshui with the skin');
 return h+line('Kill the tiger in the Tianmu hills')+`<ul class="leads"><li>${esc(L.n)} <small>(strength ${L.str}, yours ${strength()})</small> <button class="mini" data-lair="${DEN}">Road there</button></li></ul>${o.by&&now()<=o.by?`<p class="hint">Bounty of ${BOUNTY} cash if you are home by the ${MON[o.by%12]} month.</p>`:''}`}
function wuDue(){if(!wuActive()||!S.town||here()!='home')return null;if(!S.wo.how)return cleared()?(S.wo.back=1,null):wuChoose();return cleared()?wuBack():null}
