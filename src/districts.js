// Districts approximate the land supplied by a city. Build once per realm,
// without changing the campaign's terrain, passability or historical dates.
export function districts(w,h,cell,seats){
 const size=w*h,base=[],home=new Map(seats.map(s=>[s.id,s.origin]));
 const distance=new Float64Array(size).fill(Infinity),seat=new Array(size),queue=[];
 function offer(k,id,d){
  if(d>=distance[k]||base[k]!==home.get(id))return;
  distance[k]=d;seat[k]=id;(queue[d]??=[]).push(k)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const c=cell(x,y),k=x+w*y,id=c.ecity||c.town;
  base[k]=home.get(id)||(c.t==='S'?'sea':c.realm||'song');
  if(id&&home.has(id))offer(k,id,0)
 }
 for(let d=0;d<queue.length;d++)for(const k of queue[d]||[]){
  if(distance[k]!==d)continue;
  for(const n of [k-1,k+1,k-w,k+w]){
   if(n<0||n>=size||Math.abs(n%w-k%w)>1)continue;
   const c=cell(n%w,Math.floor(n/w));
   const cost=c.road?3:c.trail?4:'RCL'.includes(c.t)?13:'Mm'.includes(c.t)?17:'FH'.includes(c.t)?7:5;
   offer(n,seat[k],d+cost)
  }
 }
 return {seat,base,resolve(owners){
  const cells=base.map((r,i)=>owners.get(seat[i])||r);
  const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h?cells[y*w+x]:'sea';
  // Join edge midpoints through each vertex. A three-way junction terminates
  // each arc at the vertex instead of connecting unrelated frontiers.
  const edges=[];
  for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
   const ring=[at(x-1,y-1),at(x,y-1),at(x,y),at(x-1,y)],ends=[];
   for(let i=0;i<4;i++){
    const a=ring[i],b=ring[(i+1)%4];
    if(a!==b&&a!=='sea'&&b!=='sea')ends.push([x+[0,.5,0,-.5][i],y+[-.5,0,.5,0][i]])
   }
   if(ends.length===2)edges.push([...ends[0],x,y,...ends[1]]);
   else for(const p of ends)edges.push([...p,x,y,x,y])
  }
  return {at,edges,owners,cells}
 }}
}
