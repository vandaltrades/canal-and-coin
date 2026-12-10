// encounters.js (v0.95, Alvin: "nothing much for me to do" on the realm): things that happen on the road.
// While you walk, every few days something may cross your path, shaped by where you are: refugees from the north,
// Jin and Xia border patrols, wild horse herds on the steppe, Tibetan tea traders, Khitan defectors, couriers,
// beacon-tower ruins, merchants in trouble. Each has two or three choices with plain costs and gains.
import {S,bus,log} from './state.js';
import {rat,armed,removeBand} from './realm.js';
import {cargoCap,cargoUsed,strength} from './game.js';
import {grow} from './quests.js';
import * as GEO from './geo.js';
import * as WAR from './war.js';

let cd=4;// days until the next chance
const room=()=>cargoCap()-cargoUsed();
const here=()=>{const x=Math.round(S.hero.rx),y=Math.round(S.hero.ry);return{c:rat(x,y)||{},lat:GEO.latAt(y+.5),lon:GEO.lonAt(x+.5)}};
const peaceJin=()=>!WAR.atWar('jin')&&!S.inv;
// each: when it may happen, its text, and choices [label, can(), do() -> result text]
const E={
 refugees:{w:({c,lat})=>!c.realm&&lat>33.5&&S.y*12+S.m>=1121*12,t:'Refugees on the road',
  d:'A column of families pushes south with handcarts: they fled the fighting beyond the Yan mountains. An old man asks if you can spare food.',
  ch:[['Give 5 rice from your carts',()=>(S.cargo.rice||0)>=5,()=>{S.cargo.rice-=5;S.rep.people=Math.min(100,S.rep.people+3);S.qfame=(S.qfame||0)+2;return'They bless your name. Word of it spreads ahead of you.'}],
   ['Take on five strong men (25 cash)',()=>S.coin>=25,()=>{S.coin-=25;const k=S.path=='fu'?'priv':'yamen';S.party[k]=(S.party[k]||0)+5;return`Five refugees join your ${k=='priv'?'household retainers':'yamen soldiers'}. Their families follow you home.`}],
   ['Ride on',()=>true,()=>'You leave them to the road.']]},
 jinpatrol:{w:()=>false,t:'A Jin patrol',
  d:'Jurchen horsemen with shaved crowns and long queues ring your party. Their captain, a beardless boy with a heavy bow, asks your business in broken Chinese.',
  ch:[['Show your papers and pay a toll (40 cash)',()=>S.coin>=40,()=>{S.coin-=40;return'He weighs the silver, laughs, and waves you on. "Song merchants. Soft, but rich."'}],
   ['Offer tea as a gift (3 tea)',()=>(S.cargo.tea||0)>=3,()=>{S.cargo.tea-=3;S.court&&S.court.jin&&(S.court.jin.reg=(S.court.jin.reg||0)+3);return'The captain grins at the tea bricks. He tells you the Liao Central Capital will fall before the snow, and rides off.'}],
   ['Stand your ground',()=>true,()=>{const st=strength();if(st>=70){grow&&grow('valor',1);return'He counts your spears, decides you are not worth the arrows, and wheels away. Your men stand taller.'}S.coin=Math.max(0,S.coin-60);return'They see how few you are. Before you can draw, arrows thud into your cart: they take 60 cash and ride off laughing.'}]]},
 xiapatrol:{w:()=>false,t:'A Tangut border post',
  d:'Felt-hatted Xia soldiers bar the road at a watchtower. Their officer wants to know why Song men are in the lands of the White High State.',
  ch:[['Pay the border tax (30 cash)',()=>S.coin>=30,()=>{S.coin-=30;return'He stamps a wooden tally and lets you through.'}],
   ['Sell them salt-free rice (5 rice for 60 cash)',()=>(S.cargo.rice||0)>=5,()=>{S.cargo.rice-=5;S.coin+=60;return'The garrison is hungry: they pay well and ask when you will be back.'}],
   ['Push past',()=>armed()>=20,()=>{S.court&&S.court.xia&&(S.court.xia.reg=(S.court.xia.reg||0)-5);return'Your men level their spears. The officer lets you by and sends a rider to Xingqing.'}]]},
 horses:{w:({c,lat})=>(c.t=='N'||c.t=='P')&&lat>39&&(!c.realm||c.realm=='liao'||c.realm=='xia'),t:'Wild horses on the steppe',
  d:'A herd of half-wild horses grazes in a hollow, the stallion watching you. Steppe men say they belong to whoever can catch them.',
  ch:[['Try to rope two (needs cart room)',()=>room()>=2,()=>{if(Math.random()<.55){S.cargo.horse=(S.cargo.horse||0)+2;return'After a long, sweaty afternoon two mares stand tied to your carts.'}return'The stallion leads them away over the ridge. You are left with rope burns.'}],
   ['Leave them be',()=>true,()=>'You watch them run, and ride on.']]},
 teatrade:{w:({lon,lat,c})=>lon<104.5&&lat>35&&!c.realm,t:'Qingtang tea traders',
  d:'Tibetan herdsmen in sheepskin coats lead pack yaks down from the high pastures. They want brick tea, and they have horses.',
  ch:[['Trade 4 tea for a horse',()=>(S.cargo.tea||0)>=4&&room()>=1,()=>{S.cargo.tea-=4;S.cargo.horse=(S.cargo.horse||0)+1;return'A short, tough mountain horse joins your train.'}],
   ['Buy furs (40 cash for 4 hides)',()=>S.coin>=40&&room()>=4,()=>{S.coin-=40;S.cargo.hide=(S.cargo.hide||0)+4;return'Thick yak and fox furs, worth twice as much in the south.'}],
   ['Pass by',()=>true,()=>'They bow and lead their yaks on.']]},
 defectors:{w:({c})=>c.realm=='liao'&&S.y*12+S.m<1123*12,t:'Khitan defectors',
  d:'A Khitan official and his guards, fleeing the Jin, ask for safe conduct to the Song. He offers his sword and what he knows of the Liao court.',
  ch:[['Take them in',()=>true,()=>{const k=S.path=='fu'?'priv':'army';S.party[k]=(S.party[k]||0)+8;S.inf=(S.inf||0)+6;if(S.court&&S.court.jin)S.court.jin.reg=(S.court.jin.reg||0)-4;return'Eight Khitan riders join you, and the court is eager for what their master knows. The Jin will hear of it.'}],
   ['Turn them away',()=>true,()=>'They ride west, toward the Xia.']]},
 courier:{w:({c})=>!c.realm&&S.path=='wen',t:'A courier with a lame horse',
  d:'A government courier sits by the road with a lame horse and a sealed dispatch for the prefecture ahead.',
  ch:[['Lend him a horse from your train',()=>(S.cargo.horse||0)>=1,()=>{S.cargo.horse--;S.inf=(S.inf||0)+8;return'He gallops off. A week later a note of thanks arrives from the prefect: influence +8.'}],
   ['Carry the dispatch yourself',()=>true,()=>{S.inf=(S.inf||0)+3;return'You deliver it at the next town. Influence +3.'}]]},
 beacon:{w:({c,lat})=>lat>36&&(c.t=='H'||c.t=='m'||c.t=='N'),t:'A ruined beacon tower',
  d:'A Tang-era beacon tower, half buried in loess, stands on the ridge. Its signal fires went cold two hundred years ago.',
  ch:[['Search the ruin',()=>true,()=>{const r=Math.random();if(r<.5){const n=20+Math.floor(Math.random()*40);S.coin+=n;return`Under the fallen bricks, a soldier's purse: ${n} cash in old Kaiyuan coins.`}if(r<.75){grow&&grow('learning',1);return'You find a garrison roster scratched on wood, a page of history. Learning grows.'}return'Only owl pellets and wind.'}],
   ['Ride on',()=>true,()=>'You leave the ghosts to their watch.']]},
 merchant:{w:({c})=>!c.realm&&c.road,t:'A merchant in trouble',
  d:'A cloth merchant\'s cart has lost a wheel and his hired guards have run off. He begs you to see him to the next town.',
  ch:[['Help him (lose a little time)',()=>true,()=>{S.coin+=45;S.rep.merch=Math.min(100,(S.rep.merch||50)+3);return'He pays 45 cash and tells every guild hall about the honest traveller who helped him.'}],
   ['Buy his cloth cheap (60 cash for 2 silk)',()=>S.coin>=60&&room()>=2,()=>{S.coin-=60;S.cargo.silk=(S.cargo.silk||0)+2;return'He sells, grateful and miserable. Two bolts of silk ride on your carts.'}],
   ['Leave him',()=>true,()=>'You leave him to the next traveller.']]},
 skirmish:{w:({c,lat,lon})=>!c.realm&&lat>35.5&&lon<111.5&&WAR.atWar('xia'),t:'A border skirmish',
  d:'Smoke over the next ridge: Xia raiders are burning a Song village, and a handful of local militia are holding the temple.',
  ch:[['Charge to the rescue',()=>true,()=>{bus.emit('raid',{k:'xia',str:40+(S.y-1120)*6,n:'Xia raiders at the village'});return''}],
   ['Send word to the nearest garrison',()=>true,()=>'You ride for help. By the time the garrison arrives the raiders are gone.']]}};
