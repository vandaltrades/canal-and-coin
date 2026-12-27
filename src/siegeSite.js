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
  let walls=t.ramparts;
  if(streets[id]){
   if(!walls?.length)prepareStreet();
   walls=t.ramparts||[]
  }else{
   const [x,z]=townArrival();
   const sc={hp:{x:x*32+16,y:z*32+16},walkable:(x,y)=>{const c=at(x,y);return c&&!c.capb&&(c.road||!isW(c))},pathTo:()=>null};
   prepareSettlement(sc);walls=sc.localWalls
  }
  const lots=[...(t.capd||[]).filter(b=>!b.nb).map(b=>[b.x+b.w/2,b.y+1-b.h/2,b.w,b.h,b.k]),
   ...Object.values(t.bl||{}).filter(b=>b&&!b.site).map(b=>[b.x+b.w/2,b.y+b.h/2,b.w,b.h,b.k]),
   ...(t.quarters?.lots||[]).map(b=>[b.x+b.w/2,b.y-b.h/2,b.w,b.h,b.name])];
  const cells=[];
  for(const [i,c] of t.t.entries())if(c&&(c.road||isW(c)))cells.push([i%W+.5,Math.floor(i/W)+.5,c.road?1:2]);
  return {id,region:locality()?.region||id,walls,lots,cells}
 }finally{Object.assign(S,prior)}
}
