// frontier.js (v0.95): border markets (que chang) in the Song frontier towns, and notes for foreign cities.
// At a border market the Song sold tea and silk to the Tibetan tribes, the Xia and the Khitan for horses and furs.
import {S} from './state.js';
import {cargoCap,cargoUsed} from './game.js';
import * as WAR from './war.js';

const now=()=>S.y*12+S.m;
const room=()=>cargoCap()-cargoUsed();
// who you trade with at each market, and whether war has shut it
const SIDE={tubo:'the Qingtang tribes',liao:'the Khitan'};
function shut(tw){if(tw.frontier=='liao'){const o=S.y*12+S.m>=1123*12?'jin':'liao';return WAR.atWar(o)?WAR.ONAME[o]:''}return''}
const M=tw=>{S.bmkt=S.bmkt||{};const k=tw.id+':'+now();return S.bmkt[k]||(S.bmkt[k]={h:0,f:0})};
// what the drovers pay and ask this month
const TEA_H=3,CASH_H=30,MAXH=3;
export function borderHTML(tw,esc,row){const m=M(tw),w=shut(tw);let h=`<h3>Border market</h3>`;
 if(w)return h+`<p class="bad">At war with ${w}: the market is shut.</p>`;
 h+=`<p>Drovers of ${SIDE[tw.frontier]||'the steppe'} trade here under the eyes of Song officials. A horse costs <b>${TEA_H} tea and ${CASH_H} cash</b> from your carts (in Song markets about ${Math.round(S.price.horse||110)} cash). Up to ${MAXH} a month.</p>`;
 h+=row('Horses left this month',MAXH-m.h)+row('Tea on your carts',S.cargo.tea||0)+row('Silk on your carts',S.cargo.silk||0);
 h+=`<p><button class="btn" data-act="bm" data-k="horse">Trade tea for a horse</button> <button class="btn" data-act="bm" data-k="silk">Sell 2 silk for furs</button></p><p class="hint">Furs (hides) sell well in the south. Horses make carts, cavalry and caravans.</p>`;return h}
export function trade(tw,k){const w=shut(tw);if(w)return`At war with ${w}: the market is shut.`;const m=M(tw);
 if(k=='horse'){if(m.h>=MAXH)return'The drovers have no more horses for you this month.';if(room()<1)return'Your carts are full.';if((S.cargo.tea||0)<TEA_H)return`You need ${TEA_H} tea on your carts.`;if(S.coin<CASH_H)return`You need ${CASH_H} cash.`;
  S.cargo.tea-=TEA_H;S.coin-=CASH_H;S.cargo.horse=(S.cargo.horse||0)+1;m.h++;return'A sturdy steppe horse joins your train.'}
 if(k=='silk'){if((S.cargo.silk||0)<2)return'You need 2 silk on your carts.';if(m.f>=3)return'The fur traders have nothing more this month.';S.cargo.silk-=2;S.cargo.hide=(S.cargo.hide||0)+4;S.coin+=10;m.f++;return'Two bolts of silk for four bales of furs and a little silver.'}
 return''}
// a line for the panel of a foreign city you are walking in
export function foreignHint(e){const o=WAR.owner(e);return`<p class="hint">${o=='xia'?'Tangut soldiers in felt hats watch the gates. Buddhist chanting comes from the pagodas, and the market smells of mutton and salt.':o=='jin'?'Jurchen horsemen with shaved crowns and long queues ride through the streets. The old Khitan officials keep their heads down.':'Khitan officials in round collars hurry about. Everyone talks of the Jurchen in the north and whether the Song will march.'}</p>`}
