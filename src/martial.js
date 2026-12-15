// martial.js: a martial arts school (wuguan) you sponsor. Its disciples guard your caravans; its champion answers
// challenges from rival schools in duels drawn frame by frame: stances, punches, kicks, blocks and weapon forms.
// Duels are played exchange by exchange: strike beats kick (faster), kick breaks a block, block counters a strike,
// and a weapon form hits hardest but is turned aside by a good block.
import {S,bus,log} from './state.js';
import {count} from './town.js';
import * as ST from './story.js';

export const STYLES={
 fist:{n:'Long Fist',cn:'長拳',d:'Long, open strikes and leaping kicks, said to come down from the founding emperor.',weap:null,col:'#b8322a',ai:{strike:3,kick:4,block:2,tech:1}},
 staff:{n:'Staff',cn:'棍',d:'The monks\' staff: sweeping, two-handed, hard to get past.',weap:'staff',col:'#c8902a',ai:{strike:2,kick:1,block:4,tech:3}},
 sabre:{n:'Sabre',cn:'刀',d:'The broad dao of the soldiers: heavy cuts and fast footwork.',weap:'sabre',col:'#3a5a8a',ai:{strike:3,kick:2,block:2,tech:3}},
 spear:{n:'Spear',cn:'槍',d:'The king of weapons: long thrusts that keep the enemy at a distance.',weap:'spear',col:'#2f6a3a',ai:{strike:2,kick:1,block:3,tech:4}}};
const NAMES=['Iron Arm Tang','Swallow Lu','Mad Monk Hui','Old Wolf Gu','Little Tiger Fan','Crane Wei','Stone Fist Bai','Ninth Sister Qiao','Red Sash Mo','Wind Leg Shi'];
const RIVALS=[['the White Crane hall of Suzhou','fist'],['the Golden Staff temple of Songshan','staff'],['the Tiger Sabre escort house of Yangzhou','sabre'],['the Plum Spear hall of Hangzhou','spear'],['the Iron Palm hall of Daming','fist']];
export function school(){return S.wuguan||null}
export function found(style){if(!count('wuguan'))return'Build a martial hall first.';if(S.wuguan)return'';if(S.coin<200)return'Founding a school costs 200.';S.coin-=200;
 S.wuguan={style,disc:6,lvl:1,champ:{n:NAMES[Math.floor(Math.random()*NAMES.length)],sk:2},wins:0,losses:0,spons:1};log(`You found a ${STYLES[style].n} school in Qingshui.`);return`The ${STYLES[style].n} school opens its gate. Six disciples kowtow to their master, ${S.wuguan.champ.n}.`}
// v1.02 (Alvin: "disciples should be separate selectable units after they finish training, I should be able to deploy them"):
// every graduate is a named person in w.grads with a role. w.post (counts per role) is kept in step for the older code.
const SUR=['Zhang','Li','Wang','Liu','Chen','Yang','Zhao','Huang','Zhou','Wu','Xu','Sun','Ma','Hu','Guo','Lin','He','Gao','Luo','Zheng'];
const GIV=['Tie','Hu','Long','Feng','Shan','Bao','Wei','Jian','Yun','Lei','Shi','Ping','Hai','Xiong','Yu','Qing','Ming','Kang'];
export const ROLES={ready:{n:'Waiting at the school',d:'Ready for orders.'},follow:{n:'Bodyguard',d:'Walks at your side in town and on the road: +6 strength each, more with skill.'},
 guard:{n:'Guarding a building',d:'Stands watch at a building: +5 town defence each, and raiders think twice.'},
 escort:{n:'Caravan escort',d:'Rides with your caravans: +5 escort strength and 5 cash a month.'},army:{n:'Army drill sergeant',d:'Drills the levy: +3 strength in every fight.'},
 merc:{n:'Wandering mercenary',d:'Sells their sword on the rivers and lakes: 12 cash a month and renown, but may not come back.'},
 banner:{n:'Under a banner',d:'Marches with a banner army as one of its sergeants. Stand the banner down to bring them home.'}};
