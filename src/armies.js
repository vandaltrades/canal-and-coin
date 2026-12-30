import {feedPosts} from './fortWorks.js';
import {crossing,nextPatrol} from './border.js';
import {apportion} from './siegeOrders.js';
// armies.js (v0.95, Alvin): besides following you, men at the garrison can be formed into armies under a banner.
// A bannered army has its own commander and marches on the realm map without you: to a town, to hold a city,
// or to besiege and take a Xia, Liao or Jin city. A soldier's armies fight hardest; a merchant's hired men are
// weaker man for man, so a merchant needs bigger numbers to do the same.
import {S,bus,log} from './state.js';
import {TOWNS,LAIRS} from './data.js';
import {rat,cheapest,dayCost,gateOf} from './realm.js';
import * as WAR from './war.js';
import * as ST from './story.js';
import {count} from './town.js';
import * as MA from './martial.js';
import * as VET from './veterans.js';
import * as JH from './jinhost.js';
export {html,orgHTML,garrisonHTML,listHTML} from './armyui.js';

const P=()=>S.party;
export const list=()=>S.armies||(S.armies=[]);
// what one man is worth in the field, by kind, and how well the house commands them
const PER={yamen:1,biaoju:2,merc:3,army:2,priv:1.5,disc:3,
 // v1.29 garrison soldiers, bought ('xbow') or on loan ('lxbow'): they keep their own sergeants, so they fight at
 // full strength even under a merchant's banner
 archer:2.5,spear:2.5,xbow:3,cav:4.5,larcher:2.5,lspear:2.5,lxbow:3,lcav:4.5};
const REG=k=>/^l?(archer|spear|xbow|cav)$/.test(k);
export const KN={army:'Army regulars',yamen:'Yamen soldiers',merc:'Mercenaries',priv:'Household retainers',biaoju:'Escort guards',disc:'School drill sergeants',archer:'Archers (bought)',spear:'Spearmen (bought)',xbow:'Crossbowmen (bought)',cav:'Cavalry (bought)',larcher:'Archers (on loan)',lspear:'Spearmen (on loan)',lxbow:'Crossbowmen (on loan)',lcav:'Cavalry (on loan)'};
const GA=()=>window.GA||{standDown:()=>''};
export const LEAD={wu:1.25,wen:1,fu:.7};
export const LEADN={wu:'Your officers drill them as regulars',wen:'Led by a civil commissioner',fu:'Hired men under a merchant banner: brave enough, but they break sooner'};
const SURN=['Han','Yue','Zhang','Liu','Wang','Zhao','Li','Yang','Wu','Guo','Shi','Ma'],GIVEN=['Shizhong','Fei','Jun','Guang','De','Kui','Tong','Zhen','Yan','Hu','Bao','Rong'];
const BANNERS=['Black Tiger','Red Phoenix','Iron Pine','White Horse','Thunder','Green River','Golden Wing','Mountain Wolf'];
export function str(a){const L=LEAD[S.path]||1;let s=0;for(const k in a.men)s+=(a.men[k]||0)*(PER[k]||1)*(REG(k)?Math.max(1,L):L);return Math.round(s*(a.drill?1.05:1)*VET.mult(a.xp))}
export const size=a=>Object.values(a.men).reduce((x,y)=>x+y,0);
export const cap=()=>Math.max(1,count('garrison'));// one banner per garrison
// which men the house may put under a banner
// v1.24 (Alvin): school drill sergeants posted to the army count as men for a banner ('disc'); each is a named
// graduate, kept in a.discs, who goes back to the school's army post when the banner stands down.
const KINDS=()=>S.path=='fu'?['priv','merc','biaoju','disc']:S.path=='wu'?['army','disc','merc','yamen']:['army','yamen','merc','disc'];
const avail=k=>k=='disc'?MA.drillers().length:(P()[k]||0);
export const spare=()=>KINDS().reduce((a,k)=>a+avail(k),0);
export const spareParts=()=>KINDS().map(k=>[k,avail(k)]).filter(x=>x[1]>0);
function take(a,k,n){if(n<=0)return 0;a.xp=VET.blend(a.xp,size(a),k=='disc'?3:VET.xpOf(k),n);if(k=='disc'){const ids=MA.toBanner(n,a.id);a.discs=(a.discs||[]).concat(ids);n=ids.length}else P()[k]-=n;a.men[k]=(a.men[k]||0)+n;return n}
// v1.29: bought garrison soldiers join your trained troops; borrowed ones go back to their own garrison
function giveBack(a,k,n){if(n<=0)return;if(k=='disc'){const ids=(a.discs||[]).splice(0,n);MA.fromBanner(ids)}else if(/^l(archer|spear|xbow|cav)$/.test(k))GA().standDown({men:{[k]:n}});else if(REG(k)){S.troops=S.troops||{archer:0,spear:0,xbow:0,cav:0};S.troops[k]=(S.troops[k]||0)+n}else P()[k]=(P()[k]||0)+n}
// the named sergeants who fell: the banner's disc count went down in a fight
export function trimDisc(a){const L=a.discs||[];const keep=a.men.disc||0;if(L.length>keep){const dead=MA.killGrads(L.splice(keep));if(dead.length)log(`Fallen under the ${a.n}: ${dead.join(', ')}.`)}}
export function form(n){n=Math.floor(+n);if(S.visiting)return'Raise banners in your own town.';if(list().filter(b=>!b.from).length>=cap())return`One banner army per garrison: build another garrison to raise more.`;
 if(n<20)return'A banner army needs at least 20 men.';if(spare()<n)return`You have only ${spare()} men who can march under a banner.`;
 const home=TOWNS.find(t=>t.home);const[x,y]=home.gate;const a=newBanner(x,y,{});list().pop();
 let left=n;for(const k of KINDS()){left-=take(a,k,Math.min(left,avail(k)));if(!left)break}
 list().push(a);log(`The ${a.n} is raised: ${n} men under Commander ${a.cmd}.`);bus.emit('realmChanged');return`The ${a.n} is raised: ${n} men under Commander ${a.cmd}. Give it orders on the realm map.`}
