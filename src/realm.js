import * as AU from './audio.js';
import * as PA from './pacts.js';
import * as FA from './factions.js';
// realm.js: the Song realm map of 1120, travel, warbands and beasts, and what you can do in each town
import {lv} from './quests.js';
import {S,log,bus,save} from './state.js';
import {RW,RH,TOWNS,LAIRS,BASE,PATHS,GN,qty} from './data.js';
import * as GEO from './geo.js';
import {ECITIES} from './ecities.js';
import * as MK from './market.js';
import {vn} from './ground.js';
import {rnd} from './art.js';
import {addGood,takeGood,totals} from './town.js';
import {strength,fight,cargoCap,cargoUsed,tnow,partyCap,armyOpen,ranks} from './game.js';

export const RT=[];
const A=(x,y)=>RT[y*RW+x];
export const rat=(x,y)=>x>=0&&y>=0&&x<RW&&y<RH?RT[y*RW+x]:null;
function line(pts,ty){for(let i=0;i<pts.length-1;i++){let[x0,y0]=pts[i];const[x1,y1]=pts[i+1];const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));let px=x0,py=y0;for(let k=0;k<=n;k++){const x=Math.round(x0+(x1-x0)*k/n),y=Math.round(y0+(y1-y0)*k/n);if(x!=px&&y!=py){const c=rat(x,py);if(c&&c.t!='S')c.t=ty}const c=rat(x,y);if(c&&c.t!='S')c.t=ty;px=x;py=y}}}
// the 1120 realm, laid out from geo.js: sea and coast, neighbour states, mountain ranges, rivers, canals, lakes, then towns and roads
const inPoly=(px,py,poly)=>{let ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if((yi>py)!=(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)ins=!ins}return ins};
const segD=(px,py,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
const tp=pts=>pts.map(([lo,la])=>GEO.P(lo,la));
export function genRealm(){RT.length=0;const g=rnd(20240);for(let i=0;i<RW*RH;i++)RT.push({t:'P',v:Math.floor(g()*4),reg:0});
 // Resolve the two half-cell ties where 2x2 gates otherwise share a tile.
 TOWNS.find(t=>t.id==='wuzhen').y=Math.floor(GEO.ty(30.74))-1;
 TOWNS.find(t=>t.id==='daizhou').x=Math.ceil(GEO.tx(112.86))-1;
 const sea=tp(GEO.SEA),isles=GEO.ISLES.map(i=>({p:tp(i.pts),realm:i.realm})),xia=tp(GEO.XIA);
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=A(x,y),px=x+.5,py=y+.5,lon=GEO.lonAt(px),lat=GEO.latAt(py);
  if(inPoly(px,py,sea)){c.t='S';for(const i of isles)if(inPoly(px,py,i.p)){c.t='P';c.realm=i.realm}continue}
  // neighbour lands keep real terrain (steppe 'N' where it is dry), marked with whose they are
  if(inPoly(px,py,xia)){c.t=lat>39.6||lon<103?'N':'P';c.realm='xia'}else if(GEO.JINLAND(lon,lat)){c.realm='jin'}else if(GEO.STEPPE(lon,lat)){c.t='N';c.realm='liao'}else if(GEO.LIAOLAND(lon,lat)){c.realm='liao'}else if(GEO.DALI(lon,lat)){c.t='N';c.realm='dali'}else if(GEO.TUBO(lon,lat)){c.t=g()<.5?'m':'H';c.realm='tubo'}}
 // mountains: a wild band along each range with impassable peaks along the spine, broken by passes
 for(const r of GEO.RANGES){const pts=tp(r);for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=A(x,y);if(c.t=='S'||c.realm=='dali')continue;let d=1e9;for(let i=0;i<pts.length-1;i++)d=Math.min(d,segD(x+.5,y+.5,pts[i],pts[i+1]));
   const n=vn(x*9,y*9,30,5);d+=(n-.5)*1.4;if(d<.75&&n>.42)c.t='M';else if(d<2&&c.t!='M')c.t='m'}}
 for(const[lo,la,rad]of GEO.HILLS){const[cx,cy]=GEO.P(lo,la),rr=rad*GEO.KX;for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=A(x,y);if(c.t=='P'&&Math.hypot(x+.5-cx,y+.5-cy)+g()*1.2<rr)c.t='H'}}
 // woods: thick in the warm south, thin on the dry northern plain; rolling hills on the edges of ranges
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=A(x,y);if(c.t!='P')continue;const n=vn(x*7,y*7,40,11),lat=GEO.latAt(y+.5),near=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const o=rat(x+dx,y+dy);return o&&(o.t=='m'||o.t=='M')});
  if(n>(lat<30?.52:lat<33?.64:.78))c.t='F';else if(near&&g()<.45)c.t=g()<.5?'F':'H'}
 for(const r of GEO.RIVERS)line(tp(r).map(([x,y])=>[Math.floor(x),Math.floor(y)]),'R');
 for(const r of GEO.CANALS)line(tp(r).map(([x,y])=>[Math.floor(x),Math.floor(y)]),'C');
 for(const[lo,la,rx,ry]of GEO.LAKES){const[cx,cy]=GEO.P(lo,la),ax=rx*GEO.KX+.5,ay=ry*GEO.KY+.5;for(let y=0;y<RH;y++)for(let x=0;x<RW;x++)if(((x+.5-cx)/ax)**2+((y+.5-cy)/ay)**2<=1&&A(x,y).t!='S')A(x,y).t='L'}
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=A(x,y);if((c.t=='P'||c.t=='f'||c.t=='H')&&!c.realm&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const o=rat(x+dx,y+dy);return o&&o.t=='S'}))c.t='B'}
 for(const tw of TOWNS)for(let y=tw.y-3;y<tw.y+5;y++)for(let x=tw.x-3;x<tw.x+5;x++){const c=rat(x,y);if(c&&(c.t=='P'||c.t=='F')&&!c.realm&&g()<.5)c.t='f'}
 // wild regions: highland round each lair stays dangerous until you clear the lair
 for(const L of LAIRS)for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){const c=A(x,y);if(c.t=='m'&&Math.hypot(x-L.x,y-L.y)<5&&!c.reg)c.reg=L.reg}
 for(const tw of TOWNS)for(let y=tw.y;y<tw.y+2;y++)for(let x=tw.x;x<tw.x+2;x++){const c=A(x,y);c.t='T';c.town=tw.id;delete c.realm}
 // v1.07 placement checks (Alvin: Black Pine Pass sat inside Tea Cliff): every settlement keeps its 2x2 footprint plus a
 // one-tile ring for its gate clear; lairs that fall on a footprint, a ring or another lair move to the nearest open tile.
 for(const o of[...TOWNS,...ECITIES])for(let y=o.y-1;y<o.y+3;y++)for(let x=o.x-1;x<o.x+3;x++){const c=rat(x,y);if(c&&!c.town&&!(x>=o.x&&x<o.x+2&&y>=o.y&&y<o.y+2))c.ring=1}
 const inFoot=(x,y)=>[...TOWNS,...ECITIES].some(o=>x>=o.x&&x<o.x+2&&y>=o.y&&y<o.y+2);const lairAt=new Set();
 for(const L of LAIRS){if(L.x0==null){L.x0=L.x;L.y0=L.y}const bad=(x,y)=>{const c=rat(x,y);return!c||c.ring||c.town||inFoot(x,y)||lairAt.has(x+','+y)||['S','L','R','C','M'].includes(c.t)||c.road};
  if(bad(L.x0,L.y0)){let best=null;for(let r=1;r<8&&!best;r++)for(let y=L.y0-r;y<=L.y0+r;y++)for(let x=L.x0-r;x<=L.x0+r;x++){if(bad(x,y))continue;const d=Math.hypot(x-L.x0,y-L.y0)+(rat(x,y).t=='m'?0:.3);if(!best||d<best[2])best=[x,y,d]}if(best){L.x=best[0];L.y=best[1]}}else{L.x=L.x0;L.y=L.y0}
  lairAt.add(L.x+','+L.y);const c=A(L.x,L.y);c.t='m';c.lair=L.id;delete c.realm}
 // roads: a spanning tree of the cheapest links between towns, plus each town's nearest neighbour; river crossings become bridges
 const cost=c=>c.t=='T'?1:c.road?.3:c.t=='M'||c.t=='S'||c.t=='L'||c.realm?1e9:(c.t=='R'||c.t=='C')?8:c.t=='m'?14:(c.t=='F'||c.t=='H')?3:1;
 const dd=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),links=new Set(),key=(a,b)=>[a.id,b.id].sort().join('|');
 const inT=[TOWNS[0]];while(inT.length<TOWNS.length){let best=null;for(const a of inT)for(const b of TOWNS)if(!inT.includes(b)&&(!best||dd(a,b)<best[2]))best=[a,b,dd(a,b)];links.add(key(best[0],best[1]));inT.push(best[1])}
 for(const a of TOWNS){const b=TOWNS.filter(t=>t!=a).sort((p,q)=>dd(a,p)-dd(a,q))[0];links.add(key(a,b))}
 const T=id=>TOWNS.find(t=>t.id==id);
 // Keep freight routes between the capital and the regional seats connected.
 for(const [a,b] of [['kaifeng','daming'],['kaifeng','luoyang'],['kaifeng','yangzhou'],['daming','xiongzhou'],['yangzhou','suzhou'],['suzhou','linan']])links.add(key(T(a),T(b)));
 for(const l of links){const[ta,tb]=l.split('|').map(T);const path=cheapest([ta.x,ta.y],[tb.x,tb.y],cost);if(path)for(const[x,y]of path){const c=A(x,y);if(c.t!='T')c.road=1}}
 // foreign cities: their own tiles, and a road from each to the nearest town or city already on the network (through their own lands)
 for(const e of ECITIES)for(let y=e.y;y<e.y+2;y++)for(let x=e.x;x<e.x+2;x++){const c=A(x,y);c.ecity=e.id;c.t='P'}
 const fcost=c=>c.ecity||c.t=='T'?1:c.road?.3:c.t=='M'||c.t=='S'||c.t=='L'||c.realm=='dali'||c.realm=='tubo'?1e9:(c.t=='R'||c.t=='C')?8:c.t=='m'?10:(c.t=='F'||c.t=='H')?3:1;
 const net=[...TOWNS];for(const e of [...ECITIES].sort((a,b)=>b.y-a.y)){const near=net.filter(o=>o!==e).sort((p,q)=>Math.hypot(e.x-p.x,e.y-p.y)-Math.hypot(e.x-q.x,e.y-q.y))[0];
  const path=near&&cheapest([e.x,e.y],[near.x,near.y],fcost);if(path)for(const[x,y]of path){const c=A(x,y);if(c.t!='T'&&!c.ecity)c.road=1}net.push(e)}
 // the hero sets out from a road tile beside each town
 for(const tw of TOWNS)tw.gate=gateOf(tw)
 // v1.07: every lair gets a hill trail from the nearest road, so a dangerous highland always has a way in (the trail
 // is walkable; the rest of the highland stays closed until the lair is cleared). Rivers on the way get a ford.
 const tcost=c=>c.road||c.t=='T'?1:c.t=='M'||c.t=='S'||c.t=='L'||c.realm=='dali'||c.realm=='tubo'||c.realm=='xia'?1e9:(c.t=='R'||c.t=='C')?6:c.t=='m'?2:1;
 for(const L of LAIRS){let best=null;for(let r=1;r<14&&!best;r++)for(let y=L.y-r;y<=L.y+r;y++)for(let x=L.x-r;x<=L.x+r;x++){const c=rat(x,y);if(c&&c.road&&!c.ecity){const d=Math.hypot(x-L.x,y-L.y);if(!best||d<best[2])best=[x,y,d]}}
  if(!best)continue;const path=cheapest([best[0],best[1]],[L.x,L.y],tcost);if(path)for(const[x,y]of path){const c=A(x,y);if(c.lair||c.road||c.town)continue;if(c.t=='R'||c.t=='C')c.road=1;else c.trail=1}}}
