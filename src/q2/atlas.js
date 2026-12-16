import cargo from './cargo.png';
import {skin as q3Skin} from '../q3/atlas.js';
import {init as castInit,frameFor as castFrame,stepFrame} from '../cast.js';
// Textures for standard and saved footprints. The game owns movement and inventory.
import district from './district.png';
import rooms from './rooms.png';
import halls from './halls.png';
import map from './frames.json';
import build from './build.png';
import people from './people.png';
import SongCivil from './SongCivil.png';
import SongArmy from './SongArmy.png';
import flora from './flora.png';
// v1.40: the supplied art is the only art for what it covers (Alvin: "remove the older graphics once the new ones replace them")
export const enabled=true;
export function preloadQ2(scene) {
 for(const [k,url] of Object.entries({cargo,people,build,flora,rooms,halls,district,SongCivil,SongArmy})) scene.load.image('q2-'+k,url);
}
function blit(scene,ctx,group,id,x,y,w,h) {
 const [a,b,r,d]=map[group][id];
 ctx.drawImage(scene.textures.get('q2-'+group).getSourceImage(),a,b,r-a,d-b,Math.round(x-w/2),Math.round(y-h),w,h);
}
function make(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d');
}
const interiors={garrison:['district',1],wuguan:['district',3],shopf:['district',7],yamen:['rooms',0],teahouse:['rooms',1],warehouse:['rooms',2],
 manor:['halls',0],manor1:['halls',0],manor2:['district',5],manor3:['halls',5],
 escort:['halls',1],jiulou:['halls',2],qinglou:['halls',3],den:['halls',4]};
map.halls=[[31,18,500,486],[534,18,1003,486],[1036,18,1506,486],[31,513,500,993],[534,513,1003,993],[1036,513,1506,993]];
// Scale the two halves independently to put the sill on the exact hero tile.
// Preserve a full 32px opening for both odd and even building footprints.
function roomCanvas(scene,group,id,w,h){
 const c=make(w,h),[x,y,r,b]=map[group][id],mid=(x+r)/2,door=Math.floor(w/64)*32+16;
 const img=scene.textures.get('q2-'+group).getSourceImage();
 const span=(r-x)*(group==="district"?.065:.10);
 for(const [left,right,start,end] of [[x,mid-span,0,door-16],[mid-span,mid+span,door-16,door+16],[mid+span,r,door+16,w]]){
   if(end>start)c.drawImage(img,left,y,right-left,b-y,start,0,end-start,h);
 }
 return c.canvas
}
const houses={big_teahouse_roof:1,big_warehouse_roof:2,big_academy_roof:7,b_H1:4,b_H1m:5,b_H2:6,b_H2m:6,b_H3:1,b_H3m:1,b_h1:4,b_h1m:5,b_h2:6,b_h2m:6,b_h3:1,b_h3m:1,b_silk:3,b_academy:7,b_warehouse:2,b_granary:2,b_market:8,big_yamen_roof:0};
export function reskin(scene,key,old) {
 const upgraded=q3Skin(scene,key,old);if(upgraded)return upgraded;
 const {width:w,height:h}=old;
 castInit(scene);const cast=key.startsWith('c_')&&castFrame(key,w,h);if(cast)return cast;
 const match=/^big_(.+?)(?:_\d+x\d+)?_in$/.exec(key);
 const spec=match&&interiors[match[1]];
 if(spec&&scene.textures.exists('q2-'+spec[0])&&w>=64)return roomCanvas(scene,...spec,w,h);
 const standard=key.replace(/_\d+x\d+_roof$/,'_roof');
 const wide={big_garrison_roof:0,big_wuguan_roof:2,big_manor2_roof:4,big_shopf_roof:6}[standard];
 if(wide!=null&&scene.textures.exists('q2-district')){
  const c=make(w,h),mid=Math.floor((w-8)/64)*32+20;
  const [l,t,r,b]=map.district[wide],split=(l+r)/2;
  const sprite=scene.textures.get('q2-district').getSourceImage();
  const size=Math.min(h-1,Math.round(w*.70));
  c.drawImage(sprite,l,t,split-l,b-t,0,h-size,mid,size);
  c.drawImage(sprite,split,t,r-split,b-t,mid,h-size,w-mid,size);
  return c.canvas
 }
 key=standard;
 const f=/^c_(hero_fu|porterh?\d+)_(side|up|down)(i|[0-3])$/.exec(key);
 if(f&&scene.textures.exists('q2-people')){
   const step=f[3]==='1'||f[3]==='3',side=f[2]==='side';
   const id=(f[1]==='hero_fu'?0:4)+(side?(step?3:1):f[2]==='up'?2:0);
   if(!side){// front and back: the feet step in turn, as in Qingshui.html
    const fig=make(25,37);blit(scene,fig,'people',id,12.5,37,25,37);
    return stepFrame(fig.canvas,w,h,f[3]==='i'?'i':+f[3]);
   }
   const c=make(w,h);
   c.fillStyle='#392a2544';c.beginPath();c.ellipse(w/2,h-4,10,3,0,0,Math.PI*2);c.fill();
   blit(scene,c,'people',id,w/2,h-4-(step?1:0),23,37);
   return c.canvas;
 }
 const tree=/^pr_(tree|willow|blossom)([0-3])([0-2])$/.exec(key);
 if(tree&&scene.textures.exists("q2-flora")){
   const c=make(w,h),v=tree[1]==="willow"?0:tree[1]==="blossom"?1:+tree[3];
   blit(scene,c,"flora",[[0,1,4],[4,0,2],[3,6,2],[5,5,2]][+tree[2]][v],w/2,h-2,w,h-4);
   return c.canvas;
 }
 if(Object.hasOwn(houses,key)&&scene.textures.exists('q2-build')){
   const c=make(w,h);
   const hall=key.startsWith('big_');
   const bh=Math.min(h-2,Math.round(w*.9));
   if(!hall)blit(scene,c,'build',houses[key],w/2,h-2,w,bh);
   else{
     const door=Math.floor((w-8)/64)*32+20;
     const [x,y,r,b]=map.build[houses[key]],image=scene.textures.get('q2-build').getSourceImage();
     // Split at the entrance so the footprint and door leaves share a centre.
     const seam=x+(r-x)*(houses[key]===2?.60:.5);
     c.drawImage(image,x,y,seam-x,b-y,0,h-bh-2,door,bh);
     c.drawImage(image,seam,y,r-seam,b-y,door,h-bh-2,w-door,bh);
     c.fillStyle='#431f19';c.fillRect(door-11,h-26,22,26);
     c.fillStyle='#1b1211';c.fillRect(door-8,h-23,16,23);
   }
   return c.canvas;
 }
 return old;
}
export function porterBody(scene,p) {
 if(!scene.textures.exists('q2-people'))return null;
 const c=make(48,52);c.translate(24,48-p.bob);c.rotate(.23*p.bend);
 blit(scene,c,'people',Math.abs(p.stride)>.5?7:5,0,0,22,37-Math.round(9*p.bend));
 return c.canvas;
}

