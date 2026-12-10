// armies.js (v0.95, Alvin): besides following you, men at the garrison can be formed into armies under a banner.
// A bannered army has its own commander and marches on the realm map without you: to a town, to hold a city,
// or to besiege and take a Xia, Liao or Jin city. A soldier's armies fight hardest; a merchant's hired men are
// weaker man for man, so a merchant needs bigger numbers to do the same.
import {S,bus,log} from './state.js';
import {TOWNS} from './data.js';
import {rat,cheapest,dayCost,gateOf} from './realm.js';
import * as WAR from './war.js';
import * as ST from './story.js';
import {count} from './town.js';

const P=()=>S.party;
export const list=()=>S.armies||(S.armies=[]);
// what one man is worth in the field, by kind, and how well the house commands them
const PER={yamen:1,biaoju:2,merc:3,army:2,priv:1.5};
export const LEAD={wu:1.25,wen:1,fu:.7};
const LEADN={wu:'Your officers drill them as regulars',wen:'Led by a civil commissioner',fu:'Hired men under a merchant banner: brave enough, but they break sooner'};
const SURN=['Han','Yue','Zhang','Liu','Wang','Zhao','Li','Yang','Wu','Guo','Shi','Ma'],GIVEN=['Shizhong','Fei','Jun','Guang','De','Kui','Tong','Zhen','Yan','Hu','Bao','Rong'];
const BANNERS=['Black Tiger','Red Phoenix','Iron Pine','White Horse','Thunder','Green River','Golden Wing','Mountain Wolf'];
export function str(a){let s=0;for(const k in a.men)s+=(a.men[k]||0)*(PER[k]||1);return Math.round(s*(LEAD[S.path]||1)*(a.drill?1.05:1))}
export const size=a=>Object.values(a.men).reduce((x,y)=>x+y,0);
export const cap=()=>Math.max(1,count('garrison'));// one banner per garrison
// which men the house may put under a banner
const KINDS=()=>S.path=='fu'?['priv','merc','biaoju']:S.path=='wu'?['army','merc','yamen']:['army','yamen','merc'];
export const spare=()=>KINDS().reduce((a,k)=>a+(P()[k]||0),0);
export function form(n){n=Math.floor(+n);if(S.visiting)return'Raise banners in your own town.';if(list().length>=cap())return`One banner army per garrison: build another garrison to raise more.`;
 if(n<20)return'A banner army needs at least 20 men.';if(spare()<n)return`You have only ${spare()} men who can march under a banner.`;
 const men={};let left=n;for(const k of KINDS()){const t=Math.min(left,P()[k]||0);if(t){P()[k]-=t;men[k]=t;left-=t}}
 const i=list().length+(S.bannerN||0);S.bannerN=(S.bannerN||0)+1;const home=TOWNS.find(t=>t.home);const[x,y]=home.gate;
 const a={id:'b'+Date.now()%1e7+i,n:BANNERS[i%BANNERS.length]+' Banner',cmd:SURN[(i*5+3)%12]+' '+GIVEN[(i*7+1)%12],men,x,y,path:[],acc:0,order:{k:'idle'},pol:'hold',days:0};
 list().push(a);log(`The ${a.n} is raised: ${n} men under Commander ${a.cmd}.`);bus.emit('realmChanged');return`The ${a.n} is raised: ${n} men under Commander ${a.cmd}. Give it orders on the realm map.`}
export function disband(id){const a=list().find(x=>x.id==id);if(!a)return'';const t=rat(a.x,a.y);const home=TOWNS.find(t=>t.home);if(Math.hypot(a.x-home.gate[0],a.y-home.gate[1])>2)return'March the army home to Qingshui first.';
 for(const k in a.men)P()[k]=(P()[k]||0)+a.men[k];S.armies=list().filter(x=>x!==a);bus.emit('realmChanged');return`The ${a.n} returns to the garrison.`}
