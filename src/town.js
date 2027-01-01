import {closed,recovery} from './cityRecovery.js';
import {dispatched} from './siegeDamage.js';
// town.js: your town's map, buildings, and the physical economy (gatherers, workshops, porters, stores)
import {S,log,bus} from './state.js';
import {B,GOODS,BASE,RATE,CAP,SEAS,MONTH_S,PROD_S,MARKETG,EXPORTS,TALES,PETITIONS,UPG,GN} from './data.js';
import {rnd} from './art.js';
import {landOf,shape,startStock,has} from './land.js';
import * as YM from './yamen.js';
import * as LM from './landmark.js';

export const W=72,H=54;
const SX=W/48,SY=H/36;// the map was first laid out at 48x36; everything placed by hand scales with it
export const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
// v1.12 (Alvin's save): roads painted by a quick diagonal drag only touch at the corners; they look joined, so
// porters, builders and villagers may step corner to corner between two road tiles
const RDIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export const at=(x,y)=>x>=0&&y>=0&&x<W&&y<H?S.town.t[y*W+x]:null;
export const isW=t=>t&&(t.t=='R'||t.t=='C');
export const bld=id=>S.town.bl[id];
export const blds=()=>Object.values(S.town.bl);
// v1.07 (Alvin): progression is earned at home. While you visit a city, S.town is that city; every rank, deed, goal and
// marriage check runs against your own town through atHome().
export function atHome(fn){if(!(S.visiting&&S.home&&S.home.town))return fn();const t=S.town,pp=S.people;S.town=S.home.town;S.people=S.home.people;try{return fn()}finally{S.town=t;S.people=pp}}
export const homePop=()=>atHome(()=>pop());
export const done=b=>!b.site;
const sz=k=>B[k].sz||[1,1];

// ---------- map ----------
// every new game lays the home valley out afresh (Alvin): river course, canal, coast, where the hills and woods fall,
// and which corners the tiger and the bandits hold. Old saves (no vary) keep the original layout.
export function layOf(seed){const q=rnd((seed^0x2f6b1d3)>>>0);return{ry:22+q()*6,ramp:2+q()*4,rf:5+q()*5,rph:q()*6.3,cx:10+q()*3,coast:38+q()*6,jit:3,dx:Math.floor(q()*5),flip:q()<.5,
 tiger:q()<.5?'nw':'n',band:q()<.5?'sw':'s'}}
export function genTown(seed,land=landOf(seed),vary=false){const g=rnd(seed),t=[];const Ly=vary?layOf(seed):{ry:25,ramp:4,rf:7,rph:0,cx:12,coast:41,jit:0,tiger:'nw',band:'sw'};const jr=rnd((seed^0x51ed27)>>>0);for(let i=0;i<W*H;i++)t.push({t:'G',v:Math.floor(g()*4),bi:-1,wood:4,wild:0});
 const A=(x,y)=>t[y*W+x],coast=[];
 for(let y=0;y<H;y++){coast[y]=land&&land.inland?W+4:Math.round(Ly.coast*SX)+Math.round(2*Math.sin(y/5)+g()*1.2);for(let x=coast[y];x<W;x++)A(x,y).t=x<coast[y]+2?'B':'S'}
 let ry=Math.round(Ly.ry*SY);for(let x=0;x<W;x++){const ny=Math.max(Math.round(20*SY),Math.min(H-4,Math.round(Ly.ry*SY+Ly.ramp*SY*Math.sin(x/(Ly.rf*SX)+Ly.rph)+(g()-.5)*2)));for(let y=Math.min(ry,ny);y<=Math.max(ry,ny);y++)if(A(x,y).t!='S')A(x,y).t='R';ry=ny;if(x>=coast[ry]+2)break}
 {const cx=Math.round(Ly.cx*SX);for(let y=0;y<H;y++){if(A(cx,y).t=='R')break;A(cx,y).t='C';A(cx,y).grand=1}}
 const blob=(cx,cy,rad,ty,f)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-cx,(y-cy)*1.2)+g()*1.8;if(d<rad&&A(x,y).t=='G'&&(!f||f(x,y)))A(x,y).t=ty}};
 shape(land,t,A,g,(cx,cy,rad,ty,f)=>{const ox=Ly.jit?(jr()-.5)*2*Ly.jit:0,oy=Ly.jit?(jr()-.5)*2*Ly.jit:0;blob((cx+ox)*SX,(cy+oy)*SY,rad*(SX+SY)/2,ty,f)},W,H,SX,SY);
 // the wild hills (tigers) and the bandit woods: blocked until cleared
 const TZ={nw:[0,0,11,11,9,9],n:[12,0,24,8,18,5]},BZ={sw:[0,26.5,9,36,7,28],s:[14,29,24,36,19,31]};const tz=TZ[Ly.tiger],bz=BZ[Ly.band];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=A(x,y);if(x>=tz[0]*SX&&x<tz[2]*SX&&y>=tz[1]*SY&&y<tz[3]*SY&&c.t!='C')c.wild=1;if(x>=bz[0]*SX&&x<bz[2]*SX&&y>bz[1]*SY&&y<bz[3]*SY&&c.t!='R'&&c.t!='S')c.wild=2}
 // the hills and woods of a wild zone are real hills and woods
 if(vary){for(const[z,ty]of[[tz,'H'],[bz,'F']]){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=A(x,y);if(c.wild&&c.t=='G'&&jr()<.35)c.t=ty}}}
 t.zl={1:[Math.round(tz[4]*SX),Math.round(tz[5]*SY)],2:[Math.round(bz[4]*SX),Math.round(bz[5]*SY)]};t.dx=Ly.dx||0;t.flip=!!Ly.flip;return t}
const zl=(id,i,d)=>{const z=S.town&&S.town.zl;return z&&z[id]?z[id][i]:d};
export const ZONES=[{id:1,n:'Tiger hills',k:'tiger',str:30,loot:120,get lx(){return zl(1,0,Math.round(9*SX))},get ly(){return zl(1,1,Math.round(9*SY))},d:'Rocky hills full of stone and old forest. A tiger hunts here.'},{id:2,n:'Bandit woods',k:'bandit',str:55,loot:250,get lx(){return zl(2,0,Math.round(7*SX))},get ly(){return zl(2,1,Math.round(28*SY))},d:'Thick woods where a bandit gang has its camp.'}];

// old saves were laid out on a 48x36 map: keep it in the top-left corner and grow new land east and south
export function growTown(tw){if(!tw||!tw.t||tw.t.length==W*H)return false;const ow=48,oh=Math.round(tw.t.length/48);const nt=genTown(tw.seed||1,tw.land);
 for(let y=0;y<oh&&y<H;y++)for(let x=0;x<ow&&x<W;x++)nt[y*W+x]=tw.t[y*ow+x];if(S.zones)for(const c of nt)if(c.wild&&S.zones[c.wild])c.wild=0;tw.t=nt;tw.grown=1;return true}
// v1.33 (Qingshui art brief): ?seed=N (and ?flip=0|1) lock a new game's valley for visual tests and screenshots
const QS=()=>{try{return new URLSearchParams(location.search)}catch(e){return null}};
export function newTown(forced){const q=QS(),qs=q&&q.get('seed');const seed=qs&&!S._gen?(+qs>>>0)||1:(Math.random()*1e9)|0,land=forced||landOf(seed);const tt=genTown(seed,land,true);if(q&&q.get('flip')&&!S._gen)tt.flip=q.get('flip')=='1';S.town={t:tt,bl:{},nid:1,seed,land,zl:tt.zl,lay:2};
 // v1.33 designed opening street (new home towns only): the street meets the canal on a stone bridge left of centre,
 // the yamen stands just east of the water, cottages with kitchen gardens line the south side on both banks
 const K=S._gen?-1:canalAt(tt,14),des=K>0;if(des){tt.dx=K-(tt.flip?18:17)}
 const dx=tt.dx||0,fl=tt.flip;
 const clearArea=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const c=at(i,j);if(c&&c.t!='R'&&c.t!='C'){c.t='G';c.wild=0}}};
 clearArea(13+dx,9,24,9);for(let j=9;j<18;j++)for(let i=13+dx;i<37+dx;i++){const c=at(i,j);if(c){delete c.ore;c.wild=0;if(c.t=='R'&&i!=26+dx)c.t='G'}}for(let x=10+dx;x<39+dx;x++){const c=at(x,14);if(!c)continue;c.road=1;c.wild=0;if(!isW(c))c.t=c.t=='S'?'S':'G'}for(let y=5;y<34;y++){const c=at(26+dx,y);if(!c||c.t=='S')continue;c.road=1;c.wild=0;if(!isW(c)&&c.t!='B')c.t='G'}
 // the starting houses sit west or east of the main street, the yamen and teahouse swap sides too
 const HX=des?(fl?[14,19,27]:[13,18,21]):(fl?[27,30,33]:[13,16,19]),YX=des?(fl?22:24):(fl?23:22);
 if(des)for(let y=9;y<=20;y++)for(let x=K-4;x<=K+16;x++){const c=at(x,y);if(c&&c.t!='C'&&c.t!='S'){c.t='G';c.wild=0;delete c.ore}}
 if(!fl){add('yamen',20+dx,10,true);add('teahouse',27+dx,10,true);for(const x of HX){const h=add('house',x+dx,15,true);h.l=1;h.p=6}add('yard',YX+dx,des?16:15,true)}
 else{add('yamen',27+dx,10,true);add('teahouse',21+dx,10,true);for(const x of HX){const h=add('house',x+dx,15,true);h.l=1;h.p=6}add('yard',YX+dx,des?16:15,true)}
 // Alvin: a merchant starts with a market already standing
 // each path starts with its own building already standing (Alvin): merchant a market, soldier a garrison, scholar a printing house
 const sx=des?(fl?24+dx:28+dx):fl?20+dx:28+dx,P0=S._gen?'':S.path;const sy=des?16:15;if(P0=='fu'){const mk=add('market',sx,sy,true);mk.st={rice:12,tea:6,salt:6,fish:6}}
 else if(P0=='wu'){if(B.garrison.sz[0]===7){
   // v1.36 (Interiors pack): the 7x5 garrison gets its own plot with a road along its gate. The designed street puts it
   // east of the main road (west of it there is no room between the cottages), the old layouts keep the pack's plot.
   const gx=des?(fl?30+dx:sx):(fl?15:28)+dx;
   for(let y=15;y<=20;y++)for(let x=gx;x<gx+7;x++){
    const cell=at(x,y);if(!cell||cell.bi>=0)continue;cell.t='G';cell.wild=0;delete cell.ore;delete cell.deco;
    if(y===20)cell.road=1
   }
   for(let x=Math.min(26+dx,gx);x<=Math.max(26+dx,gx+6);x++){const c=at(x,20);if(c&&c.bi<0)c.road=1}
   add('garrison',gx,15,true)
  }else add('garrison',sx,15,true);S.party.yamen=Math.max(S.party.yamen||0,15)}
 else if(P0=='wen'){add('printer',sx,sy,true)}
 if(des)for(let x=(fl?K+4:K+7);x<(fl?K+8:K+13);x++){const c=at(x,18);if(c&&c.bi<0&&!isW(c)){c.road=1;c.t='G';c.wild=0}}// a back lane so the yard and the path building open their fronts to a road
 starterHome(dx);if(des)dressStreet(K,fl);S.town.rs=1;seedRare(4);const ym=S.town.bl[1];const ss=startStock(land);ym.st=ss.st;const BON=S._gen?{}:{fu:{logs:10,planks:8,tiles:6,stone:4,rice:15},wen:{paper:12},wu:{}}[S.path]||{};for(const[g,n]of Object.entries(BON))ym.st[g]=(ym.st[g]||0)+n;S.coin+=ss.coin;spillStart(ym)}
