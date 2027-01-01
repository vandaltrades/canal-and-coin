import {works,defense,site} from './fortWorks.js';
import {interception,applyLosses} from './border.js';
// jinhost.js (v1.31, Alvin: "still seeing relative peace. the jin should be massing armies to attack kaifeng and
// other towns once the timeline is met"). The Jin armies of the Jingkang timeline are real hosts on the realm map.
// From late 1124 they gather at Yanjing and Datong, growing month by month. In the tenth month of 1125 they march:
// the Eastern Route under Wolibu by Daming to Kaifeng (the first siege), the Western Route under Nianhan against
// Daizhou. They go home, come back in late 1126 and both close on Kaifeng for Jingkang; then Daming, Luoyang and
// Chang'an; and in 1129 Wuzhu rides south for the Yangzi, Hangzhou, Mingzhou and Qingshui. Every Jin march on
// your town (S.jinMarch) is shown as a host on the road too.
// A host's place follows the calendar, so it is always in step with the timeline's events. Your banners (or your
// own following) can meet a host in the field: break it and that part of history does not happen.
import {S,bus,log,save} from './state.js';
import {TOWNS,MONTH_S} from './data.js';
import {rat,cheapest,dayCost} from './realm.js';
import * as ARM from './armies.js';
import * as VET from './veterans.js';
import * as ST from './story.js';

const at=(y,m)=>y*12+m;
export const nowM=()=>S.y*12+S.m+Math.min(.999,(S.mt||0)/MONTH_S);
const T=id=>{const t=TOWNS.find(t=>t.id==id);return t?[t.x,t.y+1]:null};
// each leg: march from the last place to `to` between months dep and arr, then stay (besieging `sg` if given) until the next leg
var _H=null;export function HOSTS(){return _H||(_H=[
 {id:'east',side:'jin',n:'Eastern Route Army',cmd:'Wolibu',base:700,grow:[at(1124,9),at(1125,10)],muster:[74,18],legs:[
  {to:[72,22],dep:at(1125,10),arr:at(1125,10.5)},{to:T('daming'),dep:at(1125,10.5),arr:at(1125,11.2),sg:'daming'},
  {to:T('kaifeng'),dep:at(1125,11.5),arr:at(1126,0),sg:'kaifeng'},{to:[74,18],dep:at(1126,2),arr:at(1126,4)},
  {to:T('kaifeng'),dep:at(1126,8),arr:at(1126,11),sg:'kaifeng'},{to:T('daming'),dep:at(1127,3),arr:at(1127,4),sg:'daming'},
  {to:[74,18],dep:at(1127,6),arr:at(1127,9),home:1}]},
 {id:'west',side:'jin',n:'Western Route Army',cmd:'Nianhan',base:560,grow:[at(1124,9),at(1125,10)],muster:[62,17],legs:[
  {to:T('daizhou'),dep:at(1125,10),arr:at(1125,11),sg:'daizhou',fall:at(1126,8)},
  {to:T('kaifeng'),dep:at(1126,8),arr:at(1126,11),sg:'kaifeng'},{to:T('luoyang'),dep:at(1128,3),arr:at(1128,5),sg:'luoyang'},
  {to:T('changan'),dep:at(1128,6),arr:at(1128,8),sg:'changan'},{to:[62,17],dep:at(1129,0),arr:at(1129,4),home:1}]},
 {id:'south',side:'jin',n:'Southern Raiding Army',cmd:'Wuzhu',base:620,grow:[at(1129,4),at(1129,7)],muster:T('kaifeng'),legs:[
  {to:T('jiankang'),dep:at(1129,7),arr:at(1129,10),sg:'jiankang'},{to:T('linan'),dep:at(1129,10.5),arr:at(1129,11),sg:'linan'},
  {to:T('mingzhou'),dep:at(1129,11.3),arr:at(1129,11.8),sg:'mingzhou'},{to:[70,30],dep:at(1130,3),arr:at(1130,6),home:1}]}])}
