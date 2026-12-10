// admin.js: the scholar's own tools (Alvin): a records office that runs the prefecture tighter and earns influence,
// a hall of informants for espionage, and gifts of fine goods to officials and to the factions at court.
import {S,log,bus} from './state.js';
import {GN} from './data.js';
import {count,total,takeGood} from './town.js';
import * as CO from './court.js';
const mi=()=>S.y*12+S.m;
// gifts to officials: fine goods instead of cash
export const GIFTS=[
 {id:'tea',n:'A chest of fine tea for the prefectural judge',need:{tea:5},inf:6,court:3},
 {id:'silk',n:'Bolts of silk for the fiscal commissioner',need:{silk:3},inf:9,court:4},
 {id:'porc',n:'A porcelain set for the circuit intendant',need:{porcelain:2},inf:10,court:5},
 {id:'books',n:'Rare editions for an academician in Kaifeng',need:{books:2},inf:12,court:3},
 {id:'wine',n:'Jars of aged wine for a vice-minister\'s banquet',need:{wine:4},inf:7,court:4}];
export function giveGift(i){if(S.path!='wen')return'Only the scholar path sends these gifts.';const G=GIFTS[i];if(!G)return'';
 if((S.giftT||0)>=mi())return'You have already sent a gift this month. Too many looks like bribery.';
 for(const g in G.need)if(total(g)<G.need[g])return`You need ${Object.entries(G.need).map(([g2,n])=>n+' '+GN[g2].toLowerCase()).join(' and ')}.`;
 for(const g in G.need)takeGood(g,G.need[g],false,'Gifts to officials');S.inf=(S.inf||0)+G.inf;S.rep.court=Math.min(100,S.rep.court+G.court);S.giftT=mi();log(`Gift sent: ${G.n}. Influence +${G.inf}.`);return`Received with thanks. Influence +${G.inf}, court favour +${G.court}.`}
// tribute in goods to a faction at court
export function tribute(id){if(S.path!='wen')return'';const need=(CO.st(id).inf>20)?{silk:3,porcelain:1}:{silk:2};
 for(const g in need)if(total(g)<need[g])return`A worthy tribute needs ${Object.entries(need).map(([g2,n])=>n+' '+GN[g2].toLowerCase()).join(' and ')}.`;
 for(const g in need)takeGood(g,need[g],false,'Tribute to court factions');CO.reg(id,14);S.inf=(S.inf||0)+3;return'Your tribute is accepted. They will remember it.'}
// espionage
export const MISSIONS=[
 {id:'jin',n:'Watch the Jin frontier',cash:40,d:'Agents in the river towns read the Jin\'s plans.',fx:()=>{S.jin=Math.max(0,S.jin-4);return'Your agents report Jin scouting parties and their routes. The threat eases a little (Jin -4).'}},
 {id:'rival',n:'Dig into a court rival',cash:60,d:'Find what the strongest faction hides.',fx:()=>{const L=CO.active().filter(f=>f.side=='court').sort((a,b)=>CO.st(b.id).inf-CO.st(a.id).inf);const f=L[0];if(!f)return'Nothing found.';CO.st(f.id).inf=Math.max(0,CO.st(f.id).inf-3);S.inf=(S.inf||0)+5;return`Letters show ${f.n} skimming the grain tax. You hold them quietly: their power falls, your influence +5.`}},
 {id:'graft',n:'Root out graft in your yamen',cash:30,d:'Find the clerks who skim your taxes.',fx:()=>{const back=60+Math.floor(Math.random()*90);S.coin+=back;S.rep.people=Math.min(100,S.rep.people+4);return`Two clerks confess. ${back} cash recovered, and the people approve.`}},
 {id:'outlaw',n:'Plant men among the outlaws',cash:35,d:'Know when the bandits move.',fx:()=>{S.truce=Math.max(S.truce||0,2);return'Your men warn of every raid. No bandit raids for two months.'}}];
export function spy(i){if(S.path!='wen')return'Only the scholar path runs informants.';if(!count('spyhall'))return'You need a hall of informants.';
 if((S.spyT||0)>=mi())return'Your informants are out this month. Send them again next month.';const M=MISSIONS[i];if(S.coin<M.cash)return`This costs ${M.cash} cash.`;
 S.coin-=M.cash;S.spyT=mi();const t=M.fx();log('Informants: '+t);return t}
export function officeHTML(row,esc){if(S.path!='wen')return'';let h='<h3>Gifts to officials</h3><p class="hint">One gift a month. Fine goods open doors that cash cannot.</p>';
 GIFTS.forEach((G,i)=>{h+=`<div style="margin:4px 0">${esc(G.n)} <small>(influence +${G.inf})</small><br><button class="mini" data-act="gift2" data-i="${i}" ${(S.giftT||0)>=mi()?'disabled':''}>Send ${Object.entries(G.need).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')}</button></div>`});
 h+='<h3>Tribute to the factions</h3>'+CO.active().filter(f=>f.side!='rebel').slice(0,6).map(f=>`<div class="row"><span>${esc(f.n)} <small>${CO.stance(f.id)}</small></span><span><button class="mini" data-act="trib2" data-id="${f.id}">Send tribute</button></span></div>`).join('');
 h+=row('Records office','+2 influence a month, and upkeep 10% lower');return h}
export function spyHTML(row,esc){if(S.path!='wen')return'';const busy=(S.spyT||0)>=mi();let h=`<h3>Informants</h3><p class="hint">${busy?'Your informants are out this month.':'One mission a month.'}</p>`;
 MISSIONS.forEach((M,i)=>{h+=`<div style="margin:4px 0"><b>${esc(M.n)}</b> <small>${esc(M.d)}</small><br><button class="mini" data-act="spy" data-i="${i}" ${busy?'disabled':''}>Send them (${M.cash} cash)</button></div>`});return h}
bus.on('month',()=>{if(S.path!='wen')return;const n=count('archive');if(!n)return;S.inf=(S.inf||0)+2*n;if(S.rep_last){const cut=Math.round(S.rep_last.up*.1*Math.min(1,n));S.coin+=cut;S.rep_last.up-=cut}});
