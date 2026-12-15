// Replace only opted-in, standard-size textures. All game data and key names stay unchanged.
import map from './frames.json';
import build from './build.png';
import people from './people.png';
import flora from './flora.png';
// v1.33: on by default (Alvin, Dec 15: "continue development using the supplied working graphics"); ?q2=0 shows the drawn-in-code art
export const Q2ON=typeof location=='undefined'||new URLSearchParams(location.search).get('q2')!=='0';
const enabled=Q2ON;
export function preloadQ2(scene) {
 if(enabled) for(const [k,url] of Object.entries({people,build,flora})) scene.load.image('q2-'+k,url);
}
function blit(scene,ctx,group,id,x,y,w,h) {
 const [a,b,r,d]=map[group][id];
 ctx.drawImage(scene.textures.get('q2-'+group).getSourceImage(),a,b,r-a,d-b,Math.round(x-w/2),Math.round(y-h),w,h);
}
function make(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d');
}
const houses={big_teahouse_roof:1,big_warehouse_roof:2,big_academy_roof:7,b_H1:4,b_H1m:5,b_H2:6,b_H2m:6,b_H3:1,b_H3m:1,b_h1:4,b_h1m:5,b_h2:6,b_h2m:6,b_h3:1,b_h3m:1,b_silk:3,b_academy:7,b_warehouse:2,b_granary:2,b_market:8,big_yamen_roof:0};
export function reskin(scene,key,old) {
 if(!enabled)return old;
 const {width:w,height:h}=old;
 const f=/^c_(hero_fu|porterh?\d+)_(side|up|down)(i|[0-3])$/.exec(key);
 if(f&&scene.textures.exists('q2-people')){
   const c=make(w,h),step=f[3]==='1'||f[3]==='3',side=f[2]==='side';
   const id=(f[1]==='hero_fu'?0:4)+(side?(step?3:1):f[2]==='up'?2:0);
   c.fillStyle='#392a2544';c.beginPath();c.ellipse(w/2,h-4,10,3,0,0,Math.PI*2);c.fill();
   blit(scene,c,'people',id,w/2+(side?0:f[3]==='1'?1:f[3]==='3'?-1:0),h-4-(step?1:0),side?23:25,37);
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
   blit(scene,c,'build',houses[key],w/2,h-2,w,Math.min(h-2,Math.round(w*.9)));
   return c.canvas;
 }
 return old;
}
export function porterBody(scene,p) {
 if(!enabled||!scene.textures.exists('q2-people'))return null;
 const c=make(48,52);c.translate(24,48-p.bob);c.rotate(.23*p.bend);
 blit(scene,c,'people',Math.abs(p.stride)>.5?7:5,0,0,22,37-Math.round(9*p.bend));
 return c.canvas;
}