// v1.31 (Alvin): the Song court musters its own armies and campaigns against the Jin on the map. They are weaker man
// for man and usually lose, but every battle bleeds the Jin, and your banners nearby join in on the Song side.
var _G=null;export function SONG(){return _G||(_G=[
 {id:'hebei',side:'song',n:'Hebei Army',cmd:'Liang Fangping',base:300,grow:[at(1125,4),at(1125,9)],muster:T('daming'),legs:[{to:[72,24],dep:at(1125,9.5),arr:at(1125,10.3)},{to:T('daming'),dep:at(1125,11),arr:at(1125,11.4)}]},
 {id:'capital',side:'song',n:'Capital Guard',cmd:'Li Gang',base:380,grow:[at(1125,8),at(1125,12)],muster:[65,37],legs:[{to:[65,37],dep:at(1127,0),arr:at(1127,0.1)}]},
 {id:'xijun',side:'song',n:'Western Army',cmd:'Zhong Shidao',base:420,grow:[at(1125,11),at(1126,0)],muster:T('changan'),legs:[{to:[63,36],dep:at(1126,0),arr:at(1126,1.6)},{to:T('changan'),dep:at(1126,3),arr:at(1126,5),home:1}]},
 {id:'taiyuan',side:'song',n:'Taiyuan Relief Army',cmd:'Zhong Shizhong',base:330,grow:[at(1126,2),at(1126,3)],muster:T('luoyang'),legs:[{to:[59,22],dep:at(1126,3),arr:at(1126,5)}]},
 {id:'yangzi',side:'song',n:'Yangzi River Army',cmd:'Han Shizhong',base:450,grow:[at(1129,3),at(1129,7)],muster:T('jiankang'),legs:[{to:[86,49],dep:at(1129,10),arr:at(1129,10.6)},{to:T('jiankang'),dep:at(1130,2),arr:at(1130,3)}]}])}
export const ALL=()=>[...HOSTS(),...SONG()];
const st=id=>(S.jh||(S.jh={}))[id]||(S.jh[id]={loss:0});
export const broken=id=>!!st(id).broken;

// the road between two points, found once
const PATHS=new Map();
const cost=(c,x,y)=>!c||c.t=='S'||c.t=='L'?1e9:(c.t=='R'||c.t=='C')&&!c.road?3:dayCost(x,y);
function road(a,b){const k=a+'>'+b;if(PATHS.has(k))return PATHS.get(k);const p=cheapest(a,b,cost)||[a,b];PATHS.set(k,p);return p}
const lerpPath=(p,f)=>{if(p.length<2)return p[0];const i=Math.min(p.length-1,f*(p.length-1)),j=Math.floor(i),u=i-j,q=p[Math.min(p.length-1,j+1)];return[p[j][0]+(q[0]-p[j][0])*u,p[j][1]+(q[1]-p[j][1])*u,q[0]-p[j][0],q[1]-p[j][1]]};

// where a host is now, what it is doing, and how strong it is. null when it is not on the map.
export function where(h){const t=nowM();if(broken(h.id)||t<h.grow[0])return null;let from=h.muster,doing='mass',goal=null,pos=[...h.muster,0,1],sg=null,arrive=null;
 for(const L of h.legs){if(t<L.dep)break;const p=road(from,L.to);if(t<L.arr){pos=lerpPath(p,(t-L.dep)/(L.arr-L.dep));doing='march';goal=L;arrive=L.arr;break}
  pos=[...L.to,0,1];from=L.to;doing=L.home?'home':L.sg?'siege':'camp';sg=L.sg||null;goal=L}
 if(doing=='home'&&t>goal.arr+1)return null;
 const g=Math.max(0,Math.min(1,(t-h.grow[0])/Math.max(1,h.grow[1]-h.grow[0])));const base=h.base*(.35+.65*g)+Math.max(0,S.y-1125)*20;
 const men=Math.round(base*25*(1-(st(h.id).loss||0))),str=Math.round(men/25);
 return{x:pos[0],y:pos[1],dx:pos[2]||0,dy:pos[3]||1,doing,goal,sg,arrive,str,men}}
