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
const mig=w=>{if(w&&!w.post){w.post={escort:0,army:0,merc:0};w.pol=w.pol||'escort';w.tr=w.tr||0}return w};
export const POSTS={escort:{n:'Caravan escort',d:'Hired out to the biaoju: they ride with your caravans (+5 escort strength each) and earn 5 cash a month each.'},
 army:{n:'Army',d:'Serve as drill sergeants with the local levy: +3 strength each in every fight, and the generals notice your school.'},
 merc:{n:'Wandering mercenaries',d:'Roam the rivers and lakes selling their swords: 12 cash a month each and renown, but some never come back.'}};
export const guard=()=>{const w=mig(S.wuguan);return w?Math.round((w.post.escort*5+w.disc)*(1+w.lvl*.1)):0};
export const armyStr=()=>{const w=mig(S.wuguan);return w?w.post.army*3:0};
export function setPolicy(k){const w=mig(S.wuguan);if(w&&POSTS[k])w.pol=k}
export function recall(k){const w=mig(S.wuguan);if(!w||!w.post[k])return;w.post[k]--;w.disc++}
export function sendOut(k){const w=mig(S.wuguan);if(!w||w.disc<=0||!POSTS[k])return;w.disc--;w.post[k]++}
function postings(w){let earn=0;const p=w.post;earn+=p.escort*5+p.merc*12;
 // graduates: trainees who finish their training go where the school's policy sends them
 if(w.disc>0&&w.spons){w.tr+=.5+w.lvl*.25;let g=0;while(w.tr>=1&&w.disc>0){w.tr--;w.disc--;p[w.pol]++;g++}if(g)log(`${g} disciple${g>1?'s':''} finished training and joined the ${POSTS[w.pol].n.toLowerCase()}.`)}
 let lost=0;for(let i=0;i<p.merc;i++)if(Math.random()<.04)lost++;if(lost){p.merc-=lost;log(`${lost} of your wandering disciples fell on the road.`)}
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
 D={a:{n:w.champ.n,st:w.style,sk:w.champ.sk,hp:100,pose:'stance'},b:{n:c.champ,st:c.st,sk:c.sk,hp:100,pose:'stance'},log:[],busy:0,over:0,round:0};return D}
export const duel=()=>D;
export function skip(){if(!D)return;let n=0;while(!D.end&&n++<60){D.busy=0;exchange(autoMove())}D.busy=0;D.cur=null;D.done=1}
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

// ---------- drawing: pixel fighters built from jointed limbs ----------
// angles in degrees: 0 points straight down, 90 forward (toward the opponent), 180 straight up
const P={stance:{lean:4,dx:0,dy:3,sF:70,eF:115,sB:25,eB:85,hF:28,kF:8,hB:-28,kB:-12,w:120},
 strike:{lean:14,dx:12,dy:2,sF:92,eF:90,sB:-15,eB:40,hF:38,kF:15,hB:-38,kB:-22,w:95},
 kick:{lean:-16,dx:6,dy:-2,sF:55,eF:95,sB:-45,eB:-5,hF:105,kF:98,hB:-6,kB:-6,w:140},
 block:{lean:-6,dx:-4,dy:3,sF:45,eF:165,sB:35,eB:150,hF:20,kF:2,hB:-34,kB:-16,w:170},
 tech:{lean:18,dx:16,dy:1,sF:110,eF:100,sB:-20,eB:30,hF:42,kF:18,hB:-40,kB:-25,w:70},
 hit:{lean:-26,dx:-10,dy:0,sF:-20,eF:20,sB:-60,eB:-25,hF:18,kF:8,hB:-22,kB:-8,w:200},
 down:{lean:-80,dx:-16,dy:18,sF:150,eF:170,sB:120,eB:150,hF:70,kF:80,hB:60,kB:70,w:180}};