function newBanner(x,y,men){const i=list().length+(S.bannerN||0);S.bannerN=(S.bannerN||0)+1;
 const a={id:'b'+Date.now()%1e7+i,n:BANNERS[i%BANNERS.length]+' Banner',cmd:SURN[(i*5+3)%12]+' '+GIVEN[(i*7+1)%12],men,discs:[],x,y,path:[],acc:0,order:{k:'idle'},pol:'hold',days:0};list().push(a);return a}
// v1.29: a banner raised at a garrison city from borrowed or bought men; it does not count against the garrison limit
export function raiseAt(x,y,men,from){const a=newBanner(x,y,men);a.from=from;bus.emit('realmChanged');return a}
// banners left with no men are struck
export function prune(){const before=list().length;S.armies=list().filter(a=>size(a)>0);if(S.armies.length!=before)bus.emit('realmChanged')}
export function disband(id){const a=list().find(x=>x.id==id);if(!a)return'';const t=rat(a.x,a.y);const home=TOWNS.find(t=>t.home);if(Math.hypot(a.x-home.gate[0],a.y-home.gate[1])>2)return'March the army home to Qingshui first.';
 for(const k in a.men)giveBack(a,k,a.men[k]);S.armies=list().filter(x=>x!==a);bus.emit('realmChanged');return`The ${a.n} returns to the garrison.`}
// armies walk any land except the sea, lakes, peaks, Dali and the Tibetan highlands; rivers only at bridges
const cost=(c,x,y)=>!c||c.t=='S'||c.t=='L'||c.realm=='dali'||c.realm=='tubo'?1e9:(c.t=='R'||c.t=='C')&&!c.road?1e9:dayCost(x,y);
const near=(a,x,y)=>Math.abs(a.x-x)<=1&&Math.abs(a.y-y)<=1;
// targets: enemy cities, your holdings and Song towns
export function targets(a){const L=[];for(const e of WAR.ECITIES){const st=WAR.state(e.id);L.push({k:st.held?'city':'siege',id:e.id,n:e.n,x:e.x,y:e.y,who:st.held?'your holding':WAR.ONAME[WAR.owner(e)],str:st.held?0:WAR.siegeEnemy(e).str})}
 for(const t of TOWNS)if(t.tier!='hamlet')L.push(t.jin?{k:'retake',id:t.id,n:t.n,x:t.x,y:t.y,who:'taken by the Jin',str:JH.garrison(t.id)}:{k:t.home?'home':'town',id:t.id,n:t.n,x:t.x,y:t.y,who:t.home?'home':'Song'});
 // v1.46 (Alvin: "the banner armies cannot march to the bandits on the hills"): lairs and the Black Reed fortress
 for(const Lr of LAIRS)if(!(S.lairs||{})[Lr.id])L.push({k:'lair',id:Lr.id,n:Lr.n,x:Lr.x,y:Lr.y,who:Lr.k=='bandit'?'bandits in the hills':'man-eaters in the wild hills',str:Lr.str});
 {const F=fortT();if(F)L.push(F)}
 return L.map(t=>({...t,d:Math.round(Math.hypot(t.x-a.x,t.y-a.y))})).sort((p,q)=>p.d-q.d)}
