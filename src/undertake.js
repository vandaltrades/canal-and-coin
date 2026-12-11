// undertake.js: regional undertakings (Alvin, Dec 11). A developed town is the foundation for responsibilities
// beyond it. Every few months the realm offers two or three undertakings with clear stakes. Declining is fine.
// Each one needs someone to lead it: you in person (only one at a time) or a member of your household, who is away
// while they do it. Taking several stretches the treasury, the stores and the town's patience.
// Success leaves something lasting behind (an agent, a privilege, a standing order) and a harder follow-up.
// Stage 1: the merchant's supply agreement between three towns.
import {S,bus,log,save} from './state.js';
import {TOWNS,GN,BASE} from './data.js';
import {pop,total,takeGood,count} from './town.js';
import {priceAt,rat,passable} from './realm.js';
import {addGood} from './town.js';
import * as CV from './convoy.js';
import * as MK from './market.js';
import * as PA from './pacts.js';
import * as HH from './household.js';
import * as ST from './story.js';

const now=()=>S.y*12+S.m;
const MON=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];
const mName=t=>`the ${MON[((t%12)+12)%12]} month${Math.floor(t/12)!=S.y?' of '+Math.floor(t/12):''}`;
const R=a=>a[Math.floor(Math.random()*a.length)];
const home=()=>TOWNS.find(t=>t.home);
const twOf=id=>TOWNS.find(t=>t.id==id);
const dist=tw=>{const h=home();return Math.hypot(tw.x-h.x,tw.y-h.y)};
const lc=g=>GN[g].toLowerCase();
export const U=()=>{if(!S.und)S.und={offers:[],act:[],hist:[],tier:{},legacy:{agents:[],privs:[],orders:[]},next:0,seq:0};return S.und};

// ---------- the foundation: what a town must have before the realm trusts you with more ----------
export const FOUND=[
 ['80 people',()=>pop()>=80],
 ['Your first promotion',()=>S.rank>=1],
 ['1,000 cash in the treasury',()=>S.coin>=1000]];
export const ready=()=>!S.visiting&&FOUND.every(f=>f[1]());
// how many undertakings the town carries before it strains: a bigger town carries more
export const capacity=()=>1+(pop()>=250?1:0)+(pop()>=500?1:0);
export const load=()=>U().act.reduce((a,u)=>a+(u.w||1),0);
export const stretched=()=>Math.max(0,load()-capacity());

// ---------- who can lead ----------
const ROLEFOR={fu:'manager',wen:'official',wu:'captain'};
export const heroBusy=()=>U().act.some(u=>u.lead=='hero');
const member=id=>HH.house().find(m=>String(m.id)==String(id));
export function leaders(path){const L=[];if(!heroBusy())L.push({id:'hero',n:'Lead it yourself',lv:3});
 for(const m of HH.house())if(!m.away)L.push({id:m.id,n:m.n,lv:HH.lvlOf(m)-(m.role==ROLEFOR[path]?0:1),role:m.role});return L}
const leadName=u=>u.lead=='hero'?'you':(member(u.lead)||{n:'your deputy'}).n;
const leadLv=u=>u.lead=='hero'?3:Math.max(0,HH.lvlOf(member(u.lead)||{xp:0})-((member(u.lead)||{}).role==ROLEFOR[u.path]?0:1));

// ---------- merchant: a supply agreement between three towns ----------
const SUPPLY=['rice','salt','wine','tea','silk','porcelain','fish','planks','tiles','paper','books','arms'];
const ESC={none:{n:'Unguarded',cost:0,cut:1},guards:{n:'Hired guards',cost:30,cut:.5},biaoju:{n:'Biaoju escort',cost:90,cut:.15}};
function pickGood(tw,used,pool=SUPPLY){const st=S.visiting?{}:Object.fromEntries(SUPPLY.map(g=>[g,total(g)]));
 const c=pool.filter(g=>!(tw.pro||[]).includes(g)&&BASE[g]).map(g=>[g,((tw.dem||[]).includes(g)?2:0)+((st[g]||0)>10?3:0)+(used.includes(g)?-2:0)+Math.random()*2]);
 c.sort((a,b)=>b[1]-a[1]);return c[0][0]}
function supplyOffer(variant,tier){const live=TOWNS.filter(t=>!t.home&&!t.jin&&!t.frontier&&dist(t)<26+tier*8).sort(()=>Math.random()-.5);if(live.length<3)return null;
 const towns=live.slice(0,3),used=[];const lines=towns.map(tw=>{const g=pickGood(tw,used,variant=='grain'?['rice','salt','fish','wine','planks']:SUPPLY);used.push(g);const val=BASE[g];
  const q=Math.max(2,Math.round((variant=='big'?170:variant=='grain'?90:120)*(1+tier*.5)/Math.max(4,val)*(tw.tier=='hamlet'?.5:tw.tier=='village'?.75:1)));return{tw:tw.id,g,q,got:0,miss:0,esc:'none',out:0}});
 const months=variant=='big'?5+tier:variant=='grain'?3+tier:4+tier;const rate=variant=='big'?1.55:variant=='grain'?1.25:1.4;
 const worth=lines.reduce((a,l)=>a+l.q*BASE[l.g]*rate,0)*months;const bond=Math.round(worth*.15/10)*10;const bonus=Math.round(worth*(variant=='big'?.25:.15)/10)*10;
 const names={big:'The great supply house',grain:'Grain and staples for three towns',std:'A three-town supply agreement'};
 return{kind:'supply',path:'fu',variant,tier,title:names[variant]+(tier?` (circuit ${tier+1})`:''),lines,months,rate,bond,bonus,w:variant=='big'?2:1}}
const offerFor={fu:v=>supplyOffer(v,U().tier.fu||0),wen:v=>disputeOffer(v,U().tier.wen||0)};
const VARIANTS={fu:['std','grain','big'],wen:['water','land','relief']};

// new offers each season (or when the board is empty), two or three of them, gone after two months
export function refreshOffers(force){const u=U();if(!force&&now()<u.next)return;u.next=now()+3;u.offers=u.offers.filter(o=>o.exp>now()&&o.special);
 const gen=offerFor[S.path];if(!gen)return;const vs=VARIANTS[S.path].slice().sort(()=>Math.random()-.5).slice(0,2+(Math.random()<.5?1:0));
 for(const v of vs){const o=gen(v);if(o){o.id=++u.seq;o.exp=now()+2;u.offers.push(o)}}
 if(u.offers.length)ST.post('Undertakings offered',`<h2>The realm asks more of you</h2><p>Word of your town has spread. ${u.offers.length} undertakings are on offer beyond Qingshui. Each needs someone to lead it, and each will draw on your treasury and stores. You may decline any of them.</p><p class="hint">See them under Story, then Undertakings.</p><button class="btn red" data-ux="open">See the offers</button> <button class="btn" data-close>Later</button>`,{noAsk:1})}
