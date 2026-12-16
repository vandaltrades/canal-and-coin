import {S} from './state.js';
import {ui} from './ui.js';
// Name, facade in painting coordinates, room, craft, preferred approach.
const fronts={
 kaifeng:[
 ['Western watchtower',91,0,84,76,3,'paper'],['Eastern watchtower',465,0,84,76,3,'books'],
 ['Imperial Court',175,0,290,143,-1,'',320,153],
 ['Willow Tea House',0,74,152,84,1,'tea',185,226],['East Balcony Inn',492,74,148,84,1,'wine',460,228],
 ['Brocade Hall',0,158,159,87,0,'silk'],['Porcelain House',160,110,48,60,2,'porcelain',220,186],
 ['West Awning',161,171,56,41,0,'cocoon'],['Stationer',430,110,62,58,3,'paper',418,188],
 ['Tea Merchant',422,169,65,41,1,'tea'],['Steamer Kitchen',488,158,152,87,1,'buns']],
 yanjing:[
 ['Northern Gate',343,0,103,100,3,'grain'],['Western guard post',0,15,94,69,3,'rice'],['Eastern guard post',482,21,84,50,3,'logs'],
 ['Temple Library',237,5,92,69,0,'books',350,174],['Upper monastery',220,76,118,55,0,'paper',350,182],
 ['Pagoda',65,0,125,301,0,'tea',164,320],['West cloister',0,116,64,150,0,'herbs',132,320],
 ['Incense Hall',191,131,114,76,0,'arom',341,222],
 ['Liao Court',473,105,123,76,-1,'',443,192],['Northern tent',514,60,98,44,1,'silk',449,146],
 ['West tent',448,89,65,39,1,'wine',428,154],['East tent',597,103,43,79,1,'stock',500,192],
 ['Saddle maker',448,208,63,71,2,'hide'],['Carpet market',512,183,128,73,2,'silk',490,283],
 ['Weaver',510,269,70,72,2,'mulb'],['South tent',581,259,59,101,1,'tea',454,317]],
 dongjing:[
 ['Great Court',143,0,291,119,-1,'',295,131],['Forge',18,40,122,98,0,'iron'],
 ['Wood store',0,88,24,64,1,'logs'],['Fur merchant',438,79,105,81,1,'hide'],
 ['River trader',544,105,79,72,1,'tea'],['Drying shed',413,129,55,56,1,'game'],
 ['West dwelling',51,163,76,57,2,'rice'],['South dwelling',124,198,116,61,2,'wine'],
 ['Palisade guardhouse',222,248,192,97,3,'logs',317,237]]
};
export function mapDoors(sc,point){
 sc.venues=fronts[S.visiting].map(([name,x,y,w,h,room,g,u=x+w/2,v=y+h+10])=>{
  const [l,t]=point(x,y),[r,b]=point(x+w,y+h),[px,py]=point(u,v);
  return {name,l,t,r,b,px,py,room,g:g==='grain'?'rice':g}
 });
}
export function hit(sc,x,y){
 return sc.venues?.find(d=>x>=d.l&&x<d.r&&y>=d.t&&y<d.b)
}
export function nearby(sc){
 return sc.venues?.map(d=>[d,Math.hypot(d.px-sc.hp.x,d.py-sc.hp.y)]).filter(a=>a[1]<54).sort((a,b)=>a[1]-b[1])[0]?.[0]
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
