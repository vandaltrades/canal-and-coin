// leads.js (v1.07, Alvin's playtest): a career number you cannot see how to move is not a goal, it is a wall.
// Each unmet requirement on the career card comes with concrete leads: where to go and what it adds.
// Merchant favour now has three steady sources besides luck: guild orders, a patron's dinner, and army contracts.
import {S,log,bus} from './state.js';
import {TOWNS,GN,PATHS,LAIRS,qty} from './data.js';
import * as PA from './pacts.js';
import * as FA from './factions.js';
import * as VE from './venture.js';
import {priceAt,cdLeft,whenAt} from './realm.js';
import {tnow,ranks} from './game.js';
import {atHome,count,totals,homePop} from './town.js';

const live=()=>TOWNS.filter(t=>!t.home&&!t.jin);
const guild=tw=>FA.of(tw.id).find(f=>f.type=='guild');
const near=L=>{const h=S.hero&&S.hero.rx!=null?[S.hero.rx,S.hero.ry]:[TOWNS.find(t=>t.home).x,TOWNS.find(t=>t.home).y];return L.sort((a,b)=>Math.hypot(a.x-h[0],a.y-h[1])-Math.hypot(b.x-h[0],b.y-h[1]))};
const setCd=(k,m)=>{S.cd=S.cd||{};S.cd[k]=tnow()+m};

// ---------- patron: dine with a guild master ----------
export const PATRON_COST=150;
export function patronWhy(tw){const g=guild(tw);if(!g)return'There is no guild here.';if(!PA.has(tw.id))return'Only guilds you trade with will dine with you. Sign a contract first.';if(g.att<30)return`The ${g.n} must regard you at 30 or more (now ${Math.round(g.att)}).`;
 const cd=cdLeft('pat_'+tw.id);if(cd)return'The guild master dined with you lately. Again '+whenAt(cd)+'.';if(S.coin<PATRON_COST)return`A fitting dinner costs ${PATRON_COST} cash.`;return''}
export function patron(tw){const w=patronWhy(tw);if(w)return w;const g=guild(tw);S.coin-=PATRON_COST;VE.fee(PATRON_COST);S.rep.merch=Math.min(100,(S.rep.merch||50)+5);g.att=Math.min(100,g.att+5);setCd('pat_'+tw.id,4);
 log(`You dined with ${g.leader} of the ${g.n}. He will speak for you to the great houses.`);ranks();return`${g.leader} of the ${g.n} becomes your patron among the merchants. Merchant favour +5 (now ${Math.round(S.rep.merch)}).`}

// ---------- army contract: provisions for a garrison town ----------
export const ARMYG=['rice','wheat','arms','bows','spears','armour','horse','hide'];
export const armyTown=tw=>!tw.home&&!tw.jin&&(tw.def||0)>=40;
const armyGood=()=>ARMYG.filter(g=>(S.cargo[g]||0)>=10).sort((a,b)=>(S.cargo[b]||0)*priceAt(TOWNS[0],b)-(S.cargo[a]||0)*priceAt(TOWNS[0],a))[0];
export function armyWhy(tw){if(!armyTown(tw))return'There is no garrison here to supply.';const cd=cdLeft('army_'+tw.id);if(cd)return'The commissariat has its supplies for now. Again '+whenAt(cd)+'.';
 if(!armyGood())return`Bring at least 10 loads of ${ARMYG.slice(0,4).map(g=>GN[g].toLowerCase()).join(', ')} or other war goods on your carts.`;return''}
export function army(tw){const w=armyWhy(tw);if(w)return w;const g=armyGood(),n=Math.min(30,S.cargo[g]);const cash=Math.round(priceAt(tw,g)*1.3*n);S.cargo[g]-=n;S.coin+=cash;S.traded=(S.traded||0)+cash;
 S.rep.merch=Math.min(100,(S.rep.merch||50)+5);S.rep.court=Math.min(100,(S.rep.court||50)+2);setCd('army_'+tw.id,6);ranks();log(`You supplied the ${tw.n} garrison with ${qty(n,g)} for ${cash} cash.`);
 return`The ${tw.n} commissariat takes ${qty(n,g)} for ${cash} cash (a third above market). Merchant favour +5, court favour +2.`}

// the two actions sit in each town's panel, beside the market
export function townHTML(tw,esc){if(tw.home||tw.jin)return'';let h='';const g=guild(tw);
 if(g&&S.path=='fu'){const w=patronWhy(tw);h+=`<div class="row"><span><b>Dine with a patron</b><br><small>${esc(g.leader)} of the ${esc(g.n)}. Merchant favour +5, guild regard +5.</small>${w?`<br><small class="hint">${esc(w)}</small>`:''}</span><span><button class="mini" data-act="lead" data-l="patron" ${w?'disabled':''}>Host (${PATRON_COST})</button></span></div>`}
 if(armyTown(tw)){const w=armyWhy(tw);h+=`<div class="row"><span><b>Army contract</b><br><small>The garrison buys war goods and grain from your carts at a third above market. Merchant favour +5, court +2.</small>${w?`<br><small class="hint">${esc(w)}</small>`:''}</span><span><button class="mini" data-act="lead" data-l="army" ${w?'disabled':''}>Supply</button></span></div>`}
 return h?'<h3>Patrons and contracts</h3>'+h:''}

