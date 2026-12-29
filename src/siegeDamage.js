// City space is independent of the selected approach, camera and mesh IDs.
export const damageKey=(kind,x,z)=>kind+'_'+Math.round(x*100)+'_'+Math.round(z*100);
export function sectionsOf(p){
 const axis=p.vertical?'z':'x',size=p.vertical?'h':'w',len=p[size];
 if(p.gate||p.arch||len<=3)return [p];
 const count=Math.ceil(len/2),span=len/count;
 return Array.from({length:count},(_,i)=>({...p,[axis]:p[axis]-len/2+span*(i+.5),[size]:span,
  tower:p.tower&&i===(p.end?count-1:0)}))
}
export function damageReport(site,gateDamage){
 const out=[];
 function record(kind,p,damage,name){
  if(!(damage>0)||p.temporary)return;
  const {x,z,w,h}=p;
  const household=kind==='house'?{shop:p.shop??null,residents:p.residents??3,dead:p.dead||0,good:p.good??null}:{};
  out.push({...household,key:damageKey(kind,x,z),kind,x,z,w,h:h||1,name,damage:Math.min(1,damage)})
 }
 for(const s of site.sections)record('wall',s.part,s.damage,s.damage>=1?'Breached wall':'Damaged wall');
 record('gate',site.gate,gateDamage,site.gate.name||'City gate');
 for(const t of site.targets)if(t.timber?.burn)record('house',t.lot,1,t.name);
 return out
}
export function mergeDamage(sites,report){
 for(const r of report){
  const old=sites[r.key];
  if(!old||r.damage>old.damage)sites[r.key]={...r,work:0}
 }
}
export function bill(job){
 const scale=job.damage;
 if(job.kind==='wall')return {stone:Math.ceil(10*scale),logs:Math.ceil(3*scale)};
 if(job.kind==='gate')return {planks:Math.ceil(6*scale),iron:Math.ceil(2*scale)};
 const size=Math.max(1,Math.ceil(job.w*job.h/9));
 return {planks:3*size,tiles:2*size}
}
export const daysFor=job=>Math.max(1,Math.ceil(Object.values(bill(job)).reduce((a,b)=>a+b,0)/3));
export const stage=job=>job?.paid?1+Math.floor(job.work/daysFor(job)*3):0;
export const jobs=(S,id=S.visiting)=>Object.values(S.siegeDamage?.[id]||{});
export function dispatched(S){
 let n=0;
 for(const id in S.siegeDamage)if(S.ecity?.[id]?.held)for(const j of jobs(S,id))if(j.paid)n++;
 return n
}
