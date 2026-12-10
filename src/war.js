// war.js: the garrison hall, court-organised campaigns, and the enemy cities of the Western Xia and the north (Alvin).
// - Garrison panel for every path: quarter yamen soldiers, drill and inspect the men, levy the army.
// - Merchants raise household retainers (jiading) here: a private army, capped and weaker than trained troops.
// - The court calls campaigns (Fang La, Liangshan, Yanjing, the Xia frontier, Taiyuan). The soldier musters at the
//   named town and fights each battle beside the imperial army for kills, merit, cash and rank. A merchant can supply
//   the campaign with grain; a scholar official can serve as its commissioner.
// - Enemy cities stand on the realm map. Take one and either hold it (a holding: income, horses, a garrison to keep)
//   or sack it (a fortune in loot, but the people curse you and the enemy wants revenge).
// - At peace, the frontier cities hold border markets where horses are cheap, unlike in Song.
import {S,bus,log} from './state.js';
import {count,addGood,total,takeGood} from './town.js';
import * as ST from './story.js';
import * as TRP from './troops.js';
import {grow} from './quests.js';
import {reg} from './court.js';

const now=()=>S.y*12+S.m;
const P=()=>S.party;
const lc=t=>t.charAt(0).toLowerCase()+t.slice(1);

// ---------------- household retainers: the merchant's private army ----------------
export const PRIV_STR=1.5;// a trained archer counts 3, a cavalryman 6, a levied soldier 2
export const privCap=()=>S.path=='fu'?Math.min(60,count('garrison')*20):0;
export function hirePriv(){if(S.path!='fu')return'Only a merchant raises household retainers.';if(!count('garrison'))return'You need a garrison to quarter them.';
 const n=Math.min(5,privCap()-(P().priv||0));if(n<=0)return`Your garrisons can quarter ${privCap()} retainers. Build another garrison (up to 60).`;if(S.coin<60)return'Five retainers cost 60 cash to arm.';
 S.coin-=60;P().priv=(P().priv||0)+n;log(`${n} household retainers swear to serve your house.`);return`${n} retainers join your household guard.`}

// ---------------- drill and inspection ----------------
export const drilled=()=>S.drill==now();
export function drill(){if(S.drill==now())return'The men have drilled this month already.';if(S.coin<15)return'Drill costs 15 cash in rice and arrows.';S.coin-=15;S.drill=now();grow('valor',2);
 return'Drums at dawn: the men drill in ranks until noon. Your strength is up a twentieth this month, and your valour grows.'}
const men=()=>(P().yamen||0)+(P().army||0)+(P().merc||0)+(P().biaoju||0)+(P().priv||0)+TRP.men();

export function garrisonHTML(row,esc,cap,armyOpen,parts){const p=P();let h=`<h2>Garrison</h2><p>A walled drill yard. Spears stand in the racks, armour hangs on its stands and a war drum waits by the door.</p>`;
 h+=row('Men under arms',men())+row('Yamen soldiers',`${p.yamen} / ${cap.yamen}`)+(p.army?row('Army',`${p.army} / ${cap.army}`):'')+(p.priv?row('Household retainers',`${p.priv} / ${privCap()}`):'')+(TRP.men()?row('Trained troops',TRP.men()):'');
 h+=`<p><button class="btn" data-act="hire" data-k="yamen" ${p.yamen<cap.yamen&&S.coin>=50?'':'disabled'}>Hire up to 10 yamen soldiers (50)</button>${armyOpen?` <button class="btn" data-act="hire" data-k="army" ${p.army<cap.army&&S.coin>=300?'':'disabled'}>Levy up to 25 for the army (300)</button>`:''}</p>`;
 h+=`<h3>Drill and inspection</h3><p><button class="btn red" data-act="war" data-w="drill" ${drilled()?'disabled':''}>${drilled()?'Drilled this month':'Drill the men (15 cash)'}</button> <button class="btn" data-act="war" data-w="inspect">Inspect the ranks</button></p>`;
 if(S.path=='fu'){h+=`<h3>Household retainers</h3><p class="hint">A merchant house may keep armed retainers (jiading) to guard its carts and outposts. They are loyal and cheap, but no match for trained troops: each counts ${PRIV_STR} strength. Up to 20 per garrison, 60 at most. Upkeep 1 cash each a month.</p>`+
  `<p><button class="btn" data-act="war" data-w="priv" ${(p.priv||0)<privCap()&&S.coin>=60?'':'disabled'}>Arm 5 retainers (60 cash)</button></p>`}
 if(S.path=='wu')h+=TRP.html(row);
 h+=campaignBoard(esc,row);return h}
