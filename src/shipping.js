// shipping.js: barges on the canals and rivers, junks on the sea.
// The boatyard turns out barges like the cartwright turns out carts; a seagoing junk is commissioned and takes months.
// A caravan can go by water to any town the water reaches: barges keep to canals, rivers and lakes and pay a toll
// at each lock of the Grand Canal; junks also sail the coast, fast with the monsoon and slow and stormy against it.
import {S,bus,log} from './state.js';
import {TOWNS} from './data.js';
import {rat,cheapest} from './realm.js';
import {total,takeGood,count} from './town.js';

export const BOAT={barge:{n:'Canal barge',cap:60,sea:false},junk:{n:'Seagoing junk',cap:120,sea:true}};
export const JUNK={planks:30,iron:6,cash:400,months:4};
export function fleet(){S.fleet=S.fleet||{barge:0,junk:0,lay:null};return S.fleet}
export const inUse=k=>(S.convoys||[]).filter(c=>c.boat==k).length;
export const free=k=>fleet()[k]-inUse(k);
// barges built at the boatyard go into the stores as goods; fold them into the fleet at the turn of the month
export function collect(){if(S.visiting)return;const n=total('barge');if(n>0&&takeGood('barge',n)){fleet().barge+=n;log(`${n} new barge${n>1?'s':''} slid off the boatyard ways.`)}
 const f=fleet();if(f.lay){f.lay.left--;if(f.lay.left<=0){f.lay=null;f.junk++;log('Your seagoing junk is launched: four masts of matting, watertight bulkheads and a stern rudder.');bus.emit('toast','A new junk is launched!')}}}
export function layJunk(){if(S.visiting)return'Go home first.';if(!count('boatyard'))return'You need a finished boatyard.';const f=fleet();if(f.lay)return'Your shipwrights are already building a junk.';
 if(S.coin<JUNK.cash)return`A junk costs ${JUNK.cash} cash.`;if(total('planks')<JUNK.planks||total('iron')<JUNK.iron)return`You need ${JUNK.planks} planks and ${JUNK.iron} iron in store.`;
 takeGood('planks',JUNK.planks);takeGood('iron',JUNK.iron);S.coin-=JUNK.cash;f.lay={left:JUNK.months};log('The keel of a seagoing junk is laid at your boatyard.');return`The keel is laid. The junk will be ready in ${JUNK.months} months.`}

// water travel: days per tile and danger per tile
const WT={C:.35,R:.45,L:.4,S:.3};
const isWater=c=>c&&(WT[c.t]!=null);
export function wcost(x,y,boat){const c=rat(x,y);if(!c)return 1;if(c.t=='T')return .3;if(c.t=='S'&&boat=='barge')return .9;return WT[c.t]||1}
export function wrisk(x,y,bad,boat){const c=rat(x,y);if(!c)return .003;if(c.t=='S')return (bad?.02:.003)*(boat=='barge'?2:1);if(c.t=='C')return .0015;return .003}
// monsoon: the northeast wind blows south from the 9th month to the 2nd, the southwest wind north from the 5th to the 8th
export function monsoon(goingSouth){const m=S.m;const ne=m>=8||m<=1,sw=m>=4&&m<=7;if(goingSouth)return ne?'with':sw?'against':'calm';return sw?'with':ne?'against':'calm'}
const MULT={with:.7,calm:1,against:1.8};
const home=()=>TOWNS.find(t=>t.home);
// barges may creep along the shore, one tile out from land
const coast=(x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const o=rat(x+dx,y+dy);if(o&&o.t!='S')return true}return false};
// a town is on the water if one of its tiles touches water
const wet=tw=>{for(let y=tw.y-1;y<=tw.y+2;y++)for(let x=tw.x-1;x<=tw.x+2;x++)if(isWater(rat(x,y)))return true;return false};
export function route(tw,boat){const h=home();if(!wet(h)||!wet(tw))return null;const sea=BOAT[boat].sea;
 const p=cheapest([h.x,h.y],[tw.x,tw.y],(c,x,y)=>{if(c.t=='T')return .3;if(!isWater(c))return 1e9;if(c.t=='S'&&!sea)return coast(x,y)?.9:1e9;return WT[c.t]});
 if(!p)return null;const path=p.slice(1);
 const canal=path.filter(([x,y])=>rat(x,y).t=='C').length,atSea=path.filter(([x,y])=>rat(x,y).t=='S').length;const locks=Math.ceil(canal/4);
 const wind=atSea?monsoon(tw.y>h.y):'calm';const mult=atSea?MULT[wind]:1;
 const days=Math.ceil(path.reduce((a,[x,y])=>a+wcost(x,y,boat)*(rat(x,y).t=='S'?mult:1),0));
 return{path,locks,toll:locks*12*2,atSea,wind,mult,days,boat}}
export function riskPct(r){let ok=1;for(const[x,y]of r.path)ok*=Math.pow(1-wrisk(x,y,r.wind=='against',r.boat),wcost(x,y,r.boat));return Math.round((1-ok)*100)}
export function html(esc){const f=fleet();let h='<h3>Boats</h3>'+`<div class="row"><span>Canal barges</span><span>${f.barge} (${free('barge')} in harbour)</span></div><div class="row"><span>Seagoing junks</span><span>${f.junk} (${free('junk')} in harbour)</span></div>`;
 h+='<p class="hint">Barges are built here from planks and logs and join your fleet at the turn of the month. Send caravans by water from the convoy form: a barge carries 60 loads, a junk 120.</p>';
 h+=f.lay?`<p>A junk is on the ways: ${f.lay.left} month${f.lay.left>1?'s':''} to launch.</p>`:`<p><button class="btn" data-act="junk">Lay down a seagoing junk (${JUNK.cash} cash, ${JUNK.planks} planks, ${JUNK.iron} iron)</button></p>`;return h}
