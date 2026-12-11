// supply.js (v1.15, Alvin: "once I buy a village, the new village will contribute Qingshui in lacking resources if needed.
// each village produces a unique resource"). Every town or village you can own has one speciality that no other one makes.
// Once it is yours, it piles that good up in its own storehouse each month. When Qingshui runs short of it, the headman
// loads a wagon: it walks the realm road (you can see it on the map, and bandits can rob it), comes in at Qingshui's road
// gate and drives to your warehouse, where porters carry the loads inside.
import {S,bus,log} from './state.js';
import {TOWNS,GN,B} from './data.js';
import {realmPath,pathDays} from './realm.js';
import * as T from './town.js';
import {convoys} from './convoy.js';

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
export const rate=tw=>[3,4,6][tierOf(tw)];
export const cap=tw=>[20,30,50][tierOf(tw)];
export const ownedTowns=()=>(S.towns||[]).map(i=>TOWNS[i]).filter(tw=>tw&&tw.spec);
export function st(tw){S.vsup=S.vsup||{};let s=S.vsup[tw.id];if(!s){s=S.vsup[tw.id]={st:Math.round(cap(tw)/2),note:''}}return s}
const MATS=new Set();for(const k in B){const m=B[k].mat;if(m)for(const g in m)MATS.add(g)}
const onWay=g=>convoys().filter(c=>c.sup).reduce((a,c)=>a+(c.cargo[g]||0),0)+(S.supW||[]).filter(w=>w.g==g).reduce((a,w)=>a+w.n,0);
const roomAtHome=()=>T.atHome(()=>{let r=0;for(const b of T.blds())if(B[b.k].kind=='store'&&T.done(b))r+=B[b.k].cap-Object.values(b.st).reduce((a,c)=>a+c,0);return r});

// how much of g Qingshui should keep: building materials and workshop inputs it uses, and any food when the larder looks thin
export function want(g){return T.atHome(()=>{let w=0;
 if(MATS.has(g))w+=10;
 for(const b of T.blds()){const j=b.site||b.upg;if(j&&j.need&&j.need[g])w+=Math.max(0,j.need[g]-(j.have[g]||0));const D=B[b.k];if(!b.site&&D.kind=='make'&&D.in&&D.in[g])w+=D.in[g]*4}
 return w})}
export function foodAlarm(){return T.atHome(()=>{const fs=T.foodStats();return (S.foodStage&&S.foodStage!='ok')||fs.left<4?Math.max(20,Math.ceil(fs.need*3)):0})}
// what Qingshui lacks of g right now (after what is already on the road)
export function lack(g){const have=T.atHome(()=>T.total(g)),way=onWay(g);let short=want(g)-have-way;if(T.FOOD.includes(g)){const fa=foodAlarm();if(fa)short=Math.max(short,fa-way)}return Math.max(0,short)}

function startOf(tw){return tw.gate||[tw.x,tw.y+1]}
function dispatch(tw){const s=st(tw),g=tw.spec;if(convoys().some(c=>c.sup&&c.from==tw.id))return;
 const short=lack(g);if(!short){s.note='Qingshui has enough';return}
 if(s.st<1){s.note='Qingshui needs it, but the storehouse is empty';return}
 const room=roomAtHome();if(room<3){s.note='Qingshui needs it, but your stores are full';return}
 const n=Math.min(s.st,short,30,room);if(n<3&&n<s.st&&!T.FOOD.includes(g)){s.note='Qingshui has enough';return}
 const a=startOf(tw),b=home().gate;const p=realmPath(a,b);if(!p){s.note='No road to Qingshui';return}
 s.st-=n;const c={id:(S.cvid=(S.cvid||0)+1),sup:1,from:tw.id,to:'home',path:[a,...p],i:0,cargo:{[g]:n},escort:'guards',str:20+(tw.def||0),st:'in',take:0,lbl:n+' '+GN[g].toLowerCase()+' for Qingshui'};
 convoys().push(c);s.note=`Sent ${n} ${GN[g].toLowerCase()} (about ${pathDays(p)} days)`;
 log(`Qingshui is short of ${GN[g].toLowerCase()}. ${tw.n} sends a wagon with ${n} loads, about ${pathDays(p)} days on the road.`);bus.emit('toast',`${tw.n} sends ${n} ${GN[g].toLowerCase()} to Qingshui`);bus.emit('convoys')}
export function check(){for(const tw of ownedTowns())dispatch(tw)}

// each month owned towns make their speciality
bus.on('month',()=>{for(const tw of ownedTowns()){const s=st(tw);s.st=Math.min(cap(tw),s.st+rate(tw))}});

// the wagon reaches Qingshui's road gate: it drives into town (or unloads at once if you are away from home)
function gateTile(){const rd=[];for(let y=0;y<T.H;y++)for(let x=0;x<T.W;x++){const c=T.at(x,y);if(c&&c.road)rd.push([x,y])}if(!rd.length)return null;
 const e=([x,y])=>Math.min(x,y,T.W-1-x,T.H-1-y);let best=rd[0];for(const r of rd)if(e(r)<e(best))best=r;return best}
