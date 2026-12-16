// menu.js: title screen with an ink-wash landscape, animated hero cards, icon chips and a sorted build tray.
import {slotMeta,SLOTS,slotPrevMeta,backupMeta} from './state.js';
import {PEOPLE} from './chars.js';
import {vn} from './ground.js';
import {PATHS} from './data.js';

// ---- an ink-and-colour landscape in the manner of Song shanshui, painted in code ----
export function paintTitle(cv){const W=cv.width=480,H=cv.height=270,x=cv.getContext('2d'),img=x.createImageData(W,H),d=img.data;
 const set=(i,c,a=1)=>{d[i]=d[i]*(1-a)+c[0]*a;d[i+1]=d[i+1]*(1-a)+c[1]*a;d[i+2]=d[i+2]*(1-a)+c[2]*a;d[i+3]=255};
 for(let y=0;y<H;y++)for(let i=0;i<W;i++){const t=y/H,k=(y*W+i)*4;set(k,[244-t*30,228-t*20,196-t*6]);if(vn(i,y,30,3)>.62&&y<120)set(k,[250,240,220],.35)}
 // sun
 for(let y=0;y<H;y++)for(let i=0;i<W;i++){const r=Math.hypot(i-360,y-70);if(r<22)set((y*W+i)*4,[200,70,50],r<20?.9:.4)}
 // mountain ranges, far to near, each a ridge line from noise; tops darker like ink, bases lost in mist
 const ranges=[[110,60,'#9fb0b0',.55,7,26],[150,70,'#7b9090',.7,11,22],[185,80,'#56706a',.82,17,18],[215,60,'#3f5550',.92,23,14]];
 for(const[base,amp,col,al,seed,sc]of ranges){const c=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
  for(let i=0;i<W;i++){const top=base-amp*(vn(i,0,sc*3,seed)*.7+vn(i,0,sc,seed+1)*.3)-(seed==11&&i>60&&i<140?40*Math.sin((i-60)/80*Math.PI):0);
   for(let y=Math.max(0,Math.floor(top));y<H;y++){const depth=(y-top)/(H-top),k=(y*W+i)*4;const ink=y-top<3?1.25:1;let a=al*(1-Math.min(1,depth*1.8))*ink;
    if(vn(i,y,6,seed+5)>.6&&y-top<20)a*=1.15;set(k,c.map(v=>v*(y-top<3?.7:1)),Math.min(1,a));}
   if(seed==23&&i%9==0&&vn(i,1,10,40)>.45){// pines on the near ridge
    const ty=Math.floor(top);for(let j=0;j<8;j++){const w=Math.max(1,4-Math.floor(j/2));for(let q=-w;q<=w;q++){const kk=((ty-j)*W+i+q)*4;if(ty-j>0&&i+q>=0&&i+q<W)set(kk,[40,60,48],.95)}}}}}
 // mist band and river
 for(let y=200;y<H;y++)for(let i=0;i<W;i++){const k=(y*W+i)*4;const mist=Math.max(0,1-Math.abs(y-212)/14);if(mist)set(k,[240,232,214],mist*.7);
  const rv=232+12*Math.sin(i/70);if(y>rv){set(k,[120,150,160],.85);if((i*7+y*13)%19==0)set(k,[220,236,240],.8)}}
 x.putImageData(img,0,0);
 // pagoda on the second ridge
 x.fillStyle='#3a4a46';const px=96,py=78;for(let s=0;s<7;s++){const w=10-s;x.fillRect(px-w/2,py-s*7,w,5);x.fillRect(px-w/2-3,py-s*7-2,w+6,2)}x.fillRect(px-1,py-55,2,8);
 // sampan
 x.fillStyle='#3a2a20';x.fillRect(300,240,40,4);x.fillRect(296,238,6,3);x.fillRect(338,238,6,3);x.fillStyle='#c9a860';x.fillRect(312,232,16,8);x.fillStyle='#3a2a20';x.fillRect(336,226,1,16);
 // geese
 x.fillStyle='#3a3a3a';for(let g=0;g<6;g++){const gx=250+g*10,gy=50+Math.abs(g-2)*5;x.fillRect(gx,gy,3,1);x.fillRect(gx+4,gy,3,1);x.fillRect(gx+3,gy+1,1,1)}
 // seal stamp
 x.fillStyle='#b8342a';x.fillRect(22,22,22,22);x.fillStyle='#f4e8d0';x.fillRect(26,26,6,2);x.fillRect(26,30,6,2);x.fillRect(34,26,6,6);x.fillRect(26,34,14,2);x.fillRect(32,36,2,4);
 return cv}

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
export function titleHTML(save){return`<div class="title"><canvas id="ttl"></canvas><div class="tt-ver">Version ${__VERSION__}</div><div class="tt-in">
 <h1>Canal and Coin<span>運河與錢</span></h1><p class="tt-sub">1120, the Xuanhe years. Emperor Huizong rules from Kaifeng. Beyond the Liao frontier the Jurchen Jin are rising. You arrive in Qingshui, a river town by the sea. Choose who you are. Every path can end on the Dragon Throne.</p>
 ${save?`<div class="tt-save"><span>Welcome back, ${save.path=='wen'?'governor':save.path=='wu'?'commander':'merchant'}. It is ${save.y}.</span><button class="btn red" data-continue>Continue</button></div>`:''}
 <details class="tt-load"><summary>Load a saved game</summary>${slotsHTML(false)}</details>
 <div class="pick">${Object.entries(PATHS).map(([k,v])=>`<button class="pc" data-path="${k}"><div class="pc-art"><img data-anim="${{wen:'hero_wen0',wu:'hero_wu0'}[k]||'hero_'+k}" alt=""></div><b>${v.n}<em>${CN[k]}</em></b><span>${v.p}</span><ul>${PERKS[k].map(t=>`<li>${t}</li>`).join('')}</ul><small>${v.bonus}</small></button>`).join('')}</div></div></div>`}
// cycle the walk frames on the hero cards
let animT=null;const urls={};
export function startTitle(){const cv=document.getElementById('ttl');if(cv)paintTitle(cv);clearInterval(animT);let f=0;
 const imgs=[...document.querySelectorAll('img[data-anim]')];const get=(n,k)=>{if(urls[n+k])return urls[n+k];const T=window.game&&window.game.textures,t='c_'+n+'_'+k;// v1.45: the game's own (supplied-art) frames
 if(!T||!T.exists(t))return(PEOPLE[n]||{})[k]?PEOPLE[n][k].toDataURL():'';return urls[n+k]=T.get(t).getSourceImage().toDataURL()};
 const tick=()=>{f++;for(const im of imgs){if(!im.isConnected){clearInterval(animT);return}const n=im.dataset.anim,hov=im.closest('.pc').matches(':hover');im.src=get(n,hov?'side'+(f%4):(Math.floor(f/8)%2?'down'+(f%4):'downi'))}};tick();animT=setInterval(tick,140)}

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