export function inspectHTML(esc,parts){const sp=parts();return`<h2>Inspection</h2><p>You walk the ranks. Here is what your strength is made of:</p><table>${sp.L.map(([n,v])=>`<tr><td>${esc(n)}</td><td>${Math.round(v)}</td></tr>`).join('')}</table>${sp.m>1.01?`<p>All of it multiplied by ${sp.m.toFixed(2)} for valour, relics and drill.</p>`:''}<p class="hint">Kills: ${S.kills||0} · Merit: ${S.merit||0} · Battles won: ${S.wins||0}</p><button class="btn red" data-close>Dismiss the men</button>`}

// ---------------- court campaigns ----------------
// from / to are [year, month 0-11]. Stage strengths are the enemy facing YOUR column; the imperial army fights beside you.
export const CAMPS=[
 {id:'fangla',n:'Put down Fang La',from:[1120,10],to:[1121,7],muster:'linan',foe:'bandit',merit:14,reward:700,stages:[['The rebel host at Muzhou',70],['Storm the caves of Bangyuan',110],['Hunt the last bands in the hills',60]],
  d:"Fang La's rebels have burned six prefectures in the Zhe hills. Tong Guan leads the Western Army south and calls every commander to muster at Hangzhou."},
 {id:'xia21',n:'Strike the Hengshan forts',from:[1121,7],to:[1122,1],muster:'changan',foe:'xia',merit:12,reward:600,stages:[['Tangut scouts in the loess gullies',60],['Take the fort at Hengshan',120]],
  d:'The Zhong family generals plan an autumn push into the Hengshan uplands against the Western Xia. Muster at Chang\'an.'},
 {id:'liangshan',n:'Break the Liangshan outlaws',from:[1121,1],to:[1121,9],muster:'daming',foe:'bandit',merit:10,reward:500,stages:[['Outlaw boats in the reed marsh',60],['Assault the water fortress',110]],
  d:'Outlaws of the Liangshan marsh raid the Grand Canal. The court sends a punitive force; muster at Daming.'},
 {id:'yanjing',n:'Recover Yanjing',from:[1122,3],to:[1122,11],muster:'daming',foe:'liao',merit:20,reward:1200,stages:[['Cross the Baigou river',110],['The battle at Lugou bridge',170],['Storm the walls of Yanjing',230]],
  d:'By the Alliance on the Sea the Jin attack the Liao from the north; the Song must take Yanjing from the south. The whole Hebei army musters at Daming.'},
 {id:'xia24',n:'Hold the Jingyuan frontier',from:[1124,6],to:[1125,0],muster:'changan',foe:'xia',merit:12,reward:700,stages:[['Xia raiders at the forts',90],['Break the Tangut iron hawks',150]],
  d:'Xia horsemen probe the Jingyuan forts while the court looks north. Muster at Chang\'an.'},
 {id:'taiyuan',n:'Relieve Taiyuan',from:[1125,11],to:[1126,8],muster:'kaifeng',foe:'jin',merit:24,reward:1600,stages:[['Jin outriders on the Fen river',150],['Break the siege lines',260],['Ride into Taiyuan',180]],
  d:'The Jin have broken the treaty. Wanyan Zonghan besieges Taiyuan. The court calls every army in the realm to muster at Kaifeng.'}];
