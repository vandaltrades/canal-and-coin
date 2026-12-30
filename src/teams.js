import {crossing} from './border.js';
// teams.js (v1.27, Alvin: "buy an escort and merchant team to automate the buy and sell assignments").
// A hired merchant factor with carts and an escort runs a standing route on the realm map: buy at one market,
// carry the loads by road, sell at the other, come back (trading on the way back too if told to), and repeat.
// Teams walk the map as a visible little caravan, can be ambushed on bad roads, and draw monthly wages.
import {S,bus,log} from './state.js';
import {TOWNS,GN,BASE,qty} from './data.js';
import {realmPath,priceAt,dayCost} from './realm.js';
import {atHome,takeGood,addGood,spareFood,total} from './town.js';
import * as TS from './townstock.js';
import * as PA from './pacts.js';
import * as MK from './market.js';
import * as CV from './convoy.js';
import * as SUP from './supply.js';

export const ESC={none:{n:'No escort',hire:0,wage:0,str:8,men:0,d:'Cheap. Any bandit gang will rob them.'},
 guards:{n:'Hired guards',hire:60,wage:12,str:30,men:2,d:'Two club-men. Enough for petty robbers.'},
 biaoju:{n:'Biaoju escort',hire:180,wage:30,str:70,men:3,d:'An escort agency banner most gangs leave alone.'}};
export const FACTOR={hire:120,wage:15},BASECAP=20,CARTUP=10,CARTCOST=150,MAXCAP=50;
const NAMES=['Factor Li','Factor Zhou','Factor Wu','Factor Zheng','Factor Feng','Factor Chen','Factor Han','Factor Yang','Factor Qian','Factor Sun'];
export const teams=()=>(S.teams=S.teams||[]);
export const maxTeams=()=>Math.min(6,1+(S.rank||0)+(S.path=='fu'?1:0));
export const tw=id=>TOWNS.find(t=>t.id==id);
const gate=t=>t.home?t.gate||[t.x,t.y+1]:[t.x,t.y+1];
const ok=(t,g)=>t.home||PA.allows(t.id,g);
const loads=c=>Object.values(c||{}).reduce((a,b)=>a+b,0);
export const wage=t=>FACTOR.wage+ESC[t.esc].wage;
export const wages=()=>teams().filter(t=>t.st!='off').reduce((a,t)=>a+wage(t),0);
// places a team can trade: Qingshui and every town you hold a contract with
export const places=()=>TOWNS.filter(t=>t.home||(!t.jin&&PA.has(t.id)));

export function hire(o){if(teams().length>=maxTeams())return`You can keep ${maxTeams()} trade team${maxTeams()>1?'s':''} at your rank. Rise a rank to hire more.`;
 const e=ESC[o.esc]||ESC.guards,cost=FACTOR.hire+e.hire;if(S.coin<cost)return`Hiring this team costs ${cost} cash.`;
 const A=tw(o.from),B=tw(o.to);if(!A||!B||A==B)return'Pick two different markets.';
 S.coin-=cost;const used=new Set(teams().map(t=>t.n));const n=NAMES.find(x=>!used.has(x))||'Factor '+(teams().length+1);
 const h=TOWNS.find(t=>t.home);const t={id:(S.tmid=(S.tmid||0)+1),n,esc:o.esc in ESC?o.esc:'guards',cap:BASECAP,from:A.id,to:B.id,g:o.g||'auto',bud:+o.bud||0,back:o.back?1:0,
  st:'wait',wait:0,at:h.id,dest:null,path:[gate(h)],i:0,cargo:{},cost:{},trips:0,profit:0,spent:0,got:0,robbed:0,paid:0,why:'Setting out'};
 teams().push(t);log(`${n} signed on as your trade factor with ${e.n.toLowerCase()}: ${A.n} to ${B.n}.`);bus.emit('teams');return''}