export function gateOf(tw){let best=null;for(let y=tw.y-1;y<=tw.y+2;y++)for(let x=tw.x-1;x<=tw.x+2;x++){const c=rat(x,y);if(!c||c.t=='T'||!passable(x,y))continue;const s=(c.road?0:5)+(y==tw.y+2?0:1);if(!best||s<best[2])best=[x,y,s]}return best?[best[0],best[1]]:[tw.x,tw.y+2]}
export function cheapest(a,b,costf){const N=RW*RH,dist=new Float64Array(N).fill(1e18),prev=new Int32Array(N).fill(-1),k0=a[1]*RW+a[0],goal=b[1]*RW+b[0];dist[k0]=0;
 const h=[[0,k0]];const push=e=>{h.push(e);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
 const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m==i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top};
 while(h.length){const[dk,k]=pop();if(dk>dist[k])continue;if(k==goal)break;const x=k%RW,y=(k/RW)|0;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const c=rat(x+dx,y+dy);if(!c)continue;const nk=(y+dy)*RW+x+dx;const nd=dist[k]+(nk==goal?1:costf(c,x+dx,y+dy));if(nd<dist[nk]&&nd<1e8){dist[nk]=nd;prev[nk]=k;push([nd,nk])}}}
 if(dist[goal]>=1e8)return null;const p=[];for(let k=goal;k!=-1;k=prev[k])p.push([k%RW,(k/RW)|0]);return p.reverse()}

