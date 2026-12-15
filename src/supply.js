// supply.js (v1.15, Alvin: "once I buy a village, the new village will contribute Qingshui in lacking resources if needed.
// each village produces a unique resource"). Every town or village you can own has one speciality that no other one makes.
// Once it is yours, it piles that good up in its own storehouse each month. When Qingshui runs short of it, the headman
// loads a wagon: it walks the realm road (you can see it on the map, and bandits can rob it), comes in at Qingshui's road
// gate and drives to your warehouse, where porters carry the loads inside.
import {S,bus,log} from './state.js';
import {TOWNS,GN,B,qty} from './data.js';
import {realmPath,pathDays} from './realm.js';
import * as T from './town.js';
import {convoys} from './convoy.js';
import * as OWN from './owned.js';

// one good per town, none repeated (checked by tests/village-supply.cjs)
export const SPEC={
 reedbank:'fish',pineridge:'logs',saltmarsh:'salt',teacliff:'leaves',
 jingdezhen:'porcelain',wuzhen:'silk',longquan:'arms',jianyang:'books',shexian:'paper',
 suzhou:'rice',jiankang:'stone',yangzhou:'copper',mingzhou:'gold',quanzhou:'arom',linan:'wine',
 changan:'iron',luoyang:'wheat',daming:'soy',jiangling:'planks',tanzhou:'tiles',hongzhou:'clay',fuzhou:'tea',chengdu:'pepper',
 lanzhou:'hide',xining:'horse',yanan:'armour',daizhou:'stock',xiongzhou:'silver'};
export const WHY={reedbank:'Huai river fish',pineridge:'pine logs from the Dabie hills',saltmarsh:'sea salt boiled on the shore',teacliff:'fresh-picked Wuyi tea leaves',
 jingdezhen:'white porcelain from a hundred kilns',wuzhen:'silk from its looms',longquan:'Longquan swords, famous since antiquity',jianyang:'cheap printed classics',shexian:'Huizhou paper',
 suzhou:'rice ("when Su and Hu ripen, the realm has enough")',jiankang:'stone from the Mufu hills',yangzhou:'copper for its mirror casters',mingzhou:'gold brought by Japanese ships',quanzhou:'frankincense and aromatics off the southern ships',linan:'the famous wine of the West Lake shops',
 changan:'iron from the Wei valley',luoyang:'wheat from the central plain',daming:'soybeans of the Hebei plain',jiangling:'planks from timber rafted down the Yangzi',tanzhou:'roof tiles from the Tongguan kilns',hongzhou:'fine kiln clay',fuzhou:'pressed tribute tea',chengdu:'Sichuan pepper',
 lanzhou:'hides traded by the Tibetan tribes',xining:'Qingtang horses',yanan:'lamellar armour from the frontier armouries',daizhou:'livestock from the passes',xiongzhou:'Liao silver from the border market'};
for(const tw of TOWNS){const g=SPEC[tw.id];if(g){tw.spec=g;if(tw.pro&&!tw.pro.includes(g))tw.pro.push(g)}}

const home=()=>TOWNS.find(t=>t.home);
const tierOf=tw=>tw.tier=='hamlet'?0:tw.tier=='village'?1:2;
export const rate=tw=>[3,4,6][tierOf(tw)]+OWN.bonus(tw.id).rate;
export const cap=tw=>[20,30,50][tierOf(tw)]+OWN.bonus(tw.id).cap;
export const ownedTowns=()=>(S.towns||[]).map(i=>TOWNS[i]).filter(tw=>tw&&tw.spec);
export function st(tw){S.vsup=S.vsup||{};let s=S.vsup[tw.id];if(!s){s=S.vsup[tw.id]={st:Math.round(cap(tw)/2),note:''}}if(!s.got)s.got={};return s}
const MATS=new Set();for(const k in B){const m=B[k].mat;if(m)for(const g in m)MATS.add(g)}
const onWay=g=>convoys().filter(c=>c.sup&&c.to=='home').reduce((a,c)=>a+(c.cargo[g]||0),0)+(S.supW||[]).filter(w=>w.g==g).reduce((a,w)=>a+w.n,0);
const roomAtHome=g=>T.atHome(()=>{let r=0;for(const b of T.blds())if(B[b.k].kind=='store'&&T.done(b))r+=(B[b.k].perGood?T.roomFor(b,g):B[b.k].cap-Object.values(b.st).reduce((a,c)=>a+c,0));return r});