function storeFor(n){let best=null,bs=-1;for(const b of T.blds()){if(B[b.k].kind!='store'||!T.done(b))continue;const room=B[b.k].cap-Object.values(b.st).reduce((a,c)=>a+c,0);const sc=Math.min(room,n)+(b.k=='warehouse'?1000:0)*(room>0);if(room>0&&sc>bs){bs=sc;best=b}}return best}
function deliver(g,n,from,dst){T.atHome(()=>{let left=n;if(dst&&B[dst.k]){const room=B[dst.k].cap-Object.values(dst.st).reduce((a,c)=>a+c,0);const k=Math.max(0,Math.min(room,left));if(k){dst.st[g]=(dst.st[g]||0)+k;left-=k}}if(left>0)T.addGood(g,left);if(T.FOOD.includes(g))T.foodIn(n)});
 const tw=TOWNS.find(t=>t.id==from);log(`The wagon from ${tw?tw.n:'your village'} unloaded ${n} ${GN[g].toLowerCase()}${dst?' into the '+B[dst.k].n.toLowerCase():''}.`);bus.emit('toast',`${n} ${GN[g].toLowerCase()} from ${tw?tw.n:'your village'} unloaded`)}
bus.on('supArrive',c=>{const g=Object.keys(c.cargo)[0],n=g?c.cargo[g]:0;if(!n)return;
 if(S.visiting){deliver(g,n,c.from,null);return}
 const gt=gateTile(),dst=storeFor(n),path=gt&&dst?T.roadPath(gt,T.doors(dst)):null;if(!path){deliver(g,n,c.from,dst);return}
 (S.supW=S.supW||[]).push({id:c.id,g,n,from:c.from,x:gt[0],y:gt[1],path:path.slice(1),dst:dst.id})});
// called every frame with the town clock: wagons in town roll to the store door
export function townTick(dt){const L=S.supW;if(!L||!L.length)return;
 for(const w of L.slice()){if(S.visiting){deliver(w.g,w.n,w.from,null);w.done=1;continue}
  let left=2.2*dt;while(left>0&&w.path.length){const[tx,ty]=w.path[0];const dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);if(d<=left){w.x=tx;w.y=ty;w.path.shift();left-=d}else{w.x+=dx/d*left;w.y+=dy/d*left;w.dir=dx<0?-1:dx>0?1:w.dir;left=0}}
  if(!w.path.length){const dst=T.bld(w.dst);deliver(w.g,w.n,w.from,dst);bus.emit('supUnload',{x:w.x,y:w.y,dst,g:w.g,n:w.n});w.done=1}}
 S.supW=L.filter(w=>!w.done)}
let chk=0;export function tick(dt){townTick(dt);if((chk-=dt)<=0){chk=12;try{check()}catch(e){console.warn(e)}}}

// panels
export function ownHTML(tw,own,esc){const g=tw.spec;if(!g)return'';const why=WHY[tw.id]||GN[g].toLowerCase();
 if(!own)return`<p><b>Speciality:</b> ${esc(why)}. No other town you can own makes ${GN[g].toLowerCase()}. Once ${esc(tw.n)} is yours it makes ${rate(tw)} a month and sends a wagon whenever Qingshui runs short.</p>`;
 const s=st(tw),cv=convoys().find(c=>c.sup&&c.from==tw.id);
 return`<p><b>Speciality:</b> ${esc(why)}. Its storehouse holds ${s.st} / ${cap(tw)} ${GN[g].toLowerCase()} (+${rate(tw)} a month). ${cv?'A wagon is on the road to Qingshui.':esc(s.note||'It sends a wagon whenever Qingshui runs short.')}</p>`+
  `<p><button class="mini" data-act="supload" data-t="${tw.id}" ${s.st?'':'disabled'}>Load its storehouse onto your carts</button></p>`}
export function realmHTML(esc,row){const L=ownedTowns();if(!L.length)return'<h3>Your towns\' specialities</h3><p class="hint">Every town and village you can buy makes one good no other makes. Once yours, it sends that good to Qingshui by wagon whenever Qingshui runs short.</p>';
 return'<h3>Your towns\' specialities</h3>'+L.map(tw=>{const s=st(tw),cv=convoys().find(c=>c.sup&&c.from==tw.id);return row(esc(tw.n)+' <small>'+GN[tw.spec]+'</small>',s.st+'/'+cap(tw)+' · '+(cv?'wagon on the road':esc(s.note||'waiting')))}).join('')}
export function load(id,room){const tw=TOWNS.find(t=>t.id==id);if(!tw||!tw.spec)return 0;const s=st(tw);const n=Math.max(0,Math.min(s.st,room));if(!n)return 0;s.st-=n;S.cargo[tw.spec]=(S.cargo[tw.spec]||0)+n;return n}