let gid=0;const newGrad=(w,role='ready')=>{const g={id:Date.now().toString(36)+(gid++),n:SUR[Math.floor(Math.random()*SUR.length)]+' '+GIV[Math.floor(Math.random()*GIV.length)],sk:1+Math.floor(Math.random()*2)+(w.lvl>2?1:0),role,k:Math.random()<.5?'disciple':'disciple2'};w.grads.push(g);return g};
function sync(w){w.post={escort:0,army:0,merc:0};for(const g of w.grads)if(w.post[g.role]!=null)w.post[g.role]++}
const mig=w=>{if(!w)return w;if(!w.post){w.post={escort:0,army:0,merc:0};w.pol=w.pol||'ready';w.tr=w.tr||0}
 if(!w.grads){w.grads=[];for(const k of['escort','army','merc'])for(let i=0;i<(w.post[k]||0);i++)newGrad(w,k);sync(w)}return w};
export const grads=()=>{const w=mig(S.wuguan);return w?w.grads:[]};
export const grad=id=>grads().find(g=>g.id==id);
export function deploy(id,role,at){const w=mig(S.wuguan),g=grad(id);if(!g||!ROLES[role])return'';g.role=role;g.at=role=='guard'?at:null;sync(w);bus.emit('discs');
 return role=='follow'?`${g.n} falls in at your side.`:role=='guard'?`${g.n} takes up watch.`:role=='ready'?`${g.n} goes back to the school.`:`${g.n} is now a ${ROLES[role].n.toLowerCase()}.`}
export const followers=()=>grads().filter(g=>g.role=='follow');
export const followStr=()=>followers().reduce((a,g)=>a+4+g.sk*2,0);
export const guardDef=()=>grads().filter(g=>g.role=='guard').length*5;
export function gradHTML(id,esc,places){const g=grad(id);if(!g)return'<p>That disciple has left.</p>';const R=ROLES[g.role];
 return`<h2>${esc(g.n)}</h2><p class="hint">Disciple of your ${STYLES[S.wuguan.style].n} school, skill ${'&#9733;'.repeat(g.sk)}</p>`+`<p><b>${R.n}</b>${g.role=='guard'&&g.at!=null?' at the '+esc(places.find(p=>p[0]==g.at)?.[1]||'building'):''}. ${R.d}</p><h3>Deploy</h3>`+
  Object.entries(ROLES).filter(([k])=>k!='guard'&&k!='banner'&&k!=g.role).map(([k,r])=>`<p><button class="btn" data-act="gdep" data-g="${g.id}" data-r="${k}">${r.n}</button> <small>${r.d}</small></p>`).join('')+
  (places.length?`<p>Guard <select data-act="gguard" data-g="${g.id}"><option value="">choose a building</option>${places.map(([i,n])=>`<option value="${i}" ${g.role=='guard'&&g.at==i?'selected':''}>${esc(n)}</option>`).join('')}</select></p>`:'')}
export const POSTS={ready:{n:'Wait at the school',d:'Graduates wait for your orders.'},escort:{n:'Caravan escort',d:'Hired out to the biaoju: they ride with your caravans (+5 escort strength each) and earn 5 cash a month each.'},
 army:{n:'Army',d:'Serve as drill sergeants with the local levy: +3 strength each in every fight, and the generals notice your school.'},
 merc:{n:'Wandering mercenaries',d:'Roam the rivers and lakes selling their swords: 12 cash a month each and renown, but some never come back.'}};