// how much of g Qingshui should keep: building materials and workshop inputs it uses, and any food when the larder looks thin
export function want(g){return T.atHome(()=>{let w=0;
 if(MATS.has(g))w+=10;
 for(const b of T.blds()){const j=b.site||b.upg;if(j&&j.need&&j.need[g])w+=Math.max(0,j.need[g]-(j.have[g]||0));const D=B[b.k];if(!b.site&&D.kind=='make'&&D.in&&D.in[g])w+=D.in[g]*4}
 return w})}
export function foodAlarm(){return T.atHome(()=>{const fs=T.foodStats();return (S.foodStage&&S.foodStage!='ok')||fs.left<4?Math.max(20,Math.ceil(fs.need*3)):0})}
// what Qingshui lacks of g right now (after what is already on the road)
export function lack(g){const have=T.atHome(()=>T.total(g)),way=onWay(g);let short=want(g)-have-way;if(T.FOOD.includes(g)){const fa=foodAlarm();if(fa)short=Math.max(short,fa-way)}return Math.max(0,short)}

function startOf(tw){return tw.gate||[tw.x,tw.y+1]}
const busy=tw=>convoys().some(c=>c.sup&&c.from==tw.id);
function spawn(tw,to,g,n,p){const dest=to?to.n:'Qingshui';
 const c={id:(S.cvid=(S.cvid||0)+1),sup:to?2:1,from:tw.id,to:to?to.id:'home',path:[startOf(tw),...p],i:0,cargo:{[g]:n},escort:'guards',str:20+(tw.def||0),st:'in',take:0,dest,lbl:qty(n,g)+' for '+dest};
 convoys().push(c);bus.emit('convoys');return c}
// v1.26: a town's storehouse also holds goods your other towns shared with it (s.got); Qingshui still comes first for those
const holders=g=>ownedTowns().filter(tw=>tw.spec!=g&&(st(tw).got||{})[g]>0);
function toQingshui(tw,g,n,shared){const s=st(tw);const a=startOf(tw),b=home().gate;const p=realmPath(a,b);if(!p){s.note='No road to Qingshui';return 0}
 if(shared){s.got[g]-=n;if(s.got[g]<=0)delete s.got[g]}else s.st-=n;spawn(tw,null,g,n,p);s.note=`Sent ${qty(n,g)} to Qingshui (about ${pathDays(p)} days)`;
 log(`Qingshui is short of ${GN[g].toLowerCase()}. ${tw.n} sends ${porters(n)} porters with ${n} loads, about ${pathDays(p)} days on the road.`);bus.emit('toast',`${tw.n} sends ${qty(n,g)} to Qingshui`);return n}
// returns true when Qingshui does not need this town's speciality now, so its surplus may go elsewhere
function dispatch(tw){const s=st(tw),g=tw.spec;if(busy(tw))return 0;
 const short=lack(g);if(!short)return 1;
 if(s.st<1){s.note='Qingshui needs it, but the storehouse is empty';return 0}
 const room=roomAtHome(g);if(room<3){s.note='Qingshui needs it, but your stores are full';return 1}
 const n=Math.min(s.st,short,30,room);if(n<3&&n<s.st&&!T.FOOD.includes(g))return 1;
 toQingshui(tw,g,n,0);return 0}
