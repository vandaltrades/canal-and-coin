import {S} from './state.js';
import {ui} from './ui.js';
export function hit(sc,x,y){
 return sc.venues?.find(d=>x>=d.l&&x<d.r&&y>=d.t&&y<d.b&&(!d.sprite||sc.textures.getPixelAlpha(Math.floor((d.sprite.flipX?d.r-x:x-d.l)/d.sprite.scaleX),Math.floor((y-d.t)/d.sprite.scaleY),d.sprite.texture.key,d.sprite.frame.name)>20))
}
export function nearby(sc){
 return (sc.venues||sc.localVenues)?.map(d=>[d,Math.hypot(d.px-sc.hp.x,d.py-sc.hp.y)]).filter(a=>a[1]<54).sort((a,b)=>a[1]-b[1])[0]?.[0]
}
export function enter(sc,d){
 if(!d||ui.modalOpen||!sc.scene.isActive('town'))return;
 const open=()=>{sc.hpath=[];sc.onArrive=null;sc.scene.launch(d.room<0?'court':'venue',d)};
 if(Math.hypot(d.px-sc.hp.x,d.py-sc.hp.y)<50)return open();
 const x=Math.floor(d.px/32),y=Math.floor(d.py/32);
 for(let radius=0;radius<=5;radius++)for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){
  if(Math.max(Math.abs(i),Math.abs(j))!==radius)continue;
  const path=sc.pathTo(x+i,y+j);
  if(path){if(!path.length)return open();sc.hpath=path;sc.onArrive=open;sc.cameras.main.startFollow(sc.heroC,true,.15,.15);return}
 }
 ui.toast('Approach from the square')
}
export function localRoom(b,name){
 const g=b.ore||({temple:'arom',academy:'books',exchange:'paper',ranch:'stock',house:'rice',market:'tea'}[b.k]);
 const room=S.visiting==='kaifeng'?(['academy','exchange'].includes(b.k)?3:b.k==='house'?1:2):S.visiting==='yanjing'?(b.k==='temple'?0:b.k==='house'?1:2):b.k==='house'?2:1;
 return {name,room,g,building:b.id,px:(b.x+b.w/2)*32,py:(b.y+b.h)*32+22}
}