export const cleared=reg=>!reg||(S.lairs||{})[LAIRS.find(l=>l.reg==reg).id];
// an army of 20 or more may cross into Western Xia to make war (Alvin); enemy city tiles can always be reached
export const armed=()=>{const p=S.party||{};return(p.yamen||0)+(p.army||0)+(p.merc||0)+(p.biaoju||0)+(p.priv||0)+Object.values(S.troops||{}).reduce((a,b)=>a+b,0)};
// foreign lands (v0.95): the crumbling Liao is open; the Jin let travellers through while the Alliance at Sea holds;
// the Xia border is shut unless you lead 20 fighting men; Dali and the Tibetan highlands stay closed
export const realmOpen=r=>!r||r=='liao'||r=='jin'&&!((S.war||{}).jin>(S.y*12+S.m))&&!S.inv||r=='xia'&&armed()>=20&&(S.path=='wu'||S.path=='fu');
// someone already inside a closed land may always take the road back out
const heroIn=r=>{const h=rat(Math.round(S.hero.rx),Math.round(S.hero.ry));return h&&(h.realm==r||h.ecity&&ECITIES.find(e=>e.id==h.ecity).st==(r=='xia'?'xia':'north'))};
export function passable(x,y){const c=rat(x,y);if(!c)return false;if(c.t=='T'||c.ecity)return true;if(c.realm&&!realmOpen(c.realm)&&!(c.road&&heroIn(c.realm)))return false;if(c.road)return true;if(c.t=='S'||c.t=='L'||c.t=='R'||c.t=='C')return false;if(c.t=='m'&&!cleared(c.reg)&&!c.lair&&!c.trail)return false;return true}
export function blockedWhy(x,y){const c=rat(x,y);if(!c)return'';if(c.ecity)return'';if(c.realm&&!realmOpen(c.realm))return{xia:armed()>=20&&(S.path=='wu'||S.path=='fu')?'Western Xia: enemy land':'Western Xia: the border is closed. Lead 20 fighting men to cross',dali:'Kingdom of Dali',liao:'Liao lands',jin:realmOpen('jin')?'Jin lands':'Jin lands: closed by war',tubo:'Tibetan highlands of the Qingtang tribes',liuqiu:'Liuqiu, across the strait'}[c.realm];if(c.t=='m'&&!cleared(c.reg))return'Wild highlands: clear the lair nearby to open them';if(c.t=='R'||c.t=='C')return'Find a bridge';if(c.t=='S'||c.t=='L')return'Water';return''}
export function realmPath(a,b){const g=rat(b[0],b[1]);if(!g||!(passable(b[0],b[1])||g.lair))return null;if(a[0]==b[0]&&a[1]==b[1])return[];
 const p=cheapest(a,b,(c,x,y)=>passable(x,y)?dayCost(x,y):1e9);return p?p.slice(1):null}