export function decline(id){const u=U();const o=u.offers.find(x=>x.id==id);if(!o)return'';u.offers=u.offers.filter(x=>x!==o);u.hist.unshift({t:now(),title:o.title,res:'declined'});log(`You declined: ${o.title.toLowerCase()}.`);return'Declined. No one holds it against you.'}
export function take(id,lead){const u=U();const o=u.offers.find(x=>x.id==id);if(!o)return'That offer has gone.';if(S.visiting)return'Go home first: the agreement is signed in Qingshui.';
 if(lead=='hero'&&heroBusy())return'You already lead an undertaking in person. Choose someone from your household.';
 const m=lead=='hero'?null:member(lead);if(lead!='hero'&&(!m||m.away))return'They are not free.';
 if(S.coin<(o.bond||0))return`You need ${o.bond} cash for the bond.`;S.coin-=o.bond||0;
 u.offers=u.offers.filter(x=>x!==o);const a={...o,lead,start:now(),mo:0,events:[],log:[]};if(m)m.away=a.id;u.act.push(a);
 if(a.kind=='dispute'){placeLeads(a);log(`You took up the ${a.title.toLowerCase()}, led by ${leadName(a)}.`);return stretched()?`Taken up. Qingshui is now stretched: ${load()} undertakings for a town that carries ${capacity()}.`:`Taken up. The court wants a judgement by the end of ${mName(a.start+a.months-1)}. Inquiries are marked on your realm map.`}
 // the agreement comes with a licence to deal in the contracted good in each town
 S.pacts=S.pacts||{};for(const l of a.lines){const p=S.pacts[l.tw];if(!PA.has(l.tw))S.pacts[l.tw]={y:S.y,m:S.m,goods:[l.g],und:1};else if(p&&p.goods&&!p.goods.includes(l.g))p.goods.push(l.g);l.risk=routeRisk(l.tw)}
 log(`You signed ${o.title.toLowerCase()}, led by ${leadName(a)}. Bond ${o.bond} cash.`);
 return stretched()?`Signed. Qingshui is now stretched: ${load()} undertakings for a town that carries ${capacity()}.`:'Signed. The first deliveries are due by the end of '+mName(now())+'.'}
function routeRisk(id){try{const r=CV.routes(twOf(id));return r.road?CV.routeRisk(r.road):30}catch(e){return 20}}

// deliveries you make in person (selling from your carts) or by caravan count toward the month's quota
function delivered(twid,g,n){for(const a of U().act){if(a.kind!='supply')continue;for(const l of a.lines){if(l.tw!=twid||l.g!=g||l.gone)continue;const due=Math.max(0,quota(a,l)-l.got);const k=Math.min(n,due);if(k<=0)continue;
  l.got+=k;n-=k;const extra=Math.round(BASE[g]*(a.rate-.9)*k*(l.cut||1));S.coin+=extra;bus.emit('toast',`Supply agreement: ${k} ${lc(g)} delivered to ${twOf(twid).n} (+${extra} contract premium)`)}}}
bus.on('sold',(tw,g,n)=>delivered(tw.id,g,n));
bus.on('convoySold',(twid,cargo)=>{for(const g in cargo)delivered(twid,g,cargo[g])});
const quota=(a,l)=>Math.round(l.q*(l.dbl||1)*(l.half?.5:1))+(l.owe||0);

// a deputy ships what is still owed from your stores at the month's end, along the roads you chose to guard
function agentShip(a){const lv=leadLv(a);let msg=[];for(const l of a.lines){if(l.gone)continue;const due=quota(a,l)-l.got;if(due<=0)continue;
  const keep=a.reserve||10;const n=Math.min(due,Math.max(0,total(l.g)-keep));if(n<=0){msg.push(`no ${lc(l.g)} to spare for ${twOf(l.tw).n} (you keep ${keep} at home)`);continue}
  if(!takeGood(l.g,n,false,'Supply agreement'))continue;const risk=(l.risk||15)/100*ESC[l.esc].cut*(1-lv*.08)*(l.danger||1);let arrived=n;
  if(Math.random()<risk){arrived=Math.floor(n*(l.esc=='none'?.3:.6));msg.push(`bandits took ${n-arrived} ${lc(l.g)} on the road to ${twOf(l.tw).n}`)}
  l.got+=arrived;const pay=Math.round(BASE[l.g]*a.rate*arrived*(l.cut||1));S.coin+=pay;a.paid=(a.paid||0)+pay;MK.impact(l.tw,l.g,-arrived)}
 return msg}

// ---------- complications: a choice each month or so, answered from the Chronicle ----------
const EV={
 shortage:{ok:(a,l)=>1,make:(a,l)=>({title:`Shortage in ${twOf(l.tw).n}`,text:`A poor harvest has emptied ${twOf(l.tw).n}'s granaries and shops. The guild begs you to send twice the ${lc(l.g)} this month and will pay half as much again for it. Fail, and they will remember.`,
   ch:[['Promise double','dbl'],['Hold to the agreed amount','hold']]}),
  fx:{dbl:(a,l)=>{l.dbl=2;l.cut=1.5;return`You promise ${quota(a,l)} ${lc(l.g)} to ${twOf(l.tw).n} this month at a better price.`},hold:(a,l)=>{l.sour=(l.sour||0)+1;return`${twOf(l.tw).n} gets what was agreed, and the guild grumbles.`}},def:'hold'},
 rival:{ok:(a,l)=>!(S.rival&&(S.rival.allied||S.rival.ruined)),make:(a,l)=>({title:`The Shen undercut you in ${twOf(l.tw).n}`,text:`Shen clan factors are offering ${twOf(l.tw).n} the same ${lc(l.g)} for a fifth less. The guild asks whether you will match them.`,
   ch:[['Match their price for the rest of the agreement','match'],['Grease the guild broker (120 cash)','bribe'],['Let them try','dare']]}),
  fx:{match:(a,l)=>{l.cut=.8;return`You match the Shen. Your premium in ${twOf(l.tw).n} shrinks, but the town stays with you.`},
   bribe:(a,l)=>{if(S.coin<120)return EV.rival.fx.dare(a,l);S.coin-=120;return`The broker pockets 120 cash and the Shen offer goes nowhere.`},
   dare:(a,l)=>{if(Math.random()<.5){l.gone=1;if(S.rival)S.rival.hate=Math.min(100,S.rival.hate+5);return`${twOf(l.tw).n} goes with the Shen. That part of the agreement is lost.`}return`The guild in ${twOf(l.tw).n} trusts the supplier it knows. The Shen ride home.`}},def:'match'},
 road:{ok:(a,l)=>!l.gone,make:(a,l)=>({title:`Bandits on the ${twOf(l.tw).n} road`,text:`A band has taken to robbing carts on the road to ${twOf(l.tw).n}. ${a.lead=='hero'?'Your own carts will have to pass them.':`${leadName(a)} writes asking what to do with the shipments.`}`,
   ch:[['Pay a biaoju escort for this road (120 cash)','esc'],['Send it the long way, late (half this month, the rest next)','late'],['Risk it','risk']]}),
  fx:{esc:(a,l)=>{if(S.coin<120)return EV.road.fx.risk(a,l);S.coin-=120;l.esc='biaoju';l.escPaid=2;return`Biaoju banners ride with every load to ${twOf(l.tw).n} for two months.`},
   late:(a,l)=>{l.half=1;l.carry=1;return`Half this month's ${lc(l.g)} goes round by the safe road. The rest is owed next month.`},
   risk:(a,l)=>{l.danger=4;return`The carts go through as usual. Pray.`}},def:'late'},
 capital:{ok:()=>1,make:(a)=>({title:'Your suppliers want cash first',text:`The workshops and boatmen who move your goods want paying in advance this month: ${a.adv=Math.round(80+a.lines.length*30)} cash. Without it the shipments go out half-loaded.`,
   ch:[['Pay in advance','pay'],['Refuse','no']]}),
  fx:{pay:(a)=>{if(S.coin<a.adv)return EV.capital.fx.no(a);S.coin-=a.adv;return'Paid. The carts go out full.'},no:(a)=>{for(const l of a.lines)l.half=1;return'Every shipment this month goes out half-loaded.'}},def:'pay'}};
