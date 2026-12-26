import * as T from 'three';
import {begin,finish,person,dispose} from './qmodels.js';
import {goods} from './goods3d.js';
import {GN} from './data.js';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const point=new T.Vector3(),other=new T.Vector3();

// Solve the wrist against the parcel in shoulder space. The mesh hands have
// local centres at (.068,-.263,+/-.055) on the two sleeve joints.
function grasp(a,height,reach,blend){
 const low=Math.max(0,Math.min(1,(.55-height)/.3))*blend;
 const tilt=-.47*low,hip=a.body.position.y-=low*.124;
 a.body.rotation.z=tilt;
 const dx=reach+Math.sin(tilt)*.325,dy=height-hip-Math.cos(tilt)*.325;
 const rotation=Math.atan2(dy,dx)+Math.atan2(.263,.068)-tilt;
 const length=Math.hypot(dx,dy)/Math.hypot(.068,.263);
 for(let i=0;i<2;i++){
  const arm=a.arms[i];
  arm.rotation.z=mix(arm.rotation.z,rotation,blend);
  arm.scale.set(mix(1,length,blend),mix(1,length,blend),1);
  arm.position.z=(i?1:-1)*mix(.167,.115,blend);
  a.legs[i].scale.y=1-low*.37
 }
 a.head.rotation.z=-.18*low
}
function wrist(a,room,mesh,offset){
 point.set(.068,-.263,-.055);other.set(.068,-.263,.055);
 a.arms[0].localToWorld(point);a.arms[1].localToWorld(other);
 room.worldToLocal(point.lerp(other,.5));
 mesh.position.copy(point);mesh.position.y-=offset
}