// the hero on the road
export const hero={path:[],k:0,fx:0,fy:0,goal:null,held:0};
// v1.16 (Alvin: routes stalled half way with no word why): every journey remembers where it is going. A stop on the
// way that opens nothing (a cleared lair, a quiet lead) carries straight on; a stop that opens a fight or an event
// holds the route, and a "Continue" bar takes you on once it is dealt with. A click on water or peaks walks you to
// the nearest spot you can reach and says why.
let modalUp=()=>false;export const setModalCheck=f=>{modalUp=f};
const at=(x,y)=>Math.round(S.hero.rx)==x&&Math.round(S.hero.ry)==y;
export function nearestReachable(gx,gy,r=5){const from=[Math.round(S.hero.rx),Math.round(S.hero.ry)];const c=[];for(let y=gy-r;y<=gy+r;y++)for(let x=gx-r;x<=gx+r;x++)if(passable(x,y)&&!(x==gx&&y==gy))c.push([Math.hypot(x-gx,y-gy),x,y]);c.sort((a,b)=>a[0]-b[0]);
 for(const[,x,y]of c.slice(0,24)){const p=realmPath(from,[x,y]);if(p)return[x,y,p]}return null}
export function travelTo(gx,gy,want,name){const from=[Math.round(S.hero.rx),Math.round(S.hero.ry)];let p=realmPath(from,[gx,gy]),note='';
 if(!p){const why=blockedWhy(gx,gy)||'No way there from here';const nb=want?null:nearestReachable(gx,gy);if(!nb)return{err:why};note=(why=='Find a bridge'?'No bridge here: rivers are crossed only at bridges and fords':why)+'. Walking to the nearest spot you can reach.';gx=nb[0];gy=nb[1];p=nb[2]}
 if(!p.length&&want)p=[[gx,gy]];hero.path=p;hero.k=0;hero.want=want||null;hero.goal=p.length?{x:gx,y:gy,want:want||null,n:name||''}:null;hero.held=0;hero.nudge=0;return{path:p,x:gx,y:gy,note}}
