// quarrels.js (v1.03, Alvin picked "neighbour quarrels"): now and then two households fall out: a stolen pig, a moved
// boundary stone, a dammed ditch, an unpaid loan, a broken betrothal. The two stand arguing in the street until you
// click them and judge. Each ruling wins favour with one side, the town or the clerks, and costs you something else.
// Leave it two months and the feud festers.
import {S,bus,log} from './state.js';
import {blds} from './town.js';
import * as ST from './story.js';

const T=[
 {k:'pig',t:'A stolen pig',d:(a,b)=>`${a} swears that ${b}'s boy led off his best sow in the night. ${b} says the sow wandered into his yard by itself and ate half his cabbages.`},
 {k:'land',t:'A moved boundary stone',d:(a,b)=>`${a} says the stone between their fields has crept a full pace onto his land since the spring. ${b} says it was always there and his father set it.`},
 {k:'water',t:'A dammed ditch',d:(a,b)=>`${b} has dammed the irrigation ditch to flood his own paddy, and ${a}'s seedlings downstream are drying out.`},
 {k:'debt',t:'An unpaid loan',d:(a,b)=>`${a} lent ${b} twenty strings of cash at New Year to buy seed. Now it is due and ${b} says the harvest was poor and he cannot pay.`},
 {k:'match',t:'A broken betrothal',d:(a,b)=>`${b} has broken off his son's betrothal to ${a}'s daughter and kept the betrothal gifts. ${a}'s family has lost face before the whole street.`}];
const mon=()=>S.y*12+S.m;
function pair(){const P=Object.values(S.people||{}).filter(p=>p.home!=null&&S.town.bl[p.home]&&S.town.bl[p.home].k=='house'&&!p.hired);if(P.length<6)return null;
 const a=P[Math.floor(Math.random()*P.length)];const o=P.filter(p=>p.home!=a.home);if(!o.length)return null;return[a,o[Math.floor(Math.random()*o.length)]]}
export const active=()=>S.quarrel&&!S.quarrel.done?S.quarrel:null;
bus.on('monthHome',()=>{const q=active();
 if(q){if(mon()>=q.until){q.done=1;S.rep.people=Math.max(0,(S.rep.people||50)-3);const A=S.people[q.a],B=S.people[q.b];if(A)A.mood=Math.max(0,(A.mood||50)-15);if(B)B.mood=Math.max(0,(B.mood||50)-15);log(`No one judged ${q.t.toLowerCase()} between the ${A?A.name.split(' ')[0]:''} and ${B?B.name.split(' ')[0]:''} families. The feud festers and the street grumbles.`)}return}
 if(Math.random()>.28)return;const pr=pair();if(!pr)return;const t=T[Math.floor(Math.random()*T.length)];
 S.quarrel={k:t.k,t:t.t,a:pr[0].id,b:pr[1].id,since:mon(),until:mon()+2};
 ST.post(t.t,`<p>${t.d(pr[0].name,pr[1].name)}</p><p>They are shouting at each other in the street. Find them in town and click them to judge.</p>`);bus.emit('toast','A quarrel in the street: '+t.t.toLowerCase()+'.')});
// choices: [label, can() -> '' or why not, do() -> result]
function choices(q){const A=S.people[q.a]||{name:'the first man'},B=S.people[q.b]||{name:'the second man'},a=A.name,b=B.name,wen=S.path=='wen';
 const fav=(p,n)=>{if(p)p.mood=Math.max(0,Math.min(100,(p.mood||50)+n))};
 const base=[[`Side with ${a}`,()=>'',()=>{fav(A,15);fav(B,-20);S.rep.people=Math.min(100,(S.rep.people||50)+1);return`${a} bows low. ${b} spits in the dust and his family will remember it.`}],
  [`Side with ${b}`,()=>'',()=>{fav(B,15);fav(A,-20);S.rep.people=Math.min(100,(S.rep.people||50)+1);return`${b} thanks you. ${a} mutters that the prefect can be bought.`}]];
 const mid={pig:[`Each pays half for the sow and the cabbages`,'Both grumble but shake hands.'],land:[`Send a clerk to measure from the land register`,'The register settles it: the stone goes back half a pace.'],
  water:[`Order the ditch shared by day and night turns`,'They take turns at the sluice. The seedlings live.'],debt:[`Give ${b} until the autumn harvest, with no interest`,'The loan will be paid at the harvest.'],
  match:[`Have the gifts returned and the families feasted at the yamen`,'Faces are saved over wine.']}[q.k];
 base.push([mid[0]+(wen?'':' (10 cash)'),()=>!wen&&S.coin<10?'Not enough cash':'',()=>{if(!wen)S.coin-=10;fav(A,6);fav(B,6);S.rep.people=Math.min(100,(S.rep.people||50)+3);if(wen)S.inf=(S.inf||0)+2;return mid[1]+' The whole street calls it a fair judgement.'+(wen?' Your name for fair judgement reaches the court (+2 influence).':'')}]);
 base.push(['Fine them both 10 cash for disturbing the peace',()=>'',()=>{S.coin+=20;fav(A,-10);fav(B,-10);S.rep.people=Math.max(0,(S.rep.people||50)-2);return'They pay, and both go home hating you a little more than each other.'}]);
 return base}
export function html(esc){const q=active();if(!q)return'<p>The street is quiet again.</p>';const A=S.people[q.a],B=S.people[q.b];const t=T.find(x=>x.k==q.k);
 return`<h2>${esc(q.t)}</h2><p>${esc(t.d(A?A.name:'One neighbour',B?B.name:'another'))}</p><p class="hint">Judge within ${Math.max(0,q.until-mon())} month(s), or the feud festers.</p>`+choices(q).map(([l,can],i)=>{const w=can();return`<p><button class="btn ${i==2?'red':''}" data-fx="qr:${i}" ${w?'disabled':''}>${esc(l)}</button>${w?` <small class="bad">${w}</small>`:''}</p>`}).join('')}
export function choose(i){const q=active();if(!q)return'';const c=choices(q)[+i];if(!c||c[1]())return'';const r=c[2]();q.done=1;log(q.t+': '+r);bus.emit('quarrelDone');return r}
