import {S} from './state.js';
import {at} from './town.js';
import {streets} from './streets.js';

// Entries refer to the actual footprint in town.capd, including on older saves.
// A missing structure has no door. No separate background or screen-space map.
export function prepareStreet(){
 const town=S.town,plan=streets[S.visiting];
 if(!plan||!town?.capd)return;
 for(const [key,x,y,w,h] of plan){
  if(town.capd.some(b=>b.k===key&&b.x===x&&b.y===y))continue;
  const cells=[];
  for(let i=x;i<x+w;i++)for(let j=y-h+1;j<=y;j++)cells.push(at(i,j));
  if(cells.some(t=>!t||t.bi>=0||t.capb||t.t==='C'||t.t==='R'))continue;
  town.capd.push({k:key,x,y,w,h,ox:0,oy:0,nb:0});
  cells.forEach(t=>{t.capb=1;t.capw=1})
 }
}
export function bindStreet(sc,images,decline){
 const plan=streets[S.visiting];sc.venues=[];
 if(!plan)return;
 const lamps=[],smoke=[];
 // Edge planting follows the same depth order as the town's other trees.
 const gardens={
  kaifeng:[['fl7',16,7],['fl7',36,7],['fl0',16,16],['fl0',36,16],['fl1',20,20],['fl1',32,20]],
  yanjing:[['fl3',15,11],['fl3',19,12],['fl6',23,8],['fl3',20,17],['fl6',37,6],['fl3',31,17]],
  dongjing:[['fl5',14,8],['fl5',19,6],['fl5',21,5],['fl5',28,6],['fl5',32,10],['fl5',37,16],['fl5',16,17]]
 };
 for(const [frame,x,y] of gardens[S.visiting]){
  const t=at(x,y);if(!t||t.bi>=0||t.capb||t.t==='R'||t.t==='C')continue;
  const base=(y+1)*32;
  const tree=sc.add.image(x*32+16,base,'capat',frame).setOrigin(.5,1).setScale(.42).setDepth(base-1);
  sc.capImgs.push(tree)
 }
 for(const [key,x,y,w,h,name,room,g,door=x+Math.floor(w/2),approach=y+1] of plan){
  const b=S.town.capd.find(b=>b.k===key&&b.x===x&&b.y===y),im=images.get(b);
  if(!im)continue;
  const px=door*32+16,py=approach*32+28;
  const r=im.getBounds();
  const d={name,room,g,px,py,l:r.left,t:r.top,r:r.right,b:r.bottom};
  // Phaser images never travel in the scene launch data or saved town.
  Object.defineProperty(d,'sprite',{value:im});sc.venues.push(d);
  im.setName(name);
  if(room<0)sc.courtDoor?.setPosition(px,im.y-20);
  if(decline)continue;
  const lamp=sc.add.image(px,im.y-19,'fx_glow').setBlendMode('ADD').setDepth(im.depth+.15).setScale(.48).setAlpha(0);
  sc.capImgs.push(lamp);lamps.push(lamp);
  if(['Forge','Steamer Kitchen','South dwelling','Willow Tea House'].includes(name)){
   const plume=sc.add.image(im.x,im.y,'l_smoke').setDepth(im.depth+.2).setAlpha(0);
   sc.capImgs.push(plume);smoke.push([plume,im.x+im.displayWidth*.2,im.y-im.displayHeight*.8])
  }
 }
 sc.venues.sort((a,b)=>b.sprite.depth-a.sprite.depth);
 sc.capTw.push(sc.time.addEvent({delay:80,loop:true,callback:()=>{
  const now=sc.time.now;
  for(const d of sc.venues){
   const covered=sc.hp.y<d.b&&sc.hp.y>d.t&&sc.hp.x>d.l&&sc.hp.x<d.r;
   d.sprite.setAlpha(covered?.45:1)
  }
  lamps.forEach((l,i)=>l.alpha=S.night?.62+.08*Math.sin(now/170+i):0);
  smoke.forEach(([im,x,y],i)=>{const f=(now/2300+i*.41)%1;im.setPosition(x+9*f,y-30*f).setScale(.35+f).setAlpha(.65*(1-f))})
 }}))
}
export function frameSquare(sc){
 if(!streets[S.visiting]||!S.town?.capd)return;
 const cam=sc.cameras.main;
 cam.setFollowOffset(0,Math.min(98,cam.height/cam.zoom*.18))
}


