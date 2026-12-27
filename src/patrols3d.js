import {encampment} from './wayside3d.js';
import {gait} from './traffic3d.js';
import * as T from 'three';
import {stride,person,animal,horse,begin,finish,box,tube,dispose} from './qmodels.js';
import {bands,rat} from './realm.js';
import {ui} from './ui.js';

const beasts=new Set(['wolf','tiger','boar','bear']);
// A red headband marks an outlaw on the road and in battle. Archers carry their bow instead of the broad sabre.
export function outlawGear(actor,sabre){
 begin(501);
 tube([0,.083,0],[0,.153,0],.268,0x802424,16,.249);
 for(const s of [-1,1])tube([-.224,.1,0],[-.42,.047,.093*s],.038,0x972727,6,.013);
 finish(actor.head,false);
 if(!sabre)return;
 box(.084,-.24,.052,.044,.17,.039,0x532c21);
 box(.081,-.156,.052,.162,.032,.052,0xb69754);
 tube([.08,-.14,.052],[.157,.248,.052],.049,0xd6d7c8,5,.012);
 finish(actor.arms[1],false)
}
function figure(group,kind,index){
 const root=new T.Group();group.add(root);
 if(beasts.has(kind)){
  root.scale.setScalar(kind==='bear'?1.02:kind==='tiger'?.92:index?.69:.82);
  return {root,beast:animal(root,kind)}
 }
 const mounted=/rider|cavalry/.test(kind),outlaw=kind==='bandit';
 root.scale.setScalar(mounted?.481:outlaw?.579:.524);
 const mount=mounted?horse(root,kind.startsWith('jin')?1:2):null;
 const role=outlaw?8:kind.startsWith('jin')?19:kind.startsWith('xia')?18:kind==='disciple'?10:13;
 const actor=person(root,role,mounted?-.084:0,mounted?.71:0,0,1.23,kind==='ranged');
 if(outlaw){
  outlawGear(actor,true)
 }
 return {root,actor,mount}
}
function animate(m,time,step,walk){
 const swing=Math.sin(step)*walk;
 if(m.beast){stride(m.beast,time,step,walk);return}
 const {actor:a,mount}=m;
 a.head.rotation.y=.21*Math.sin(time*1.42)*(1-walk);
 a.body.position.y=.28+.029*Math.abs(swing)+.009*Math.sin(time*3);
 for(let j=0;j<2;j++){
  const s=j?1:-1;
  a.legs[j].rotation.z=mount?.65:-s*swing*.46;
  a.legs[j].rotation.x=mount?-s*.67:0;
  a.arms[j].rotation.z=mount?.77:s*swing*(j?.14:.4)
 }
 if(mount){
  const bob=gait(mount,step,walk,time);
  a.root.position.y=.71+bob;
  a.body.rotation.z=-.104+.037*swing;
  a.arms[0].rotation.z=.93-.063*swing
 }
}
function standard(parent,color){
 const group=new T.Group();parent.add(group);
 begin(613);
 tube([0,0,0],[0,1.54,0],.024,0x63391e);
 tube([0,1.54,0],[0,1.69,0],.048,0xf0c269,6,.001);
 finish(group,false);
 const flag=new T.Group();group.add(flag);flag.position.y=1.43;
 const cloth=new T.PlaneGeometry(.68,.43,14,6);
 const tint=new T.Color(color),gold=new T.Color(0xffdf97);
 const pos=cloth.attributes.position,cols=[];
 for(let i=0;i<pos.count;i++){
  const u=i%15,v=Math.floor(i/15);
  const edge=v===0||v===6||Math.abs(u-7)+Math.abs(v-3)<2.5;
  cols.push(...(edge?gold:tint).toArray());pos.setX(i,-.68+u*.68/14)
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const banner=new T.Mesh(cloth,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 flag.add(banner);
 return (time,height)=>{
  group.position.y=height;
  for(let i=0;i<pos.count;i++){
   const f=1-i%15/14,phase=f*6.7-time*4.9+.21*Math.floor(i/15);
   pos.setZ(i,f*(.105*Math.sin(phase)+.025*Math.sin(phase*2)));
   pos.setY(i,-Math.floor(i/15)*.071+f*(.037*Math.sin(phase)-.05))
  }
  pos.needsUpdate=true;cloth.computeVertexNormals();
  flag.rotation.y=.26*Math.sin(time*2)+.36
 }
}

export function patrols(scene,sc,relief){
 const groups=new Map(),point=new T.Vector3();
 scene.userData.labels=(overlay,cam)=>{
  cam.updateMatrixWorld();
  for(const a of groups.values()){
   if(!a.flag)continue;
   const {label}=a.g.userData.patrol;
   if(!a.tag){
    const tag=document.createElement('button');
    tag.style.cssText='position:absolute;transform:translate(-50%,-100%);display:flex;align-items:center;gap:5px;padding:2px 5px;background:#341f15ed;color:#fff2cb;border:1px solid #cea962;border-radius:3px;font:bold 12px Georgia,serif;white-space:nowrap;cursor:pointer';
    tag.onclick=e=>{if(ui.modalOpen)return;const p=a.g.userData.patrol.target;sc.travelClick({button:0,event:e},{x:p.x*32,y:p.z*32})};
    overlay.prepend(tag);a.tag=tag
   }
   if(a.tag.title!==label){
    const [name,count]=label.split(/\s+×/);
    const small=document.createElement('small');small.textContent=count?.split(' ')[0]||'';
    small.style.cssText='font:bold 11px sans-serif;color:#ffda89';
    a.tag.replaceChildren(name,small);a.tag.title=label
   }
   point.copy(a.g.position);point.y=relief(point.x,point.z)+1.73;point.project(cam);
   a.tag.style.left=(point.x+1)*50+'%';a.tag.style.top=(1-point.y)*50+'%';
   a.tag.style.display=Math.abs(point.x)<1&&Math.abs(point.y)<1?'flex':'none';
   a.tag.style.borderColor=a.ring.visible?'#95ffac':'#cea962'
  }
 };
 let last=0,clock=0;
 return (t,cx,cz,r)=>{
  const dt=Math.min(.15,Math.max(0,(t-last)*.001));last=t;
  const run=ui.speed&&!ui.modalOpen;
  if(run)clock+=dt;
  const live=new Set();
  function show(key,x,z,dx,dz,kinds,label,color,selected,target){
   if(!Number.isFinite(x+z)||Math.hypot(x-cx,z-cz)>r+2)return;
   live.add(key);
   const signature=kinds.join('/')+color;
   let a=groups.get(key);
   if(!a||a.signature!==signature){
    if(a){a.tag?.remove();dispose(a.g)}
    const g=new T.Group();scene.add(g);
    const members=kinds.map((kind,i)=>figure(g,kind,i));
    const flag=color?standard(g,color):null;
    const ring=new T.Mesh(new T.RingGeometry(.92,.963,40),new T.MeshBasicMaterial({color:0xffdf62,side:T.DoubleSide}));
    ring.rotation.x=-Math.PI/2;g.add(ring);
    a={g,members,flag,ring,signature,heading:Math.atan2(-dz,dx||(!dz?1:0)),step:0,x,z};
    groups.set(key,a)
   }
   const {g,flag,ring,members}=a;
   if(color&&!key.march.mv){
    if(a.camp&&(x!==a.x||z!==a.z)){dispose(a.camp);a.camp=null}
    if(!a.camp)a.camp=encampment(g,x,z,relief,color);
    a.heading=0;
    a.camp.userData.tick?.(clock)
   }else if(a.camp){dispose(a.camp);a.camp=null}
   const dist=Math.hypot(x-a.x,z-a.z);
   a.x=x;a.z=z;
   if(dx||dz){
    const delta=Math.atan2(-dz,dx)-a.heading;
    a.heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*13))
   }
   const walk=run&&!!(dx||dz)?1:0;
   const wild=members[0].beast;
   const halfStride=wild?.k==='boar'?.107:wild?.k==='bear'?.116:wild?.k==='tiger'?.152:.143;
   a.step+=walk*(wild?Math.min(.5,dist)*Math.PI*.58/(members[0].root.scale.x*halfStride):color?dt*10:Math.min(.26,dist)*9);
   g.position.set(x,0,z);g.rotation.y=a.heading;
   g.userData.patrol={label,target};
   ring.visible=!!selected;ring.position.y=relief(x,z)+.061;
   const cs=Math.cos(a.heading),sn=Math.sin(a.heading),pack=beasts.has(kinds[0]);
   const cols=Math.min(4,members.length);
   for(let i=0;i<members.length;i++){
    const m=members[i],row=Math.floor(i/cols);
    const count=Math.min(cols,members.length-row*cols);
    let u=color?-.64*row:i?-.61*Math.ceil(i/2):0;
    let v=color?(i%cols-(count-1)*.5)*.435:i?(i%2?-.34:.34):0;
    if(pack&&i){
     u-=.29+.09*Math.sin(clock*1.27+i);
     v+=.13*Math.sin(clock*1.72+i);
     m.root.rotation.y=.087*Math.cos(clock*1.72+i)
    }
    // Pull a flank inward on a narrow bridge instead of walking on water.
    let X=x+u*cs+v*sn,Z=z+v*cs-u*sn;
    const cell=rat(Math.floor(X),Math.floor(Z));
    if(!cell||('RCLS'.includes(cell.t)&&!cell.road)){
     v*=.48;u*=.63;X=x+u*cs+v*sn;Z=z+v*cs-u*sn
    }
    const step=a.step+i*(pack?1.47:.21);
    m.root.position.set(u,relief(X,Z)+(pack?.033*m.root.scale.x:.018+.031*walk*Math.abs(Math.sin(step))),v);
    animate(m,clock+i,step,walk)
   }
   if(flag)flag(clock,relief(x,z))
  }
  for(const b of bands){
   const dx=b.tx-b.x,dz=b.ty-b.y,x=b.x+.5+dx*b.t,z=b.y+.5+dz*b.t;
   const beast=beasts.has(b.k),outlaw=b.k==='bandit';
   const kind=beast||outlaw?b.k:b.k.startsWith('jin')?'jinrider':'xiarider';
   const n=beast?b.pack||1:outlaw?3:2;
   const label=beast?b.k[0].toUpperCase()+b.k.slice(1)+(n>1?' pack · '+n:''):outlaw?'Bandits':kind==='jinrider'?'Jin riders':'Xia riders';
   show(b,x,z,dx,dz,Array(n).fill(kind),label,null,false,{x,z})
  }
  for(const list of [sc.armSpr,sc.hostSpr])for(const [,q] of list||[]){
   if(!q.march||q.vis===false)continue;
   const {px,py,dx,dy,mv,label}=q.march,b=q.box;
   const kinds=q.men.map(m=>m.role==='ranged'?'ranged':m.unitKind);
   show(q,px/32,py/32-.375,mv?dx:0,mv?dy:0,kinds,label,q.bannerColor,q.sel,
    {x:(b.x+b.w/2)/32,z:(b.y+b.h/2)/32})
  }
  for(const [key,a] of groups)if(!live.has(key)){a.tag?.remove();dispose(a.g);groups.delete(key)}
 }
}
