// realmlife.js (v0.99, Alvin: "the map is a bit too empty ... give me a way to enjoy playing on the realm map that
// strengthens my city"). Places scattered over the realm, each one a reason to travel that pays off at home:
//  - hamlets in Song land: become their patron and they send part of their harvest to your stores each month,
//    and now and then a family moves to your town. Bandits may threaten them; ride out to defend your patronage.
//  - nomad camps on the steppe and in Xia: buy horses and hides cheaply, sell tea and silk dear, and take on
//    herder families as settlers or riders as retainers.
//  - landmarks (shrines, white stupas, beacon towers, Qingtang watchtowers): visit once for a lasting boon.
import {S,bus,log} from './state.js';
import {RW,RH,TOWNS,GN,CAP} from './data.js';
import {rat} from './realm.js';
import {addGood,blds} from './town.js';
import {cargoCap,cargoUsed} from './game.js';
import {grow} from './quests.js';
import * as GEO from './geo.js';
import * as WAR from './war.js';
import * as ST from './story.js';

const hsh=(x,y,k=0)=>{let h=(x*374761393+y*668265263+k*982451653)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
const SYL=['Willow','Pine','Stone','Plum','Reed','Elm','Crane','Tiger','Spring','Cloud','Bamboo','Mulberry','Red Earth','Two Wells','Ox','Lotus','Hare','Jade'];
const SUF=['Hollow','Ford','Ridge','Field','Brook','Bend','Slope','Gully','Bank','Mound'];
const CAMP={liao:['Khitan herders','Khitan horse camp','Khitan summer pasture'],jin:['Jurchen hunting camp','Jurchen herders','Jurchen horse camp'],xia:['Tangut herders','Tangut camel camp','Tangut felt tents']};
const LAND={shrine:{n:'Mountain shrine',spr:'shrine',d:'A small shrine to the god of the mountain, hung with ribbons. Pilgrims leave rice and incense.'},
 stupa:{n:'White stupa',spr:'stupaL',d:'A whitewashed Tangut stupa, its spire ringed with gilded discs. Monks chant here at dawn.'},
 beacon:{n:'Beacon tower',spr:'beacon',d:'An old Song beacon tower watching the northern passes. The guards will share what they have seen.'},
 watch:{n:'Qingtang watchtower',spr:'watch',d:'A stone tower of the Tibetan Qingtang tribes, strung with prayer flags, above a valley trail.'}};
let PL=null;
// places are laid out once per map from fixed hashes, so they stay put between visits and saves
export function places(){if(PL)return PL;PL=[];const far=(x,y,d)=>TOWNS.every(t=>Math.hypot(t.x-x,t.y-y)>d)&&WAR.ECITIES.every(e=>Math.hypot(e.x-x,e.y-y)>d)&&PL.every(p=>Math.hypot(p.x-x,p.y-y)>5);
 const add=(k,x,y,o)=>{PL.push({id:k+x+'_'+y,k,x,y,...o})};
 for(let y=2;y<RH-2;y++)for(let x=2;x<RW-2;x++){const c=rat(x,y);if(!c||c.road||c.ring||c.town||c.ecity||c.lair||c.site||c.ruin||c.fort)continue;const h=hsh(x,y,7),lat=GEO.latAt(y+.5);
  if(!c.realm&&['P','f','F','H'].includes(c.t)&&h<.016&&far(x,y,4)){const near=t=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const n=rat(x+i,y+j);if(n&&n.t==t)return 1}return 0};
   const g=near('R')||near('L')||near('C')||near('S')?'fish':c.t=='F'?'logs':c.t=='H'?'stone':lat>34.5?'wheat':'rice';
   add('hamlet',x,y,{n:SYL[Math.floor(hsh(x,y,1)*SYL.length)]+' '+SUF[Math.floor(hsh(x,y,2)*SUF.length)],g,cost:90+Math.floor(h*3000)});continue}
  if((c.realm=='liao'||c.realm=='jin')&&(c.t=='N'||c.t=='P')&&h<.03&&far(x,y,4)){const L=CAMP[c.realm];add('camp',x,y,{n:L[Math.floor(hsh(x,y,3)*L.length)],r:c.realm});continue}
  if(c.realm=='xia'&&(c.t=='N'||c.t=='P')&&h<.025&&far(x,y,4)){add(h<.012?'stupa':'camp',x,y,{n:h<.012?LAND.stupa.n:CAMP.xia[Math.floor(hsh(x,y,3)*3)],r:'xia'});continue}
  if(c.realm=='tubo'&&(c.t=='H'||c.t=='m'||c.t=='P')&&h<.02&&far(x,y,4)){add('watch',x,y,{n:LAND.watch.n,r:'tubo'});continue}
  if(!c.realm&&c.t=='H'&&h>.985&&far(x,y,5)){add('shrine',x,y,{n:LAND.shrine.n});continue}
  if(!c.realm&&lat>37.6&&(c.t=='H'||c.t=='P'||c.t=='N')&&h>.975&&far(x,y,4)){add('beacon',x,y,{n:LAND.beacon.n})}}
 return PL}