const canalAt=(t,y)=>{for(let x=0;x<W;x++)if(t[y*W+x].t=='C')return x;return-1};
// v1.33: the opening street's dressing. Kitchen gardens behind the two cottages nearest the canal, a market stall on the
// north side of the street, willows on the banks and a blossom tree. All of it is ground dressing on open tiles: a
// building placed there clears it, and the hero starts on the street by the bridge, facing the yamen.
function dressStreet(K,fl){const put=(x,y,k)=>{const c=at(x,y);if(c&&c.bi<0&&!c.road&&!isW(c)&&c.t=='G'){c.deco=k;return true}return false};
 for(const hx of[K-4,K+1])for(let i=0;i<3;i++)put(hx+i,18,i==1?'gate':'garden'+((hx+i)%2));
 put(fl?K+14:K+8,13,'stall');put(K-1,12,'willow');put(K-1,21,'willow');put(fl?K+15:K+14,18,'blossom');put(K-6,17,'blossom');put(K+2,13,'lamp');
 S.hero.x=K+(fl?6:3);S.hero.y=14}
// v1.32 (Alvin: marriage and children never came up in play): every new game starts with your own thatched
// residence standing on the main street, so the matchmaker calls from the first season.
function starterHome(dx){if(S._gen||blds().some(b=>b.k=='manor'))return;const[w,h]=sz('manor');const cx=26+dx,cy=12;const C=[];
 for(let y=5;y<=26;y++)for(let x=6+dx;x<=50+dx;x++)C.push([x,y]);C.sort((a,b)=>Math.hypot(a[0]-cx,a[1]-cy)-Math.hypot(b[0]-cx,b[1]-cy));
 const fits=(x,y)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const c=at(i,j);if(!c||c.bi>=0||c.road||c.wild||(c.t!='G'&&c.t!='B'&&!(woods&&c.t=='F')))return false}return true};let woods=0;
 // the gate faces south, so first look for a spot with the street running past the front
 const front=(x,y)=>{for(let i=x+1;i<x+w-1;i++){const c=at(i,y+h);if(c&&c.road)return true}return false};
 // v1.36: the residence is bigger now (7x4); in a wooded valley it may clear a stand of trees rather than not be built at all
 for(woods=0;woods<2;woods++)for(const pass of[front,(x,y)=>adjT({x,y,w,h},c=>c.road)])for(const[x,y]of C)if(fits(x,y)&&pass(x,y)){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const c=at(i,j);if(c.t=='F')c.t='G'}add('manor',x,y,true);return}}
// v1.16 (Alvin: storage started at 129/100): the starting stock no longer overfills the yamen. What its 60 cannot hold
// goes to the storage yard, and any food still left over goes onto the merchant's market stalls.
function spillStart(ym){const cap=b=>B[b.k].cap,sum=b=>Object.values(b.st).reduce((a,v)=>a+v,0);const yd=blds().find(b=>b.k=='yard');const mk=blds().find(b=>b.k=='market');
 const order=Object.keys(ym.st).sort((a,b)=>FOOD.includes(a)-FOOD.includes(b));
 // v1.21 (Alvin: porters did not pick up from finished workshops): stores open a quarter empty, so the first logs,
 // clay and rice have somewhere to go; the yamen and yard each keep 25% free
 const room=b=>Math.floor(cap(b)*.75);
 for(const g of order){let over=sum(ym)-room(ym);if(over<=0)break;if(yd){const k=Math.min(over,ym.st[g],room(yd)-sum(yd));if(k>0){ym.st[g]-=k;yd.st[g]=(yd.st[g]||0)+k;over-=k}}
  if(over>0&&mk&&FOOD.includes(g)){const k=Math.min(over,ym.st[g]);ym.st[g]-=k;mk.st[g]=(mk.st[g]||0)+k}}
 // v1.18: whatever still does not fit is sold off at half price before the game starts, so storage never opens in the red
 {let over=sum(ym)-room(ym);while(over>0){const g=Object.keys(ym.st).filter(k=>ym.st[k]>0).sort((a,b)=>ym.st[b]-ym.st[a])[0];if(!g)break;const k=Math.min(over,ym.st[g]);ym.st[g]-=k;over-=k;S.coin+=Math.round(k*(BASE[g]||2)*.5)}}
 for(const g in ym.st)if(!ym.st[g])delete ym.st[g]}
// seconds of visible work before a field, pen, pit or mine load is ready to carry
export const HARVEST_S=7;
export const outOf=b=>b.ore||B[b.k].out;
// staples houses eat: rice first, then whatever else the stores hold (wheat, beans, fish, game, lotus, greens)
export const FOOD=['rice','buns','wheat','fish','game','soy','lotus','greens'];
// how well a farm does on this spot: rich soil, nearby forest, open meadow, the vein it taps
export function mulOf(b){const land=S.town.land,k=b.k;const cells=[];for(let j=b.y-1;j<=b.y+b.h;j++)for(let i=b.x-1;i<=b.x+b.w;i++){const c=at(i,j);if(c)cells.push(c)}
 const foot=[];for(let j=b.y;j<b.y+b.h;j++)for(let i=b.x;i<b.x+b.w;i++)foot.push(at(i,j));
 if(k=='paddy'){return foot.some(c=>c.rich)?1.5:foot.some(c=>c.poor)?.6:1}
 if(k=='fishery'){return(has(land,'river')?1.5:land&&land.a=='scarce'?.7:1)*(cells.some(c=>c.t=='S')?1.2:1)}
 if(k=='hunter'){let n=0;for(let j=b.y-4;j<=b.y+4;j++)for(let i=b.x-4;i<=b.x+4;i++){const c=at(i,j);if(c&&c.t=='F')n++}return Math.max(.3,Math.min(1.7,n/14))*(has(land,'forest')?1.2:1)}
 if(k=='ranch'){const m=cells.filter(c=>c.mead).length/cells.length;return(.5+m*1.3)*(has(land,'pasture')?1.15:1)}
 if(k=='mine'){return b.ore=='gold'?.35:1}
 if(k=='mulberry'||k=='tea')return foot.some(c=>c.poor)?.7:1;
 return 1}
export const oreBeside=fake=>{for(let j=fake.y-1;j<=fake.y+fake.h;j++)for(let i=fake.x-1;i<=fake.x+fake.w;i++){const c=at(i,j);if(c&&c.ore&&!c.wild)return c.ore}return null};
export function add(k,x,y,instant){const[w,h]=sz(k),id=S.town.nid++;const b={id,k,x,y,w,h,st:{},inv:{},out:0,prog:0,l:0,p:0,res:{},inc:{}};
 if(!instant&&(B[k].mat||k!='road')){b.site={need:{...(B[k].mat||{})},have:{},prog:0}}
 for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const c=at(i,j);c.bi=id;delete c.deco}S.town.bl[id]=b;bus.emit('built',b);if(b.site&&!door(b))bus.emit('toast',`The ${B[k].n.toLowerCase()} needs a road along one side, or porters cannot bring its materials.`);return b}
export function remove(b){for(let j=b.y;j<b.y+b.h;j++)for(let i=b.x;i<b.x+b.w;i++)at(i,j).bi=-1;delete S.town.bl[b.id];for(const p of porters)if(p.job&&(p.job.src==b.id||p.job.dst==b.id))cancel(p);bus.emit('removed',b)}

