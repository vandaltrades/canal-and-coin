import {apportion} from './siegeOrders.js';
import {eqPow} from './crafts.js';
import {facStr} from './factions.js';
import {famStr,famMil} from './family.js';
import {captainStr} from './household.js';
import {relicStr,relicCargo} from './ruins.js';
import {landName,LANDS} from './land.js';
import {lv,checkAch} from './quests.js';
import * as PROMO from './promo.js';
import * as GRADE from './grade.js';
import * as YMD from './yamen.js';
import {caravanMonthly,notesMonthly,horseStrength,horseCargo} from './trade.js';
// game.js: a new game, the monthly turn of the wider world, battles, ranks and the throne
import {S,reset,log,save,bus} from './state.js';
import {BASE,PATHS,TOWNS,TALES,PETITIONS,MONTH_S,LAIRS} from './data.js';
import {rat as RM_rat} from './realm.js';
import {newTown,monthly,pop,count,totals,takeGood,addGood,blds,foodClose,atHome} from './town.js';
import {ZONES,early} from './town.js';
import * as YM from './yamen.js';
import * as TRP from './troops.js';
import * as CT from './carts.js';
import * as AU from './audio.js';
import {PRIV_STR,drilled} from './war.js';
import * as ARMH from './armies.js';
import * as MAH from './martial.js';
import * as VET from './veterans.js';

export function newGame(path,land){reset({v:4,crew:2,path,rank:0,coin:path=='fu'?1200:800,happy:60,tax:.1,infl:0,inf:0,jin:10,inv:0,towns:[],m:2,y:1120,price:{...BASE},
 exp:{tea:true,silk:true,porcelain:true,salt:true,wine:true},keep:10,imp:false,notes:0,log:[],goals:{},made:{},rep:{people:50,court:50,merch:50,outlaw:30},
 party:{yamen:5,biaoju:0,bjT:0,merc:0,army:0},hero:{mode:'town',x:24,y:14,rx:41,ry:35,bonus:0},cargo:{},cd:{},wins:0,cleared:0,jinBeaten:0,zones:{},lairs:{},traded:0,tribs:0,mt:0});S.seed=(Math.random()*1e9)|0;
 newTown(land);log(path=='wen'?'You arrive in Qingshui as its acting governor. Plaintiffs already wait at the yamen gate. The Jurchen Jin are rising beyond the Liao.':path=='wu'?'You arrive in Qingshui as captain of its militia and keeper of the yamen guard. The Jurchen Jin are rising beyond the Liao.':'You arrive in Qingshui as a merchant and settle by its wharf; the town is in your hands to grow. The Jurchen Jin are rising beyond the Liao.');if(path=='wen')YM.newCase();log('The land here: '+landName(S.town.land)+'. '+LANDS[S.town.land.a].d);save()}

export const tnow=()=>S.y*12+S.m;
// disciples deployed as bodyguards walk with you (martial.js followStr, kept here to avoid an import cycle)
const gradStr=()=>((S.wuguan&&S.wuguan.grads)||[]).filter(g=>g.role=='follow').reduce((a,g)=>a+4+g.sk*2,0);
export function strength(){const P=S.party;return Math.round(relicStr()*(1+lv('valor')*.1)*((S.path=='wu'?25:10)+(S.hero.bonus||0)+eqPow()+P.yamen*VET.vm('yamen')+P.biaoju*2*VET.vm('biaoju')+P.merc*3*VET.vm('merc')+P.army*2*VET.vm('army')+(S.wuguan&&S.wuguan.post?S.wuguan.post.army*3:0)+gradStr()+horseStrength()+captainStr()+famStr()+famMil()+facStr()+TRP.str()+(P.priv||0)*PRIV_STR*VET.vm('priv'))*(drilled()?1.05:1))}
// a plain account of where your strength comes from, for battle reports
export function strengthParts(){const P=S.party;const L=[['You',(S.path=='wu'?25:10)+(S.hero.bonus||0)],['Your weapon',eqPow()],['Yamen soldiers',Math.round(P.yamen*VET.vm('yamen'))],['Biaoju escorts',Math.round(P.biaoju*2*VET.vm('biaoju'))],['Mercenaries',Math.round(P.merc*3*VET.vm('merc'))],['Army',Math.round(P.army*2*VET.vm('army'))],['School disciples',(S.wuguan&&S.wuguan.post?S.wuguan.post.army*3:0)+gradStr()],['Horses',horseStrength()],['Captains and kin',captainStr()+famStr()+famMil()],['Allied factions',facStr()],['Trained troops',TRP.str()],['Household retainers',Math.round((P.priv||0)*PRIV_STR*VET.vm('priv'))]].filter(x=>x[1]>0);
 const m=relicStr()*(1+lv('valor')*.1)*(drilled()?1.05:1);return{L,m}}
