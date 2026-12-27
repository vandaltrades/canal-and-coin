// menu.js: title screen over Kaifeng at dusk, walking 3D hero cards, icon chips and a sorted build tray.
import kaifeng from './title.webp';
import {slotMeta,SLOTS,slotPrevMeta,backupMeta} from './state.js';
import {PEOPLE} from './chars.js';
import {PATHS} from './data.js';

const CN={wen:'文官',wu:'武官',fu:'商人'};
const PERKS={wen:['Round-collar robe and winged futou of a serving official','Govern Qingshui: judge cases, set taxes, order public works','Win with influence: become chancellor, then emperor'],
 wu:['Lamellar armour over a red war robe','Lead yamen men, mercenaries and armies','Win by the sword: hold the north or seize the throne'],
 fu:['Soft-tailed cap, purse and abacus','Trade cargo between towns, buy up whole towns','Win with wealth: own the realm, then the throne']};
// save slots: on the title screen only Load is offered, in game Save and Load
const PN={wen:'Governor',wu:'Soldier',fu:'Merchant'};
export function slotsHTML(inGame){let h='<div class="slots">';for(let i=1;i<=SLOTS;i++){const m=slotMeta(i);
 h+=`<div class="slot"><b>Slot ${i}</b><span>${m?`${PN[m.path]||''}, ${m.when}, ${Number(m.coin).toLocaleString()} cash<small>saved ${new Date(m.saved).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}</small>`:'<em>Empty</em>'}</span>`+
  (inGame?`<button class="btn" data-saveslot="${i}">${m?'Overwrite':'Save here'}</button>`:'')+(m?`<button class="btn red" data-loadslot="${i}">Load</button>`:'')+(slotPrevMeta(i)?`<button class="mini" data-undoslot="${i}" title="Put back the save this slot held before it was last overwritten">Undo overwrite</button>`:'')+'</div>'}return h+'</div>'+fileHTML(inGame)}
// v1.07: save files and the rolling backup
export const ago=t=>{if(!t)return'not yet';const s=Math.round((Date.now()-t)/1000);return s<10?'just now':s<60?s+' seconds ago':s<3600?Math.round(s/60)+' min ago':new Date(t).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})};
export function fileHTML(inGame){const b=backupMeta();return`<div class="slots files"><div class="slot"><b>Save file</b><span>Keep a copy of your game on your computer, or load one back.<small>Loading a file keeps your current game as the backup.</small></span>${inGame?'<button class="btn" data-export>Download save</button>':''}<button class="btn" data-import>Load from file</button><input type="file" id="importFile" accept=".json,application/json" style="display:none"></div>`+
 (b?`<div class="slot"><b>Backup</b><span>${PN[b.path]||''}, ${['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'][b.m]||''} ${b.y}, ${Number(b.coin).toLocaleString()} cash<small>autosave from ${ago(b.saved)}</small></span><button class="btn" data-restorebak>Restore backup</button></div>`:'')+'</div>'}
export function titleHTML(save){return`<div class="title"><img class="tt-bg" src="${kaifeng}" alt=""><div class="tt-ver">Version ${__VERSION__}</div><div class="tt-in">
 <h1>Canal and Coin<span>運河與錢</span></h1><p class="tt-sub">1120, the Xuanhe years. Emperor Huizong rules from Kaifeng. Beyond the Liao frontier the Jurchen Jin are rising. You arrive in Qingshui, a river town by the sea. Choose who you are. Every path can end on the Dragon Throne.</p>
 ${save?`<div class="tt-save"><span>Welcome back, ${save.path=='wen'?'governor':save.path=='wu'?'commander':'merchant'}. It is ${save.y}.</span><button class="btn red" data-continue>Continue</button></div>`:''}
 <details class="tt-load"><summary>Load a saved game</summary>${slotsHTML(false)}</details>
 <div class="pick">${Object.entries(PATHS).map(([k,v])=>`<button class="pc" data-path="${k}"><div class="pc-art"><img data-hero="${k}" data-anim="${{wen:'hero_wen0',wu:'hero_wu0'}[k]||'hero_'+k}" alt=""></div><b>${v.n}<em>${CN[k]}</em></b><span>${v.p}</span><ul>${PERKS[k].map(t=>`<li>${t}</li>`).join('')}</ul><small>${v.bonus}</small></button>`).join('')}</div></div></div>`}