export function resume(){const g=hero.goal;if(!g)return'';if(at(g.x,g.y)){hero.goal=null;hero.held=0;return''}const p=realmPath([Math.round(S.hero.rx),Math.round(S.hero.ry)],[g.x,g.y]);
 if(!p){const why=blockedWhy(g.x,g.y)||'the way is blocked';hero.held=1;return'Cannot go on to '+(g.n||'your destination')+': '+why}hero.path=p.length?p:[[g.x,g.y]];hero.k=0;hero.want=g.want;hero.held=0;hero.nudge=0;return''}
export function cancelRoute(){hero.goal=null;hero.held=0;hero.path=[];hero.want=null}
// called after anything that cleared the path this frame: hold the route if a window opened, carry on if not
export function afterStop(){const g=hero.goal;if(!g||hero.path.length||hero.nudge)return'';if(at(g.x,g.y)){hero.goal=null;hero.held=0;return''}if(modalUp()){hero.held=1;return''}if(hero.held)return'';return resume()}
export function heroTown(){const c=rat(Math.round(S.hero.rx),Math.round(S.hero.ry));return c&&c.town?TOWNS.find(t=>t.id==c.town):null}
// travel is turn-based: the calendar only moves while you are on the road, by the days each tile takes
// one tile is about 25 km: half a day on a road, a day across open country, two in woods and hills
export const dayCost=(x,y)=>{const c=rat(x,y);if(!c)return 1;if(c.road||c.t=='T')return .5;if(c.t=='F'||c.t=='H'||c.t=='m')return 2;if(c.t=='M')return 4;return 1};// v1.24 (Alvin): the hero and armies climb the peaks, two to four times slower
export const pathDays=p=>Math.ceil(p.reduce((a,[x,y])=>a+dayCost(x,y),0));
export function walk(dt){if(!hero.path.length)return 0;const c=rat(S.hero.rx,S.hero.ry);const[tx,ty]=hero.path[0];const tc=rat(tx,ty);const spd=(c&&c.road?5:tc&&tc.t=='M'?1.3:3)*dt;const days=spd*dayCost(tx,ty);hero.k+=spd;hero.dir=tx<S.hero.rx?-1:tx>S.hero.rx?1:hero.dir;
 if(hero.k>=1){hero.k=0;S.hero.rx=tx;S.hero.ry=ty;hero.path.shift();const n=rat(tx,ty);const want=hero.path.length?null:hero.want;if(!hero.path.length)hero.want=null;const ld=(S.leads||[]).find(l=>l.kind!='market'&&l.x==tx&&l.y==ty);if(want=='town'&&n.town){bus.emit('arrive',TOWNS.find(t=>t.id==n.town))}else if(want=='ecity'&&n.ecity){bus.emit('ecity',n.ecity)}else if(want=='site'&&n.site){bus.emit('site',n.site-1)}else if(want=='ruin'&&n.ruin){bus.emit('ruin',n.ruin)}else if(want=='fort'&&n.fort){hero.path=[];bus.emit('fort')}else if(ld&&(!hero.path.length||ld.kind!='und'||(hero.goal&&hero.goal.x==tx&&hero.goal.y==ty))){hero.path=[];bus.emit('lead',ld)}else if(n.lair&&!(S.lairs||{})[n.lair]){hero.path=[];bus.emit('lair',LAIRS.find(l=>l.id==n.lair))}else if(n.fort&&!hero.path.length){bus.emit('fort')}else if(n.site&&!hero.path.length){bus.emit('site',n.site-1)}else if(n.ruin&&!hero.path.length){bus.emit('ruin',n.ruin)}else if(n.rpl&&!hero.path.length){bus.emit('rpl',n.rpl)}else if(n.town&&!hero.path.length){bus.emit('arrive',TOWNS.find(t=>t.id==n.town))}else if(n.ecity&&!hero.path.length){bus.emit('ecity',n.ecity)}if(!hero.path.length){const m=afterStop();if(m)bus.emit('toast',m)}}return days}