function explain(en,you,es,p,roll,win){const sp=strengthParts();let t=`<div class="why"><b>Why:</b> the odds were <b>${Math.round(p*100)}%</b> in your favour`;
 t+=win?(p<.4?', so this was a lucky day: their line broke before yours did.':p<.6?', an even fight that went your way.':', and the stronger side won.'):(p>.6?', but luck turned against you.':'.');
 t+=`<br>Your strength: ${sp.L.map(([n,v])=>`${n} ${Math.round(v)}`).join(', ')}${sp.m>1.01?`, times ${sp.m.toFixed(2)} for valour and relics`:''}.`;
 {const base=strength();if(Math.abs(base-you)>=1)t+=`<br>That makes ${base} in all, and your way of going in made it count as ${you}.`;else t+=`<br>That makes ${base} in all.`}
 if(es>en.str)t+=`<br>Their ${en.str} counts as ${es}: Jin and Xia horsemen ride down foot soldiers unless you field horses of your own.`;
 t+='<br>To do better: hire escorts and mercenaries, build a garrison for an army, keep horses, and grow your valour.</div>';return t}
export function partyCap(){return{yamen:10+15*count('garrison'),army:count('garrison')*50}}
export function armyOpen(){return S.rank>=(S.path=='wu'?2:3)}
// v1.24 (Alvin): when the Jin come, everyone turns out: banners camped at home, and the whole martial school
// (graduates waiting at the school or hired to the biaoju, and the trainees) on top of what already fights
export const turnout=()=>ARMH.homeStr()+MAH.homeGrads().filter(g=>g.role=='ready'||g.role=='escort').reduce((a,g)=>a+4+g.sk*2,0)+MAH.trainees()*2;
export function defense(){return Math.round(strength()+turnout()+((S.wuguan&&S.wuguan.grads)||[]).filter(g=>g.role=='guard').length*5+TRP.wallBonus()+count('garrison')*40+(S.wallBonus||0)+S.towns.reduce((a,i)=>a+TOWNS[i].def,0))}
export function jinPower(){return 220+S.inv*140+(S.y-1120)*20}
export function cargoCap(){return cargoParts().reduce((a,p)=>a+p[1],0)}
// v1.16 (Alvin: 20/70 in one place, "3 carts, 60 loads" in another): one breakdown that every panel quotes
export function cargoParts(){const n=CT.carts();return[[n+' cart'+(n==1?'':'s')+' x '+CT.PER,n*CT.PER],['merchant\'s pack mules',S.path=='fu'?10:0],['horses in your stores (4 each)',horseCargo()],['sea chart',relicCargo()],['shoulder loads',CT.SHOULDER]].filter(p=>p[1]>0)}
export const cargoSum=()=>`${cargoUsed()} of ${cargoCap()} loads`+(cargoParts().length>1?` (${cargoParts().map(p=>p[0]+(p[0].includes(' x ')?'':' '+p[1])).join(', ')})`:'')
export function cargoUsed(){return Object.values(S.cargo).reduce((a,v)=>a+v,0)}