// armies walk any land except the sea, lakes, peaks, Dali and the Tibetan highlands; rivers only at bridges
const cost=(c,x,y)=>!c||c.t=='S'||c.t=='L'||c.t=='M'||c.realm=='dali'||c.realm=='tubo'?1e9:(c.t=='R'||c.t=='C')&&!c.road?1e9:dayCost(x,y);
const near=(a,x,y)=>Math.abs(a.x-x)<=1&&Math.abs(a.y-y)<=1;
// targets: enemy cities, your holdings and Song towns
export function targets(a){const L=[];for(const e of WAR.ECITIES){const st=WAR.state(e.id);L.push({k:st.held?'city':'siege',id:e.id,n:e.n,x:e.x,y:e.y,who:st.held?'your holding':WAR.ONAME[WAR.owner(e)],str:st.held?0:WAR.siegeEnemy(e).str})}
 for(const t of TOWNS)if(!t.jin&&(t.tier!='hamlet'))L.push({k:t.home?'home':'town',id:t.id,n:t.n,x:t.x,y:t.y,who:t.home?'home':'Song'});
 return L.map(t=>({...t,d:Math.round(Math.hypot(t.x-a.x,t.y-a.y))})).sort((p,q)=>p.d-q.d)}
export function order(id,k,tid){const a=list().find(x=>x.id==id);if(!a)return'';if(a.order.k=='siege'&&a.days>0&&a.order.id!=tid)a.days=0;
 const t=targets(a).find(x=>x.id==tid);if(!t)return'';const goal=t.k=='siege'||t.k=='city'?[t.x,t.y]:(TOWNS.find(x=>x.id==tid).gate||[t.x,t.y+2]);
 const path=cheapest([a.x,a.y],goal,cost);if(!path)return`No way for an army to reach ${t.n}.`;
 if(t.k=='siege'){const e=WAR.ec(tid),o=WAR.owner(e);if(!WAR.atWar(o))WAR.declare(e);}
 a.path=path.slice(1);a.order={k:t.k,id:tid,n:t.n};a.days=0;const days=Math.round(path.reduce((s,[x,y])=>s+dayCost(x,y),0));
 return`The ${a.n} marches for ${t.n}: about ${days} days.${t.k=='siege'?` ${WAR.ONAME[WAR.owner(WAR.ec(tid))]} is now at war with you.`:''}`}
export function policy(id,pol){const a=list().find(x=>x.id==id);if(a)a.pol=pol;return''}
// days pass for every army: march, then besiege
export function tick(days){if(!S.armies||!S.armies.length)return;for(const a of list().slice()){a.acc+=days;
 while(a.path.length){const[nx,ny]=a.path[0];const c=dayCost(nx,ny);if(a.acc<c)break;a.acc-=c;a.x=nx;a.y=ny;a.path.shift()}
 if(a.path.length)continue;a.acc=Math.min(a.acc,2);
 if(a.order.k=='siege'){a.days+=days;if(a.days>=10)assault(a)}
 else if(a.order.k!='idle'){ST.post(`${a.n} arrives`,`<h2>The ${a.n} reaches ${a.order.n}</h2><p>Commander ${a.cmd} reports ${size(a)} men in camp and awaits your orders.</p><button class="btn" data-close>Good</button>`);a.order={k:'idle'}}}}
// the walls are stormed after ten days of siege
function assault(a){const e=WAR.ec(a.order.id),en=WAR.siegeEnemy(e),you=str(a),r=you/Math.max(1,en.str),p=r*r/(1+r*r),win=Math.random()<p;
 const lossF=win?Math.max(.05,.35-.2*r):Math.min(.7,.3+.15/r);let lost=0;for(const k in a.men){const l=Math.round(a.men[k]*lossF);a.men[k]-=l;lost+=l}
 S.kills=(S.kills||0)+Math.round(en.str*(win?.6:.25));a.order={k:'idle'};a.days=0;const odds=`${Math.round(p*100)}% odds (your ${you} against about ${en.str} behind the walls)`;
 if(!win){ST.post(`${a.n} repulsed`,`<h2>The ${a.n} is thrown back from ${e.n}</h2><p>After ten days of siege Commander ${a.cmd} stormed the walls at ${odds} and failed. ${lost} men fell. The army camps outside, waiting for orders.</p><button class="btn" data-close>Close</button>`);
  if(size(a)<5){S.armies=list().filter(x=>x!==a);log(`The ${a.n} is broken.`)}bus.emit('realmChanged');return}
 let txt;if(a.pol=='hold'){const gar=Math.min(size(a),Math.max(10,Math.round(size(a)*.3)));let need=gar;for(const k of Object.keys(a.men)){const t=Math.min(need,a.men[k]);a.men[k]-=t;need-=t}txt=WAR.armyTakes(e.id,gar,'hold')}
 else txt=WAR.armyTakes(e.id,0,'sack');
 S.merit=(S.merit||0)+3;ST.post(`${e.n} falls`,`<h2>The ${a.n} takes ${e.n}</h2><p>After ten days of siege Commander ${a.cmd} stormed the walls at ${odds}. ${lost} men fell. ${txt}</p><button class="btn" data-close>Good</button>`);
 log(`The ${a.n} took ${e.n}.`);if(size(a)<1)S.armies=list().filter(x=>x!==a);bus.emit('realmChanged')}