export const guard=()=>{const w=mig(S.wuguan);return w?Math.round((w.post.escort*5+w.disc)*(1+w.lvl*.1)):0};
export const armyStr=()=>{const w=mig(S.wuguan);return w?w.post.army*3:0};
export function setPolicy(k){const w=mig(S.wuguan);if(w&&POSTS[k])w.pol=k}
export function recall(k){const w=mig(S.wuguan);const g=w&&w.grads.find(x=>x.role==k);if(!g)return;g.role='ready';sync(w);bus.emit('discs')}
export function sendOut(k){const w=mig(S.wuguan);const g=w&&w.grads.find(x=>x.role=='ready');if(!g||!ROLES[k])return;g.role=k;sync(w);bus.emit('discs')}
function postings(w){let earn=0;const p=w.post;earn+=p.escort*5+p.merc*12;
 // graduates: trainees who finish their training go where the school's policy sends them
 if(w.disc>0&&w.spons){w.tr+=.5+w.lvl*.25;let g=0;while(w.tr>=1&&w.disc>0){w.tr--;w.disc--;newGrad(w,ROLES[w.pol]?w.pol:'ready');g++}sync(w);if(g){log(`${g} disciple${g>1?'s':''} finished training${w.pol=='ready'?' and wait at the school for your orders':' and joined the '+POSTS[w.pol].n.toLowerCase()}.`);bus.emit('discs')}}
 const dead=w.grads.filter(g=>g.role=='merc'&&Math.random()<.04);if(dead.length){w.grads=w.grads.filter(g=>!dead.includes(g));sync(w);log(`${dead.map(g=>g.n).join(', ')} fell on the road.`)}
 if(p.merc>=3&&Math.random()<.1){S.qfame=(S.qfame||0)+2;ST.post('Your disciples abroad',`<h2>Word from the rivers and lakes</h2><p>Your wandering disciples broke a gang of river pirates near ${['Yangzhou','Suzhou','Jiangning','Huzhou'][Math.floor(Math.random()*4)]}. Travellers now speak your school's name in the teahouses.</p><button class="btn red" data-close>Good</button>`,{kind:'school'})}
 if(p.army>=4&&Math.random()<.06){S.qfame=(S.qfame||0)+2;ST.post('A general takes note',`<h2>Praise from the garrison</h2><p>The levy drilled by your disciples outshone the regulars at the spring review. The garrison commander sends you a jar of wine and his compliments.</p><button class="btn red" data-close>Good</button>`,{kind:'school'})}
 if(earn){S.coin+=earn;w.earn=earn}}
export function monthly(){const w=mig(S.wuguan);if(!w||!count('wuguan'))return;postings(w);if(w.spons){if(S.coin>=40){S.coin-=40;w.disc=Math.min(10+w.lvl*10,w.disc+1+(Math.random()<.4?1:0))}else w.disc=Math.max(0,w.disc-1)}
 if(!w.challenge&&Math.random()<.18){const[n,st]=RIVALS[Math.floor(Math.random()*RIVALS.length)];w.challenge={n,st,champ:NAMES[Math.floor(Math.random()*NAMES.length)],sk:Math.max(1,Math.min(6,w.champ.sk+Math.floor(Math.random()*3)-1)),stake:100+w.lvl*50};
  ST.post('A challenge',`<h2>A challenge from ${w.challenge.n}</h2><p>${w.challenge.champ} of ${w.challenge.n} has nailed a challenge to your school's gate: a duel between champions, ${STYLES[st].n} against your ${STYLES[w.style].n}, with ${w.challenge.stake} cash staked on it. Refusing will cost your school face.</p><div class="btns"><button class="btn red" data-fx="duelgo">Accept the duel</button><button class="btn" data-fx="duelno">Refuse</button></div>`)}}
export function refuse(){const w=S.wuguan;if(!w||!w.challenge)return'';w.disc=Math.max(0,w.disc-2);w.challenge=null;return'Your disciples hang their heads. Two of them leave for a braver school.'}
// ---------- the duel ----------
const BEATS={strike:'kick',kick:'block',block:'strike'};
let D=null;
export function startDuel(){const w=S.wuguan;if(!w||!w.challenge)return null;const c=w.challenge;
 D={a:{n:w.champ.n,st:w.style,sk:w.champ.sk,hp:100,pose:'stance'},b:{n:c.champ,st:c.st,sk:c.sk,hp:100,pose:'stance'},log:[],busy:1,intro:performance.now(),over:0,round:0};return D}
