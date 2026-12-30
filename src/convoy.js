import {unload} from './fortWorks.js';
import {crossing,preview} from './border.js';
import * as PA from './pacts.js';
// convoy.js: trade caravans you send out from Qingshui. Pick a town, a route, an escort and the cargo;
// the caravan walks the realm map on its own, may be robbed on the way, sells at the far market and comes home.
import {S,bus,log} from './state.js';
import {TOWNS,GN,EXPORTS,MONTH_S,qty} from './data.js';
import {rat,passable,realmPath,dayCost,pathDays,priceAt,cheapest} from './realm.js';
import {total,takeGood} from './town.js';
import {LAIRS} from './data.js';
import * as MK from './market.js';
import * as HH from './household.js';
import * as SH from './shipping.js';
import * as MA from './martial.js';
import * as UN from './undertake.js';

export const convoys=()=>(S.convoys=S.convoys||[]);
export const CAP=30;
export const ESCORT={none:{n:'No escort',str:8,cost:0,d:'Cheap and risky'},guards:{n:'Hired guards',str:30,cost:60,d:'Club-men from the market'},biaoju:{n:'Biaoju escort agency',str:70,cost:180,d:'Professional escorts with a banner bandits know'}};
const home=()=>TOWNS.find(t=>t.home);
// the fastest route keeps to roads; the safer route pays extra days to stay clear of lairs and wild ground
export function routes(tw){const a=home().gate,b=[tw.x,tw.y+1];const road=realmPath(a,b);const p=cheapest(a,b,(c,x,y)=>passable(x,y)?dayCost(x,y)*(1+riskOf(x,y)*250):1e9);const safe=p?p.slice(1):null;
 return{road,cut:safe&&road&&safe.map(String).join()!=road.map(String).join()?safe:null}}
export const riskOf=(x,y)=>{const c=rat(x,y);let r=.004;if(!c||!c.road)r*=3;if(LAIRS.some(L=>!(S.lairs||{})[L.id]&&Math.hypot(L.x-x,L.y-y)<5))r*=4;if(S.rep.outlaw>=60)r*=.3;if(UN.heldRoad(x,y))r*=.3;if(S.rival&&S.rival.hate>60&&!S.rival.allied)r*=1.5;return r};
export function routeRisk(p){let ok=1;for(const[x,y]of p)ok*=Math.pow(1-riskOf(x,y),dayCost(x,y));return Math.round((1-ok)*100)}

export function send(o){if(S.visiting)return'Go home first.';const tw=TOWNS.find(t=>t.id==o.to);if(!tw)return'Pick a town.';if(!PA.has(tw.id))return`No trade contract with ${tw.n}. Sign one there first.`;
 if(o.route=='water'){const boat=o.boat||'barge',wr=SH.route(tw,boat);if(!wr)return'No water route there for a '+SH.BOAT[boat].n.toLowerCase()+'.';if(SH.free(boat)<1)return'No '+SH.BOAT[boat].n.toLowerCase()+' is free in harbour.';return sendWater(o,tw,boat,wr)}
 const r=routes(tw),p=o.route=='cut'?r.cut:r.road;if(!p)return'No way there.';
 const es=ESCORT[o.escort];if(S.coin<es.cost)return'Not enough cash for the escort.';let n=0;for(const g in o.cargo)n+=o.cargo[g];if(!n)return'Load some cargo.';if(n>CAP)return'A caravan carries '+CAP+' loads at most.';
 for(const g in o.cargo)if(total(g)<o.cargo[g])return'Not enough '+GN[g].toLowerCase()+' in your stores.';
 for(const g in o.cargo)takeGood(g,o.cargo[g],false,'Sent by convoy');S.coin-=es.cost;
 const c={id:(S.cvid=(S.cvid||0)+1),to:tw.id,path:[home().gate,...p],i:0,cargo:{...o.cargo},escort:o.escort,str:es.str+HH.captainEscort()+MA.guard(),st:'out',take:0};convoys().push(c);
 log(`A caravan left Qingshui for ${tw.n} with ${n} loads, ${es.n.toLowerCase()}.`);bus.emit('convoys');return`The caravan sets out. About ${pathDays(p)} days to ${tw.n}.`}

