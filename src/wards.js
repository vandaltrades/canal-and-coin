import {outskirts} from './outerwards.js';
import {S} from './state.js';
import {at,W,H} from './town.js';
import {face} from './chars.js';
import {dress} from './architecture.js';
import {streets} from './streets.js';

// Street axes and frontage rows. Only expand from roads connected to the court.
// The same records are used for old saves and new visits. Never replace player buildings.
const plans={
 kaifeng:{rows:[24,28,33,38,14,19,9],avenues:[17,26,39,48],bounds:[6,51],names:['Bian Canal','Silk Lane','Southern Gate']},
 yanjing:{rows:[22,27,31,36,14,19,9],avenues:[14,26,38,48],bounds:[6,51],names:['West Cloister','Caravan Row','Feltmakers’ Ward']},
 dongjing:{rows:[22,26,31,36,14,19,10],avenues:[14,26,38,48],bounds:[6,51],names:['Pine Bank','Hide Market','River Ward']}
};
const shops={kaifeng:['Produce','Fish','Tea'],yanjing:['Silk','Wool','Grain'],dongjing:['River fish','Furs','Leather']};
const goods={kaifeng:['rice','fish','tea'],yanjing:['silk','cocoon','rice'],dongjing:['fish','hide','hide']};
export function layWards(){
 const t=S.town,id=S.visiting,p=plans[id];
 if(!p||!t?.capd)return;
 if(t.wards)return outskirts();
 const [west,east]=p.bounds;
 const clear=c=>c&&c.bi<0&&!c.capw&&!c.capb&&!c.rare&&!c.ore&&!c.deco&&!c.lair&&['G','F','P'].includes(c.t);
 const line=(x,y)=>{
  const c=at(x,y);if(!clear(c))return;
  c.road=1;c.wardRoad=1;c.wild=0;c.t='G'
 };
 for(const y of p.rows)for(let x=west;x<=east;x++)line(x,y);
 for(const x of p.avenues)for(let y=8;y<=38;y++)line(x,y);
 // Existing water and cliffs retain their crossing rules. Prune disconnected lots.
 const seen=new Set(),queue=[t.heart];
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i],k=y*W+x,c=at(x,y);
  if(!c||seen.has(k)||c.capb||c.bi>=0||!c.road&&(c.deco||['R','C','S','H','K'].includes(c.t)))continue;
  seen.add(k);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(x+a>=0&&y+b>=0&&x+a<W&&y+b<H)queue.push([x+a,y+b])
 }
 const plots=[];
 for(const [row,y] of p.rows.entries()){
  for(let x=west;x<east-1;){
   const seed=x*23+y*13+row*17;
   const retail=row===0||row===4||row===1&&x>=29;
   const w=retail?2:3,h=retail?2:3,door=x+Math.floor(w/2);
   const cells=[];
   for(let j=y-h;j<y;j++)for(let i=x;i<x+w;i++)cells.push(at(i,j));
   if(x+w-1>east||!at(door,y)?.road||!seen.has(y*W+door)||cells.some(c=>!clear(c)||c.road)||cells.includes(at(S.hero.x,S.hero.y))){x++;continue}
   const n=retail?6+(seed+plots.length)%3:(seed+row+plots.length)%6;
   const area=p.names[x<21?0:y<29?1:2],type=retail?shops[id][n-6]+' stall':n===5?'Storehouse':'Residence';
   const g=retail?goods[id][n-6]:n===5?'rice':id==='dongjing'?'logs':'tea';
   plots.push({x,y,w,h,n,door,name:area+' · '+type+' '+(plots.length+1),g});
   for(const c of cells){c.capw=1;c.capb=1;c.t='G';c.wild=0}
   x+=w+(seed%4===0?1:0)
  }
 }
 t.wards=plots;outskirts()
}
export function populate(sc,decline){
 const t=S.town,id=S.visiting;
 if(!streets[id]||!t.wards)return;
 const add=im=>{sc.capImgs.push(im);return im},walkers=[],routes=new Set();
 const roles=id==='kaifeng'?['folk0','vendor','porter0','q3_girl','q3_wife','q3_apprentice','soldier']:id==='yanjing'?['q3_khitan','court_liao_noble','q3_wife','porter1','court_liao_guard','q3_boy']:['q3_jinworker','court_jin_envoy','porter2','q3_boy','court_jin_guard','q3_wife'];
 for(const [i,b] of t.wards.entries()){
  const {x,y,w,n,door,name,g}=b,px=door*32+16,py=y*32+28,base=y*32,cx=(x+w/2)*32;
  const im=add(sc.add.image(cx,base,'architecture-'+id+'Ward').setOrigin(.5,1).setDepth(base).setName(name));
  dress(im,id+'Ward',n,w*32-3,n>=6?52:n===0||n===3?66:82);
  if(sc.textures.exists('cc_contact_shadow'))add(sc.add.image(cx+5,base-3,'cc_contact_shadow').setDepth(.55).setDisplaySize(w*42,n>=6?22:34));
  im.setTint(decline?0x978782:0xfff5e6);
  const r=im.getBounds(),d={name,room:n>=5?3:['kaifeng','yanjing','dongjing'].indexOf(id),domestic:true,px,py,g,l:r.left,r:r.right,t:r.top,b:r.bottom};
  Object.defineProperty(d,'sprite',{value:im});sc.venues.push(d);
  const prop=(f,a,h,dx)=>{const o=add(sc.add.image(cx+dx,base+3,'architecture-details').setDepth(base+3).setOrigin(.5,1));dress(o,'details',f,a,h)};
  if(n<5)prop(id==='dongjing'?14:id==='yanjing'?7:3,25,18,-w*14);
  if(i%4===1)prop(id==='kaifeng'?1:id==='yanjing'?10:15,21,id==='dongjing'?24:42,w*14);
  if(decline&&i%4)continue;
  let l=door,rgt=door;
  while(l>0&&at(l-1,y)?.road)l--;
  while(rgt<W-1&&at(rgt+1,y)?.road)rgt++;
  const lane=y+':'+Math.floor(door/5);
  if(rgt-l<2||routes.has(lane))continue;
  routes.add(lane);
  const start=Math.max(door-3,l)*32+16,end=Math.min(door+3,rgt)*32+16;
  const k=roles[i%roles.length],man=add(sc.add.image(px,py,'c_'+k+'_downi').setOrigin(.5,1));
  const load=i%3===0&&sc.textures.exists('i_'+g)?add(sc.add.image(px,py,'i_'+g).setDisplaySize(15,15)):null;
  walkers.push({man,k,start,end,py:py-(i%2)*8,load,i});
 }
 sc.capTw.push(sc.time.addEvent({delay:85,loop:true,callback:()=>{
  const time=sc.time.now;
  for(const {man,k,start,end,py,load,i} of walkers){
   const t=(time/(38+i%8*3)+i*71)/(end-start+24),u=t%2,dir=u<1?1:-1;
   const dist=(dir>0?u:2-u)*(end-start+24),x=start+Math.min(end-start,dist),moving=dist<end-start;
   const fr=face(k,moving?dir:0,moving?0:-1,moving,time+i*57);
   man.setTexture(fr.k).setFlipX(fr.flip).setPosition(x,py).setDepth(py);
   if(load)load.setPosition(x+dir*9,py-14).setDepth(py+1)
  }
 }}))
}