// ---------- queries ----------
export function pop(){let p=0;for(const b of blds())if(b.k=='house')p+=b.p;const id=S.town.city;return id&&(S.siegeDamage?.[id]||S.civilLosses?.[id]||S.flight?.length)?recovery(S,id,p||undefined).population:p}
export function count(k){let n=0;for(const b of blds())if(b.k==k&&done(b))n++;return n}
const stores=()=>blds().filter(b=>B[b.k].kind=='store'&&done(b));
export function total(g){let n=0;for(const b of stores())n+=b.st[g]||0;return n}
export function totals(){const o={};for(const g of GOODS)o[g]=0;for(const b of stores())for(const g in b.st)o[g]+=b.st[g];return o}
const used=b=>Object.values(b.st).reduce((a,v)=>a+v,0)+Object.values(b.inc).reduce((a,v)=>a+v,0);
export function roomFor(b,g){
 const d=B[b.k],free=d.cap-used(b);
 return d.perGood?Math.max(0,Math.min(free,d.perGood-(b.st[g]||0)-(b.inc[g]||0))):free
}
// addGood can fill only part of a delivery. A cart must keep its
// entire load on failure, so check available shelf space first.
export const freeStorage=g=>stores().reduce((sum,b)=>sum+Math.max(0,roomFor(b,g)),0);
export function storeCap(){return stores().reduce((a,b)=>a+B[b.k].cap,0)}
export function addGood(g,n){if(n<0)return takeGood(g,-n,true);for(const b of stores()){const room=roomFor(b,g);const k=Math.min(room,n);if(k>0){b.st[g]=(b.st[g]||0)+k;n-=k}if(n<=0)return true}return n<=0}
export function takeGood(g,n,partial,why){if(!partial&&total(g)<n)return false;if(FOOD.includes(g)&&homeNow())foodOut(why||S._fc||'Other uses',Math.min(n,total(g)));for(const b of stores()){const k=Math.min(b.st[g]||0,n);b.st[g]=(b.st[g]||0)-k;n-=k;if(n<=0)break}return true}
export const near=(x,y,d,f)=>{for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){const c=at(x+i,y+j);if(c&&f(c,x+i,y+j))return true}return false};
const adjT=(b,f)=>{for(let j=b.y-1;j<=b.y+b.h;j++)for(let i=b.x-1;i<=b.x+b.w;i++){if((i<b.x||i>=b.x+b.w)&&(j<b.y||j>=b.y+b.h))continue;if(i>=b.x&&i<b.x+b.w&&j>=b.y&&j<b.y+b.h)continue;const c=at(i,j);if(c&&f(c))return true}return false};
// every road tile touching a building, front first. v1.07 (Alvin: "porters fail although the roads connect"): door()
// used to return only the first road tile found, which could belong to a stub that joins nothing while another road
// along a different side did connect; and enterable halls ignored any road not along their front row.
// Door geometry is stable within one economy step. Never retain a town
// or a doorway across edits, scene changes or save loads.
let stepDoors=null;
export function doors(b){
 if(!stepDoors)return scanDoors(b);
 if(!stepDoors.has(b))stepDoors.set(b,scanDoors(b));
 return stepDoors.get(b)
}
function scanDoors(b){if(!b||b.k=='road')return[];const out=[],seen=new Set(),add=(x,y)=>{const c=at(x,y),k=x+','+y;if(c&&c.road&&!seen.has(k)){seen.add(k);out.push([x,y])}};const dx=b.x+Math.floor(b.w/2);
 for(const x of[dx,dx-1,dx+1,dx-2,dx+2])if(x>=b.x&&x<b.x+b.w)add(x,b.y+b.h);for(let i=b.x;i<b.x+b.w;i++)add(i,b.y+b.h);
 for(let i=b.x;i<b.x+b.w;i++)add(i,b.y-1);for(let j=b.y;j<b.y+b.h;j++){add(b.x-1,j);add(b.x+b.w,j)}return out}
export function door(b){const d=doors(b);return d.length?d[0]:null}
export function cover(x,y,keys,rr){for(const b of blds()){if(!keys.includes(b.k)||!done(b))continue;const r=rr||B[b.k].r||8;const cx=b.x+b.w/2-.5,cy=b.y+b.h/2-.5;if((cx-x)**2+(cy-y)**2<=r*r)return b}return null}

// ---------- placement rules ----------
// v1.26: in a town you own you may build too (owned.js fills these in); the headman buys the materials, so they cost cash
export const AWAY={ok:()=>false,extra:k=>0,why:k=>''};
export const cost=k=>(k=='road'?(early()>=.5?0:1):Math.round(B[k].c*(k=='garrison'&&S.path=='wu'?.5:1)*(1+S.infl)))+(S.visiting&&AWAY.ok()?AWAY.extra(k):0);// Alvin: roads cheap (dirt is free early)
export const needOf=k=>{let n=B[k].need||0;if(k=='academy'&&S.path=='wen')n=150;if(k=='port'&&S.path=='fu')n=80;return n};
export function why(k,x,y){if(S.visiting&&!AWAY.ok())return'You can only build in your own town, or in a town you own';if(S.visiting&&AWAY.why(k))return AWAY.why(k);const[w,h]=sz(k);
 if(k=='mpath'&&total('stone')<1)return'Needs 1 stone in your stores';
 if(k=='bull'){const c=at(x,y);if(!c)return'Off the map';if(c.wild)return'The wilds must be cleared first';const b=c.bi>=0?bld(c.bi):null;if(b&&b.k=='yamen')return'You cannot tear down your own yamen';if(!b&&!c.road&&c.t!='F'&&!(c.t=='C'&&!c.grand))return'Nothing to clear';return S.coin<cost(k)?'Not enough cash':''}
 if(B[k].path&&B[k].path!==S.path)return'Only for the '+{fu:'merchant',wu:'soldier',wen:'governor'}[B[k].path]+' path';
 if(needOf(k)&&pop()<needOf(k))return'Needs '+needOf(k)+' people';
 if(k=='pagoda'&&blds().some(b=>b.k=='pagoda'))return'Your town already has its Great Pagoda';
 if(k=='manor'&&blds().some(b=>b.k=='manor'))return'You already have a residence. Upgrade it from inside';
 for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const c=at(i,j);if(!c)return'Off the map';if(c.wild&&k!='road'&&k!='mpath')return'The wilds must be cleared first. Cut a path or road in and kill the beasts there';if(c.bi>=0||S.town.quarters&&c.capb)return'Something is built here';
  if(k=='mpath'){if(c.road)return'Already a path';if(c.t!='H'&&c.t!='K')return'Mountain paths are cut through hills and rock';continue}
  if(k=='bridge'){if(c.road)return'Already a bridge or road here';if(!isW(c))return'Bridges go across a river or canal';continue}
  if(k=='road'){if(c.road)return'Already a road';if(c.t=='H'||c.t=='K')return'Too steep for a road: cut a mountain path';if(c.t=='S')return'Cannot pave the sea';if(c.t=='F')return'Clear the forest first'}
  else if(k=='canal'){if(c.road)return'There is a road here';if(c.t!='G'&&c.t!='B')return'Dig canals in open ground'}
  else{if(c.road)return'There is a road here';if(k=='mine'&&(c.t=='H'||c.t=='K')){}else if(k=='tea'){if(c.t!='H')return'Tea grows only on hills'}else if(c.t!='G'&&c.t!='B')return c.t=='H'?'Hills are for tea and quarries':c.t=='F'?'Clear the forest first':c.t=='K'?'Rocky ground: build a quarry beside it':'Needs dry ground'}}
 const fake={x,y,w,h};
 if(k=='paddy'||k=='clay'||k=='wharf'||k=='lotus'){if(!adjT(fake,isW))return'Must touch a river or canal'}
 if(k=='saltw'||k=='port'){if(!adjT(fake,c=>c.t=='S'))return'Must touch the sea'}
 if(k=='fishery'&&!adjT(fake,c=>isW(c)||c.t=='S'))return'Must touch a river, canal or the sea';if(k=='boatyard'&&!adjT(fake,c=>isW(c)||c.t=='S'))return'A boatyard must touch a river, canal or the sea';
 if(k=='mine'&&!oreBeside(fake)&&!adjT(fake,c=>(c.t=='H'||c.t=='K')&&!c.wild))return'Must touch a hill, rocky ground or an ore vein';// Alvin: placed like a quarry; no vein means it digs stone
 if(k=='quarry'&&!adjT(fake,c=>(c.t=='H'||c.t=='K')&&!c.wild))return'Must touch a hill or rocky ground';
 // v1.02 (Alvin): a bridge, by the Bridge tool or a road laid over water, takes 15 logs from your stores
 if((k=='bridge'||k=='road'&&isW(at(x,y))))return total('logs')>=15?'':'A bridge needs 15 logs in your stores ('+total('logs')+' now)';
 // v1.18 (playtest): a building with no road beside it can never get materials or send out goods, so it is refused
 // before any cash is taken. Fields and houses painted in a block may lean on a neighbour of the same kind.
 if(!['road','bridge','canal','mpath','bull'].includes(k)&&!adjT(fake,c=>c.road)&&!adjT(fake,c=>c.bi>=0&&bld(c.bi)&&bld(c.bi).k==k))return'Needs a road along one side, or porters cannot reach it. Lay a road first (Build, then Paths)';
 const price=cost(k);if(S.coin<price)return'Not enough cash ('+price+')';return''}
export function place(k,x,y){const e=why(k,x,y);if(e)return e;if(['road','bridge','mpath','bull'].includes(k))roadsChanged();const c=at(x,y);
 if(k=='bull'){S.coin-=cost(k);if(c.bi>=0)remove(bld(c.bi));else if(c.road){c.road=0;bus.emit('ground',{x,y})}else if(c.t=='F'){c.t='G';addGood('logs',2);bus.emit('ground',{x,y})}else if(c.t=='C'){c.t='G';bus.emit('ground',{x,y})}return''}
 if(k=='canal'){c.t='C';S.coin-=cost(k);bus.emit('ground',{x,y});return''}
 if(k=='mpath'){S.coin-=cost(k);takeGood('stone',1);c.road=1;c.mpath=1;bus.emit('ground',{x,y});return''}
 if(k=='bridge'||k=='road'&&isW(c)){takeGood('logs',15,false,'Bridge timber');c.road=1;c.bridge=1;bus.emit('ground',{x,y});log('A timber bridge now crosses the water.');return''}
 if(k=='road'){S.coin-=cost(k);c.road=1;bus.emit('ground',{x,y});return''}
 S.coin-=cost(k);const nb=add(k,x,y);if(k=='mine')nb.ore=oreBeside({x,y,w:nb.w,h:nb.h})||'stone';return''}

// ---------- roads and paths ----------
// road networks: each road tile gets the id of the connected network it belongs to (recomputed at most twice a
// second), so a source on another network is never chosen over one that can actually reach the building
let compT=0,comp=null,compTown=null;function comps(){const now=Date.now();if(comp&&compTown===S.town.t&&now-compT<500&&comp.length==W*H)return comp;compTown=S.town.t;compT=now;comp=new Int32Array(W*H).fill(-1);let id=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(!c||!c.road||comp[y*W+x]>=0)continue;const q=[y*W+x];comp[q[0]]=id;for(let h=0;h<q.length;h++){const k=q[h],kx=k%W,ky=(k/W)|0;for(const[dx,dy]of RDIRS){const nx=kx+dx,ny=ky+dy,o=at(nx,ny);if(!o||!o.road)continue;const nk=ny*W+nx;if(comp[nk]<0){comp[nk]=id;q.push(nk)}}}id++}return comp}
// v1.12 (Alvin's save): older versions placed road only under the pointer, so a quick drag left one-tile gaps in a
// straight road. Once per save, an empty grass tile with road on both opposite sides becomes road.
export function mendRoads(t){if(!t||t.roadMend)return 0;let n=0;const A=(x,y)=>t.t&&x>=0&&y>=0&&x<W&&y<H?t.t[y*W+x]:null;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const c=A(x,y);if(!c||c.road||(c.bi!=null&&c.bi>=0)||c.wild||!['G','D','f'].includes(c.t))continue;const r=(i,j)=>{const o=A(i,j);return o&&o.road};
  if(r(x-1,y)&&r(x+1,y)||r(x,y-1)&&r(x,y+1)){c.road=1;n++}}t.roadMend=1;comp=null;return n}
