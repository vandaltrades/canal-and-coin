// guests.js: famous people of the Xuanhe years who stop at Qingshui once your town and your name are worth the trip.
// Each comes once, stays two months, and offers a choice. Some are real figures of 1120, some are types of the age.
import {S,bus,log} from './state.js';
import {fame,grow} from './quests.js';
import {count,pop,atHome} from './town.js';
import {ranks} from './game.js';
import * as HO from './hosting.js';

const mi=()=>S.y*12+S.m;
const has=k=>count(k)>0;
// look: chibi options; need: when they will come; o: [label, effect returning the text]
export const GUESTS=[
 {id:'liqingzhao',n:'Li Qingzhao',cn:'李清照',role:'Poet',look:{robe:'#b85a6a',beizi:'#e8c8b0',len:'long',style:'bun',hair:'#1a1010',skin:0},
  d:'The most celebrated woman poet of the age, travelling with her husband\'s collection of bronze rubbings.',need:()=>fame()>=25&&has('teahouse'),
  o:[['Host a poetry gathering (200)',()=>{if(S.coin<200)return null;S.coin-=200;grow('charm',12);S.happy=Math.min(100,S.happy+6);S.qfame=(S.qfame||0)+6;return'Scholars come from three counties. Her lines about the plum blossoms of Qingshui are copied all over Jiangnan.'}],
     ['Ask her to judge your verses',()=>{grow('learning',10);S.inf+=4;return'She reads your poems, smiles politely, and corrects two characters. You learn more in an afternoon than in a year.'}]]},
 {id:'zhangzeduan',n:'Zhang Zeduan',cn:'張擇端',role:'Painter',look:{robe:'#5a6a7a',round:1,len:'long',hat:'futou',beltc:'#2a1a10',beard:'mustache'},
  d:'A painter of the imperial academy, sketching river towns for a great scroll of life along the Bian.',need:()=>fame()>=40&&pop()>=80,
  o:[['Commission a scroll of Qingshui (500)',()=>{if(S.coin<500)return null;S.coin-=500;S.qfame=(S.qfame||0)+12;S.rep.court+=6;S.scroll=1;return'Months later a long scroll reaches Kaifeng: your wharves, your teahouse, a porter dropping a jar. The court talks of Qingshui.'}],
     ['Show him the busiest street',()=>{S.happy=Math.min(100,S.happy+5);grow('charm',5);return'He sits on a stool for a whole day drawing your people. They are delighted to be painted.'}]]},
 {id:'zhoubangyan',n:'Zhou Bangyan',cn:'周邦彥',role:'Music master',look:{robe:'#6a4a8a',round:1,len:'long',hat:'futou',beard:'full'},
  d:'Former head of the Bureau of Great Music, old now, writing ci songs that every singing girl in the capital knows.',need:()=>fame()>=30&&has('teahouse'),
  o:[['Hold a lantern festival with his songs (300)',()=>{if(S.coin<300)return null;S.coin-=300;S.happy=Math.min(100,S.happy+12);S.rep.people+=5;return'Lanterns on the canal, his songs on every boat. Nobody in Qingshui sleeps that night.'}],
     ['Ask him about the court',()=>{S.inf+=6;S.rep.court+=2;return'He tells you which ministers hate each other, and which eunuch the emperor really listens to.'}]]},
 {id:'songjiang',n:'Song Jiang',cn:'宋江',role:'Outlaw chief',look:{robe:'#3a3a3a',len:'knee',hat:'band',weapon:'saber',skin:2,belt:1,beard:'mustache'},
  d:'Leader of the Liangshan outlaws, travelling under a false name. Generous, they say, and dangerous.',need:()=>S.rep.outlaw>=35&&!(S.lairs||{}).liangshan,
  o:[['Drink with him as a brother',()=>{S.rep.outlaw+=15;S.truce=Math.max(S.truce||0,6);S.rep.court-=4;return'By the third jar he calls you brother. No bandit will touch Qingshui for half a year.'}],
     ['Send word to the prefect',()=>{S.rep.court+=10;S.rep.outlaw-=20;S.coin+=300;return'Soldiers come at dawn, but he is gone. The prefect pays you 300 for the tip anyway. The outlaws will remember.'}]]},
 {id:'daoist',n:'Master Lin of Tiantai',cn:'天台林師',role:'Daoist master',look:{robe:'#d8d0b8',len:'long',style:'top',hair:'#c8c8c8',weapon:'staff',beard:'full'},
  d:'A Daoist master the emperor himself has tried to summon to court. He prefers mountains.',need:()=>fame()>=20&&has('temple'),
  o:[['Learn breathing and the sword',()=>{grow('valor',10);grow('learning',6);return'At dawn on the temple steps he teaches you to breathe like a crane and move like water.'}],
     ['Ask for a blessing on the town',()=>{S.happy=Math.min(100,S.happy+8);return'He walks the boundaries of Qingshui burning incense. People say the wells taste sweeter.'}]]},
 {id:'physician',n:'Physician Pang',cn:'龐醫',role:'Famous physician',look:{robe:'#4a7a5a',len:'long',hat:'soft',basket:1,beard:'full'},
  d:'A physician whose pulse-reading is talked of in every prefecture. Fevers follow the rains, and he follows the fevers.',need:()=>pop()>=60,
  o:[['Pay him to treat the poor (250)',()=>{if(S.coin<250)return null;S.coin-=250;S.rep.people+=8;S.happy=Math.min(100,S.happy+6);return'He sees two hundred patients in a week and leaves a book of remedies with your clerks.'}],
     ['Ask him to stay as town physician (800)',()=>{if(S.coin<800)return null;S.coin-=800;S.doctor=1;S.happy=Math.min(100,S.happy+4);return'He agrees to stay a year. Fewer people fall sick, and more come to live in a town with a good doctor.'}]]},
 {id:'goryeo',n:'An envoy of Goryeo',cn:'高麗使',role:'Foreign envoy',look:{robe:'#3a6a9a',len:'long',hat:'soft',beizi:'#c8b070',beard:'mustache'},
  d:'An envoy from the Korean court, travelling to Kaifeng by way of Mingzhou, curious about the southern towns.',need:()=>fame()>=35&&(has('port')||has('wharf')),
  o:[['Feast him and show your wares (300)',()=>{if(S.coin<300)return null;S.coin-=300;S.coin+=900;S.rep.merch=Math.min(100,(S.rep.merch||50)+6);return'He orders silk and porcelain for his king and pays in silver. 900 cash in orders.'}],
     ['Ask about the Jin',()=>{S.jinIntel=(S.jinIntel||0)+1;S.inf+=3;return'"The Jin are not like the Liao," he warns. "They do not want tribute. They want everything." You note it well.'}]]},
 {id:'monk',n:'A Japanese monk on pilgrimage',cn:'日本僧',role:'Pilgrim monk',look:{robe:'#3a3a3a',len:'long',style:'short',hair:'#3a2a20',beizi:'#a8823a'},
  d:'A monk from Japan travelling to the Tiantai mountains to study, with a box of sutras on his back.',need:()=>fame()>=15&&has('temple'),
  o:[['Give him lodging and copies of sutras (100)',()=>{if(S.coin<100)return null;S.coin-=100;S.qfame=(S.qfame||0)+4;grow('learning',5);return'He promises to tell the monks of Kyoto about Qingshui. Your name will cross the sea.'}],
     ['Trade questions about his country',()=>{grow('acumen',6);return'He tells you which Song goods sell best in Hakata. Copper coins, porcelain, books.'}]]}];

