import {campSpot,roadTick,escortHTML,campHTML,missionHTML,ration} from './camps.js';
import {S,log} from './state.js';
import {TOWNS} from './data.js';
import {CITIES,genCity} from './city.js';
import {ECITIES} from './ecities.js';
import {cheapest,dayCost} from './realm.js';
import {stock,take} from './townstock.js';
import {advance,settleLosses,counts} from './displacement.js';
import {recovery} from './cityRecovery.js';

const staples=['rice','wheat','soy','greens','fish','buns','game','lotus'];
const town=id=>TOWNS.find(t=>t.id===id);
const name=id=>(town(id)||ECITIES.find(e=>e.id===id))?.n||id;
function shelterRoutes(id){
 const origin=ECITIES.find(e=>e.id===id)||town(id);
 if(!origin)return [];
 const distance=t=>Math.hypot(origin.x-t.x,origin.y-t.y);
 const nearby=TOWNS.filter(t=>!t.home&&t.id!==id&&CITIES[t.id]&&!S.fallen?.includes(t.id))
  .sort((a,b)=>distance(a)-distance(b));
 const routes=[];
 for(const t of nearby){
  const path=cheapest([origin.x,origin.y],campSpot(t.id),(c,x,y)=>
   c.road||c.town||c.ecity ? .5 : 'SRCLM'.includes(c.t)||c.lair?1e9:dayCost(x,y)*2);
  if(!path||path.length<2)continue;
  routes.push({to:t.id,path});
  if(routes.length===4)break
 }
 const days=r=>r.path.reduce((a,p)=>a+dayCost(...p),0);
 return routes.sort((a,b)=>days(a)-days(b)).slice(0,2)
}
export function evacuate(id,report){
 if(!report.some(j=>j.kind==='house'))return;
 const available=recovery(S,id).population;
 const groups=settleLosses(S,id,report,available,shelterRoutes(id));
 for(const p of groups){
  S.hostPopulation??={};
  if(S.hostPopulation[p.to]==null){
   const city=S.xt?.[p.to]?.town||genCity(p.to).town;
   S.hostPopulation[p.to]=Object.values(city.bl).reduce((n,b)=>n+(b?.k==='house'?b.p||0:0),0)
  }
  log(p.n+' civilians left '+name(id)+' for '+name(p.to)+'.')
 }
}
function feed(p){
 const t=town(p.to);
 let need=ration(p.to,Math.ceil(p.n/4));
 for(const g of staples){
  const n=Math.min(need,Math.max(0,Math.floor(stock(t,g))));
  if(n){take(t,g,n);need-=n}
  if(!need)break
 }
 p.missing=need;
 if(need)log(name(p.to)+' needs '+need+' more food for refugees.')
}
export function reliefTick(days){
 if(!S.flight?.length&&!S.reliefRuns?.length&&!S.campStock)return;
 while(days>0&&!S.roadBattle){
  const d=Math.min(.2,days);days-=d;
  advance(S,d,dayCost,feed,p=>log(p.n+(p.back?' residents returned to '+name(p.from):' refugees reached '+name(p.to))+'.'));
  roadTick(d)
 }
}
export function reliefHTML(esc,only){
 let h=only?'':missionHTML(esc);
 for(const [id,n] of Object.entries(S.civilLosses||{}))if(n&&(!only||only===id))
  h+='<p>'+esc(name(id))+' · '+n+(n===1?' civilian death · ':' civilian deaths · ')+counts(S,id).away+' away</p>';
 for(const p of S.flight||[])if(!p.stay&&(!only||p.from===only||p.to===only)){
  const to=p.back?p.from:p.to;
  h+='<p>'+p.n+(p.back?' returning to ':' fleeing to ')+esc(name(to))+' · '+Math.floor(100*p.i/(p.path.length-1))+'%'+
   ' <button class="mini" data-act="trackFlight" data-id="'+p.id+'">View route</button>'+escortHTML(p)+'</p>'
 }
 for(const id of new Set((S.flight||[]).filter(p=>p.stay).map(p=>p.to))){
  if(only&&id!==only)continue;
  const c=recovery(S,id),t=town(id),food=staples.reduce((a,g)=>a+stock(t,g),0);
  h+='<p><b>'+esc(t.n)+'</b> · '+c.population+' residents (+'+c.guests+' refugees)<br>'+
   food+' food in stock · '+S.flight.filter(p=>p.stay&&p.to===id).reduce((n,p)=>n+Math.ceil(p.n/4),0)+' needed every 30 days<br>'+Math.round(c.prosperity*100)+'% prosperity'+(c.missing?' · Short '+c.missing+' food':'')+'</p>'+campHTML(id)
 }
 return h?'<h3>Civilians and relief</h3>'+h:''
}