export function complicate(a){const live=a.lines.filter(l=>!l.gone);if(!live.length)return;const ks=Object.keys(EV).filter(k=>!a.events.includes(k)||Math.random()<.3);
 for(let i=0;i<6;i++){const k=R(ks),l=R(live);if(!EV[k].ok(a,l))continue;const e=EV[k].make(a,l);const ev={k,id:++U().seq,a:a.id,li:a.lines.indexOf(l),t:now(),open:1};a.events.push(k);a.pending=ev;
  const btns=e.ch.map(([n,v])=>`<button class="btn red" data-fx="ux" data-ux="ev:${a.id}:${ev.id}:${v}">${n}</button>`).join(' ');
  ev.story=ST.post(e.title,`<h2>${e.title}</h2><p>${e.text}</p><p class="hint">${a.title}, led by ${leadName(a)}. If you do not answer by the month's end, ${a.lead=='hero'?'the default is taken':leadName(a)+' decides'}.</p>${btns}`).id;return}}
export function answer(aid,eid,v){const a=U().act.find(x=>x.id==aid);if(!a||!a.pending||a.pending.id!=eid)return'That has already been settled.';const ev=a.pending;const T=a.kind=='dispute'?DEV:EV;if(!T[ev.k].fx[v])v=T[ev.k].def;a.pending=null;const l=a.lines&&a.lines[ev.li];
 const t=T[ev.k].fx[v](a,l);a.log.unshift(t);if(ev.story)ST.answered(ev.story);return t}

// ---------- the month's reckoning ----------
function monthSupply(a){const out=[];if(a.pending){const ev=a.pending;const v=a.lead!='hero'&&leadLv(a)>=2&&ev.k=='rival'?'bribe':EV[ev.k].def;out.push((a.lead=='hero'?'Unanswered: ':leadName(a)+' decided: ')+answer(a.id,ev.id,v))}
 if(a.lead!='hero')out.push(...agentShip(a));
 for(const l of a.lines){if(l.escPaid){l.escPaid--;if(!l.escPaid&&l.esc=='biaoju'&&!l.keepEsc)l.esc='none'}else if(l.esc!='none'){const c=ESC[l.esc].cost;if(S.coin>=c)S.coin-=c;else l.esc='none'}}
 const res=a.lines.map(l=>{if(l.gone)return null;const q=quota(a,l),ok=l.got>=q;if(!ok)l.miss+=l.dbl?2:1;l.tot=(l.tot||0)+Math.min(l.got,q);l.qtot=(l.qtot||0)+Math.round(l.q*(l.dbl||1));
  const line=`${twOf(l.tw).n}: ${l.got} of ${q} ${lc(l.g)}${ok?'':' (short)'}`;l.owe=l.carry?Math.round(l.q*.5):0;l.got=0;l.dbl=0;l.half=0;l.carry=0;l.danger=0;l.cut=l.cut==1.5?1:l.cut;
  if(l.miss>=3&&!l.gone){l.gone=1;out.push(`${twOf(l.tw).n} has cancelled its part of the agreement after too many short months.`)}return line}).filter(Boolean);
 a.mo++;const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);a.log.unshift(`${cap(mName(now()))}: ${res.join('; ')}${out.length?'. '+out.map(x=>cap(x.replace(/\.$/,''))).join('. '):''}.`);a.log.length=Math.min(a.log.length,8);
 if(a.mo>=a.months||a.lines.every(l=>l.gone))finish(a);else if(Math.random()<.55||a.mo==1&&!a.events.length)complicate(a)}

function finish(a){const u=U();u.act=u.act.filter(x=>x!==a);const m=a.lead!='hero'&&member(a.lead);if(m)delete m.away;
 const tot=a.lines.reduce((s,l)=>s+(l.tot||0),0),q=a.lines.reduce((s,l)=>s+(l.qtot||0),0);const frac=q?tot/q:0;const kept=a.lines.filter(l=>!l.gone);
 let h;if(frac>=.75&&kept.length>=2){S.coin+=a.bond+a.bonus;S.rep.merch=Math.min(100,S.rep.merch+6);u.tier.fu=(u.tier.fu||0)+1;const L=u.legacy;const gain=[];
  // lasting: commercial privileges in every town that stayed, a trusted agent, a standing order from the happiest town
  for(const l of kept){const p=S.pacts[l.tw];if(p&&p.goods){delete p.goods;delete p.und}if(!L.privs.includes(l.tw))L.privs.push(l.tw)}gain.push(`commercial privileges (a full trade contract) in ${kept.map(l=>twOf(l.tw).n).join(', ')}`);
  const best=kept.slice().sort((x,y)=>(x.sour||0)-(y.sour||0)||x.miss-y.miss)[0];const hub=twOf(best.tw);
  const agent=m?{n:m.n,tw:hub.id,from:'household',lv:HH.lvlOf(m)}:{n:R(['Broker Wang','Factor Lu','Agent Zhao','Broker Qian']),tw:hub.id,from:'local',lv:1};L.agents.push(agent);gain.push(`${agent.n} stays on as your agent in ${hub.n}`);
  const order={tw:hub.id,g:best.g,n:Math.max(2,Math.round(best.q*.6)),rate:1.3,since:now()};L.orders.push(order);gain.push(`a standing order: ${order.n} ${lc(order.g)} a month to ${hub.n}`);
  // the follow-up: the realm notices, and asks for something harder
  const f=supplyOffer('big',u.tier.fu);if(f){f.id=++u.seq;f.exp=now()+3;f.special=1;f.title='The commissary contract';f.follow=1;f.lines.forEach(l=>l.q=Math.round(l.q*1.3));f.bond=Math.round(f.bond*1.3/10)*10;u.offers.push(f)}
  if(S.rival&&!S.rival.allied&&!S.rival.ruined)S.rival.hate=Math.min(100,S.rival.hate+10);
  h=`<h2>${a.title}: fulfilled</h2><p>${Math.round(frac*100)}% of everything promised arrived. Your bond of ${a.bond} comes back with a ${a.bonus} cash bonus${a.paid?`, on top of ${a.paid} paid for shipments`:''}.</p><p class="ok"><b>What it leaves behind:</b> ${gain.join('; ')}.</p><p><b>What follows:</b> the Shen clan has noticed whose carts fill the granaries, and the army commissary at Yangzhou has asked for you by name: a larger contract waits under Undertakings.</p>`;
  u.hist.unshift({t:now(),title:a.title,res:'fulfilled',gain})}
 else{const back=Math.round(a.bond*frac*.5);S.coin+=back;S.rep.merch=Math.max(0,S.rep.merch-8);
  h=`<h2>${a.title}: failed</h2><p>Only ${Math.round(frac*100)}% of what you promised arrived${kept.length<2?', and the towns walked away':''}. The guilds keep most of your bond (you get ${back} of ${a.bond} back). Merchant favour falls.</p><p class="hint">Next time: produce the goods at home before you sign, keep a reserve, and guard the risky roads.</p>`;
  u.hist.unshift({t:now(),title:a.title,res:'failed'})}
 log(`${a.title}: ${frac>=.75?'fulfilled':'failed'}.`);ST.post(a.title+(frac>=.75?' fulfilled':' failed'),h+'<button class="btn red" data-close>Continue</button>')}