const ym=a=>a[0]*12+a[1];
export const openCamps=()=>CAMPS.filter(c=>now()>=ym(c.from)&&now()<=ym(c.to)&&!(S.campDone||{})[c.id]);
const FOE={bandit:'rebels',xia:'Tangut riders',liao:'Liao horsemen',jin:'Jin horsemen'};
// announcements: once, as each opens
bus.on('month',()=>{S.campSeen=S.campSeen||{};for(const c of openCamps()){if(S.campSeen[c.id])continue;S.campSeen[c.id]=1;
  const how=S.path=='wu'?`Lead your men to <b>${musterName(c)}</b> before ${monthName(c.to)} and join the campaign: kills, merit and rank are won here.`:S.path=='fu'?`The army needs grain. At <b>${musterName(c)}</b> you can sell rice to the commissariat at a good price and win merchant favour.`:`A civil commissioner must keep the army honest. At <b>${musterName(c)}</b> you can serve and win influence.`;
  ST.post('The court calls a campaign',`<h2>${c.n}</h2><p>${c.d}</p><p>${how}</p><button class="btn red" data-close>Understood</button>`)}
 // retainer upkeep
 if(P().priv){S.coin-=P().priv;if(S.rep_last)S.rep_last.up+=P().priv}});
let TOWNSREF=null;export function setTowns(T){TOWNSREF=T}
const musterName=c=>(TOWNSREF||[]).find(t=>t.id==c.muster)?.n||c.muster;
const SEAS=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const monthName=a=>`the ${SEAS[a[1]]} month of ${a[0]}`;
export const yearMul=()=>1+(S.y-1120)*.08;
export function stageEnemy(c,i){const[n,str]=c.stages[i];return{k:c.foe,str:Math.round(str*yearMul()),loot:Math.round(str*1.2),n}}
export function campaignBoard(esc,row){const L=openCamps();if(!L.length)return'<h3>Court campaigns</h3><p class="hint">No campaign is called just now. When the court calls one, it lands in your Story tab with the muster town.</p>';
 return'<h3>Court campaigns</h3>'+L.map(c=>`<p><b>${esc(c.n)}</b>: muster at ${esc(musterName(c))} before ${monthName(c.to)}.${S.camp&&S.camp.id==c.id?` <span class="ok">You are on campaign: battle ${S.camp.stage+1} of ${c.stages.length}.</span>`:''}</p>`).join('')}
// panel shown in the muster town
export function campTownHTML(tw,esc,row){const L=openCamps().filter(c=>c.muster==tw.id);if(!L.length)return'';let h='';
 for(const c of L){h+=`<div class="card2"><h3>Campaign: ${esc(c.n)}</h3><p>${esc(c.d)}</p>`;
  if(S.path=='wu'){const on=S.camp&&S.camp.id==c.id;
   h+=c.stages.map(([n],i)=>`<div class="row"><span>${i+1}. ${esc(n)}</span><span>${on&&S.camp.stage>i?'<b class="ok">won</b>':on&&S.camp.stage==i?'<b>next</b>':''}</span></div>`).join('');
   if(!on)h+=men()<20?`<p class="bad">The marshal will not take a column of fewer than 20 men (you have ${men()}).</p>`:`<p><button class="btn red" data-act="war" data-w="cjoin" data-c="${c.id}">Join the campaign with your ${men()} men</button></p><p class="hint">Rewards when it ends: ${c.reward} cash, ${c.merit} merit and court favour, plus spoils and kills from every battle.</p>`;
   else{const en=stageEnemy(c,S.camp.stage);h+=row('Kills so far',S.camp.kills)+row('Next',`${esc(en.n)}: ${FOE[c.foe]}, strength ${en.str} facing your column`)+`<p><button class="btn red" data-act="war" data-w="cfight">Into battle</button> <button class="btn" data-act="war" data-w="cquit">Withdraw</button></p>`}}
  else if(S.path=='fu')h+=`<p>The commissariat buys rice for the army at double the market price, up to 40 sacks.</p><p><button class="btn red" data-act="war" data-w="csupply" data-c="${c.id}" ${total('rice')>=10&&!(S.campHelp||{})[c.id]?'':'disabled'}>Supply the army (you have ${total('rice')} rice)</button></p>`;
  else h+=(S.rank>=1?`<p><button class="btn red" data-act="war" data-w="ccomm" data-c="${c.id}" ${(S.campHelp||{})[c.id]?'disabled':''}>Serve as campaign commissioner</button></p>`:'<p class="hint">Only a ranked official can serve as commissioner. Pass the palace examination first.</p>');
  h+='</div>'}return h}
