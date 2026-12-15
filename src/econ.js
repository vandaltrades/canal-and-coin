// econ.js (v1.27, Alvin: "on the realm map I should have a collated economy and stock panel to see").
// One wide panel with three pages: Stock (every load you own, wherever it sits), Markets (prices in the towns you
// trade with and the best trades right now) and Trade teams (hire merchant factors with escorts to run them for you).
import {S,bus} from './state.js';
import {TOWNS,GN,qty} from './data.js';
import {priceAt,realmPath,pathDays} from './realm.js';
import {atHome,totals,spareFood} from './town.js';
import * as TS from './townstock.js';
import * as PA from './pacts.js';
import * as SUP from './supply.js';
import * as CV from './convoy.js';
import * as TM from './teams.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');
const E={tab:'stock',f:null};
const gate=t=>t.home?t.gate||[t.x,t.y+1]:[t.x,t.y+1];
const dayMemo=new Map();
function daysBetween(A,B){const k=A.id+'>'+B.id+'>'+(S.y*12+S.m);if(dayMemo.has(k))return dayMemo.get(k);const p=realmPath(gate(A),gate(B));const d=p?pathDays(p):null;if(dayMemo.size>400)dayMemo.clear();dayMemo.set(k,d);return d}
const markets=()=>TOWNS.filter(t=>!t.home&&!t.jin&&PA.has(t.id));
// the best sale for a good among the towns you hold contracts with
function bestSale(g){let b=null;for(const t of markets()){if(!PA.allows(t.id,g))continue;const p=Math.round(priceAt(t,g)*.9);if(!b||p>b.p)b={t,p}}return b}
function netLast(){const r=S.rep_last;return r?Math.round(r.tax+r.com+r.trade+(r.towns||0)+(r.den||0)+(r.shops||0)-r.up-(r.trib||0)-r.imp):null}

function stockRows(){const home=atHome(()=>totals()),cargo=S.cargo||{},road=TM.onRoadAll(),own={};
 for(const tw of SUP.ownedTowns()){const n=SUP.st(tw).st;if(n>0)own[tw.spec]=(own[tw.spec]||0)+n}
 const G=Object.keys(GN).filter(g=>(home[g]||0)+(cargo[g]||0)+(road[g]||0)+(own[g]||0)>0&&!['water','cart','barge'].includes(g));
 let worth=0;const rows=G.map(g=>{const tot=(home[g]||0)+(cargo[g]||0)+(road[g]||0)+(own[g]||0);const b=bestSale(g);if(b)worth+=b.p*tot;return{g,h:home[g]||0,c:cargo[g]||0,o:own[g]||0,r:road[g]||0,tot,b}}).sort((a,b)=>(b.b?b.b.p*b.tot:0)-(a.b?a.b.p*a.tot:0));return{rows,worth}}

function summary(){const n=netLast(),T=TM.teams(),tp=T.reduce((a,t)=>a+t.profit,0);const st=stockRows();
 const own=SUP.ownedTowns();const inc=(S.towns||[]).reduce((a,i)=>a+(TOWNS[i]&&TOWNS[i].inc||0),0);
 const tile=(k,v,c='')=>`<div class="ec-t"><small>${k}</small><b class="${c}">${v}</b></div>`;
 return`<div class="ec-sum">${tile('Cash',fmt(S.coin))}${tile('Last month',n==null?'-':(n>=0?'+':'')+fmt(n),n<0?'bad':'ok')}${tile('Goods worth',fmt(st.worth),'')}${tile('Towns you own',own.length+(inc?` <small>+${inc}/mo</small>`:''))}${tile('Trade teams',T.length+' of '+TM.maxTeams())}${tile('Teams\' profit',(tp>=0?'+':'')+fmt(tp),tp<0?'bad':'ok')}</div>`}

function stockPage(){const{rows}=stockRows();if(!rows.length)return'<p class="hint">You own no goods yet.</p>';
 return`<p class="hint">Every load you own: in the Qingshui stores, on your carts, in the storehouses of towns you own, and on the road with caravans and trade teams. "Best sale" is the highest price among towns you hold a contract with.</p><div class="ec-scroll"><table class="ec-tab"><tr><th>Good</th><th>Qingshui</th><th>Carts</th><th>Your towns</th><th>On the road</th><th>Total</th><th>Best sale</th></tr>`+
  rows.map(r=>`<tr><td>${GN[r.g]}</td><td>${r.h||''}</td><td>${r.c||''}</td><td>${r.o||''}</td><td>${r.r||''}</td><td><b>${r.tot}</b></td><td>${r.b?`${r.b.p} <small>${esc(r.b.t.n)}</small>`:'<small class="hint">no buyer</small>'}</td></tr>`).join('')+'</table></div>'+ownPage()}