// standing orders and agents work every month once won
function legacyMonthly(){const L=U().legacy;for(const o of L.orders){if(o.off)continue;const n=Math.min(o.n,Math.max(0,total(o.g)-10));if(n>0&&takeGood(o.g,n,false,'Standing order')){const pay=Math.round(BASE[o.g]*o.rate*n);S.coin+=pay;o.paid=(o.paid||0)+pay}else o.short=(o.short||0)+1}
 for(const a of L.agents)S.coin+=10+a.lv*10;
 for(const o of L.offices||[])S.inf=(S.inf||0)+o.inf;for(const id of L.loyal||[])addGood('rice',3)}

// the strain of carrying more than the town can bear
function strain(){const s=stretched();if(!s)return;S.happy=Math.max(0,S.happy-2*s);const c=40*s;S.coin-=Math.min(Math.max(0,S.coin),c);log(`Qingshui strains under ${load()} undertakings: clerks, carters and wages cost ${c} cash and the town's mood falls.`)}

export function monthly(){const u=U();u.offers=u.offers.filter(o=>o.exp>now());grudges();for(const a of u.act.slice())(a.kind=='supply'?monthSupply:a.kind=='dispute'?monthDispute:()=>0)(a);legacyMonthly();strain();
 if(ready())refreshOffers()}
bus.on('monthHome',()=>{if(S.path=='fu'||S.path=='wen')monthly()});

// ---------- the panel (Story, then Undertakings) ----------
export function html(esc){const u=U();let h='';
 if(!ready()&&!u.act.length){h+=`<h3>Undertakings beyond your town</h3><p class="hint">When Qingshui is strong enough, the realm will offer you responsibilities beyond it: ${S.path=='fu'?'supply agreements between towns':S.path=='wen'?'county disputes to investigate and judge':'roads to secure (coming soon)'}.</p>`+FOUND.map(f=>`<div class="cr ${f[1]()?'ok':''}">${f[1]()?'&#10003;':'&#9675;'} ${f[0]}</div>`).join('');return h+legacyHTML(esc)}
 if(S.path=='wu'&&!u.act.length)return h+`<h3>Undertakings</h3><p class="hint">Your town is ready. Undertakings for the soldier (securing a road) arrive in the next update.</p>`;
 h+=`<h3>Commitments</h3><div class="row"><span>Undertakings carried</span><span class="${stretched()?'bad':''}">${load()} of ${capacity()} the town can bear</span></div>`+(stretched()?`<p class="bad">Stretched: each month costs ${40*stretched()} cash and mood falls by ${2*stretched()}.</p>`:'')+`<p class="hint">You can lead one in person. Household members lead the rest, and are away while they do.</p>`;
 for(const a of u.act)h+=a.kind=='dispute'?disputeHTML(a,esc):actHTML(a,esc);
 if(u.offers.length){h+='<h3>On offer</h3>';for(const o of u.offers)h+=o.kind=='dispute'?disputeOfferHTML(o,esc):offerHTML(o,esc)}else if(!u.act.length)h+=`<p class="hint">No undertakings on offer right now. New ones come with the season (${mName(u.next)}).</p>`;
 if(u.hist.length)h+='<h3>Past undertakings</h3>'+u.hist.slice(0,5).map(x=>`<div class="row"><span>${esc(x.title)}</span><span class="${x.res=='fulfilled'?'ok':x.res=='failed'?'bad':''}">${x.res}</span></div>`).join('');
 return h+legacyHTML(esc)}
function offerHTML(o,esc){const L=leaders(o.path);const days=o.exp-now();
 return`<div class="card2"><b>${esc(o.title)}</b>${o.follow?' <small class="bad">(follow-up: harder)</small>':''}<p>Supply ${o.lines.map(l=>`<b>${l.q} ${lc(l.g)}</b> a month to ${esc(twOf(l.tw).n)}`).join(', ')}, for ${o.months} months.</p>`+
 `<div class="row"><span>Paid per load</span><span>${Math.round(o.rate*100)}% of the usual price</span></div><div class="row"><span>Bond up front</span><span>${o.bond} cash</span></div><div class="row"><span>Bonus when fulfilled</span><span class="ok">${o.bonus} cash, your bond back</span></div>`+
 `<p class="hint">At stake: three short months in a town and it walks away; deliver less than three quarters overall and the guilds keep most of your bond. Win, and you keep privileges in these towns, an agent and a standing order.${o.w>1?' This one weighs on the town like two.':''} You hold now: ${o.lines.map(l=>`${total(l.g)} ${lc(l.g)}`).join(', ')}.</p>`+
 `<div class="btns">${L.map(l=>`<button class="mini" data-ux="take:${o.id}:${l.id}" ${S.coin<o.bond?'disabled':''}>${l.id=='hero'?'Lead it yourself':'Send '+esc(l.n)+` (${l.lv>=3?'able':l.lv>=1?'learning':'green'})`}</button>`).join(' ')}<button class="mini" data-ux="decline:${o.id}">Decline</button></div><small>The offer stands until ${mName(o.exp)}.${L.length?'':' Nobody is free to lead it.'}</small></div>`}
function actHTML(a,esc){const me=a.lead=='hero';let h=`<div class="card2"><b>${esc(a.title)}</b> <small>month ${a.mo+1} of ${a.months}, led by ${esc(leadName(a))}</small>`;
 h+=`<table><tr><th>Town</th><th>This month</th><th>Road</th></tr>`+a.lines.map((l,i)=>{const tw=twOf(l.tw);if(l.gone)return`<tr><td>${esc(tw.n)}</td><td colspan="2" class="bad">lost</td></tr>`;const q=quota(a,l);
  return`<tr><td>${esc(tw.n)}${l.miss?` <small class="bad">${l.miss} short</small>`:''}</td><td>${Math.max(0,l.got)} of ${q} ${lc(l.g)}<br><small>home stores ${total(l.g)}</small></td><td><button class="mini" data-ux="esc:${a.id}:${i}" title="Change the guard on this road">${ESC[l.esc].n}</button><br><small>risk ${l.risk||'?'}%${l.escPaid?', paid ahead':ESC[l.esc].cost?`, ${ESC[l.esc].cost}/month`:''}</small></td></tr>`}).join('')+'</table>';
 h+=me?`<p class="hint">You lead this in person: carry the goods there on your carts and sell them, or send caravans. Every load sold there counts and earns the contract premium.</p>`:`<p class="hint">${esc(leadName(a))} ships what is owed from your stores at the month's end, keeping <button class="mini" data-ux="res:${a.id}">${a.reserve||10}</button> of each good at home. You can still deliver in person too.</p>`;
 if(a.pending)h+=`<p class="bad">A decision waits in the Chronicle.</p>`;if(a.log.length)h+=`<small>${a.log.slice(0,3).map(esc).join('<br>')}</small>`;return h+'</div>'}
