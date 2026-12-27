// lod.js: keep the 3D models cheap to draw.
// Every model is one mesh built from thousands of small parts (rails, studs, tile ridges, leaves). pack() sorts the
// parts of a mesh from large to small, shares the corners between neighbouring triangles and stores compact
// attributes. Part then draws only the parts that cover at least about a pixel at the current zoom.
import * as T from 'three';

const STEPS=[.15,.09,.06,.042,.03,.021,.014,0];// smallest part, in tiles, held by each step
export const HIDDEN=-1;
let step=STEPS.length-1;
// size: the smallest part worth drawing, in tiles
export function detail(size){let i=0;while(i<STEPS.length-1&&STEPS[i]>size)i++;step=i}
export class Part extends T.Mesh{
 onBeforeRender(r,s,c,geo){const e=geo.userData.steps;if(e)geo.drawRange.count=e[step]}
 onBeforeShadow(r,o,c,k,geo){const e=geo.userData.steps;if(e)geo.drawRange.count=e[step]}
}

// marks: flat list of first vertex, end vertex, size. Parts without a mark are always drawn; HIDDEN ones never.
// solid: keep the hidden undersides, for things that tip over.
export function pack(pos,normal,cols,tags,marks,solid=false){
 const n=tags.length,tris=n/3,level=new Uint8Array(tris),drop=STEPS.length;
 for(let m=0;m<marks.length;m+=3){
  const size=marks[m+2];let l=drop;
  if(solid&&size===HIDDEN)continue;
  if(size!==HIDDEN){l=0;while(STEPS[l]>size)l++}
  level.fill(l,marks[m]/3,marks[m+1]/3)
 }
 const counts=new Uint32Array(drop+1);for(let i=0;i<tris;i++)counts[level[i]]++;
 const first=new Uint32Array(drop+1);for(let i=1;i<=drop;i++)first[i]=first[i-1]+counts[i-1];
 const order=new Uint32Array(tris);const at=first.slice();for(let i=0;i<tris;i++)order[at[level[i]]++]=i;
 const kept=first[drop],index=new Uint32Array(kept*3),source=new Uint32Array(kept*3);
 let used=0;
 for(let i=0;i<kept;i++)for(let k=0;k<3;k++){
  const v=order[i]*3+k,a=v*3,x=pos[a],y=pos[a+1],z=pos[a+2];let hit=-1;
  // neighbours on a strip or a panel are only a few corners back; on a rounded part they are one ring back
  const t=tags[v],back=t===6||t>10&&t<19?26:5;
  for(let j=used-1,end=Math.max(0,used-back);j>=end;j--){
   const b=source[j]*3;
   if(pos[b]!==x||pos[b+1]!==y||pos[b+2]!==z)continue;
   if(tags[source[j]]===t&&cols[a]===cols[b]&&cols[a+1]===cols[b+1]&&cols[a+2]===cols[b+2]&&
    Math.abs(normal[a]-normal[b])+Math.abs(normal[a+1]-normal[b+1])+Math.abs(normal[a+2]-normal[b+2])<.008){hit=j;break}
  }
  if(hit<0){hit=used;source[used++]=v}
  index[i*3+k]=hit
 }
 const P=new Float32Array(used*3),N=new Int8Array(used*4),C=new Uint16Array(used*4),F=new Uint8Array(used*4);
 for(let i=0;i<used;i++){
  const v=source[i];F[i*4]=tags[v];
  for(let k=0;k<3;k++){
   const c=cols[v*3+k];
   P[i*3+k]=pos[v*3+k];N[i*4+k]=normal[v*3+k]*127;C[i*4+k]=c>1?65535:c*65535
  }
  C[i*4+3]=65535
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(P,3));
 geo.setAttribute('normal',new T.BufferAttribute(N,4,true));
 geo.setAttribute('color',new T.BufferAttribute(C,4,true));
 geo.setAttribute('finishId',new T.BufferAttribute(F,4));
 geo.setIndex(new T.BufferAttribute(used>65535?index:Uint16Array.from(index),1));
 geo.userData.steps=STEPS.map((_,i)=>first[i+1]*3);
 return geo
}