export function assign(id,o){const t=teams().find(x=>x.id==id);if(!t)return'No such team.';const A=tw(o.from),B=tw(o.to);if(!A||!B||A==B)return'Pick two different markets.';
 const moved=t.from!=A.id||t.to!=B.id;t.from=A.id;t.to=B.id;t.g=o.g||'auto';t.bud=+o.bud||0;t.back=o.back?1:0;
 if(moved&&t.st=='wait'){t.wait=0}log(`${t.n} now trades ${A.n} to ${B.n}${t.g=='auto'?'':' in '+GN[t.g].toLowerCase()}.`);bus.emit('teams');return''}
export function escort(id,k){const t=teams().find(x=>x.id==id),e=ESC[k];if(!t||!e)return'';if(t.esc==k)return'';const c=Math.max(0,e.hire-ESC[t.esc].hire);if(S.coin<c)return`That escort costs ${c} cash more.`;S.coin-=c;t.esc=k;bus.emit('teams');return''}
export function carts(id){const t=teams().find(x=>x.id==id);if(!t)return'';if(t.cap>=MAXCAP)return'This team cannot manage more carts.';if(S.coin<CARTCOST)return`Another cart and horse cost ${CARTCOST} cash.`;S.coin-=CARTCOST;t.cap+=CARTUP;bus.emit('teams');return''}
export function pause(id){const t=teams().find(x=>x.id==id);if(!t)return'';if(t.st=='off'){t.st=t.halt?'go':'wait';t.wait=0;t.why='Back to work';if(t.unpaid&&S.coin<wage(t))return'You still cannot pay their wages.';t.unpaid=0}else{t.st='off';t.why='Stood down by you'}bus.emit('teams');return''}
export function dismiss(id){const t=teams().find(x=>x.id==id);if(!t)return'';const h=TOWNS.find(x=>x.home);let back=0;for(const g in t.cargo){if(t.cargo[g]>0&&atHome(()=>addGood(g,t.cargo[g])))back+=t.cargo[g]}
 S.teams=teams().filter(x=>x!=t);log(`${t.n} was paid off${back?` and the ${back} loads on the carts went into your Qingshui stores`:''}.`);bus.emit('teams');return''}

// what a load is worth at the far end, and what it costs here
const value=(Y,g)=>Y.home?Math.round(BASE[g]*(SUP.lack&&SUP.lack(g)>0?1.4:1)):Math.round(priceAt(Y,g)*.9);
// from Qingshui a team only takes what the town does not need for building, workshops or food
const avail=(X,g)=>X.home?atHome(()=>Math.max(0,spareFood(g)-(SUP.want?SUP.want(g):0))):TS.stock(X,g);
export function plan(t,X,Y,free){const L=t.g=='auto'?TS.TRADEG():[t.g];let best=null;const budget=X.home?Infinity:Math.max(0,t.bud?Math.min(t.bud,S.coin-100):Math.min(S.coin-100,Math.floor(S.coin*.5)));
 for(const g of L){if(!GN[g]||!ok(X,g)||!ok(Y,g))continue;const a=avail(X,g);if(a<=0)continue;const buy=X.home?0:priceAt(X,g),sell=value(Y,g);
  const room=Y.home?999:TS.room(Y,g);let n=Math.min(free,a,room,buy?Math.floor(budget/buy):999);if(!Y.home)n=Math.min(n,Math.floor(TS.purse(Y)/Math.max(1,sell)));if(n<=0)continue;
  // to Qingshui, "best good" means what the town is short of (building, workshops, food), never a pile of extras
  if(Y.home&&t.g=='auto'){const need=SUP.lack?SUP.lack(g):0;if(need<=0)continue;n=Math.min(n,need)}
  const m=sell-buy;// only carry it if it pays (bringing goods home to Qingshui always counts)
  if(t.g=='auto'&&!Y.home&&m<Math.max(1,buy*.08))continue;if(!Y.home&&m<=0)continue;const score=Y.home&&t.g=='auto'?(SUP.lack&&SUP.lack(g)>0?1e6:0)+m*n:m*n;if(!best||score>best.score)best={g,n,buy,sell,m,score}}
 return best}
