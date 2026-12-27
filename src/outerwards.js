import {S} from './state.js';
import {at,isW,W} from './town.js';

// Coordinates are in town tiles. Entries persist with each city, including
// installations that already have the first generation of residential plots.
const schemes={
 kaifeng:['East Bian Wharf','Lantern Lane','South Silk Market','Willow Court',
  [['tea','Tea house'],['silk','Silk merchant'],['porcelain','Kiln shop'],['buns','Steamer'],['paper','Stationer'],['wine','Wine shop']]],
 yanjing:['Eastern Landing','Weavers’ Lane','Caravan Bazaar','Temple Ward',
  [['hide','Saddlery'],['silk','Brocade shop'],['rice','Grain hall'],['tea','Tea room'],['cocoon','Spinners'],['arom','Incense dealer']]],
 dongjing:['River Landing','Pine Lane','Fur Exchange','Birch Ward',
  [['fish','Fishmonger'],['hide','Tannery'],['iron','Hardware shop'],['logs','Timber yard'],['game','Game butcher'],['wine','Tavern']]]
};
export function outskirts(){
 const town=S.town,id=S.visiting,plan=schemes[id];
 if(!plan||town.outerWards)return;
 const k=id==='kaifeng',j=id==='dongjing',west=k?24:22,south=k?43:41;
 const free=c=>c&&c.bi<0&&!c.capb&&!c.capw&&!c.rare&&!c.ore&&!c.deco&&!c.lair&&!c.stump;
 const ground=c=>free(c)&&['G','P','F'].includes(c.t);
 function water(x,y){
  const c=at(x,y);
  if(!ground(c)||c.road&&!c.wardRoad)return;
  c.t='C';c.wild=0;c.road=0;c.wardRoad=0;c.wharfCanal=1
 }
 for(let y=9;y<=(k?34:33);y++)water(54,y);
 if(k){
  for(let x=42;x<=43;x++)water(x,18);
  water(43,19);
  for(let x=43;x<54;x++)water(x,20)
 }
 function street(x,y,bridge=false){
  const c=at(x,y);
  if(!free(c))return;
  if(isW(c)){
   if(!bridge)return;
   c.stoneBr=1
  }else if(ground(c))c.t='G';else return;
  c.road=1;c.wardRoad=1;c.wild=0
 }
 const eastRows=[9,14,19,west,k?28:27,k?33:31];
 for(const y of eastRows)for(let x=42;x<=60;x++)street(x,y,y===14||y===west||y===eastRows[5]);
 for(const x of [48,53,55,60])for(let y=6;y<south;y++)street(x,y,true);
 for(let x=2;x<=64;x++){
  if(x<=20)street(x,west,true);
  if(x>=59)street(x,14,true);
  if(x>=6&&x<60)street(x,south-1,true)
 }
 for(let z=west;z<=south+2;z++){
  if(z<south)street(6,z);
  street(26,z,true);
  if(id==='yanjing'&&z>=south-1)street(28,z,true)
 }
 // Preserve enough unbroken navigable water between the bridge crossings.
 for(let y=10;y<=33;y++){
  const c=at(54,y);
  if(c.wharfCanal&&![14,west,eastRows[5]].includes(y))c.road=0
 }
 // All loading fronts face a real road. Do not build across an existing
 // threshold, even if the street texture hasn't been laid there yet.
 const steps=new Set(town.wards.map(b=>b.y*W+b.door));
 const lots=[];
 function row(start,end,y,market,quarter,depth=2){
  for(let x=start;x<=end-1;){
   const seed=x*31+y*17+lots.length*3+Math.floor(x/7),wide=!market&&depth>1&&x+2<=end;
   let w=wide?3:2;
   const cells=[];
   for(let i=x;i<x+w;i++)for(let z=y-depth;z<y;z++){
    const c=at(i,z);
    if(!ground(c)||c.road||steps.has(z*W+i)||at(i,z-1)?.bi>=0||
       i===S.hero.x&&z===S.hero.y)break;
    cells.push(c)
   }
   const door=x+1,front=at(door,y);
   if(cells.length!==w*depth||!front?.road||isW(front)||front.capb||front.bi>=0){x++;continue}
   const [good,title]=plan[4][(seed+Math.floor(y/3))%6];
   const n=market?6+seed%3:seed%5;
   const g=market?good:j?'logs':k?'tea':'rice';
   const name=plan[quarter]+' · '+(market?title:'Courtyard')+' '+(lots.length+1);
   for(const c of cells){c.capw=1;c.capb=1;c.wild=0;c.t='G'}
   lots.push({x,y,w,h:depth,n,door,g,name,outer:true});steps.add(y*W+door);
   x+=w
  }
 }
 for(const y of eastRows){
  const shop=y===14||y===west||y===19;
  for(const [a,b] of [[42,47],[49,52],[56,59]])row(a,b,y,shop,shop?0:1,shop?2:3)
 }
 for(const y of [west,k?28:j?26:27,k?33:31,k?38:36,south-1]){
  const shop=y===west||y===south-1;
  for(const [a,b] of [[7,24],[28,59]])row(a,b,y,shop,shop?2:3)
 }
 // Tightly grouped homes along the east and south approaches.
 for(let x=49;x<=59;x++)if(x!==54)street(x,5);
 for(let z=5;z<=9;z++)street(60,z);
 for(let x=49;x<=59;x++)if(x!==54)street(x,k?38:36);
 for(const y of [5,k?38:36])for(const [a,b] of [[49,52],[56,59]])row(a,b,y,false,1,3);
 // Shallow row houses line cross lanes behind the larger trading courts.
 for(const y of [11,16,21]){
  for(const [a,b] of [[40,47],[49,52],[56,59]]){
   if(!at(a-1,y)?.road&&!at(b+1,y)?.road)continue;
   for(let x=a;x<=b;x++)street(x,y);
   row(a,b,y,false,1,1)
  }
 }
 // Discard unreachable lots instead of pointing at an unrelated building.
 const seen=new Set(),queue=[town.heart];
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i],c=at(x,y),key=y*W+x;
  if(!c||seen.has(key)||c.capb||c.bi>=0||!c.road&&(isW(c)||'SHK'.includes(c.t)||c.deco&&!c.capw))continue;
  seen.add(key);queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])
 }
 for(const b of lots){
  if(seen.has(b.y*W+b.door)){town.wards.push(b);continue}
  for(let x=b.x;x<b.x+b.w;x++)for(let z=b.y-b.h;z<b.y;z++){
   const c=at(x,z);delete c.capw;delete c.capb
  }
 }
 town.outerWards=1
}
