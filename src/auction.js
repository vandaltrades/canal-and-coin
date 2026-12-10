// auction.js: selling the rare things (Alvin). The great cities hold auctions: consign a named blade, a relic from
// a ruin, or rare jade, silver, gold or mountain herbs, and the bidding is settled next month, sometimes far above
// the worth, sometimes not at all if your reserve is too high. Every town has a pawnshop for quick cash at a
// steep discount; redeem the pledge within three months or the pawnbroker keeps it.
import {S,log,bus} from './state.js';
import {TOWNS,GN,BASE} from './data.js';
import {items} from './crafts.js';
import {RELICS} from './ruins.js';
import * as ST from './story.js';
export const AUCT=['kaifeng','linan','yangzhou','suzhou','chengdu','quanzhou','changan','jiankang'];
const RVAL={ding:1200,sword:600,mirror:500,scroll:1500,seal:2000,chart:800,armour:700};
export const RARE=['jade','silver','gold','herbs'];
const now=()=>S.y*12+S.m;
// everything you could put up: weapons, relics, rare loads on your carts
export function lots(){const L=[];for(const i of items())L.push({t:'w',id:i.id,n:i.n,v:i.pow*30});for(const r of(S.relics||[]))if(RELICS[r])L.push({t:'r',id:r,n:RELICS[r].n,v:RVAL[r]||600});
 for(const g of RARE)if((S.cargo[g]||0)>=1)L.push({t:'g',id:g,n:`${S.cargo[g]>=5?5:S.cargo[g]} ${GN[g].toLowerCase()}`,v:Math.round(BASE[g]*Math.min(5,S.cargo[g])*1.3),q:Math.min(5,S.cargo[g])});return L}
function take(l){if(l.t=='w'){const i=items().findIndex(x=>x.id==l.id);if(i<0)return null;const it=items().splice(i,1)[0];if(S.hero.eq==it.id)S.hero.eq=null;return{...l,obj:it}}
 if(l.t=='r'){const i=(S.relics||[]).indexOf(l.id);if(i<0)return null;S.relics.splice(i,1);return{...l}}
 if(l.t=='g'){if((S.cargo[l.id]||0)<l.q)return null;S.cargo[l.id]-=l.q;return{...l}}return null}
function giveBack(l){if(l.t=='w')items().push(l.obj);else if(l.t=='r')(S.relics=S.relics||[]).push(l.id);else if(l.t=='g'){S.cargo[l.id]=(S.cargo[l.id]||0)+l.q}}
const find=(t,id)=>lots().find(l=>l.t==t&&l.id==id);
export const auctions=()=>(S.auctions=S.auctions||[]);
export const pawns=()=>(S.pawns=S.pawns||[]);
export function consign(tw,t,id,res){if(!AUCT.includes(tw.id))return'No auction house here.';const l=find(t,id);if(!l)return'';const fee=Math.round(l.v*.05);if(S.coin<fee)return`The auctioneer wants ${fee} cash to catalogue it`;
 const got=take(l);if(!got)return'';S.coin-=fee;auctions().push({...got,tw:tw.id,due:now()+1,res});log(`You consign ${l.n} to the ${tw.n} auction (fee ${fee}).`);return''}
export function pawn(tw,t,id){const l=find(t,id);if(!l)return'';const got=take(l);if(!got)return'';const loan=Math.round(l.v*.45);S.coin+=loan;pawns().push({...got,tw:tw.id,loan,until:now()+3});log(`You pawn ${l.n} in ${tw.n} for ${loan} cash.`);return''}
export function redeem(i){const p=pawns()[i];if(!p)return'';const c=Math.round(p.loan*1.3);if(S.coin<c)return`Redeeming costs ${c} cash`;S.coin-=c;giveBack(p);pawns().splice(i,1);log(`You redeem ${p.n}.`);return''}
export function monthly(){for(const a of auctions().slice()){if(now()<a.due)continue;auctions().splice(auctions().indexOf(a),1);const tw=TOWNS.find(t=>t.id==a.tw);
  const fame=1+Math.min(.3,(S.qfame||0)/200);const bid=Math.round(a.v*(.6+Math.random()*1.3)*fame);const floor=a.res=='high'?a.v*1.2:a.res=='low'?0:a.v*.8;
  const who=['a salt magnate','an imperial clansman','a Hangzhou silk broker','a collector of antiquities','a eunuch of the inner palace','a Quanzhou sea merchant','a retired minister'][Math.floor(Math.random()*7)];
  if(bid>=floor){S.coin+=bid;S.traded=(S.traded||0)+bid;ST.post(`Sold at the ${tw.n} auction`,`<h2>Sold: ${a.n}</h2><p>The bidding in ${tw.n} ran hot. It went to ${who} for <b>${bid} cash</b>${bid>a.v*1.3?', far above what anyone expected':bid<a.v*.9?', less than you hoped':''}.</p><button class="btn" data-close>Good</button>`)}
  else{giveBack(a);ST.post(`Unsold at the ${tw.n} auction`,`<h2>No sale: ${a.n}</h2><p>The best bid was ${bid} cash, under your reserve. The auctioneer sends it back to you.</p><button class="btn" data-close>Close</button>`)}}
 for(const p of pawns().slice()){if(now()<=p.until)continue;pawns().splice(pawns().indexOf(p),1);const tw=TOWNS.find(t=>t.id==p.tw);log(`The pawnbroker of ${tw.n} keeps ${p.n}: the pledge was not redeemed in time.`)}}
export function html(tw,esc){const L=lots();const au=AUCT.includes(tw.id);let h='';
 const lot=(l,btns)=>`<div class="row item"><span><b>${esc(l.n)}</b><br><small>worth about ${l.v} cash</small></span><span>${btns}</span></div>`;
 if(au){h+=`<div class="card2"><h3>Auction house</h3><p class="hint">Rare things are sold here to the highest bidder, settled next month. The auctioneer takes 5% up front to catalogue the lot. A high reserve protects you from a bad day but may leave it unsold.</p>`+
  (L.length?L.map(l=>lot(l,['low','fair','high'].map(r=>`<button class="mini" data-act="auc" data-t="${l.t}" data-id="${l.id}" data-r="${r}">${r=='low'?'No reserve':r=='fair'?'Fair reserve':'High reserve'}</button>`).join(''))).join(''):'<p>You have nothing rare to sell: named blades, relics from ruins, or jade, silver, gold or herbs on your carts.</p>')+
  auctions().filter(a=>a.tw==tw.id).map(a=>`<p class="hint">In next month's sale: ${esc(a.n)}</p>`).join('')+'</div>'}
 h+=`<div class="card2"><h3>Pawnshop</h3><p class="hint">Cash on the counter at once: 45% of the worth. Buy it back here within three months for the loan plus 30%, or lose it.</p>`+(L.length?L.map(l=>lot(l,`<button class="mini" data-act="pawn" data-t="${l.t}" data-id="${l.id}">Pawn for ${Math.round(l.v*.45)}</button>`)).join(''):'<p>Nothing worth pledging.</p>')+
  pawns().map((p,i)=>p.tw==tw.id?`<div class="row item"><span>Pledged: ${esc(p.n)}<br><small>redeem by month ${p.until%12+1} of ${Math.floor(p.until/12)}</small></span><span><button class="mini" data-act="redeem" data-i="${i}" ${S.coin<Math.round(p.loan*1.3)?'disabled':''}>Redeem (${Math.round(p.loan*1.3)})</button></span></div>`:'').join('')+'</div>';return h}