function legacyHTML(esc){const L=U().legacy;if(!L.agents.length&&!L.privs.length&&!L.orders.length&&!(L.offices||[]).length&&!(L.loyal||[]).length)return'';let h='<h3>What your undertakings left behind</h3>';
 h+=(L.offices||[]).map(o=>`<div class="row"><span>${esc(o.n)}</span><span class="ok">+${o.inf} influence/month</span></div>`).join('');
 h+=(L.loyal||[]).length?`<p>Loyal settlements: ${L.loyal.map(id=>esc(twOf(id).n)).join(', ')} (send 3 rice a month each).</p>`:'';
 h+=(L.grudges||[]).filter(g=>!g.done).length?`<p class="bad">Resentful: ${L.grudges.filter(g=>!g.done).map(g=>esc(twOf(g.tw).n)).join(', ')}.</p>`:'';
 if(L.privs.length)h+=`<p>Commercial privileges in ${L.privs.map(id=>esc(twOf(id).n)).join(', ')}.</p>`;
 h+=L.agents.map(a=>`<div class="row"><span>${esc(a.n)}, your agent in ${esc(twOf(a.tw).n)}</span><span class="ok">+${10+a.lv*10}/month</span></div>`).join('');
 h+=L.orders.map((o,i)=>`<div class="row"><span>Standing order: ${o.n} ${lc(o.g)} a month to ${esc(twOf(o.tw).n)}${o.paid?` <small>(${o.paid} paid so far)</small>`:''}</span><span><button class="mini" data-ux="order:${i}">${o.off?'Resume':'Suspend'}</button></span></div>`).join('');return h}

// ---------- clicks ----------
const ESCK=Object.keys(ESC);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ux]');if(!b)return;const ui=window.ui;const[k,x,y,z]=b.dataset.ux.split(':');let msg='';
 if(k=='open'){if(ui){ui.close();ui.tab='story';ui.sub='und';ui.refresh()}return}
 if(k=='take')msg=take(+x,y);else if(k=='decline')msg=decline(+x);
 else if(k=='esc'){const a=U().act.find(q=>q.id==+x),l=a&&a.lines[+y];if(l){l.esc=ESCK[(ESCK.indexOf(l.esc)+1)%ESCK.length];l.escPaid=0;msg=`${twOf(l.tw).n} road: ${ESC[l.esc].n.toLowerCase()}${ESC[l.esc].cost?`, ${ESC[l.esc].cost} cash a month`:''}.`}}
 else if(k=='res'){const a=U().act.find(q=>q.id==+x);if(a){const R=[0,5,10,20,40];a.reserve=R[(R.indexOf(a.reserve==null?10:a.reserve)+1)%R.length];msg=`Keep ${a.reserve} of each contracted good at home.`}}
 else if(k=='order'){const o=U().legacy.orders[+x];if(o){o.off=!o.off;msg=o.off?'Standing order suspended.':'Standing order resumed.'}}
 else if(k=='inq')msg=inquire(+x,y);else if(k=='neg')msg=negotiate(+x,y);else if(k=='judge'){const t=judge(+x,y);if(ui&&t)ui.modal(t+'<button class="btn red" data-close>Continue</button>');save();ui&&ui.refresh();return}
 else if(k=='gr'){const t=grudgeAnswer(+x,y);if(ui)ui.modal(`<p>${t}</p><button class="btn" data-close>Good</button>`);save();ui&&ui.refresh();return}
 else if(k=='ev'){const t=answer(+x,+y,z);if(ui){ui.modal(`<p>${t}</p><button class="btn" data-close>Good</button>`)}save();ui&&ui.refresh();return}
 save();if(ui){if(msg)ui.toast(msg);ui.refresh()}});

// ---------- scholar: a dispute between two settlements, investigated, negotiated and judged ----------
// The truth (which side is at fault, or both) is hidden. Inquiries turn up clues: the site itself, each side's
// elders, the old register. Negotiation trades concessions; the judgement makes one side loyal and often the
// other resentful. Judge rightly and the court gives you jurisdiction; judge wrongly and it remembers.
const DK={
 water:{t:(A,B)=>`Water rights between ${A} and ${B}`,d:(A,B)=>`${A} and ${B} draw their paddy water from one channel. This dry spring each says the other is stealing it, and men with hoes have already met on the dike.`,
  site:{A:(A,B)=>`The intake above ${A} has been cut a foot wider, with fresh spoil on ${A}'s bank.`,B:(A,B)=>`${B} has dammed the lower ditch with straw and stone, backing water onto its own fields.`,both:(A,B)=>`Both banks are cut: ${A} has widened its intake and ${B} has dammed the outlet.`},
  eld:{self:(X,Y)=>`The elders of ${X} show you dry seedbeds and swear ${Y} is to blame.`,slip:(X,Y)=>`One old man of ${X} lets slip that their landlord "improved" the intake last spring.`,both:(X,Y)=>`An elder of ${X} shrugs: "Everyone takes a little in a dry year."`},
  reg:{A:(A,B)=>`The register of 1086 gives ${A} six parts of water and ${B} four, but ${A}'s figure has been scraped and rewritten as eight.`,B:(A,B)=>`The register gives ${A} six parts and ${B} four. ${B}'s headman has been selling water he never had to upstream farms.`,both:(A,B)=>`The register is clean: six parts to ${A}, four to ${B}. Both have been taking more than their share.`}},
 land:{t:(A,B)=>`The reclaimed marsh between ${A} and ${B}`,d:(A,B)=>`New dikes have turned a reed marsh between ${A} and ${B} into rich fields. Both claim them, and the harvest is rotting while they argue.`,
  site:{A:(A,B)=>`The boundary stones on the marsh have been dug up and reset well over on ${B}'s side, by men from ${A}.`,B:(A,B)=>`${B} built its dike across a stretch ${A} had already drained and planted.`,both:(A,B)=>`Both villages have moved the stones, each a little at a time.`},
  eld:{self:(X,Y)=>`The elders of ${X} say their grandfathers cut reeds there, and ${Y} never did.`,slip:(X,Y)=>`A boy of ${X} points out where "the men moved the stones at night".`,both:(X,Y)=>`A woman of ${X} laughs: "Of course we moved them. So did they."`},
  reg:{A:(A,B)=>`The land register shows the marsh split down the old creek. ${A}'s copy of the map has been redrawn.`,B:(A,B)=>`The register shows ${A} paid the reclamation tax for the disputed fields. ${B} never paid a cash.`,both:(A,B)=>`The register says the marsh belonged to the state. Both villages simply took it.`}},
 relief:{t:(A,B)=>`Missing relief grain at ${A} and ${B}`,d:(A,B)=>`Relief grain sent after last year's flood never reached the hungry of ${A} and ${B}. Each blames the other's granary, and the court wants to know where it went.`,
  site:{A:(A,B)=>`The relief sacks are found in a barn belonging to ${A}'s granary keeper, re-stamped for sale.`,B:(A,B)=>`The boatmen say they unloaded the full count at ${B}, whose keeper signed for half.`,both:(A,B)=>`Both granaries are short, and both keepers have new roofs.`},
  eld:{self:(X,Y)=>`The elders of ${X} say they saw no grain at all, and point at ${Y}.`,slip:(X,Y)=>`A widow of ${X} says the keeper sold her "relief rice" at the full price.`,both:(X,Y)=>`An elder of ${X} sighs: "Both keepers are cousins of the county clerk."`},
  reg:{A:(A,B)=>`The county ledger shows ${A}'s keeper signed for the grain twice under two names.`,B:(A,B)=>`The ledger shows ${B} received the grain in full. Its keeper's receipt is a forgery.`,both:(A,B)=>`The ledger is clean. The grain vanished after both keepers signed for it.`}}};
