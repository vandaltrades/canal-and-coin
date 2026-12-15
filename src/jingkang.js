// jingkang.js: the clock that started ticking in 1120. History marches on: the alliance with the Jin, Fang La,
// the failure before Yanjing, the fall of the Liao, the Jin invasion, and in the first month of 1127 the fall of Kaifeng.
// How ready you are when each blow lands decides whether you flee, hold or rise.
import {S,bus,log} from './state.js';
import {TOWNS} from './data.js';
import {defense,jinPower,strength,fight,ranks,invasion} from './game.js';
import {wallTier,pop} from './town.js';

const at=(y,m)=>y*12+m;const now=()=>S.y*12+S.m;
export const JINGKANG=at(1127,0);
export const monthsLeft=()=>Math.max(0,JINGKANG-now());
export function readiness(){const d=defense(),j=jinPower();return Math.max(0,Math.min(100,Math.round(Math.min(40,d/j*40)+wallTier()*8+Math.min(15,S.inf/12)+Math.min(15,S.coin/2500)+S.towns.length*4+(S.rival&&S.rival.allied?5:0))))}
const tw=id=>TOWNS.find(t=>t.id==id);
export function applyFallen(){for(const id of S.fallen||[]){const t=tw(id);if(t){t.jin=1;if(id=='kaifeng'&&!t.act.includes('recapture'))t.act.push('recapture')}}if(S.linan){const t=tw('linan');t.n="Lin'an"}}
export const fall=ids=>{S.fallen=[...new Set([...(S.fallen||[]),...ids])];applyFallen();bus.emit('realmChanged')};
// v1.30: a city your banners retake is Song again
export function unfall(id){S.fallen=(S.fallen||[]).filter(x=>x!=id);const t=tw(id);if(t){t.jin=0;t.act=(t.act||[]).filter(a=>a!='recapture')}if(id=='kaifeng'){S.restored=1;S.jin=Math.min(S.jin,30)}bus.emit('realmChanged')}
// v1.30: a Jin army your banners (or the Song) broke in the field cannot do its part of history
import * as JH from './jinhost.js';JH.setFall(ids=>fall(ids));JH.setUnfall(unfall);
const SPARED={siege1:['east'],jingkang:['east','west'],gaozong:['east'],north:['west'],south:['south']};
const big=(t,p,btns)=>bus.emit('story',`<h2>${t}</h2><p>${p}</p>`+(btns||'<button class="btn red" data-close>Continue</button>'));

export const EVENTS=[
 {at:at(1120,3),id:'sea',t:'The Alliance at Sea',p:'Envoys sailed in secret to the Jurchen chief Aguda. The Song and the new Jin state will attack the Liao together and split its lands. Old men in the teahouse shake their heads.',fx:()=>{S.jin+=3}},
 {at:at(1120,9),id:'fangla',t:'Fang La rises in Muzhou',p:'Lacquer growers crushed by the Flower and Rock levies have risen under Fang La. Rebel bands roam the hills of Zhejiang.',fx:()=>{if((S.lairs||{}).fangla)return'Because you broke his camp at Qingxi early, the rising sputters out within weeks. The prefecture calls you its saviour.';S.rep.outlaw+=5;S.happy=Math.max(0,S.happy-5)}},
 {at:at(1121,3),id:'tongguan',t:"Tong Guan crushes Fang La",p:'The eunuch general Tong Guan marches south with the western armies. Fang La is taken in a cave and sent to Kaifeng to die. The armies that should guard the north spent a year in Zhejiang.',fx:()=>{S.lairs=S.lairs||{};if(!S.lairs.fangla){S.lairs.fangla=1;bus.emit('lairCleared')}S.jin+=4}},
 {at:at(1122,5),id:'yanjing',t:'Defeat before Yanjing',p:'The Song armies marched on the Liao southern capital and were routed twice by a broken enemy. Then the Jin rode in and took Yanjing in days. Everyone in the north has seen how weak the Song army is.',fx:()=>{S.jin+=8}},
 {at:at(1123,3),id:'buyback',t:'Buying back empty cities',p:'The Jin hand over Yanjing, stripped of its people and treasure, for a huge yearly payment. New levies fall on every prefecture.',fx:()=>{S.happy=Math.max(0,S.happy-5);S.coin=Math.max(0,S.coin-150)}},
 {at:at(1125,1),id:'liao',t:'The Liao are no more',p:'The last Liao emperor has been captured in the western deserts. Nothing now stands between the Jin and the Song but a treaty they despise.',fx:()=>{S.jin+=10}},
 {at:at(1125,10),id:'invade',t:'The Jin invade',p:'Two Jin columns cross the frontier, one through Taiyuan and one straight for Kaifeng. Garrisons surrender without a fight. Refugees choke the roads south.',fx:()=>{S.jin+=15;S.refugees=(S.refugees||0)+30}},
 {at:at(1125,11),id:'abdicate',t:'Huizong abdicates',p:'In terror the emperor hands the throne to his son Qinzong and flees south toward Zhenjiang.',fx:()=>{S.rep.court=Math.max(0,S.rep.court-5)}},
 {at:at(1126,0),id:'siege1',t:'The first siege of Kaifeng',p:'Jin horsemen ring the capital. The court agrees to a ransom of millions of taels of gold and silver and three northern prefectures. Officials go door to door collecting.',choice:1},
 {at:at(1127,0),id:'jingkang',t:'Jingkang: the fall of Kaifeng',p:'The Jin are back. The walls of the Eastern Capital have fallen. Both emperors, the empresses and thousands of the court are being marched north as captives. The Northern Song is ending tonight.',choice:1},
 {at:at(1127,4),id:'gaozong',t:'A new emperor in the south',p:'Prince Zhao Gou, the one son who was away from Kaifeng, takes the throne at Yingtianfu. The court will soon run south of the Yangzi.',fx:()=>{if(!S.restored)fall(['daming'])}},
 {at:at(1128,6),id:'north',t:'The north is lost',p:'Luoyang and Chang\'an have fallen. The Central Plain belongs to the Jin.',fx:()=>{if(!S.restored)fall(['luoyang','changan'])}},
 {at:at(1129,11),id:'south',t:'The Jin cross the Yangzi',p:'Wuzhu\'s horsemen cross the river and ride for Hangzhou and Mingzhou, chasing the emperor to the sea. They are coming down the coast toward Qingshui.',fx:()=>{if(S.restored)return'Because the north still stands, the raid never comes.';S.jin=100;invasion()}},
 {at:at(1130,3),id:'linan',t:"Hangzhou becomes Lin'an",p:"The Jin raid ebbs back north. The court settles in Hangzhou and renames it Lin'an, the temporary safe haven.",fx:()=>{S.linan=1;applyFallen()}}];