// v1.26 (Alvin: "automatic sharing of resources with the nearest town, but prioritising Qingshui. Once its needs are met,
// excess goods get physically transported to the other"). When Qingshui has enough of a town's speciality and the
// storehouse is filling up, the surplus is carried by porters along the realm road to your nearest other town.
export const KEEP=tw=>Math.ceil(cap(tw)*.3),FULL=tw=>Math.ceil(cap(tw)*.6);
const gotN=s=>Object.values(s.got||{}).reduce((a,c)=>a+c,0);
export const gotCap=tw=>cap(tw);
const pathMemo=new Map();
function road(a,b){const k=a.id+'>'+b.id;if(!pathMemo.has(k))pathMemo.set(k,realmPath(startOf(a),startOf(b)));return pathMemo.get(k)}
// the other towns you own, nearest first by days on the road
export function neighbours(tw){return ownedTowns().filter(o=>o!=tw).map(o=>({tw:o,p:road(tw,o)})).filter(x=>x.p).map(x=>({...x,d:pathDays(x.p)})).sort((a,b)=>a.d-b.d)}
export const porters=n=>Math.max(2,Math.min(6,Math.ceil(n/5)));
function share(tw){const s=st(tw),g=tw.spec;if(s.st<FULL(tw)){s.note=`Qingshui has enough; the surplus goes out once the storehouse holds ${FULL(tw)}`;return}
 const N=neighbours(tw);if(!N.length){s.note=ownedTowns().length>1?'Qingshui has enough; no road to your other towns':'Qingshui has enough; buy another town to share the surplus with';return}
 for(const{tw:o,p,d}of N){const room=gotCap(o)-gotN(st(o))-onRoadTo(o);if(room<4)continue;
  const n=Math.min(s.st-KEEP(tw),room,30);if(n<4)return;s.st-=n;spawn(tw,o,g,n,p);s.note=`Qingshui has enough: sent ${qty(n,g)} to ${o.n} (about ${d} days)`;
  log(`Qingshui has all the ${GN[g].toLowerCase()} it needs, so ${tw.n} sends its surplus: ${porters(n)} porters carry ${n} loads to ${o.n}, about ${d} days on the road.`);bus.emit('toast',`${tw.n} shares ${qty(n,g)} with ${o.n}`);return}
 s.note='Qingshui has enough, and your other towns\' storehouses are full'}
const onRoadTo=o=>convoys().filter(c=>c.sup==2&&c.to==o.id).reduce((a,c)=>a+Object.values(c.cargo).reduce((x,y)=>x+y,0),0);
// shared stock goes back to Qingshui first when it runs short, from the town nearest home
function recall(){const done=new Set();for(const g of new Set(ownedTowns().flatMap(tw=>Object.keys(st(tw).got||{})))){let short=lack(g);if(!short)continue;
  const L=holders(g).filter(tw=>!busy(tw)&&!done.has(tw.id));const h=home();L.sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y));
  for(const tw of L){if(short<=0)break;const room=roomAtHome(g);if(room<3)return;const n=Math.min(st(tw).got[g],short,30,room);if(n<1)continue;if(toQingshui(tw,g,n,1)){short-=n;done.add(tw.id)}}}}
// Qingshui first: its own shortages, then shared stock called home, and only then surplus to your other towns
export function check(){const free=ownedTowns().filter(tw=>dispatch(tw));recall();for(const tw of free)if(!busy(tw))share(tw)}

// each month owned towns make their speciality
// v1.26: a town that receives your other towns' goods uses up to 2 of each a month, and each kind it uses
// lets it make one more of its own speciality the next month (at most +3)
bus.on('month',()=>{for(const tw of ownedTowns()){const s=st(tw);s.st=Math.min(cap(tw),s.st+rate(tw)+(s.boost||0));let used=0;
 for(const g in s.got){const k=Math.min(2,s.got[g]);if(k>0){s.got[g]-=k;used++}if(s.got[g]<=0)delete s.got[g]}s.boost=Math.min(3,used)}});