const INQ={site:'Inspect the disputed ground',eA:'Hear the elders of',eB:'Hear the elders of',reg:'Search the county register'};
function disputeOffer(variant,tier){const live=TOWNS.filter(t=>!t.home&&!t.jin&&!t.frontier&&dist(t)<22+tier*8);const pairs=[];
 for(const a of live)for(const b of live)if(a.id<b.id&&Math.hypot(a.x-b.x,a.y-b.y)<9)pairs.push([a,b,(a.tier?0:1)+(b.tier?0:1)+Math.random()]);if(!pairs.length)return null;
 pairs.sort((x,y)=>x[2]-y[2]);const[A,B]=pairs[Math.floor(Math.random()*Math.min(4,pairs.length))];const truth=R(['A','B','both']);
 const K=DK[variant];const office=tier?R(['Prefectural judge','Circuit intendant','Fiscal commissioner']):R(['Assistant magistrate','Circuit judge','Supervisor of the county']);
 return{kind:'dispute',path:'wen',variant,tier,A:A.id,B:B.id,truth,title:(tier?'Prefecture case: ':'')+K.t(A.n,B.n),months:4+(tier?0:1),office,inf:2+tier,clues:{},sA:0,sB:0,neg:[],w:1,bond:0,
  wages:15+tier*10}}
function disputeOfferHTML(o,esc){const K=DK[o.variant],A=twOf(o.A).n,B=twOf(o.B).n,L=leaders(o.path);
 return`<div class="card2"><b>${esc(o.title)}</b>${o.follow?' <small class="bad">(follow-up: harder)</small>':''}<p>${esc(K.d(A,B))}</p>`+
 `<div class="row"><span>Time the court allows</span><span>${o.months} months</span></div><div class="row"><span>Clerks and travel</span><span>${o.wages} cash a month</span></div><div class="row"><span>If you judge rightly</span><span class="ok">appointed ${esc(o.office)} (+${o.inf} influence a month)</span></div>`+
 `<p class="hint">At stake: the side you rule against may resent you for years, and a wrong judgement costs court favour. Inquiries are marked on your realm map; a deputy can make them for you, but less surely.</p>`+
 `<div class="btns">${L.map(l=>`<button class="mini" data-ux="take:${o.id}:${l.id}">${l.id=='hero'?'Take the case yourself':'Send '+esc(l.n)+` (${l.lv>=3?'able':l.lv>=1?'learning':'green'})`}</button>`).join(' ')}<button class="mini" data-ux="decline:${o.id}">Decline</button></div><small>The offer stands until ${mName(o.exp)}.</small></div>`}
const SPOT=(x0,y0)=>{for(let r=0;r<5;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=x0+dx,y=y0+dy,c=rat(x,y);if(c&&!c.town&&!c.lair&&passable(x,y)&&!(S.leads||[]).some(l=>l.x==x&&l.y==y))return[x,y]}return null};
function placeLeads(a){S.leads=S.leads||[];const A=twOf(a.A),B=twOf(a.B);const mid=SPOT(Math.round((A.x+B.x)/2),Math.round((A.y+B.y)/2));
 const put=(q,p,title)=>{if(!p)return;S.leads.push({kind:'und',und:a.id,q,x:p[0],y:p[1],id:(S.lid=(S.lid||0)+1),exp:now()+99,title})};
 put('site',mid,`${a.title}: the disputed ground`);put('eA',SPOT(...(A.gate||[A.x,A.y+1])),`${a.title}: the elders of ${A.n}`);put('eB',SPOT(...(B.gate||[B.x,B.y+1])),`${a.title}: the elders of ${B.n}`);bus.emit('leads')}
function dropLeads(a,q){S.leads=(S.leads||[]).filter(l=>!(l.kind=='und'&&l.und==a.id&&(!q||l.q==q)));bus.emit('leads')}
// what each inquiry reveals; a green deputy can be fooled
function clue(a,q,by){const K=DK[a.variant],A=twOf(a.A).n,B=twOf(a.B).n;let t=a.truth;const fooled=by!='hero'&&Math.random()<.35-leadLv(a)*.08;if(fooled)t=R(['A','B','both'].filter(x=>x!=a.truth));
 let txt;if(q=='site')txt=K.site[t](A,B);else if(q=='reg')txt=K.reg[t](A,B);else{const mine=q=='eA'?'A':'B';const X=mine=='A'?A:B,Y=mine=='A'?B:A;txt=K.eld.self(X,Y)+' '+(t==mine?K.eld.slip(X,Y):t=='both'?K.eld.both(X,Y):'Their story holds together.')}
 a.clues[q]={txt,by,t};return txt}
export function inquire(aid,q){const a=U().act.find(x=>x.id==aid);if(!a||a.kind!='dispute'||a.clues[q])return'';if(q!='reg')return'';
 if(S.visiting)return'The register is kept in your own yamen. Go home first.';const bk=total('books')>=2;if(!bk&&S.coin<80)return'Copying the old registers needs 2 books or 80 cash for clerks.';
 if(bk)takeGood('books',2,false,'County register');else S.coin-=80;const t=clue(a,'reg','hero');a.log.unshift('The register: '+t);return'The clerks find the old register.'}
bus.on('lead',l=>{if(l.kind!='und')return;const a=U().act.find(x=>x.id==l.und);dropLeads({id:l.und},l.q);if(!a||a.clues[l.q])return;const t=clue(a,l.q,'hero');a.log.unshift(t);S.inf=(S.inf||0)+1;
 bus.emit('modal',`<h2>${l.q=='site'?'The disputed ground':'The elders speak'}</h2><p>${t}</p><p class="hint">Written into your case notes (Story, then Undertakings).</p><button class="btn red" data-close>Ride on</button>`)});
