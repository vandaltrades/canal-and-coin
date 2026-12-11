// undertake.js: regional undertakings (Alvin, Dec 11). A developed town is the foundation for responsibilities
// beyond it. Every few months the realm offers two or three undertakings with clear stakes. Declining is fine.
// Each one needs someone to lead it: you in person (only one at a time) or a member of your household, who is away
// while they do it. Taking several stretches the treasury, the stores and the town's patience.
// Success leaves something lasting behind (an agent, a privilege, a standing order) and a harder follow-up.
// Stage 1: the merchant's supply agreement between three towns.
import {S,bus,log,save} from './state.js';
import {TOWNS,GN,BASE} from './data.js';
import {pop,total,takeGood,count} from './town.js';
import {priceAt} from './realm.js';
import * as CV from './convoy.js';
import * as MK from './market.js';
import * as PA from './pacts.js';
import * as HH from './household.js';
import * as ST from './story.js';

const now=()=>S.y*12+S.m;
const MON=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];
const mName=t=>`the ${MON[((t%12)+12)%12]} month`;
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
const offerFor={fu:v=>supplyOffer(v,U().tier.fu||0)};
const VARIANTS={fu:['std','grain','big']};

// new offers each season (or when the board is empty), two or three of them, gone after two months
export function refreshOffers(force){const u=U();if(!force&&now()<u.next)return;u.next=now()+3;u.offers=u.offers.filter(o=>o.exp>now()&&o.special);
 const gen=offerFor[S.path];if(!gen)return;const vs=VARIANTS[S.path].slice().sort(()=>Math.random()-.5).slice(0,2+(Math.random()<.5?1:0));
 for(const v of vs){const o=gen(v);if(o){o.id=++u.seq;o.exp=now()+2;u.offers.push(o)}}
 if(u.offers.length)ST.post('Undertakings offered',`<h2>The realm asks more of you</h2><p>Word of your town has spread. ${u.offers.length} undertakings are on offer beyond Qingshui. Each needs someone to lead it, and each will draw on your treasury and stores. You may decline any of them.</p><p class="hint">See them under Story, then Undertakings.</p><button class="btn red" data-ux="open">See the offers</button> <button class="btn" data-close>Later</button>`,{noAsk:1})}
export function decline(id){const u=U();const o=u.offers.find(x=>x.id==id);if(!o)return'';u.offers=u.offers.filter(x=>x!==o);u.hist.unshift({t:now(),title:o.title,res:'declined'});log(`You declined: ${o.title.toLowerCase()}.`);return'Declined. No one holds it against you.'}
export function take(id,lead){const u=U();const o=u.offers.find(x=>x.id==id);if(!o)return'That offer has gone.';if(S.visiting)return'Go home first: the agreement is signed in Qingshui.';
 if(lead=='hero'&&heroBusy())return'You already lead an undertaking in person. Choose someone from your household.';
 const m=lead=='hero'?null:member(lead);if(lead!='hero'&&(!m||m.away))return'They are not free.';
 if(S.coin<o.bond)return`You need ${o.bond} cash for the bond.`;S.coin-=o.bond;
 u.offers=u.offers.filter(x=>x!==o);const a={...o,lead,start:now(),mo:0,events:[],log:[]};if(m)m.away=a.id;u.act.push(a);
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
export function answer(aid,eid,v){const a=U().act.find(x=>x.id==aid);if(!a||!a.pending||a.pending.id!=eid)return'That has already been settled.';const ev=a.pending;if(!EV[ev.k].fx[v])v=EV[ev.k].def;a.pending=null;const l=a.lines[ev.li];
 const t=EV[ev.k].fx[v](a,l);a.log.unshift(t);if(ev.story)ST.answered(ev.story);return t}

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
 for(const a of L.agents)S.coin+=10+a.lv*10}

// the strain of carrying more than the town can bear
function strain(){const s=stretched();if(!s)return;S.happy=Math.max(0,S.happy-2*s);const c=40*s;S.coin-=Math.min(Math.max(0,S.coin),c);log(`Qingshui strains under ${load()} undertakings: clerks, carters and wages cost ${c} cash and the town's mood falls.`)}

export function monthly(){const u=U();u.offers=u.offers.filter(o=>o.exp>now());for(const a of u.act.slice())if(a.kind=='supply')monthSupply(a);legacyMonthly();strain();
 if(ready())refreshOffers()}
bus.on('monthHome',()=>{if(S.path=='fu')monthly()});

// ---------- the panel (Story, then Undertakings) ----------
export function html(esc){const u=U();let h='';
 if(!ready()&&!u.act.length){h+=`<h3>Undertakings beyond your town</h3><p class="hint">When Qingshui is strong enough, the realm will offer you responsibilities beyond it: ${S.path=='fu'?'supply agreements between towns':S.path=='wen'?'county disputes to judge (coming soon)':'roads to secure (coming soon)'}.</p>`+FOUND.map(f=>`<div class="cr ${f[1]()?'ok':''}">${f[1]()?'&#10003;':'&#9675;'} ${f[0]}</div>`).join('');return h+legacyHTML(esc)}
 if(S.path!='fu'&&!u.act.length)return h+`<h3>Undertakings</h3><p class="hint">Your town is ready. Undertakings for the ${S.path=='wen'?'scholar (a county dispute)':'soldier (securing a road)'} arrive in the next update.</p>`;
 h+=`<h3>Commitments</h3><div class="row"><span>Undertakings carried</span><span class="${stretched()?'bad':''}">${load()} of ${capacity()} the town can bear</span></div>`+(stretched()?`<p class="bad">Stretched: each month costs ${40*stretched()} cash and mood falls by ${2*stretched()}.</p>`:'')+`<p class="hint">You can lead one in person. Household members lead the rest, and are away while they do.</p>`;
 for(const a of u.act)h+=actHTML(a,esc);
 if(u.offers.length){h+='<h3>On offer</h3>';for(const o of u.offers)h+=offerHTML(o,esc)}else if(!u.act.length)h+=`<p class="hint">No undertakings on offer right now. New ones come with the season (${mName(u.next)}).</p>`;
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
function legacyHTML(esc){const L=U().legacy;if(!L.agents.length&&!L.privs.length&&!L.orders.length)return'';let h='<h3>What your undertakings left behind</h3>';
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
 else if(k=='ev'){const t=answer(+x,+y,z);if(ui){ui.modal(`<p>${t}</p><button class="btn" data-close>Good</button>`)}save();ui&&ui.refresh();return}
 save();if(ui){if(msg)ui.toast(msg);ui.refresh()}});