export function join(id){const c=CAMPS.find(x=>x.id==id);if(!c||S.path!='wu')return'';if(men()<20)return'You need at least 20 men.';if(S.camp&&S.camp.id!=id)return'You are already on another campaign.';
 S.camp={id,stage:0,kills:0,lost:0};log(`You join the campaign: ${c.n}.`);return`Your column joins the ${c.n} host. The marshal points you to the first battle.`}
// after each battle the ui reports win or loss here
export function afterBattle(win,r){const c=CAMPS.find(x=>x.id==S.camp.id);const en=stageEnemy(c,S.camp.stage);
 const lost=Object.values(r.lost||{}).reduce((a,b)=>a+b,0);S.camp.lost+=lost;
 const kills=win?Math.round(en.str*(.3+Math.random()*.2)):Math.round(en.str*.08);S.camp.kills+=kills;S.kills=(S.kills||0)+kills;S.merit=(S.merit||0)+(win?Math.round(c.merit/c.stages.length):0);
 if(!win){S.campDone=S.campDone||{};S.campDone[c.id]=1;const t=`Your column was broken at ${lc(en.n)}. The marshal sends you home with ${S.camp.kills} kills to your name.`;delete S.camp;return t}
 S.camp.stage++;if(S.camp.stage<c.stages.length)return`Your column killed about ${kills} ${FOE[c.foe]} at ${lc(en.n)}. Next: ${c.stages[S.camp.stage][0]}.`;
 // campaign won
 const rw=Math.round(c.reward*yearMul());S.coin+=rw;S.merit+=c.merit;S.rep.court=Math.min(100,(S.rep.court||50)+8);S.qfame=(S.qfame||0)+6;grow('valor',6);S.campDone=S.campDone||{};S.campDone[c.id]=1;const k=S.camp.kills;delete S.camp;
 if(c.foe=='xia')reg('xia',-15);if(c.foe=='jin'){S.jinBeaten=(S.jinBeaten||0)+1;S.jin=Math.max(0,S.jin-15)}
 ST.post(`Victory: ${c.n}`,`<h2>${c.n}: the campaign is won</h2><p>Your column fought every battle and killed about ${k} of the enemy. The court grants you <b>${rw} cash</b>, ${c.merit} merit and its favour.</p><button class="btn red" data-close>Return home</button>`);
 return`The campaign is won. The court grants ${rw} cash and ${c.merit} merit.`}
export function quit(){if(!S.camp)return'';const c=CAMPS.find(x=>x.id==S.camp.id);S.campDone=S.campDone||{};S.campDone[c.id]=1;delete S.camp;S.rep.court=Math.max(0,(S.rep.court||50)-5);return'You withdraw your column. The marshal notes it, and so does the court.'}
export function supply(id){const c=CAMPS.find(x=>x.id==id);S.campHelp=S.campHelp||{};if(S.campHelp[id])return'You have supplied this campaign already.';const n=Math.min(40,total('rice'));if(n<10)return'You need at least 10 rice in your stores.';
 takeGood('rice',n,false,'Sold to the army');const cash=Math.round(n*(S.price.rice||6)*2);S.coin+=cash;S.traded=(S.traded||0)+cash;S.rep.merch=Math.min(100,(S.rep.merch||50)+4);S.rep.court=Math.min(100,(S.rep.court||50)+3);S.campHelp[id]=1;
 return`${n} sacks of rice go north with the army. The commissariat pays ${cash} cash.`}
export function commission(id){S.campHelp=S.campHelp||{};if(S.campHelp[id])return'You have served this campaign already.';S.campHelp[id]=1;S.inf+=8;S.rep.court=Math.min(100,(S.rep.court||50)+4);S.mt=(S.mt||0)+20;
 return'You audit the army\'s grain and pay rolls and report to the court. Influence +8.'}

