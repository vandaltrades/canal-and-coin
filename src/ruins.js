// ruins.js: old tombs, forts and treasuries of earlier dynasties scattered over the realm. You can see the ruins,
// but without a treasure map you would dig for years. Maps turn up when you clear lairs and wild hills.
import {S,bus,log} from './state.js';
import {P} from './geo.js';
import {rat,passable} from './realm.js';
import {grow} from './quests.js';
import {fight,ranks} from './game.js';
import {GN} from './data.js';

export const RUINS=[
 {id:'tangtomb',n:'Tomb of a Tang prince on Mount Mang',ll:[112.5,34.95],guard:90},
 {id:'suifort',n:'Ruined Sui canal fort',ll:[116.9,33.95],guard:50},
 {id:'silvermine',n:'Abandoned Tang silver mine in the Wuyi',ll:[117.6,26.9],guard:70},
 {id:'temple',n:'Sunken temple in the Tianmu hills',ll:[119.5,30.15],guard:40},
 {id:'shufort',n:'Shu-Han fort in the Daba hills',ll:[107.6,32.1],guard:80},
 {id:'mincave',n:'Treasury cave of the Min kings',ll:[118.8,26.4],guard:60},
 {id:'wutomb',n:'Tomb of a Wu king by the lake',ll:[119.9,31.45],guard:45}];
export const RELICS={
 ding:{n:'Bronze ding of the Western Zhou',d:'Scholars come from afar to see it. +2 influence a month.'},
 sword:{n:'Sword of a Tang general',d:'Valor +20.'},
 mirror:{n:'Tang bronze mirror of sea-beasts and grapes',d:'Charm +15.'},
 scroll:{n:'Lost calligraphy of Yan Zhenqing',d:"Learning +15 and the court's admiration."},
 seal:{n:'Jade seal of the Southern Tang',d:'Influence +30.'},
 chart:{n:'Chart of the southern seas',d:'Your carts and boats carry 10 more loads.'},
 armour:{n:'Gilt lamellar of a Shu general',d:'Valor +10, and your men fight harder. +5% strength.'}};
let placed=false;
// each ruin sits on the nearest open tile to its real place
export function ruinTiles(){if(!placed){for(const r of RUINS){const[fx,fy]=P(...r.ll);let best=null;for(let y=Math.floor(fy)-4;y<=fy+4;y++)for(let x=Math.floor(fx)-4;x<=fx+4;x++){const c=rat(x,y);if(!c||c.town||c.ring||c.ecity||c.lair||c.fort||c.road||c.realm||!passable(x,y))continue;const d=Math.hypot(x-fx,y-fy);if(!best||d<best[2])best=[x,y,d]}
  if(best){r.x=best[0];r.y=best[1];const c=rat(r.x,r.y);c.ruin=r.id}}placed=true}return RUINS.filter(r=>r.x!=null)}
export const maps=()=>(S.maps=S.maps||[]);
export const explored=id=>!!(S.ruins&&S.ruins[id]);
export function gainMap(where){ruinTiles();const left=RUINS.filter(r=>r.x!=null&&!explored(r.id)&&!maps().includes(r.id));if(!left.length)return'';const r=left[Math.floor(Math.random()*left.length)];maps().push(r.id);
 log(`Among the spoils ${where} you found a treasure map: ${r.n}.`);bus.emit('toast','Treasure map found: '+r.n);bus.emit('leads');return r.n}
export const ruinAt=(x,y)=>{ruinTiles();return RUINS.find(r=>r.x==x&&r.y==y)};

// arriving at a ruin
export function arrive(r){if(explored(r.id))return bus.emit('toast',r.n+': already emptied');if(!maps().includes(r.id))return bus.emit('toast',r.n+'. Without a map you would dig for years.');
 bus.emit('modal',`<h2>${r.n}</h2><p>The map's marks match the hills. Broken steps lead down into the dark. Your men light torches.</p><div class="btns"><button class="btn" data-fx="ruin0">Search the outer halls</button><button class="btn red" data-fx="ruin1">Break into the inner chamber</button></div><p class="hint">The inner chamber holds the real treasure, but tomb robbers or worse may be waiting (strength about ${r.guard}).</p>`);S.atRuin=r.id}
export function explore(deep){const r=RUINS.find(x=>x.id==S.atRuin);if(!r||explored(r.id))return;let t='';
 if(!deep){const c=200+Math.floor(Math.random()*300);S.coin+=c;t=`In the outer halls you find grave goods: bronze bells, lacquer boxes and coins worth ${c} cash. The inner door stays sealed.`}
 else{const f=fight({k:'bandit',str:r.guard,loot:100});if(!f.win){S.atRuin=null;return bus.emit('modal',`<h2>Driven out</h2><p>Tomb robbers were already inside. ${f.text}</p><button class="btn red" data-close>Retreat</button>`)}
  const left=Object.keys(RELICS).filter(k=>!(S.relics||[]).includes(k));const k=left[Math.floor(Math.random()*left.length)];const g=5+Math.floor(Math.random()*8);S.cargo.gold=(S.cargo.gold||0)+g;
  t=`You fight off the robbers lurking inside and open the inner chamber. ${g} loads of ${GN.gold.toLowerCase()} lie in the dust`;if(k){(S.relics=S.relics||[]).push(k);relic(k);t+=`, and in the coffin niche: <b>${RELICS[k].n}</b>. ${RELICS[k].d}`}else t+='.'}
 S.ruins=S.ruins||{};S.ruins[r.id]=1;S.maps=maps().filter(x=>x!=r.id);S.atRuin=null;S.qfame=(S.qfame||0)+5;grow('valor',4);log(r.n+' explored.');ranks();bus.emit('leads');
 bus.emit('modal',`<h2>${r.n}</h2><p>${t}</p><button class="btn red" data-close>Back to the road</button>`)}
function relic(k){if(k=='sword')grow('valor',20);if(k=='mirror')grow('charm',15);if(k=='scroll'){grow('learning',15);S.rep.court+=6}if(k=='seal')S.inf+=30;if(k=='armour')grow('valor',10)}
export const relicStr=()=>(S.relics||[]).includes('armour')?1.05:1;
export const relicCargo=()=>(S.relics||[]).includes('chart')?10:0;
export function monthly(){if((S.relics||[]).includes('ding'))S.inf+=2}

// broken walls, a toppled stele and a dark doorway
export function ruinTex(add){const c=document.createElement('canvas');c.width=40;c.height=36;const x=c.getContext('2d');const R=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 R(4,30,32,5,'rgba(0,0,0,.22)');R(6,14,8,18,'#8a8070');R(6,14,8,2,'#a8a090');R(9,10,4,4,'#8a8070');R(26,18,9,14,'#8a8070');R(26,18,9,2,'#a8a090');R(14,20,12,12,'#6e6658');R(17,23,6,9,'#1e1a16');R(14,20,12,2,'#a8a090');
 R(28,27,10,4,'#9a9282');R(2,28,6,3,'#9a9282');R(8,22,2,2,'#5a8a3a');R(30,22,3,2,'#5a8a3a');R(20,18,3,2,'#5a8a3a');add('sp_ruin',c)}
