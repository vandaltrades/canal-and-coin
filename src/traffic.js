// traffic.js: the realm map is busy without you. Merchant strings walk between towns, court envoys ride out of
// Kaifeng, troops march to the frontiers, tribute carts roll north, foreign envoys come in from the borders and,
// while Fang La is up, rebel bands roam Zhejiang. Bandits on the map waylay merchants who pass too close.
// It is all drawn in real time (paused with the game) and touches the economy only lightly.
import * as GEO from './geo.js';
import {S,bus,log} from './state.js';
import {TOWNS} from './data.js';
import {realmPath,bandList,rat,passable} from './realm.js';
import {PEOPLE} from './chars.js';
import {chibi} from './chars.js';
import * as CO from './court.js';

export function trafficPeople(){PEOPLE.envoy=chibi({robe:'#a8352a',len:'long',hat:'futou',belt:1,beltc:'#e0b040',legs:'#3a2a20',skin:1,beard:'goatee'});
 PEOPLE.rebel=chibi({robe:'#c9b48a',len:'knee',hat:'band',legs:'#5a4a3a',skin:3,sash:'#c2412d'})}

const tw=id=>TOWNS.find(t=>t.id==id);
const gate=t=>t.gate||[t.x,t.y+1];
const live=()=>TOWNS.filter(t=>!t.jin&&!t.home);
export const movers=[];let spawnT=0,nid=0;
// kinds: what walks, how many, label, colour
export const KIND={
 merchant:{who:['horsemerch'],horse:[0,1],n:'',col:'#7a5a2a',spd:.8},
 envoy:{who:['envoy','soldier'],horse:[0,1],n:'Court envoy',col:'#a8352a',spd:1.1},
 troops:{who:['soldier','soldier','soldier','soldier'],horse:[0],n:'Imperial troops',col:'#3a5a8a',spd:.7},
 tribute:{who:['horsemerch','soldier'],cart:1,horse:[],n:'Tribute',col:'#c09030',spd:.6},
 foreign:{who:['jinrider'],horse:[0],n:'',col:'#5a5a6a',spd:1},
 rebels:{who:['rebel','rebel','rebel'],horse:[],n:"Fang La's rebels",col:'#8a2a1a',spd:.8}};
function spawn(k,from,to,label){const p=realmPath(from,to);if(!p||p.length<3)return;const m={id:++nid,k,path:[from,...p],i:0,label:label||KIND[k].n,spd:KIND[k].spd*(.85+Math.random()*.3)};movers.push(m);return m}
function pick(){const L=live();if(!L.length)return;const r=Math.random();const kf=tw('kaifeng');const court=S.court||null;
 const kfOk=kf&&!kf.jin;
 if(r<.5){// merchants between neighbouring towns
  const a=L[Math.floor(Math.random()*L.length)];const near=L.filter(b=>b!=a&&Math.hypot(b.x-a.x,b.y-a.y)<24);if(!near.length)return;const b=near[Math.floor(Math.random()*near.length)];spawn('merchant',gate(a),gate(b))}
 else if(r<.65&&kfOk){const b=L.filter(t=>t!=kf)[Math.floor(Math.random()*(L.length-1))];if(b)spawn('envoy',Math.random()<.5?gate(kf):gate(b),Math.random()<.5?gate(b):gate(kf))}
 else if(r<.75&&kfOk){// troops to the frontier, or south against Fang La
  const fl=court&&court.f.fangla&&court.f.fangla.on;const to=fl?tw('linan'):[tw('daming'),tw('changan')][Math.floor(Math.random()*2)];if(to&&!to.jin)spawn('troops',gate(kf),gate(to),fl?'Troops against Fang La':S.jin>50?'Troops to the Jin frontier':'Troops to the frontier')}
 else if(r<.83&&kfOk&&S.m<=2){// tribute north in the first months of the year
  const toJin=(S.jk||{}).buyback;spawn('tribute',gate(kf),[kf.x+Math.floor(Math.random()*6)-3,2],toJin?'Tribute to the Jin':'Silver and silk to the Liao')}
 else if(r<.92){// envoys from beyond the borders
  const o=Math.random();if(kfOk&&o<.4){const m=spawn('foreign',[kf.x+2,2],gate(kf),(S.jk||{}).liao?'Jin envoys':'Liao envoys');if(m&&!(S.jk||{}).liao)m.tint=1}
  else if(kfOk&&o<.75){let st=null;{const yy=Math.round(GEO.ty(34.8));for(let x=Math.round(GEO.tx(105.5));x<GEO.tx(111)&&!st;x++)if(passable(x,yy))st=[x,yy]}const s=st&&spawn('foreign',st,gate(kf),'Xia envoys');if(s)s.xia=1}
  else{const g=tw('mingzhou');if(g&&!g.jin&&kfOk)spawn('envoy',gate(g),gate(kf),'Goryeo envoys')}}
 else{const c=S.court;if(c&&c.f.fangla&&c.f.fangla.on){const h=tw('linan');if(h){const a=[h.x+Math.floor(Math.random()*8)-4,h.y+Math.floor(Math.random()*6)];const b=[h.x+Math.floor(Math.random()*8)-4,h.y+Math.floor(Math.random()*6)-2];spawn('rebels',a,b)}}}}
bus.on('envoyOut',e=>{const m=spawn('envoy',gate(e.from),gate(e.to),e.label);if(m)m.spd*=.8});
export const where=m=>{const k=Math.floor(m.i),t=m.i-k,a=m.path[k],b=m.path[Math.min(m.path.length-1,k+1)];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,b[0]-a[0],b[1]-a[1]]};
// dt in real seconds
export function update(dt,hx,hy){spawnT-=dt;if(spawnT<=0&&movers.length<14){spawnT=1.5+Math.random()*2.5;pick()}
 const B=bandList().filter(b=>b.k=='bandit');
 for(const m of movers){if(m.gone)continue;if(m.robbed){m.robbed-=dt;if(m.robbed<=0)m.gone=1;continue}
  m.i+=dt*m.spd;if(m.i>=m.path.length-1){m.gone=1;continue}
  if(m.k=='merchant'||m.k=='tribute'||m.k=='envoy'){const[x,y]=where(m);for(const b of B){if(Math.hypot(b.x-x,b.y-y)<1.1){const guarded=m.k!='merchant'&&Math.random()<.6;if(guarded){continue}m.robbed=2;b.loot=(b.loot||0)+30;
     const near=Math.hypot(x-hx,y-hy)<14;const t=TOWNS.reduce((a,c)=>Math.hypot(c.x-x,c.y-y)<Math.hypot(a.x-x,a.y-y)?c:a);if(near){log(`Bandits robbed ${m.k=='merchant'?'a merchant string':m.label.toLowerCase()} on the road near ${t.n}.`);bus.emit('toast','Bandits strike a caravan near '+t.n)}break}}}}
 for(let i=movers.length-1;i>=0;i--)if(movers[i].gone){movers[i].dead=1;movers.splice(i,1)}}

trafficPeople();
