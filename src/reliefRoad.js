// Saved expeditions use the same fractional road coordinates as households.
export const headcount=m=>Object.values(m.men||{}).reduce((a,b)=>a+b,0);
export const loads=m=>Object.values(m.cargo||{}).reduce((a,b)=>a+b,0);
export function march(m,days,cost,limit=m.path.length-1,blocked){
 while(days>0&&m.i<limit){
  const k=Math.floor(m.i),end=Math.min(k+1,limit);
  if(m.i===k&&blocked?.(m,m.path[k],m.path[k+1]))return;
  const price=cost(...m.path[k+1])*(m.cart?1.25:.65);
  const time=(end-m.i)*price;
  m.i=time<=days?end:m.i+days/price;
  if(m.i===k+1)delete m.clearance;
  days-=time
 }
}
export function turn(m){
 m.back=true;
 m.path.reverse();
 m.i=m.path.length-1-m.i
}
function subtract(items,n){
 for(const k in items){
  const take=Math.min(items[k],n);
  items[k]-=take;n-=take;
  if(!n)break
 }
}
export function applyBattle(S,p,guard,outcome){
 const men=guard?.men||{};
 let lost=0;
 for(const [key,n] of Object.entries(outcome.casualties[0])){
  const k= Math.min(n,men[key]||0);
  if(k){men[key]-=k;lost+=k}
 }
 const n=Math.min(outcome.protectedLoss,p.cart?loads(p):p.n);
 if(p.cart)subtract(p.cargo,n);
 else{
  subtract(p.families,n);
  p.n-=n;S.civilLosses??={};
  S.civilLosses[p.from]=(S.civilLosses[p.from]||0)+n
 }
 return outcome.reason+'. '+lost+' guards lost · '+n+(p.cart?' supplies lost.':' civilians lost.')
}