export function linked(a,b){const C=comps(),A=new Set(doors(a).map(([x,y])=>C[y*W+x]));return doors(b).some(([x,y])=>A.has(C[y*W+x]))}
export function roadsChanged(){comp=null}
// a and b may each be one tile or a list of tiles (all the doors of a building): the path joins the nearest pair
export function roadPath(a,b){if(!a||!b)return null;const A=Array.isArray(a[0])?a:[a],Bs=Array.isArray(b[0])?b:[b];if(!A.length||!Bs.length)return null;const key=(x,y)=>y*W+x,prev=new Int32Array(W*H).fill(-2);const q=[];for(const t of A){const k=key(t[0],t[1]);if(prev[k]==-2){prev[k]=-1;q.push(k)}}const goals=new Set(Bs.map(t=>key(t[0],t[1])));let goal=-1;
 for(let h=0;h<q.length;h++){const k=q[h];if(goals.has(k)){goal=k;break}const x=k%W,y=(k/W)|0;for(const[dx,dy]of RDIRS){const nx=x+dx,ny=y+dy,c=at(nx,ny);if(!c||!c.road)continue;const nk=key(nx,ny);if(prev[nk]!=-2)continue;prev[nk]=k;q.push(nk)}}
 if(goal<0)return null;const path=[];for(let k=goal;k!=-1;k=prev[k])path.push([k%W,(k/W)|0]);return path.reverse()}

// ---------- rare finds in the town's own mountains: jade seams, silver, and medicinal herbs ----------
export const RARE=['jade','silver','herbs'];
export function seedRare(n){const cand=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c&&(c.t=='H'||c.t=='K')&&c.bi<0&&!c.road&&!c.rare)cand.push(c)}
 let made=0;for(let i=0;i<n&&cand.length;i++){const c=cand.splice(Math.floor(Math.random()*cand.length),1)[0];const g=RARE[Math.random()<.25?0:Math.random()<.5?1:2];c.rare={g,n:2+Math.floor(Math.random()*4)};made++}return made}
export function rareMonthly(){if(S.visiting)return;if(!S.town.rs){S.town.rs=1;seedRare(3)}if(Math.random()<.18&&seedRare(1))log('Woodcutters report something glinting up in the hills.')}
// ---------- porters ----------
export const porters=[];export const gatherers={};
const ROBEN=7;
export function porterTarget(){return Math.min(40,3+Math.floor(pop()/12))}
// where builders and porters muster. Alvin lost all his builders when the yamen's front door had no road tile right
// below it (door() was null, so none were ever created). Fall back to any road touching the yamen, then a store's
// door, then the nearest road tile in town, so the crew always exists.
function homeDoor(){const y=blds().find(b=>b.k=='yamen');if(y){const d=door(y);if(d)return d}
 if(y)for(let j=y.y-1;j<=y.y+y.h;j++)for(let i=y.x-1;i<=y.x+y.w;i++){const c=at(i,j);if(c&&c.road)return[i,j]}
 for(const b of blds())if(['warehouse','yard','market'].includes(b.k)&&!b.site){const d=door(b);if(d)return d}
 const cx=y?y.x:W>>1,cy=y?y.y:H>>1;let best=null,bd=1e9;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const c=at(i,j);if(c&&c.road){const dd=Math.abs(i-cx)+Math.abs(j-cy);if(dd<bd){bd=dd;best=[i,j]}}}return best}
function syncPorters(){const want=porterTarget(),d=homeDoor();if(!d)return;while(porters.length<want)porters.push({x:d[0],y:d[1],path:[],job:null,carry:null,robe:porters.length%ROBEN,wait:Math.random()});while(porters.length>want){const p=porters.pop();if(p.job)cancel(p)}}
function cancel(p){const j=p.job;if(!j)return;const s=bld(j.src),d=bld(j.dst);if(!p.carry&&s)s.res[j.g]=(s.res[j.g]||1)-1;if(d)d.inc[j.g]=(d.inc[j.g]||1)-1;if(p.carry&&!d)addGood(p.carry,1);p.job=null;p.carry=null;p.path=[]}
const avail=(b,g)=>B[b.k].kind=='store'?(b.st[g]||0)-(b.res[g]||0):(outOf(b)==g?b.out-(b.res[g]||0):0);
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
// every source of g, nearest first (v0.96: the nearest one may sit on a road that does not reach, so porters try the next)
function sourcesFor(g,dst,excludeStores){const L=[];for(const b of blds()){if(!done(b)||b===dst)continue;if(excludeStores&&B[b.k].kind=='store')continue;if(avail(b,g)<=0||!door(b)||!linked(b,dst))continue;L.push([dist(b,dst),b])}return L.sort((a,b)=>a[0]-b[0]).slice(0,6).map(e=>e[1])}
// the first good a site is still short of, with none on the way (for the marker over the site)
export function shortOf(b){const j=b.site||b.upg;if(!j)return null;for(const g in j.need)if(j.need[g]-(j.have[g]||0)-(b.inc[g]||0)>0)return g;return null}
// v0.97 (Alvin): unload straight from the hero's carts into a site or a workshop
export function cartWants(b){const j=b.site||b.upg,D=B[b.k],out={};if(!S.cargo)return out;const keep=S.deal&&!S.deal.done?S.deal.g:null;
 for(const g in S.cargo){if(!(S.cargo[g]>0)||g==keep)continue;let want=0;if(j){if(j.need[g])want=j.need[g]-(j.have[g]||0)-(b.inc[g]||0)}else if(done(b)&&D.kind=='make'&&D.in&&D.in[g])want=D.in[g]*6-(b.inv[g]||0)-(b.inc[g]||0);if(want>0)out[g]=Math.min(want,S.cargo[g])}return out}
export function cartUnload(b,g){const w=cartWants(b)[g];if(!w)return 'Your carts have nothing this needs.';if(S.hero&&Math.hypot(S.hero.x-(b.x+b.w/2),S.hero.y-(b.y+b.h/2))>10)return 'Walk your carts over to it first.';
 const j=b.site||b.upg;S.cargo[g]-=w;if(S.cargo[g]<=0)delete S.cargo[g];if(S.tradeLoad&&S.tradeLoad[g])S.tradeLoad[g]=Math.max(0,Math.min(S.tradeLoad[g],S.cargo[g]||0));
 if(j)j.have[g]=(j.have[g]||0)+w;else b.inv[g]=(b.inv[g]||0)+w;bus.emit('cargo');return ''}
// why a building site is not getting its materials, in plain words (Alvin: silk shop never built, porters never came)
export function siteWhy(b){const j=b.site||b.upg;if(!j)return '';const dd=door(b);if(!dd)return 'No road touches this site, so porters cannot bring anything. Lay a road along one side.';
 const out=[];for(const g in j.need){const lack=j.need[g]-(j.have[g]||0)-(b.inc[g]||0);if(lack<=0)continue;const src=sourcesFor(g,b);const far=blds().filter(x=>done(x)&&x!==b&&door(x)&&avail(x,g)>0);
  if(!src.length&&far.length){out.push(`${GN[g]||g} is in your ${B[far[0].k].n.toLowerCase()}, but no road links it to this site. Join the two roads.`);continue}
  if(!src.length){const locked=stores().find(s=>!door(s)&&(s.st[g]||0)>0);if(locked){out.push(`Your ${(GN[g]||g).toLowerCase()} sits in the ${B[locked.k].n.toLowerCase()}, which has no road at its door.`);continue}const mk=Object.keys(B).find(k=>B[k].out==g);out.push(`No ${(GN[g]||g).toLowerCase()} in your stores`+(mk?` (made at the ${B[mk].n.toLowerCase()})`:'')+'.');continue}
  if(!src.some(s=>roadPath(doors(s),doors(b))))out.push(`${GN[g]||g} is in stock, but no road links ${src.length>1?'those stores':'that store'} to this site.`)}
 if(!out.length&&!porters.length)return 'No porters: build or staff a yamen or warehouse.';return out.join(' ')}
function sourceFor(g,dst,excludeStores){let best=null,bd=1e9;for(const b of blds()){if(!done(b)||b===dst||!door(b))continue;if(excludeStores&&B[b.k].kind=='store')continue;if(avail(b,g)<=0)continue;const d=dist(b,dst);if(d<bd){bd=d;best=b}}return best}
function needs(){const out=[];
 for(const b of blds()){const D=B[b.k];if(!door(b))continue;
  if(b.site){for(const g in b.site.need){const lack=b.site.need[g]-(b.site.have[g]||0)-(b.inc[g]||0);if(lack>0)out.push({dst:b,g,pr:0})}continue}
  if(b.upg){for(const g in b.upg.need){const lack=b.upg.need[g]-(b.upg.have[g]||0)-(b.inc[g]||0);if(lack>0)out.push({dst:b,g,pr:2,fromStore:1})}}
  if(D.kind=='make')for(const g in D.in){if((b.inv[g]||0)+(b.inc[g]||0)<D.in[g]*(b.prio?4:2))out.push({dst:b,g,pr:1})}
  if(b.k=='market')for(const g of MARKETG)if((b.st[g]||0)+(b.inc[g]||0)<5)out.push({dst:b,g,pr:3,fromStore:1});
  if(b.k=='wharf'||b.k=='port'){const list=b.k=='port'?['tea','silk','porcelain']:EXPORTS;const n=used(b);if(n<10)for(const g of list)if(S.exp[g]&&total(g)>S.keep)out.push({dst:b,g,pr:4,fromStore:1})}}
 return out.sort((a,b)=>((b.dst.prio?1:0)-(a.dst.prio?1:0))||a.pr-b.pr)}
