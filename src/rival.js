import * as FAM from './family.js';
// rival.js: the Shen clan of Mingzhou, an old merchant house that sees you as an upstart.
// They grow richer every month and strike at you when they feel threatened. You can outtrade them,
// ruin them through the court or the outlaws, buy peace, or, once you qualify, marry into the clan.
import {S,bus,log} from './state.js';
import {TOWNS,GN,EXPORTS} from './data.js';
import {fame} from './quests.js';
import {pop,homePop} from './town.js';
import {ranks} from './game.js';
import * as HH from './household.js';

const mi=()=>S.y*12+S.m;
export const rival=()=>{if(!S.rival)S.rival={n:'Shen',head:'Shen Wanzhi',heir:'Shen Yulan',town:'mingzhou',wealth:4000,inf:12,hate:20,log:[],t0:S.traded||0};return S.rival};
const note=(r,t)=>{r.log.unshift(S.y+': '+t);r.log.length=Math.min(r.log.length,6);log(t)};
export const stance=r=>r.allied?'Allied by marriage':r.ruined?'Ruined':r.hate>70?'Bitter enemies':r.hate>45?'Hostile':r.hate>20?'Wary':'Cordial';

// the marriage alliance asks a lot of the groom's side
export const MARRY=[['Rank','Reach the third rank of your path',()=>S.rank>=2],['Renown','Renown of 60 or more',()=>fame()>=60],
 ['Wealth','5,000 cash for the betrothal gifts',()=>S.coin>=5000],['Household','A home town of 120 people or more',()=>homePop()>=120],['Goodwill','The Shen must not hate you (hostility under 40)',()=>rival().hate<40]];
export const canMarry=()=>MARRY.every(m=>m[2]());

export function monthly(){const r=rival();if(r.ruined||r.allied){if(r.allied){const share=Math.round(r.wealth*.01);S.coin+=share;S.inf+=1}return}
 // the clan trades and grows; your own growth in trade alarms them
 const mine=(S.traded||0)-r.t0;r.t0=S.traded||0;r.wealth=Math.round(r.wealth*1.025+90);r.hate=Math.max(0,Math.min(100,r.hate+(mine>300?3:-1)+(S.coin>r.wealth?2:0)));
 if(Math.random()>(r.hate/140))return;
 const acts=['undercut','undercut','bribe','poach'];if(r.hate>55)acts.push('raid');const a=acts[Math.floor(Math.random()*acts.length)];
 if(a=='undercut'){const tw=pickTown(),g=EXPORTS[Math.floor(Math.random()*7)];S.slump=S.slump||{};S.slump[tw.id+':'+g]=mi()+2;note(r,`The Shen clan dumped cheap ${GN[g].toLowerCase()} in ${tw.n}. Prices there will be low for two months.`)}
 else if(a=='bribe'){const Fm=FAM.fam();if(Fm.shield){Fm.shield=0;note(r,'Your wife\'s uncle at the ministry warned you in time: the censor bought by the Shen finds nothing.');return}if(S.inf>=r.inf*2){note(r,'The Shen tried to buy a censor against you, but your friends at court turned him away.');return}S.rep.court=Math.max(0,S.rep.court-5);r.inf+=2;note(r,'A censor bought by the Shen accuses you of irregular accounts. Court favour -5.')}
 else if(a=='poach'){S.happy=Math.max(0,S.happy-4);note(r,'Shen agents lured some of your craftsmen away with higher pay. Mood -4.')}
 else if(a=='raid'){const lost=Math.min(S.coin,Math.round(100+r.wealth*.02));S.coin-=lost;note(r,`Hired thugs, paid with Shen silver, burned one of your storehouses. You lost ${lost} cash.`)}
 bus.emit('rival')}
const pickTown=()=>{const ok=TOWNS.filter(t=>!t.home&&!t.jin);return ok[Math.floor(Math.random()*ok.length)]};
export const slumpAt=(twid,g)=>S.slump&&S.slump[twid+':'+g]>=mi();

// your moves against (or toward) the clan
export const MOVES={
 undercut:{n:'Undercut their trade',d:'Flood their markets for a season. 400 cash.',ok:()=>S.coin>=400,do:r=>{S.coin-=400;const hit=Math.round(r.wealth*.15+300);r.wealth-=hit;r.hate+=10;return`Your carts sell below the Shen at every wharf. Their house loses about ${hit} cash.`}},
 expose:{n:'Expose them at court',d:'Needs 30 influence. Their salt smuggling is an open secret.',ok:()=>S.inf>=30,do:r=>{S.inf-=30;const hit=Math.round(r.wealth*.35);r.wealth-=hit;r.inf=Math.max(0,r.inf-5);r.hate+=25;S.rep.court+=5;return`The salt intendant raids the Shen warehouses. Fines and seizures cost them ${hit} cash.`}},
 outlaws:{n:'Set the outlaws on their caravans',d:'Needs outlaw standing 40 and 300 cash. Dishonourable.',ok:()=>S.rep.outlaw>=40&&S.coin>=300,do:r=>{S.coin-=300;const hit=Math.round(r.wealth*.25+200);r.wealth-=hit;r.hate+=20;S.rep.people-=3;S.rep.outlaw+=4;return`Bandits strip three Shen caravans on the Mingzhou road. They lose ${hit} cash, and suspect you.`}},
 gift:{n:'Send gifts and make peace',d:'300 cash. Lowers their hostility.',ok:()=>S.coin>=300,do:r=>{S.coin-=300;r.hate=Math.max(0,r.hate-18);return`${r.head} accepts your gifts with a thin smile. Hostility eases.`}},
 marry:{n:'Propose a marriage alliance',d:'Only once you meet every requirement below.',ok:()=>canMarry(),do:r=>{S.coin-=5000;r.allied=1;r.hate=0;FAM.shenBride(r.heir);S.inf+=20;S.rep.merch=Math.min(100,(S.rep.merch||50)+15);S.qfame=(S.qfame||0)+20;
  bus.emit('modal',`<h2>A marriage alliance</h2><p>Red lanterns hang from every Shen gate. ${r.heir} is betrothed into your household, and the two houses now share their ledgers. The Shen trade network pays you a share each month.</p><button class="btn red" data-close>Drink to the union</button>`);return'The Shen clan is now your ally.'}}};
export function move(k){const r=rival();if(r.ruined||r.allied)return'';const m=MOVES[k];if(!m.ok())return'You cannot do that yet.';const t=m.do(r);r.hate=Math.max(0,Math.min(100,r.hate));note(r,t);
 if(!r.allied&&r.wealth<400){r.ruined=1;const spoil=Math.max(0,r.wealth)+1500;S.coin+=spoil;S.qfame=(S.qfame||0)+15;note(r,`The Shen house is ruined. You buy their wharves and shops for a song, worth ${spoil} cash to you.`)}
 bus.emit('rival');ranks();return t}
