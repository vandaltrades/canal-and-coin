// Reverse search from all living opponents. A cell's entry cost is the
// same from every neighbour, so the first settled parent is optimal.
// Eight rotating queues cover costs 1..7 without a heap per soldier.
export function battleRoutes(w,valid,index){
 const size=valid.length,offsets=[1,-1,w,-w];
 const pending=new Int32Array(size),buckets=new Int32Array(8);
 const cost=new Int32Array(size),source=new Int32Array(size);
 const load=new Uint8Array(size);
 let updateAt=-1;
 function update(time,team,opponents){
  if(time<updateAt)return;
  updateAt=time+1.25;
  cost.fill(0);load.fill(0);buckets.fill(-1);
  let remaining=0;
  for(const u of team)if(u.hp){
   const k=index(u.px,u.pz);
   if(!load[k])remaining++;
   load[k]=Math.min(6,load[k]+(u.mounted?3:2))
  }
  // Search through every occupied approach, plus room to move before
  // the next refresh. Empty-team queries still build a complete field.
  const bounded=remaining>0&&size>65536;
  let left=0,limit=Infinity;
  for(const u of opponents)if(u.hp){
   const k=index(u.px,u.pz);
   if(cost[k])continue;
   if(load[k])remaining--;
   source[k]=u.i;cost[k]=1;pending[k]=buckets[1];buckets[1]=k;left++
  }
  for(let distance=1;left&&distance<=limit;distance++){
   if(bounded&&!remaining&&limit===Infinity)limit=distance+32;
   const b=distance&7;
   while(buckets[b]!==-1){
    const k=buckets[b];buckets[b]=pending[k];left--;
    for(let j=0;j<4;j++){
     const n=k+offsets[j];
     if(!valid[n]||cost[n])continue;
     if(load[n])remaining--;
     const c=distance+1+load[n];
     source[n]=source[k];cost[n]=c;
     pending[n]=buckets[c&7];buckets[c&7]=n;left++
    }
   }
  }
 }
 function target(u){
  const k=index(u.px,u.pz);return cost[k]?source[k]:-1
 }
 function guide(u,out,space){
  const x=Math.round(u.px),z=Math.round(u.pz),k=index(x,z);
  let best=cost[k],dx=0,dz=0;
  // Vary equal-cost choices by file to avoid funnelling every rank to
  // one bank. Only cut diagonally where both orthogonal tiles are dry.
  for(let i=0;i<4;i++){
   const d=offsets[(i+u.i)%4],c=cost[k+d];
   if(c&&c<best){best=c;dx=Math.abs(d)===1?d:0;dz=dx?0:d/w}
  }
  if(!dx&&!dz)return false;
  const across=dx?w:1;
  for(let i=0;i<2;i++){
   const sign=(i+u.i)%2?1:-1;
   const n=k+dx+w*dz+across*sign;
   if(valid[k+across*sign]&&cost[n]&&cost[n]<best){
    if(dx)dz=sign;else dx=sign;
    break
   }
  }
  if(space&&space[k+dx+w*dz]>=2){
   // Sidestep a stopped file toward an open, comparable lane. Never
   // cut through a wall or the wet corner of a diagonal tile.
   let score=cost[k]+2;
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const n=k+i+w*j;
    if(!(i||j)||!cost[n]||!valid[k+i]||!valid[k+w*j]||space[n]>=2)continue;
    const price=cost[n]+space[n]+((u.i&1)?i:-i)*.1;
    if(price<score){score=price;dx=i;dz=j}
   }
  }
  out[0]=x+dx-u.px;out[1]=z+dz-u.pz;
  return true
 }
 return {update,target,guide}
}