// a Jin march on Qingshui (from game.js invasion): a host coming down from the north road to your gate
export function raidHost(){const m=S.jinMarch;if(!m||!m.T)return null;const home=TOWNS.find(t=>t.home);const p=road([70,30],[home.gate[0],home.gate[1]-1]);const f=Math.max(0,Math.min(1,1-m.t/m.T));const q=lerpPath(p,f);
 return{id:'raid',n:'Jin army marching on Qingshui',cmd:'a Jin general',x:q[0],y:q[1],dx:q[2]||0,dy:q[3]||1,doing:f>=1?'siege':'march',str:m.str,men:m.survivors??m.str*25,sg:'home'}}
export function live(){const L=[];for(const h of ALL()){const w=where(h);if(w)L.push({...h,...w})}const r=raidHost();if(r)L.push({...r,side:'jin'});return L}

const TN=id=>id=='home'?'Qingshui':(TOWNS.find(t=>t.id==id)||{}).n||id;
export function what(h){return h.doing=='mass'?(h.side=='song'?'mustering':`gathering at ${h.id=='east'?'Yanjing':h.id=='west'?'Datong':'Kaifeng'}, growing every month`):h.doing=='march'?`marching${h.goal&&h.goal.sg?' on '+TN(h.goal.sg):h.goal&&h.goal.home?' home':''}`:h.doing=='siege'?`besieging ${TN(h.sg)}`:h.doing=='home'?'gone home to rest':'in camp'}
// month-by-month side effects the timeline did not have: the Western Route takes Daizhou
var fallFn=null;export function setFall(f){fallFn=f}
export function monthly(){for(const h of HOSTS()){if(broken(h.id))continue;for(const L of h.legs)if(L.fall&&nowM()>=L.fall&&!st(h.id)['f'+L.sg]){st(h.id)['f'+L.sg]=1;if(fallFn)fallFn([L.sg]);log(`${TN(L.sg)} falls to the Jin ${h.n}.`);ST.post(`${TN(L.sg)} falls`,`<h2>${TN(L.sg)} falls to the Jin</h2><p>After months of siege the ${h.n} under ${h.cmd} has stormed ${TN(L.sg)}. Its banners fly black now.</p><button class="btn" data-close>Close</button>`)}}}

