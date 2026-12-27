import {curtain,gatehouse,postern} from './fort3d.js';
import {begin,box,house,roof} from './qmodels.js';

export function fronts(plan){
 const gates=plan.walls.filter(p=>p.gate&&p.outer);
 if(gates.length)return gates;
 const town=plan.walls.find(p=>p.gate);
 if(town)return [town];
 const lot=plan.lots.find(b=>/brick_gate|palisade_gate/.test(b[4]));
 if(lot)return [{x:lot[0],z:lot[1],w:lot[2],name:'Ward gate',venue:true}];
 return [{x:26.5,z:33.5,w:3,name:'South road · field barricade',temporary:true}]
}

// Rotate the town around the selected passage so local +Z always faces out.
export function buildFront(plan,index,group,batch){
 const gate=fronts(plan)[index]||fronts(plan)[0],id=plan.id;
 const city=plan.region||id,jin=city==='dongjing',song=id==='kaifeng';
 const turns=gate.vertical?(gate.x<30?-1:1):0;
 const unit=2.85;
 function local(x,z){
  const dx=(x-gate.x)*unit,dz=(z-gate.z)*unit;
  return turns?[-dz*turns,dx*turns]:[dx,dz]
 }
 const front=group(),walls=plan.walls.slice();
 if(gate.venue||gate.temporary)walls.push({...gate,gate:true});
 if(gate.temporary)for(const s of [-1,1])walls.push({x:gate.x+s*4.5,z:gate.z,w:6,h:1});
 const spans=[];
 for(const p of walls){
  const [x,z]=local(p.x,p.z);
  const width=p.vertical?p.h:p.w;
  const vertical=!!p.vertical!==!!turns;
  begin(Math.floor(p.x*137+p.z*71));
  if(p.arch)postern(city,p.inner,p.name==='Water gate');
  else if(p.gate)gatehouse(city,width,p.palace);
  else curtain(city,width,p.palace||p.inner&&song,p.tower,p.end);
  const m=batch(front);
  m.position.set(x,0,z);m.scale.set(unit,unit*(p.outer&&!p.gate&&!p.arch?1.18:1),unit);
  if(vertical)m.rotation.y=Math.PI/2;
  if(!vertical&&!p.arch&&!p.gate&&Math.abs(z)<1.6){
   const edge=p.tower?(p.end?1:-1):0;
   spans.push([x-unit*width/2+(edge<0?3:0),x+unit*width/2-(edge>0?3:0)])
  }
 }
 // The capd and building coordinates have different origins, normalised
 // to tile centres during the survey. Reuse house meshes for repeated lots.
 const lots=new Map(),blocked=[];
 for(const [x,z,w,h,k] of plan.lots){
  const [X,Z]=local(x,z);
  if(Z>=-1.68||/wall|road|bridge|farm|field|tree|flower/.test(k)||!w||!h)continue;
  if(Math.abs(X)<2.8&&Z>-13)continue;
  blocked.push([X,Z,(turns?h:w)*unit/2+.32,(turns?w:h)*unit/2+.32]);
  const grand=/palace|great_hall|yamen|pagoda|tower/.test(k);
  const key=[w,h,grand].join('/');
  let m=lots.get(key);
  if(!m){
   begin(w*172+h*11);
   const W=Math.max(.86,w-.83),H=Math.max(.71,h-.83);
   const tile=grand&&song?0xd4942e:jin?0x925734:city==='yanjing'?0x404458:0x375061;
   house(0,0,0,W,H,grand?1.45:.89,grand,grand?2:1,tile);
   m=batch(front);lots.set(key,m)
  }else{m=m.clone();front.add(m)}
  m.scale.setScalar(unit);m.position.set(X,0,Z);m.rotation.y=-turns*Math.PI/2
 }
 for(const [x,z,road] of plan.cells){
  const [X,Z]=local(x,z);
  if(Z>=0)continue;
  if(road!==1)blocked.push([X,Z,unit/2+.33,unit/2+.33]);
  box(X,0,Z,unit+.01,road===1?.037:.026,unit+.01,road===1?0xb19b7f:0x467881)
 }
 if(plan.cells.length)batch(front);
 const deck=(jin?1.42:1.67)*unit*(gate.outer?1.18:1);
 const gap=(gate.vertical?gate.h:gate.w)-2;
 const lanes=[];
 for(const target of [9,15,22]){
  for(const sign of [-1,1]){
   const candidates=spans.flatMap(([l,r])=>{
    const a=[];
    for(let x=l+.84;x<r-.65;x+=.52)if(x*sign>0&&lanes.every(v=>Math.abs(x-v)>3.62))a.push(x);
    return a
   });
   if(candidates.length)lanes.push(candidates.sort((a,b)=>Math.abs(a-target*sign)-Math.abs(b-target*sign))[0])
  }
 }
 const spots=[];
 for(let z=-2.2;z>-32;z-=.83)for(let x=-24;x<=24;x+=.74)
  if(Math.abs(x)>3&&!blocked.some(([u,v,a,b])=>Math.abs(x-u)<a&&Math.abs(z-v)<b))spots.push([x,z]);
 function reserve(x,z){
  let best=0,d=Infinity;
  spots.forEach(([u,v],i)=>{const r=(x-u)**2+(z-v)**2;if(r<d){best=i;d=r}});
  return spots.splice(best,1)[0]||[x,z]
 }
 return {gate,lanes,deck,reserve,gap:gap*unit/2,front}
}
