// fortress.js: the Black Reed water fortress. Outlaws have built a stockade on an island in the marshes east of
// Kaifeng, behind miles of reeds that only their own boatmen know. Their chief, the "Iron Oar" Qu Tong, takes in
// runaway soldiers, ruined salt smugglers and men with prices on their heads. You can storm it, pay it in secret,
// recruit its fighters, or carry an amnesty from the court that turns it into an imperial army.
import {S,bus,log} from './state.js';
import {rat,passable} from './realm.js';
import {mk} from './art.js';

export const FORT={n:'Black Reed Water Fortress',chief:'Qu Tong, the "Iron Oar"',at:[49,18]};
export function fort(){if(!S.fort)S.fort={str:170,reg:0,fund:0,gone:0,amnesty:0,last:0};return S.fort}
let spot=null;
export function place(){if(spot)return spot;const[x0,y0]=FORT.at;let best=null,bd=1e9;for(let y=y0-6;y<=y0+6;y++)for(let x=x0-6;x<=x0+6;x++){const c=rat(x,y);if(!c||c.town||c.ring||c.ecity||c.lair||c.ruin||!passable(x,y))continue;
  let wet=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const o=rat(x+dx,y+dy);if(o&&(o.t=='L'||o.t=='R'||o.t=='C'))wet++}const d=Math.hypot(x-x0,y-y0)-wet*1.5;if(d<bd){bd=d;best=[x,y]}}
 spot=best;if(spot&&!fort().gone)rat(spot[0],spot[1]).fort=1;return spot}
export function tex(add){add('sp_fort',mk(64,56,({r,p})=>{// reed beds, palisade on an island, watchtower, banner of righteousness
 for(let x=0;x<64;x+=3){r(x,44+(x%2),1,10,'#8a9a4a');p(x,43+(x%2),'#c9b46a')}r(6,30,52,16,'#7a6a4a');for(let x=8;x<56;x+=3){r(x,20,2,22,'#6b4430');p(x,19,'#a5703f')}
 r(26,30,12,12,'#2a1a10');r(28,32,8,10,'#4a3020');r(44,6,8,26,'#5a3d22');r(42,4,12,4,'#3a2418');r(45,10,6,5,'#2a1a10');r(14,2,1,20,'#3a2418');r(15,2,12,8,'#c2412d');r(17,4,8,4,'#e8d8b0');p(20,5,'#3a2418');p(21,6,'#3a2418');p(22,5,'#3a2418');
 for(let x=2;x<62;x+=6)r(x,50,4,1,'#5a8ab0')},1))}
export function monthly(){const f=fort();if(f.gone)return;f.str+=3;if(f.fund>0){f.fund--;
  if(Math.random()<.12){S.rep.court=Math.max(0,S.rep.court-6);log('A censor reports that silver from Qingshui reaches the Black Reed outlaws. Court favour -6.');bus.emit('toast','Your secret payments to the outlaws are rumoured at court')}
  if(S.rival&&!S.rival.allied&&Math.random()<.4){S.rival.wealth-=120;log('Black Reed boatmen rob a Shen clan grain fleet. Your rivals lose 120.')}}
 if(f.reg<=-30&&Math.random()<.3){const c=Math.min(S.coin,80);S.coin-=c;log(`Black Reed outlaws waylay your agents on the Bian canal and take ${c} cash.`)}}
// what you can do at the gate
export const ACTS={
 fund:{n:'Pay them in secret (300 cash)',ok:f=>S.coin>=300,go:f=>{S.coin-=300;f.reg+=15;f.fund=6;S.rep.outlaw+=8;return'A boatman takes the silver without a word. For six months the marsh will remember its friends, and raid your rivals.'}},
 recruit:{n:'Recruit marsh fighters (250 cash)',ok:f=>S.coin>=250&&f.reg>=25,why:'They must trust you first (regard 25)',go:f=>{S.coin-=250;S.party.merc=(S.party.merc||0)+15;f.reg-=5;f.str-=15;return'Fifteen hard men, deserters and smugglers, sign on with your banner.'}},
 amnesty:{n:'Carry an imperial amnesty',ok:f=>f.reg>=40&&S.rep.court>=60,why:'Needs their regard 40 and your court favour 60',go:f=>{f.gone=1;f.amnesty=1;S.party.army=(S.party.army||0)+30;S.rep.court+=10;S.inf+=10;if(spot)delete rat(spot[0],spot[1]).fort;bus.emit('fortGone');return`${FORT.chief.split(',')[0]} kneels to the yellow edict. The Black Reed men become an imperial army under your command: thirty veterans. Court favour +10.`}},
 parley:{n:'Drink with the chief (50 cash)',ok:f=>S.coin>=50,go:f=>{S.coin-=50;f.reg+=6;return'You drink from rough bowls in the great hall while the chief tests you with questions about justice. He seems to like your answers.'}}};
export function act(k){const f=fort(),a=ACTS[k];if(!a||!a.ok(f)||f.gone)return'';const t=a.go(f);log(t);return t}
export function storm(){const f=fort();f.gone=1;S.cleared=(S.cleared||0)+1;S.rep.court+=10;S.rep.outlaw-=15;S.coin+=500;if(spot)delete rat(spot[0],spot[1]).fort;bus.emit('fortGone');log('You storm the Black Reed fortress and burn its stockade. 500 cash in spoils; the court rejoices.');return'The stockade burns. Its outlaws scatter into the reeds. 500 cash in spoils. Court favour +10.'}
export function html(esc,row){const f=fort();if(f.gone)return'';let h=`<h2>${FORT.n}</h2><p>Miles of reeds hide an island stockade. Only the outlaws' own boatmen know the channels. Its chief is ${FORT.chief}, who takes in runaway soldiers, ruined smugglers and men with prices on their heads.</p>`;
 h+=row('Their strength',Math.round(f.str))+row('Their regard for you',f.reg>=40?'Sworn friends':f.reg>=15?'Friendly':f.reg>-15?'Wary':'Hostile',f.reg>=15?'ok':f.reg<=-15?'bad':'')+(f.fund?row('Secret payments','for '+f.fund+' more months'):'');
 h+='<div class="btns" style="flex-direction:column;align-items:stretch">'+Object.entries(ACTS).map(([k,a])=>`<button class="btn" data-act="fort" data-k="${k}" ${a.ok(f)?'':'disabled'} title="${a.why||''}">${a.n}${!a.ok(f)&&a.why?` (${a.why})`:''}</button>`).join('')+`<button class="btn red" data-act="fortstorm">Storm the fortress</button></div>`;return h}