export const duel=()=>D;
export function skip(){if(!D)return;let n=0;while(!D.end&&n++<60){D.busy=0;exchange(autoMove())}D.busy=0;D.intro=0;D.cur=null;D.done=1}
function aiMove(f){const ai=STYLES[f.st].ai;const L=[];for(const k in ai)for(let i=0;i<ai[k];i++)L.push(k);return L[Math.floor(Math.random()*L.length)]}
export function autoMove(){if(!D)return'strike';const mine=aiMove(D.a);if(Math.random()<D.a.sk*.07){const guess=aiMove(D.b);const counter={kick:'strike',block:'kick',strike:'block',tech:'block'}[guess];return counter}return mine}
const NAME={strike:'strike',kick:'kick',block:'block',tech:'weapon form'};
export function exchange(mv){if(!D||D.busy||D.over)return null;const em=aiMove(D.b);D.round++;let hitA=0,hitB=0,txt;
 const dmg=(f,m)=>Math.round((m=='tech'?22:m=='kick'?15:12)*(1+f.sk*.12)*(.85+Math.random()*.3));
 if(mv==em){hitA=Math.round(dmg(D.b,em)*.4);hitB=Math.round(dmg(D.a,mv)*.4);txt=`Both ${NAME[mv]} at once; you trade light blows.`}
 else if(mv=='tech'&&em=='block'){hitA=dmg(D.b,'strike');txt=`Your ${NAME[mv]} is turned aside and ${D.b.n} counters!`}
 else if(em=='tech'&&mv=='block'){hitB=dmg(D.a,'strike');txt=`You turn the ${NAME[em]} aside and counter!`}
 else if(mv=='tech'){hitB=dmg(D.a,'tech');txt=`Your weapon form beats their ${NAME[em]}.`}
 else if(em=='tech'){hitA=dmg(D.b,'tech');txt=`Their weapon form beats your ${NAME[mv]}.`}
 else if(BEATS[mv]==em){hitB=dmg(D.a,mv);txt=`Your ${NAME[mv]} beats their ${NAME[em]}.`}
 else{hitA=dmg(D.b,em);txt=`Their ${NAME[em]} beats your ${NAME[mv]}.`}
 D.a.hp=Math.max(0,D.a.hp-hitA);D.b.hp=Math.max(0,D.b.hp-hitB);D.log.unshift(txt);D.cur={mv,em,hitA,hitB,t0:performance.now()};D.busy=1;
 if(D.a.hp<=0||D.b.hp<=0)D.end=1;return D}
export function finish(){const w=S.wuguan;if(!D||!w)return'';const won=D.b.hp<=0&&D.a.hp>0||D.a.hp>D.b.hp;const c=w.challenge;w.challenge=null;D.over=1;
 if(won){w.wins++;S.coin+=c.stake;w.disc+=3;w.champ.sk=Math.min(6,w.champ.sk+(Math.random()<.5?1:0));if(w.wins%3==0)w.lvl++;S.qfame=(S.qfame||0)+5;log(`${w.champ.n} defeats ${c.champ} of ${c.n}. Your school's name spreads.`);return`Victory! ${c.stake} cash won, three new disciples come to your gate.`}
 w.losses++;S.coin=Math.max(0,S.coin-c.stake);w.disc=Math.max(0,w.disc-2);log(`${w.champ.n} is beaten by ${c.champ} of ${c.n}.`);return`Defeat. You pay the ${c.stake} cash stake; two disciples leave.`}

import * as DA from './duelart.js';
export const draw=(cv,now)=>{if(D)DA.draw(cv,now,D,STYLES)};
export function html(esc){if(!D)return'';const done=D.done;const btn=(k,n)=>`<button class="btn" data-fx="dm:${k}" ${D.busy||done?'disabled':''}>${n}</button>`;
 return`<h2>${esc(D.a.n)} <small>(${STYLES[D.a.st].n})</small> vs ${esc(D.b.n)} <small>(${STYLES[D.b.st].n})</small></h2><canvas id="duelcv" width="240" height="120"></canvas>`+
  ``+
  (done?`<p><b>${esc(D.result||'')}</b></p><button class="btn red" data-fx="duelend">Leave the courtyard</button>`:`<p class="hint">Your champion fights on their own. Watch, or skip to the result.</p><div class="btns duelbtns"><button class="btn" data-fx="duelskip">Skip to the result</button></div>`)+
  `<div class="duellog">${logHTML(esc)}</div>`}
