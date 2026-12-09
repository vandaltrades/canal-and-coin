import {eqPow} from './crafts.js';
import {facStr} from './factions.js';
import {famStr,famMil} from './family.js';
import {captainStr} from './household.js';
import {relicStr,relicCargo} from './ruins.js';
import {landName,LANDS} from './land.js';
import {lv,checkAch} from './quests.js';
import {caravanMonthly,notesMonthly,horseStrength,horseCargo} from './trade.js';
// game.js: a new game, the monthly turn of the wider world, battles, ranks and the throne
import {S,reset,log,save,bus} from './state.js';
import {BASE,PATHS,TOWNS,TALES,PETITIONS,MONTH_S} from './data.js';
import {newTown,monthly,pop,count,totals,takeGood,addGood,blds} from './town.js';
import {ZONES} from './town.js';
import * as YM from './yamen.js';
import * as CT from './carts.js';
import * as AU from './audio.js';

export function newGame(path,land){reset({v:4,crew:2,path,rank:0,coin:path=='fu'?1200:800,happy:60,tax:.1,infl:0,inf:0,jin:10,inv:0,towns:[],m:2,y:1120,price:{...BASE},
 exp:{tea:true,silk:true,porcelain:true,salt:true,wine:true},keep:10,imp:false,notes:0,log:[],goals:{},made:{},rep:{people:50,court:50,merch:50,outlaw:30},
 party:{yamen:5,biaoju:0,bjT:0,merc:0,army:0},hero:{mode:'town',x:24,y:14,rx:41,ry:35,bonus:0},cargo:{},cd:{},wins:0,cleared:0,jinBeaten:0,zones:{},lairs:{},traded:0,tribs:0,mt:0});S.seed=(Math.random()*1e9)|0;
 newTown(land);log('You arrive in Qingshui as a '+PATHS[path].n.toLowerCase()+' and its new prefect. The Jurchen Jin are rising beyond the Liao.');log('The land here: '+landName(S.town.land)+'. '+LANDS[S.town.land.a].d);save()}

export const tnow=()=>S.y*12+S.m;
export function strength(){const P=S.party;return Math.round(relicStr()*(1+lv('valor')*.1)*((S.path=='wu'?25:10)+(S.hero.bonus||0)+eqPow()+P.yamen+P.biaoju*2+P.merc*3+P.army*2+(S.wuguan&&S.wuguan.post?S.wuguan.post.army*3:0)+horseStrength()+captainStr()+famStr()+famMil()+facStr()))}
// a plain account of where your strength comes from, for battle reports
export function strengthParts(){const P=S.party;const L=[['You',(S.path=='wu'?25:10)+(S.hero.bonus||0)],['Your weapon',eqPow()],['Yamen soldiers',P.yamen],['Biaoju escorts',P.biaoju*2],['Mercenaries',P.merc*3],['Army',P.army*2],['School disciples',S.wuguan&&S.wuguan.post?S.wuguan.post.army*3:0],['Horses',horseStrength()],['Captains and kin',captainStr()+famStr()+famMil()],['Allied factions',facStr()]].filter(x=>x[1]>0);
 const m=relicStr()*(1+lv('valor')*.1);return{L,m}}
function explain(en,you,es,p,roll,win){const sp=strengthParts();let t=`<div class="why"><b>Why:</b> the odds were <b>${Math.round(p*100)}%</b> in your favour`;
 t+=win?(p<.4?', so this was a lucky day: their line broke before yours did.':p<.6?', an even fight that went your way.':', and the stronger side won.'):(p>.6?', but luck turned against you.':'.');
 t+=`<br>Your strength: ${sp.L.map(([n,v])=>`${n} ${Math.round(v)}`).join(', ')}${sp.m>1.01?`, times ${sp.m.toFixed(2)} for valour and relics`:''}.`;
 if(es>en.str)t+=`<br>Their ${en.str} counts as ${es}: Jin and Xia horsemen ride down foot soldiers unless you field horses of your own.`;
 t+='<br>To do better: hire escorts and mercenaries, build a garrison for an army, keep horses, and grow your valour.</div>';return t}