function assign(p){const d0={x:p.x,y:p.y};
 // 1. deliver to whoever needs something
 for(const n of needs()){if(FOOD.includes(n.g)&&B[n.dst.k].kind=='make'&&spareFood(n.g)<=0){const pr=sourceFor(n.g,n.dst,true);if(pr&&start(p,pr,n.dst,n.g))return true;continue}const srcs=n.fromStore?stores().filter(s=>door(s)&&avail(s,n.g)>0&&linked(s,n.dst)).sort((a,b)=>dist(a,n.dst)-dist(b,n.dst)).slice(0,6):sourcesFor(n.g,n.dst);for(const src of srcs)if(start(p,src,n.dst,n.g))return true}
 // 2. haul what is left over from producers into storage: the warehouse first (Alvin), any store with room after that
 const room=(s,g)=>door(s)&&roomFor(s,g)>0,wh=g=>stores().filter(s=>s.k=='warehouse'&&room(s,g));
 for(const b of blds()){if(!done(b)||!B[b.k].out||B[b.k].kind=='store'||!door(b))continue;const g=outOf(b);if(b.out-(b.res[g]||0)<=0)continue;const dst=(wh(g).sort((a,c)=>dist(a,b)-dist(c,b))[0])||stores().filter(s=>room(s,g)).sort((a,c)=>dist(a,b)-dist(c,b))[0];if(dst&&start(p,b,dst,g))return true}
 // 3. nothing else to do: move overflow from a crowded stockpile or yard into a warehouse with space
 for(const s0 of stores()){if(s0.k=='warehouse'||!door(s0)||used(s0)<B[s0.k].cap*.6)continue;const g=Object.keys(s0.st).filter(g=>avail(s0,g)>0&&wh(g).length).sort((a,c)=>s0.st[c]-s0.st[a])[0];if(!g)continue;const dst=wh(g).sort((a,c)=>dist(a,s0)-dist(c,s0))[0];if(start(p,s0,dst,g))return true}
 return false}
// a porter stranded off the road network (a road was removed under them) steps onto the nearest road tile
function nearRoad(a){for(let r=0;r<6;r++)for(let y=a[1]-r;y<=a[1]+r;y++)for(let x=a[0]-r;x<=a[0]+r;x++){const c=at(x,y);if(c&&c.road)return[x,y]}return null}
function start(p,src,dst,g){const a=[Math.round(p.x),Math.round(p.y)],sd=doors(src),dd=doors(dst);if(!roadPath(sd,dd))return false;let p1=roadPath(a,sd);
 // a porter on a road that does not reach the source (or off the roads) is replaced by one who lives nearer: start at the source's door
 if(!p1){p.x=sd[0][0];p.y=sd[0][1];p1=[]}
 src.res[g]=(src.res[g]||0)+1;dst.inc[g]=(dst.inc[g]||0)+1;p.job={src:src.id,dst:dst.id,g,stage:0};p.path=p1;return true}
function arrive(p){const j=p.job,s=bld(j.src),d=bld(j.dst);
 if(j.stage==0){if(!s||!d){cancel(p);return}s.res[j.g]--;if(B[s.k].kind=='store'){if((s.st[j.g]||0)<=0){d.inc[j.g]--;p.job=null;return}s.st[j.g]--}else{if(s.out<=0){d.inc[j.g]--;p.job=null;return}s.out--}p.carry=j.g;j.stage=1;p.load=1.1;p.act={k:'pick',g:j.g,T:1.1,dx:Math.sign((s.x+s.w/2)-p.x)||1};bus.emit('pickup',{b:s,g:j.g,x:p.x,y:p.y});p.path=roadPath([Math.round(p.x),Math.round(p.y)],doors(d))||[];if(!p.path.length&&!doors(d).some(t=>t[0]==Math.round(p.x)&&t[1]==Math.round(p.y))){cancel(p)}else if(!p.path.length)arrive(p);return}
 if(!d){addGood(j.g,1);p.job=null;p.carry=null;return}d.inc[j.g]--;
 if(d.site)d.site.have[j.g]=(d.site.have[j.g]||0)+1;else if(d.upg&&d.upg.need[j.g])d.upg.have[j.g]=(d.upg.have[j.g]||0)+1;else if(B[d.k].kind=='make'){d.inv[j.g]=(d.inv[j.g]||0)+1;if(FOOD.includes(j.g)&&homeNow())foodOut('Ingredients for the '+B[d.k].n.toLowerCase(),1)}else d.st[j.g]=(d.st[j.g]||0)+1;
 p.carry=null;p.job=null;p.load=1;p.act={k:'drop',g:j.g,T:1,dx:Math.sign((d.x+d.w/2)-p.x)||1};bus.emit('drop',{b:d,g:j.g,x:p.x,y:p.y});bus.emit('delivered',d)}
function movePorter(p,dt){const spd=(2.4+(S.porterPay?0.6:0))*dt;let left=spd;while(left>0&&p.path.length){const[tx,ty]=p.path[0];const dx=tx-p.x,dy=ty-p.y,dd=Math.hypot(dx,dy);if(dd<=left){p.x=tx;p.y=ty;p.path.shift();left-=dd}else{p.x+=dx/dd*left;p.y+=dy/dd*left;left=0}p.dir=dx<0?-1:dx>0?1:p.dir}
 if(!p.path.length&&p.job)arrive(p)}

// ---------- gatherers (woodcutters walk out to the trees) ----------
// gatherers walk on land: round rivers and canals, crossing only on bridges (Alvin), and never through the wilds
function landBFS(sx,sy){const prev=new Int32Array(W*H).fill(-2);const q=[sy*W+sx];prev[q[0]]=-1;
 for(let i=0;i<q.length;i++){const k=q[i],x=k%W,y=(k/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const nk=ny*W+nx;if(prev[nk]!=-2)continue;const c=at(nx,ny);if(!c||c.t=='S'||(isW(c)&&!c.road&&!c.bridge)||c.wild)continue;prev[nk]=k;q.push(nk)}}
 return{prev,order:q}}
function walkTo(prev,tx,ty){const out=[];let k=ty*W+tx;while(k>=0&&prev[k]!=-1&&prev[k]!=-2){out.push([k%W,(k/W)|0]);k=prev[k]}return out.reverse()}
function stepPath(a,spd,dt){let left=spd*dt;while(left>0&&a.path&&a.path.length){const[tx,ty]=a.path[0];const dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);if(d<=left){a.x=tx;a.y=ty;a.path.shift();left-=d}else{a.x+=dx/d*left;a.y+=dy/d*left;left=0}if(dx)a.dir=dx<0?-1:1}return!a.path||!a.path.length}
function gatherUpdate(b,dt,staff){let a=gatherers[b.id];if(!a)a=gatherers[b.id]={x:b.x,y:b.y,st:'idle',t:0};const spd=1.4*Math.max(.25,staff);
 // gatherers search the town for the nearest tree, rock or game cover they can actually walk to
 if(a.st=='idle'){if(b.out>=4)return;const f=B[b.k].find||'tree';const ok=c=>f=='tree'?c.t=='F':f=='rock'?(c.t=='K'||c.rock||c.t=='H'&&c.bi<0&&!c.road&&!c.mpath):c.t=='F';
  const R=landBFS(b.x,b.y);let best=null;for(const k of R.order){const x=k%W,y=(k/W)|0;const c=at(x,y);if(!c||!ok(c)||c.wild||c.bi>=0||c.res||c.rare)continue;best=[x,y];break}
  if(!best){a.none=1;return}a.none=0;at(best[0],best[1]).res=1;a.tx=best[0];a.ty=best[1];a.path=walkTo(R.prev,best[0],best[1]);a.back=[...a.path].reverse().slice(1).concat([[b.x,b.y]]);a.x=b.x;a.y=b.y;a.st='out'}
 else if(a.st=='out'||a.st=='back'){if(a.st=='back'&&!a.path)a.path=a.back||[[b.x,b.y]];if(stepPath(a,spd,dt)){a.path=null;
   if(a.st=='out'){a.x=a.tx;a.y=a.ty;a.st='work';a.t=Math.max(6,PROD_S/B[b.k].rate-2*bd(a,b)/spd);bus.emit('gatherStart',{b,at:[a.tx,a.ty]})}else{a.x=b.x;a.y=b.y;a.st='idle';a.carry=0;b.out++;const og=outOf(b);if(FOOD.includes(og))foodIn(1);S.made[og]=1;S.got=S.got||{};S.got[og]=(S.got[og]||0)+1}}}
 else if(a.st=='work'){a.t-=dt*Math.max(.25,staff);if(a.t<=0){const c=at(a.tx,a.ty);c.res=0;if((B[b.k].find||'tree')=='tree'){c.wood=(c.wood??4)-1;if(c.wood<=0){bus.emit('treeFell',{x:a.tx,y:a.ty});c.t='G';c.stump=10;c.wood=4;bus.emit('ground',{trees:1})}}bus.emit('harvest',{b,g:outOf(b),at:[a.tx,a.ty]});a.st='back';a.carry=1;a.path=null}}}
const bd=(a,b)=>Math.hypot(a.tx-b.x,a.ty-b.y);

// ---------- builders: hired people who walk to sites and raise them once materials are in ----------
export const builders=[];
// a save loaded in place (no page reload): forget the walkers of the previous game
export function resetRuntime(){porters.length=0;builders.length=0;for(const k in gatherers)delete gatherers[k]}
// town crew: at least a fifth of the citizens are on call as builders (Alvin), never fewer than the starting two
export const baseCrew=()=>Math.min(60,Math.max(S.crew??2,Math.floor(pop()*.2)));
// labourers hired off the street at a premium, on top of the crew that the population supplies (Alvin)
export const HIRE={b:{n:'builder',fee:10,wage:8},w:{n:'workshop hand',fee:8,wage:6}};
// Alvin: be lenient early. 1 through the first year, fading to 0 over the second
export const early=()=>{const mo=(S.y-1120)*12+S.m-2;return mo<12?1:mo<24?1-(mo-12)/12:0};
export const hireFee=k=>Math.round(HIRE[k].fee*(1-.5*early())),hireWage=k=>Math.round(HIRE[k].wage*(1-.4*early()));
export const streetB=()=>S.hireB||0,streetW=()=>S.hireW||0;
export function hireStreet(k,n=1){const H=HIRE[k];if(n<0){const key=k=='b'?'hireB':'hireW';S[key]=Math.max(0,(S[key]||0)+n);if(k=='w')staffNow();return''}if(S.coin<hireFee(k)*n)return`Hiring costs ${hireFee(k)} cash up front`;S.coin-=hireFee(k)*n;if(k=='b')S.hireB=(S.hireB||0)+n;else{S.hireW=(S.hireW||0)+n;staffNow()}return''}
export const workerSupply=()=>Math.max(0,Math.floor(pop()*.65)-porterTarget()+3)+streetW()+Object.values(S.people||{}).filter(p=>p.hired=='worker').length;
export const jobSlots=()=>blds().filter(b=>done(b)&&B[b.k].w).reduce((a,b)=>a+B[b.k].w,0);
// prioritised workshops are staffed in full first; everything else shares the hands that are left (Alvin)
export function staffNow(){const L=blds().filter(b=>done(b)&&B[b.k].w);const pj=L.filter(b=>b.prio).reduce((a,b)=>a+B[b.k].w,0),rj=L.filter(b=>!b.prio).reduce((a,b)=>a+B[b.k].w,0);const sup=workerSupply();
 S.staffP=pj?Math.min(1,sup/pj):1;const left=Math.max(0,sup-pj);S.staff=rj?Math.min(1,left/rj):1;return(pj+rj)?Math.min(1,sup/(pj+rj)):1}