// battle: banners within a league of a host fight it (several banners together); or your own following attacks it
function battle(h,bans,decision){const you=bans.reduce((t,a)=>t+ARM.str(a),0),r=you/Math.max(1,h.str),p=r*r/(1+r*r),win=decision?decision.win:Math.random()<p;
 const lossF=win?Math.max(.05,.35-.2*r):Math.min(.75,.3+.15/r);let lost=0;for(const a of bans){if(decision){const dead=decision.casualties[bans.indexOf(a)];applyLosses(a,dead);lost+=Object.values(dead).reduce((s,v)=>s+v,0);continue}const n=Math.round(ARM.size(a)*lossF);ARM.loseMen(a.id,n);lost+=n}
 const names=bans.map(a=>a.n).join(' and ')||'your following';const odds=`${Math.round(p*100)}% odds, your ${you} against ${h.str}`;
 if(h.id=='raid'){if(win){delete S.jinMarch;S.jinBeaten=(S.jinBeaten||0)+1;S.jin=30}else if(decision){S.jinMarch.survivors=decision.enemyLeft;S.jinMarch.str=Math.max(1,Math.round(decision.enemyLeft/25))}else{delete S.jinMarch.survivors;S.jinMarch.str=Math.round(S.jinMarch.str*.85)}}
 else if(win){st(h.id).broken=1;S.jh[h.id].when=nowM()}else{
  // A fought engagement already counted deaths. Only abstract clashes use odds.
  const old=st(h.id).loss||0;
  st(h.id).loss=decision?1-(1-old)*decision.enemyLeft/Math.max(1,h.men):Math.max(old,Math.min(.6,old+.12*r))
 }
 if(win){for(const a of bans)if(ARM.list().includes(a))VET.bannerWin(a,3);S.wins=(S.wins||0)+1;S.merit=(S.merit||0)+8;S.qfame=(S.qfame||0)+15;S.rep.court=Math.min(100,(S.rep.court||50)+10)}
 const txt=win?`<h2>The ${h.n} is broken</h2><p>${names} met the Jin in the field at ${odds}. ${lost} of your men fell, but ${h.cmd}'s army scatters north in ruin.${h.id=='east'?' Without Wolibu\'s horsemen, Kaifeng will not be ringed.':h.id=='raid'?' Qingshui is safe.':''} The court hears your name.</p>`
  :`<h2>Thrown back by the ${h.n}</h2><p>${names} attacked at ${odds} and were beaten. ${lost} men fell. The Jin lost men too and march on.</p>`;
 log(win?`The ${h.n} is broken by ${names}.`:`${names} were beaten by the ${h.n}.`);if(!decision)ST.post(win?'A Jin army broken':'Beaten by the Jin',txt+'<button class="btn red" data-close>Continue</button>');bus.emit('realmChanged');return win}
// banners that come within a league of a host engage it (once a day at most)
export function tick(days){const H=live();if(!H.length)return;
 for(const h of H){
  const hit=interception(h);if(!hit)continue;
  const {post,banners}=hit;
  const entry=h.id==='raid'?(S.jhRaid??={}):st(h.id);
  if(entry.crossed===post.id)continue;
  const level=works(post)?.level||0,bonus=defense(post);
  const gate={...post,level,defending:true};
  let resolved=false;
  bus.emit('commandField',{name:'Defend '+post.name+' · '+h.n,stats:{field:true,frontier:true,gate,k:'jin',x:post.x,y:post.y,
   // Strategic strength is one point per 25 men. Field combat compares
   // per-soldier strength, using the Jin rating from enemyRanks.
   str:h.men*3,foe:h.men,lossMul:1/bonus,you:banners.reduce((n,a)=>n+ARM.str(a),0),roster:banners.map(a=>({...a.men}))},
   resolve:r=>{
    if(resolved)return;
    resolved=true;
    if(!r.win&&level){
     const f=works(post);f.level--;f.rice=0;
     for(const a of ARM.list())if(a.order.k==='garrison'&&a.order.id===site(post)){a.order={k:'idle'};a.path=[]}
    }
    entry.crossed=post.id;entry.cool=nowM()+.2;
    const win=battle(h,banners,r);save();
    return (win?h.n+' was stopped at ':h.n+' broke through ')+post.name+'. '+(h.men-r.enemyLeft).toLocaleString()+' Jin fell. '+banners.reduce((n,a)=>n+ARM.size(a),0).toLocaleString()+' defenders survived.'
   }});
  return
 }
 for(const g of H.filter(x=>x.side=='song'))for(const h of H.filter(x=>x.side=='jin')){if(Math.hypot(g.x-h.x,g.y-h.y)>2)continue;const s=st(g.id);if((s.cool||0)>nowM())continue;s.cool=nowM()+.25;clash(g,h)}
 for(const h of H){if(h.side!='jin')continue;const bans=ARM.list().filter(a=>!['garrison','patrol'].includes(a.order.k)&&Math.hypot(a.x-h.x,a.y-h.y)<=1.5);if(!bans.length)continue;
  const s=h.id=='raid'?(S.jhRaid=S.jhRaid||{}):st(h.id);if((s.cool||0)>nowM())continue;s.cool=nowM()+.1;battle(h,bans)}}