export function partyCap(){return{yamen:10+15*count('garrison'),army:count('garrison')*50}}
export function armyOpen(){return S.rank>=(S.path=='wu'?2:3)}
export function defense(){return Math.round(strength()+count('garrison')*40+(S.wallBonus||0)+S.towns.reduce((a,i)=>a+TOWNS[i].def,0))}
export function jinPower(){return 220+S.inv*140+(S.y-1120)*20}
export function cargoCap(){return CT.SHOULDER+CT.carts()*CT.PER+(S.path=='fu'?10:0)+horseCargo()+relicCargo()}
export function cargoUsed(){return Object.values(S.cargo).reduce((a,v)=>a+v,0)}

// battles: auto-resolved for now, losses spread across the party
// Jin and Xia fight from the saddle: their horsemen count for more unless you field horses of your own
export function cavalryEdge(en){return en&&(en.k=='jin'||en.k=='xia')?1.35-Math.min(.3,horseStrength()/150):1}
export function fight(en){const you=strength();const es=Math.round(en.str*cavalryEdge(en));const p=Math.max(.05,Math.min(.95,.5+(you-es)/(2*Math.max(you,es))));const roll=Math.random();const win=roll<p;const P=S.party;
 const lossFrac=win?Math.min(.5,es/(you*3)):.45;let lost=0;for(const k of['biaoju','merc','army','yamen']){const l=Math.round(P[k]*lossFrac*(.6+Math.random()*.6));P[k]-=l;lost+=l}
 let text;if(win){S.wins++;const loot=en.loot||Math.round(30+en.str);S.coin+=loot;text=`Victory. Your ${you} against their ${es}${es>en.str?' (horsemen)':''}. You lost ${lost} men and took ${loot} cash in spoils.`;if(en.k=='jin'){S.jinBeaten++;S.jin=Math.max(0,S.jin-8)}if(en.k=='bandit')S.rep.outlaw-=4}
 else{bus.emit('heroDown');const c=Math.round(Math.max(0,S.coin)*.1);S.coin-=c;for(const g in S.cargo)S.cargo[g]=Math.floor(S.cargo[g]/2);text=`Defeat. Your ${you} against their ${es}. You lost ${lost} men, ${c} cash and half your cargo, and fled.`}
 ranks();return{win,text,why:explain(en,you,es,p,roll,win)}}

export function ranks(){const pa=PATHS[S.path];while(S.rank<pa.ranks.length-1&&pa.ranks[S.rank+1][1]()){S.rank++;const rw=200*S.rank;S.coin+=rw;S.rep.court+=5;const t=pa.ranks[S.rank][0];log('Promoted to '+t+'. The court grants '+rw+' cash.');bus.emit('story',`<h2>Promoted: ${t}</h2><p>${S.rank==pa.ranks.length-1?'You stand at the top of your path. Few in the realm can match you now.':'The court has taken notice of you.'} It grants ${rw} strings of cash.</p><button class="btn red" data-close>Continue</button>`)}}