// priority also pulls porters: ones still walking to fetch for ordinary work drop that errand and fetch for the priority building (Alvin)
export function prioNeeds(b){return needs().filter(n=>n.dst===b).length}
export function togglePrio(id){const b=bld(id);if(!b)return 0;b.prio=b.prio?0:1;staffNow();
 // clearing the star frees the extra builders it pulled in (Alvin), keeping the usual crew
 if(!b.prio){const at=builders.filter(o=>o.job==b.id),keep=stuck(b)?0:Math.max(3,b.w*b.h);for(const w of at.slice(keep)){w.job=null;w.st='idle';w.path=[]}return 0}
 let want=prioNeeds(b),moved=0;if(!want)return 0;
 const free=porters.filter(p=>!p.carry&&!(p.load>0)&&(!p.job||!(bld(p.job.dst)||{}).prio)).sort((a,c)=>dist({x:a.x,y:a.y},b)-dist({x:c.x,y:c.y},b));
 for(const p of free){if(moved>=want)break;const had=p.job;if(had)cancel(p);if(assign(p)&&p.job&&p.job.dst==b.id)moved++;else if(p.job&&p.job.dst!=b.id){cancel(p);assign(p)}}
 return moved}
export const crewSize=()=>baseCrew()+YM.corveeCrew()+streetB()+Object.values(S.people||{}).filter(p=>p.hired=='builder').length;
const ready=b=>{const j=b.site||b.upg;return j&&Object.keys(j.need).every(g=>(j.have[g]||0)>=j.need[g])};
// v0.96 (Alvin): a site waiting on materials it has no use for builders; they go and work elsewhere until the goods arrive
export const stuck=b=>{const j=b.site||b.upg;return j&&!ready(b)&&j.prog>=.2};
export const jobOf=b=>b.site||b.upg;
function syncBuilders(){const want=Math.max(0,crewSize()-dispatched(S)),d=homeDoor();if(!d)return;const hired=Object.values(S.people||{}).filter(p=>p.hired=='builder');
 while(builders.length<want)builders.push({x:d[0],y:d[1],path:[],job:null,st:'idle',i:builders.length});while(builders.length>want)builders.pop();
 {const bc=baseCrew()+YM.corveeCrew()+streetB();builders.forEach((w,i)=>{w.person=i<bc?null:hired[i-bc]})}return d}
// Stay idle while strolling so a new site can claim the worker immediately.
// Pick short, connected stretches. Spread out and avoid resting at the yamen.
function stroll(w,dt,d){
 if(!d)return;
 const x=Math.round(w.x),y=Math.round(w.y);
 if(w.path.length&&w.path.some(([a,b])=>!at(a,b)?.road))w.path=[];
 if(w.path.length)return;
 const fromGate=Math.abs(x-d[0])+Math.abs(y-d[1]);
 if(fromGate>9){
  const p=roadPath([x,y],d);
  if(p?.length>1){w.path=p.slice(1,-2);return}
 }
 if(fromGate>1&&(w.rest=(w.rest||0)-dt)>0)return;
 const step=w.turn=(w.turn||0)+1;
 const route=[],radius=5+w.i%5;
 let a=x,b=y;
 for(let j=0;j<3+(step+w.i)%4;j++){
  const options=[];
  for(const [dx,dy] of DIRS){
   const u=a+dx,v=b+dy,c=at(u,v);
   if(!c?.road||c.bi>=0||c.capb||route.some(p=>p[0]===u&&p[1]===v))continue;
   const dist=Math.abs(u-d[0])+Math.abs(v-d[1]);
   if(dist>radius&&dist>=Math.abs(a-d[0])+Math.abs(b-d[1]))continue;
   const occupied=builders.some(o=>o!==w&&Math.round(o.path.at(-1)?.[0]??o.x)===u&&Math.round(o.path.at(-1)?.[1]??o.y)===v);
   const score=(dist<2?12:0)+(occupied?6:0)+(u===x&&v===y?5:0)+(dx===w.lastDX&&dy===w.lastDY?-1:0);
   options.push({u,v,score})
  }
  if(!options.length)break;
  const best=Math.min(...options.map(o=>o.score)),choices=options.filter(o=>o.score===best);
  const {u,v}=choices[(w.i+step+j)%choices.length];
  w.lastDX=u-a;w.lastDY=v-b;a=u;b=v;route.push([a,b])
 }
 w.path=route;w.rest=.8+((w.i*7+step*3)%9)*.32
}
function builderUpdate(w,dt,d){let spd=2.2*dt;
 if(w.job&&!S.town.bl[w.job]){w.job=null;w.st='idle';w.path=[]}
 if(w.st=='idle'){const free=blds().filter(b=>jobOf(b)&&door(b)&&!stuck(b)&&builders.filter(o=>o.job==b.id).length<Math.max(3,b.w*b.h)*(b.prio?2:1));free.sort((a,c)=>((c.prio?1:0)-(a.prio?1:0))||(ready(c)-ready(a))||(Math.abs(a.x-w.x)+Math.abs(a.y-w.y))-(Math.abs(c.x-w.x)+Math.abs(c.y-w.y)));
  // v0.99 (Alvin: "they are just not going to the sites"): try each site in turn, not only the first; a builder standing
  // off the road network walks back to the yamen first
  if(free.length){if((w.retry=(w.retry||0)-dt)>0)return;const a=[Math.round(w.x),Math.round(w.y)];let went=0;
   // v1.12 (Alvin's save): only the first 8 sites were tried, and his starred and ready tea fields sat on another road,
   // so 39 builders stood at the yamen while a ready smithy and tile kiln waited. Now one search over every site's doors
   // finds the nearest site the builder can actually walk to: starred first, then ready ones, then any.
   const pick=L=>{if(!L.length)return null;const goals=[],own=new Map();for(const b of L)for(const d of doors(b)){goals.push(d);own.set(d[0]+','+d[1],b)}const p=roadPath(a,goals);if(!p)return null;const e=p[p.length-1];return{b:own.get(e[0]+','+e[1]),p}};
   const pr=free.filter(b=>b.prio);let hit=pick(pr);if(!hit&&pr.length){const b=pr[0],dd=doors(b);if(dd.length){w.x=dd[0][0];w.y=dd[0][1];w.job=b.id;w.path=[];w.st='work';went=1}}
   if(!went&&!hit)hit=pick(free.filter(b=>ready(b)))||pick(free);if(hit){w.job=hit.b.id;w.path=hit.p;w.st='go';went=1}
   // v1.12 (Alvin: "builders are still not going to my building"): the builder may stand on a road stub by the yamen
   // that joins nothing. Try from every road tile around the yamen; failing that, a builder who lives nearer the site
   // starts at its door. A site whose road reaches no other road at all is still served this way.
   if(!went){const ym=blds().find(x=>x.k=='yamen');for(const b of free.slice(0,8)){const p=ym&&roadPath(doors(ym),doors(b));if(p){w.x=p[0][0];w.y=p[0][1];w.job=b.id;w.path=p.slice(1);w.st='go';went=1;break}}}
   if(!went){const b=free[0],dd=doors(b);if(dd.length){w.x=dd[0][0];w.y=dd[0][1];w.job=b.id;w.path=[];w.st='work';went=1}}
   if(!went)w.retry=1.5}else{stroll(w,dt,d);spd=1.05*dt}}
 if(w.path.length){let left=spd;while(left>0&&w.path.length){const[tx,ty]=w.path[0];const dx=tx-w.x,dy=ty-w.y,dd=Math.hypot(dx,dy);if(dd<=left){w.x=tx;w.y=ty;w.path.shift();left-=dd}else{w.x+=dx/dd*left;w.y+=dy/dd*left;left=0}w.dx=dx;w.dy=dy}
  if(!w.path.length){if(w.st=='go')w.st='work';else if(w.st=='home')w.st='idle'}return}
 if(w.st=='work'){const b=bld(w.job);const j=b&&jobOf(b);if(!j){w.job=null;w.st='idle';return}
  // a builder can lay foundations before materials arrive, but cannot pass a fifth of the work without them
  const cap=ready(b)?1:.2;if(j.prog<cap){j.prog=Math.min(cap,j.prog+dt/(b.k=='house'?9:14)*(b.prio?1:Math.max(.5,S.staff??1)));w.busy=1}else{w.busy=0;
   // v0.98: leave a site waiting on goods only if another site has work; otherwise wait here in sight (Alvin: builders went missing)
   if((w.chk=(w.chk||0)-dt)<=0){w.chk=2;if(blds().some(o=>o!==b&&jobOf(o)&&door(o)&&!stuck(o))){w.job=null;w.st='idle';return}}}
  if(j.prog>=1){w.job=null;w.st='idle'}}}

