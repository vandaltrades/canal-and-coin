// Saved expeditions use the same fractional road coordinates as households.
export const headcount=m=>Object.values(m.men||{}).reduce((a,b)=>a+b,0);
export const loads=m=>Object.values(m.cargo||{}).reduce((a,b)=>a+b,0);
export function march(m,days,cost,limit=m.path.length-1){
 while(days>0&&m.i<limit){
  const k=Math.floor(m.i),end=Math.min(k+1,limit);
  const price=cost(...m.path[k+1])*(m.cart?1.25:.65);
  const time=(end-m.i)*price;
  m.i=time<=days?end:m.i+days/price;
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
export function raid(S,p,guard,strength){
 const power=Object.entries(guard?.men||{}).reduce((a,[k,n])=>a+n*({cav:6,xbow:4,archer:4,spear:3,gar:3}[k]||3),0);
 if(power>=strength)return 'Escorts drove off the bandits.';
 const losses=Math.min(headcount(guard||{}),Math.ceil((strength-power)/10));
 if(losses)subtract(guard.men,losses);
 const prefix=losses?losses+' guards lost. ':'';
 const fraction=Math.min(.75,(strength-power)/90);
 if(p.cart){
  const lost=Math.ceil(loads(p)*fraction);
  subtract(p.cargo,lost);
  return prefix+lost+' relief supplies stolen.'
 }
 const dead=Math.min(p.n,Math.ceil(p.n*fraction));
 subtract(p.families,dead);p.n-=dead;
 S.civilLosses??={};
 S.civilLosses[p.from]=(S.civilLosses[p.from]||0)+dead;
 return prefix+dead+(dead===1?' civilian killed.':' civilians killed.')
}
