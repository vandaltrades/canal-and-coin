import {returnFamily} from './displacement.js';
import {recovery,yields} from './cityRecovery.js';
import {S,log,bus} from './state.js';
import {atHome,crewSize,blds,done} from './town.js';
import {GN,B} from './data.js';
import {ECITIES} from './ecities.js';
import {jobs,dispatched,bill,daysFor} from './siegeDamage.js';

const name=id=>ECITIES.find(c=>c.id===id)?.n||id;
const held=id=>!!S.ecity?.[id]?.held;
function stocks(){
 // Goods promised to outgoing porters are already spoken for.
 const stores=blds().filter(b=>done(b)&&B[b.k].kind==='store');
 const free=(b,g)=>Math.max(0,(b.st[g]||0)-(b.res?.[g]||0));
 const count=g=>stores.reduce((n,b)=>n+free(b,g),0);
 return {count,spend(cost){
  if(Object.entries(cost).some(([g,n])=>count(g)<n))return false;
  for(let [g,n] of Object.entries(cost))for(const b of stores){
   const amount=Math.min(free(b,g),n);
   if(amount)b.st[g]-=amount;
   n-=amount;if(!n)break
  }
  return true
 }}
}
export function dispatch(id,key){
 const job=S.siegeDamage?.[id]?.[key];
 if(!held(id)||!job||job.paid)return 'No repair available.';
 return atHome(()=>{
  if(dispatched(S)>=crewSize())return 'All builders are deployed.';
  if(!stocks().spend(bill(job)))return 'Not enough materials in Qingshui.';
  job.paid=true;
  log('Sent a builder and materials to '+name(id)+' for '+job.name+'.');
  return 'Builder dispatched to '+name(id)+'.'
 })
}
export function rebuild(days){
 if(!S.siegeDamage||!days)return;
 let available=atHome(crewSize);
 for(const id in S.siegeDamage)if(held(id)){
  const city=S.siegeDamage[id];
  for(const j of Object.values(city)){
   if(!j.paid||available--<=0)continue;
   j.work+=days;
   if(j.work+1e-8<daysFor(j))continue;
   if(j.evacuated)returnFamily(S,id,j.key);
   delete city[j.key];
   if(j.shop)log(name(id)+' · '+j.name+' has reopened.');
   log(name(id)+' · '+j.name+' restored. Builder returned to Qingshui.');
   bus.emit('repairFinished',id)
  }
  if(!Object.keys(city).length){delete S.siegeDamage[id];log(name(id)+' · Reconstruction complete.')}
 }
}
export function civicReport(id){
 const c=recovery(S,id),e=ECITIES.find(v=>v.id===id);
 const pay=e?yields(S,e):null;
 const percent=Math.round(c.prosperity*100);
 return '<div class="hint"><b>Prosperity '+percent+'%</b> · '+c.population+' residents · '+c.displaced+' displaced · '+c.dead+' dead<br>'+
  c.open+' of '+c.shops+' shops open'+(pay?' · '+pay.cash+' of '+e.inc+' cash per month':'')+
  '<progress style="width:100%;height:7px;accent-color:#708246" max="100" value="'+percent+'"></progress></div>'
}
export function repairsHTML(esc,only){
 if(!S.siegeDamage)return '';
 return atHome(()=>{
  const {count}=stocks(),available=Math.max(0,crewSize()-dispatched(S));
  let h='';
  for(const id in S.siegeDamage){
   const tasks=jobs(S,id);
   if(!tasks.length||only&&id!==only)continue;
   h+='<h3>'+esc(name(id))+' · Reconstruction</h3>';
   h+=civicReport(id);
   h+=held(id)?'<p class="hint">Qingshui has '+available+' builders available. Dispatch spends the listed goods once. Counts in brackets show available stock.</p>':'<p class="hint">Hold the city to send builders or resume work.</p>';
   for(const j of tasks){
    const cost=Object.entries(bill(j)),can=available&&cost.every(([g,n])=>count(g)>=n);
    const data=' data-city="'+esc(id)+'" data-site="'+esc(j.key)+'"';
    h+='<div class="plan"><div><b>'+esc(j.name)+'</b>'+(j.shop?' · Closed'+(GN[j.good]?' · '+GN[j.good]:''):'')+' · '+Math.floor(j.x)+', '+Math.floor(j.z)+'<br>';
    if(j.paid)h+='Builder · '+Math.floor(100*j.work/daysFor(j))+'% · '+Math.ceil(daysFor(j)-j.work)+' days left';
    else h+='<small>'+daysFor(j)+' days · '+cost.map(([g,n])=>n+' '+GN[g]+' ('+count(g)+')').join(' · ')+'</small>';
    h+='</div><div>';
    if(S.visiting===id)h+='<button class="mini" data-act="findRepair"'+data+'>View</button>';
    if(held(id)&&!j.paid)h+='<button class="btn" data-act="repair"'+data+(can?'':' disabled')+'>Rebuild</button>';
    h+='</div></div>'
   }
  }
  return h
 })
}
