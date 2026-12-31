import {rat} from './realm.js';
import {relief} from './world3d.js';

// Sample the same continuous height function and road centres as the realm.
// The tactical grid uses metres, with 14 metres to one strategic tile.
export function survey(x,y,total,gate){
 const radius=Math.max(56,Math.ceil(Math.sqrt(total)*1.9+24)),w=radius*2+1;
 const size=w*w,origin=radius*w+radius;
 const height=new Float32Array(size),kind=new Uint8Array(size),valid=new Uint8Array(size);
 const idx=(a,b)=>origin+Math.round(a)+w*Math.round(b);
 const wet=c=>c&&!c.town&&!c.ecity&&'RCLS'.includes(c.t);
 const lane=c=>c&&(c.road||c.trail||c.town||c.ecity);
 const centre=(i,j)=>wet(rat(i,j))?[i+.5,j+.5]:[i+.5+.105*Math.sin(j*1.7+i),j+.5+.105*Math.cos(i*1.35-j)];
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 let seed=origin,best=Infinity;
 for(let b=-radius;b<=radius;b++)for(let a=-radius;a<=radius;a++){
  const X=x+.5+a/14,Y=y+.5+b/14,i=Math.floor(X),j=Math.floor(Y),c=rat(i,j),n=idx(a,b);
  if(!c){kind[n]=3;height[n]=-.6;continue}
  const [u,v]=centre(i,j);let road=false;
  if(lane(c))for(const [dx,dy] of dirs)if(lane(rat(i+dx,j+dy))){
   const [p,q]=centre(i+dx,j+dy),l=p-u,m=q-v;
   const t=Math.max(0,Math.min(1,((X-u)*l+(Y-v)*m)/(l*l+m*m)));
   if(Math.hypot(X-u-t*l,Y-v-t*m)<(c.trail?.081:.125))road=true
  }
  const u1=X+.067*Math.sin(Y*4+X*2)+.028*Math.cos(Y*8)-.5;
  const v1=Y+.09*Math.cos(X*3-Y)+.045*Math.cos(X*7+Y)-.5;
  const ix=Math.floor(u1),iy=Math.floor(v1),fx=u1-ix,fy=v1-iy;
  const sample=(p,q)=>wet(rat(p,q))?1:0;
  const water=(sample(ix,iy)*(1-fx)+sample(ix+1,iy)*fx)*(1-fy)+(sample(ix,iy+1)*(1-fx)+sample(ix+1,iy+1)*fx)*fy;
  kind[n]=road?1:water>.48?3:c.t==='F'?2:0;
  height[n]=road?.07:water>.35?Math.max(-.78,(.35-water)*1.64):relief(X,Y)*8+.046*Math.sin(X*7)*Math.cos(Y*9);
  if(kind[n]!==3&&a*a+b*b<best){best=a*a+b*b;seed=n}
 }
 if(!Number.isFinite(best))throw Error('No passable land at encounter');
 const wall=new Uint8Array(size);
 if(gate){
  const dx=gate.b[0]-gate.a[0],dz=gate.b[1]-gate.a[1];
  const span=(gate.kind==='Pass'?8:gate.kind==='Fort'||gate.level>=2?7:3)+Math.round((gate.level||0)*1.4);
  for(let i=-span;i<=span;i++)for(let j=-1;j<=1;j++){
   const k=idx(-dz*i+dx*j,dx*i+dz*j);
   if(Math.abs(i)>=2)wall[k]=1;
   else kind[k]=1;
   height[k]=.07
  }
  seed=origin
 }
 const queue=new Int32Array(size),steps=[1,-1,w,-w];
 function flood(start,out){
  out[start]=1;queue[0]=start;
  for(let j=0,end=1;j<end;j++){
   const at=queue[j];
   for(const d of steps){
    const n=at+d;
    if(n<0||n>=size||!((n+1)%w)||!(n%w)||kind[n]===3||wall[n]||out[n])continue;
    out[n]=out[at]+1;queue[end++]=n
   }
  }
 }
 const connected=new Int32Array(size);flood(seed,connected);
 for(let i=0;i<size;i++)valid[i]=connected[i]?1:0;
 const open=(a,b)=>Math.abs(a)<radius-1&&Math.abs(b)<radius-1&&!!valid[idx(a,b)];
 const clamp=a=>Math.max(1-radius,Math.min(radius-1,a));
 function h(a,b){
  a=clamp(a);b=clamp(b);
  const i=Math.floor(a),j=Math.floor(b),k=idx(i,j),u=a-i,v=b-j;
  return (height[k]*(1-u)+height[k+1]*u)*(1-v)+(height[k+w]*(1-u)+height[k+w+1]*u)*v
 }
 function snap(a,b,used){
  const i=Math.round(clamp(a)),j=Math.round(clamp(b));
  for(let r=0;r<2*radius;r++)for(let k=-r;k<=r;k++)for(const [p,q] of [[i+k,j+r],[i+k,j-r],[i+r,j+k],[i-r,j+k]]){
   if(open(p,q)&&!used?.has(idx(p,q))){used?.add(idx(p,q));return [p,q]}
  }
  return [seed%w-radius,Math.floor(seed/w)-radius]
 }
 // Keep a byte of direction per tile per destination, not a distance
 // array per rider. Reuse the flood scratch buffer across all routes.
 const paths=new Map(),targets=new Map();
 const limit=Math.max(4,Math.min(128,Math.floor(32000000/size)));
 const spacing=total>2000?16:6;
 function detour(a,b,p,q){
  // Share routes across nearby formation slots when crossing a bank.
  const far=(a-p)**2+(b-q)**2>(spacing===6?64:196);
  const x=far?Math.round(p/spacing)*spacing:Math.round(p),z=far?Math.round(q/spacing)*spacing:Math.round(q);
  const id=idx(clamp(x),clamp(z));
  let key=targets.get(id);
  if(key===undefined){key=idx(...snap(x,z));targets.set(id,key)}
  const from=idx(a,b);
  if(key===from)return [a,b];
  // Expand only as far as the requesting soldier. Keep the unvisited
  // frontier of this search for the next soldier heading to the same tile.
  let path=paths.get(key);
  if(!path){
   let dir;
   if(paths.size>=limit){
    const oldest=paths.keys().next().value;
    dir=paths.get(oldest).dir;paths.delete(oldest);dir.fill(0)
   }else dir=new Uint8Array(size);
   dir[key]=5;
   path={dir,front:Int32Array.of(key)};paths.set(key,path)
  }
  const {dir}=path;
  if(!dir[from]&&path.front.length){
   queue.set(path.front);
   let head=0,end=path.front.length;
   while(head<end&&!dir[from]){
    const k=queue[head++];
    for(let j=0;j<4;j++){
     const n=k+steps[j];
     if(!valid[n]||dir[n])continue;
     dir[n]=(j^1)+1;queue[end++]=n
    }
   }
   path.front=queue.slice(head,end)
  }
  const next=from+(steps[dir[from]-1]||0);
  return [next%w-radius,Math.floor(next/w)-radius]
 }
 return {x,y,radius,w,kind,height,wall:(a,b)=>wall[idx(a,b)],h,open,snap,detour,tile:(a,b)=>kind[idx(a,b)]}
}