function ownPage(){const L=SUP.ownedTowns();if(!L.length)return'';return'<h3>Your towns</h3><table class="ec-tab"><tr><th>Town</th><th>Pays a month</th><th>Speciality</th><th>In its storehouse</th></tr>'+L.map(tw=>`<tr><td>${esc(tw.n)}</td><td>${tw.inc}</td><td>${GN[tw.spec]}</td><td>${SUP.st(tw).st} of ${SUP.cap(tw)}</td></tr>`).join('')+'</table>'}

// the best trades between any two markets you can deal in, for one team of 20 loads
export function bestTrades(k=8){const P=TM.places(),out=[];const probe={g:'auto',bud:0,cap:TM.BASECAP};
 for(const A of P)for(const B of P){if(A==B||B.home)continue;const p=TM.plan(probe,A,B,TM.BASECAP);if(!p||p.m<=0)continue;const d=daysBetween(A,B);if(d==null)continue;out.push({A,B,...p,d,per:Math.round(p.m*p.n/Math.max(1,d*2))})}
 return out.sort((a,b)=>b.per-a.per).slice(0,k)}
function marketsPage(){const M=markets();if(!M.length)return'<p class="hint">You hold no trade contracts yet. Travel to a town and sign one with its merchant guild; then its prices show here and teams can trade there.</p>';
 const bt=bestTrades();let h='<h3>Best trades right now</h3>'+(bt.length?`<div class="ec-scroll"><table class="ec-tab"><tr><th>Good</th><th>Buy at</th><th>Sell at</th><th>Margin</th><th>Loads</th><th>Days</th><th>Profit/day</th><th></th></tr>`+bt.map(b=>`<tr><td>${GN[b.g]}</td><td>${esc(b.A.n)} <small>${b.A.home?'your stores':b.buy}</small></td><td>${esc(b.B.n)} <small>${b.sell}</small></td><td class="ok">+${b.m}</td><td>${b.n}</td><td>${b.d}</td><td>${b.per}</td><td><button class="mini" data-ec="give:${b.A.id}:${b.B.id}:${b.g}">Give to a team</button></td></tr>`).join('')+'</table></div>':'<p class="hint">Nothing pays between your markets this month. More contracts open more routes.</p>');
 const goods=[...new Set(['rice','tea','silk','salt','porcelain','wine','arom','horse','iron','planks',...M.flatMap(t=>[...(t.pro||[]),...(t.dem||[])])])].filter(g=>GN[g]&&g!='clay');
 h+='<h3>Prices in your markets</h3><p class="hint">What a load costs to buy there. <span class="ok">Green</span> is the cheapest of your markets, <span class="bad">red</span> the dearest. Grey: your contract there does not cover it.</p><div class="ec-scroll"><table class="ec-tab ec-grid"><tr><th>Good</th>'+M.map(t=>`<th>${esc(t.n)}</th>`).join('')+'</tr>'+
  goods.map(g=>{const ps=M.map(t=>PA.allows(t.id,g)?priceAt(t,g):null),v=ps.filter(x=>x!=null);const lo=Math.min(...v),hi=Math.max(...v);
   return`<tr><td>${GN[g]}</td>`+ps.map((p,i)=>p==null?`<td class="ec-no">${priceAt(M[i],g)}</td>`:`<td class="${v.length>1&&p==lo?'ok':v.length>1&&p==hi?'bad':''}">${p}<small>${TS.stock(M[i],g)?'':' none'}</small></td>`).join('')+'</tr>'}).join('')+'</table></div>';return h}

