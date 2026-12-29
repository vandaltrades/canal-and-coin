import {recovery} from './cityRecovery.js';
import {S,OWNED_IDS} from './state.js';
import {at,blds,isW,W,H,door} from './town.js';
import {GN,TOWNS} from './data.js';
import {CITIES} from './city.js';
import {TIERS,tier,target} from './townstock.js';
import {cultOf} from './capitalart.js';
import {streets} from './streets.js';

const grade=size=>size<.3?0:size<1?1:size<2?2:size<3?3:4;
const clamp=v=>Math.min(2,Math.max(0,v));
export function locality(id=S.visiting){
 if(streets[id])return null;
 const home=!id||id==='home',tw=TOWNS.find(t=>t.id===(id||'home'));
 const village=home?(S.home?.town||S.town):null;
 const houses=home?Object.values(village?.bl||{}).filter(b=>b?.k==='house'&&!b.site):[];
 const p=CITIES[id]||{plan:'lane',size:houses.length>=30?3:houses.length>=17?2:houses.length>=8?1:.5};
 const rank=grade(p.size),months=S.y*12+S.m,sack=S.ecity?.[id]?.sacked;
 const fallen=S.fallen?.includes(id)||sack&&months-sack<24;
 // Read the economy without initialising stock or changing trade prices.
 const products=tw?.pro?.length?tw.pro:p.foreign?['hide','stock','iron']:['rice','tea'];
 let score=1;
 if(home){
  const fed=houses.filter(h=>h.fed!==false).length/Math.max(1,houses.length);
  score=.55*fed+.45*clamp((S.coin??1200)/(400+houses.length*180))
 }else if(tw){
  const purse=TIERS[tier(tw)].purse;
  const fill=products.reduce((sum,g)=>{
   const n=Math.max(1,target(tw,g));
   return sum+clamp((S.tstock?.[id]?.[g]??n)/n)
  },0)/products.length;
  score=.55*fill+.45*clamp((S.tpurse?.[id]??purse)/purse)
 }else if(S.ecity?.[id]?.str===0)score=.35;
 if(!home&&(S.siegeDamage?.[id]||S.civilLosses?.[id]||S.flight?.length))score*=recovery(S,id).prosperity;
 const wealth=fallen||score<.61?0:score>=1.24?2:1;
 const region=cultOf(id)==='liao'?'yanjing':cultOf(id)==='jin'?'dongjing':id;
 return {...p,region,home,id,rank,wealth,products,key:rank+'-'+wealth,owned:home||OWNED_IDS.fn().includes(id)}
}

export function townArrival(){
 // Follow the road component from the southern approach. Use side lanes
 // around interrupted streets and prefer a dry arrival tile.
 const queue=[[26,33]],seen=new Set();let best=null,cost=Infinity;
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i],c=at(x,z),index=z*W+x;
  if(!c||seen.has(index)||c.bi>=0||c.capb||(!c.road&&(isW(c)||c.deco||'HKS'.includes(c.t))))continue;
  seen.add(index);
  const distance=Math.hypot(x-26,z-14)+(c.road?0:2);
  if(!isW(c)&&distance<cost){best=[x,z];cost=distance}
  if(!cost)break;
  queue.push([x,z-1],[x-1,z],[x+1,z],[x,z+1])
 }
 return best||[26,33]
}

