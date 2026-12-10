// hosting.js: a famous guest must be received somewhere fitting, and fed from your own stores. A teahouse is the
// least you can offer; a wine restaurant (jiulou) with a banquet does better; an evening at a courtesan house
// (qinglou) with music, verse and the finest wine wins the greatest favour. No goods in store, no banquet.
// The jiulou and qinglou also trade each month, but only on what the stores actually hold.
import {S,log} from './state.js';
import {count,total,takeGood} from './town.js';
import {GN} from './data.js';
export const VENUES={
 teahouse:{n:'Tea and storytellers at the teahouse',tier:1,need:{tea:2,rice:2},fav:'a polite favour'},
 jiulou:{n:'A banquet at the wine restaurant',tier:2,need:{rice:4,fish:3,stock:2,wine:3},fav:'a warm favour'},
 qinglou:{n:'An evening at the courtesan house',tier:3,need:{wine:5,tea:2,game:2,silk:2,arom:1},fav:'a great favour'}};
const missing=need=>Object.entries(need).filter(([g,n])=>total(g)<n).map(([g,n])=>`${n-Math.max(0,total(g))} ${GN[g].toLowerCase()}`);
export function options(){return Object.entries(VENUES).map(([k,v])=>({k,...v,built:count(k)>0,miss:count(k)?missing(v.need):[]}))}
export function host(k){const v=VENUES[k];if(!v||!S.guest||S.guest.host)return'';if(!count(k))return'You have no such place.';const m=missing(v.need);if(m.length)return'Not enough in store: '+m.join(', ');
 for(const[g,n]of Object.entries(v.need))takeGood(g,n,false,'Hosting guests');S.guest.host=v.tier;S.favor=S.favor||{};S.favor[S.guest.id]=Math.max(S.favor[S.guest.id]||0,v.tier);
 S.inf+=v.tier*3;S.happy=Math.min(100,S.happy+v.tier);if(k=='qinglou'){S.rep.court=(S.rep.court||0)+2;const cl=S.fac&&Object.values(S.fac).flat().find(f=>f.type=='clan');if(cl)cl.att=Math.max(0,cl.att-4)}
 log(`You received your guest: ${v.n.toLowerCase()}.`);return''}
// the favour a well-hosted guest grants on top of their own offer
export function favour(){const t=S.guest&&S.guest.host||0;if(t<2)return null;
 return t==2?{l:'Ask a favour over the wine',fx:()=>{S.inf+=8;S.rep.court=(S.rep.court||0)+4;S.rep.merch=Math.min(100,(S.rep.merch||50)+4);return'Warmed by the banquet, your guest promises to speak well of you in the capital and to the great merchant houses.'}}
  :{l:'Ask for patronage',fx:()=>{S.inf+=15;S.rep.court=(S.rep.court||0)+8;S.coin+=400;S.qfame=(S.qfame||0)+6;return'After a night of music and verse your guest writes you a letter of introduction to a minister, and sends 400 cash as a parting gift.'}}}
export function hostHTML(esc){let h='<h3>Where will you receive them?</h3><p class="hint">Food, wine and gifts come out of your stores. A finer venue wins a greater favour.</p>';
 for(const o of options()){const ok=o.built&&!o.miss.length;h+=`<div class="pact"><b>${esc(o.n)}</b> <small>(${o.fav})</small><br><small>Needs ${Object.entries(o.need).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')}</small>`+
  (o.built?(o.miss.length?`<p class="bad">Missing: ${esc(o.miss.join(', '))}</p>`:''):'<p class="hint">You have not built one.</p>')+`<div><button class="btn ${ok?'red':''}" data-fx="host:${o.k}" ${ok?'':'disabled'}>Host here</button></div></div>`}
 return h}
// monthly trade at the restaurant and courtesan house, only on goods in store
const TRADE={qinglou:{per:{wine:3,tea:1,silk:1},cash:260}};
export function monthly(){for(const k in TRADE){const n=count(k);if(!n)continue;const t=TRADE[k];let runs=0;for(let i=0;i<n*2;i++){if(Object.entries(t.per).every(([g,q])=>total(g)>=q)){for(const[g,q]of Object.entries(t.per))takeGood(g,q,false,'Courtesan house');runs++}}
  const cash=runs*t.cash/2;S.coin+=cash;if(S.rep_last)S.rep_last.com=(S.rep_last.com||0)+cash;
  if(runs)log(`The ${k=='jiulou'?'wine restaurant':'courtesan house'} took ${cash} cash this month.`);else log(`The ${k=='jiulou'?'wine restaurant':'courtesan house'} stood idle: nothing in store to serve (${Object.keys(t.per).map(g=>GN[g].toLowerCase()).join(', ')}).`)}}
export function venueHTML(k,esc,row){const v=VENUES[k];if(k=='jiulou')return`<h2>The wine restaurant</h2><p>Waiters shout orders up the stairs; private rooms look over the street.</p><p class="hint">Famous guests can be received here: ${esc(v.n.toLowerCase())} (needs ${Object.entries(v.need).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')}).</p>`;const t=TRADE[k];return`<h2>${k=='jiulou'?'The wine restaurant':'The courtesan house'}</h2><p>${k=='jiulou'?'Waiters shout orders up the stairs; private rooms look over the street.':'Pipa and flute drift from behind painted screens. Poems are pinned to the pillars.'}</p>`+
 row('Per sitting',Object.entries(t.per).map(([g,q])=>q+' '+GN[g].toLowerCase()).join(', '))+row('Earns',t.cash/2+' cash per sitting')+`<p class="hint">Famous guests can be received here: ${esc(v.n.toLowerCase())} (needs ${Object.entries(v.need).map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')}).</p>`}