function teamCard(t){const A=TM.tw(t.from),B=TM.tw(t.to),e=TM.ESC[t.esc];
 return`<div class="card2 ec-team"><div class="row"><b>${esc(t.n)}</b><span><small>${e.n}, ${t.cap} loads, ${TM.wage(t)} cash a month</small></span></div>`+
 `<div class="row"><span>${esc(A.n)} &rarr; ${esc(B.n)}${t.back?' and back':''}</span><span>${t.g=='auto'?'best good each trip':GN[t.g]}${t.bud?`, up to ${t.bud} cash a trip`:''}</span></div>`+
 `<div class="row"><span class="${t.st=='off'?'bad':''}">${esc(TM.status(t))}</span><span>${t.trips} run${t.trips==1?"":"s"}, <b class="${t.profit>=0?'ok':'bad'}">${t.profit>=0?'+':''}${fmt(t.profit)}</b>${t.home?` <small>${t.home} loads brought home</small>`:''}${t.robbed?` <small class="bad">robbed ${t.robbed}x</small>`:''}</span></div>`+
 `<div class="fac-b"><button class="mini" data-ec="edit:${t.id}">Change route</button><select data-ecs="esc:${t.id}">${Object.entries(TM.ESC).map(([k,x])=>`<option value="${k}" ${k==t.esc?'selected':''}>${x.n}${x.hire>e.hire?` (+${x.hire-e.hire})`:''}</option>`).join('')}</select><button class="mini" data-ec="cart:${t.id}" ${t.cap>=TM.MAXCAP?'disabled':''}>+${TM.CARTUP} loads (${TM.CARTCOST})</button><button class="mini" data-ec="pause:${t.id}">${t.st=='off'?'Back to work':'Stand down'}</button><button class="mini" data-ec="fire:${t.id}">Pay off</button></div></div>`}
function teamsPage(){const T=TM.teams();let h=`<p class="hint">A merchant factor with carts and an escort runs a route for you: buys at the first market, carries the loads by road, sells at the second, and comes back. Teams walk the realm map and can be robbed on bad roads. They need a trade contract at both ends. You can keep ${TM.maxTeams()} at your rank. Wages this month: ${TM.wages()} cash.</p>`;
 h+=T.map(teamCard).join('')||'<p>No teams yet.</p>';
 if(E.f)return h+form();
 return h+`<p><button class="btn red" data-ec="new" ${T.length>=TM.maxTeams()?'disabled':''}>Hire a trade team</button></p>`}
function goodsFor(A,B){if(!A||!B)return[];return TS.TRADEG().filter(g=>GN[g]&&(A.home||PA.allows(A.id,g))&&(B.home||PA.allows(B.id,g))&&(A.home?atHome(()=>spareFood(g))>0:TS.stock(A,g)>0||!B.home))}
function form(){const f=E.f,P=TM.places();if(P.length<2)return'<p class="bad">Sign a trade contract in another town first: a team needs two markets.</p>';
 const A=TM.tw(f.from)||P[0],B=TM.tw(f.to)||P.find(t=>t!=A);f.from=A.id;f.to=B.id;const sel=(k,v)=>`<select data-ecf="${k}">${P.map(t=>`<option value="${t.id}" ${t.id==v?'selected':''}>${esc(t.n)}${t.home?' (your stores)':''}</option>`).join('')}</select>`;
 const G=goodsFor(A,B);if(f.g!='auto'&&!G.includes(f.g))f.g='auto';const cost=TM.FACTOR.hire+TM.ESC[f.esc].hire;
 const probe=TM.plan({g:f.g,bud:+f.bud||0},A,B,TM.BASECAP),d=daysBetween(A,B),risk=TM.routeRisk({from:A.id,to:B.id});
 let h=`<div class="card2"><h3>${f.id?'New orders for '+esc(TM.teams().find(t=>t.id==f.id).n):'Hire a trade team'}</h3>`+
 `<p>Buy at ${sel('from',A.id)} and sell at ${sel('to',B.id)}</p>`+
 `<p>Goods: <select data-ecf="g"><option value="auto">The best good each trip</option>${G.map(g=>`<option value="${g}" ${g==f.g?'selected':''}>${GN[g]}</option>`).join('')}</select> &nbsp; Spend: <select data-ecf="bud">${[[0,'up to half my cash'],[200,'up to 200'],[500,'up to 500'],[1000,'up to 1,000'],[3000,'up to 3,000']].map(([v,n])=>`<option value="${v}" ${+f.bud==v?'selected':''}>${n}</option>`).join('')}</select></p>`+
 `<label class="rad"><input type="checkbox" data-ecf="back" ${f.back?'checked':''}> Trade on the way back too (buy at ${esc(B.n)} what sells at ${esc(A.n)})</label>`+
 `<p class="hint">${d==null?'<b class="bad">No road between these two.</b>':`${d} days each way, risk of bandits about ${risk}% a leg.`} ${probe?`Right now: ${qty(probe.n,probe.g)} at ${probe.buy||'no cost'} each, worth ${probe.sell} each there.`:'Nothing pays on this route right now; the team will wait at the market until it does.'}</p>`;
 if(!f.id)h+='<h3>Escort</h3>'+Object.entries(TM.ESC).map(([k,e])=>`<label class="rad"><input type="radio" name="tmesc" data-ecf="esc" value="${k}" ${f.esc==k?'checked':''}> ${e.n} (${e.hire?e.hire+' cash':'free'}, ${e.wage} a month): ${e.d}</label>`).join('')+`<p class="hint">The factor costs ${TM.FACTOR.hire} cash to hire and ${TM.FACTOR.wage} a month, with carts for ${TM.BASECAP} loads.</p>`;
 return h+`<div class="btns"><button class="btn red" data-ec="${f.id?'save:'+f.id:'hire'}" ${!f.id&&S.coin<cost?'disabled':''}>${f.id?'Give the orders':'Hire them ('+cost+' cash)'}</button><button class="btn" data-ec="cancel">Cancel</button></div></div>`}