// battles: auto-resolved for now, losses spread across the party
// Jin and Xia fight from the saddle: their horsemen count for more unless you field horses of your own
export function cavalryEdge(en){return en&&(en.k=='jin'||en.k=='xia'||en.k=='liao')?1.35-Math.min(.3,horseStrength()/150):1}
// ---------- expeditions: choose how to go in, then the fight resolves ----------
// Troops have roles: yamen soldiers hold the line (fewer losses), biaoju escorts know the roads and scout for free
// (and fight bandits well), mercenaries hit hard in a quick strike but take a share of the spoils and desert after
// a defeat, the army and horses are what stand up to Jin and Tangut cavalry.
export const PLANS={
 scout:{n:'Scout first',d:'Send scouts ahead and pick the ground. Best in hills, forest and mountain lairs, and against horsemen. Takes about a week.'},
 fast:{n:'Strike at once',d:'Hit them before they know you are coming. Best with plenty of horse, or with a deadline to keep. Takes their loot, but risky in broken ground.'},
 safe:{n:'Go in strong',d:'Hire local militia and guides. Best when you cannot afford to lose your veterans. Costs cash, and they take a share.'}};
// v1.07 (Alvin's playtest): each approach shines in circumstances you can recognise, not just by a few percent.
//  Scouting:  dangerous ground (hills, forest, mountain lairs, the wilds) and enemy horsemen on open ground - you pick the field.
//  Strike:    a deadline you cannot miss (no week lost) and a cavalry-heavy party; bad in broken ground (ambushes).
//  Support:   veterans you cannot afford to lose - the hired militia take the front line; guides also blunt bad ground.
export function battleCtx(en){const c={};let tile=null;try{if(S.hero&&S.hero.mode=='realm'&&S.hero.rx!=null)tile=RM_rat(Math.round(S.hero.rx),Math.round(S.hero.ry))}catch(e){}
 c.rough=!!(en&&(en.terrain=='rough'||LAIRS.some(l=>l.k==en.k&&l.str==en.str)||['tiger','bear','wolf','boar'].includes(en.k)&&S.hero.mode!='realm'))||!!(tile&&['m','M','H','F'].includes(tile.t));
 c.open=!c.rough;const P=S.party,men=P.yamen+P.biaoju+P.merc+P.army+(P.priv||0);
 const cav=((S.troops&&S.troops.cav)||0)+Math.floor(horseStrength()/2);c.cav=cav;c.cavHeavy=men>0&&cav>=Math.max(6,men*.35);
 c.foeHorse=cavalryEdge(en)>1;
 const vet=((S.wuguan&&S.wuguan.grads)||[]).filter(g=>g.role=='follow').length+(P.priv||0)+Math.round((P.army||0)*.5);c.vets=vet;c.vetsAtRisk=vet>=3;
 let due=null;const d=S.deal;if(d&&!d.done&&d.due){const left=(d.due-tnow())*30-Math.round((S.mt||0)/MONTH_S*30);if(left<=40)due={what:'your order for '+((TOWNS.find(t=>t.id==d.to)||{}).n||'a broker'),days:Math.max(0,left)}}
 if(!due&&S.camp)due={what:'the campaign',days:30};if(!due&&S.jinMarch)due={what:'the Jin march on your town',days:20};c.due=due;return c}