export const visiting=()=>S.guest&&S.guest.until>=mi()?GUESTS.find(g=>g.id==S.guest.id):null;
export function monthly(){if(S.guest&&S.guest.until<mi()){const g=GUESTS.find(x=>x.id==S.guest.id);if(g&&!S.guest.met)log(g.n+' left Qingshui without meeting you.');S.guest=null}
 if(S.guest)return;S.guests=S.guests||{};const pool=GUESTS.filter(g=>!S.guests[g.id]&&atHome(g.need));if(!pool.length||Math.random()>.18+fame()/500)return;
 const g=pool[Math.floor(Math.random()*pool.length)];S.guests[g.id]=1;S.guest={id:g.id,until:mi()+2};log(`${g.n}, ${g.role.toLowerCase()}, has arrived in Qingshui.`);bus.emit('toast',`A famous guest: ${g.n} has come to Qingshui`);bus.emit('guest')}
export function meetHTML(){const g=visiting();if(!g)return'';if(S.guest.met)return`<h2>${g.n} ${g.cn}</h2><p>${g.role}. You have already spoken. ${g.n} stays a little longer before moving on.</p><button class="btn red" data-close>Close</button>`;
 const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 if(!S.guest.host)return`<h2>${g.n} ${g.cn}</h2><p><b>${g.role}.</b> ${g.d}</p>`+HO.hostHTML(esc)+'<button class="btn" data-close>Later</button>';
 const fv=HO.favour();return`<h2>${g.n} ${g.cn}</h2><p><b>${g.role}.</b> ${g.d}</p><p class="ok">Well received (${['','teahouse','wine restaurant','courtesan house'][S.guest.host]}).</p><div class="btns">${g.o.map((o,i)=>`<button class="btn ${i?'':'red'}" data-fx="guest${i}">${o[0]}</button>`).join('')}${fv?`<button class="btn red" data-fx="guestF">${fv.l}</button>`:''}</div>`}
export function choose(i){const g=visiting();if(!g||S.guest.met)return'';let t;if(i=='F'){const fv=HO.favour();t=fv?fv.fx():null;if(t)t+=' '+(g.o[1][1]()||'')}else t=g.o[i][1]();if(t==null)return'You cannot afford that.';S.guest.met=1;S.guestsMet=(S.guestsMet||0)+1;log(`${g.n}: ${t}`);ranks();bus.emit('guest');
 bus.emit('modal',`<h2>${g.n}</h2><p>${t}</p><button class="btn red" data-close>Farewell</button>`);return t}