// pay: 1 cash a man each month in the field
bus.on('monthHome',()=>{let n=0;for(const a of list())n+=size(a);if(!n)return;const pay=Math.round(n*(S.path=='fu'?1.2:1));S.coin-=pay;if(S.rep_last)S.rep_last.up=(S.rep_last.up||0)+pay});
// the panel for one army
export function html(id,esc,row){const a=list().find(x=>x.id==id);if(!a)return'';const t=targets(a);const here=t.find(x=>x.d<=1);
 let h=`<h2>${esc(a.n)}</h2><p class="hint">Commander ${esc(a.cmd)}. ${LEADN[S.path]||''}.</p>`+row('Men',size(a))+Object.entries(a.men).filter(([,v])=>v>0).map(([k,v])=>row('&nbsp; '+({army:'Army regulars',yamen:'Yamen soldiers',merc:'Mercenaries',priv:'Household retainers',biaoju:'Escort guards'}[k]),v)).join('')+row('Strength',str(a))+row('Orders',a.path.length?'Marching to '+esc(a.order.n)+` (${a.path.length} leagues to go)`:a.order.k=='siege'?`Besieging ${esc(a.order.n)}: day ${Math.floor(a.days)} of 10`:'In camp'+(here?' at '+esc(here.n):''));
 h+=`<h3>If a city falls</h3><p><button class="mini ${a.pol=='hold'?'on':''}" data-wx="apol:${a.id}:hold">Hold it</button> <button class="mini ${a.pol=='sack'?'on':''}" data-wx="apol:${a.id}:sack">Sack it</button></p>`;
 h+=`<h3>March on</h3>`+t.filter(x=>x.d>1).slice(0,9).map(x=>`<div class="plan"><div><b>${esc(x.n)}</b> <small>${esc(x.who)}, ${x.d} leagues${x.k=='siege'?`, defenders about ${x.str}${x.str>str(a)?' (stronger than you)':''}`:''}</small></div><button class="btn ${x.k=='siege'?'red':''}" data-wx="ago:${a.id}:${x.id}">${x.k=='siege'?'Besiege':'March'}</button></div>`).join('');
 if(here&&here.k=='home')h+=`<p><button class="btn" data-wx="adis:${a.id}">Stand down: back to the garrison</button></p>`;return h}
// the garrison panel's banner section
export function garrisonHTML(esc,row){let h=`<h3>Armies under a banner</h3><p>Men who follow you fight beside you. Men under a banner march on their own under a commander: to besiege and take cities of the Xia, Liao and Jin while you are elsewhere. ${S.path=='fu'?'A merchant\'s hired men are weaker man for man (x0.7), so bring big numbers.':S.path=='wu'?'Your regulars fight best under your officers (x1.25).':''} One banner per garrison; each man costs 1 cash a month in the field.</p>`;
 h+=list().map(a=>row(esc(a.n),`${size(a)} men, strength ${str(a)}`)).join('');
 const sp=spare();h+=row('Men who can march',sp);
 if(list().length<cap())h+=`<p>${[20,50,100].map(n=>`<button class="btn red" data-act="war" data-w="banner" data-n="${n}" ${sp>=n?'':'disabled'}>Raise ${n} under a banner</button>`).join(' ')} <button class="btn red" data-act="war" data-w="banner" data-n="${sp}" ${sp>=20?'':'disabled'}>All ${sp}</button></p>`;
 else h+=`<p class="hint">Build another garrison to raise another banner.</p>`;return h}