// ---------- the moment-to-moment economy ----------
let syncT=0,assignT=0;
let stT=0;
let fullT=3;
export function update(dt){
 if(!S.town)return;
 stepDoors=new Map();
 try{updateEconomy(dt)}finally{stepDoors=null}
}
function updateEconomy(dt){if((stT-=dt)<=0){stT=2;staffNow()}const staff0=S.staff??1;const gate=syncBuilders();for(const w of builders)builderUpdate(w,dt,gate);
 for(const b of blds()){const D=B[b.k];
  if(b.site){const s=b.site;if(s.prog>=1&&b.k=='pagoda'&&LM.stageDone(b)){continue}if(s.prog>=1){delete b.site;b.prog=0;b.prio=0;// Alvin: a finished priority site drops its star
log('Finished building: '+D.n+'.');bus.emit('finished',b)}continue}
  if(b.upg&&b.upg.prog>=1){b.l=b.upg.to;delete b.upg;b.prio=0;log(b.k=='manor'?'Your residence has been rebuilt and enlarged.':'A house was rebuilt with a tile roof.');bus.emit('finished',b)}
  if(closed(S,b)){b.working=false;continue}
  if(!D.w||!door(b))continue;
  if(D.kind=='farm'){const sf=D.seas?SEAS[D.seas][S.m]:1;if(b.mul==null)b.mul=mulOf(b);const og=outOf(b);if(b.out<4)b.prog+=dt*D.rate/PROD_S*(b.prio?S.staffP??1:staff0)*sf*b.mul;if(b.work>0){b.work-=dt;if(b.work<=0){b.work=0;b.out++;if(FOOD.includes(og))foodIn(1);S.made[og]=1;S.got=S.got||{};S.got[og]=(S.got[og]||0)+1}}else if(b.prog>=1){b.prog-=1;b.work=HARVEST_S;bus.emit('harvest',{b,g:og,dur:HARVEST_S})}}
  else if(D.kind=='gather')gatherUpdate(b,dt,b.prio?S.staffP??1:staff0);
  else if(D.kind=='make'){const ok=Object.keys(D.in).every(g=>(b.inv[g]||0)>=D.in[g]);b.working=ok&&b.out<4;if(b.working){b.prog+=dt*D.rate/PROD_S*(b.prio?S.staffP??1:staff0)*(b.master?1+(b.master.sk-3)*.1:1);if(b.prog>=1){b.prog=0;for(const g in D.in)b.inv[g]-=D.in[g];b.out+=D.n_out||1;if(FOOD.includes(D.out))foodIn(D.n_out||1);S.made[D.out]=1;bus.emit('crafted',b)}}}}
 // v1.21: say so when finished workshops and fields hold goods that no store has room for (porters cannot take them)
 if(!S.visiting&&(fullT-=dt)<=0){fullT=5;const waiting=blds().filter(b=>done(b)&&outOf(b)&&B[b.k].kind!='store'&&b.out>0&&door(b));const roomy=waiting.some(b=>stores().some(s=>door(s)&&roomFor(s,outOf(b))>0));
  S.storeFull=waiting.length&&!roomy?waiting.length:0;if(S.storeFull&&(Date.now()-(S.fullWarn||0))>90000){S.fullWarn=Date.now();bus.emit('toast',`Your stores are full (${stores().reduce((a,s)=>a+used(s),0)}/${storeCap()}), so porters leave new goods at ${waiting.length} workshop${waiting.length>1?'s':''}. Build a storage yard or warehouse, or sell some stock.`)}}
 syncT-=dt;if(syncT<=0){syncT=1;syncPorters()}
 assignT-=dt;const doAssign=assignT<=0;if(doAssign)assignT=.3;
 // start() can rebase an unreachable porter. A failed search therefore
 // applies to all idle porters until another delivery changes inventory.
 let idle=false;
 for(const p of porters){if(p.load>0){p.load-=dt;continue}if(p.job||p.path.length){movePorter(p,dt);if(!p.path.length)idle=false}else if(doAssign){if(idle||!assign(p)){idle=true;p.wait-=.3;if(p.wait<=0){p.wait=2+Math.random()*3;const d=homeDoor();if(d&&Math.random()<.5){const r=roadPath([Math.round(p.x),Math.round(p.y)],d);if(r)p.path=r.slice(0,8)}}}}}}

// ---------- the food ledger (Alvin v0.93: no famine out of nowhere) ----------
// every food that is made or leaves town is counted this month in S.fl, last month in S.flLast
const FL=()=>{if(!S.fl)S.fl={made:0,fam:0,uses:{}};return S.fl};
const homeNow=()=>!S.visiting||!S.home||S.town===S.home.town;
export function foodIn(n){if(homeNow())FL().made+=n}
export function foodOut(why,n){if(n<=0)return;const f=FL();if(why=='Families')f.fam+=n;else f.uses[why]=(f.uses[why]||0)+n}
// food in hand anywhere in town (not on carts or your shop shelves)
export function foodStock(){const f=foodWhere();return f.stores+f.markets+f.fields+f.workshops}
// what families need in a month at their current homes
export function famNeed(){let n=0;for(const h of blds())if(h.k=='house'&&!h.site&&h.p>0)n+=[0,.5,.75,1][h.l||1];return n}
// stock, last month's flow and months left
const flUsed=L=>L?L.fam+Object.values(L.uses).reduce((a,b)=>a+b,0):0;
export function foodStats(){const st=foodStock(),L=S.flLast||null,P=S.flPrev||L,need=famNeed();const made=L?L.made:0,used=flUsed(L);
 // the trend uses the last two months, so one lumpy month doesn't raise or drop the alarm
 const trend=L?((L.made+P.made)/2-(used+flUsed(P))/2):0;const net=Math.round(made-used);
 const left=trend<0?st/(-trend):need>0&&!made?st/need:99;return{stock:Math.round(st),made:Math.round(made),used:Math.round(used),net,trend:Math.round(trend*10)/10,need:Math.round(need*10)/10,left:Math.max(0,Math.round(left*10)/10),fam:L?Math.round(L.fam):0,uses:L?L.uses:{}}}

// ---------- food anywhere in town ----------
// farms and fisheries keep their harvest in b.out until porters fetch it; workshops keep inputs in b.inv.
// Houses may eat from both, so food lying around never counts as a famine (Alvin v0.93).
function foodHolders(){const out=[];for(const b of blds()){if(!done(b)||b.site)continue;const D=B[b.k];
 if(D.kind=='farm'||D.kind=='gather'){const g=outOf(b);if(FOOD.includes(g)&&b.out-(b.res[g]||0)>0)out.push({k:b.k,st:{get [g](){return b.out-(b.res[g]||0)},set [g](v){b.out=v+(b.res[g]||0)}}})}
 else if(D.kind=='make'&&b.inv&&Object.keys(b.inv).some(g=>FOOD.includes(g)&&b.inv[g]>0))out.push({k:b.k,st:b.inv})}return out}
// what food the town has and where, by place
export function foodWhere(){const r={stores:0,markets:0,fields:0,workshops:0,shop:0,carts:0,growing:[]};
 for(const b of blds()){if(b.site)continue;const D=B[b.k];
  if(D.kind=='store'&&done(b))for(const g of FOOD)r.stores+=b.st[g]||0;
  else if(b.k=='market')for(const g of FOOD)r.markets+=b.st[g]||0;
  else if(b.k=='shopf'&&b.shop)for(const g of FOOD)r.shop+=b.shop[g]||0;
  else if((D.kind=='farm'||D.kind=='gather')&&FOOD.includes(outOf(b))){r.fields+=Math.max(0,b.out);if(D.kind=='farm'&&b.out<4){const sf=D.seas?SEAS[D.seas][S.m]:1;r.growing.push({g:outOf(b),idle:sf<=0,seas:D.seas})}}
  else if(D.kind=='make'&&b.inv)for(const g of FOOD)r.workshops+=b.inv[g]||0}
 if(S.cargo)for(const g of FOOD)r.carts+=S.cargo[g]||0;return r}
// a plain sentence on why the stores ran out, naming where food actually is
export function foodCause(){const f=foodWhere(),bits=[];
 if(f.stores+f.markets+f.fields+f.workshops>0)return'';
 const idle=f.growing.filter(x=>x.idle),grow=f.growing.filter(x=>!x.idle);
 let t='Every store, market and field is out of food.';
 if(grow.length)bits.push(`${grow.length} field${grow.length>1?'s are':' is'} still growing and not yet harvested`);
 if(idle.length)bits.push(`${idle.length} field${idle.length>1?'s are':' is'} out of season this month (rice ripens late summer to autumn)`);
 if(!f.growing.length)bits.push('the town has no paddy, farm or fishery producing food');
 if(f.carts)bits.push(`${f.carts} food sits on your carts: lead them to a store to unload`);
 if(f.shop)bits.push(`${f.shop} food is on your own shop's shelves, which villagers must buy`);
 return t+' '+bits.map(b=>b[0].toUpperCase()+b.slice(1)).join('. ')+'.'}
// food the restaurants, banquets and exports may use without starving the families
export function spareFood(g){const t=total(g);if(!FOOD.includes(g))return t;const all=FOOD.reduce((a,x)=>a+total(x),0);const res=Math.max(Math.ceil(pop()/6)+3,Math.ceil(famNeed()*3));return Math.max(0,Math.min(t,all-res))}

// called once the whole month (families, teahouses, restaurants, exports) is done
export function foodClose(){if(!homeNow())return;S.flPrev=S.flLast||null;S.flLast=FL();S.fl={made:0,fam:0,uses:{}};const f=foodStats();
 const big=Object.entries(f.uses).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k,v])=>`${k} ${Math.round(v)}`);
 const cause=['Families '+f.fam,...big].join(', ');
 S.foodWarn=null;if(f.trend<0&&f.left<=3){S.foodWarn=`Food is running down: ${f.stock} in hand, about ${-f.trend} more used than made each month, so about ${f.left} month${f.left==1?'':'s'} left. Used: ${cause}.`;
  const key=S.y*12+S.m;if(f.left<=2&&S.foodWarnAt!=key){S.foodWarnAt=key;log(S.foodWarn);bus.emit('toast','Food running low: about '+f.left+' months left');bus.emit('story',`<h2>Food running low</h2><p>${S.foodWarn}</p><p>Build paddies, fisheries or farms, take dishes off the teahouse and restaurant menus, or stop exporting food.</p>`)}}}