function survey(sc,p){
 const {rank,plan,north,products}=p;
 const lots=[],walls=[],protectedTiles=new Set();
 for(const b of blds()){
  for(let i=0;i<b.w;i++)protectedTiles.add((b.y+b.h)*W+b.x+i);
  const d=door(b);if(d)protectedTiles.add(d[1]*W+d[0])
 }
 const sx=Math.floor(sc.hp.x/32),sy=Math.floor((sc.hp.y-4)/32);
 protectedTiles.add(sy*W+sx);
 const free=(x,y)=>{
  const c=at(x,y);return c&&c.bi<0&&!c.capb&&!c.capw&&!c.rare&&!c.ore&&!c.deco&&!c.lair&&!c.stump&&!c.wild
 };
 function road(x,y){
  const c=at(x,y);if(!free(x,y)||c.road||!['G','P','F'].includes(c.t))return;
  c.road=1;c.t='G';c.wardRoad=1
 }
 const half=[5,8,11,15,18][rank],low=26-half,high=26+half;
 const rows=S.town.capd?[25,29,33]:[[21],[21,25],[21,25,10],[24,28,10,6],[24,28,10,6,32]][rank];
 for(const z of rows)for(let i=low;i<=high;i++)road(i,z);
 if(rank>=1)for(const x of [low,high])for(let z=10;z<=Math.max(...rows);z++)road(x,z)
 // Preserve existing paths. Only accept infill if every previously reachable
 // building approach and every new shop door stays in the same component.
 const offsets=[1,-1,W,-W],queue=new Int32Array(W*H);
 function reach(){
  const seen=new Uint8Array(W*H);let n=1;
  queue[0]=sy*W+sx;seen[queue[0]]=1;
  for(let i=0;i<n;i++){
   const k=queue[i],x=k%W,y=Math.floor(k/W);
   for(const delta of offsets){
    const next=k+delta;if(next<0||next>=W*H||seen[next])continue;
    const a=next%W,b=Math.floor(next/W);
    if(Math.abs(a-x)>1||at(a,b).bi>=0||!sc.walkable(a,b,x,y))continue;
    seen[next]=1;queue[n++]=next
   }
  }
  return seen
 }
 let accessible=reach();
 const must=[...protectedTiles].filter(i=>accessible[i]);
 function reserve(points,entry){
  if(points.some(([x,z])=>!free(x,z)||protectedTiles.has(z*W+x)||at(x,z).road||!['G','P','F'].includes(at(x,z).t)))return false;
  for(const [x,z] of points)at(x,z).capb=1;
  const next=reach();
  if(!next[entry]||must.some(i=>!next[i])){
   for(const [x,z] of points)delete at(x,z).capb;
   return false
  }
  for(const [x,z] of points){const c=at(x,z);c.capw=1;c.t='G'}
  accessible=next;must.push(entry);return true
 }
 const trade=plan==='port'?'Harbour':plan==='frontier'?'Horse market':plan==='canal'?'Canal':p.tea?'Tea hill':north?'North':'Willow';
 const limit=[2,5,10,18,27][rank];
 const candidates=[];
 for(const z of [...new Set([14,...rows,18,8,16,20,22,26])]){
  for(let x=low;x<high;x++){
   const c=at(x+1,z);if(!c?.road||isW(c)||!accessible[z*W+x+1])continue;
   candidates.push({x,z,priority:Math.abs(z-15)+Math.abs(x-26)*.29+((x*37+z*23)%13)*.23})
  }
 }
 candidates.sort((a,b)=>a.priority-b.priority);
 for(const {x,z} of candidates){
  if(lots.length>=limit)break;
  const i=lots.length,shop=i%3===0||rank>=2&&i%5===1;
  const w=shop?2:3,h=shop?2:3;
  const d=x+1,entry=z*W+d;
  const points=Array.from({length:w*h},(_,j)=>[x+j%w,z-h+Math.floor(j/w)]);
  if(!reserve(points,entry))continue;
  const g=products[lots.filter(l=>l.n>=6).length%products.length];
  const n=shop?6+(x+z)%3:rank<=1?0:(x+2*z)%5;
  const name=trade+(shop?' · '+(GN[g]||g)+' stall ':' Lane · Courtyard ')+(i+1);
  lots.push({x,y:z,w,h,door:d,n,name,g:shop?g:north?'wheat':'rice',outer:true})
 }
 // A fortified approach belongs to a prefecture or a frontier garrison.
 if(rank>=3||plan==='frontier'){
  for(const z of [rank===4?33:29,30,27,25,23,20]){
   const c=at(26,z);
   if(!c?.road||isW(c)||!accessible[z*W+26]||![z-1,z+1].every(y=>accessible[y*W+26]))continue;
   if(!reserve([[25,z],[27,z]],z*W+26))continue;
   walls.push({x:26.5,z:z+.5,w:3,h:1,gate:true,name:'South gate',to:[26,z]});
   for(const sign of [-1,1]){
    for(let i=2;i<=half;i++){
     const x=26+sign*i;
     if(!reserve([[x,z]],z*W+26))break;
     const end=walls.at(-1);
     if(end.gate||end.sign!==sign||end.w>=5)walls.push({x:x+.5,z:z+.5,w:1,h:1,sign,name:'Town wall'});
     else {end.x+=sign*.5;end.w++}
    }
    const last=walls.at(-1);if(last.sign===sign&&last.w>=2){last.tower=true;last.end=sign===1}
   }
   break
  }
 }
 return {lots,walls}
}

export function prepareSettlement(sc){
 const p=locality();if(!p)return;
 const t=S.town;
 if(!p.owned&&!t.quarters)t.quarters=survey(sc,p);
 const lots=t.quarters?.lots||[];
 sc.localWalls=[...(t.quarters?.walls||[])];
 sc.localVenues=lots.map(l=>({lot:l,domestic:true,name:l.name,room:l.n>=6?3:p.north?2:0,
  px:l.door*32+16,py:l.y*32+28,g:l.g}));

 // Older northern settlements reserve these lots in the original street plan.
 // They serve the local magistrate, not the imperial audience scene.
 for(const b of t.capd||[]){
  if(b.nb)continue;
  if(b.k==='jn_pal'||b.k==='lo_wall'){
   sc.localWalls.push({x:b.x+b.w/2,z:b.y+.5,w:b.w,h:1,name:'Ward wall'});continue
  }
  const record=streets[p.region]?.find(r=>r[0]===b.k&&r[1]===b.x&&r[2]===b.y);
  const g=record?.[7]||(/iron/.test(b.k)?'iron':/grain/.test(b.k)?'rice':/firewood/.test(b.k)?'logs':/horse/.test(b.k)?'stock':/rug/.test(b.k)?'silk':'hide');
  const name=record?(record[6]<0?'Prefect’s hall':record[5]):(GN[g]||g)+' stand '+(sc.localVenues.length+1);
  const lot={x:b.x,y:b.y+1,w:b.w,h:b.h,n:-1,g,name,regional:b.k,stand:!record};
  const x=record?.[8]??b.x+Math.floor(b.w/2),z=record?.[9]??b.y+1;
  let step=null;
  for(let r=0;r<=5&&!step;r++)for(let j=-r;j<=r&&!step;j++)for(let i=-r;i<=r;i++){
   if(Math.max(Math.abs(i),Math.abs(j))!==r||!at(x+i,z+j)||at(x+i,z+j).bi>=0)continue;
   if(sc.pathTo(x+i,z+j)){step=[x+i,z+j];break}
  }
  if(step)sc.localVenues.push({lot,domestic:true,name,room:record?Math.max(0,record[6]):3,
   px:step[0]*32+16,py:step[1]*32+28,g})
 }
}