// called with the days that passed
function sendWater(o,tw,boat,wr){const es=ESCORT[o.escort];const cost=es.cost+wr.toll;if(S.coin<cost)return`You need ${cost} cash for the escort and lock tolls.`;let n=0;for(const g in o.cargo)n+=o.cargo[g];if(!n)return'Load some cargo.';const cap=SH.BOAT[boat].cap;if(n>cap)return`A ${SH.BOAT[boat].n.toLowerCase()} carries ${cap} loads at most.`;
 for(const g in o.cargo)if(total(g)<o.cargo[g])return'Not enough '+GN[g].toLowerCase()+' in your stores.';for(const g in o.cargo)takeGood(g,o.cargo[g],false,'Sent by convoy');S.coin-=cost;
 const h=home();const c={id:(S.cvid=(S.cvid||0)+1),to:tw.id,path:[[h.x,h.y],...wr.path],i:0,cargo:{...o.cargo},escort:o.escort,str:es.str+HH.captainEscort(),st:'out',take:0,water:1,boat,mult:wr.mult,wind:wr.wind};convoys().push(c);
 log(`A ${SH.BOAT[boat].n.toLowerCase()} left Qingshui for ${tw.n} with ${n} loads${wr.locks?`, paying tolls at ${wr.locks} locks`:''}${wr.atSea?`, sailing ${wr.wind=='with'?'with':wr.wind=='against'?'against':'in a lull of'} the monsoon`:''}.`);bus.emit('convoys');
 return`The ${SH.BOAT[boat].n.toLowerCase()} casts off. About ${wr.days} days to ${tw.n}.`}
const stepCost=(c,x,y)=>c.water?SH.wcost(x,y,c.boat)*(rat(x,y)&&rat(x,y).t=='S'?c.mult||1:1):dayCost(x,y);
const stepRisk=(c,x,y)=>c.water?SH.wrisk(x,y,c.wind=='against',c.boat):riskOf(x,y);
export function tick(days){if(!convoys().length)return;for(const c of convoys().slice()){let d=days;
  while(d>0&&c.st!='done'){const k=Math.floor(c.i),nx=c.path[Math.min(c.path.length-1,k+1)],cost=stepCost(c,nx[0],nx[1]);if(c.i===k&&!c.water&&crossing(c,c.path[k],nx))break;const step=Math.min(d,(1-(c.i-k))*cost);c.i+=step/cost;if(c.i>=k+1-1e-9){c.i=k+1;delete c.clearance}d-=step;
   if(Math.random()<stepRisk(c,nx[0],nx[1])*step){if(c.water&&rat(nx[0],nx[1]).t=='S'&&Math.random()<(c.wind=='against'?.5:.25))storm(c);else ambush(c)}
   if(c.i>=c.path.length-1){c.i=c.path.length-1;if(c.works){c.st='done';unload(c)}else if(c.sup){c.st='done';bus.emit('supArrive',c)}else if(c.st=='out')arrive(c);else{c.st='done';const tw=TOWNS.find(t=>t.id==c.to);log(`Your caravan is home from ${tw.n}${c.take?' with '+c.take+' cash':''}.`);bus.emit('toast','Caravan home from '+tw.n+(c.take?': +'+c.take+' cash':''))}}}}
 S.convoys=convoys().filter(c=>c.st!='done');bus.emit('convoys')}
function arrive(c){const tw=TOWNS.find(t=>t.id==c.to);bus.emit('convoySold',tw.id,{...c.cargo});let take=0,parts=[];for(const g in c.cargo){if(!c.cargo[g])continue;const v=Math.round(priceAt(tw,g)*.9*c.cargo[g]);take+=v;MK.impact(tw.id,g,-c.cargo[g]);parts.push(qty(c.cargo[g],g))}
 c.cargo={};c.take+=take;S.coin+=take;S.traded=(S.traded||0)+take;S.convoyDone=(S.convoyDone||0)+1;c.st='back';c.path.reverse();c.i=0;
 log(`Your caravan sold ${parts.join(', ')||'nothing'} in ${tw.n} for ${take} cash.`);bus.emit('toast',`Caravan sold in ${tw.n}: +${take} cash`)}
function storm(c){const tw=TOWNS.find(t=>t.id==c.to);let lost=0;for(const g in c.cargo){const l=Math.ceil(c.cargo[g]*.3);c.cargo[g]-=l;lost+=l}log(`A storm caught your boat off the coast on the way to ${tw.n}. ${lost} loads went over the side.`);bus.emit('toast','Storm at sea! Cargo lost')}
function ambush(c){const bs=30+Math.floor(Math.random()*60)+(S.y-1120)*8;
 // v1.15: a supply wagon from one of your villages; its own guards fight, and if they lose the bandits take half
 if(c.sup){const fr=TOWNS.find(t=>t.id==c.from),nm=fr?fr.n:'your village';if(c.str>=bs*(.7+Math.random()*.6)){log(`Bandits fell on the porters from ${nm}, and their guards drove them off.`);return}
  let lost=0;for(const g in c.cargo){const l=Math.ceil(c.cargo[g]/2);c.cargo[g]-=l;lost+=l}c.lbl=Object.entries(c.cargo).map(([g,n])=>qty(n,g)).join(', ')+' for '+(c.dest||'Qingshui');log(`Bandits robbed the porters from ${nm}: ${lost} loads lost. Clearing lairs near the road keeps the wagons safe.`);bus.emit('toast','Porters from '+nm+' robbed');return}const tw=TOWNS.find(t=>t.id==c.to);
 if(c.str>=bs*(.7+Math.random()*.6)){log(`${c.water?'Pirates':'Bandits'} fell on your ${tw.n} caravan, and the ${ESCORT[c.escort].n.toLowerCase()} drove them off.`);return}
 if(c.st=='out'){const frac=c.escort=='none'?1:.6;let lost=0;for(const g in c.cargo){const l=Math.ceil(c.cargo[g]*frac);c.cargo[g]-=l;lost+=l}
  log(`${c.water?'Pirates':'Bandits'} robbed your caravan to ${tw.n}. ${lost} loads lost.`);bus.emit('toast','Your caravan was robbed');if(c.escort=='none'){c.st='back';const k=Math.floor(c.i);c.path=c.path.slice(0,k+1).reverse();c.i=0}}
 else{const l=Math.round(c.take*.5);c.take-=l;S.coin-=Math.min(S.coin,l);log(`Bandits caught your caravan on the way home and took ${l} cash.`);bus.emit('toast','Caravan robbed on the way home')}}