// which event could happen here, weighted toward the frontier
function pick(){const h=here();const L=Object.keys(E).filter(k=>E[k].w(h));if(!L.length)return null;return L[Math.floor(Math.random()*L.length)]}
export function tick(days){if(ui0().modalOpen)return null;cd-=days;if(cd>0)return null;cd=5+Math.random()*7;const h=here();const fr=h.lat>35||h.lon<108||h.c.realm;if(Math.random()>(fr?.55:.3))return null;const k=pick();return k}
let UI=null;export const setUI=u=>{UI=u};const ui0=()=>UI||{};
export function html(k){const e=E[k];return`<h2>${e.t}</h2><p>${e.d}</p>`+e.ch.map(([l,can],i)=>`<p><button class="btn ${i==0?'red':''}" data-wx="enc:${k}:${i}" ${can()?'':'disabled'}>${l}</button></p>`).join('')}
export function choose(k,i){const e=E[k];if(!e)return'';const c=e.ch[+i];if(!c||!c[1]())return'';const r=c[2]();if(r)log(e.t+': '+r);return r}
// a peaceful Jin or Xia patrol met on the map opens its own encounter instead of a battle
export function patrolMet(b){removeBand(b);return b.k=='jinp'?'jinpatrol':'xiapatrol'}
export const peaceful=b=>b.k=='jinp'&&peaceJin()||b.k=='xiap'&&!WAR.atWar('xia');
