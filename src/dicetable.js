// dicetable.js: the dice table in the gambling den. Three dice shaken in a lacquer cup, bets laid on the felt
// (big or small, odd or even, totals, single numbers, pairs and triples), stakes chosen chip by chip.
import {S,log} from './state.js';

const SUM_PAY={4:50,17:50,5:18,16:18,6:14,15:14,7:12,14:12,8:8,13:8,9:6,12:6,10:6,11:6};
export const BETS={big:{n:'Big',d:'11 to 17',pay:1},small:{n:'Small',d:'4 to 10',pay:1},odd:{n:'Odd',d:'odd total',pay:1},even:{n:'Even',d:'even total',pay:1},anytri:{n:'Any triple',d:'all three the same',pay:24}};
for(let n=1;n<=6;n++){BETS['one'+n]={n:'Single '+n,d:'1:1 per die',pay:1};BETS['pair'+n]={n:'Pair '+n+'-'+n,d:'two or more',pay:8};BETS['tri'+n]={n:'Triple '+n+'-'+n+'-'+n,d:'exactly three',pay:150}}
for(let t=4;t<=17;t++)BETS['sum'+t]={n:'Total '+t,d:'',pay:SUM_PAY[t]};
// what a bet returns (stake included), 0 if lost
export function payout(k,d,stake){const s=d[0]+d[1]+d[2],tri=d[0]==d[1]&&d[1]==d[2],cnt=n=>d.filter(x=>x==n).length;
 if(k=='big')return!tri&&s>=11?stake*2:0;if(k=='small')return!tri&&s<=10?stake*2:0;if(k=='odd')return!tri&&s%2?stake*2:0;if(k=='even')return!tri&&s%2==0?stake*2:0;
 if(k=='anytri')return tri?stake*25:0;const n=+k.slice(-1),m=+k.slice(3);
 if(k.startsWith('one')){const c=cnt(n);return c?stake*(1+c):0}if(k.startsWith('pair'))return cnt(n)>=2?stake*9:0;if(k.startsWith('tri'))return cnt(n)==3?stake*151:0;
 if(k.startsWith('sum'))return s==m?stake*(1+SUM_PAY[m]):0;return 0}
export const table=()=>{S.dt=S.dt||{chip:10,bets:{},hist:[]};return S.dt};
export function chip(v){table().chip=Math.max(1,Math.floor(v)||1)}
export function place(k){const t=table();if(!BETS[k])return'';if(S.coin<t.chip)return'Not enough cash for that chip.';S.coin-=t.chip;t.bets[k]=(t.bets[k]||0)+t.chip;return''}
export function clear(){const t=table();for(const k in t.bets)S.coin+=t.bets[k];t.bets={}}
export function roll(){const t=table();const staked=Object.values(t.bets).reduce((a,b)=>a+b,0);if(!staked)return null;const d=[0,0,0].map(()=>1+Math.floor(Math.random()*6));
 let back=0;const res=[];for(const k in t.bets){const r=payout(k,d,t.bets[k]);back+=r;res.push([k,t.bets[k],r])}S.coin+=back;const net=back-staked;S.diceNet=(S.diceNet||0)+net;
 t.hist.unshift(d);t.hist.length=Math.min(t.hist.length,10);t.last={d,res,net,staked};t.bets={};if(Math.abs(net)>=500)log(`At the dice table you ${net>0?'won':'lost'} ${Math.abs(net)} in one roll.`);return t.last}
// pips laid out on a 3x3 grid
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
export const die=(n,cls='')=>`<span class="die ${cls}">${[...Array(9)].map((_,i)=>`<i class="${PIPS[n].includes(i)?(n==1||n==4?'r':'b'):''}"></i>`).join('')}</span>`;
export function html(fmt){const t=table(),staked=Object.values(t.bets).reduce((a,b)=>a+b,0);const B=k=>{const b=BETS[k],s=t.bets[k];return`<button class="dz ${s?'on':''}" data-fx="dbet:${k}" title="${b.d}"><b>${b.n.replace(/^(Single|Total|Pair|Triple) /,'')}</b><small>${b.pay}:1</small>${s?`<em>${s}</em>`:''}</button>`};
 let h=`<h2>The dice table</h2><div class="dcup ${t.last?'':'idle'}" id="dcup">${t.last?t.last.d.map(n=>die(n)).join(''):'<span class="cup"></span>'}</div>`;
 if(t.last)h+=`<p class="dres ${t.last.net>0?'ok':t.last.net<0?'bad':''}">Total ${t.last.d.reduce((a,b)=>a+b)}. ${t.last.net>0?'You win '+t.last.net:t.last.net<0?'You lose '+(-t.last.net):'You break even'}.${t.last.res.filter(r=>r[2]).length?' Paid: '+t.last.res.filter(r=>r[2]).map(r=>BETS[r[0]].n+' '+r[2]).join(', '):''}</p>`;
 h+=`<div class="drow"><span>Chip</span>${[10,50,100,500].map(v=>`<button class="mini ${t.chip==v?'sel':''}" data-fx="dchip:${v}">${v}</button>`).join('')}<input type="number" min="1" value="${t.chip}" data-dw="1" style="width:64px"> <small>cash ${fmt(S.coin)}</small></div>`;
 h+='<div class="felt"><div class="dgrid g4">'+['small','odd','even','big'].map(B).join('')+'</div>';
 h+='<p class="fl">Singles: 1:1 for each die that shows it</p><div class="dgrid g6">'+[1,2,3,4,5,6].map(n=>B('one'+n)).join('')+'</div>';
 h+='<p class="fl">Totals</p><div class="dgrid g7">'+[...Array(14)].map((_,i)=>B('sum'+(i+4))).join('')+'</div>';
 h+='<p class="fl">Pairs 8:1, triples 150:1</p><div class="dgrid g6">'+[1,2,3,4,5,6].map(n=>B('pair'+n)).join('')+[1,2,3,4,5,6].map(n=>B('tri'+n)).join('')+'</div><div class="dgrid g1">'+B('anytri')+'</div></div>';
 h+=`<div class="btns"><button class="btn red" data-fx="droll" ${staked?'':'disabled'}>Shake the cup${staked?' ('+staked+' staked)':''}</button><button class="btn" data-fx="dclear" ${staked?'':'disabled'}>Take back bets</button><button class="btn" data-fx="dclose">Leave the table</button></div>`;
 if(t.hist.length)h+='<p class="hint">Last rolls: '+t.hist.map(d=>d.join('-')).join(' &middot; ')+`</p>`;return h+`<p class="hint">Big, small, odd and even lose on any triple. Net at the dice so far: ${S.diceNet||0}.</p>`}