// cycle the walk frames on the hero cards
let animT=null,heroes=null;const urls={};
export function startTitle(){clearInterval(animT);
 // the walking figures come from the 3D models; the drawn frames stand in if 3D is unavailable
 if(!heroes&&window.ui?.has3d)import('./heroes3d.js').then(m=>{heroes=m.heroFrames()}).catch(()=>{heroes=null});let f=0;
 const imgs=[...document.querySelectorAll('img[data-anim]')];const get=(n,k)=>{if(urls[n+k])return urls[n+k];const T=window.game&&window.game.textures,t='c_'+n+'_'+k;// v1.45: the game's own (supplied-art) frames
 if(!T||!T.exists(t))return(PEOPLE[n]||{})[k]?PEOPLE[n][k].toDataURL():'';return urls[n+k]=T.get(t).getSourceImage().toDataURL()};
 const tick=()=>{f++;for(const im of imgs){if(!im.isConnected){clearInterval(animT);return}const n=im.dataset.anim,hov=im.closest('.pc').matches(':hover');const own=heroes?.[im.dataset.hero];if(own){im.classList.add('h3d');const next=hov?own[f%8]:own[8];if(im.src!==next)im.src=next;continue}im.src=get(n,hov?'side'+(f%4):(Math.floor(f/8)%2?'down'+(f%4):'downi'))}};tick();animT=setInterval(tick,140)}

// ---- chip icons ----
const ic=(fn)=>{const c=document.createElement('canvas');c.width=c.height=12;const x=c.getContext('2d');const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};fn(r);return c.toDataURL()};
export const CHIP={cash:ic(r=>{r(2,1,8,10,'#2b1b14');r(1,2,10,8,'#2b1b14');r(3,2,6,8,'#e0a63a');r(2,3,8,6,'#e0a63a');r(5,5,2,2,'#2b1b14');r(3,3,2,1,'#f8d878')}),
 people:ic(r=>{r(4,1,4,4,'#2b1b14');r(5,2,2,2,'#f0c8a0');r(3,5,6,6,'#2b1b14');r(4,6,4,5,'#3b5590')}),
 mood:ic(r=>{r(2,1,8,10,'#2b1b14');r(1,2,10,8,'#2b1b14');r(3,2,6,8,'#f4d26a');r(2,3,8,6,'#f4d26a');r(4,4,1,2,'#2b1b14');r(7,4,1,2,'#2b1b14');r(4,7,4,1,'#2b1b14');r(3,6,1,1,'#2b1b14');r(8,6,1,1,'#2b1b14')}),
 influence:ic(r=>{r(2,4,8,7,'#2b1b14');r(3,5,6,5,'#b8342a');r(4,1,4,4,'#2b1b14');r(5,2,2,2,'#c8a070');r(4,6,4,1,'#f4e8d0');r(5,8,2,1,'#f4e8d0')}),
 strength:ic(r=>{r(5,0,2,8,'#c8ccd0');r(6,0,1,8,'#8a9098');r(3,8,6,1,'#6b4430');r(5,9,2,3,'#6b4430')}),
 Jin:ic(r=>{r(2,0,1,12,'#2b1b14');r(3,1,7,6,'#1d1d1d');r(4,2,5,4,'#8a6a48');r(5,3,3,2,'#1d1d1d')})};

// ---- build tray groups ----
export const GROUPS=[['Paths',['road','bridge','mpath','canal','bull']],['Homes',['house','manor']],['Gather',['woodcut','quarry','clay','well','mine']],['Food',['paddy','wheat','soy','greens','lotus','pepper','fishery','hunter','ranch']],['Farms',['tea','mulberry']],['Workshops',['mill','bunshop','saw','cartwright','smithy','papermill','printer','tilekiln','worm','silk','teawk','kiln','saltw','brew']],['Office',['archive','spyhall']],['Military',['bowyer','spearsmith','armourer','stable']],['Shops',['silkshop','chinashop','pharmacy','moneychg','inn']],['Trade',['market','shopf','nightmkt','yard','warehouse','wharf','port','boatyard','exchange']],['Civic',['pagoda','temple','clanhall','wuguan','garrison','escort','teahouse','jiulou','qinglou','den','academy']]];