const FTw=()=>window.FT;
function fortT(){const F=FTw();if(!F||!F.fort||F.fort().gone)return null;const sp=F.place();if(!sp)return null;return{k:'fort',id:'fort',n:F.FORT.n,x:sp[0],y:sp[1],who:'outlaws of the marsh',str:F.fort().str}}
export const isRaid=k=>k=='lair'||k=='fort';
export function order(id,k,tid){const a=list().find(x=>x.id==id);if(!a)return'';if(a.order.k=='siege'&&a.days>0&&a.order.id!=tid)a.days=0;
 const t=targets(a).find(x=>x.id==tid);if(!t)return'';const goal=t.k=='siege'||t.k=='city'||isRaid(t.k)?[t.x,t.y]:(TOWNS.find(x=>x.id==tid).gate||[t.x,t.y+2]);if(t.k=='retake'&&a.order.k=='retake'&&a.order.id!=tid)a.days=0;
 const path=cheapest([a.x,a.y],goal,cost);if(!path)return`No way for an army to reach ${t.n}.`;
 if(t.k=='siege'){const e=WAR.ec(tid),o=WAR.owner(e);if(!WAR.atWar(o))WAR.declare(e);}
 delete a.halt;a.path=path.slice(1);a.order={k:t.k,id:tid,n:t.n};a.days=0;const days=Math.round(path.reduce((s,[x,y])=>s+dayCost(x,y),0));
 return`The ${a.n} marches ${isRaid(t.k)?'to attack the':'for'} ${t.n}: about ${days} days.${isRaid(t.k)?` Defenders about ${t.str}, your strength ${str(a)}.`:''}${t.k=='siege'?` ${WAR.ONAME[WAR.owner(WAR.ec(tid))]} is now at war with you.`:''}`}
export function policy(id,pol){const a=list().find(x=>x.id==id);if(a)a.pol=pol;return''}
// days pass for every army: march, then besiege
export function tick(days){feedPosts(days);if(!S.armies||!S.armies.length)return;for(const a of list().slice()){a.acc+=days;
 while(a.path.length){const[nx,ny]=a.path[0];const c=dayCost(nx,ny);if(a.acc<c)break;
 if(crossing(a,[a.x,a.y],[nx,ny],true)){a.acc=0;break}
 a.acc-=c;a.x=nx;a.y=ny;a.path.shift()}
 if(a.path.length)continue;a.acc=Math.min(a.acc,2);
 if(a.order.k==='garrison'){a.acc=0;continue}
 if(a.order.k==='patrol'){nextPatrol(a);continue}
 if(a.order.k=='siege'){a.days+=days;if(a.days>=10)assault(a)}
 else if(a.order.k=='retake'){a.days+=days;if(a.days>=10)JH.retake(a,a.order.id)}
 // v1.46: at a lair or the marsh fortress the banner attacks at once, waiting up to five days for banners still on the way
 else if(isRaid(a.order.k)){a.days+=days;const late=list().some(b=>b!==a&&b.order.k==a.order.k&&b.order.id==a.order.id&&b.path.length);if(!late||a.days>=5)raid(a)}
 else if(a.order.k=='go'){a.order={k:'idle'};log(`The ${a.n} halts and makes camp.`);bus.emit('bannerCamp',a)}
 else if(a.order.k!='idle'){bus.emit('bannerCamp',a);ST.post(`${a.n} arrives`,`<h2>The ${a.n} reaches ${a.order.n}</h2><p>Commander ${a.cmd} reports ${size(a)} men in camp and awaits your orders.</p><button class="btn" data-close>Good</button>`);a.order={k:'idle'}}}}
