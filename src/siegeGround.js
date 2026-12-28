import {business,occupants} from './cityRecovery.js';
import {sectionsOf,damageKey} from './siegeDamage.js';
import {localHouse,streetBuilding,wardHouse} from './regional3d.js';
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
  if(gate.venue&&gate.z<15)return [-dx,-dz];
  return turns?[-dz*turns,dx*turns]:[dx,dz]
 }
 const front=group(),walls=plan.walls.slice();
 if(gate.venue||gate.temporary)walls.push({...gate,gate:true});
 if(gate.temporary)for(const s of [-1,1])walls.push({x:gate.x+s*4.5,z:gate.z,w:6,h:1,temporary:true});
 const sections=[],masonry=[],spans=[],blocked=[],targets=[],cover=[];
 function obstacle(x,z,w,h){blocked.push([x,z,w/2,h/2])}
 // Each curtain section has an independent core, collision box and facing.
 for(const p of walls.flatMap(sectionsOf)){
  const [x,z]=local(p.x,p.z);
  const width=p.vertical?p.h:p.w;
  const vertical=!!p.vertical!==!!turns;
  begin(Math.floor(p.x*137+p.z*71));
  const pass=p.gate||p.arch;
  const section=pass?null:{part:p,x,z,w:unit*(vertical?1:width),d:unit*(vertical?width:1),vertical,
   h:unit*(p.outer?1.18:1)*(jin?1.42:1.67),front:!vertical&&Math.abs(z)<1.6,damage:0};
  if(!pass||p.outer&&p!==gate)obstacle(x,z,vertical?unit:width*unit,vertical?width*unit:unit);
  else for(const sign of [-1,1]){
   const r=(width-1)*unit/2*sign;
   obstacle(x+(vertical?0:r),z+(vertical?r:0),unit,unit)
  }
  if(p.arch)postern(city,p.inner,p.name==='Water gate');
  else if(p.gate)gatehouse(city,width,p.palace);
  else{
   const sy=unit*(p.outer?1.18:1);
   section.obstacle=blocked.at(-1);
   const face=section.front?
    (a,b,c,w,h,d,color,wood=false)=>masonry.push({section,x:x+a*unit,y:(b+h/2)*sy,z:z+c*unit,w:w*unit,h:h*sy,d:d*unit,color,wood}):null;
   curtain(city,width,p.palace||p.inner&&song,p.tower,p.end,face)
  }
  const m=batch(front);
  if(section){
   section.mesh=m;sections.push(section);
   const old=plan.damage?.[damageKey('wall',p.x,p.z)];
   if(old){
    section.damage=old.damage;
    if(old.damage>=1){
     section.destroyed=section.obstacle.destroyed=m.userData.destroyed=true;m.visible=false;
     while(masonry.at(-1)?.section===section)masonry.pop()
    }else m.material.color.setScalar(1-old.damage*.6)
   }
  }
  cover.push(m);m.position.set(x,0,z);m.scale.set(unit,unit*(p.outer&&!p.gate&&!p.arch?1.18:1),unit);
  if(vertical)m.rotation.y=Math.PI/2;
  if(!vertical&&!p.arch&&!p.gate&&Math.abs(z)<1.6){
   const edge=p.tower?(p.end?1:-1):0;
   spans.push([x-unit*width/2+(edge<0?3:0),x+unit*width/2-(edge>0?3:0)])
  }
 }
 // The capd and building coordinates have different origins, normalised
 // to tile centres during the survey. Reuse house meshes for repeated lots.
 const lots=new Map();
 for(const [x,z,w,h,k,d] of plan.lots){
  const [X,Z]=local(x,z);
  if(Z>=-.1||!w||!h||/brick_gate|palisade_gate|bridge/.test(k))continue;
  const royal=d.room<0,civic=k==='yamen';
  const door=local(d.door??x,z+h/2+.5);
  const target={lot:{x,z,w,h,shop:business(k,d),residents:occupants(k,d),good:d.g},door,name:d.name||k,priority:royal?2:civic?1:0};
  targets.push(target);
  const flat=d.building&&/farm|field|yard|well|ranch|garden/.test(k);
  if(!flat)obstacle(X,Z,(turns?h:w)*unit-.18,(turns?w:h)*unit-.18);
  const ward=d.outer||d.n<5&&d.n!==1&&w===3&&h===3;
  const key=ward?[w,h,d.n,d.g].join('/'):null;
  let m=key&&lots.get(key);
  if(!m){
   begin(Math.floor(x*337+z*31));
   if(flat||d.stand){
    box(0,.03,0,w*.87,d.stand?.37:.09,h*.79,d.stand?0x865236:0x95824d);
    if(k==='well')box(0,.12,0,.61,.5,.61,0xa99880);
    if(k==='ranch'||k==='farm')for(let i=-2;i<=2;i++)box(i*w*.15,.13,0,.13,.12,h*.72,0x879643)
   }else if(d.building)localHouse(city,w,h,civic||k==='inn'||d.l>=2,civic,k,d.id||0);
   else if(ward)wardHouse(city,d);
   else streetBuilding(city,d,k,w,h,d.n??-1);
   m=batch(front);if(key)lots.set(key,m)
  }else{m=m.clone();m.material=m.material.clone();front.add(m)}
  m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;
  const margin=royal?.24:Math.min(.58,.19*Math.min(w,h));
  const fit=unit*Math.min(1,(w-margin)/(b.max.x-b.min.x),(h-margin)/(b.max.z-b.min.z));
  m.scale.set(fit,unit*(royal?1.205:d.building?1:d.n==null?1.17:1.13),fit);
  m.position.set(X,0,Z);m.rotation.y=gate.venue&&gate.z<15?Math.PI:-turns*Math.PI/2;
  if(!flat||d.stand)target.timber={x:X,z:Z,w:(turns?h:w)*unit,d:(turns?w:h)*unit,
   y:Math.max(.6,b.max.y*m.scale.y*.68),h:b.max.y*m.scale.y,mesh:m,building:true};
  if(plan.damage?.[damageKey('house',x,z)]){
   m.material.color.setScalar(.25);
   target.ruined=true
  }
  cover.push(m);m.userData.destination=door;m.userData.label=target.name;target.mesh=m
 }
 const roads=plan.cells.filter(c=>c[2]===1);
 for(const [x,z] of roads){
  const [X,Z]=local(x,z);
  if(Z<0)box(X,0,Z,unit+.01,.037,unit+.01,0xd3bda1)
 }
 const paving=roads.some(([x,z])=>local(x,z)[1]<0)?batch(front):null;
 const canals=new Set(plan.cells.filter(c=>c[2]===2).map(([x,z])=>x+','+z));
 for(const [x,z,road] of plan.cells){
  const [X,Z]=local(x,z);
  if(Z>=0||road===1)continue;
  blocked.push([X,Z,unit/2+.33,unit/2+.33]);
  box(X,0,Z,unit+.01,.026,unit+.01,0x467881);
  if(road===2){
   for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(!canals.has((x+i)+','+(z+j))){
    const [u,v]=local(x+i*.46,z+j*.46);
    box(u,.012,v,Math.abs(u-X)>1?.19:unit,.12,Math.abs(v-Z)>1?.19:unit,0x938475)
   }
   for(let i=-1;i<=1;i++)box(X+Math.sin(x+i)*.64,.017,Z+i*.73,.46,.009,.044,0x64949a)
  }else if((x+z)%2===0){
   for(let j=-1;j<=1;j++)box(X+j*.8,.02,Z+Math.sin(x+j)*.86,.48,.003,.23,0xb9a388)
  }
 }
 if(plan.cells.some(([x,z,r])=>r!==1&&local(x,z)[1]<0))batch(front);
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
 return {gate,sections,paving,masonry,lanes,deck,reserve,blocked,targets,cover,gap:gap*unit/2,front}
}