export function planStats(en,plan='fast'){
 if(en.capture!=null){S.troops??={};for(const key of ['archer','spear','cav','xbow'])S.troops[key]??=0}
 const P=S.party;const base=strength();const ctx=battleCtx(en);let cavE=cavalryEdge(en);
 const freeScout=P.biaoju>0||S.path=='wu';let you=base,lossMul=1,lootMul=1,cost=0,days=0;const good=[],bad=[];
 if(en.k=='bandit')you+=P.biaoju*.4;if(en.k=='jin'||en.k=='xia'||en.k=='liao')you+=P.army*.5;you+=TRP.edge(en,plan);
 if(plan=='scout'){you*=1.08;lossMul=.75;days=7;cost=freeScout?0:40;
  if(ctx.rough){you*=1.18;lossMul*=.7;good.push('dangerous ground: your scouts find the paths and the ambush sites')}
  if(ctx.foeHorse&&ctx.open){cavE=1+(cavE-1)*.35;good.push('you choose ground where their horsemen cannot charge')}
  if(ctx.due&&ctx.due.days<=10){bad.push(`a week lost: ${ctx.due.what} is due in ${ctx.due.days} days`)}else if(ctx.due)bad.push(`costs a week of the ${ctx.due.days} days left for ${ctx.due.what}`)}
 else if(plan=='fast'){you=you*.92+P.merc*1.2+horseStrength()*.5;lossMul=1.25;lootMul=1.35;
  if(ctx.cavHeavy&&ctx.open){you*=1.2;lossMul*=.85;good.push(`your ${ctx.cav} horse ride them down in the open`)}
  if(ctx.due){you*=1.1;good.push(`no time lost before ${ctx.due.what}`)}
  if(ctx.rough){you*=.85;lossMul*=1.3;bad.push('rushing into broken ground: expect ambushes')}
  if(ctx.vetsAtRisk)bad.push(`your ${ctx.vets} veterans lead the charge`)}
 else if(plan=='safe'){cost=Math.round(60+en.str*1.2);you*=1.2;lossMul=.55;lootMul=.8;
  if(ctx.vetsAtRisk){lossMul*=.6;good.push(`hired militia take the front line, sparing your ${ctx.vets} veterans`)}
  if(ctx.rough){lossMul*=.9;good.push('local guides know the ground: fewer losses')}
  if(S.coin<cost*2)bad.push(`costs ${cost} of your ${Math.floor(S.coin)} cash`)}
 const es=Math.round(en.str*cavE);
 lossMul*=Math.max(.55,1-P.yamen/(P.yamen+P.merc+P.biaoju+P.army+(P.priv||0)+10)*.5);lossMul*=TRP.armourCut(P.yamen+P.merc+P.biaoju+P.army+(P.priv||0));
 you=Math.round(you);const p=Math.max(.05,Math.min(.95,.5+(you-es)/(2*Math.max(you,es))));
 const lossFrac=Math.min(.5,es/(you*3))*lossMul;const men=P.yamen+P.biaoju+P.merc+P.army+(P.priv||0);
 return{you,es,p,lossMul,lootMul,cost,days,lossEst:Math.round(men*lossFrac),loot:Math.round((en.loot||30+en.str)*lootMul*(P.merc?.8:1)),freeScout,good,bad,ctx}}
export function fight(en,plan='fast',command=null){const st=planStats(en,plan);if(st.cost){if(S.coin<st.cost)return{win:false,text:'You cannot pay for that plan.',why:'',noop:1};S.coin-=st.cost}
 if(st.days)S.mt=(S.mt||0)+MONTH_S*st.days/30;
 const{you,es,p}=st;const roll=command?0:Math.random();const win=command?command.win:roll<p;const P=S.party;
 const lossFrac=win?Math.min(.5,es/(you*3))*st.lossMul:.45*Math.min(1,st.lossMul+.3);const L={};let lost=0;const NM={yamen:'yamen soldiers',biaoju:'biaoju escorts',merc:'mercenaries',army:'soldiers of the army',archer:'archers',spear:'spearmen',xbow:'crossbowmen',cav:'cavalry',priv:'household retainers'};
 if(command){
  const party=Object.fromEntries(['biaoju','merc','army','yamen','priv'].map(k=>[k,P[k]||0]));
  const groups=[party,S.troops||{}];
  (command.casualties||apportion(groups,command.loss)).forEach((loss,i)=>{
   for(const [k,n] of Object.entries(loss)){(i?S.troops:P)[k]-=n;L[k]=(L[k]||0)+n;lost+=n}
  })
 }else{
 for(const k of['biaoju','merc','army','yamen','priv']){if(!P[k])continue;const role=k=='yamen'?.75:k=='merc'&&!win?1.6:1;let l=Math.min(P[k],Math.round(P[k]*lossFrac*role*(.6+Math.random()*.6)));if(k=='merc'&&!win)l=Math.max(l,Math.floor(P[k]/2));P[k]-=l;if(l)L[k]=l;lost+=l}
 {const TL=TRP.losses(lossFrac);for(const k in TL){L[k]=TL[k];lost+=TL[k]}}
 }
 let text,loot=0;if(win){S.wins++;VET.partyWin(en.k=='jin'?2:1);loot=st.loot;S.coin+=loot;text=`Victory. Your ${you} against their ${es}${es>en.str?' (horsemen)':''}. ${lost?`You lost ${lost} men.`:'You lost no one.'} You took ${loot} cash in spoils${P.merc?' after paying the mercenaries their share':''}.`;if(en.k=='jin'){S.jinBeaten++;S.jin=Math.max(0,S.jin-8)}if(en.k=='bandit')S.rep.outlaw-=4;const BS={wolf:{game:2,hide:2,f:2},tiger:{game:4,hide:3,f:4},boar:{game:3,hide:1,f:1},bear:{game:5,hide:2,f:3}}[en.k];if(BS){const room=Math.max(0,cargoCap()-cargoUsed());const gm=Math.min(BS.game,room),hd=Math.min(BS.hide,room-gm);if(gm)S.cargo.game=(S.cargo.game||0)+gm;if(hd)S.cargo.hide=(S.cargo.hide||0)+hd;S.qfame=(S.qfame||0)+BS.f;S.rep.people=Math.min(100,(S.rep.people||50)+BS.f);text+=` You butcher the kill: ${gm} meat and ${hd} hides onto your carts${gm+hd<BS.game+BS.hide?' (the rest would not fit)':''}, and +${BS.f} renown.`}}
 else{bus.emit('heroDown');const c=Math.round(Math.max(0,S.coin)*.1);S.coin-=c;for(const g in S.cargo)S.cargo[g]=Math.floor(S.cargo[g]/2);text=`Defeat. Your ${you} against their ${es}. You lost ${lost} men, ${c} cash and half your cargo, and fled.${L.merc?' Half the mercenaries deserted.':''}`}
 const lossT=Object.keys(L).length?`<table class="loss"><tr><th>Fallen</th><th></th></tr>${Object.entries(L).map(([k,n])=>`<tr><td>${NM[k]}</td><td>${n}</td></tr>`).join('')}</table>`:'';
 ranks();return{win,text,why:lossT+(command?'<p>'+command.reason+'</p>':explain(en,you,es,p,roll,win))+(st.days?`<p class="hint">Scouting took about a week.</p>`:''),loot,lost:L,you,es}}
