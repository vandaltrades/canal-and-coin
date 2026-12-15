// A visual projection only. town.arrive owns stock, including transfers made off screen.
import {GOODS} from '../data.js';
const motions=new WeakMap();
export function warehouseEvent(b,g,take) {
 if(!b||b.site||b.k!=='warehouse')return;
 const active=motions.get(b)||[];
 active.push({g,take,age:0});motions.set(b,active);
}
export function warehouseTick(sc,b,v,dt) {
 const W=b.w*32,H=b.h*32,X=b.x*32,Y=b.y*32;
 const queue=motions.get(b)||[];
 for(const job of queue)job.age+=dt;
 while(queue.length&&queue[0].age>=2.4)queue.shift();
 if(!v.inner||v.inner.alpha<.02){if(v.racks)v.racks.visible=false;return}
 if(!v.racks)v.racks=sc.add.container(X,Y).setDepth(Y+H+.4);
 v.racks.setAlpha(v.inner.alpha).setVisible(true);
 const counts={...b.st};
 for(const job of queue){
  if(!job.take)counts[job.g]=Math.max(0,(counts[job.g]||0)-1);
 }
 const goods=GOODS.filter(g=>counts[g]>0||queue.some(m=>m.g===g));
 const rows=Math.max(1,Math.floor((H-10)/28)),size=rows*2;
 v.shelfClock=(v.shelfClock||0)+dt;
 const page=queue.length?Math.floor(goods.indexOf(queue[0].g)/size):Math.floor(v.shelfClock/4)%Math.max(1,Math.ceil(goods.length/size));
 const visible=goods.slice(page*size,(page+1)*size);
 const sig=JSON.stringify([visible.map(g=>[g,counts[g]]),page,queue.map(m=>[m.g,m.take])]);
 if(v.shelfKey!==sig){
  v.shelfKey=sig;v.racks.removeAll(true);v.workers=[];
  const add=o=>{v.racks.add(o);return o};
  const slot=i=>[i%2?W-21:21,26+Math.floor(i/2)*28];
  const label=(x,y,text)=>add(sc.add.text(x,y,text,{fontFamily:'monospace',fontSize:'10px',fontStyle:'bold',color:'#fff6c5',stroke:'#331f16',strokeThickness:2}).setOrigin(.5).setResolution(2));
  for(let i=0;i<size;i++){
   const [x,y]=slot(i),g=visible[i],n=counts[g]||0;
   add(sc.add.rectangle(x,y-9,40,25,0x55301f));
   add(sc.add.rectangle(x,y+2,42,4,0xc28745));
   add(sc.add.rectangle(x,y-20,40,2,0x865234));
   if(!g)continue;
   for(let j=0;j<Math.min(n,3);j++)add(sc.add.image(x-11+j*3,y-7-j*2,'i_'+g).setDisplaySize(13,13));
   label(x+9,y-8,String(n))
  }
  if(goods.length>size)label(W/2,9,(page+1)+'/'+Math.ceil(goods.length/size));
  for(let i=0;i<queue.length;i++){
   const job=queue[i],index=visible.indexOf(job.g);if(index<0)continue;
   const [sx,sy]=slot(index);
   const worker=add(sc.add.image(0,0,'c_porter0_side0').setOrigin(.5,1).setScale(.76));
   const load=add(sc.add.image(0,0,'i_'+job.g).setDisplaySize(14,14));
   v.workers.push({worker,load,sx,sy,index:i})
  }
 }
 for(const {worker,load,sx,sy,index} of v.workers){
  const job=queue[index];if(!job)continue;
  const t=job.age/2.4,u=job.take?1-t:t,door=Math.floor(b.w/2)*32+16;
  const aisle=sx<W/2?44:W-44;
  const x=door+(aisle-door)*Math.min(1,u*2),y=H-5+(sy+6-H)*Math.min(1,u*1.18);
  const lean=Math.max(0,(u-.82)/.18);
  worker.setPosition(x,y).setFlipX((sx<W/2)!==job.take).setTexture('c_porter0_side'+(Math.floor(t*13)%4));
  load.setPosition(x+(sx-x)*(.21+.79*lean),y-14+Math.sin(t*36)*1.2)
 }
}