const lerp=(a,b,t)=>a+(b-a)*t;
function mix(p,q,t){const o={};for(const k in p)o[k]=lerp(p[k],q[k],t);return o}
function seg(x,c,x1,y1,x2,y2,w){const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);x.fillStyle=c;for(let i=0;i<=n;i++){const px=x1+(x2-x1)*i/n,py=y1+(y2-y1)*i/n;x.fillRect(Math.round(px-w/2),Math.round(py-w/2),w,w)}}
const pt=(x,y,len,a,f)=>[x+Math.sin(a*Math.PI/180)*len*f,y+Math.cos(a*Math.PI/180)*len];
function fighter(x,f,cx,face,pose,col,weap,flash){const q=pose;const hx=cx+q.dx*face,hy=78+q.dy;const skin='#e8b88a',dark='#2a1a10',robe=col,trim='#f4e8d0';
 const sh=pt(hx,hy,24,180-q.lean,face);// shoulders above the hips
 // legs (back first)
 for(const[h,k,c]of[[q.hB,q.kB,'#3a2a20'],[q.hF,q.kF,'#4a3828']]){const kn=pt(hx,hy,13,h,face),ft=pt(kn[0],kn[1],13,k,face);seg(x,c,hx,hy,kn[0],kn[1],5);seg(x,c,kn[0],kn[1],ft[0],ft[1],4);seg(x,dark,ft[0],ft[1],ft[0]+3*face,ft[1],3)}
 // back arm
 {const el=pt(sh[0],sh[1],11,q.sB,face),hd=pt(el[0],el[1],10,q.eB,face);seg(x,robe,sh[0],sh[1],el[0],el[1],4);seg(x,skin,el[0],el[1],hd[0],hd[1],3)}
 // torso and robe skirt
 seg(x,robe,hx,hy,sh[0],sh[1],9);seg(x,trim,hx,hy-1,sh[0],sh[1],1);x.fillStyle=robe;for(let i=0;i<7;i++)x.fillRect(Math.round(hx-5-i*.6),Math.round(hy+i),Math.round(10+i*1.2),1);seg(x,'#1d1d1d',hx-5,hy-2,hx+5,hy-2,2);
 // head with topknot and headband
 const hd=pt(sh[0],sh[1],7,180-q.lean,face);x.fillStyle=skin;x.fillRect(Math.round(hd[0]-4),Math.round(hd[1]-5),8,9);x.fillStyle=dark;x.fillRect(Math.round(hd[0]-4),Math.round(hd[1]-6),8,3);x.fillRect(Math.round(hd[0]-2-face),Math.round(hd[1]-9),4,3);
 x.fillStyle=col;x.fillRect(Math.round(hd[0]-4),Math.round(hd[1]-3),8,1);x.fillStyle=dark;x.fillRect(Math.round(hd[0]+2*face),Math.round(hd[1]-1),1,1);
 // front arm and weapon
 const el=pt(sh[0],sh[1],11,q.sF,face),hn=pt(el[0],el[1],10,q.eF,face);seg(x,robe,sh[0],sh[1],el[0],el[1],4);seg(x,skin,el[0],el[1],hn[0],hn[1],3);
 if(weap=='staff'){const a=pt(hn[0],hn[1],30,q.w,face),b=pt(hn[0],hn[1],-14,q.w,face);seg(x,'#8a5a32',b[0],b[1],a[0],a[1],2)}
 else if(weap=='spear'){const a=pt(hn[0],hn[1],36,q.w,face),b=pt(hn[0],hn[1],-12,q.w,face);seg(x,'#7a5230',b[0],b[1],a[0],a[1],2);const t=pt(a[0],a[1],5,q.w,face);seg(x,'#d8dce4',a[0],a[1],t[0],t[1],3);x.fillStyle='#c2412d';x.fillRect(Math.round(a[0])-1,Math.round(a[1])-1,3,3)}
 else if(weap=='sabre'){const a=pt(hn[0],hn[1],18,q.w,face);seg(x,'#d8dce4',hn[0],hn[1],a[0],a[1],3);seg(x,'#ffffff',hn[0],hn[1],a[0],a[1],1);seg(x,'#a8823a',hn[0]-2,hn[1],hn[0]+2,hn[1],2)}
 if(flash){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,255,255,.55)';x.fillRect(cx-40,0,80,120);x.globalCompositeOperation='source-over'}}
export function draw(cv,now){const x=cv.getContext('2d');const W=cv.width,H=cv.height;x.imageSmoothingEnabled=false;
 // courtyard: paving, a wall, a weapon rack
 x.fillStyle='#b8a888';x.fillRect(0,0,W,H);x.fillStyle='#8a2a1a';x.fillRect(0,0,W,40);x.fillStyle='#3a3a3a';x.fillRect(0,0,W,6);for(let i=0;i<W;i+=8){x.fillStyle='#4a4a4a';x.fillRect(i,6,6,3)}
 x.fillStyle='#a89878';for(let y=44;y<H;y+=8)for(let i=(y/8%2)*8;i<W;i+=16)x.fillRect(i,y,15,7);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,40,W,3);
 for(let i=0;i<5;i++){x.fillStyle='#6b4430';x.fillRect(150+i*6,12,1,26)}x.fillStyle='#6b4430';x.fillRect(146,12,32,2);x.fillRect(146,30,32,2);
 if(!D)return;let pa=P.stance,pb=P.stance,fa=0,fb=0,sparks=null;const bob=Math.sin(now/220)*1;
 if(D.cur){const t=(now-D.cur.t0)/1000;const{mv,em,hitA,hitB}=D.cur;const go=Math.min(1,t/.22);
  if(t<.55){pa=mix(P.stance,P[mv],go);pb=mix(P.stance,P[em],go)}
  else if(t<1.05){const k=Math.min(1,(t-.55)/.15);pa=hitA?mix(P[mv],P.hit,k):P[mv];pb=hitB?mix(P[em],P.hit,k):P[em];fa=hitA&&t<.7;fb=hitB&&t<.7;if(t<.75)sparks=[hitB?1:0,hitA?1:0]}
  else{const k=Math.min(1,(t-1.05)/.3);const endA=D.end&&D.a.hp<=0?P.down:P.stance,endB=D.end&&D.b.hp<=0?P.down:P.stance;pa=mix(hitA?P.hit:P[mv],endA,k);pb=mix(hitB?P.hit:P[em],endB,k);if(t>1.4){D.busy=0;if(!D.end)D.cur=null;else{D.done=1}}}}
 else{pa={...pa,dy:pa.dy+bob};pb={...pb,dy:pb.dy-bob}}
 x.fillStyle='rgba(0,0,0,.25)';x.fillRect(58,96,40,3);x.fillRect(W-98,96,40,3);
 fighter(x,0,78,1,pa,STYLES[D.a.st].col,STYLES[D.a.st].weap,fa);fighter(x,0,W-78,-1,pb,STYLES[D.b.st].col,STYLES[D.b.st].weap,fb);
 if(sparks)for(const[i,on]of sparks.entries()){if(!on)continue;const sx=i==0?W/2+8:W/2-8;for(let k=0;k<8;k++){const a=k*Math.PI/4+now/60;x.fillStyle=k%2?'#fff4a0':'#ffffff';x.fillRect(Math.round(sx+Math.cos(a)*(4+k%3*2)),Math.round(56+Math.sin(a)*(4+k%3*2)),2,2)}}
 // health bars and names
 const bar=(bx,hp,al)=>{x.fillStyle='#2a1a10';x.fillRect(bx,104,70,6);x.fillStyle=hp>50?'#4f9a52':hp>25?'#e0a63a':'#c2412d';x.fillRect(al?bx+1:bx+69-Math.round(68*hp/100),105,Math.round(68*hp/100),4)};bar(8,D.a.hp,1);bar(W-78,D.b.hp,0)}