export function heroPos(){if(!hero.path.length)return[S.hero.rx,S.hero.ry];const[tx,ty]=hero.path[0];return[S.hero.rx+(tx-S.hero.rx)*hero.k,S.hero.ry+(ty-S.hero.ry)*hero.k]}

// roaming dangers: Jin riders in the north, bandits on the roads, beasts near the wilds
export const bands=[];let spawnT=0,graceT=0;
export function grace(t=6){graceT=t}
export function bandsUpdate(dt){spawnT-=dt;graceT-=dt;if(spawnT<=0){spawnT=3;
  const wantJin=S.jin>35?Math.min(4,1+Math.floor((S.jin-35)/20)):0,wantB=S.truce>0?0:S.rep.outlaw<30?3:2,wantA=8;
  const n=k=>bands.filter(b=>b.k==k).length,nA=()=>bands.filter(b=>['wolf','tiger','boar','bear'].includes(b.k)).length;const spot=f=>{for(let i=0;i<50;i++){const x=Math.floor(Math.random()*RW),y=Math.floor(Math.random()*RH);if(passable(x,y)&&!rat(x,y).town&&f(x,y)&&Math.hypot(x-S.hero.rx,y-S.hero.ry)>8)return[x,y]}return null};
  // Jin raiders north of the old frontier once the threat rises (v0.95: on the larger map, by latitude)
  const Y=GEO.ty,X=GEO.tx;
  if(n('jin')<wantJin){const s=spot((x,y)=>y<Y(39.6)&&x>X(112));if(s)bands.push({k:'jin',x:s[0],y:s[1],tx:s[0],ty:s[1],t:0,str:50+S.inv*25+(S.y-1120)*5,area:(y,x)=>y<Y(S.jin>70?33.8:37)&&x>X(110)})}
  if(n('xia')<2){const s=spot((x,y)=>x<X(109.7)&&x>X(103)&&y>Y(36.4)&&y<Y(31.2)&&!rat(x,y).realm);if(s)bands.push({k:'xia',x:s[0],y:s[1],tx:s[0],ty:s[1],t:0,str:40+(S.y-1120)*4,area:(y,x)=>x<X(110.2)&&x>X(102.5)&&y>Y(36.9)&&y<Y(30.7)})}
  // peaceful border patrols (v0.95): Jin riders in their own and the Liao lands, Tangut horsemen in the Xia. Meeting one is a parley, not a battle
  if(n('jinp')<3+Math.min(3,S.y-1120)){const s=spot((x,y)=>{const c=rat(x,y);return c.realm=='jin'||c.realm=='liao'&&y<Y(40.2)});if(s)bands.push({k:'jinp',x:s[0],y:s[1],tx:s[0],ty:s[1],t:0,str:40,area:(y,x)=>{const c=rat(x,y);return c&&(c.realm=='jin'||c.realm=='liao')}})}
  if(n('xiap')<3){const s=spot((x,y)=>rat(x,y).realm=='xia');if(s)bands.push({k:'xiap',x:s[0],y:s[1],tx:s[0],ty:s[1],t:0,str:40,area:(y,x)=>{const c=rat(x,y);return c&&c.realm=='xia'}})}
  if(n('bandit')<wantB+openLairs()){// bandits haunt the roads under the mountains and around camps nobody has broken
   const s=spot((x,y)=>y>Y(36.9)&&!rat(x,y).realm&&nearHills(x,y)&&(rat(x,y).road||Math.random()<.4));if(s){const cx=s[0],cy=s[1];bands.push({k:'bandit',x:cx,y:cy,tx:cx,ty:cy,t:0,cx,cy,str:20+Math.floor(Math.random()*25)+(S.y-1120)*3,area:(y,x)=>y>Y(36.9)&&Math.hypot(x-cx,y-cy)<6})}}
  if(nA()<wantA){const s=spot((x,y)=>{const c=rat(x,y);return !c.realm&&(c.t=='F'||c.t=='H'||c.t=='m')});if(s){const r=Math.random(),k=r<.35?'wolf':r<.55?'tiger':r<.75?'boar':'bear';const cx=s[0],cy=s[1];bands.push({k,x:cx,y:cy,tx:cx,ty:cy,t:0,pack:k=='wolf'?3:k=='boar'?2:1,str:{wolf:18,tiger:30,boar:14,bear:28}[k]+Math.floor(Math.random()*14),area:(y,x)=>y>Y(38.4)&&Math.hypot(x-cx,y-cy)<7})}}}
 const[hx,hy]=heroPos();
 for(const b of bands){b.t+=dt*(['jin','xia','jinp','xiap'].includes(b.k)?1.6:1.1);if(b.t>=1){b.t=0;b.x=b.tx;b.y=b.ty;let opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>passable(b.x+dx,b.y+dy)&&!rat(b.x+dx,b.y+dy).town&&b.area(b.y+dy,b.x+dx));
   const chase=Math.hypot(hx-b.x,hy-b.y)<6&&b.k!='wolf';if(chase&&opts.length){opts.sort((p,q)=>Math.hypot(b.x+p[0]-hx,b.y+p[1]-hy)-Math.hypot(b.x+q[0]-hx,b.y+q[1]-hy));opts=[opts[0]]}
   if(opts.length){const[dx,dy]=opts[Math.floor(Math.random()*opts.length)];b.tx=b.x+dx;b.ty=b.y+dy;b.dir=dx<0?-1:dx>0?1:b.dir}}
  const bx=b.x+(b.tx-b.x)*b.t,by=b.y+(b.ty-b.y)*b.t;if(graceT<=0&&Math.hypot(bx-hx,by-hy)<.7){graceT=4;hero.path=[];bus.emit('encounter',b);break}}}
