// Physical warehouse shelves. The room art contains six empty racks; goods on them
// are generated from the authoritative b.st stock and change only at real stock events.
import {GOODS} from '../data.js';
import {cargoKeys,cargoBoxes,newLift,liftStep} from './handling.js';

const motions=new WeakMap();
const RACKS=6, BUNDLES_PER_RACK=10;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const bundleCount=n=>Math.ceil(Math.max(0,n||0)/10);

export function warehouseEvent(b,g,take,n=1){
 if(!b||b.site||b.k!=='warehouse'||n<=0)return;
 const queue=motions.get(b)||[];
 const last=queue.at(-1);
 if(last&&!last.p&&last.g===g&&last.take===take){last.n+=n;motions.set(b,queue);return}
 queue.push({g,take,n});motions.set(b,queue)
}

function visibleCounts(b,queue){
 const counts={...b.st};
 // Stock changes in the simulation before the porter animation starts. Hold the
 // visible bundle at its old shelf until the porter has actually lifted it.
 for(const j of queue)if(!j.p||j.p.t<.24||!j.take)
  counts[j.g]=(counts[j.g]||0)+(j.take?j.n:-j.n);
 return counts
}

function shelfSlots(counts){
 const out=[];
 for(const g of GOODS){const n=Math.max(0,counts[g]||0),bundles=bundleCount(n);
  for(let k=0;k<bundles;k++)out.push({g,amount:clamp(n-k*10,1,10),variant:k})}
 return out.slice(0,RACKS*BUNDLES_PER_RACK)
}

function position(index,W,H){
 const rack=Math.floor(index/BUNDLES_PER_RACK),slot=index%BUNDLES_PER_RACK;
 const side=rack%2,level=Math.floor(rack/2);
 const x=side?W-25:25,y=[39,64,89][level]||89;
 return [x-13+(slot%5)*6.5,y-7+Math.floor(slot/5)*9]
}

function frameFor(sc,g,variant){
 const row=cargoKeys.indexOf(g);
 if(row<0)return ['i_'+g,undefined];
 const sheet=sc.textures.get('q2-cargo');
 if(!sheet.has('bundle0'))cargoBoxes.forEach(([a,b,c,d],i)=>sheet.add('bundle'+i,0,a,b,c-a,d-b));
 return ['q2-cargo','bundle'+(row*10+variant%10)]
}

export function warehouseTick(sc,b,v,dt){
 const W=b.w*32,H=b.h*32,queue=motions.get(b)||[];
 const shown=!!(v.inner&&v.inner.alpha>=.02);
 if(!shown&&v.racks)v.racks.visible=false;
 if(!shown&&!queue.length)return;
 const counts=visibleCounts(b,queue),slots=shelfSlots(counts),job=queue[0];
 if(job){
  let index=slots.findIndex(s=>s.g===job.g&&s.variant===Math.floor(Math.max(0,(b.st[job.g]||0)+(job.take?job.n:-job.n)-1)/10));
  if(index<0)index=slots.findIndex(s=>s.g===job.g);
  index=clamp(index<0?0:index,0,RACKS*BUNDLES_PER_RACK-1);
  const [x,y]=position(index,W,H),side=Math.floor(index/BUNDLES_PER_RACK)%2?1:-1;
  const p=job.p??=newLift({x,y,wx:x-side*13,aisle:side?W-55:55,wy:y+9},{x:W/2,y:H-6,wx:W/2+side*7,wy:H-1},job.take,.53,job.n);
  liftStep(p,dt);
  if(p.done){queue.shift();v.shelfKey='';return}
 }
 if(!shown)return;
 if(!v.racks)v.racks=sc.add.container(b.x*32,b.y*32).setDepth(b.y*32+H+.4);
 v.racks.setAlpha(v.inner.alpha).setVisible(true);
 const sig=JSON.stringify([slots.map(s=>[s.g,s.amount]),job&&[job.g,job.take,job.p.t>=.24]]);
 if(sig!==v.shelfKey){
  v.shelfKey=sig;v.racks.removeAll(true);
  for(let i=0;i<slots.length;i++){
   const s=slots[i],[x,y]=position(i,W,H),[texture,frame]=frameFor(sc,s.g,s.variant);
   const im=sc.add.image(x,y,texture,frame).setOrigin(.5,1).setDisplaySize(s.amount<10?6:8,s.amount<10?6:8);
   v.racks.add(im)
  }
  if(job){
   v.worker=sc.add.image(0,0,'c_porter0_side0').setOrigin(.5,1);
   v.racks.add(v.worker);
   const [texture,frame]=frameFor(sc,job.g,0);
   v.load=sc.add.image(0,0,texture,frame).setOrigin(.5,1).setDisplaySize(9,9);
   v.racks.add(v.load)
  }
 }
 if(job){const p=job.p;
  v.worker.setPosition(p.wx,p.wy).setScale(.73,.73-.12*p.bend).setFlipX(p.face<0)
   .setTexture('c_porter0_side'+(p.walk?Math.floor(p.t*7)%4:0));
  v.load.setPosition(p.x,p.y).setRotation(p.angle).setVisible(!job.take||p.t>=.24)
 }
}