export const get=id=>places().find(p=>p.id==id);
const st=id=>{S.rpl=S.rpl||{};return S.rpl[id]||(S.rpl[id]={})};
const mon=()=>S.y*12+S.m;
// put each place on its tile so walking onto it opens it (called when the realm scene starts)
export function tag(){for(const p of places()){const c=rat(p.x,p.y);if(c)c.rpl=p.id}}
export function sprite(p){return p.k=='hamlet'?'hamlet':p.k=='camp'?(p.r=='xia'?'xiafarm':'nomad'):LAND[p.k].spr}
export function label(p){const s=st(p.id);return p.k=='hamlet'?p.n+(s.pat?' (yours)':''):p.k=='camp'?p.n:p.n+(s.seen?' (visited)':'')}

// families who settle in your town go straight into houses with room
function settle(n){if(S.visiting){S.settleQ=(S.settleQ||0)+n;return n}let left=n;for(const h of blds())if(h.k=='house'&&!h.site&&left>0){const room=CAP[h.l||1]-h.p;const k=Math.min(room,left);if(k>0){h.p+=k;left-=k}}return n-left}
bus.on('monthHome',()=>{if(S.settleQ){const k=settle(S.settleQ);S.settleQ-=k}
 // patron hamlets send goods; a few send a family; bandits may come for one
 const mine=places().filter(p=>p.k=='hamlet'&&st(p.id).pat);const sent={};
 for(const p of mine){const s=st(p.id);if(s.threat){if(mon()-s.threat>=2){s.pat=0;s.threat=0;log(`Bandits sacked ${p.n}. Your patronage there is lost.`);ST.post&&ST.post(p.n+' lost','<p>No one came when the bandits rode in. The village no longer looks to you.</p>')}continue}
  const n=p.g=='fish'||p.g=='logs'||p.g=='stone'?4:5;if(addGood(p.g,n))sent[p.g]=(sent[p.g]||0)+n;
  if(Math.random()<.22){const k=settle(2);if(k)log(`A family from ${p.n} moved to your town.`)}
  if(Math.random()<.05){s.threat=mon();const t=`Bandits threaten ${p.n}`;log(t+'. Ride there within two months to drive them off.');ST.post&&ST.post(t,`<p>The headman of ${p.n} sends word: bandits from the hills demand grain. Go there on the realm map within two months, or the village is lost to you.</p>`)}}
 // towns you own (bought, persuaded or seized) also send a share of what they make (Alvin: owned cities feed you)
 // v1.15: towns you own now keep their speciality in their own storehouse and send it by wagon when Qingshui runs short (supply.js)
 const parts=Object.entries(sent).map(([g,n])=>n+' '+(GN[g]||g).toLowerCase());if(parts.length)log('Your patron villages sent '+parts.join(', ')+'.')});

