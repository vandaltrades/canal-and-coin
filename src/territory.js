import {districts} from './districts.js';
import {TOWNS,RW,RH} from './data.js';
import {ECITIES} from './ecities.js';
import {rat} from './realm.js';
import {S} from './state.js';
import {realmOf} from './war.js';

export const names={song:'Song',jin:'Jin',liao:'Liao',xia:'Western Xia',tubo:'Qingtang',dali:'Dali',liuqiu:'Liuqiu',sea:'Open sea'};
export const ink={song:'#a63823',jin:'#32303c',liao:'#2a5684',xia:'#ba7215',tubo:'#754981',dali:'#286348',liuqiu:'#8d7243'};
export const wash={song:'#dfcd99',xia:'#d5ae75',liao:'#b2b994',jin:'#cea083',tubo:'#b8aca1',dali:'#9fb792',liuqiu:'#d0c4a4',sea:'#8cb1ae'};
export const title=t=>t.id==='changan'?'Jingzhao':t.n;
let first,grid,current,signature;
export function territory(){
 const root=rat(0,0);
 if(!grid||first!==root){
  first=root;
  const seats=TOWNS.map(t=>({id:t.id,origin:'song'}));
  for(const e of ECITIES)seats.push({id:e.id,origin:e.st==='xia'?'xia':e.jinAt<=1120*12?'jin':'liao'});
  grid=districts(RW,RH,rat,seats);current=null
 }
 // Include actual holdings as well as scripted handovers. No event is
 // required on load, on waking a sleeping scene, or after losing a garrison.
 const stamp=S.y*12+S.m+'|'+(S.fallen||[]).join(',')+'|'+ECITIES.filter(e=>S.ecity?.[e.id]?.held).map(e=>e.id).join(',');
 if(current&&signature===stamp)return current;
 signature=stamp;
 const owners=new Map(TOWNS.map(t=>[t.id,S.fallen?.includes(t.id)?'jin':'song']));
 for(const e of ECITIES)owners.set(e.id,realmOf(e.id)||'song');
 if(current&&[...owners].every(([k,v])=>current.owners.get(k)===v))return current;
 current=grid.resolve(owners);
 current.sites=[...TOWNS,...ECITIES];
 current.district=(x,y)=>grid.seat[x+RW*y];
 return current
}
export function trace(ctx,map,scale){
 ctx.beginPath();
 for(const [x,y,u,v,a,b] of map.edges){
  ctx.moveTo(x*scale,y*scale);ctx.quadraticCurveTo(u*scale,v*scale,a*scale,b*scale)
 }
}