export function html(id,esc){const h=live().find(x=>x.id==id);if(!h)return'<p>That army is gone.</p>';const near=ARM.list().filter(a=>Math.hypot(a.x-h.x,a.y-h.y)<=6);
 return`<h2>Jin ${esc(h.n)}</h2><p class="hint">Under ${esc(h.cmd)}. About ${h.men.toLocaleString()} men, horse and foot.</p><p>Now ${what(h)}.${h.arrive?` Arrives in about ${Math.max(1,Math.round((h.arrive-nowM())*30))} days.`:''}</p><p>Strength <b>${h.str}</b>. Your banners nearby: ${near.length?near.map(a=>esc(a.n)+' ('+ARM.str(a)+')').join(', '):'none'}.</p><p class="hint">Select your banners and click this army to march on it: banners within a league of it attack together. Break it and this part of history will not happen.</p><button class="btn" data-close>Close</button>`}
export function listHTML(esc){const H=live();if(!H.length)return'';return'<h3>Jin armies</h3>'+H.map(h=>`<div class="plan"><div><b>${esc(h.n)}</b> <small>${esc(h.cmd)}, strength ${h.str}, ${what(h)}</small></div><button class="mini" data-jh-find="${h.id}">Find</button></div>`).join('')}

// a Song army meets a Jin host. Your banners within three leagues march to the sound of the drums and fight beside it.
function clash(g,h){const bans=ARM.list().filter(a=>!['garrison','patrol'].includes(a.order.k)&&Math.hypot(a.x-g.x,a.y-g.y)<=3);const mine=bans.reduce((t,a)=>t+ARM.str(a),0);const you=g.str+mine,r=you/Math.max(1,h.str),p=r*r/(1+r*r),win=Math.random()<p;
 const bleed=Math.min(.35,.18*r);if(h.id!='raid'){const s=st(h.id);s.loss=Math.max(s.loss||0,Math.min(.6,(s.loss||0)+(win?0:bleed)))}
 let lost=0;const lf=win?Math.max(.05,.3-.2*r):Math.min(.6,.25+.12/r);for(const a of bans){const n=Math.round(ARM.size(a)*lf);ARM.loseMen(a.id,n);lost+=n}
 if(win){if(h.id=='raid')delete S.jinMarch;else{st(h.id).broken=1;st(h.id).when=nowM()}for(const a of bans)if(ARM.list().includes(a))VET.bannerWin(a,3);if(bans.length){S.merit=(S.merit||0)+10;S.rep.court=Math.min(100,(S.rep.court||50)+12)}}
 else{st(g.id).loss=Math.min(.9,(st(g.id).loss||0)+.45);if(st(g.id).loss>=.8){st(g.id).broken=1;st(g.id).when=nowM()}if(bans.length)for(const a of bans)if(ARM.list().includes(a))VET.bannerWin(a,1)}
 const withYou=bans.length?` ${bans.map(a=>a.n).join(' and ')} fought beside them (${mine} strength); ${lost} of your men fell.`:' None of your banners were near enough to join.';
 const txt=win?`<h2>The Song break the ${h.n}!</h2><p>The ${g.n} under ${g.cmd} met ${h.cmd}'s army at ${Math.round(p*100)}% odds (${you} against ${h.str}) and broke it.${withYou}</p>`
  :`<h2>The ${g.n} is beaten</h2><p>${g.cmd}'s ${g.n} stood against the ${h.n} (${you} against ${h.str}) and was beaten${st(g.id).broken?' and scattered':', falling back'}. The Jin lost about ${Math.round(bleed*100)}% of their strength.${withYou}</p>`;
 log(win?`The ${g.n} broke the Jin ${h.n}.`:`The ${g.n} was beaten by the Jin ${h.n}.`);ST.post(win?'A Song victory':'A Song army beaten',txt+'<button class="btn red" data-close>Continue</button>');bus.emit('realmChanged')}

