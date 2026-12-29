// Each household is counted once, whether travelling, sheltered or returning.
export function counts(S,id){
 let away=0,guests=0,missing=0;
 for(const p of S.flight||[]){
  if(p.from===id)away+=p.n;
  if(p.to===id&&p.stay){guests+=p.n;missing+=p.missing||0}
 }
 return {dead:S.civilLosses?.[id]||0,away,guests,missing}
}
export function position(p,offset=0){
 const at=Math.max(0,Math.min(p.i-offset,p.path.length-1));
 const k=Math.min(Math.floor(at),p.path.length-2),f=at-k;
 const [x,z]=p.path[k],[a,b]=p.path[k+1];
 return [x+(a-x)*f,z+(b-z)*f,a-x,b-z]
}
// Parties leaving together can share a road before the junction.
export function roadCount(parties,p){
 const [x,z]=position(p);
 let total=p.n;
 for(const q of parties){
  if(p===q||q.stay||!!p.back!==!!q.back)continue;
  const [u,v]=position(q);
  if(Math.hypot(x-u,z-v)>.01)continue;
  if(q.id<p.id)return 0;
  total+=q.n
 }
 return total
}
export function settleLosses(S,id,report,available,routes){
 S.flight??=[];S.civilLosses??={};
 const groups=[];
 for(const hit of report){
  if(hit.kind!=='house'||S.siegeDamage?.[id]?.[hit.key])continue;
  const people=Math.min(Math.max(0,available),hit.residents||0);
  available-=people;
  const dead=Math.min(people,hit.dead||0);
  S.civilLosses[id]=(S.civilLosses[id]||0)+dead;
  hit.residents=people-dead;
  if(!hit.residents||!routes.length)continue;
  hit.evacuated=true;
  const route=routes.reduce((a,b)=>(a.n||0)<=(b.n||0)?a:b);
  if(!route.n){
   route.id=S.nextFlight=(S.nextFlight||0)+1;
   route.n=0;route.from=id;route.i=0;route.families={};
   groups.push(route)
  }
  route.families[hit.key]=hit.residents;route.n+=hit.residents
 }
 S.flight.push(...groups);
 return groups
}
export function returnFamily(S,id,key){
 for(const p of (S.flight||[]).slice()){
  const n=p.families[key];
  if(p.from!==id||p.back||!n)continue;
  delete p.families[key];p.n-=n;
  p.missing=Math.min(p.missing||0,Math.ceil(p.n/4));
  if(p.i>0)S.flight.push({from:id,to:p.to,n,back:true,families:{[key]:n},
   id:S.nextFlight=(S.nextFlight||0)+1,path:p.path.slice().reverse(),i:p.path.length-1-p.i})
 }
 if(S.flight)S.flight=S.flight.filter(p=>p.n>0)
}
export function advance(S,days,cost,feed,arrive){
 if(!S.flight?.length||days<=0)return;
 for(const p of S.flight){
  let left=days;
  while(!p.stay&&left>0&&p.i<p.path.length-1){
   const k=Math.floor(p.i),step=cost(...p.path[k+1])*1.8;
   const d=(k+1-p.i)*step;
   if(left<d){p.i+=left/step;left=0}
   else{left-=d;p.i=k+1}
  }
  if(!p.stay&&p.i>=p.path.length-1){
   if(p.back){p.done=true;arrive(p);continue}
   p.stay=true;p.rations=30;feed(p);arrive(p)
  }
  if(p.stay){
   p.rations-=left;
   while(p.rations<=0){p.rations+=30;feed(p)}
  }
 }
 S.flight=S.flight.filter(p=>!p.done)
}
