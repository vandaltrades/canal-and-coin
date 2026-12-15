import {GOODS,B} from '../data.js';
import {cargoKeys,cargoBoxes,bundles,newLift,liftStep} from './handling.js';
const motions=new WeakMap();
export function warehouseEvent(b,g,take,n=1){
 if(!b||b.site||b.k!=='warehouse')return;
 const queue=motions.get(b)||[];
 const last=queue.at(-1);
 if(last&&!last.p&&last.g===g&&last.take===take){n+=last.n;queue.pop()}
 let before=(b.st[g]||0)+(take?n:-n);
 while(n>0){
  const amount=Math.min(n,take?(before%10||10):10-before%10);
  queue.push({g,take,n:amount,slot:Math.max(0,Math.min(9,Math.floor((before-(take?1:0))/10)))});
  before+=take?-amount:amount;n-=amount
 }
 motions.set(b,queue)
}
export function warehouseTick(sc,b,v,dt){
 const W=b.w*32,H=b.h*32,queue=motions.get(b)||[];
 const shown=v.inner&&v.inner.alpha>=.02;
 if(!shown&&v.racks)v.racks.visible=false;
 if(!shown&&!queue.length)return;
 const counts={...b.st};
 for(const j of queue)if(!j.p||j.p.t<.24||!j.take)counts[j.g]=(counts[j.g]||0)+(j.take?j.n:-j.n);
 const job=queue[0],goods=GOODS.filter(g=>counts[g]>0||queue.some(m=>m.g===g));
 v.shelfClock=(v.shelfClock||0)+dt;
 const pages=Math.max(1,Math.ceil(goods.length/8));
 const page=job?Math.max(0,Math.floor(goods.indexOf(job.g)/8)):Math.floor(v.shelfClock/5)%pages;
 const visible=goods.slice(page*8,page*8+8);
 const rack=i=>[i%2?W-26:26,Math.floor(i/2)*31+23];
 const pos=(i,k)=>{const [x,y]=rack(i);return [x-18+k%5*9,y-10+Math.floor(k/5)*10]};
 if(job){
  const i=visible.indexOf(job.g),[x,y]=pos(i,job.slot),side=i%2?1:-1;
  const p=job.p??=newLift({x,y,wx:x-side*11,aisle:i%2?W-55:55,wy:y+9},{x:W/2,y:H-6,wx:W/2+side*7,wy:H-1},job.take,.53,job.n);
  liftStep(p,dt);
  if(p.done){queue.shift();v.shelfKey="";return}
 }
 if(!shown)return;
 if(!v.racks)v.racks=sc.add.container(b.x*32,b.y*32).setDepth(b.y*32+H+.4);
 v.racks.setAlpha(v.inner.alpha).setVisible(true);
 const sig=JSON.stringify([visible.map(g=>[g,Math.max(0,counts[g]||0)]),page,job&&[job.g,job.take,job.slot,job.p.t>=.24]]);
 if(sig!==v.shelfKey){
  v.shelfKey=sig;v.racks.removeAll(true);
  const add=o=>{v.racks.add(o);return o};
  const label=(x,y,text)=>add(sc.add.text(x,y,text,{fontFamily:'monospace',fontSize:'9px',fontStyle:'bold',color:'#ffedbe',stroke:'#301910',strokeThickness:2}).setOrigin(.5).setResolution(2));
  const sheet=sc.textures.get('q2-cargo');
  if(!sheet.has('bundle0'))cargoBoxes.forEach(([a,b,c,d],i)=>sheet.add('bundle'+i,0,a,b,c-a,d-b));
  const icon=(g,k,x,y,size)=>{
   const row=cargoKeys.indexOf(g);
   return add(sc.add.image(x,y,row<0?'i_'+g:'q2-cargo',row<0?undefined:'bundle'+(row*10+k)).setOrigin(.5,1).setDisplaySize(size,size))
  };
  for(let i=0;i<8;i++){
   const [x,y]=rack(i),g=visible[i],n=Math.max(0,counts[g]||0);
   add(sc.add.rectangle(x,y-6,49,30,0x492819));
   for(const j of [-10,0])add(sc.add.rectangle(x,y+j,48,2,0xb9783e));
   if(!g)continue;
   bundles(n).forEach((q,k)=>{if(q)icon(g,k,...pos(i,k),q===10?9:7)});
   label(x,y+5,B.warehouse.perGood?String(n)+'/'+B.warehouse.perGood:String(n))
  }
  if(pages>1)label(W/2,8,(page+1)+'/'+pages);
  if(job){
   v.worker=add(sc.add.image(0,0,'c_porter0_side0').setOrigin(.5,1));
   v.load=icon(job.g,job.slot,0,0,10)
  }
 }
 if(job){
  const p=job.p;
  v.worker.setPosition(p.wx,p.wy).setScale(.73,.73-.12*p.bend).setFlipX(p.face<0).setTexture('c_porter0_side'+(p.walk?Math.floor(p.t*7)%4:0));
  v.load.setPosition(p.x,p.y).setRotation(p.angle).setVisible(!job.take||p.t>=.24)
 }
}