const suspect=a=>{const c={A:0,B:0};for(const q in a.clues){const t=a.clues[q].t;if(t!='both')c[t]++}return c.B>c.A?'B':'A'};
const NEG={labour:{n:a=>`${twOf(suspect(a)=='B'?a.B:a.A).n}, which the evidence points to, gives labour to repair the works`,need:a=>Object.keys(a.clues).length>=1,fx:a=>{const g=suspect(a)=='B'?'sB':'sA';a[g]-=1;a[g=='sA'?'sB':'sA']+=1;a.repaired=1}},
 rota:{n:()=>'A fixed rota, agreed before witnesses',need:a=>!!a.clues.site,fx:a=>{a.sA+=.5;a.sB+=.5}},
 comp:{n:()=>'The treasury compensates the loser (150 cash)',need:()=>S.coin>=150,fx:a=>{S.coin-=150;a.comp=1}},
 punish:{n:()=>'Punish whoever the register names',need:a=>!!a.clues.reg,fx:a=>{const t=a.clues.reg.t;if(t=='A')a.sA-=1,a.sB+=1;else if(t=='B')a.sB-=1,a.sA+=1;else a.sA-=.5,a.sB-=.5;S.rep.court=Math.min(100,S.rep.court+3)}}};
export function negotiate(aid,k){const a=U().act.find(x=>x.id==aid);if(!a||a.neg.includes(k)||a.neg.length>=2||!NEG[k].need(a))return'';NEG[k].fx(a);a.neg.push(k);const t='Agreed: '+NEG[k].n(a)+'.';a.log.unshift(t);return t}
export function judge(aid,v,auto){const a=U().act.find(x=>x.id==aid);if(!a||a.kind!='dispute')return'';const A=twOf(a.A),B=twOf(a.B);
 if(v=='split'&&!a.clues.reg&&!auto)return'';const right=v=='A'&&a.truth=='B'||v=='B'&&a.truth=='A'||v=='split'&&a.truth=='both';
 if(v=='A'){a.sA+=3;a.sB-=3}else if(v=='B'){a.sB+=3;a.sA-=3}else{a.sA-=.5;a.sB-=.5}
 if(a.comp){if(v=='A')a.sB+=1.5;else if(v=='B')a.sA+=1.5;else{a.sA+=.75;a.sB+=.75}}if(a.repaired){a.sA+=.5;a.sB+=.5}
 const u=U(),L=u.legacy;L.offices=L.offices||[];L.loyal=L.loyal||[];L.grudges=L.grudges||[];u.act=u.act.filter(x=>x!==a);dropLeads(a);const m=a.lead!='hero'&&member(a.lead);if(m)delete m.away;
 S.cases=(S.cases||0)+1;const gain=[],after=[];
 for(const[tw,sc]of[[A,a.sA],[B,a.sB]]){if(sc>=2){if(!L.loyal.includes(tw.id))L.loyal.push(tw.id);gain.push(`${tw.n} is loyal to you and sends rice to Qingshui each month`)}else if(sc<=-2){L.grudges.push({tw:tw.id,at:now()+1+Math.floor(Math.random()*2),case:a.title});after.push(`${tw.n} resents the judgement and will not let it rest`)}}
 let h;if(right){S.judged=(S.judged||0)+1;S.rep.court=Math.min(100,S.rep.court+8);S.inf=(S.inf||0)+6+a.tier*4;u.tier.wen=(u.tier.wen||0)+1;L.offices.push({n:`${a.office} (${A.n} and ${B.n})`,inf:a.inf});gain.unshift(`you are appointed ${a.office}, with jurisdiction over ${A.n} and ${B.n}`);
  const f=disputeOffer(R(['water','land','relief']),u.tier.wen);if(f){f.id=++u.seq;f.exp=now()+3;f.special=1;f.follow=1;f.months=Math.max(3,f.months-1);u.offers.push(f);after.push(`the prefecture has sent you a harder case, ${f.title.replace('Prefecture case: ','').replace(/^./,c=>c.toLowerCase())} (under Undertakings)`)}
  h=`<h2>Judgement: ${a.title}</h2><p>${auto?esc0(auto)+' ':''}The ruling fits the facts. ${a.truth=='both'?'Both sides were at fault, and both are bound by it.':`${(a.truth=='A'?A:B).n} was at fault.`} Court favour +8.</p>`;u.hist.unshift({t:now(),title:a.title,res:'fulfilled',gain})}
 else{S.rep.court=Math.max(0,S.rep.court-8);h=`<h2>Judgement: ${a.title}</h2><p>${auto?esc0(auto)+' ':''}Word reaches the court that the ruling was wrong: ${a.truth=='both'?'both sides were at fault':`${(a.truth=='A'?A:B).n} was at fault all along`}. Court favour -8.</p>`;u.hist.unshift({t:now(),title:a.title,res:'failed'})}
 log(`You ruled on the ${a.title.toLowerCase()}: ${right?'rightly':'wrongly'}.`);
 if(a.bribed&&(v=='A'&&a.bribed==a.A||v=='B'&&a.bribed==a.B)&&Math.random()<(right?.25:.6)){S.rep.court=Math.max(0,S.rep.court-10);after.push('the gift you accepted from the winning side has become known: court favour -10')}
 return h+(gain.length?`<p class="ok"><b>What it leaves behind:</b> ${gain.join('; ')}.</p>`:'')+(after.length?`<p><b>What follows:</b> ${after.join('; ')}.</p>`:'')}
const esc0=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
// complications while the case is open
const DEV={
 bribe:{make:a=>{const X=twOf(R([a.A,a.B]));a.bx=X.id;return{title:`A gift from ${X.n}`,text:`A landlord of ${X.n} sends a lacquered box to your yamen: 200 cash "for your consideration of the case".`,ch:[['Accept it quietly','take'],['Send it back','back'],['Report it to the court','report']]}},
  fx:{take:a=>{S.coin+=200;a.bribed=a.bx;return'You keep the box. If you rule for them, people will talk.'},back:a=>{if(a.bx==a.A)a.sA-=.5;else a.sB-=.5;return'You send it back unopened. The landlord is offended.'},
   report:a=>{S.rep.court=Math.min(100,S.rep.court+4);if(a.bx==a.A)a.sA-=1;else a.sB-=1;return'The court praises your honesty. The landlord will not forgive it.'}},def:'back'},
 court:{make:a=>({title:'The court wants an answer',text:`An envoy from the Ministry of Justice says the ${a.title.toLowerCase()} has dragged on. They want a judgement a month sooner.`,ch:[['Agree to the shorter time','yes'],['Ask for the full time (influence -5)','no']]}),
  fx:{yes:a=>{a.months=Math.max(a.mo+1,a.months-1);return`You promise a judgement by the end of ${mName(a.start+a.months-1)}.`},no:a=>{S.inf=Math.max(0,(S.inf||0)-5);return'You spend influence to keep the full time.'}},def:'yes'},
 unrest:{make:a=>{const X=twOf(R([a.A,a.B]));a.ux=X.id;return{title:`Unrest in ${X.n}`,text:`Young men of ${X.n} threaten to break the works and take what they say is theirs.`,ch:[['Send yamen soldiers to keep the peace (needs 3)','men'],['Promise them a quick hearing','calm'],['Let them shout','none']]}},
  fx:{men:a=>{if((S.party.yamen||0)<3)return DEV.unrest.fx.none(a);if(Math.random()<.2)S.party.yamen--;return'Your soldiers stand on the dike. Nothing is broken.'},calm:a=>{a.months=Math.max(a.mo+1,a.months-1);return'They go home, waiting for your word. The court will expect it sooner.'},
   none:a=>{a.sA-=.5;a.sB-=.5;a.broken=1;return'They break the works in the night. Both villages lose a season, and both blame you.'}},def:'calm'},
 witness:{make:a=>({title:'A witness goes missing',text:`A boatman who saw everything has vanished from ${twOf(R([a.A,a.B])).n}. Someone does not want him to talk.`,ch:[['Send men to find him (60 cash)','find'],['Let it go','drop']]}),
  fx:{find:a=>{if(S.coin<60)return DEV.witness.fx.drop(a);S.coin-=60;const q=['site','eA','eB'].find(q=>!a.clues[q]);if(q){dropLeads(a,q);return'He is found hiding upriver. '+clue(a,q,'hero')}return'He is found, but adds nothing new.'},drop:a=>'You let it go.'},def:'drop'}};