const nearHills=(x,y)=>{for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const c=rat(x+dx,y+dy);if(c&&(c.t=='M'||c.t=='m'||c.t=='H'))return true}return false};
const openLairs=()=>Math.min(3,Math.floor(LAIRS.filter(L=>!(S.lairs||{})[L.id]).length/2));
export const bandList=()=>bands;
export function removeBand(b){const i=bands.indexOf(b);if(i>=0)bands.splice(i,1);graceT=4}
export const ENEMY={jin:'Jin riders',xia:'Western Xia raiders',bandit:'Bandits',wolf:'A wolf pack',tiger:'A man-eating tiger',boar:'Wild boars',bear:'A moon bear'};

// trade and deeds in towns
export function priceAt(tw,g){let m=1;if(tw.pro&&tw.pro.includes(g))m=.85;else if(tw.dem&&tw.dem.includes(g))m=1.25;/* v1.18 (playtest): was .6 / 1.6, a first trip tripled the merchant's money */else if(tw.cap)m=1.25;if(S.tips&&S.tips[tw.id+':'+g]>=S.y*12+S.m)m*=1.7;if(S.slump&&S.slump[tw.id+':'+g]>=S.y*12+S.m)m*=.7;m*=MK.mult(tw.id,g)*FA.priceMult(tw.id)*TS.scarce(tw,g);return Math.max(1,Math.round(BASE[g]*m*(1+.12*Math.sin(tnow()/2+tw.x))*(1+(50-S.rep.merch)/300)))}
import * as VE from './venture.js';
import * as TS from './townstock.js';
export function trade(tw,g,buy,n=5){if(!PA.has(tw.id))return'You need a trade contract with this town first.';if(!PA.allows(tw.id,g))return'Your contract here does not cover '+GN[g].toLowerCase()+'.';if(buy){const have=TS.stock(tw,g);if(have<=0)return`${tw.n} has no ${GN[g].toLowerCase()} to sell.`;if(n>have)return`${tw.n} only has ${qty(have,g)} in stock.`;const pr=priceAt(tw,g)*n;if(S.coin<pr)return'Not enough cash';if(cargoUsed()+n>cargoCap())return'Your carts are full. Build more at a cartwright (planks and a horse).';S.coin-=pr;AU.SFX.coin();S.cargo[g]=(S.cargo[g]||0)+n;TS.take(tw,g,n);MK.impact(tw.id,g,n);VE.onBuy(g,n,pr)}
 else{if((S.cargo[g]||0)<n)return'You are not carrying that much';const rm=TS.room(tw,g);if(rm<=0)return`${tw.n} has all the ${GN[g].toLowerCase()} it can use.`;if(n>rm)return`${tw.n} will only take ${rm} more ${GN[g].toLowerCase()}.`;const pr=Math.round(priceAt(tw,g)*.9*n*(1+lv('acumen')*.03));const ord=VE.reserved(tw,g);if(pr>TS.purse(tw)&&n>ord)return`The merchants of ${tw.n} only have ${TS.purse(tw)} cash to spend this month.`;TS.give(tw,g,n,Math.min(pr,TS.purse(tw)));S.coin+=pr;AU.SFX.coin();VE.onSell(tw,g,n,pr,S.cargo[g]);S.cargo[g]-=n;S.traded+=pr;MK.impact(tw.id,g,-n);ranks()}return''}
