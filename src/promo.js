// promo.js (v1.07, Alvin's playtest): an appointment must change what you can do, not only your purse.
// Each promotion grants something at once and puts the next ambition in front of you, shown with the promotion.
//  Merchant: a full contract where you held a limited one, and a larger order (then a great undertaking).
//  Soldier:  a commission of men under your banner and a command: clear a named lair for a bounty.
//  Scholar:  a consequential case in the yamen whose verdict changes people's lives (and wider powers).
import {S,bus,log} from './state.js';
import {TOWNS,LAIRS,GN,qty} from './data.js';
import * as PA from './pacts.js';
import * as VE from './venture.js';
import * as CT from './carts.js';
import * as YMD from './yamen.js';

const near=(L,o)=>{const h=o||(S.hero&&S.hero.rx!=null?{x:S.hero.rx,y:S.hero.ry}:TOWNS.find(t=>t.home));return L.sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))};
const home=()=>TOWNS.find(t=>t.home);
const bigOrder=(mul,months)=>{const o=VE.nextOrder(S.deal&&!S.deal.done?S.deal:null);if(!o)return null;o.n=Math.min(Math.max(o.n*mul,20),80);o.est=(o.sell-o.buy)*o.n;o.bonus=Math.round(o.bonus*mul*1.5/10)*10;o.due=S.y*12+S.m+months;o.big=1;return o};
const orderTxt=o=>{const to=TOWNS.find(t=>t.id==o.to),fr=TOWNS.find(t=>t.id==o.from);return`<b>${qty(o.n,o.g)}</b> from ${fr.n} to ${to.n} (about ${o.est} cash on the cargo, plus a <b>${o.bonus} cash</b> bonus)`};

function merchant(r){const out=[];
 if(r==1){const lim=near(TOWNS.filter(t=>PA.limited(t.id)),home())[0];if(lim){delete S.pacts[lim.id].goods;out.push(`<b>Full contract in ${lim.n}.</b> The guild there now lets your carts deal in every good, not only the few on your old licence.`)}
  if(!S.deal||S.deal.done){const o=bigOrder(2,5);if(o){S.deal=o;out.push(`<b>A larger order:</b> ${orderTxt(o)}.`)}}}
 else if(r==2){S.carts=CT.carts()+1;out.push('<b>One more cart</b> from the guild\'s own yard (+20 loads).');const o=bigOrder(3,6);if(o){if(S.deal&&!S.deal.done)out.push(`<b>A great undertaking:</b> once your present order is filled, the guild will put ${o.n} loads through your hands.`);else{S.deal=o;out.push(`<b>A great undertaking for the guild:</b> ${orderTxt(o)}.`)}}
  out.push('As guild head, <b>army contracts</b> in garrison towns and <b>patron dinners</b> are open to you everywhere you trade.')}
 else if(r==3){for(const id of['quanzhou','mingzhou']){const t=TOWNS.find(x=>x.id==id);if(t&&!t.jin){S.pacts[id]={y:S.y,m:S.m}}}out.push('<b>Sea-trade charters</b> in Quanzhou and Mingzhou: full contracts with the great ports. A trade office at home sends junks to the southern seas.')}
 else{for(const t of TOWNS)if(!t.home&&!t.jin&&PA.limited(t.id))delete S.pacts[t.id].goods;out.push('<b>Every limited contract becomes a full one.</b> No guild in the realm refuses your carts.')}
 return out}
function soldier(r){const out=[];const P=S.party;const men={1:10,2:20,3:40,4:80}[r]||10;
 if(r==1){P.yamen=(P.yamen||0)+men;out.push(`<b>A commission:</b> ${men} yamen soldiers are posted to you as your own command.`)}
 else{P.army=(P.army||0)+men;out.push(`<b>${men} men of the regular army</b> march under your banner${r==2?'. From now on you may levy an army of your own':''}.`)}
 const open=LAIRS.filter(l=>!(S.lairs||{})[l.id]),fair=open.filter(l=>l.str<=60+r*60);const L=near(fair.length?fair:open)[0];/* v2.00: a command you can carry out, not simply the nearest */if(L){const cash=150+r*150;S.commission={lair:L.id,cash,y:S.y};out.push(`<b>Your first command:</b> the court orders you to clear <b>${L.n}</b>. Bounty on success: <b>${cash} cash</b> and merit.`)}
 return out}
function scholar(r){const out=[];

 // v1.18: the governor already has cases on the desk, so the great case is put on top of the pile at once
 if(r==1){S.bigCase=1;S.case=null;YMD.newCase();out.push('<b>A consequential case</b> waits in your yamen: the dyke funds of Willow Bend. Forty households lost their fields when the dyke failed. Your verdict decides who rebuilds it and who gets their land back.')}
 else if(r==2){S.bigCase=2;S.case=null;YMD.newCase();S.inf=(S.inf||0)+10;out.push('<b>The intendant\'s seal.</b> Influence +10. A case from the whole circuit is sent up to you: the salt quota of the coastal villages.')}
 else{S.inf=(S.inf||0)+20;S.rep.court=Math.min(100,S.rep.court+5);out.push('<b>A seat at court.</b> Influence +20, court favour +5. Your memorials now go straight to the ministers.')}
 return out}
export function grant(path,rank){try{return(path=='fu'?merchant:path=='wu'?soldier:scholar)(rank)}catch(e){console.warn('promo',e);return[]}}
// a soldier's command pays out when the named lair falls
bus.on('lairCleared',()=>{const c=S.commission;if(!c||!(S.lairs||{})[c.lair])return;S.coin+=c.cash;S.merit=(S.merit||0)+5;S.commission=null;const L=LAIRS.find(l=>l.id==c.lair);log(`Command fulfilled: ${L.n} cleared. The court pays the ${c.cash} cash bounty.`);
 bus.emit('promoNews',`<h2>Command fulfilled</h2><p>${L.n} is cleared, as the court ordered. The bounty of <b>${c.cash} cash</b> and 5 merit are yours.</p><button class="btn red" data-close>Continue</button>`)});
export function commissionLine(){const c=S.commission;if(!c)return'';const L=LAIRS.find(l=>l.id==c.lair);return L?`Command: clear ${L.n} (bounty ${c.cash})`:''}