export const logHTML=esc=>D?D.log.slice(0,4).map(l=>`<div>${esc(l)}</div>`).join(''):'';
export function schoolHTML(esc,row){const w=S.wuguan;let h='<h2>Martial hall</h2><p>Wooden dummies, sand bags and racks of staves and sabres. Disciples drill in the courtyard at dawn.</p>';
 if(!w)return h+'<h3>Found a school</h3>'+Object.entries(STYLES).map(([k,s])=>`<div class="row"><span><b>${s.n}</b> ${s.cn}<br><small>${s.d}</small></span><span><button class="mini" data-act="wfound" data-s="${k}" ${S.coin<200?'disabled':''}>Found (200)</button></span></div>`).join('');
 const s=STYLES[w.style];h+=row('Style',`${s.n} ${s.cn}`)+row('Master and champion',`${esc(w.champ.n)} ${'&#9733;'.repeat(w.champ.sk)}`)+row('Disciples',`${w.disc} of ${10+w.lvl*10}`)+row('Duels',`${w.wins} won, ${w.losses} lost`)+row('Caravan guard',`+${guard()} escort strength`);mig(w);
 h+='<h3>Disciples at work</h3>'+row('In training',`${w.disc}`)+Object.entries(POSTS).filter(([k])=>k!='ready').map(([k,p])=>`<div class="row"><span><b>${p.n}</b>: ${w.post[k]}<br><small>${p.d}</small></span><span><button class="mini" data-act="wsend" data-k="${k}" ${w.grads.some(g=>g.role=='ready')?'':'disabled'}>+</button><button class="mini" data-act="wrecall" data-k="${k}" ${w.post[k]?'':'disabled'}>&minus;</button></span></div>`).join('')+
  '<h3>Graduates</h3>'+(w.grads.length?w.grads.map(g=>`<div class="row"><span>${esc(g.n)} ${'&#9733;'.repeat(g.sk)}<br><small>${ROLES[g.role].n}</small></span><span><button class="mini" data-act="gsel" data-g="${g.id}">Orders</button></span></div>`).join(''):'<p class="hint">None yet. Trainees graduate month by month.</p>')+
  `<p class="hint">Click a disciple in town, or Orders here, to deploy them one by one.</p>`+
  `<p>Graduates go to <select data-act="wpol">${Object.entries(POSTS).map(([k,p])=>`<option value="${k}" ${w.pol==k?'selected':''}>${p.n}</option>`).join('')}</select></p>`+(w.earn?`<p class="hint">Last month they earned ${w.earn} cash.</p>`:'');
 h+=`<p><label><input type="checkbox" data-act="wspons" ${w.spons?'checked':''}> Sponsor the school (40 cash a month: rice, medicine, new recruits)</label></p>`;
 h+=w.challenge?`<p class="bad">${esc(w.challenge.champ)} of ${esc(w.challenge.n)} awaits your answer.</p><button class="btn red" data-act="wduel">Send your champion</button>`:`<p class="hint">Rival schools send challenges from time to time; they land in your Story tab.</p>`;return h}

// v1.24 (Alvin): drill sergeants posted to the army may march under a banner, and the whole school turns out when the Jin come
export const drillers=()=>grads().filter(g=>g.role=='army');
export function toBanner(n,aid){const w=mig(S.wuguan);if(!w)return[];const L=w.grads.filter(g=>g.role=='army').slice(0,n);for(const g of L){g.role='banner';g.at=aid}sync(w);bus.emit('discs');return L.map(g=>g.id)}
export function fromBanner(ids,role='army'){const w=mig(S.wuguan);if(!w)return;for(const g of w.grads)if(ids.includes(g.id)){g.role=role;g.at=null}sync(w);bus.emit('discs')}
export function killGrads(ids){const w=mig(S.wuguan);if(!w||!ids.length)return[];const dead=w.grads.filter(g=>ids.includes(g.id));w.grads=w.grads.filter(g=>!ids.includes(g.id));sync(w);bus.emit('discs');return dead.map(g=>g.n)}
// who is in Qingshui to fight: every graduate except those wandering as mercenaries or away under a banner, and the trainees
export const homeGrads=()=>grads().filter(g=>g.role!='merc'&&g.role!='banner');
export const trainees=()=>{const w=mig(S.wuguan);return w&&count('wuguan')?w.disc||0:0};
export function loseTrainee(){const w=S.wuguan;if(w&&w.disc>0)w.disc--}