function buyAt(t,X,Y){const free=t.cap-loads(t.cargo);if(free<=0)return 0;const p=plan(t,X,Y,free);if(!p)return 0;const{g,n,buy}=p;
 if(X.home){if(!atHome(()=>takeGood(g,n,false,'Trade team')))return 0}else{S.coin-=n*buy;TS.take(X,g,n);MK.impact(X.id,g,n)}
 t.cargo[g]=(t.cargo[g]||0)+n;t.cost[g]=(t.cost[g]||0)+n*buy;t.spent+=n*buy;t.dest=Y.id;
 t.lbl=`${t.n}: ${qty(n,g)} to ${Y.n}`;return n}
function sellAt(t,Y){let cash=0,parts=[],kept=0;for(const g in t.cargo){let n=t.cargo[g];if(!n)continue;const had=n,basis=t.cost[g]||0;
  if(Y.home){if(atHome(()=>addGood(g,n))){parts.push(qty(n,g));t.home=(t.home||0)+n;n=0}}
  else if(ok(Y,g)){const pr=value(Y,g);const k=Math.max(0,Math.min(n,TS.room(Y,g),Math.floor(TS.purse(Y)/Math.max(1,pr))));if(k>0){const c=k*pr;TS.give(Y,g,k,c);MK.impact(Y.id,g,-k);bus.emit('sold',Y,g,k);cash+=c;parts.push(qty(k,g));n-=k}}
  const soldPart=had-n;const usedBasis=had?Math.round(basis*soldPart/had):0;t.cost[g]=basis-usedBasis;t.profit-=usedBasis;if(n>0){t.cargo[g]=n;kept+=n}else{delete t.cargo[g];delete t.cost[g]}}
 S.coin+=cash;S.traded=(S.traded||0)+cash;t.profit+=cash;t.got+=cash;
 if(parts.length){t.trips++;log(`${t.n} ${Y.home?'brought home':'sold'} ${parts.join(', ')} ${Y.home?'to the Qingshui stores':'in '+Y.n+' for '+cash+' cash'}.`);if(cash)bus.emit('toast',`${t.n} sold in ${Y.n}: +${cash} cash`)}
 return kept}
function legTo(t,X,Y){const p=realmPath(gate(X),gate(Y));if(!p){t.st='wait';t.wait=10;t.why=`No road from ${X.n} to ${Y.n}`;return}
 delete t.halt;delete t.clearance;t.path=[gate(X),...p];t.i=0;t.st='go';t.dest=Y.id;t.at=null;if(!loads(t.cargo))t.lbl=`${t.n}: to ${Y.n}`;t.why=''}
// the team has reached a market (or is waiting at one)
function reach(t,X){t.at=X.id;t.path=[gate(X)];t.i=0;const A=tw(t.from),B=tw(t.to);if(!A||!B||(!A.home&&!PA.has(A.id))||(!B.home&&!PA.has(B.id))){t.st='wait';t.wait=15;t.why='A contract on this route has lapsed';return}
 if(loads(t.cargo)&&(X==A||X==B))sellAt(t,X);
 if(X==A){const n=buyAt(t,A,B);if(n||loads(t.cargo))return legTo(t,A,B);t.st='wait';t.wait=6;t.why=`Nothing worth carrying from ${A.n} to ${B.n} yet`;t.lbl=`${t.n}: waiting in ${A.n}`;return}
 if(X==B){if(t.back){buyAt(t,B,A)}return legTo(t,B,A)}
 legTo(t,X,A)}
