import {layWards} from './wards.js';
import {S} from './state.js';
import {genCity,CITIES} from './city.js';
import {prepareStreet} from './district.js';
import {prepareSettlement,townArrival,locality} from './settlements.js';
import {at,isW,W} from './town.js';
import {streets} from './streets.js';

// Survey a detached town. No await, map change, or writes to visited lots.
export function surveyCity(id){
 if(!CITIES[id])return null;
 const prior={town:S.town,visiting:S.visiting,people:S.people};
 try{
  const source=prior.visiting===id?prior.town:S.xt?.[id]?.town||genCity(id).town;
  const t=S.town=structuredClone(source);S.visiting=id;
  let local=[];
  let walls=t.ramparts;
  if(streets[id]){
   if(!walls?.length)prepareStreet();
   layWards();walls=t.ramparts||[]
  }else{
   const [x,z]=townArrival();
   const sc={hp:{x:x*32+16,y:z*32+16},walkable:(x,y)=>{const c=at(x,y);return c&&!c.capb&&(c.road||!isW(c))},pathTo:()=>null};
   prepareSettlement(sc);walls=sc.localWalls;local=sc.localVenues.map(v=>v.lot)
  }
  const lots=[];
  for(const [k,x,y,w,h,name,room,g,door] of streets[id]||[]){
   if(t.capd.some(b=>b.x===x&&b.y===y&&b.k===k))
    lots.push([x+w/2,y+1-h/2,w,h,k,{name,room,g,door:door==null?x+w/2:door+.5}])
  }
  if(!streets[id])for(const b of t.capd||[]){
   if(b.nb||!(/brick_gate|palisade_gate|court|great_hall|tile_hall/.test(b.k)))continue;
   const court=/court|great_hall/.test(b.k);
   lots.push([b.x+b.w/2,b.y+1-b.h/2,b.w,b.h,b.k,{name:court?'Prefect’s hall':'Ward hall',room:court?-1:1}])
  }
  for(const b of [...(t.wards||[]),...local]){
   lots.push([b.x+b.w/2,b.y-b.h/2,b.w,b.h,b.regional||b.name,{...b,room:b.regional==='lo_court'?-1:1,door:b.door==null?b.x+b.w/2:b.door+.5}])
  }
  for(const b of Object.values(t.bl||{}))if(b&&!b.site)
   lots.push([b.x+b.w/2,b.y+b.h/2,b.w,b.h,b.k,{name:b.k,building:true,id:b.id,l:b.l,population:b.k==='house'?b.p:0}]);
  const cells=[];
  for(const [i,c] of t.t.entries())if(c&&(c.road||isW(c)))cells.push([i%W+.5,Math.floor(i/W)+.5,c.road?1:2]);
  return {id,region:locality()?.region||id,walls,lots,cells}
 }finally{Object.assign(S,prior)}
}