// the wider world's turn, once a month
export function monthTick(){let away=null;if(S.visiting){away={town:S.town,people:S.people};S.town=S.home.town;S.people=S.home.people}try{monthly();const d=caravanMonthly(null);if(d){S.coin+=d.cash;if(S.rep_last)S.rep_last.trade+=d.cash}notesMonthly();bus.emit('monthHome');if(count('nightmkt')){const nb=Math.round(pop()*.15*(S.tax/.1));S.coin+=nb;S.happy=Math.min(100,S.happy+1);if(S.rep_last)S.rep_last.com+=nb}}finally{if(away){S.town=away.town;S.people=away.people}}S.happy=Math.min(100,S.happy+lv('learning')*.3);checkAch();const rep=S.rep_last;
 rep.towns=S.towns.reduce((a,i)=>a+TOWNS[i].inc,0);S.coin+=rep.towns;
 S.inf+=(pop()/250+count('temple')*.5+count('academy')*2)*(S.path=='wen'?2:1)*(S.rep.court/50);
 if(S.party.biaoju>0){S.party.bjT--;if(S.party.bjT<=0){log('Your biaoju escorts finished their contract and went home.');S.party.biaoju=0}}
 S.jin=Math.min(100,S.jin+1.6+(S.y-1120)*.3+pop()/700-S.towns.filter(i=>TOWNS[i].def>30).length*.3);
 if(S.m==0&&S.y>1120){const hf=S.path=='wu'?.5:1,amt=Math.round((80+Math.max(0,S.coin)*.04)*hf),silk=S.path=='wu'?2:4;const t=totals();const sp=Math.min(t.silk,silk);takeGood('silk',sp);const tot=amt+(silk-sp)*45;
  if(S.coin>=tot){S.coin-=tot;rep.trib=tot;S.tribs++;S.jin=Math.max(0,S.jin-15);log(`Tribute sent north: ${amt} cash and ${silk} bolts of silk${sp<silk?' (missing silk paid in coin)':''}.`)}else{S.unrest=6;S.jin+=20;S.rep.court-=10;log('The treasury could not meet the tribute. The court is displeased and the Jin grow bold.')}}
 if(S.jin>=100&&!S.jinMarch)invasion();
 // the outlaws react to how you have treated them
 if(pop()>=60&&!(S.truce>0)&&Math.random()<(S.rep.outlaw<25?.12:S.rep.outlaw<45?.06:.02)*YM.raidMult()){const str=25+Math.round(Math.random()*30)+S.y-1120;bus.emit('raid',{k:'bandit',str,n:'Bandits raid the town outskirts',loot:40+str})}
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
 if(won){S.jinBeaten++;S.wins++;S.jin=30;S.happy=Math.min(100,S.happy+10);S.party.army=Math.round(S.party.army*.6);S.party.yamen=Math.round(S.party.yamen*.7);log(`A Jin army of ${j} struck south and broke on your defence of ${d}.`);bus.emit('story',`<h2>The Jin are thrown back</h2><p>${away?`While you were away, your captains met the Jin army of ${j} at the walls. Your defence of ${d} held.`:'The Jin storm broke on your walls and your men. The survivors ride north.'} The people celebrate, but the Jin will return stronger.</p><button class="btn red" data-close>Continue</button>`)}
 else{S.coin=Math.round(S.coin*.6);for(const b of blds()){if(b.k=='house')b.p=Math.floor(b.p*.75);for(const g in b.st)b.st[g]=Math.floor(b.st[g]*.6)}S.party.yamen=Math.round(S.party.yamen*.4);S.party.army=0;S.party.merc=0;S.jin=40;const lost=S.towns.pop();S.unrest=8;
  log(`The Jin sacked Qingshui (${d} against ${j}).`);bus.emit('story',`<h2>The Jin sack Qingshui</h2><p>${away?`You were not there. A Jin army of ${j} broke your defence of ${d}.`:'Your line broke and the Jin poured into the streets.'} Treasure, goods and a quarter of the people are gone${lost!=null?', and '+TOWNS[lost].n+' falls':''}. Garrisons, an army, allied towns, walls and tribute all help next time.</p><button class="btn red" data-close>Rebuild</button>`)}}

export const GOALS=[['Fell 15 logs',()=>(S.got&&S.got.logs||0)>=15,40],['Quarry 10 stone',()=>(S.got&&S.got.stone||0)>=10,40],['Dig 10 clay',()=>(S.got&&S.got.clay||0)>=10,40],['Saw your first planks',()=>S.made.planks,60],['Fire your first roof tiles',()=>S.made.tiles,80],['Hire a builder from among your people',()=>Object.values(S.people||{}).some(p=>p.hired=='builder'),60],['Give a house a tile roof',()=>blds().some(b=>b.k=='house'&&b.l>=2),100],['House 50 people',()=>pop()>=50,100],['Clear the tiger hills',()=>S.zones[1],150],['Fire your first porcelain',()=>S.made.porcelain,200],['Raise a house to the third level',()=>blds().some(b=>b.k=='house'&&b.l==3),250],['Win a town to your side',()=>S.towns.length>0,300],['Reach 600 people',()=>pop()>=600,0]];
export function goals(){GOALS.forEach(([t,f,rw],i)=>{if(!S.goals[i]&&f()){S.goals[i]=1;S.coin+=rw;log('Goal met: '+t+(rw?'. The court sends '+rw+' cash.':''));bus.emit('toast','Goal met: '+t)}})}

export function pickTale(){const i=(tnow()*7+S.y)%TALES.length;return TALES[i]}
export function resolve(list,i,o){const msg=list[i].o[o][1](S);ranks();save();return msg}
export {TALES,PETITIONS};