// what the soldier should do next, and how far the next rank is
export function nextTarget(){const z=ZONES.find(z=>!(S.zones||{})[z.id]);if(z&&z.k=='tiger')return{t:`Clear the ${z.n.toLowerCase()}`,d:'The beasts in the hills behind town attack woodcutters. Build a mountain path in and hunt them with your yamen soldiers.'};
 // v1.18 (playtest): the same lair the career card's lead names, the nearest one still standing, not the weakest one across the realm
 const h=S.hero&&S.hero.rx!=null?{x:S.hero.rx,y:S.hero.ry}:TOWNS.find(t=>t.home);const L=[...LAIRS].filter(l=>!(S.lairs||{})[l.id]).sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0];
 if(L&&L.str<=90)return{t:`Secure the road: ${L.n}`,d:`The nearest lair still standing (strength ${L.str}). Clearing it makes the road safe for caravans and envoys.`};
 if(z)return{t:`Break the ${z.n.toLowerCase()}`,d:'A bandit gang camps in the woods of your own prefecture. Root them out.'};
 if(L)return{t:`Take on ${L.n}`,d:`A stronger enemy (strength ${L.str}). Recruit and train before you go.`};return{t:'Prepare for the Jin',d:'Levy the army, build garrisons and walls, and gather horses.'}}

export function ranks(){const pa=PATHS[S.path];while(S.rank<pa.ranks.length-1&&atHome(pa.ranks[S.rank+1][1])){S.rank++;GRADE.promoted();const rw=200*S.rank;S.coin+=rw;S.rep.court+=5;const t=pa.ranks[S.rank][0];log('Promoted to '+t+'. The court grants '+rw+' cash.');const gr=PROMO.grant(S.path,S.rank);if(S.path=='wen'&&S.bigCase&&(!S.case||!S.case.big))YMD.newCase();const nx=pa.ranks[S.rank+1];
  const h=`<h2>Promoted: ${t}</h2><p>${S.rank==pa.ranks.length-1?'You stand at the top of your path. Few in the realm can match you now.':'The court has taken notice of you.'} It grants ${rw} strings of cash.</p>`+(gr.length?`<h3>What this appointment opens</h3><ul class="invest">${gr.map(x=>`<li>${x}</li>`).join('')}</ul>`:'')+(nx?`<p class="hint"><b>Next ambition:</b> ${nx[0]}: ${nx[2]}. Your career card shows how to get there.</p>`:'')+`<button class="btn red" data-close>Continue</button>`;
  bus.emit('story',h);bus.emit('promoNews',h)}}

