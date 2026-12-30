import {crossing} from './border.js';
import {S,log,bus,save} from './state.js';
import {TOWNS,LAIRS} from './data.js';
import {FOOD,takeGood,total} from './town.js';
import {rat,dayCost,cheapest,bands,removeBand} from './realm.js';
import {position,counts} from './displacement.js';
import {headcount,loads,march,turn,applyBattle} from './reliefRoad.js';
import {give} from './townstock.js';

const tw=id=>TOWNS.find(t=>t.id===id);
const home=()=>TOWNS.find(t=>t.home);
const active=id=>S.flight?.some(p=>p.stay&&p.to===id);
const missions=()=>S.reliefRuns||[];
const guardFor=p=>missions().find(m=>!m.back&&m.follow===p.id);
const trained=()=>headcount({men:S.troops});
const spots=new Map();
export function campSpot(id){
 const t=tw(id);
 if(!spots.has(t)){
  let best=t.gate,score=Infinity;
  for(let dy=-3;dy<=4;dy++)for(let dx=-3;dx<=4;dx++){
   const x=t.x+dx,y=t.y+dy,c=rat(x,y);
   if(!c||c.town||c.ecity||c.lair||'SRCLMmT'.includes(c.t)||Math.hypot(dx-.5,dy-.5)<2.35)continue;
   let clutter=0;
   for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
    const tile=rat(i,j);
    if(!tile||tile.town||tile.ecity||tile.lair||'SRCLMmH'.includes(tile.t))clutter+=6;
    else if(tile.t==='F'||(i*17+j*37+i*j*11)%101%17===0)clutter+=3;
    else if(tile.road)clutter+=.55
   }
   const s=clutter+Math.hypot(x-t.gate[0],y-t.gate[1])+(c.road?2:0)+(dy<1?3:0)+(c.t==='F'?2:0);
   if(s<score){score=s;best=[x,y]}
  }
  spots.set(t,best)
 }
 return spots.get(t)
}
export function camps(){
 const groups=new Map();
 for(const p of S.flight||[])if(p.stay){
  if(!groups.has(p.to))groups.set(p.to,{id:'camp-'+p.to,to:p.to,n:0,camp:true,i:0,path:[campSpot(p.to),campSpot(p.to)]});
  groups.get(p.to).n+=p.n
 }
 return [...groups.values()]
}
export function roads(){
 const rows=[...(S.flight||[]).filter(p=>!p.stay),...missions(),...camps()];
 return rows
}
export function caption(p,n){
 if(p.camp)return 'Refugee camp · '+p.n;
 if(p.cart)return (p.back?'Returning cart':'Aid · '+loads(p))+' · '+headcount(p)+' guards';
 if(p.follow)return (p.back?'Returning':'Escort')+' · '+headcount(p);
 return (p.back?'Returning':'Refugees')+' · '+n
}
function launch(m){
 m.id='aid'+(S.nextAid=(S.nextAid||0)+1);
 m.i=0;(S.reliefRuns??=[]).push(m)
}
export function deploy(id,n){
 const p=S.flight?.find(p=>p.id===+id&&!p.stay&&!p.back);
 if(!p||guardFor(p))return 'This group is unavailable.';
 const base=S.ecity?.[p.from];
 if(!base?.held||!(base.gar>=n+5)||!Number.isInteger(n)||n<1)return 'Keep five men in the city.';
 base.gar-=n;
 launch({follow:p.id,from:p.from,to:p.to,path:p.path.slice(),men:{gar:n}});
 return n+' guards left the gate to catch up with the refugees.'
}
export function supply(id,n,guards,kits){
 if(S.visiting)return 'Return to Qingshui to load your stores.';
 if(!active(id))return 'This camp has closed.';
 if(![n,guards,kits].every(v=>Number.isInteger(v)&&v>=0)||!n||n+kits>30)return 'Choose 1–30 loads.';
 if(guards>trained())return 'Too few trained soldiers available.';
 const path=cheapest(home().gate,campSpot(id),(c,x,y)=>c.road||c.town ? .5 : 'SRCLM'.includes(c.t)||c.lair?1e9:dayCost(x,y)*2);
 if(!path||path.length<2)return 'No open land route.';
 const cargo={},men={};
 let need=n;
 for(const g of FOOD){
  const take=Math.min(need,Math.floor(total(g)));
  if(take>0){cargo[g]=take;need-=take}
 }
 if(need)return 'Need '+need+' more food at Qingshui.';
 if(kits){
  if(total('logs')<kits)return 'Need '+kits+' logs for shelters.';
  cargo.logs=kits
 }
 for(const k of ['spear','archer','xbow','cav']){
  const take=Math.min(guards,S.troops?.[k]||0);
  if(take){men[k]=take;guards-=take}
 }
 if(guards)return 'No available escort.';
 for(const k in cargo)takeGood(k,cargo[k],false,'Camp relief');
 for(const k in men)S.troops[k]-=men[k];
 launch({cart:true,to:id,men,cargo,path});
 return 'Relief cart dispatched to '+tw(id).n+'.'
}
export function reserve(id){
 S.campStock??={};return S.campStock[id]??={}
}
export function ration(id,n){
 const bag=S.campStock?.[id];
 if(bag)for(const g of FOOD){
  const take=Math.min(n,bag[g]||0);
  if(take){bag[g]-=take;n-=take}
 }
 return n
}
function deliver(m){
 const bag=reserve(m.to),n=loads(m);
 for(const k in m.cargo)bag[k]=(bag[k]||0)+m.cargo[k];
 m.cargo={};
 for(const p of S.flight||[])if(p.stay&&p.to===m.to&&p.missing)p.missing=ration(m.to,p.missing);
 log(tw(m.to).n+' received '+n+' relief supplies.')
}
function report(m,msg){
 const line='Bandits near the '+tw(m.to).n+' route. '+msg;
 S.reliefNews=line;log(line)
}
function ambush(p,guard,days){
 p.safe=Math.max(0,(p.safe||0)-days);
 if(p.safe||S.truce>0||p.i>=p.path.length-1)return;
 const [x,y]=position(p);
 const b=bands.find(b=>b.k==='bandit'&&Math.hypot(b.x+(b.tx-b.x)*b.t-x,b.y+(b.ty-b.y)*b.t-y)<1.25);
 let strength=b?.str;
 if(!b&&p.checked!==Math.floor(p.i)){
  p.checked=Math.floor(p.i);
  const lair=LAIRS.find(l=>!S.lairs?.[l.id]&&Math.hypot(l.x-x,l.y-y)<=4);
  if(lair&&Math.random()<.18)strength=24+Math.floor(Math.random()*16)
 }
 if(!strength)return;
 const [,,dx,dz]=position(p);
 S.roadBattle={party:p.id,guard:guard?.id,strength,x,y,dx,dz};
 if(b)b.ambushed=p.id;
 save();
 return true
}
// The strategic clock stays stopped until the field commander reports back.
// Only serialisable references go into saves. A reload redeploys the encounter.
export function resumeAmbush(){
 const a=S.roadBattle;
 if(!a)return false;
 const p=[...(S.flight||[]),...missions()].find(r=>r.id===a.party);
 if(!p){delete S.roadBattle;return false}
 const guard=missions().find(m=>m.id===a.guard);
 const men={...guard?.men};
 const you=Object.entries(men).reduce((s,[k,n])=>s+n*({cav:6,xbow:4,archer:4}[k]||3),0);
 const stats={field:true,k:'bandit',x:a.x,y:a.y,str:a.strength,you,roster:[men],
  aid:{cart:!!p.cart,count:p.cart?loads(p):p.n,dx:a.dx,dz:a.dz}};
 bus.emit('commandField',{name:(p.cart?'Relief convoy':'Refugees')+' · '+tw(p.to).n,stats,
  resolve:result=>{
   if(S.roadBattle!==a)return;
   const message=applyBattle(S,p,guard,result);
   const band=bands.find(b=>b.ambushed===a.party);
   if(band){
    delete band.ambushed;
    if(!result.enemyLeft||result.reason==='The bandits broke and fled')removeBand(band);
    else band.str=Math.max(1,Math.round(result.enemyLeft*1.5))
   }
   report(p,message);p.safe=4;
   if(p.cart&&!loads(p))turn(p);
   if(!p.cart&&!p.n)S.flight=S.flight.filter(f=>f!==p);
   delete S.roadBattle;save();return message
  }});
 return true
}
export function roadTick(days){
 for(const p of S.flight||[])if(!p.stay){
  const m=guardFor(p);
  if(m){
   march(m,days,dayCost,p.i);
   m.attached=m.i>=p.i;
  }
  if(ambush(p,m?.attached?m:null,days))return
 }
 if(S.flight?.some(p=>!p.n))S.flight=S.flight.filter(p=>p.n);
 for(const m of missions()){
  if(m.follow&&!m.back){
   const p=S.flight?.find(p=>p.id===m.follow&&!p.stay);
   if(!headcount(m)){m.done=true;continue}
   if(p)continue;
   m.attached=false;turn(m)
  }
  march(m,days,dayCost,m.path.length-1,m.cart?crossing:null);
  if(m.halt)continue;
  if(m.cart&&!m.back){
   if(ambush(m,m,days))return;
   if(!loads(m)){turn(m);continue}
  }
  if(m.i<m.path.length-1)continue;
  if(!m.back){deliver(m);turn(m);continue}
  if(m.follow&&S.ecity?.[m.from]?.held)S.ecity[m.from].gar+=headcount(m);
  else for(const k in m.men){
   if(k==='gar')S.party.yamen=(S.party.yamen||0)+m.men[k];
   else S.troops[k]=(S.troops[k]||0)+m.men[k]
  }
  m.done=true;log((m.cart?'Relief cart':'Escort')+' returned with '+headcount(m)+' soldiers.')
 }
 if(S.reliefRuns?.some(m=>m.done))S.reliefRuns=S.reliefRuns.filter(m=>!m.done);
 for(const id in S.campStock||{})if(!active(id)){
  for(const [g,n] of Object.entries(S.campStock[id]))if(n)give(tw(id),g,n,0);
  delete S.campStock[id]
 }
}
const button=(act,id,label,extra='')=>'<button class="mini" style="margin:2px" data-act="'+act+'" data-id="'+id+'" '+extra+'>'+label+'</button>';
export function escortHTML(p){
 if(p.back)return '';
 const m=guardFor(p),base=S.ecity?.[p.from];
 if(m)return ' · '+headcount(m)+(m.attached?' guarding':' catching up');
 if(!base?.held)return ' · No friendly garrison';
 const n=Math.min(15,base.gar-5);
 const send=k=>button('aidGuard',p.id,'Escort · '+k+' guards','data-n="'+k+'"');
 return n>0?(n>6?send(6):'')+send(n):' · Need more than 5 garrison'
}
export function campHTML(id){
 const bag=S.campStock?.[id]||{},n=counts(S,id).guests;
 const food=FOOD.reduce((s,g)=>s+(bag[g]||0),0);
 const row=(f,g,l)=>button('aidSend',id,f+' food'+(l?' + '+l+' logs':'')+(g?' · '+g+' troops':' · unguarded'),'data-n="'+f+'" data-g="'+g+'" data-l="'+l+'"');
 const guards=Math.min(12,trained());
 return '<div style="margin-bottom:10px">'+button('trackFlight','camp-'+id,'View camp')+' '+food+' rations · '+(bag.logs||0)+' of '+Math.ceil(n/3)+' shelter logs<br>'+
 (S.visiting?'Load supplies at Qingshui.':'Qingshui · '+FOOD.reduce((s,g)=>s+total(g),0)+' food · '+total('logs')+' logs · '+trained()+' troops<br>'+row(5,0,0)+(guards?row(5,guards,0):'')+row(10,guards,Math.ceil(Math.min(n,60)/3)))+'</div>'
}
export function missionHTML(esc){
 return (S.reliefNews?'<p>'+esc(S.reliefNews)+'</p>':'')+missions().map(m=>'<p>'+esc(tw(m.to).n)+' · '+caption(m)+' '+button('trackFlight',m.id,'Follow')+'</p>').join('')
}