// ---------------- enemy cities ----------------
// north: Liao cities until the Jin take the south of Liao in 1123, then Jin.
import {ECITIES} from './ecities.js';export {ECITIES};
export const owner=e=>e.st=='xia'?'xia':S.y*12+S.m<(e.jinAt??1123*12)?'liao':'jin';
export const ONAME={xia:'Western Xia',liao:'Liao',jin:'Jin'};
// which realm a city's tile counts as for borders: its owner, or ours once held
export const realmOf=id=>{const e=ec(id);return e&&state(id).held?'':e?owner(e):''};
const E=()=>S.ecity||(S.ecity={});// id -> {held, gar, sacked (month), since}
export const ec=id=>ECITIES.find(e=>e.id==id);
export const state=id=>E()[id]||{};
export const atWar=st=>(S.war||{})[st]>now();
export const held=()=>ECITIES.filter(e=>state(e.id).held);
export function cityStr(e){const s=state(e.id);const rebuilt=s.sacked?Math.min(1,(now()-s.sacked)/24):1;return Math.round(e.str*(1+(S.y-1120)*.06)*(.4+.6*rebuilt))}
export function siegeEnemy(e){const k=owner(e);return{k:k=='liao'?'jin':k,str:Math.round(cityStr(e)*e.wall),loot:Math.round(e.loot*.15),after:'The gates are open. Decide what becomes of the city.'}}
// border markets: horses are cheap across the border, at peace
export const HORSE_PRICE=45;
export function buyHorses(id,cap){const e=ec(id),o=owner(e);if(atWar(o))return`${ONAME[o]} is at war with you. The market is shut.`;if(state(id).held)return'';
 S.hmkt=S.hmkt||{};const k=id+':'+now();const left=4-(S.hmkt[k]||0);if(left<=0)return'The drovers have sold you all they will this month.';const room=cap();if(room<=0)return'Your carts are full.';
 const n=Math.min(left,room,Math.floor(S.coin/HORSE_PRICE));if(n<=0)return`A horse costs ${HORSE_PRICE} cash here.`;S.coin-=n*HORSE_PRICE;S.cargo.horse=(S.cargo.horse||0)+n;S.hmkt[k]=(S.hmkt[k]||0)+n;
 return`${n} horse${n>1?'s':''} bought for ${n*HORSE_PRICE} cash. They go with your carts; unload them at home.`}
export function cityHTML(id,esc,row,canFight){const e=ec(id),s=state(id),o=owner(e);let h=`<h2>${esc(e.n)}</h2><p class="hint">${s.held?'Your holding':ONAME[o]+' city'}</p><p>${esc(e.d)}</p>`;
 if(s.held){h+=`<p><button class="btn red" data-act="war" data-w="visit" data-c="${id}">Walk into ${esc(e.n)}</button></p>`+row('Garrison',s.gar+' men')+row('Yields each month',`${Math.round(e.inc)} cash, ${e.horses} horses${e.salt?`, ${e.salt} salt`:''}`)+row('Their counter-attack',`strength about ${Math.round(cityStr(e)*.6)}`,s.gar*6<cityStr(e)*.6?'bad':'ok')+
  `<p><button class="mini" data-act="war" data-w="egar" data-c="${id}" data-n="5">Leave 5 more men</button> <button class="mini" data-act="war" data-w="egar" data-c="${id}" data-n="-5">Take 5 men back</button></p><p class="hint">Each man of the garrison counts 6 behind these walls. Horses and income reach Qingshui every month.</p>`;return h}
 if(s.sacked&&now()-s.sacked<24)h+=`<p class="bad">Still half in ruins from your sack ${now()-s.sacked} months ago.</p>`;
 h+=row('Defenders',`about ${cityStr(e)}`)+row('Walls',`x${e.wall} for attackers`)+row('Spoils if taken',`about ${e.loot} cash and horses`);
 if(!atWar(o))h+=`<p><button class="btn red" data-act="war" data-w="visit" data-c="${id}">Walk into ${esc(e.n)}</button></p>`;
 if(canBuy(e))h+=`<h3>Buy the city</h3><p>The Jin governor will hand over ${esc(e.n)} for <b>${buyPrice(e)} cash</b>. You need 10 men to man its walls. A bought city pays ${Math.round(e.inc)} cash and ${e.horses} horses a month and is safe from counter-attack for two years.</p><p><button class="btn red" data-act="war" data-w="ebuy" data-c="${id}" ${S.coin<buyPrice(e)?'disabled':''}>Buy ${esc(e.n)}</button></p>`;
 else if(!atWar(o))h+=`<p class="hint">The ${ONAME[o]} will not sell its cities${o=='liao'?'. The Jin may, once they hold the north (from 1123)':''}.</p>`;
 if(!atWar(o))h+=`<h3>Border market</h3><p>Drovers sell horses here for <b>${HORSE_PRICE} cash</b> each (they cost about ${Math.round(S.price.horse||110)} in Song). Up to 4 a month.</p><p><button class="btn" data-act="war" data-w="hbuy" data-c="${id}">Buy horses</button></p>`;
 else h+=`<p class="bad">At war with ${ONAME[o]} for ${(S.war[o]-now())} more months: no market.</p>`;
 h+=`<h3>Attack</h3>`+(canFight?`<p><button class="btn red" data-act="war" data-w="siege" data-c="${id}">Lay siege to ${esc(e.n)}</button></p><p class="hint">Attacking means war with ${ONAME[o]} for two years${o=='xia'?' and anger at the Tangut court':o=='jin'?' and a bolder Jin':''}.${o=='liao'?' The court sanctions war on the Liao under the alliance with the Jin.':''}</p>`:'<p class="hint">Only a soldier, or a merchant with a private army, can lead an attack.</p>');return h}