function ambush(t){const bs=30+Math.floor(Math.random()*60)+(S.y-1120)*8;const e=ESC[t.esc];const nm=t.n;
 if(e.str>=bs*(.7+Math.random()*.6)){log(`Bandits fell on ${nm}'s carts, and the ${e.n.toLowerCase()} drove them off.`);bus.emit('toast',`${nm}'s escort drove off bandits`);return}
 t.robbed=(t.robbed||0)+1;const L=loads(t.cargo);if(!L){log(`Bandits stopped ${nm} on the road but the carts were empty. They took the mules' fodder and some coats.`);t.i=Math.max(0,t.i-1.5);return}
 const frac=t.esc=='none'?1:.5;let lost=0;for(const g in t.cargo){const l=Math.ceil(t.cargo[g]*frac);const c=t.cost[g]||0;t.cost[g]=Math.round(c*(t.cargo[g]-l)/Math.max(1,t.cargo[g]));t.profit-=c-t.cost[g];t.cargo[g]-=l;lost+=l;if(t.cargo[g]<=0){delete t.cargo[g];delete t.cost[g]}}
 log(`Bandits robbed ${nm}'s carts: ${lost} loads lost. A stronger escort or cleared lairs near the road would keep them safe.`);bus.emit('toast',`${nm} was robbed: ${lost} loads lost`)}
export function tick(days){if(!S.teams||!S.teams.length||days<=0)return;for(const t of S.teams.slice()){if(t.st=='off')continue;let d=days;
 if(t.st=='wait'){t.wait-=d;if(t.wait<=0){const X=tw(t.at)||TOWNS.find(x=>x.home);reach(t,X)}continue}
 while(d>0&&t.st=='go'){const k=Math.floor(t.i),nx=t.path[Math.min(t.path.length-1,k+1)],cost=dayCost(nx[0],nx[1]);if(t.i===k&&crossing(t,t.path[k],nx))break;const step=Math.min(d,(1-(t.i-k))*cost);t.i+=step/cost;if(t.i>=k+1-1e-9){t.i=k+1;delete t.clearance}d-=step;
  if(Math.random()<CV.riskOf(nx[0],nx[1])*step)ambush(t);
  if(t.i>=t.path.length-1){t.i=t.path.length-1;reach(t,tw(t.dest));break}}}
 bus.emit('teams')}
export function monthly(){for(const t of teams()){if(t.st=='off')continue;const w=wage(t);if(S.coin>=w){S.coin-=w;t.paid+=w;t.profit-=w}else{t.st='off';t.unpaid=1;t.why='Unpaid: you could not pay wages';log(`${t.n} downed tools: you could not pay ${w} cash in wages.`);bus.emit('toast',`${t.n} stopped: wages unpaid`)}}}
bus.on('month',monthly);
// where on the map; back = how far behind the leader (for the escorts and cart)
export function where(t,back=0){const p=t.path||[];if(!p.length)return null;const i=Math.max(0,(t.i||0)-back),k=Math.min(p.length-1,Math.floor(i)),f=i-k,a=p[k],b=p[Math.min(p.length-1,k+1)];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,b[0]-a[0],b[1]-a[1]]}
export function daysLeft(t){if(t.st!='go')return 0;let d=0;for(let k=Math.floor(t.i)+1;k<t.path.length;k++)d+=dayCost(t.path[k][0],t.path[k][1]);return Math.ceil(d)}
export function status(t){const L=loads(t.cargo);if(t.st=='off')return t.why||'Stood down';if(t.st=='wait')return t.why||'Waiting';const D=tw(t.dest);
 return`${L?'Carrying '+Object.entries(t.cargo).map(([g,n])=>qty(n,g)).join(', '):'Empty'} to ${D?D.n:'?'}, ${daysLeft(t)} days`}
export const routeRisk=t=>{const A=tw(t.from),B=tw(t.to);if(!A||!B)return 0;const p=realmPath(gate(A),gate(B));return p?CV.routeRisk(p):0};
export const cargoOnRoad=()=>{const o={};for(const t of teams())for(const g in t.cargo)o[g]=(o[g]||0)+t.cargo[g];return o};
export const onRoadAll=()=>{const o=cargoOnRoad();for(const c of S.convoys||[])for(const g in c.cargo||{})o[g]=(o[g]||0)+c.cargo[g];return o};
window.TM={legTo,teams,hire,assign,tick,plan,status,where,ESC,places};
