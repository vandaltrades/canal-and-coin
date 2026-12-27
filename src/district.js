import {fortify} from './ramparts.js';
import {populate} from './wards.js';
import {facade,ornament,dress} from './architecture.js';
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
 fortify()
}
export function bindStreet(sc,images,decline){
 const plan=streets[S.visiting];sc.venues=plan?[]:null;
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
  ornament(tree,'@'+frame);sc.capImgs.push(tree)
 }
 for(const [key,x,y,w,h,name,room,g,door=x+Math.floor(w/2),approach=y+1] of plan){
  const b=S.town.capd.find(b=>b.k===key&&b.x===x&&b.y===y),im=images.get(b);
  if(!im)continue;
  const px=door*32+16,py=approach*32+28;
  facade(im,S.visiting,name,b);
  const r=im.getBounds();
  const foot=sc.add.ellipse(im.x,im.y-2,im.displayWidth*.98,13,0x412218,.28).setDepth(im.depth-.3);
  sc.capImgs.push(foot);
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
 const fittings={
  kaifeng:[[2,23,8,28,40],[2,29,8,28,40],[3,21,8,48,34],[3,31,8,48,34],[1,24,19,34,59],[1,28,19,34,59]],
  yanjing:[[10,25,5,22,65],[10,28,5,22,65],[11,26,11,93,29],[9,20,12,69,76],[7,32,13,33,27],[8,20,16,40,70]],
  dongjing:[[11,25,8,117,32],[15,23,8,29,37],[15,27,8,29,37],[12,14,14,59,30],[12,20,17,60,30],[12,31,15,60,30],[14,21,7,44,27],[13,28,4,97,116],[13,21,4,106,124],[13,15,16,75,88],[13,30,17,87,112]]
 };
 for(const [n,x,y,w,h] of fittings[S.visiting]){
  const c=at(x,y);if(!c||c.bi>=0||c.t==='C'||c.t==='R')continue;
  const base=(y+1)*32;
  const im=sc.add.image(x*32+16,base,'architecture-details').setOrigin(.5,1).setDepth(n===11?.5:base-4);
  dress(im,'details',n,w,h);
  if(n===15&&!decline){
   const glow=sc.add.image(im.x,base-24,'fx_glow').setScale(.44).setDepth(base-3).setBlendMode('ADD');
   sc.capImgs.push(glow);sc.capTw.push(sc.time.addEvent({delay:110,loop:true,callback:()=>{glow.alpha=.45+.16*Math.sin(sc.time.now/89+x)}}))
  }
  if(decline)im.setTint(0xafa091);
  sc.capImgs.push(im)
 }
 populate(sc,decline);
 // A bank, palisade or saved plot may obstruct a front step. Use the nearest
 // reachable side of the entrance, respecting the same rules as the hero.
 const queue=[[Math.floor(sc.hp.x/32),Math.floor((sc.hp.y-4)/32)]],seen=new Set([queue[0].join()]);
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i];
  for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
   if(seen.has(a+','+b)||!sc.walkable(a,b,x,y))continue;
   seen.add(a+','+b);queue.push([a,b])
  }
 }
 for(const d of sc.venues){
  const x=Math.floor(d.px/32),y=Math.floor(d.py/32);
  if(seen.has(x+','+y))continue;
  let best=26;
  for(const [a,b] of queue){
   const dist=(x-a)**2+(y-b)**2;
   if(dist<best&&at(a,b).bi<0){best=dist;d.px=a*32+16;d.py=b*32+28}
  }
 }
 // Keep nearer roofs first for pointer hit tests.
 sc.venues.sort((a,b)=>b.sprite.depth-a.sprite.depth); // foreground first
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


