// Every overland frontier edge belongs to a sector. Prefer sites on roads or
// in valleys, and keep adjacent approaches under the same watch.
export function crossings(map,w,h,cell){
 const candidates=[],posts=[],lanes=new Map();
 const edge=(a,b)=>[a.join(','),b.join(',')].sort().join(':');
 const land=c=>c&&!['S','L'].includes(c.t)&&(!'RC'.includes(c.t)||c.road);
 const hills=c=>c&&'MmH'.includes(c.t);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const [dx,dy] of [[1,0],[0,1]]){
  const A=[x,y],B=[x+dx,y+dy],ra=map.at(...A),rb=map.at(...B);
  if(ra===rb||!land(cell(...A))||!land(cell(...B)))continue;
  if([ra,rb].some(r=>!['song','liao','jin','xia'].includes(r)))continue;
  const [a,b]=rb==='song'?[B,A]:[A,B],r=map.at(...b),l=map.at(...a);
  const ca=cell(...a),cb=cell(...b);
  const road=!!((ca.road||ca.town||ca.ecity)&&(cb.road||cb.town||cb.ecity));
  const high=hills(ca)||hills(cb)||[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>hills(cell(b[0]+i,b[1]+j)));
  const seat=map.district(...b);
  const score=(road?10:0)+(high?3:0)+(ca.trail||cb.trail?2:0)-(ca.town||cb.town||ca.ecity||cb.ecity?4:0);
  candidates.push({a,b,r,l,seat,score,road,high,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2})
 }
 candidates.sort((a,b)=>b.score-a.score);
 for(const p of candidates){
  let best,range=5;
  for(const q of posts){
   if(q.r!==p.r||q.l!==p.l||q.seat!==p.seat)continue;
   const d=Math.hypot(q.x-p.x,q.y-p.y);
   if(d<range){range=d;best=q}
  }
  if(!best){
   p.id=[p.l,p.r,p.seat||'wild',p.x*2,p.y*2].join('-');
   p.kind=p.high?'Pass':p.road?'Fort':'Checkpoint';
   posts.push(p);best=p
  }
  lanes.set(edge(p.a,p.b),best)
 }
 return {posts,at:(a,b)=>lanes.get(edge(a,b))}
}
export function passage(state,post,army,inbound,war,guarded){
 if(!post)return null;
 if(state?.taken||!inbound)return null;
 if(army)return 'challenge';
 if(guarded&&!war)return null;
 return war?'blockade':'inspection'
}
