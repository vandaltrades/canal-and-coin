import map from './q2/frames.json';
import boxes from './q2/regions.json';
import {CAST,stepFrame} from './cast.js';
import {rear,profile} from './regalia.js';

// Sample the original illustration at room resolution. The normal 32px
// street frames stay unmodified. Cache only the poses the player uses.
export function indoor(sc,key){
 const name='room-'+key;
 if(sc.textures.exists(name))return name;
 const [,kind,dir,f]=/^c_(.+)_(side|up|down)([0-3i])$/.exec(key)||[];
 if(!kind)return key;
 const id=CAST[kind]?.[0]||kind;
 const merchant=kind==='hero_fu',army=id.startsWith('army'),civil=id.startsWith('civ');
 const sheet=merchant?'people':army?'SongArmy':civil?'SongCivil':null;
 const index=merchant?(dir==='side'?(f==='1'||f==='3'?3:1):dir==='up'?2:0):army||civil?+id.slice(-1):kind.includes('guard')?1:3;
 const rect=merchant?map.people[index]:boxes[sheet]?.[index];
 const src=document.createElement('canvas');src.width=80;src.height=114;
 const g=src.getContext('2d');g.imageSmoothingQuality='high';
 if(rect&&sc.textures.exists('q2-'+sheet)){
  const [x,y,r,b]=rect,w=Math.min(80,114*(r-x)/(b-y));
  g.drawImage(sc.textures.get('q2-'+sheet).getSourceImage(),x,y,r-x,b-y,(80-w)/2,0,w,114)
 }else if(dir==='down'){
  // These roles already have their own street poses. Fit the visible body, excluding shadow and padding.
  const pose=sc.textures.get(key).getSourceImage();
  g.drawImage(pose,0,pose.height-41,pose.width,37,0,0,80,114)
 }else g.drawImage(sc.textures.get('c_'+kind+'_downi').getSourceImage(),0,0,80,114);
 const pose=!merchant&&dir==='up'?rear(id,src):!merchant&&dir==='side'?(army?profile(index,true):rear(id,src,true)):src;
 const fig=document.createElement('canvas');fig.width=80;fig.height=114;
 fig.getContext('2d').drawImage(pose,0,0,80,114);
 const c=stepFrame(fig,96,128,f==='i'?'i':+f,false);
 const ctx=c.getContext('2d');ctx.globalCompositeOperation='destination-over';
 const grad=ctx.createRadialGradient(48,121,0,48,121,39);grad.addColorStop(0,'#2e170f88');grad.addColorStop(1,'#2e170f00');
 ctx.translate(0,97);ctx.scale(1,.2);ctx.fillStyle=grad;ctx.fillRect(0,80,96,82);
 const tex=sc.textures.addCanvas(name,c);tex.setFilter(0);return name
}