// ---------- leads for each career number ----------
function merchLeads(){const L=[];const d=S.deal;if(d&&!d.done){const tw=TOWNS.find(t=>t.id==d.to);L.push([`Fill your order for ${tw.n}: ${qty(VE.left(),d.g)} still owed`,'+4',tw.id])}
 else L.push(['Fill a broker\'s order: one comes after each order you fill, or from your first venture','+4',null]);
 const pat=near(live().filter(t=>PA.has(t.id)&&guild(t))).map(t=>[t,patronWhy(t)]);const okP=pat.find(([,w])=>!w),soonP=pat.find(([t,w])=>w&&!/regard|contract/.test(w));
 if(okP)L.push([`Dine with a patron: ${guild(okP[0]).leader} in ${okP[0].n} (${PATRON_COST} cash)`,'+5',okP[0].id]);
 else{const lowg=pat.find(([t])=>guild(t).att<30);L.push([lowg?`Win a patron: lift the ${guild(lowg[0]).n}'s regard to 30 with a gift, then dine with its master`:soonP?`Dine with a patron in ${soonP[0].n}: ${soonP[1]}`:'Dine with a patron: sign a trade contract and keep the guild\'s regard at 30','+5',lowg?lowg[0].id:soonP?soonP[0].id:null])}
 const at=near(live().filter(armyTown)).find(t=>!cdLeft('army_'+t.id));if(at)L.push([`Army contract: carry 10+ rice, wheat or war goods to the garrison at ${at.n}`,'+5',at.id]);
 if(S.guest&&!S.guest.met)L.push(['A famous guest is in town: receive them at a wine restaurant and ask a favour','+4',null]);
 return L}
const R=(t,v,id,lair)=>`<li>${t} <b class="ok">${v}</b>${id?` <button class="mini" data-opp="${id}">Road</button>`:''}${lair?` <button class="mini" data-lair="${lair}">Road there</button>`:''}</li>`;
export function merchHTML(esc){const pa=PATHS.fu,nx=pa.ranks[S.rank+1];if(!nx)return`<b>Career: ${esc(pa.ranks[S.rank][0])}</b><p>You stand at the top of the merchant's road.</p>`;
 const tk=(ok,t)=>`<div class="cr ${ok?'ok':''}">${ok?'&#10003;':'&#9675;'} ${t}</div>`;const r=S.rank+1,tr=Math.round(S.traded||0),mf=Math.round(S.rep.merch||50);
 let h=`<b>Career: ${esc(pa.ranks[S.rank][0])}</b> <small>next: ${esc(nx[0])}</small>`;
 const need={1:[800,0],2:[4000,55],3:[12000,0],4:[30000,0]}[r]||[0,0];h+=tk(tr>=need[0],`${need[0].toLocaleString()} cash earned in trade (${tr.toLocaleString()})`);
 if(need[1])h+=tk(mf>=need[1],`Merchant favour ${need[1]} (${mf})`);if(r==3)h+=tk(atHome(()=>count('port'))>0,'A trade office at home');
 if(need[1]&&mf<need[1])h+=`<p class="hint">Raise merchant favour by ${need[1]-mf}:</p><ul class="leads">${merchLeads().map(l=>R(...l)).join('')}</ul>`;
 else if(tr<need[0])h+=`<p class="hint">Every sale counts. Orders and army contracts pay best.</p>`;
 return h}
// short leads for the scholar's and soldier's numbers
export function wenLeads(){const L=[];const kf=TOWNS.find(t=>t.id=='kaifeng');if(!cdLeft('court')&&kf&&!kf.jin)L.push(['Present gifts at court in Kaifeng (100 cash)','court +4','kaifeng']);
 if(!(S.exam&&S.exam.passed))L.push(['Sit the palace examination in Kaifeng in spring for the jinshi degree','influence +10, court +8','kaifeng']);const lec=near(TOWNS.filter(t=>t.act&&t.act.includes('lecture')&&!cdLeft('lec_'+t.id)))[0];if(lec)L.push([`Lecture at ${lec.n}`,'influence',lec.id]);
 if((atHome(()=>totals()).books||0)<15&&!atHome(()=>count('printer')))L.push(['Build a paper mill and a printing house at home for books','books',null]);return L}
// v1.17: the nearest uncleared lair is the soldier's standing lead; it has a Road button and a marker on the realm map
// While the soldier's opening runs, its tiger den is the target, whichever lair is nearest.
const opening=()=>S.wo&&!S.wo.back&&!(S.lairs||{}).tiger1?LAIRS.find(l=>l.id=='tiger1'):null;
export const nearLair=()=>opening()||near(LAIRS.filter(l=>!(S.lairs||{})[l.id]))[0]||null;
export function wuLeads(){const L=[];const lair=nearLair();if(lair)L.push([`Clear ${lair.n} <small>(strength ${lair.str}, spoils ${lair.loot})</small>`,'a win, a lair cleared',null,lair.id]);
 L.push(['Campaigns from the court earn merit: watch the Chronicle','merit',null]);return L}
export const leadsList=L=>`<ul class="leads">${L.map(l=>R(...l)).join('')}</ul>`;