// v1.31 (Alvin): a Song city the Jin have taken can be retaken by your banners. Then it is yours to give back to the
// court or keep under your own influence.
// Apportion surviving defenders without rounding a soldier away.
export function settleKaifeng(hosts,left,won){
 const total=hosts.reduce((n,h)=>n+h.men,0);
 let seen=0,assigned=0;
 for(const h of hosts){
  seen+=h.men;
  const survivors=Math.round(left*seen/total)-assigned;
  assigned+=survivors;
  const s=st(h.id);
  s.loss=1-(1-s.loss)*survivors/h.men;
  if(won||!survivors){s.broken=1;s.when=nowM()}
 }
}
export const garrison=id=>Math.round(140+Math.max(0,S.y-1125)*30+(TOWNS.find(t=>t.id==id)?.def||0)*1.5);
var unfallFn=null;export function setUnfall(f){unfallFn=f}
export function retake(a,tid){const tw=TOWNS.find(t=>t.id==tid);if(!tw||!tw.jin)return false;let you=ARM.list().filter(b=>b.order.k=='retake'&&b.order.id==tid&&!b.path.length);if(!you.includes(a))you.push(a);const str=you.reduce((t,b)=>t+ARM.str(b),0),en=garrison(tid),r=str/en,p=r*r/(1+r*r),win=Math.random()<p;
 const lf=win?Math.max(.05,.35-.2*r):Math.min(.7,.3+.15/r);let lost=0;for(const b of you){const n=Math.round(ARM.size(b)*lf);ARM.loseMen(b.id,n);lost+=n;b.order={k:'idle'};b.days=0}
 const names=you.map(b=>b.n).join(' and ');if(!win){ST.post(`${tw.n} holds`,`<h2>The walls of ${tw.n} hold</h2><p>${names} stormed the Jin garrison at ${Math.round(p*100)}% odds (${str} against ${en}) and were thrown back. ${lost} men fell.</p><button class="btn" data-close>Close</button>`);return false}
 for(const b of you)if(ARM.list().includes(b))VET.bannerWin(b,2);S.wins=(S.wins||0)+1;S.merit=(S.merit||0)+6;if(unfallFn)unfallFn(tid);S.retaken=S.retaken||{};S.retaken[tid]='pending';
 ST.post(`${tw.n} retaken`,`<h2>${tw.n} is Song again</h2><p>${names} stormed the walls at ${Math.round(p*100)}% odds (${str} against ${en}). ${lost} men fell. The Jin garrison is dead or fled, and the people come out to meet your banners.</p><p>Whose city is it now?</p><div class="btns" style="flex-direction:column;align-items:stretch"><button class="btn red" data-fx="rt_court:${tid}">Offer it back to the court (court standing, merit, influence)</button><button class="btn" data-fx="rt_keep:${tid}">Keep it under your influence (its income and defence are yours; the court frowns)</button></div>`);
 bus.emit('realmChanged');return true}
export function decide(tid,keep){const i=TOWNS.findIndex(t=>t.id==tid);if(i<0||!S.retaken||S.retaken[tid]!='pending')return'';const tw=TOWNS[i];for(const e of ST.list())if((e.html||e.h||'').includes('rt_court:'+tid))ST.answered(e.id);
 if(keep){S.retaken[tid]='kept';if(!S.towns.includes(i))S.towns.push(i);S.rep.court=Math.max(0,(S.rep.court||50)-8);S.inf=(S.inf||0)+20;log(`You keep ${tw.n} under your own influence.`);return`${tw.n} now answers to you. Its taxes come to you each month; the court notes it.`}
 S.retaken[tid]='court';S.rep.court=Math.min(100,(S.rep.court||50)+20);S.merit=(S.merit||0)+12;S.inf=(S.inf||0)+40;S.qfame=(S.qfame||0)+10;log(`You return ${tw.n} to the court.`);return`You hand ${tw.n} back to the emperor's officials. The court praises your loyalty.`}
