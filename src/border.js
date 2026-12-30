import {site,works,posted,sendWorks,worksHTML} from './fortWorks.js';
import {S,bus,log,save} from './state.js';
import {RW,RH} from './geo.js';
import {rat,cheapest,dayCost,passable} from './realm.js';
import {territory,names,title} from './territory.js';
import {crossings,passage} from './crossings.js';
import * as WAR from './war.js';
import * as ARM from './armies.js';

let last,network;
export function frontierPosts(){
 const map=territory();
 if(map!==last){
  last=map;network=crossings(map,RW,RH,rat);
  for(const p of network.posts){
   const site=map.sites.find(t=>t.id===p.seat);
   p.name=(site?title(site):names[p.r])+' '+p.kind
  }
  for(const a of [...(S.armies||[]),...carriers()]){
   if(a.order?.k==='garrison'&&!network.posts.some(p=>site(p)===a.order.id)){
    a.path=[];a.order={k:'idle'};log(a.n+' encamped after the frontier moved.')
   }
   if(a.halt&&!network.posts.some(p=>p.id===a.halt))delete a.halt;
   if(a.order?.k==='patrol'&&!network.posts.some(p=>p.id===a.order.id)){
    a.path=[];a.order={k:'idle'}
   }
  }
  for(const key of Object.keys(S.frontier||{}))if(!network.posts.some(p=>p.id===key))delete S.frontier[key]
 }
 return network
}
export const fortState=p=>S.frontier?.[p.id];
const record=p=>((S.frontier??={})[p.id]??={});
export const patrol=p=>(S.armies||[]).filter(a=>a.order?.k==='patrol'&&a.order.id===p.id&&Math.hypot(a.x-p.x,a.y-p.y)<2.6&&ARM.size(a));
const hostile=p=>WAR.atWar(p.r)||p.r==='jin'&&(S.inv||S.fallen?.includes(p.seat));
const levy=p=>{
 const e=WAR.ec(p.seat),t=last.sites.find(t=>t.id===p.seat);
 const force=e?WAR.cityStr(e):(t?.def||40);
 const count=network.posts.filter(q=>q.seat===p.seat).length;
 return Math.max(1,Math.floor(force*.25/count/(p.kind==='Checkpoint'?3:2)))
};
export const defenders=p=>fortState(p)?.taken?0:Math.max(0,levy(p)-(fortState(p)?.dead||0));
const fee=(p,unit)=>Math.ceil((p.kind==='Fort'?18:p.kind==='Pass'?12:6)+Object.values(unit.cargo||{}).reduce((a,b)=>a+b,0)*.5);
export function preview(path){
 const net=frontierPosts(),gates=new Set();
 for(let i=1;i<path.length;i++){
  const p=net.at(path[i-1],path[i]);
  if(p&&last.at(...path[i])===p.r&&defenders(p)&&(hostile(p)||!patrol(p).length))gates.add(p)
 }
 return [...gates].map(p=>p.name+(hostile(p)?' closed':' toll')).join(', ')
}
export function crossing(unit,a,b,military=false){
 const net=frontierPosts(),p=net.at(a,b);
 if(!p||unit.clearance===p.id||!defenders(p)){delete unit.halt;return false}
 const reason=passage(fortState(p),p,military,last.at(...b)===p.r,hostile(p),patrol(p).length);
 if(!reason){delete unit.halt;return false}
 if(unit.halt!==p.id){
  unit.halt=p.id;
  const msg=(unit.n||'Convoy')+' stopped at '+p.name+'. Open Realm → Frontier.';
  log(msg);bus.emit('toast',msg);bus.emit('frontierStop',p.id)
 }
 return true
}
function carriers(){return [...(S.convoys||[]),...(S.teams||[]),...(S.reliefRuns||[]).filter(m=>m.cart)]}
function stopped(p){return [...(S.armies||[]),...carriers()].filter(u=>u.halt===p.id)}
export function nextPatrol(a){
 const p=frontierPosts().posts.find(q=>q.id===a.order.id);
 if(!p){a.order={k:'idle'};return}
 const [x,y]=p.a;
 if(a.x!==x||a.y!==y){a.path=[[x,y]];return}
 const points=[[1,0],[0,1],[-1,0],[0,-1]].map(([i,j])=>[x+i,y+j]).filter(q=>last.at(...q)==='song'&&passable(...q)&&!rat(...q).town);
 if(points.length){a.order.leg=((a.order.leg||0)+1)%points.length;a.path=[points[a.order.leg]]}
}
export function assign(a,p,garrison=false){
 if(!a||!ARM.size(a))return 'Choose a manned banner.';
 if(p.l!=='song')return 'A Song approach is required.';
 const path=cheapest([a.x,a.y],p.a,(c,x,y)=>last.at(x,y)==='song'&&(!'SRCL'.includes(c.t)||c.road)?dayCost(x,y):1e9);
 if(!path)return 'No friendly road to that crossing.';
 a.order={k:garrison?'garrison':'patrol',id:garrison?site(p):p.id,n:p.name};a.path=path.slice(1);a.acc=0;a.days=0;delete a.halt;
 return a.n+(garrison?' ordered to garrison ':' ordered to patrol ')+p.name+'.'
}
export function interception(h){
 if(h.side!=='jin'||h.doing!=='march')return null;
 const near=frontierPosts().posts.filter(p=>p.r==='jin'&&Math.hypot(h.x-p.x,h.y-p.y)<2.6);
 const post=near.find(p=>posted(p).length)||near.find(p=>patrol(p).length);
 return post?{post,banners:[...posted(post),...patrol(post)]}:null
}
export function applyLosses(a,dead){
 for(const [k,n] of Object.entries(dead))a.men[k]=Math.max(0,(a.men[k]||0)-n);
 ARM.trimDisc(a);
 if(!ARM.size(a))S.armies=ARM.list().filter(u=>u!==a)
}
function challenge(p,a){
 if(!a||!ARM.size(a)||!a.path.length||a.halt!==p.id)return 'That army has moved.';
 const n=defenders(p);if(!n)return 'The road is clear.';
 const e=WAR.ec(p.seat);if(e&&!WAR.atWar(p.r))WAR.declare(e);
 const order={name:p.name+' · '+names[p.r],stats:{field:true,frontier:true,gate:p,x:p.x,y:p.y,k:p.r,you:ARM.str(a),str:n*(p.kind==='Fort'?3:2),foe:n,roster:[{...a.men}]},
  resolve:r=>{
   applyLosses(a,r.casualties[0]);
   const state=record(p);state.dead=(state.dead||0)+Math.max(0,n-r.enemyLeft);
   if(r.win){state.taken=true;for(const u of stopped(p))delete u.halt}
   else{a.path=[];a.order={k:'idle'};a.acc=0;delete a.halt}
   const text=p.name+(r.win?' secured. Traffic can cross.':' held. The advance has stopped.');
   log(text);bus.emit('realmChanged');save();return text
  }};
 bus.emit('commandField',order);return ''
}
function divert(u,army){
 const start=army?[u.x,u.y]:u.path[Math.floor(u.i)],end=u.path.at(-1);
 if(!end||last.at(...end)!=='song')return 'The destination is beyond the frontier. Secure passage first.';
 const path=cheapest(start,end,(c,x,y)=>last.at(x,y)==='song'&&(!'SRCL'.includes(c.t)||c.road)&&(army||passable(x,y))?dayCost(x,y):1e9);
 if(!path||path.length<2)return 'No domestic route. Secure the post or wait for the border to move.';
 u.path=army?path.slice(1):path;delete u.halt;delete u.clearance;
 if(army)u.acc=0;else u.i=0;
 return 'Route changed to stay on Song soil.'
}