// the walls are stormed after ten days of siege
// v1.22 (Alvin): every banner camped before the same city storms it together; strengths add up, losses are shared
export const besiegers=id=>list().filter(b=>b.order.k=='siege'&&b.order.id==id&&!b.path.length);
// v1.46: banners storm a bandit lair, a beast den or the marsh fortress together. No ten-day siege: the hill
// forts are stockades, so the fight is at once. A win clears the lair exactly as the hero's own fight would.
export const raiders=(k,id)=>list().filter(b=>b.order.k==k&&b.order.id==id&&!b.path.length);
export function raid(a,decision=null){const k=a.order.k,id=a.order.id;let en,nm,beasts=false;
 if(k=='lair'){const L=LAIRS.find(l=>l.id==id);if(!L||(S.lairs||{})[id]){a.order={k:'idle'};a.days=0;return}en=L.str;nm=L.n;beasts=L.k!='bandit'}
 else{const F=fortT();if(!F){a.order={k:'idle'};a.days=0;return}en=F.str;nm=F.n}
 const grp=raiders(k,id);if(!grp.includes(a))grp.push(a);const you=grp.reduce((t,b)=>t+str(b),0),r=you/Math.max(1,en),p=r*r/(1+r*r);
 if(!beasts&&!decision){
  const order={name:nm,stats:{field:true,x:a.x,y:a.y,k:'bandit',you,str:en,roster:grp.map(b=>({...b.men}))},
   resolve:d=>{if(a.order.k===k&&a.order.id===id)raid(a,d)}};
  bus.emit('commandField',order);if(order.accepted)return
 }
 const win=decision?decision.win:Math.random()<p;
 const lossF=(win?Math.max(.03,.25-.15*r):Math.min(.5,.2+.1/r))*(beasts?.5:1);let lost=0;
 for(const [i,b] of grp.entries()){
  if(decision){for(const [kind,n] of Object.entries(decision.casualties[i])){b.men[kind]-=n;lost+=n}}
  else{const l=Math.min(size(b),Math.round(size(b)*lossF));moveMen(b,{},l);lost+=l}
  trimDisc(b);b.order={k:'idle'};b.days=0}
 const allN=grp.length>1?grp.map(b=>b.n).join(', ')+' attack together. ':'';const odds=decision?'your command':`${Math.round(p*100)}% odds (your ${you} against about ${en})`;
 if(!win){ST.post(`${a.n} beaten back`,`<h2>The attack on the ${esc0(nm)} fails</h2><p>${allN}Commander ${a.cmd} led the assault at ${odds} and was thrown back. ${lost} men fell. The banner${grp.length>1?'s camp':' camps'} below, waiting for orders: bring more men or merge banners and try again.</p><button class="btn" data-close>Close</button>`);
  log(`The ${a.n} was beaten back from the ${nm}.`);S.armies=list().filter(b=>size(b)>=5);bus.emit('realmChanged');return 'lost'}
 let txt;if(k=='lair'){const L=LAIRS.find(l=>l.id==id);S.lairs=S.lairs||{};S.lairs[id]=1;S.cleared=(S.cleared||0)+1;S.rep.people+=4;S.coin+=L.loot;S.kills=(S.kills||0)+Math.round(en*.5);
  txt=`The ${L.n.toLowerCase()} is cleared: ${L.loot} cash in spoils, and the highlands around it are safe to cross. Caravans and envoys on nearby roads are no longer robbed.`;
  log(`The ${a.n} cleared the ${L.n}. The highlands around it are safe to cross.`);bus.emit('lairByBanner',L);bus.emit('lairCleared')}
 else{txt=FTw().storm()}
 for(const b of grp)VET.bannerWin(b,1);S.merit=(S.merit||0)+2;
 ST.post(`${nm} taken`,`<h2>The ${a.n} takes the ${esc0(nm)}</h2><p>${allN}Commander ${a.cmd} attacked at ${odds}. ${lost} men fell. ${txt}</p><button class="btn" data-close>Good</button>`);
 S.armies=list().filter(b=>size(b)>=1);bus.emit('realmChanged');return 'won'}
