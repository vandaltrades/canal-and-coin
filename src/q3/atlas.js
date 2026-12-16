import buildingsA from './buildings_a.png';
import buildingsB from './buildings_b.png';
import buildingsC from './buildings_c.png';
import buildingsD from './buildings_d.png';
import buildingsE from './buildings_e.png';
import resources from './resources.png';
import resourcesB from './resources_b.png';
import peopleA from './people_a.png';
import peopleB from './people_b.png';
import animals from './animals.png';
import realm from './realm.png';
import frames from './frames.json';

const art={buildings_a:buildingsA,buildings_b:buildingsB,buildings_c:buildingsC,buildings_d:buildingsD,buildings_e:buildingsE,resources,resources_b:resourcesB,people_a:peopleA,people_b:peopleB,animals,realm};
export const frame=(group,name)=>frames[group]&&frames[group][name];
export function preloadQ3(scene){for(const [k,url] of Object.entries(art))scene.load.image('q3-'+k,url)}
export function registerQ3(scene){for(const [group,names] of Object.entries(frames)){
 const t=scene.textures.get('q3-'+group);if(!t)continue;
 for(const [name,[x,y,w,h]] of Object.entries(names))if(!t.has(name))t.add(name,0,x,y,w,h)
}}
export function skin(scene,key,old){let group,name;if(key.startsWith('b_')){name=key.slice(2).replace(/^(kiln|teawk|brew|saltw)[0-2]$/,'$1');group=frames.buildings_a[name]?'buildings_a':frames.buildings_b[name]?'buildings_b':frames.buildings_c[name]?'buildings_c':frames.buildings_d[name]?'buildings_d':frames.buildings_e[name]?'buildings_e':null}
 else if(key.startsWith('i_')){name=key.slice(2);group=frames.resources[name]?'resources':frames.resources_b[name]?'resources_b':null}
 else if(key.startsWith('big_')&&key.endsWith('_roof')){name=key.slice(4,-5).replace(/_\d+x\d+$/,'').replace(/^manor[123]$/,'manor');group=frames.buildings_c[name]?'buildings_c':null}
 else if(/^l_horse[01]$/.test(key)){name='bayhorse';group='animals'}
 if(!group||!scene.textures.exists('q3-'+group))return null;
 const [x,y,w,h]=frames[group][name],c=document.createElement('canvas');c.width=group=='animals'?44:key.startsWith('big_')?old.width:w;c.height=group=='animals'?34:key.startsWith('big_')?old.height:h;
 // Preserve pixel edges and architectural proportions inside legacy interaction bounds.
 const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
 if(key.startsWith('big_')){const scale=Math.min(c.width/w,c.height/h),dw=Math.max(1,Math.round(w*scale)),dh=Math.max(1,Math.round(h*scale));const img=scene.textures.get('q3-'+group).getSourceImage(),left=Math.floor((c.width-dw)/2);
  // A cutaway is anchored four pixels outside the plot. Even widths use the eastern middle tile.
  const door=Math.floor((c.width-8)/64)*32+20;
  const split=Math.floor(w/2);
  ctx.drawImage(img,x,y,split,h,left,c.height-dh,door-left,dh);
  ctx.drawImage(img,x+split,y,w-split,h,door,c.height-dh,left+dw-door,dh)
 }
 else ctx.drawImage(scene.textures.get('q3-'+group).getSourceImage(),x,y,w,h,0,0,c.width,c.height);
 return c
}