const room=()=>cargoCap()-cargoUsed();
const cash=n=>S.coin>=n;
// what you can do at each place: [label, can() -> '' or why not, do() -> result]
function acts(p){const s=st(p.id),m=mon();
 if(p.k=='hamlet'){if(s.threat)return[['Drive off the bandits',()=>'' ,()=>{const pow=(S.party.yamen||0)+(S.party.army||0)*2+(S.party.merc||0)*3+(S.party.biaoju||0)*2+(S.party.priv||0)*1.5;if(pow<12){return'You have too few men with you to face them. Bring at least a dozen armed followers.'}s.threat=0;S.qfame=(S.qfame||0)+3;grow('valor',2);S.coin+=20;return`Your men drive the bandits back into the hills. ${p.n} cheers you and the headman presses 20 cash on you.`}]];
  if(!s.pat)return[[`Become their patron (${p.cost} cash)`,()=>cash(p.cost)?'':'Not enough cash',()=>{S.coin-=p.cost;s.pat=1;s.since=m;grow('charm',1);return`You pay for a new well and seed grain. ${p.n} will send you ${(GN[p.g]||p.g).toLowerCase()} every month, and some of its families may move to your town.`}]];
  return[['Buy their surplus: 6 '+(GN[p.g]||p.g).toLowerCase()+' for 15 cash',()=>!cash(15)?'Not enough cash':room()<6?'No room on your carts':s.buy==m?'Already bought this month':'',()=>{S.coin-=15;S.cargo[p.g]=(S.cargo[p.g]||0)+6;s.buy=m;return'The villagers load your carts.'}]]}
 if(p.k=='camp'){const tea=S.cargo.tea||0,silk=S.cargo.silk||0;return[
  ['Buy a horse (2 tea and 20 cash)',()=>tea<2?'You need 2 tea on your carts':!cash(20)?'Not enough cash':room()<1?'No room on your carts':(s.hm==m&&s.hn>=2)?'They will sell no more horses this month':'',()=>{S.cargo.tea-=2;if(!S.cargo.tea)delete S.cargo.tea;S.coin-=20;S.cargo.horse=(S.cargo.horse||0)+1;if(s.hm!=m){s.hm=m;s.hn=0}s.hn++;return'A sturdy steppe horse joins your train.'}],
  ['Buy 4 hides for 10 cash',()=>!cash(10)?'Not enough cash':room()<4?'No room on your carts':s.hd==m?'They have no more hides this month':'',()=>{S.coin-=10;S.cargo.hide=(S.cargo.hide||0)+4;s.hd=m;return'Four good hides.'}],
  ['Sell 2 silk for 70 cash',()=>silk<2?'You need 2 silk on your carts':s.sk==m?'They have no more silver this month':'',()=>{S.cargo.silk-=2;if(!S.cargo.silk)delete S.cargo.silk;S.coin+=70;s.sk=m;return'The chief\'s wife fingers the silk and pays in silver.'}],
  ['Take on herder families as settlers (40 cash)',()=>!cash(40)?'Not enough cash':s.set&&m-s.set<6?'No one else wants to leave yet':'',()=>{S.coin-=40;s.set=m;const k=settle(6);return k?`Six herders and their families follow you home. They settle in your town${k<6?' (some wait for houses)':''}.`:'They will come once your town has room in its houses.'}],
  ['Hire 5 riders as retainers (60 cash)',()=>!cash(60)?'Not enough cash':s.rid&&m-s.rid<4?'Their young men have already ridden off with you':'',()=>{S.coin-=60;s.rid=m;const k=S.path=='fu'?'priv':'merc';S.party[k]=(S.party[k]||0)+5;return`Five ${p.r=='xia'?'Tangut':p.r=='jin'?'Jurchen':'Khitan'} riders swear to follow you.`}]]}
 // landmarks: one boon each
 if(s.seen)return[];
 if(p.k=='shrine')return[['Offer incense (5 cash)',()=>cash(5)?'':'Not enough cash',()=>{S.coin-=5;s.seen=1;S.rep.people=Math.min(100,(S.rep.people||50)+4);grow('learning',1);return'You pray for a good harvest. Word reaches home that the prefect honours the old gods: your people are pleased.'}]];
 if(p.k=='stupa')return[['Make an offering to the monks (10 cash)',()=>cash(10)?'':'Not enough cash',()=>{S.coin-=10;s.seen=1;grow('charm',2);S.qfame=(S.qfame||0)+3;return'The abbot blesses your road and gives you a letter for Tangut officials. Your name is known here now.'}]];
 if(p.k=='beacon')return[['Share wine with the guards',()=>'',()=>{s.seen=1;grow('valor',1);S.jin=Math.max(0,(S.jin||0)-2);return'The guards tell you of Jin scouts beyond the pass. Your warning goes to the court: Jin threat falls a little.'}]];
 if(p.k=='watch')return[['Trade tea for news (1 tea)',()=>(S.cargo.tea||0)>=1?'':'You need 1 tea on your carts',()=>{S.cargo.tea-=1;if(!S.cargo.tea)delete S.cargo.tea;s.seen=1;grow('acumen',2);S.cargo.horse=(S.cargo.horse||0)+(room()>0?1:0);return'The Qingtang headman trades news of the tea-horse road and, liking you, a horse.'}]];
 return[]}
export function html(id,esc){const p=get(id);if(!p)return'';const s=st(p.id);const A=acts(p);
 const d=p.k=='hamlet'?(s.pat?`Your patron village. It sends ${(GN[p.g]||p.g).toLowerCase()} to your stores every month.`+(s.threat?' <b class="bad">Bandits threaten it: drive them off within two months.</b>':''):`A hamlet of a dozen farms living off ${(GN[p.g]||p.g).toLowerCase()}. Its headman would welcome a patron.`)
  :p.k=='camp'?'Felt tents, horse lines and smoke. The herders trade with travellers who bring tea and silk.':LAND[p.k].d+(s.seen?' <i>You have been here.</i>':'');
 return`<h2>${esc(p.n)}</h2><p>${d}</p>`+A.map(([l,can],i)=>{const w=can();return`<p><button class="btn ${i==0?'red':''}" data-wx="rpl:${p.id}:${i}" ${w?'disabled':''}>${l}</button>${w?` <small class="bad">${w}</small>`:''}</p>`}).join('')+(A.length?'':'<p><button class="btn" data-close>Ride on</button></p>')}
export function choose(id,i){const p=get(id);if(!p)return'';const a=acts(p)[+i];if(!a||a[1]())return'';const r=a[2]();if(r)log(p.n+': '+r);bus.emit('cargo');return r}
// for the Realm tab: your patron villages and what they send
export function summary(){const mine=places().filter(p=>p.k=='hamlet'&&st(p.id).pat);return mine}
// v1.46: a banner army that camps at (or beside) a threatened patron hamlet drives the hill bandits off
bus.on('bannerCamp',a=>{for(const p of places()){if(p.k!='hamlet'||Math.abs(p.x-a.x)>1||Math.abs(p.y-a.y)>1)continue;const s=st(p.id);if(!s.threat)continue;s.threat=0;S.qfame=(S.qfame||0)+3;S.coin+=20;
 const t=`The ${a.n} drives the bandits back into the hills. ${p.n} cheers your men and the headman sends 20 cash.`;log(t);ST.post&&ST.post(p.n+' saved',`<p>${t}</p><button class="btn" data-close>Good</button>`)}});