// the wider world's turn, once a month
export function monthTick(){let away=null;if(S.visiting){away={town:S.town,people:S.people};S.town=S.home.town;S.people=S.home.people}try{monthly();const d=caravanMonthly(null);if(d){S.coin+=d.cash;if(S.rep_last)S.rep_last.trade+=d.cash}notesMonthly();bus.emit('monthHome');foodClose();if(count('nightmkt')){const nb=Math.round(pop()*.15*(S.tax/.1));S.coin+=nb;S.happy=Math.min(100,S.happy+1);if(S.rep_last)S.rep_last.com+=nb}}finally{if(away){S.town=away.town;S.people=away.people}}S.happy=Math.min(100,S.happy+lv('learning')*.3);checkAch();const rep=S.rep_last;
 rep.towns=S.towns.reduce((a,i)=>a+TOWNS[i].inc,0);S.coin+=rep.towns;
 S.inf+=(pop()/250+count('temple')*.5+count('academy')*2)*(S.path=='wen'?2:1)*(S.rep.court/50);
 if(S.party.biaoju>0){S.party.bjT--;if(S.party.bjT<=0){log('Your biaoju escorts finished their contract and went home.');S.party.biaoju=0}}
 S.jin=Math.min(S.y<1123?90:100,S.jin+(S.y<1122?.8:1.6)+(S.y-1120)*.3+pop()/700-S.towns.filter(i=>TOWNS[i].def>30).length*.3);// Alvin: a quiet first two years to build up; no Jin army before 1123
 if(S.m==0&&S.y>1120){const hf=S.path=='wu'?.5:1,amt=Math.round((80+Math.max(0,S.coin)*.04)*hf*(1-.5*early())),silk=S.path=='wu'?2:4;const t=totals();const sp=Math.min(t.silk,silk);takeGood('silk',sp);const tot=amt+(silk-sp)*45;
  if(S.coin>=tot){S.coin-=tot;rep.trib=tot;S.tribs++;S.jin=Math.max(0,S.jin-15);log(`Tribute sent north: ${amt} cash and ${silk} bolts of silk${sp<silk?' (missing silk paid in coin)':''}.`)}else{const E=early();S.unrest=E>.5?0:6;S.jin+=Math.round(20*(1-.7*E));S.rep.court-=Math.round(10*(1-.6*E));log('The treasury could not meet the tribute. The court is displeased and the Jin grow bold.')}}
 if(S.y<1123)S.jin=Math.min(S.jin,90);if(S.jin>=100&&!S.jinMarch)invasion();
 // the outlaws react to how you have treated them
 if(pop()>=60&&!(S.truce>0)&&Math.random()<(S.rep.outlaw<25?.12:S.rep.outlaw<45?.06:.02)*YM.raidMult()*(1-early())){const str=25+Math.round(Math.random()*30)+S.y-1120;bus.emit('raid',{k:'bandit',str,n:'Bandits raid the town outskirts',loot:40+str})}
 if(S.rep.people<25&&Math.random()<.2){const c=Math.round(Math.max(0,S.coin)*.15);S.coin-=c;S.rep.people+=8;log('Angry crowds rioted at the yamen gate and looted '+c+' cash.');bus.emit('toast','Riot! The people are angry.')}
 if(S.rep.court>=75&&!S.summoned){S.summoned=1;log('A summons arrives: the court wishes to see you in Lin\'an.');bus.emit('toast','The court summons you to Lin\'an')}
 S.m++;if(S.m>11){S.m=0;S.y++;log('A new year begins.')}
 ranks();goals();bus.emit('month');save()}
// the Jin do not appear out of nowhere: scouts are sighted, then the army marches down from the north (visible on
// the realm map) and, if you are home, storms the town in person. If you are away it is decided without you.
export function invasion(){if(S.jinMarch)return;const j=jinPower();S.jinMarch={t:MONTH_S*.6,T:MONTH_S*.6,str:j};S.jin=Math.min(S.jin,95);
 AU.SFX.drum(4);log(`Jin scouts are sighted on the Huai. An army of about ${j} rides south for Qingshui.`);bus.emit('story',`<h2>The Jin are coming</h2><p>Riders bring word: a Jin army of about ${j} has crossed the Huai and rides south. They will reach Qingshui in about ${Math.round(.6*30)} days. Your defence stands at ${defense()}.</p><p>Hurry home if you are away. If you are in the town when they arrive, you can fight at the head of your men.</p><button class="btn red" data-close>To arms</button>`)}