// v1.00 (Alvin: "allow me to get ownership of another city through buying outright, although with a price"):
// the Jin, short of silver after taking the Liao lands, will sell border cities back for a fortune, as the Song really
// bought back Yanjing in 1123. Only at peace, never their own capitals; a bought city keeps a two-year truce.
export const buyPrice=e=>Math.round((e.str*18+e.inc*40)*(S.path=='fu'?.7:1)/10)*10;
export function canBuy(e){const o=owner(e);return o=='jin'&&!atWar('jin')&&!S.inv&&!['shangjing','zhongjing','dongjing'].includes(e.id)}
export function buyCity(id){const e=ec(id);if(!canBuy(e))return'The Jin will not sell this city.';const pr=buyPrice(e);if(S.coin<pr)return`You need ${pr} cash.`;
 const m=takeMen(10);if(!m)return'You need 10 men to take over its walls.';S.coin-=pr;E()[id]={held:1,gar:10,since:now(),truce:now()+24,bought:1};S.jin=Math.max(0,S.jin-3);S.rep.court=Math.min(100,(S.rep.court||50)+5);
 log(`You paid the Jin ${pr} cash for ${e.n}. Its keys are yours, and the Jin swear two years of peace on its walls.`);bus.emit('cargo');return''}
export function declare(e){const o=owner(e);S.war=S.war||{};S.war[o]=now()+24;if(o=='xia')reg('xia',-25);if(o=='jin')S.jin=Math.min(100,S.jin+10)}
// the city falls: hold it or sack it
export function captured(id){const e=ec(id);return`<h2>${e.n} has fallen</h2><p>Your men are on the walls. The elders kneel at the gate. What becomes of the city?</p>
 <div class="plan"><div><b>Hold and govern it</b><br><small>It becomes your holding: ${e.inc} cash and ${e.horses} horses a month, and the court rewards recovered land handsomely. Leave at least 10 men; the enemy will try to take it back.</small></div><button class="btn red" data-wx="ehold:${id}">Hold</button></div>
 <div class="plan"><div><b>Sack it</b><br><small>Three days of looting: about ${Math.round(e.loot*1.5)} cash and ${e.horses*4} horses now. The court pays less, the people curse your name, and the city lies in ruins for two years.</small></div><button class="btn" data-wx="esack:${id}">Sack</button></div>`}