// porters with your surplus reach another town of yours
function shareIn(c){const g=Object.keys(c.cargo)[0],n=g?c.cargo[g]:0;const to=TOWNS.find(t=>t.id==c.to),fr=TOWNS.find(t=>t.id==c.from);if(!to||!n)return;
 if(!S.towns.includes(TOWNS.indexOf(to))){const back=fr&&S.towns.includes(TOWNS.indexOf(fr));if(back){const s=st(fr);s.st=Math.min(cap(fr),s.st+n)}log(`${to.n} is no longer yours; the porters from ${fr?fr.n:'your town'} turned back with ${qty(n,g)}.`);return}
 const s=st(to);s.got[g]=(s.got[g]||0)+n;log(`Porters from ${fr?fr.n:'your town'} set down ${qty(n,g)} in ${to.n}'s storehouse.`);bus.emit('toast',`${qty(n,g)} from ${fr?fr.n:'your town'} reached ${to.n}`)}

// the wagon reaches Qingshui's road gate: it drives into town (or unloads at once if you are away from home)
function gateTile(){const rd=[];for(let y=0;y<T.H;y++)for(let x=0;x<T.W;x++){const c=T.at(x,y);if(c&&c.road)rd.push([x,y])}if(!rd.length)return null;
 const e=([x,y])=>Math.min(x,y,T.W-1-x,T.H-1-y);let best=rd[0];for(const r of rd)if(e(r)<e(best))best=r;return best}
function storeFor(n,g){let best=null,bs=-1;for(const b of T.blds()){if(B[b.k].kind!='store'||!T.done(b))continue;const room=(B[b.k].perGood?T.roomFor(b,g):B[b.k].cap-Object.values(b.st).reduce((a,c)=>a+c,0));const sc=Math.min(room,n)+(b.k=='warehouse'?1000:0)*(room>0);if(room>0&&sc>bs){bs=sc;best=b}}return best}
function deliver(g,n,from,dst){T.atHome(()=>{let left=n;if(dst&&B[dst.k]){const room=(B[dst.k].perGood?T.roomFor(dst,g):B[dst.k].cap-Object.values(dst.st).reduce((a,c)=>a+c,0));const k=Math.max(0,Math.min(room,left));if(k){dst.st[g]=(dst.st[g]||0)+k;left-=k}}if(left>0)T.addGood(g,left);if(T.FOOD.includes(g))T.foodIn(n)});
 const tw=TOWNS.find(t=>t.id==from);log(`The wagon from ${tw?tw.n:'your village'} unloaded ${qty(n,g)}${dst?' into the '+B[dst.k].n.toLowerCase():''}.`);bus.emit('toast',`${qty(n,g)} from ${tw?tw.n:'your village'} unloaded`)}
bus.on('supArrive',c=>{if(c.sup==2){shareIn(c);return}const g=Object.keys(c.cargo)[0],n=g?c.cargo[g]:0;if(!n)return;
 if(S.visiting){deliver(g,n,c.from,null);return}
 const gt=gateTile(),dst=storeFor(n,g),path=gt&&dst?T.roadPath(gt,T.doors(dst)):null;if(!path){deliver(g,n,c.from,dst);return}
 (S.supW=S.supW||[]).push({id:c.id,g,n,from:c.from,x:gt[0],y:gt[1],path:path.slice(1),dst:dst.id})});
// called every frame with the town clock: wagons in town roll to the store door
export function townTick(dt){const L=S.supW;if(!L||!L.length)return;
 for(const w of L.slice()){if(S.visiting){deliver(w.g,w.n,w.from,null);w.done=1;continue}
  let left=2.2*dt;while(left>0&&w.path.length){const[tx,ty]=w.path[0];const dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);if(d<=left){w.x=tx;w.y=ty;w.path.shift();left-=d}else{w.x+=dx/d*left;w.y+=dy/d*left;w.dir=dx<0?-1:dx>0?1:w.dir;left=0}}
  if(!w.path.length){const dst=T.bld(w.dst);deliver(w.g,w.n,w.from,dst);bus.emit('supUnload',{x:w.x,y:w.y,dst,g:w.g,n:w.n});w.done=1}}
 S.supW=L.filter(w=>!w.done)}