function complicateDispute(a){const ks=Object.keys(DEV).filter(k=>!a.events.includes(k));if(!ks.length)return;const k=R(ks),e=DEV[k].make(a);const ev={k,id:++U().seq,t:now()};a.events.push(k);a.pending=ev;
 ev.story=ST.post(e.title,`<h2>${e.title}</h2><p>${e.text}</p><p class="hint">${a.title}. If you do not answer by the month's end, ${a.lead=='hero'?'the default is taken':leadName(a)+' decides'}.</p>`+e.ch.map(([n,v])=>`<button class="btn red" data-fx="ux" data-ux="ev:${a.id}:${ev.id}:${v}">${n}</button>`).join(' ')).id}
function monthDispute(a){if(a.pending){const ev=a.pending;a.pending=null;const t=DEV[ev.k].fx[DEV[ev.k].def](a);a.log.unshift((a.lead=='hero'?'Unanswered: ':leadName(a)+' decided: ')+t);if(ev.story)ST.answered(ev.story)}
 const w=a.wages;S.coin-=Math.min(Math.max(0,S.coin),w);
 if(a.lead!='hero'){const left=['site','eA','eB','reg'].filter(q=>!a.clues[q]);if(left.length&&Math.random()<.55+leadLv(a)*.12){const q=left[0];dropLeads(a,q);a.log.unshift(`${leadName(a)} writes: `+clue(a,q,'deputy'))}}
 a.mo++;if(a.mo>=a.months){// out of time: a deputy judges on the evidence, otherwise the court takes the case away
  if(a.lead!='hero'){const v=guess(a);ST.post('Judgement: '+a.title,judge(a.id,v,`Out of time, ${leadName(a)} gave judgement for ${v=='split'?'both sides by the register':twOf(v=='A'?a.A:a.B).n}.`)+'<button class="btn red" data-close>Continue</button>')}
  else{const u=U();u.act=u.act.filter(x=>x!==a);dropLeads(a);S.rep.court=Math.max(0,S.rep.court-10);u.hist.unshift({t:now(),title:a.title,res:'failed'});ST.post(a.title+': taken from you','<h2>The court takes the case</h2><p>You gave no judgement in the time allowed. The case passes to another official, and the court marks you down as slow. Court favour -10.</p><button class="btn red" data-close>Continue</button>')}return}
 if(Math.random()<.6||a.mo==1&&!a.events.length)complicateDispute(a)}
// what the evidence points to (a deputy rules on this)
function guess(a){const c={A:0,B:0,both:0};for(const q in a.clues)c[a.clues[q].t]++;const best=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];if(!best[1])return R(['A','B']);return best[0]=='A'?'B':best[0]=='B'?'A':'split'}
function disputeHTML(a,esc){const A=twOf(a.A).n,B=twOf(a.B).n,left=a.start+a.months-1;let h=`<div class="card2"><b>${esc(a.title)}</b> <small>month ${a.mo+1} of ${a.months} (judgement due by the end of ${mName(left)}), led by ${esc(leadName(a))}</small>`;
 h+='<h4>Inquiries</h4>'+['site','eA','eB','reg'].map(q=>{const c=a.clues[q];const nm=q=='eA'?INQ.eA+' '+A:q=='eB'?INQ.eB+' '+B:INQ[q];
  return`<div class="cr ${c?'ok':''}">${c?'&#10003;':'&#9675;'} <b>${esc(nm)}</b>${c?`<br><small>${esc(c.txt)}${c.by=='deputy'?' (your deputy\'s report)':''}</small>`:q=='reg'?` <button class="mini" data-ux="inq:${a.id}:reg">Search it (2 books or 80 cash)</button>`:' <small>marked on your realm map</small>'}</div>`}).join('');
 h+=`<h4>Negotiation <small>(up to two terms)</small></h4>`+Object.entries(NEG).map(([k,n])=>a.neg.includes(k)?`<div class="cr ok">&#10003; ${esc(n.n(a))}</div>`:`<button class="mini" data-ux="neg:${a.id}:${k}" ${a.neg.length>=2||!n.need(a)?'disabled':''}>${esc(n.n(a))}</button> `).join('');
 h+=`<div class="row"><span>Mood in ${esc(A)}</span><span>${mood(a.sA)}</span></div><div class="row"><span>Mood in ${esc(B)}</span><span>${mood(a.sB)}</span></div>`;
 h+=`<h4>Judgement</h4><div class="btns"><button class="mini" data-ux="judge:${a.id}:A">For ${esc(A)}</button><button class="mini" data-ux="judge:${a.id}:B">For ${esc(B)}</button><button class="mini" data-ux="judge:${a.id}:split" ${a.clues.reg?'':'disabled title="Needs the register"'}>Split by the register</button></div><p class="hint">Rule for the side that was wronged; split if both were at fault. The side you rule against may resent it.</p>`;
 if(a.pending)h+=`<p class="bad">A decision waits in the Chronicle.</p>`;return h+'</div>'}
const mood=v=>v>=2?'<span class="ok">grateful</span>':v>=.5?'hopeful':v>-.5?'waiting':v>-2?'uneasy':'<span class="bad">angry</span>';
// grudges: a settlement you ruled against petitions, refuses labour, or stirs trouble until you deal with it
function grudges(){const L=U().legacy;for(const g of L.grudges||[]){if(g.done||g.asked||now()<g.at)continue;g.asked=1;const tw=twOf(g.tw);g.id=++U().seq;
 ST.post(`${tw.n} petitions against you`,`<h2>${tw.n} petitions against you</h2><p>Still bitter over the ${esc0(g.case.toLowerCase())}, the people of ${tw.n} have sent a petition to the prefecture accusing you of partiality, and refuse corvée labour.</p><button class="btn red" data-fx="ux" data-ux="gr:${g.id}:pay">Repair relations (150 cash, a feast and a new well)</button> <button class="btn red" data-fx="ux" data-ux="gr:${g.id}:firm">Stand firm</button>`)}}
export function grudgeAnswer(id,v){const g=(U().legacy.grudges||[]).find(x=>x.id==id);if(!g||g.done)return'That is settled.';g.done=1;const tw=twOf(g.tw);
 if(v=='pay'&&S.coin>=150){S.coin-=150;S.rep.people=Math.min(100,S.rep.people+2);return`The well is dug and the feast eaten. ${tw.n} lets the matter drop.`}S.rep.court=Math.max(0,S.rep.court-3);S.happy=Math.max(0,S.happy-2);return`You stand firm. The petition costs you a little court favour, and ${tw.n} stays sullen.`}
