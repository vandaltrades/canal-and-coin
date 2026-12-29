import {counts} from './displacement.js';
import {damageKey,daysFor,jobs} from './siegeDamage.js';

// Use the unrotated city survey for both the battle and the monthly accounts.
export function business(k,d){
 if(d.room<0)return false;
 if(d.building)return /shop|inn|brew|mill|kiln|market|exchange|wharf|smith|weav|teahouse|ranch|saltw|saw|forge|workshop|bakery|silk/.test(k);
 if(d.n!=null)return d.n>=6||!!d.stand;
 return !!d.stand||d.room===3||!!d.g&&!/residence|court|temple|hall|gate/i.test(k)
}
export function occupants(k,d){
 if(d.room<0)return 0;
 if(d.population)return d.population;
 if(business(k,d))return 3;
 if(d.n!=null&&d.n<5||k==='house')return 5;
 return 2
}
export function census(plan){
 let shops=0,people=0,ward=0;
 const producers={};
 for(const [,,,,k,d] of plan.lots){
  if(business(k,d)){
   shops++;
   if(d.g)producers[d.g]=(producers[d.g]||0)+1
  }
  people+=d.population||0;
  ward+=occupants(k,d)
 }
 return {shops,people:people||ward,producers}
}
export function closed(S,b,id=S.town?.city){
 return !!S.siegeDamage?.[id]?.[damageKey('house',b.x+b.w/2,b.y+b.h/2)]
}
export function recovery(S,id,base){
 const sites=jobs(S,id),survey=S.siegeCensus?.[id];
 const {dead,away:travellers,guests,missing}=counts(S,id);
 let away=travellers,blocked=0,shut=0;
 for(const j of sites){
  const remaining=Math.max(0,1-j.work/daysFor(j));
  if(j.kind==='house'){
   if(!j.evacuated)away+=Math.ceil((j.residents??3)*remaining);
   if(j.shop??/market|shop|stall|saddlery|bazaar|trade|inn|smith/i.test(j.name))shut++
  }else blocked+=j.damage*remaining*(j.kind==='gate'?.12:.07)
 }
 const capacity=base??survey?.people??S.hostPopulation?.[id]??Math.max(60,away);
 const survivors=Math.max(0,capacity-dead);
 const displaced=Math.min(survivors,away),population=survivors-displaced+guests;
 const shops=Math.max(shut,survey?.shops??12);
 const staffed=capacity?(survivors-displaced)/capacity:1;
 const unsheltered=Math.max(0,guests-3*(S.campStock?.[id]?.logs||0));
 const strain=Math.min(.55,(guests*.25+unsheltered*.5)/Math.max(16,capacity)+.09*missing);
 const open=shops-shut;
 // Shop receipts are part of existing holding income. A closed counter
 // contributes nothing until its final repair. Housing and access recover
 // progressively without creating any extra revenue at full health.
 const activity=(1-strain)*(1-Math.min(.6,blocked))*(.25+.75*staffed);
 const prosperity=activity*(shops ? .45+.55*open/shops : 1);
 return {dead,guests,missing,capacity,population,displaced,shops,open,shut,prosperity,activity}
}
export function yields(S,e){
 const c=recovery(S,e.id),scale=n=>Math.round((n||0)*c.prosperity);
 return {...c,cash:scale(e.inc),horses:scale(e.horses),salt:scale(e.salt)}
}
export function production(S,id,g){
 const count=S.siegeCensus?.[id]?.producers?.[g];
 if(!count)return recovery(S,id).prosperity;
 const burnt=jobs(S,id).filter(j=>j.shop&&j.good===g).length;
 return recovery(S,id).activity*Math.max(0,1-burnt/count)
}