export function html(esc){if(!D)return'';const done=D.done;const btn=(k,n)=>`<button class="btn" data-fx="dm:${k}" ${D.busy||done?'disabled':''}>${n}</button>`;
 return`<h2>${esc(D.a.n)} <small>(${STYLES[D.a.st].n})</small> vs ${esc(D.b.n)} <small>(${STYLES[D.b.st].n})</small></h2><canvas id="duelcv" width="240" height="114"></canvas>`+
  ``+
  (done?`<p><b>${esc(D.result||'')}</b></p><button class="btn red" data-fx="duelend">Leave the courtyard</button>`:`<p class="hint">Your champion fights on their own. Watch, or skip to the result.</p><div class="btns duelbtns"><button class="btn" data-fx="duelskip">Skip to the result</button></div>`)+
  `<div class="duellog">${D.log.slice(0,4).map(l=>`<div>${esc(l)}</div>`).join('')}</div>`}
export function schoolHTML(esc,row){const w=S.wuguan;let h='<h2>Martial hall</h2><p>Wooden dummies, sand bags and racks of staves and sabres. Disciples drill in the courtyard at dawn.</p>';
 if(!w)return h+'<h3>Found a school</h3>'+Object.entries(STYLES).map(([k,s])=>`<div class="row"><span><b>${s.n}</b> ${s.cn}<br><small>${s.d}</small></span><span><button class="mini" data-act="wfound" data-s="${k}" ${S.coin<200?'disabled':''}>Found (200)</button></span></div>`).join('');
 const s=STYLES[w.style];h+=row('Style',`${s.n} ${s.cn}`)+row('Master and champion',`${esc(w.champ.n)} ${'&#9733;'.repeat(w.champ.sk)}`)+row('Disciples',`${w.disc} of ${10+w.lvl*10}`)+row('Duels',`${w.wins} won, ${w.losses} lost`)+row('Caravan guard',`+${guard()} escort strength`);mig(w);
 h+='<h3>Disciples at work</h3>'+row('In training',`${w.disc}`)+Object.entries(POSTS).map(([k,p])=>`<div class="row"><span><b>${p.n}</b>: ${w.post[k]}<br><small>${p.d}</small></span><span><button class="mini" data-act="wsend" data-k="${k}" ${w.disc?'':'disabled'}>+</button><button class="mini" data-act="wrecall" data-k="${k}" ${w.post[k]?'':'disabled'}>&minus;</button></span></div>`).join('')+
  `<p>Graduates go to <select data-act="wpol">${Object.entries(POSTS).map(([k,p])=>`<option value="${k}" ${w.pol==k?'selected':''}>${p.n}</option>`).join('')}</select></p>`+(w.earn?`<p class="hint">Last month they earned ${w.earn} cash.</p>`:'');
 h+=`<p><label><input type="checkbox" data-act="wspons" ${w.spons?'checked':''}> Sponsor the school (40 cash a month: rice, medicine, new recruits)</label></p>`;
 h+=w.challenge?`<p class="bad">${esc(w.challenge.champ)} of ${esc(w.challenge.n)} awaits your answer.</p><button class="btn red" data-act="wduel">Send your champion</button>`:`<p class="hint">Rival schools send challenges from time to time; they land in your Story tab.</p>`;return h}