export function monthly(){S.jk=S.jk||{};for(const e of EVENTS){if(S.jk[e.id]||now()<e.at)continue;S.jk[e.id]=1;log(`${S.y}: ${e.t}.`);
  {const need=SPARED[e.id];if(need&&need.every(id=>JH.broken(id))){const tx={siege1:'Wolibu\'s Eastern Route Army was broken in the field, so no Jin horsemen ring Kaifeng this winter. The court weeps with relief.',jingkang:'The Jin armies that should have stormed Kaifeng were broken in the field. The capital stands, the emperors stay on their thrones, and the north holds.',gaozong:'With the Eastern Route Army broken, Daming holds.',north:'With Nianhan\'s army broken, Luoyang and Chang\'an stay Song.',south:'Wuzhu\'s army was broken before it reached the Yangzi. The south is spared.'}[e.id];
   if(e.id=='jingkang')S.restored=1;log(`${S.y}: history turns: ${e.t} does not happen.`);big('History turns',tx);return}}
  if(e.choice){choiceModal(e);return}const extra=e.fx&&e.fx();big(e.t,e.p+(extra?`</p><p class="ok">${extra}`:''));return}}
function choiceModal(e){const r=readiness();
 if(e.id=='siege1')return big(e.t,e.p+`</p><p>Your readiness: <b>${r}</b> of 100.`,`<div class="btns"><button class="btn red" data-fx="jk_give">Give 2,000 to the ransom</button><button class="btn" data-fx="jk_keep">Keep your silver</button></div>`);
 const canRise=strength()>=(S.path=='wu'?650:900),canFlee=S.coin>=3000;
 big(e.t,e.p+`</p><p>Your readiness: <b>${r}</b> of 100. Your strength: ${strength()}.`,`<div class="btns" style="flex-direction:column;align-items:stretch">
  <button class="btn red" data-fx="jk_rise" ${canRise?'':'disabled'}>Rise: march north to break the siege${canRise?'':` (needs strength ${S.path=='wu'?650:900})`}</button>
  <button class="btn" data-fx="jk_hold">Hold the south: take in refugees and fortify Qingshui</button>
  <button class="btn" data-fx="jk_flee" ${canFlee?'':'disabled'}>Flee to the islands with your fortune (needs 3,000)</button></div>`)}
export function choose(k){const r=readiness();let t='';
 if(k=='give'){if(S.coin<2000)return bus.emit('toast','Not enough cash');S.coin-=2000;S.rep.court=Math.min(100,S.rep.court+15);S.inf+=20;t='Your silver goes north in the ransom carts. Your name is read out at court among the loyal.'}
 else if(k=='keep'){S.rep.court=Math.max(0,S.rep.court-5);t='You keep your silver. The collectors note your name.'}
 else if(k=='rise'){const f=fight({k:'jin',str:Math.round(jinPower()*1.2),loot:3000});if(f.win){S.restored=1;S.jin=20;S.qfame=(S.qfame||0)+40;S.rep.court=100;S.inf+=100;t=`${f.text} Your army falls on the besiegers from the south and the Jin, far from home, break and ride north. Kaifeng is saved. History will tell it differently from now on.`}
  else{fall(['kaifeng']);S.party.army=0;t=`${f.text} Your army is scattered on the plain. Kaifeng falls, and the emperors are taken north.`}}
 else if(k=='hold'){fall(['kaifeng']);S.refugees=(S.refugees||0)+60+Math.round(r);S.happy=Math.max(0,S.happy-(r>=50?0:10));S.qfame=(S.qfame||0)+(r>=50?15:5);t=r>=50?'Qingshui opens its gates to the north. Scholars, craftsmen and soldiers flood in, and your walls and stores hold. The south will need towns like yours.':'Refugees pour in faster than your stores can feed them. It will be a hard year, but Qingshui stands.'}
 else if(k=='flee'){fall(['kaifeng']);const keep=Math.round(S.coin*.8);S.coin=keep;S.rep.people=Math.max(0,S.rep.people-20);S.happy=Math.max(0,S.happy-15);t='You load your silver onto a junk and wait out the storm on the islands off Mingzhou. When you come back, people remember who ran.'}
 S.jkChoice=k;ranks();big(k=='give'||k=='keep'?'The ransom':'After Jingkang',t)}