// ---------- the monthly reckoning ----------
export function monthly(){for(const b of blds())b.mul=null;const rep={tax:0,com:0,trade:0,up:0,trib:0,imp:0,towns:0,sold:{}};const P=pop();
 staffNow();
 // houses eat and grow
 let refugees=S.refugees||0;const E=early();
 // early on the prefecture sends relief grain when the town runs short
 if(E>0){const t=totals(),fd=FOOD.reduce((a,g)=>a+(t[g]||0),0);if(fd<Math.max(6,pop()/4)){const n=Math.round(8+pop()/5);if(addGood('rice',n)){log(`The prefecture sent ${n} sacks of relief grain to help the new town through a lean month.`);bus.emit('toast','Relief grain arrived from the prefecture')}}}
 // Alvin: no reach limit for food. Every house eats from the town's stores wherever they stand
 // Alvin (v0.93): a family eats any food anywhere in town. Stores first, then any market, then harvests still
 // waiting in the fields for porters, then the food stocked in workshops. Only when all of that is gone is anyone hungry.
 // Alvin (v0.93): hunger comes on in stages. Rationing (under a month of food: no growth), then hunger (some go without:
 // no growth, mood falls), and only after two hungry months in a row a famine where families leave.
 const ration=foodStock()<famNeed();
 const ALLST=[...blds().filter(b=>['yamen','warehouse','yard'].includes(b.k)&&done(b)),...blds().filter(b=>b.k=='market'&&done(b)),...foodHolders()];
 for(const h of blds()){if(h.k!='house'||h.site)continue;const cx=h.x,cy=h.y;const road=!!door(h);const mk=cover(cx,cy,['market']);const sts=ALLST,st=sts[0]||null,stG=g=>sts.find(b=>(b.st[g]||0)>0);const tm=cover(cx,cy,['temple','academy']);
  const take=(g,amt)=>{h.acc=h.acc||{};h.acc[g]=(h.acc[g]||0)+amt;let ok=true;while(h.acc[g]>=1){let src=null;if(mk&&(mk.st[g]||0)>0)src=mk;else if(FOOD.includes(g)&&stG(g))src=stG(g);let gg=g;if(!src&&FOOD.includes(g)){for(const f of FOOD){if(mk&&(mk.st[f]||0)>0){src=mk;gg=f;break}const t=stG(f);if(t){src=t;gg=f;break}}}// Alvin: any food will do, rice first
   if(!src){ok=false;h.acc[g]=Math.min(h.acc[g],1.5);break}src.st[gg]--;h.acc[g]-=1;if(FOOD.includes(gg))foodOut('Families',1);if(src===mk)rep.com+=BASE[gg]*.5*(S.tax/.1)*(S.feeCut>0?.5:1)}return ok};
  if(h.l==0)h.l=1;const fg=FOOD.find(g=>(mk&&(mk.st[g]||0)>0)||stG(g))||'rice';const fed=h.p==0||take(fg,[0,.5,.75,1][h.l]);let want=1;
  if(fed&&mk&&((mk.st.tea||0)>0||(mk.st.salt||0)>0)){want=2;take((mk.st.tea||0)>=(mk.st.salt||0)?'tea':'salt',.25)}
  if(want==2&&tm&&mk&&(mk.st.silk||0)>0&&(mk.st.wine||0)>0&&h.l>=2){want=3;take('silk',.25);take('wine',.25)}
  if(!road)want=1;if(want>h.l){if(!h.upg&&UPG[h.l+1])h.upg={to:h.l+1,need:{...UPG[h.l+1]},have:{},prog:0}}else if(want<h.l&&!h.upg)h.l--;
  const p0=h.p;h.why=!road?'road':!fed?(mk||st?'food':'reach'):S.happy<45-15*E?'mood':null;
  // Alvin: people only leave in a real famine (most of the town went hungry last month) or widespread unhappiness.
  // An unfed, roadless or shrunken house simply stops growing.
  const famine=(S.starveRun||0)>=2;// a real famine: most of the town went hungry two months running
  if(!fed){if(famine)h.p=Math.max(0,h.p-Math.ceil(h.p*.15*(1-.65*E)))}else if(!road){}else if(ration){h.why='ration'}else if(S.happy>=45-15*E&&h.p<CAP[h.l]){const add=Math.max(1,Math.ceil((CAP[h.l]-h.p)*.3));h.p+=add;const r=Math.min(refugees,CAP[h.l]-h.p);h.p+=Math.max(0,r);refugees-=Math.max(0,r)}
  else if(S.happy<35-15*E)h.p=Math.max(0,h.p-Math.max(1,Math.ceil(h.p*.1)));
  if(h.p<p0){const k=!fed?'famine':'mood';rep.left=rep.left||{};rep.left[k]=(rep.left[k]||0)+p0-h.p}
  h.fed=fed;rep.tax+=h.p*RATE[h.l]*(S.tax/.1)*(S.path=='wen'?1.2:1)}
 if(rep.left){const W={famine:'of famine: '+(foodCause().replace(/\.$/,'')||'most of the town went hungry'),mood:'the town is deeply unhappy'};const n=Object.values(rep.left).reduce((a,b)=>a+b,0);rep.leftTxt=`${n} people left: `+Object.entries(rep.left).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${v} because ${W[k]}`).join('; ')+'.';if(n>=3){log(rep.leftTxt);bus.emit('toast','Population fell: '+W[Object.entries(rep.left).sort((a,b)=>b[1]-a[1])[0][0]])}}
 {const un=blds().some(h=>h.k=='house'&&h.p>0&&h.fed===false&&h.why=='food');S.foodWhy=un?foodCause():null}
 S.refugees=refugees;{let hp=0,tp=0;for(const h of blds())if(h.k=='house'&&h.p>0){tp+=h.p;if(h.fed===false)hp+=h.p}S.hungry=tp?hp/tp:0;let sp=0;for(const h of blds())if(h.k=='house'&&h.p>0&&h.fed===false&&h.why=='food')sp+=h.p;S.starve=tp?sp/tp:0;S.starveRun=S.starve>=.4?(S.starveRun||0)+1:0;S.famine=S.starveRun>=2;S.foodStage=S.famine?'famine':hp>0?'hunger':ration?'ration':'ok'}
 // Alvin: every finished market earns at least 50 cash a month in stall rents, on top of what it sells
 rep.mkBase=0;for(const b of blds())if(b.k=='market'&&done(b)){rep.com+=50;rep.mkBase+=50}
 // the prefecture pays its prefect a stipend, and each teahouse pays rent (Alvin: steadier early income)
 rep.stip=40;rep.teaRent=20*blds().filter(b=>b.k=='teahouse'&&done(b)).length;rep.tax+=rep.stip+rep.teaRent;
 // boats and ships buy what porters brought to the wharves
 for(const b of blds()){if((b.k!='wharf'&&b.k!='port')||b.site)continue;for(const g in b.st){const n=b.st[g];if(n<=0)continue;const pr=(S.price[g]??BASE[g])*(b.k=='port'?1.4*(S.fleet&&S.fleet.junk>0?1.3:1):(g=='salt'?1.5:.8))*(S.path=='fu'?1.15:1)*(1+(S.rep.merch-50)/250);rep.trade+=n*pr;rep.sold[g]=(rep.sold[g]||0)+n;S.price[g]=Math.max(BASE[g]*.5,S.price[g]-BASE[g]*n*.01);b.st[g]=0}b.ship=1}
 if(S.imp&&count('port')){const n=4*count('port'),pr=S.price.arom*.7;if(S.coin>n*pr&&addGood('arom',n))rep.imp=n*pr}
 for(const g of GOODS)S.price[g]=Math.max(BASE[g]*.5,Math.min(BASE[g]*1.8,S.price[g]+(BASE[g]-S.price[g])*.1+BASE[g]*(Math.random()-.5)*.1));
 for(const b of blds())if(done(b)&&B[b.k].w)rep.up+=(B[b.k].kind=='service'?3:1)*(1+S.infl);
 rep.up+=porters.length*(S.porterPay?.3:.15)+Object.values(S.people||{}).filter(p=>p.hired).length*4+streetB()*hireWage('b')+streetW()*hireWage('w')+(S.crew??2)*2+Math.max(0,baseCrew()-(S.crew??2))*.5+S.party.yamen*.3+S.party.merc*1.2+S.party.army*.6;
 for(const c of S.town.t)if(c.stump){c.stump--;if(c.stump<=0){c.t='F';c.stump=0;bus.emit('ground',{trees:1})}}
 S.traded+=rep.trade;S.coin+=rep.tax+rep.com+rep.trade-rep.up-rep.imp;S.rep_last=rep;
 if(S.feeCut>0)S.feeCut--;if(S.truce>0)S.truce--;
 const R=totals();let cov=0,hs=0;for(const h of blds())if(h.k=='house'&&h.p>0){hs++;if(cover(h.x,h.y,['temple','academy']))cov++}
 const target=55+(hs?15*cov/hs:0)+(R.arom>0?8:0)-(S.tax-.1)*200-S.infl*60-(S.hungry||0)*35*(1-.6*early())+early()*8-(S.unrest?15:0)+(S.path=='wen'?5:0)+(S.rep.people-50)/4+(S.landmk?6:0)+(LM.festive()?8:0);
 S.happy=Math.max(0,Math.min(100,S.happy+(target-S.happy)*.3));if(S.unrest>0)S.unrest--;
 if(YM.can()&&Math.random()<.35&&!S.petition)S.petition=Math.floor(Math.random()*PETITIONS.length);if(!YM.can())S.petition=null}

// ---------- walls: the town fortifies itself as it grows ----------
export const WALLS=['No wall','Wooden palisade','Rammed-earth wall','Grey brick city wall'];
export function wallTier(){if(S.visiting&&S.town&&S.town.wallT!=null)return S.town.wallT;const P=pop();return P>=600?3:P>=250?2:P>=60?1:0}
const CORE=new Set(['house','market','temple','teahouse','yamen','academy','exchange','warehouse','garrison','escort','yard','saw','tilekiln','worm','silk','teawk','brew']);
export function wallBox(){let x0=99,y0=99,x1=-1,y1=-1;for(const b of blds()){if(!CORE.has(b.k))continue;x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w-1);y1=Math.max(y1,b.y+b.h-1)}
 if(x1<0)return null;return[Math.max(1,x0-2),Math.max(1,y0-2),Math.min(W-2,x1+2),Math.min(H-2,y1+2)]}
// the ring of tiles the wall runs along, with gates where roads cross it
export function wallPlan(){const t=wallTier(),bx=wallBox();if(!t||!bx)return{t,items:[],sides:[]};const[x0,y0,x1,y1]=bx,items=[],gate=new Set(),sides=[];
 const ok=(x,y)=>{const c=at(x,y);return c&&c.bi<0&&!isW(c)&&c.t!='S'&&c.t!='F'};
 for(const y of[y0,y1])for(let x=x0+1;x<x1;x++){const c=at(x,y);if(c&&c.road&&!isW(c)){items.push({k:'gate',x,y});for(let i=-1;i<=1;i++)gate.add(x+i+','+y)}}
 for(const x of[x0,x1])for(let y=y0+1;y<y1;y++){const c=at(x,y);if(c&&c.road&&!isW(c)){gate.add(x+','+y);sides.push({x,y,w:x==x0});for(const dy of[-1,1])if(ok(x,y+dy)){items.push({k:'tower',x,y:y+dy});gate.add(x+','+(y+dy))}}}
 for(const y of[y0,y1])for(let x=x0+1;x<x1;x++)if(!gate.has(x+','+y)&&ok(x,y))items.push({k:'h',x,y});
 for(const x of[x0,x1])for(let y=y0+1;y<y1;y++)if(!gate.has(x+','+y)&&ok(x,y))items.push({k:'v',x,y});
 for(const[x,y]of[[x0,y0],[x1,y0],[x0,y1],[x1,y1]])if(ok(x,y))items.push({k:'tower',x,y});
 return{t,items,sides,key:t+':'+bx.join(',')}}