export const where=c=>{const k=Math.floor(c.i),t=c.i-k,a=c.path[k],b=c.path[Math.min(c.path.length-1,k+1)];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,b[0]-a[0],b[1]-a[1]]};
export const daysLeft=c=>{let d=0;for(let k=Math.floor(c.i)+1;k<c.path.length;k++)d+=stepCost(c,c.path[k][0],c.path[k][1]);return Math.ceil(d)};

// the sending form
export function formHTML(sel){const towns=TOWNS.filter(t=>!t.home&&!t.jin&&PA.has(t.id));if(!towns.length)return'<h2>Send a caravan</h2><p>You hold no trade contracts yet. Travel to a neighbouring town and sign one with its merchant guild, then caravans can be sent there.</p><p><button class="btn" data-close>Close</button></p>';const to=TOWNS.find(t=>t.id==sel.to)||towns[0];sel.to=to.id;const r=routes(to);
 const opt=(k,p,n)=>p?`<label class="rad"><input type="radio" name="route" value="${k}" ${sel.route==k?'checked':''}> ${n}: ${pathDays(p)} days, risk about ${routeRisk(p)}% ${preview([home().gate,...p])}</label>`:'';
 let h=`<h2>Send a caravan</h2><p class="hint">Loads come out of your Qingshui stores. A caravan carries up to ${CAP} loads and sells at the far market at 90% of its price.</p>`;
 h+=`<p>To <select data-cv="to">${towns.map(t=>`<option value="${t.id}" ${t.id==to.id?'selected':''}>${t.n}</option>`).join('')}</select></p>`;
 h+='<h3>Route</h3>'+opt('road',r.road,'The fastest road')+opt('cut',r.cut,'The safer way round');
 {const f=SH.fleet();const bt=sel.boat||(SH.free('barge')>0?'barge':'junk');const wr=SH.route(to,bt);const anyBoat=f.barge+f.junk>0;
  if(anyBoat){h+=`<label class="rad"><input type="radio" name="route" value="water" ${sel.route=='water'?'checked':''} ${wr&&SH.free(bt)>0?'':'disabled'}> By water: `+(wr?`${wr.days} days, risk about ${SH.riskPct(wr)}%${wr.locks?`, ${wr.locks} locks (${wr.toll} cash in tolls)`:''}${wr.atSea?`, ${wr.wind=='with'?'the monsoon is with you':wr.wind=='against'?'<b class="bad">against the monsoon: slow, storms</b>':'light winds'}`:''}`:`no water route for a ${SH.BOAT[bt].n.toLowerCase()}`)+'</label>';
   h+=`<p><small>Boat: </small><select data-cv="boat">${Object.entries(SH.BOAT).map(([k,b])=>`<option value="${k}" ${bt==k?'selected':''}>${b.n} (${SH.free(k)} free, ${b.cap} loads)</option>`).join('')}</select></p>`}
  else h+='<p class="hint">Build a boatyard on the water to send caravans by barge or junk.</p>'}
 h+='<h3>Escort</h3>'+Object.entries(ESCORT).map(([k,e])=>`<label class="rad"><input type="radio" name="esc" value="${k}" ${sel.escort==k?'checked':''}> ${e.n} (${e.cost?e.cost+' cash':'free'}): ${e.d}</label>`).join('');
 h+='<h3>Cargo</h3><table>'+EXPORTS.concat(['arom','horse']).filter((g,i,a)=>a.indexOf(g)==i&&total(g)>0).map(g=>`<tr><td>${GN[g]}</td><td><small>have ${total(g)}, sells ${priceAt(to,g)}</small></td><td><input type="number" min="0" max="${total(g)}" value="${sel.cargo[g]||0}" data-g="${g}" style="width:56px"></td></tr>`).join('')+'</table>';
 return h+`<div class="btns"><button class="btn red" data-fx="cvsend">Send it</button><button class="btn" data-close>Cancel</button></div>`}