let chk=0;export function tick(dt){townTick(dt);if((chk-=dt)<=0){chk=12;try{check()}catch(e){console.warn(e)}}}

// panels
const gotTxt=s=>Object.entries(s.got||{}).filter(([g,n])=>n>0).map(([g,n])=>qty(n,g)).join(', ');
export function ownHTML(tw,own,esc){const g=tw.spec;if(!g)return'';const why=WHY[tw.id]||GN[g].toLowerCase();
 if(!own)return`<p><b>Speciality:</b> ${esc(why)}. No other town you can own makes ${GN[g].toLowerCase()}. Once ${esc(tw.n)} is yours it makes ${rate(tw)} a month and sends porters whenever Qingshui runs short. When Qingshui has enough, the surplus goes to your nearest other town.</p>`;
 const s=st(tw),cv=convoys().find(c=>c.sup&&c.from==tw.id),N=neighbours(tw),gt=gotTxt(s);
 return`<p><b>Speciality:</b> ${esc(why)}. Its storehouse holds ${s.st} / ${cap(tw)} ${GN[g].toLowerCase()} (+${rate(tw)}${s.boost?' and +'+s.boost+' from shared goods':''} a month). ${cv?esc('Porters are on the road with '+(cv.lbl||'goods')+'.'):esc(s.note||'It sends porters whenever Qingshui runs short.')}</p>`+
  `<p><b>Sharing:</b> Qingshui first. Surplus over ${FULL(tw)} goes to ${N.length?esc(N[0].tw.n)+' ('+N[0].d+' days away)':'your nearest other town, once you own one'}. `+
  (gt?`Shared goods here: ${esc(gt)}. It uses up to 2 of each a month and makes more ${GN[g].toLowerCase()} for it; Qingshui can call them back if it runs short.`:'No goods shared here from your other towns yet.')+'</p>'+
  (()=>{const L=OWN.list(tw.id);return`<p><b>Your buildings here:</b> ${L.length?esc(L.join(', ')):'none yet. Walk in and build: the headman buys the materials, and stores and workshops you add raise its storehouse and output.'}</p>`})()+
  `<p><button class="mini" data-act="supload" data-t="${tw.id}" ${s.st?'':'disabled'}>Load its storehouse onto your carts</button></p>`}
export function realmHTML(esc,row){const L=ownedTowns();if(!L.length)return'<h3>Your towns\' specialities</h3><p class="hint">Every town and village you can buy makes one good no other makes. Once yours, porters carry it to Qingshui whenever Qingshui runs short, and the surplus to your nearest other town.</p>';
 return'<h3>Your towns\' specialities</h3><p class="hint">Qingshui is served first. Surplus is carried on foot to your nearest other town, where it lifts that town\'s own output.</p>'+L.map(tw=>{const s=st(tw),cv=convoys().find(c=>c.sup&&c.from==tw.id),gt=gotTxt(s);return row(esc(tw.n)+' <small>'+GN[tw.spec]+'</small>',s.st+'/'+cap(tw)+' · '+(cv?esc('porters on the road: '+(cv.lbl||'')):esc(s.note||'waiting'))+(gt?' · holds '+esc(gt):''))}).join('')}
export function load(id,room){const tw=TOWNS.find(t=>t.id==id);if(!tw||!tw.spec)return 0;const s=st(tw);const n=Math.max(0,Math.min(s.st,room));if(!n)return 0;s.st-=n;S.cargo[tw.spec]=(S.cargo[tw.spec]||0)+n;return n}