export function makeCrew(room,layout,options){
 const {floor,scale,columns,benchZ,shelfZ,span,level,benchY}=layout;
 const {inspect,staff,counts,warehouse}=options;
 const crew=[],slots=[],batch=warehouse?10:1;
 let elapsed=0,last=-1,previous='',started=false;
 for(let i=0;i<(layout.single?1:2);i++){
  const side=i?1:-1,a=person(room,options.roles[i],0,0,0,scale*1.23);
  a.root.name='Attendant '+(i+1);
  a.root.position.set(side*layout.tableX,floor,benchZ-.49*scale);
  a.root.rotation.y=-Math.PI/2;
  const worker={a,side,next:i*.86,items:[],turn:0,job:null};
  staff(a.root,i,()=>worker.job?.parcel.good);
  crew.push(worker)
 }
 for(let j=0;j<columns*6;j++){
  const i=j%2,col=Math.floor(j/2)%columns,row=Math.floor(j/(2*columns));
  slots.push({x:(i?1:-1)*(span.inner+(col+.5)*span.width/columns),
   y:floor+level[row],z:shelfZ,worker:crew[i%crew.length]})
 }
 function make(slot,good,amount){
  const mesh=new T.Group();room.add(mesh);mesh.name='Parcel · '+good;
  const sz=Math.min(scale,span.width/columns*2.2);
  begin(31);goods(good,0,0,0,sz);finish(mesh,false);
  mesh.position.set(slot.x,slot.y,slot.z);
  mesh.visible=!started;
  const parcel={slot,mesh,good,amount,offset:.119*sz,waiting:started};
  inspect(mesh,()=>GN[good]||good,()=>good);
  slot.parcel=parcel;slot.worker.items.push(parcel)
 }
 function remove(p){
  p.slot.parcel=null;
  const items=p.slot.worker.items;items.splice(items.indexOf(p),1);
  p.mesh.removeFromParent();dispose(p.mesh)
 }
 function reconcile(){
  const inventory=counts(),key=JSON.stringify(inventory);if(key===previous)return;
  previous=key;
  // Reserve a place for every kind before giving more bays to bulk stock.
  const wants={};let remaining=slots.length;
  for(let n=0;remaining;n++){
   let used=0;
   for(const [g,qty] of Object.entries(inventory)){
    if(!remaining)break;
    if(Number.isFinite(qty)&&qty>n*batch){wants[g]=(wants[g]||0)+1;remaining--;used++}
   }
   if(!used)break
  }
  for(const s of slots){
   const p=s.parcel;if(!p)continue;
   if(wants[p.good]>0){
    wants[p.good]--;p.leaving=false;
    const qty=inventory[p.good];
    if(warehouse&&p.amount!==qty)p.recount=true;
    p.amount=qty
   }else if(!p.mesh.visible)remove(p);
   else p.leaving=true
  }
  for(const [g,n] of Object.entries(wants))for(let j=0;j<n;j++){
   const s=slots.find(s=>!s.parcel);if(!s)break;
   make(s,g,inventory[g])
  }
  started=true
 }
 function assign(w){
  const list=w.items;
  const parcel=list.find(p=>p.atTable)||list.find(p=>p.leaving)||list.find(p=>p.waiting)||list.find(p=>p.recount)||list[w.turn++%list.length];
  if(!parcel)return;
  const shelf=parcel.slot;
  const table={x:w.side*layout.tableX,z:benchZ,y:floor+benchY};
  const inbound=parcel.waiting||parcel.atTable;
  const start=inbound?table:shelf,end=inbound?shelf:table;
  parcel.mesh.visible=true;
  parcel.waiting=false;parcel.recount=false;
  parcel.mesh.position.set(start.x,start.y,start.z);
  const duration=1.4+Math.hypot(end.x-start.x,end.z-start.z)/(scale*1.49);
  const from=w.a.root.position.clone(),yaw=w.a.root.rotation.y;
  const dx=start.x-from.x,dz=start.z+(inbound?-1:1)*.32*scale-from.z;
  const approach=Math.hypot(dx,dz)/(scale*1.6);
  w.job={parcel,start,end,inbound,duration,t:elapsed+approach,from,yaw,approach,heading:Math.atan2(-dz,dx)}
 }
 function update(w){
  const {a,side}=w;
  if(!w.job&&elapsed>=w.next)assign(w);
  const job=w.job;
  if(!job){
   if(w.parked)return;
   a.root.position.set(side*layout.tableX,floor,benchZ-.49*scale);
   a.root.rotation.y=-Math.PI/2;
   a.arms.forEach((arm,i)=>arm.rotation.z=.43+.22*Math.sin(elapsed*3+i));return
  }
  const {parcel,start,end,inbound,duration}=job;
  const time=elapsed-job.t,run=time-1.18,put=run-duration;
  const face=inbound?-Math.PI/2:Math.PI/2;
  const advance=ease((run-.29)/(duration-.58));
  const turn=ease((run-.08)/.81);
  const sign=inbound?-1:1;
  const hand=.32*scale;
  if(time<0){
   const {from,yaw,approach,heading}=job;
   const u=1+time/approach,step=Math.sin(u*approach*10)*Math.sin(u*Math.PI);
   const rotate=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
   a.root.position.set(mix(from.x,start.x,ease(u)),floor,mix(from.z,start.z+sign*hand,ease(u)));
   a.root.rotation.y=rotate(rotate(yaw,heading,ease(u*4)),face,ease(u*4-3));
   a.body.position.y=.28+.031*Math.abs(step);
   for(let i=0;i<2;i++){
    a.legs[i].rotation.z=(i?1:-1)*step*.44;
    a.arms[i].rotation.z=.11+(i?-1:1)*step*.37
   }
   return
  }
  const retreat=(ease(run/.37)-ease((put+.37)/.37))*.232*scale;
  const x=mix(start.x,end.x,advance);
  const z=mix(start.z+sign*hand,end.z-sign*hand,advance)+sign*retreat*(1-2*advance);
  const walking=run>0&&put<0,step=walking?Math.sin(advance*duration*10):0;
  a.root.position.set(x,floor,z);
  a.root.rotation.y=face+(side<0?1:-1)*Math.PI*turn;
  a.body.position.y=.28+.031*Math.abs(step);
  for(let j=0;j<2;j++){
   a.legs[j].rotation.z=(j?1:-1)*step*.44;
   a.arms[j].rotation.z=.11
  }
  const lift=ease((time-.58)/.56),lower=ease(put/.59);
  const hold=time>=.58&&put<=.59;
  const height=mix(mix((start.y-floor+parcel.offset)/scale,.654,lift),(end.y-floor+parcel.offset)/scale,lower);
  grasp(a,height,.32+.055*lift*(1-lower),ease(time/.58)*(1-ease((put-.59)/.43)));
  // One object remains on the shelf until both hands have made contact.
  if(hold)wrist(a,room,parcel.mesh,parcel.offset);
  else if(put>.59)parcel.mesh.position.set(end.x,end.y,end.z);
  if(put<1.14)return;
  parcel.atTable=!inbound;
  if(parcel.leaving&&parcel.atTable){
   remove(parcel);previous=''
  }else if(parcel.atTable){
   // Inspect the load at the desk before returning it to its own bay.
   parcel.waiting=true
  }
  w.job=null;w.parked=true;w.next=elapsed+.48
 }
 return (time,speed=1)=>{
  if(last>=0)elapsed+=Math.min(.12,Math.max(0,(time-last)/1000))*speed;
  last=time;
  reconcile();
  for(const w of crew)update(w)
 }
}
