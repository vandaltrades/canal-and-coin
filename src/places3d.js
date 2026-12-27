// places3d.js: name tags on the 3D realm map. Towns and foreign cities, hill dens still held by beasts or bandits,
// rumours and treasure maps you are following. A click on a tag sends the hero there, the same as a click on the map.
import * as T from 'three';
import {S} from './state.js';
import {TOWNS,LAIRS} from './data.js';
import {ui} from './ui.js';
import {hero} from './realm.js';
import * as WAR from './war.js';
import * as LD from './leads.js';
import * as TR from './ruins.js';

const capitals=['kaifeng','dongjing','yanjing'];
// the den to visit next: the one the hero is walking to, or a soldier's standing target
function lead(){
 const g=hero.goal,L=g?.want==='lair'?LAIRS.find(l=>l.x===g.x&&l.y===g.y):S.path==='wu'?LD.nearLair():null;
 return L&&!S.lairs?.[L.id]?L.id:null
}
// Dens carry long names. The tag keeps the first part and shows the whole name on hover, or when it is the target.
const brief=n=>n.split(/ (?:of|at|in) /)[0];
function list(){
 const out=[];
 for(const t of TOWNS)out.push({id:t.id,n:t.n,x:t.x+1,z:t.y+1,h:.95,to:[t.x,t.y+1],k:t.home?'home':capitals.includes(t.id)?'capital':'town'});
 for(const e of WAR.ECITIES)out.push({id:e.id,n:e.n,x:e.x+1,z:e.y+1,h:.95,to:[e.x,e.y+1],k:capitals.includes(e.id)?'capital':'far'});
 const next=lead();
 for(const l of LAIRS)if(!S.lairs?.[l.id])out.push({id:l.id,n:l.id===next?l.n:brief(l.n),full:l.n,x:l.x+.5,z:l.y+.5,h:1.45,to:[l.x,l.y],k:l.id===next?'den next':'den'});
 for(const l of (S.leads||[]).filter(l=>l.kind!=='market'))out.push({id:'lead:'+l.id,n:l.title||'A rumour',x:l.x+.5,z:l.y+.5,h:.7,to:[l.x,l.y],k:'lead'});
 for(const id of TR.maps()){const r=TR.RUINS.find(r=>r.id===id);if(r?.x!=null)out.push({id:'ruin:'+id,n:r.n,x:r.x+.5,z:r.y+.5,h:.9,to:[r.x,r.y],k:'lead'})}
 return out
}
export function places(sc){
 const tags=new Map(),p=new T.Vector3();let all=[],next=0;
 return (overlay,cam,cx,cz)=>{
  const now=performance.now();if(now>next){next=now+500;all=list()}
  const live=new Set(),r=Math.hypot(cam.right,cam.top)*1.7;
  for(const q of all){
   const target=q.k==='den next';
   if(!target&&Math.hypot(q.x-cx,q.z-cz)>r)continue;
   p.set(q.x,q.h,q.z).project(cam);const off=Math.abs(p.x)>1.02||Math.abs(p.y)>1.02;if(off&&!target)continue;
   if(off){
    // The den you are after waits at the edge of the view, on its own side and clear of the cards at the top left.
    const k=Math.max(Math.abs(p.x)/.8,Math.abs(p.y)/.55);p.x/=k;p.y/=k;
    if(p.y>-.1)p.x=Math.max(-.1,p.x)
   }
   live.add(q.id);
   let b=tags.get(q.id);
   if(!b){
    b=document.createElement('button');tags.set(q.id,b);overlay.prepend(b);
    b.onclick=e=>{if(!ui.modalOpen)sc.travelClick({button:0,event:e},{x:q.to[0]*32+16,y:q.to[1]*32+16})}
   }
   const cl='mtag '+q.k+(off?' off':'');if(b.className!==cl)b.className=cl;
   if(b.textContent!==q.n){b.textContent=q.n;b.title=q.full||q.n}
   if(off)b.style.setProperty('--to',Math.atan2(-(p.y),p.x*cam.right/cam.top)+'rad');
   b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%'
  }
  for(const [id,b] of tags)if(!live.has(id)){b.remove();tags.delete(id)}
 }
}