const esc0=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function assault(a,decision=null){const e=WAR.ec(a.order.id),en=WAR.siegeEnemy(e),grp=besiegers(a.order.id);if(!grp.includes(a))grp.push(a);for(const b of grp)b._b=size(b);const you=grp.reduce((t,b)=>t+str(b),0),r=you/Math.max(1,en.str),p=r*r/(1+r*r);
 const siege={city:e.id,you,arch:grp.reduce((n,b)=>n+(b.men.archer||0)+(b.men.xbow||0)+(b.men.lxbow||0),0),men:grp.reduce((n,b)=>n+b._b,0),cavalry:grp.reduce((n,b)=>n+(b.men.cav||0)+(b.men.lcav||0),0),foe:WAR.cityStr(e),str:en.str};
 if(!decision){
  const order={name:e.n,stats:{...siege,roster:grp.map(b=>({...b.men}))},resolve:outcome=>{
   if(a.order.k!=='siege'||a.order.id!==e.id)return;
   assault(a,{...outcome,gate:order.stats.gate})
  }};
  bus.emit('commandSiege',order);
  if(order.accepted)return
 }
 const win=decision?decision.win:Math.random()<p;
 siege.win=win;siege.gate=decision?.gate||0;
 const casualties=decision?(decision.casualties||apportion(grp.map(b=>b.men),decision.loss)):null;
 const lossF=win?Math.max(.05,.35-.2*r):Math.min(.7,.3+.15/r);let lost=0;for(const b of grp){for(const k in b.men){const l=casualties?(casualties[grp.indexOf(b)][k]||0):Math.round(b.men[k]*lossF);b.men[k]-=l;lost+=l}b.order={k:'idle'};b.days=0}
 siege.lost=lost;
 S.kills=(S.kills||0)+Math.round(en.str*(win?.6:decision&&!decision.elapsed?0:.25));const odds=decision?'your command ('+you+' against '+en.str+')':`${Math.round(p*100)}% odds (your ${you} against about ${en.str} behind the walls)`;
 const allN=grp.length>1?grp.map(b=>b.n).join(', ')+' storm together. ':'';
 if(grp.length>1){// the garrison and the spoils come from the whole host: pool the men into the leading banner for the code below, then share them back
  grp.forEach(trimDisc);for(const b of grp)if(b!==a){for(const k in b.men){a.men[k]=(a.men[k]||0)+b.men[k];b.men[k]=0}a.discs=(a.discs||[]).concat(b.discs||[]);b.discs=[];b._pool=1}}
 if(!win){share(a,grp);grp.forEach(trimDisc);ST.post(`${a.n} repulsed`,`<h2>The ${a.n} is thrown back from ${e.n}</h2><p>${allN}After ten days of siege Commander ${a.cmd} stormed the walls at ${odds} and failed. ${lost} men fell. The army camps outside, waiting for orders.</p><button class="btn" data-close>Close</button>`).siege=siege;
  if(size(a)<5){S.armies=list().filter(x=>x!==a);log(`The ${a.n} is broken.`)}bus.emit('realmChanged');return}
 let txt;if(a.pol=='hold'){const gar=Math.min(size(a),Math.max(10,Math.round(size(a)*.3)));let need=gar;for(const k of Object.keys(a.men).sort((x,y)=>(x=='disc')-(y=='disc'))){const t=Math.min(need,a.men[k]);a.men[k]-=t;need-=t;if(k=='disc'&&t)MA.fromBanner((a.discs||[]).splice(0,t))}txt=WAR.armyTakes(e.id,gar,'hold')}
 else txt=WAR.armyTakes(e.id,0,'sack');
 share(a,grp);grp.forEach(trimDisc);for(const b of grp)if(size(b)>0)VET.bannerWin(b,2);S.merit=(S.merit||0)+3;ST.post(`${e.n} falls`,`<h2>The ${a.n} takes ${e.n}</h2><p>${allN}After ten days of siege Commander ${a.cmd} stormed the walls at ${odds}. ${lost} men fell. ${txt}</p><button class="btn" data-close>Good</button>`).siege=siege;
 log(`The ${a.n} took ${e.n}.`);if(size(a)<1)S.armies=list().filter(x=>x!==a);bus.emit('realmChanged')}
// hand the pooled men back to each banner in proportion to what it brought (before losses)
function share(a,grp){const others=grp.filter(b=>b!==a&&b._pool);const sum=grp.reduce((t,b)=>t+(b._b||0),0)||1;
 for(const b of others){const f=(b._b||0)/sum;for(const k in a.men){const t=Math.floor(a.men[k]*f);b.men[k]=(b.men[k]||0)+t;a.men[k]-=t}b.discs=(a.discs||[]).splice(0,Math.min(b.men.disc||0,(a.discs||[]).length));delete b._pool}
 for(const b of grp)delete b._b;S.armies=list().filter(b=>size(b)>=1)}