export function load(g,toCart,n=5){if(toCart){if(cargoUsed()+n>cargoCap())return'You cannot carry any more. Build carts at a cartwright (planks and a horse).';if(!takeGood(g,n,false,'Loaded on carts'))return'Not enough in your stores';S.cargo[g]=(S.cargo[g]||0)+n}else{if((S.cargo[g]||0)<n)return'Not carrying that much';if(!addGood(g,n))return'Your stores are full';S.cargo[g]-=n}return''}
export const MODE={cash:{v:'Buy',u:'cash',f:1,p:'fu'},inf:{v:'Persuade',u:'influence',f:1/40,p:'wen'},tr:{v:'Seize',u:'strength',f:1/14,p:'wu'}};
export const priceOf=(base,m)=>Math.ceil(base*MODE[m].f*(S.path==MODE[m].p?.6:1));
export const have=m=>m=='cash'?S.coin:m=='inf'?S.inf:strength();
export function winTown(i,m){const tw=TOWNS[i],pr=priceOf(tw.c,m);if(have(m)<pr)return'Not enough '+MODE[m].u;if(m=='cash')S.coin-=pr;else if(m=='inf')S.inf-=pr;else{const r=fight({k:'garrison',str:pr,loot:200});if(!r.win)return r.text;S.rep.people-=5;S.rep.court-=8}
 S.towns.push(i);log({cash:'You bought the loyalty of the leading families of ',inf:'Your letters and allies won over ',tr:'Your soldiers seized '}[m]+tw.n+'.');ranks();save();return''}
export const THRONE={cash:[60000,'Buy the court and the palace guard'],inf:[180,'Win the court until the ministers beg you to take the throne'],tr:[650,'Lead a mutiny and march on the palace']};
export const SEASN=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
export const whenAt=t=>{const n=t-tnow();const y=Math.floor(t/12),m=t%12;return`in ${n} month${n>1?'s':''} (${SEASN[m]} ${y})`};
export function cdLeft(k){return S.cd&&S.cd[k]&&S.cd[k]>tnow()?S.cd[k]:0}
export function deed(tw,a){const now=tnow(),cd=k=>S.cd[k]&&S.cd[k]>now;const wen=S.path=='wen'?2:1;
 if(a=='court'){if(cd('court'))return'The court will not see you again so soon. Come back '+whenAt(S.cd.court)+'.';if(S.coin<100)return'You need 100 cash for gifts.';S.coin-=100;S.inf+=8*wen;S.rep.court+=4;S.cd.court=now+3;return'You present gifts at court. Influence +'+8*wen+', court favour +4.'}
 if(a=='lecture'){const k='lec_'+tw.id;if(cd(k))return'You lectured here recently. The scholars will gather again '+whenAt(S.cd[k])+'.';S.inf+=3*wen;S.rep.court+=1;S.cd[k]=now+4;return'Scholars crowd in to hear you. Influence +'+3*wen+'.'}
 if(a=='escort'){if(S.coin<120)return'You need 120 cash.';S.coin-=120;S.party.biaoju+=10;S.party.bjT=3;return'Ten biaoju escorts join you for three months.'}
 if(a=='merc'){if(S.coin<250)return'You need 250 cash.';S.coin-=250;S.party.merc+=10;return'Ten hardened mercenaries join you. They cost 12 a month.'}
 if(a=='recapture'){const need=S.path=='wu'?700:1000;if(strength()<need)return'You need a strength of '+need+' to retake Kaifeng.';S.restored=1;S.jin=0;bus.emit('modal',`<h2>Restorer of the Central Plain</h2><p>Your army stormed the walls of Kaifeng and the old capital is Song once more. Songs about you are sung from the Huai to the sea.</p><button class="btn red" data-close>Keep playing</button>`);return''}
 return''}
export function throne(m){const pr=Math.ceil(THRONE[m][0]*(S.path==MODE[m].p?.6:1));if(S.rank<3||S.towns.length<3)return'You need the fourth rank of your path and three towns.';if(have(m)<pr)return'Not enough '+MODE[m].u;if(m=='cash')S.coin-=pr;else if(m=='inf')S.inf-=pr;
 S.emperor=1;log('You ascend the Dragon Throne.');bus.emit('modal',`<h2>Emperor of the Song</h2><p>${{cash:'Gold opened every gate of the palace. The guard and ministers knelt before a merchant.',inf:'The ministers petitioned you three times to accept the Mandate. On the third you accepted, as is proper.',tr:'Your army marched on Lin\'an and the palace gates opened before dawn.'}[m]} From one river town you rose to rule the south.</p><button class="btn red" data-close>Keep playing</button>`);return''}