let selected;
export function selectPost(id){selected=id}
function key(u){return (ARM.list().includes(u)?'a':S.teams?.includes(u)?'t':u.cart?'r':'c')+u.id}
export function frontierOrder(data){
 const p=frontierPosts().posts.find(q=>q.id===data.post);
 if(!p)return 'This frontier has moved.';
 selected=p.id;
 const u=[...ARM.list(),...carriers()].find(a=>key(a)===data.unit);
 const army=ARM.list().includes(u);
 if(data.op==='view'){bus.emit('findCrossing',p);return ''}
 if(p.l==='song'){
  if(data.op==='build'||data.op==='provision')return sendWorks(p,data.op==='provision');
  if(data.op==='station'&&army&&works(p)?.level)return assign(u,p,true);
  if(data.op==='recall'&&army&&u.order.k==='garrison'&&u.order.id===site(p)){
   u.order={k:'idle'};u.path=[];delete u.halt;return 'Banner encamped.'
  }
 }
 if(!u)return 'That unit has moved.';
 if(data.op==='patrol'&&army)return assign(u,p);
 if(data.op==='release'&&army&&u.order.id===p.id){u.order={k:'idle'};u.path=[];return 'Patrol recalled to camp.'}
 if(u.halt!==p.id)return 'Already cleared.';
 if(data.op==='fight'&&army)return challenge(p,u);
 if(data.op==='divert')return divert(u,army);
 if(data.op==='halt'&&army){u.path=[];u.order={k:'idle'};delete u.halt;return 'March cancelled.'}
 if(data.op==='pay'&&!army&&!hostile(p)){
  const n=fee(p,u);if(S.coin<n)return 'Insufficient treasury.';
  S.coin-=n;u.clearance=p.id;delete u.halt;
  const msg='Paid '+n+' cash for passage at '+p.name+'.';log(msg);return msg
 }
 return 'Road closed during hostilities.'
}
export function borderHTML(esc){
 const {posts}=frontierPosts();
 const waiting=posts.filter(p=>stopped(p).length);
 const p=posts.find(q=>q.id===selected)||waiting[0]||posts.find(q=>q.kind==='Fort'&&q.l==='song')||posts[0];
 if(!p)return '';
 const button=(q,label,op,u)=>'<button class="mini" data-act="frontier" data-post="'+q.id+'" data-op="'+op+'" data-unit="'+(u?esc(key(u)):'')+'">'+label+'</button>';
 const view=q=>button(q,esc(q.name)+' · '+(q.x+.5)+', '+(q.y+.5),'view');
 const troops=patrol(p).reduce((s,a)=>s+ARM.size(a),0);
 let h='<h3>Frontier</h3>';
 for(const q of waiting)if(q!==p)h+='<div>'+view(q)+' · '+stopped(q).length+' waiting</div>';
 h+='<div>'+view(p)+'</div><p>'+names[p.l]+' / '+names[p.r]+' · '+(fortState(p)?.taken?'Secured':defenders(p)+' guards · '+(hostile(p)?'Blockade':troops?'Escorted passage':'Inspection'))+'<br>'+troops+' on patrol</p>';
 for(const u of stopped(p)){
  const army=ARM.list().includes(u);
  h+='<p><b>'+esc(u.n||('Cart '+u.id))+'</b> · Waiting<br>'+
   (army?button(p,hostile(p)?'Fight for passage':'Declare war and attack','fight',u)+' '+button(p,'Halt','halt',u):hostile(p)?'Secure the post to cross.':button(p,'Pay '+fee(p,u)+' cash','pay',u))+' '+button(p,'Detour','divert',u)+'</p>'
 }
 if(p.l==='song')h+=worksHTML(p,button);
 if(p.l==='song')for(const a of ARM.list()){
  if(a.order.k==='garrison'&&a.order.id===site(p)){
   h+='<div>'+esc(a.n)+' · '+ARM.size(a)+(a.path.length?' marching':' stationed')+' '+button(p,'Recall','recall',a)+'</div>';continue
  }
  const sent=a.order.k==='patrol'&&a.order.id===p.id;
  h+='<div>'+esc(a.n)+' · '+ARM.size(a)+' '+button(p,sent?'End patrol':'Send patrol',sent?'release':'patrol',a)+(works(p)?.level?' '+button(p,'Garrison','station',a):'')+'</div>'
 }
 return h+'<details><summary>All crossings · '+posts.length+'</summary><p>Patrols waive inspections and intercept invading Jin armies. Defeat a post to open the road during war.</p>'+posts.map(q=>'<div>'+view(q)+' '+names[q.r]+(works(q)?.level?' · '+'Lv '+works(q).level:'')+'</div>').join('')+'</details>'
}
