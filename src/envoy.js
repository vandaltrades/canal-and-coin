// envoy.js: missions to the kingdoms beyond the Song. Each route must be made safe first: a seagoing junk and an
// escort for the sea crossings from Mingzhou, cleared passes and hired escorts for the long roads west and
// south-west. A mission carries gifts, is gone for months, and comes home with exotic goods and goodwill.
import {S,bus,log} from './state.js';
import {TOWNS,GN} from './data.js';
import {total,takeGood,addGood} from './town.js';
import * as SH from './shipping.js';
import * as ST from './story.js';
import * as CO from './court.js';
import * as CR from './crafts.js';

const now=()=>S.y*12+S.m;
const T=id=>TOWNS.find(t=>t.id==id);
const esc=()=>(S.party.biaoju||0)+(S.party.army||0);
export const ROUTES={
 goryeo:{n:'Goryeo',via:'mingzhou',sea:1,months:4,gifts:{silk:10,porcelain:5},cash:250,d:'Sail from Mingzhou across the Yellow Sea to the court at Kaesong, which loves Song books, silk and celadon.',
  need:[['A seagoing junk in harbour',()=>SH.free('junk')>0],['An escort of 10 (army or biaoju)',()=>esc()>=10],['Mingzhou free of the Jin',()=>!T('mingzhou').jin]],
  back:{herbs:15,horse:4},fx:()=>{if(S.court&&S.court.f.goryeo)S.court.f.goryeo.reg+=20;S.inf+=8},say:'ginseng from the northern mountains, sturdy island horses, and a letter of friendship from King Yejong'},
 japan:{n:'Japan',via:'mingzhou',sea:1,months:6,gifts:{silk:12,porcelain:8},cash:300,d:'A crossing to Hakata with the summer monsoon. Japanese merchants pay in gold and prize Song coins, silk and books.',
  need:[['A seagoing junk in harbour',()=>SH.free('junk')>0],['An escort of 15',()=>esc()>=15],['Sail in the 5th to 8th month with the monsoon',()=>S.m>=4&&S.m<=7]],
  back:{gold:10,arom:6},fx:()=>{CR.items().push({id:'w'+Date.now().toString(36),n:'Japanese long sword',cn:'wodao',k:'sword',pow:22,by:'a smith of Bizen',y:S.y})},say:'gold dust, fragrant wood, and a long Japanese sword of the kind Ouyang Xiu wrote a poem about'},
 dali:{n:'Dali',via:'chengdu',sea:0,months:8,gifts:{silk:8,tea:10},cash:200,d:'Over the Qinling and through Sichuan to the Bai kingdom of Dali, famous for its horses.',
  need:[['The Qinling wolf valley cleared',()=>(S.lairs||{}).wolf1],['An escort of 10',()=>esc()>=10],['Chengdu free of the Jin',()=>!T('chengdu').jin]],
  back:{horse:20,herbs:8},fx:()=>{S.rep.court+=4},say:'twenty Dali horses, small and tireless, and mountain herbs'},
 uyghur:{n:'the Uyghurs of Gaochang',via:'changan',sea:0,months:12,gifts:{silk:15,tea:15},cash:400,d:'West from Chang\'an through the Hexi corridor, which the Western Xia hold, to the Uyghur oasis kingdom on the old Silk Road.',
  need:[['Safe passage from the Xia (their regard 15) or an army of 40',()=>(S.court&&S.court.f.xia&&S.court.f.xia.reg>=15)||(S.party.army||0)>=40],['An escort of 20',()=>esc()>=20],['Chang\'an free of the Jin',()=>!T('changan').jin]],
  back:{jade:15,horse:8,arom:8},fx:()=>{S.inf+=10;S.rep.court+=5},say:'Khotan jade, Central Asian horses and incense'}};
export const missions=()=>(S.envoys=S.envoys||[]);
export function why(k){const R=ROUTES[k];if(missions().some(m=>m.k==k))return'A mission is already on its way.';if(S.visiting)return'Send it from home.';
 for(const[n,f]of R.need)if(!f())return'Not secured: '+n.toLowerCase()+'.';for(const g in R.gifts)if(total(g)<R.gifts[g])return`Gifts needed: ${R.gifts[g]} ${GN[g].toLowerCase()}.`;if(S.coin<R.cash)return`Travel costs ${R.cash} cash.`;return''}
export function send(k){const w=why(k);if(w)return w;const R=ROUTES[k];for(const g in R.gifts)takeGood(g,R.gifts[g],false,'Envoy gifts');S.coin-=R.cash;const m={k,back:now()+R.months,junk:R.sea?1:0};if(R.sea)SH.fleet().junk--;missions().push(m);
 log(`Your envoys set out for ${R.n} by way of ${T(R.via).n}.`);bus.emit('envoyOut',{from:TOWNS.find(t=>t.home),to:T(R.via),label:'Your envoys to '+R.n});return`The mission leaves for ${R.n}. Expect it back in about ${R.months} months.`}
export function monthly(){for(const m of missions().slice()){if(now()<m.back)continue;const R=ROUTES[m.k];missions().splice(missions().indexOf(m),1);if(m.junk)SH.fleet().junk++;
  const lost=Math.random()<(R.sea?.12:.08)*(esc()>=30?.5:1);
  if(lost){log(`Your mission to ${R.n} did not come back: ${R.sea?'a storm took the gifts, though the junk limped home':'bandits in the passes took the gifts'}.`);ST.post(`The mission to ${R.n} failed`,`<h2>The mission to ${R.n}</h2><p>${R.sea?'A storm caught the junk on the way home. The crew survived; the gifts and the return cargo did not.':'Bandits in the passes fell on the returning caravan. Your envoys escaped with their lives and nothing else.'} The route is still open: you can try again.</p><button class="btn red" data-close>Continue</button>`);continue}
  const got=[];for(const g in R.back){if(!S.visiting)addGood(g,R.back[g]);got.push(`${R.back[g]} ${GN[g].toLowerCase()}`)}R.fx();S.rep.court+=2;
  log(`Your envoys are home from ${R.n} with ${got.join(', ')}.`);ST.post(`Envoys home from ${R.n}`,`<h2>Envoys home from ${R.n}</h2><p>After ${R.months} months your mission returns with ${R.say}. In your stores: ${got.join(', ')}. The court hears of it.</p><button class="btn red" data-close>Continue</button>`)}}
export function html(esc2){let h='<h3>Envoy missions</h3><p class="hint">Send gifts to the kingdoms beyond the Song. Each route must be secured first.</p>';
 for(const[k,R]of Object.entries(ROUTES)){const m=missions().find(x=>x.k==k);const w=why(k);
  h+=`<div class="card2"><b>${R.n}</b> <small>via ${T(R.via).n}, ${R.months} months</small><p class="hint">${R.d}</p>`+R.need.map(([n,f])=>`<div class="goal ${f()?'done':''}">${f()?'&#10003;':'&#9675;'} ${n}</div>`).join('')+
   `<p><small>Gifts: ${Object.entries(R.gifts).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')}, and ${R.cash} cash. Brings back ${Object.entries(R.back).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')}.</small></p>`+
   (m?`<p class="ok">On its way: back in the ${['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'][m.back%12]} month of ${Math.floor(m.back/12)}.</p>`:`<button class="mini" data-act="envoy" data-k="${k}" ${w?'disabled':''}>Send the mission</button>${w?`<small class="bad"> ${w}</small>`:''}`)+'</div>'}
 return h}