export function jinTick(dt,atHome){const m=S.jinMarch;if(!m)return;m.t-=dt;if(m.t>0)return;
 if(atHome){if(!m.fighting){m.fighting=1;bus.emit('raidTown',{k:'jin',str:m.str,n:'The Jin storm Qingshui'})}return}
 delete S.jinMarch;resolveInvasion(null,true)}
bus.on('jinOver',won=>{if(!S.jinMarch)return;delete S.jinMarch;resolveInvasion(won,false)});
export function resolveInvasion(won,away){S.inv++;const d=defense(),j=jinPower()-140;if(won==null)won=d>=j;
 if(won){S.jinBeaten++;S.wins++;VET.partyWin(2);for(const a of ARMH.list().filter(ARMH.atHome))VET.bannerWin(a,2);S.jin=30;S.happy=Math.min(100,S.happy+10);S.party.army=Math.round(S.party.army*.6);S.party.yamen=Math.round(S.party.yamen*.7);log(`A Jin army of ${j} struck south and broke on your defence of ${d}.`);bus.emit('story',`<h2>The Jin are thrown back</h2><p>${away?`While you were away, your captains met the Jin army of ${j} at the walls. Your defence of ${d} held.`:'The Jin storm broke on your walls and your men. The survivors ride north.'} The people celebrate, but the Jin will return stronger.</p><button class="btn red" data-close>Continue</button>`)}
 else{S.coin=Math.round(S.coin*.6);for(const b of blds()){if(b.k=='house')b.p=Math.floor(b.p*.75);for(const g in b.st)b.st[g]=Math.floor(b.st[g]*.6)}S.party.yamen=Math.round(S.party.yamen*.4);S.party.army=0;S.party.merc=0;S.jin=40;const lost=S.towns.pop();S.unrest=8;
  log(`The Jin sacked Qingshui (${d} against ${j}).`);bus.emit('story',`<h2>The Jin sack Qingshui</h2><p>${away?`You were not there. A Jin army of ${j} broke your defence of ${d}.`:'Your line broke and the Jin poured into the streets.'} Treasure, goods and a quarter of the people are gone${lost!=null?', and '+TOWNS[lost].n+' falls':''}. Garrisons, an army, allied towns, walls and tribute all help next time.</p><button class="btn red" data-close>Rebuild</button>`)}}

export const GOALS=[['Fell 15 logs',()=>(S.got&&S.got.logs||0)>=15,40],['Quarry 10 stone',()=>(S.got&&S.got.stone||0)>=10,40],['Dig 10 clay',()=>(S.got&&S.got.clay||0)>=10,40],['Saw your first planks',()=>S.made.planks,60],['Fire your first roof tiles',()=>S.made.tiles,80],['Hire a builder from among your people',()=>Object.values(S.people||{}).some(p=>p.hired=='builder'),60],['Give a house a tile roof',()=>blds().some(b=>b.k=='house'&&b.l>=2),100],['House 50 people',()=>pop()>=50,100],['Clear the tiger hills',()=>S.zones[1],150],['Fire your first porcelain',()=>S.made.porcelain,200],['Raise a house to the third level',()=>blds().some(b=>b.k=='house'&&b.l==3),250],['Win a town to your side',()=>S.towns.length>0,300],['Reach 600 people',()=>pop()>=600,0]];
export function goals(){GOALS.forEach(([t,f,rw],i)=>{if(!S.goals[i]&&atHome(f)){S.goals[i]=1;S.coin+=rw;log('Goal met: '+t+(rw?'. The court sends '+rw+' cash.':''));bus.emit('toast','Goal met: '+t)}})}

export function pickTale(){const i=(tnow()*7+S.y)%TALES.length;return TALES[i]}
export function resolve(list,i,o){const msg=list[i].o[o][1](S);ranks();save();return msg}
export {TALES,PETITIONS};