export function html(){const tb=(k,n)=>`<button class="${E.tab==k?'on':''}" data-ec="tab:${k}">${n}</button>`;
 return`<h2>Economy and stock</h2>${summary()}<div class="ec-tabs">${tb('stock','Stock')}${tb('markets','Markets')}${tb('teams','Trade teams'+(TM.teams().length?' ('+TM.teams().length+')':''))}</div><div class="ec-body">`+(E.tab=='stock'?stockPage():E.tab=='markets'?marketsPage():teamsPage())+`</div><div class="btns"><button class="btn" data-close>Close</button></div>`}
export function open(tab){if(tab)E.tab=tab;const ui=window.ui;if(!ui)return;const sc=document.querySelector('#modal .card');const keep=sc&&ui.modalOpen&&sc.classList.contains('econ')?sc.scrollTop:0;ui.modal(html());const c=document.querySelector('#modal .card');if(c){c.classList.add('wide','econ');c.scrollTop=keep}}
export const isOpen=()=>{const c=document.querySelector('#modal .card');return !!(window.ui&&window.ui.modalOpen&&c&&c.classList.contains('econ'))};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ec]');if(b){const[k,x,y,z]=b.dataset.ec.split(':');let msg='';
  if(k=='open'){open();return}
  if(k=='tab'){E.tab=x;E.f=null}
  else if(k=='new')E.f={from:'home',to:(markets()[0]||{}).id,g:'auto',bud:0,back:0,esc:'guards'};
  else if(k=='give'){E.tab='teams';const full=TM.teams().length>=TM.maxTeams();// at the limit, the order goes to a stood-down team, else the first one
   const t=full?(TM.teams().find(t=>t.st=='off')||TM.teams()[0]):null;E.f={from:x,to:y,g:z,bud:0,back:0,esc:'guards',id:t?t.id:null}}
  else if(k=='edit'){const t=TM.teams().find(t=>t.id==x);if(t)E.f={id:t.id,from:t.from,to:t.to,g:t.g,bud:t.bud,back:t.back,esc:t.esc}}
  else if(k=='cancel')E.f=null;
  else if(k=='hire'){msg=TM.hire(E.f);if(!msg)E.f=null}
  else if(k=='save'){msg=TM.assign(+x,E.f);if(!msg)E.f=null}
  else if(k=='cart')msg=TM.carts(+x);else if(k=='pause')msg=TM.pause(+x);else if(k=='fire')msg=TM.dismiss(+x);
  open();if(msg&&window.ui)window.ui.toast(msg);return}
 if(e.target&&e.target.id=='econBtn')open()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.ecs){const[k,id]=t.dataset.ecs.split(':');let msg='';if(k=='esc')msg=TM.escort(+id,t.value);open();if(msg&&window.ui)window.ui.toast(msg);return}
 if(!t.dataset.ecf||!E.f)return;const k=t.dataset.ecf;E.f[k]=k=='back'?t.checked:t.value;if(k=='from'&&E.f.to==t.value)E.f.to=(TM.places().find(p=>p.id!=t.value)||{}).id;if(k=='to'&&E.f.from==t.value)E.f.from=(TM.places().find(p=>p.id!=t.value)||{}).id;open()});
addEventListener('keydown',e=>{if((e.key=='e'||e.key=='E')&&window.ui&&window.ui.mode=='realm'&&e.target.tagName!='INPUT'&&e.target.tagName!='SELECT'){if(isOpen())window.ui.close();else if(!window.ui.modalOpen)open()}});
bus.on('teams',()=>{});
window.EC={open,html,bestTrades};