// pay: 1 cash a man each month in the field
bus.on('monthHome',()=>{let n=0;for(const a of list())n+=size(a);if(!n)return;const pay=Math.round(n*(S.path=='fu'?1.2:1));S.coin-=pay;if(S.rep_last)S.rep_last.up=(S.rep_last.up||0)+pay});
// v1.47: the panels themselves (orders, combined army, garrison, realm list) live in armyui.js
// v1.22: each banner flies its own colour, so armies can be told apart on the map and in town
const COL={'Black':'#2a2a2e','Red':'#b8342a','Iron':'#5a6a78','White':'#e8e2d0','Thunder':'#6a4aa0','Green':'#2f7a4a','Golden':'#d8a830','Mountain':'#7a5a3a'};
export const colOf=a=>COL[a.n.split(' ')[0]]||'#b8342a';
// in camp at home: standing still within two leagues of Qingshui's gate. Such an army also shows inside the town.
export function atHome(a){const home=TOWNS.find(t=>t.home);return !a.path.length&&Math.hypot(a.x-home.gate[0],a.y-home.gate[1])<=2}

// v1.22 (Alvin): armies are steered like the hero. March to any tile; an enemy city there means a siege, your own
// town a march to its gate.
export function moveTo(id,x,y){const a=list().find(b=>b.id==id);if(!a)return'';const c=rat(x,y);
 if(c&&c.ecity)return order(id,'go',c.ecity);if(c&&c.lair&&!(S.lairs||{})[c.lair])return order(id,'go',c.lair);if(c&&c.fort&&fortT())return order(id,'go','fort');if(c&&c.town){const t=TOWNS.find(t=>t.id==c.town);if(t&&t.tier!='hamlet')return order(id,'go',t.id)}
 if(a.order.k=='siege'&&a.days>0)a.days=0;const path=cheapest([a.x,a.y],[x,y],cost);if(!path)return`The ${a.n} cannot reach that spot (sea, peaks or a river without a bridge).`;
 delete a.halt;a.path=path.slice(1);a.order={k:'go',id:null,n:'the field'};a.days=0;return''}
// men change banners only when the two armies stand within a league of each other
export const close=(a,b)=>Math.abs(a.x-b.x)<=1&&Math.abs(a.y-b.y)<=1;
export function friends(id){const a=list().find(b=>b.id==id);return a?list().filter(b=>b!==a&&close(a,b)):[]}
function moveMen(from,to,n){let left=Math.min(n,size(from));const tot=size(from)||1;const ks=Object.keys(from.men).filter(k=>from.men[k]>0);
 for(const k of ks){const t=Math.min(from.men[k],Math.round(n*from.men[k]/tot),left);from.men[k]-=t;to[k]=(to[k]||0)+t;left-=t}
 for(const k of ks){if(!left)break;const t=Math.min(from.men[k],left);from.men[k]-=t;to[k]=(to[k]||0)+t;left-=t}}
export function transfer(fid,tid,n){const a=list().find(b=>b.id==fid),b=list().find(x=>x.id==tid);if(!a||!b)return'';if(!close(a,b))return`The ${b.n} is too far away: bring the two armies together first.`;
 n=Math.min(Math.floor(+n),size(a));if(n<1)return'';b.xp=VET.blend(b.xp,size(b),a.xp,Math.min(n,size(a)));const d0=a.men.disc||0;moveMen(a,b.men,n);{const moved=d0-(a.men.disc||0);if(moved>0)b.discs=(b.discs||[]).concat((a.discs||[]).splice(0,moved))}let t=`${n} men march from the ${a.n} to the ${b.n}.`;
 if(size(a)<1){S.armies=list().filter(x=>x!==a);t+=` The ${a.n} is folded into the ${b.n}.`}bus.emit('realmChanged');return t}
// at home the garrison can top an army up, or take men back
export function reinforce(id,n){const a=list().find(b=>b.id==id);if(!a)return'';if(!atHome(a))return'Only an army camped at Qingshui can draw men from the garrison.';
 n=Math.min(Math.floor(+n),spare());if(n<1)return'No spare men in the garrison.';let left=n;for(const k of KINDS()){left-=take(a,k,Math.min(left,avail(k)));if(!left)break}bus.emit('realmChanged');return`${n} men from the garrison join the ${a.n}.`}
