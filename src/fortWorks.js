import {S,log,bus} from './state.js';
import {TOWNS} from './data.js';
import {total,takeGood} from './town.js';
import {cheapest,dayCost} from './realm.js';
import {territory} from './territory.js';
import {size} from './armies.js';

// The Song earthworks belong to a physical crossing, independently of
// whoever controls the district across the boundary.
export const site=p=>p.a.join(',')+'/'+p.b.join(',');
export const works=p=>S.fortWorks?.[site(p)];
export const posted=p=>(S.armies||[]).filter(a=>a.order.k==='garrison'&&a.order.id===site(p)&&!a.path.length&&a.x===p.a[0]&&a.y===p.a[1]&&size(a));
export const levels=['Unbuilt','Palisade','Stone fort','Citadel'];
const kits=[{logs:8,stone:4,rice:8},{logs:12,stone:12},{logs:16,stone:24}];
const describe=o=>Object.entries(o).filter(([,n])=>n).map(([k,n])=>n+' '+k).join(', ');
const missing=f=>Object.fromEntries(Object.entries(kits[f.level]||{}).map(([k,n])=>[k,Math.max(0,n-f[k])]).filter(([,n])=>n));
const empty=()=>({level:0,rice:0,logs:0,stone:0});
const cart=(id,food)=>S.convoys?.find(c=>c.works===id&&c.food===food&&c.st!=='done');
export function sendWorks(p,food){
 if(S.visiting)return 'Return to Qingshui or the realm map to dispatch supplies.';
 const id=site(p),f=works(p)||empty();
 if(food&&!f.level)return 'Build the palisade first.';
 if(cart(id,food)||(!food&&f.level>=3))return 'Order already filled or underway.';
 const cargo=food?{rice:20}:missing(f);
 if(!food&&f.level===0&&cart(id,true))return 'Wait for the rice shipment first.';
 if(!Object.keys(cargo).length)return complete(f,p.name);
 const home=TOWNS.find(t=>t.home),map=territory();
 const path=cheapest(home.gate,p.a,(c,x,y)=>map.at(x,y)==='song'&&(!'SRCL'.includes(c.t)||c.road)?dayCost(x,y):1e9);
 if(!path||path.some(([x,y])=>map.at(x,y)!=='song'))return 'No open Song supply road.';
 if(Object.entries(cargo).some(([k,n])=>total(k)<n))return 'Qingshui needs '+describe(cargo)+'.';
 for(const [k,n] of Object.entries(cargo))takeGood(k,n,false,'Frontier');
 (S.fortWorks??={})[id]=f;
 const c={id:S.cvid=(S.cvid||0)+1,works:id,food,path,i:0,from:home.id,to:home.id,dest:p.name,cargo,sup:1,str:0,st:'out',lbl:describe(cargo)+' to '+p.name};
 (S.convoys??=[]).push(c);
 log('Dispatched '+c.lbl);return 'Dispatched '+c.lbl
}
function complete(f,name){
 if(!kits[f.level]||Object.keys(missing(f)).length)return name+' received a partial load. Send the balance.';
 for(const [k,n] of Object.entries(kits[f.level]))if(k!=='rice')f[k]-=n;
 return name+' · '+levels[++f.level]+' built.'
}
export function unload(c){
 const f=S.fortWorks?.[c.works];if(!f||c.unloaded)return;
 c.unloaded=true;
 for(const [k,n] of Object.entries(c.cargo))f[k]+=n;
 const msg=c.food?c.dest+' received '+(c.cargo.rice||0)+' rice.':complete(f,c.dest);
 log(msg);bus.emit('toast',msg);bus.emit('realmChanged')
}
export function feedPosts(days){
 for(const a of S.armies||[]){
  if(a.order.k!=='garrison'||a.path.length)continue;
  const f=S.fortWorks?.[a.order.id];if(!f)continue;
  const before=f.rice;
  f.rice=Math.max(0,f.rice-days*size(a)/500);
  if(before&&!f.rice){const msg=a.order.n+' is out of rice. Defenders weakened.';log(msg);bus.emit('toast',msg)}
 }
}
export function defense(p){
 const f=works(p);
 if(!posted(p).length||!f?.level)return 1;
 return f.rice>0?1+.25*f.level:.75
}
export function worksHTML(p,button){
 const f=works(p)||empty(),id=site(p),men=posted(p).reduce((n,a)=>n+size(a),0);
 const supply=cart(id,true),build=cart(id,false);
 let h='<p><b>Song defenses · '+levels[f.level]+'</b><br>'+men+' stationed · '+f.rice.toFixed(1)+' rice'+(men?' · '+Math.floor(f.rice*500/men)+' days':'')+'<br>';
 if(f.level<3)h+=build?'Materials en route':button(p,(f.level?'Upgrade to ':'Build ')+levels[f.level+1],'build')+' '+describe(missing(f));
 if(f.level)h+='<br>'+(supply?'Rice en route':button(p,'Send 20 rice','provision'))+' · '+(f.rice>0?'+'+25*f.level:'−25')+'% defense';
 return h+'</p>'
}