const takeMen=n=>{const out={};for(const k of['priv','merc','army','yamen','biaoju']){const t=Math.min(n,P()[k]||0);if(t){P()[k]-=t;out[k]=t;n-=t}}return n>0?null:out};
export function hold(id){const e=ec(id);const m=takeMen(10);if(!m)return'You need 10 men to leave as a garrison.';E()[id]={held:1,gar:10,since:now()};
 const rw=Math.round(e.loot*.4);S.coin+=rw;S.merit=(S.merit||0)+Math.round(e.str/20);S.rep.court=Math.min(100,(S.rep.court||50)+10);S.qfame=(S.qfame||0)+8;S.wins++;
 log(`You hold ${e.n}. The court sends ${rw} cash for land recovered.`);bus.emit('realmChanged');return`${e.n} is yours. The court sends ${rw} cash and ${Math.round(e.str/20)} merit.`}
export function sack(id){const e=ec(id);const cash=Math.round(e.loot*1.5),hs=e.horses*4;S.coin+=cash;S.cargo.horse=(S.cargo.horse||0)+hs;E()[id]={sacked:now()};const rw=Math.round(e.loot*.1);S.coin+=rw;S.merit=(S.merit||0)+Math.round(e.str/40);
 S.rep.people=Math.max(0,(S.rep.people||50)-6);S.rep.court=Math.max(0,(S.rep.court||50)-2);S.wins++;log(`You sacked ${e.n}: ${cash} cash and ${hs} horses.`);bus.emit('realmChanged');
 return`${e.n} burns. You carry off ${cash} cash and ${hs} horses (on your carts); the court adds ${rw}.`}
// a bannered army takes a city without you (v0.95): hold it with men from the army, or sack it
export function armyTakes(id,gar,pol){const e=ec(id);
 if(pol=='hold'){E()[id]={held:1,gar,since:now()};const rw=Math.round(e.loot*.3);S.coin+=rw;S.merit=(S.merit||0)+Math.round(e.str/25);S.rep.court=Math.min(100,(S.rep.court||50)+8);S.wins++;bus.emit('realmChanged');return`It is held by ${gar} of your men. The court sends ${rw} cash and merit for land recovered.`}
 const cash=Math.round(e.loot*1.2),hs=e.horses*3;S.coin+=cash;S.armyHorses=(S.armyHorses||0)+hs;E()[id]={sacked:now()};S.rep.people=Math.max(0,(S.rep.people||50)-6);S.merit=(S.merit||0)+Math.round(e.str/50);S.wins++;bus.emit('realmChanged');
 return`The city is sacked: ${cash} cash, and ${hs} horses are driven home to your stores.`}
bus.on('monthHome',()=>{if(S.armyHorses>0){addGood('horse',S.armyHorses);S.armyHorses=0}});
export function addGar(id,n){const s=state(id);if(n>0){const m=takeMen(n);if(!m)return'No men to spare.';s.gar+=n}else{if(s.gar+n<5)return'Keep at least 5 men there.';s.gar+=n;P().yamen+= -n}return''}
// holdings pay every month (home town is swapped in), and the enemy tries to win them back
bus.on('monthHome',()=>{for(const e of held()){const s=state(e.id);S.coin+=e.inc;if(S.rep_last)S.rep_last.towns=(S.rep_last.towns||0)+e.inc;addGood('horse',e.horses);if(e.salt)addGood('salt',e.salt);
  if(s.truce&&now()<s.truce)continue;const o=owner(e);const p=.06+(atWar(o)?.06:0);if(Math.random()>p)continue;const atk=Math.round(cityStr(e)*.6*(.7+Math.random()*.6)),def=s.gar*6;
  if(def>=atk){const l=Math.min(s.gar-1,Math.round(s.gar*.15));s.gar-=l;ST.post(`${e.n} holds`,`<h2>${e.n} holds</h2><p>A ${ONAME[o]} army of about ${atk} came to retake ${e.n}. Your ${s.gar+l} men on the walls drove them off${l?`, losing ${l}`:''}.</p><button class="btn" data-close>Good</button>`)}
  else{delete E()[e.id];ST.post(`${e.n} is lost`,`<h2>${e.n} is lost</h2><p>A ${ONAME[o]} army of about ${atk} stormed ${e.n}. Your garrison of ${s.gar} is dead or scattered.</p><button class="btn" data-close>Close</button>`);bus.emit('realmChanged')}}});