export function release(id,n){const a=list().find(b=>b.id==id);if(!a)return'';if(!atHome(a))return'March the army home to Qingshui first.';
 n=Math.min(Math.floor(+n),size(a)-1);if(n<1)return'';const to={};moveMen(a,to,n);for(const k in to)giveBack(a,k,to[k]);bus.emit('realmChanged');return`${n} men of the ${a.n} return to the garrison.`}

// v1.24: banners camped at Qingshui stand in the town's defence (the realm resolver and the Jin assault both count them)
export const homeStr=()=>list().filter(atHome).reduce((t,a)=>t+str(a),0);
// a fight at home cost a banner n men: spread the losses over its kinds, and bury the named sergeants who fell
export function loseMen(id,n){const a=list().find(b=>b.id==id);if(!a||n<1)return;moveMen(a,{},Math.min(n,size(a)));trimDisc(a);if(size(a)<1)S.armies=list().filter(x=>x!==a)}

// v1.46 (Alvin: "the combined army panel should give me an easy option to split / merge / reallocate banners").
// Splitting makes a detachment banner on the same spot: it does not use up a garrison's banner, and folds back in
// when merged. Men only change banners where the banners stand together; "Gather" marches them to one spot first.
export const byId=id=>list().find(b=>b.id==id);
export function split(id,n){const a=byId(id);if(!a)return'';n=Math.floor(+n);if(!(n>=1)||n>=size(a))return`Keep at least one man in the ${a.n}: split off between 1 and ${size(a)-1}.`;
 const b=newBanner(a.x,a.y,{});b.from=a.from||'split';b.xp=a.xp;b.pol=a.pol;b.drill=a.drill;const d0=a.men.disc||0;moveMen(a,b.men,n);{const moved=d0-(a.men.disc||0);if(moved>0)b.discs=(a.discs||[]).splice(0,moved)}
 if(a.path.length){b.path=a.path.slice();b.order={...a.order};b.acc=a.acc}
 bus.emit('realmChanged');return`${n} men split off from the ${a.n} as the ${b.n} under Commander ${b.cmd}.`}
// everything in the same spot as `into` folds into it
export function merge(into,ids){const t=byId(into);if(!t)return'';const out=[];for(const id of ids){const a=byId(id);if(!a||a===t)continue;if(!close(a,t))continue;out.push(a.n);transfer(a.id,t.id,size(a))}
 return out.length?`${out.join(', ')} ${out.length>1?'are':'is'} folded into the ${t.n}: ${size(t)} men.`:'No other banner stands with it: gather them first.'}
// even the men out between banners standing together
export function balance(ids){const L=ids.map(byId).filter(Boolean);if(L.length<2)return'';const g=L.filter(b=>close(b,L[0]));if(g.length<2)return'Those banners are apart: gather them first.';
 const tot=g.reduce((s,b)=>s+size(b),0),each=Math.floor(tot/g.length);let rem=tot-each*g.length;const want=new Map(g.map(b=>[b,each+(rem-->0?1:0)]));
 for(let guard=0;guard<20;guard++){const give=g.find(b=>size(b)>want.get(b)),take=g.find(b=>size(b)<want.get(b));if(!give||!take)break;
  const n=Math.min(size(give)-want.get(give),want.get(take)-size(take));const keepFrom=S.armies.length;transfer(give.id,take.id,n);if(S.armies.length<keepFrom)break}
 return`The men are shared out: ${g.map(b=>`${b.n.replace(' Banner','')} ${size(b)}`).join(', ')}.`}
// march the others to one banner's camp, so they can merge or attack together
export function gather(to,ids){const t=byId(to);if(!t)return'';let n=0;for(const id of ids){const a=byId(id);if(!a||a===t||close(a,t))continue;moveTo(a.id,t.x,t.y);if(a.path.length)n++}
 return n?`${n} banner${n>1?'s march':' marches'} to join the ${t.n}.`:'They already stand together.'}
// groups of banners standing within a league of each other
export function clusters(ids){const L=ids.map(byId).filter(Boolean),out=[];for(const a of L){const g=out.find(G=>G.some(b=>close(a,b)));if(g)g.push(a);else out.push([a])}return out}
