// den.js: the gambling den. Cricket fights in clay pots, dice for big-or-small, a little income for the town,
// and a little trouble: the court frowns, the outlaws approve, and some residents bet more than they have.
import {S,bus,log} from './state.js';
import {grow} from './quests.js';
import {count,pop} from './town.js';

const R=()=>Math.random();
const NAMES=['Iron Head','Black General','Red Lantern','Thunder Jaw','Jade Back','Little Tiger','Bronze Bell','Purple Robe','Autumn Wind','Stone Mantis','Golden Wing','Old Scholar'];
export const crickets=()=>(S.crickets=S.crickets||[]);
const autumn=()=>S.m>=7&&S.m<=9;
const grade=s=>s>=9?'a legendary':s>=7?'a fierce':s>=5?'a good':s>=3?'an ordinary':'a weak';
function newCricket(s){const used=crickets().map(c=>c.n);const n=NAMES.find(x=>!used.includes(x))||('Cricket '+(crickets().length+1));return{n,str:s,w:0,l:0}}
export const SHOP=[[3,40],[5,120],[7,350]];
export function buy(i){const[s,c]=SHOP[i];if(S.coin<c)return'Not enough cash.';if(crickets().length>=5)return'Your clay pots are full (5 crickets).';S.coin-=c;const k=newCricket(s+Math.floor(R()*2));crickets().push(k);return`You buy ${k.n}, ${grade(k.str)} fighter.`}
export function catchOne(){if(!autumn())return'Crickets only sing in autumn.';if(S.cricketCaught==S.y*12+S.m)return'You already hunted crickets this month.';if(crickets().length>=5)return'Your clay pots are full.';
 S.cricketCaught=S.y*12+S.m;const s=1+Math.floor(R()*R()*10);const k=newCricket(s);crickets().push(k);return`Crawling through the grass at dusk you catch ${k.n}, ${grade(s)} fighter${s>=8?'! The old men whistle':''}.`}
export function release(i){const k=crickets()[i];if(!k)return'';crickets().splice(i,1);return`You let ${k.n} go in the grass.`}
// a fight: the stronger cricket usually wins, but anything can happen in the pot
export function fightC(i,bet){const k=crickets()[i];if(!k)return'';if(S.coin<bet)return'Not enough cash to bet.';const foe=Math.max(1,Math.min(10,k.str+Math.floor(R()*5)-2));const foeN=NAMES[Math.floor(R()*NAMES.length)];
 const p=Math.max(.1,Math.min(.9,.5+(k.str-foe)*.09+k.w*.005));const win=R()<p;S.cricketFights=(S.cricketFights||0)+1;
 if(win){S.coin+=bet;k.w++;S.cricketWins=(S.cricketWins||0)+1;if(R()<.25&&k.str<10)k.str++;let t=`${k.n} seizes ${foeN} by the jaw and flips it out of the pot! You win ${bet}.`;
  if(k.w==10){S.qfame=(S.qfame||0)+8;t+=` ${k.n} has won ten fights. Gamblers from three counties come to see it.`}grow('charm',1);return t}
 S.coin-=bet;k.l++;let t=`${foeN} chases ${k.n} round the pot until it sulks in a corner. You lose ${bet}.`;if(R()<.15){crickets().splice(i,1);t+=` ${k.n} does not survive the fight.`}return t}
// big or small with three dice: 11-17 big, 4-10 small, triples go to the house
export function dice(big,bet){if(S.coin<bet)return'Not enough cash.';const d=[0,0,0].map(()=>1+Math.floor(R()*6)),s=d[0]+d[1]+d[2],tri=d[0]==d[1]&&d[1]==d[2];const win=!tri&&(big?s>=11:s<=10);
 S.coin+=win?bet:-bet;S.diceNet=(S.diceNet||0)+(win?bet:-bet);return`The dice: ${d.join(', ')} (${s}${tri?', triple: the house wins':''}). ${win?'You win '+bet+'.':'You lose '+bet+'.'}`}
export function monthly(){const n=count('den');if(!n)return;const inc=Math.round(n*(120+pop()*.8));S.coin+=inc;if(S.rep_last)S.rep_last.den=inc;// Alvin: dens are big earners (was 25 + 0.06 a head)
 S.happy=Math.min(100,S.happy+1);S.rep.court=Math.max(0,S.rep.court-n);S.rep.outlaw=Math.min(100,S.rep.outlaw+1);
 if(R()<.12){const L=Object.values(S.people||{}).filter(p=>p.home&&!p.debt);if(L.length){const p=L[Math.floor(R()*L.length)];p.debt={to:'a gambling den boss',amt:40+Math.floor(R()*8)*10};log(`${p.name} lost too much at the dice tables and owes ${p.debt.amt}.`)}}}
export function denHTML(esc,row){let h='<h2>The gambling den</h2><p>Lantern smoke, shouting, and the clatter of dice. In the back, men crouch over clay pots where crickets fight.</p>';
 h+='<h3>Your crickets</h3>'+(crickets().length?crickets().map((k,i)=>`<div style="margin:4px 0"><b>${esc(k.n)}</b> <small>strength ${k.str}, ${k.w} wins, ${k.l} losses</small><br>${[10,50,200].map(b=>`<button class="mini" data-act="cfight" data-i="${i}" data-b="${b}">Bet ${b}</button>`).join(' ')} <button class="mini" data-act="crel" data-i="${i}">Free</button></div>`).join(''):'<p class="hint">You own no crickets. Buy one, or hunt for them in the grass in autumn.</p>');
 h+='<h3>Buy a cricket</h3>'+SHOP.map(([s,c],i)=>`<button class="mini" data-act="cbuy" data-i="${i}">${['Ordinary','Good','Fierce'][i]} (${c})</button>`).join(' ')+` <button class="mini" data-act="ccatch" ${autumn()?'':'disabled'}>Hunt in the grass${autumn()?'':' (autumn only)'}</button>`;
 h+='<h3>The dice table</h3><p class="hint">Three dice in a lacquer cup. Bet on big or small, odd or even, totals, single numbers, pairs and triples, with any stake you like.</p><button class="btn red" data-act="dtable">Sit at the dice table</button>';
 return h+row('Your winnings at dice',(S.diceNet||0))+'<p class="hint">The den adds income every month, but the court frowns on it and some residents will bet more than they have.</p>'}
