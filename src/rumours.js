// rumours.js: talk in teahouses and town squares that points somewhere on the realm map.
// Follow a rumour and it becomes a lead: a marked place to travel to, where something happens when you arrive.
import {S,bus,log} from './state.js';
import {TOWNS,GN} from './data.js';
import {rat,passable,realmPath,pathDays} from './realm.js';
import {grow} from './quests.js';
import {cargoCap,cargoUsed,ranks} from './game.js';
import {gainMap} from './ruins.js';

const R=s=>{let x=s|0;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff}};
const pick=(g,a)=>a[Math.floor(g()*a.length)];
export const mi=()=>S.y*12+S.m;
const season=()=>Math.floor(mi()/3);
export const leads=()=>(S.leads=S.leads||[]);
const DIRS=['east','south-east','south','south-west','west','north-west','north','north-east'];
const dirOf=(dx,dy)=>DIRS[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
const HOT=['silk','tea','salt','porcelain','wine','rice','arom','iron','horse','copper'];

const KINDS={
 hoard:{f:c=>(c.t=='P'||c.t=='f'||c.t=='F'||c.t=='H')&&!c.road,title:'Buried silver',
  say:(tw,d)=>`An old boatman leans close: "A salt smuggler buried his silver ${d} of ${tw.n}, under a split rock. He hanged before he could dig it up."`},
 beast:{f:c=>(c.t=='F'||c.t=='H'||c.t=='m')&&!c.road,title:'The white-browed tiger',
  say:(tw,d)=>`Woodcutters will not go ${d} of ${tw.n} any more. A tiger with a white brow has taken three of them.`},
 hermit:{f:c=>(c.t=='m'||c.t=='H')&&!c.road,title:'A hermit in the hills',
  say:(tw,d)=>`A monk says a hermit lives in the hills ${d} of ${tw.n}, an old official who left the court. He teaches whoever climbs to him.`},
 wreck:{f:c=>c.t=='B'&&!c.road,title:'A wrecked junk',
  say:(tw,d)=>`Fishermen from ${tw.n} saw a foreign junk break up on the shore to the ${d}. Crates are still washing in.`},
 ambush:{f:c=>c.road&&!c.town&&c.t!='R'&&c.t!='C',title:'A planned ambush',
  say:(tw,d)=>`Two hard men at the next table are planning to rob the tax carts on the road ${d} of ${tw.n}. Get there first and the reward is yours.`},
 market:{title:'A market tip'}};

// a rumour for this town this season (or this month at home), or null once it has been heard
export function rumourFor(tw){if(!tw||tw.jin)return null;S.heard=S.heard||{};const k=tw.id+':'+(tw.home?mi():season());if(S.heard[k]||leads().length>=5)return null;
 const g=R(tw.x*7919+tw.y*104729+(tw.home?mi():season())*31);
 const kinds=['hoard','beast','hermit','ambush','market','market'];
 const nearCoast=spotNear(tw,KINDS.wreck.f,g,10);if(nearCoast)kinds.push('wreck','wreck');
 for(let tries=0;tries<6;tries++){const kind=pick(g,kinds);
  if(kind=='market'){const to=pick(g,TOWNS.filter(t=>!t.home&&!t.jin&&t.id!=tw.id));const gd=pick(g,HOT.filter(x=>!(to.pro||[]).includes(x)));
   return{kind,town:to.id,g:gd,key:k,title:`${GN[gd]} is dear in ${to.n}`,text:`A cloth merchant from ${to.n} complains that ${GN[gd].toLowerCase()} costs a fortune there this season. Carry some in before the price falls.`}}
  const s=kind=='wreck'?nearCoast:spotNear(tw,KINDS[kind].f,g,12);if(!s)continue;const d=dirOf(s[0]-tw.x,s[1]-tw.y);
  const str=kind=='beast'?35+Math.floor(g()*40)+(S.y-1120)*5:kind=='ambush'?50+Math.floor(g()*60)+(S.y-1120)*6:0;
  return{kind,x:s[0],y:s[1],from:tw.id,key:k,str,title:KINDS[kind].title+' near '+tw.n,text:KINDS[kind].say(tw,d)}}
 return null}
function spotNear(tw,f,g,rad){const from=tw.gate||[tw.x,tw.y+2];for(let i=0;i<60;i++){const x=tw.x+Math.round((g()*2-1)*rad),y=tw.y+Math.round((g()*2-1)*rad);if(Math.hypot(x-tw.x,y-tw.y)<3)continue;const c=rat(x,y);
  if(!c||c.town||c.ring||c.ecity||c.lair||c.fort||c.ruin||c.site||c.realm||!passable(x,y)||!f(c))continue;if(leads().some(l=>l.x==x&&l.y==y))continue;const p=realmPath(from,[x,y]);if(p&&p.length<rad*3)return[x,y]}return null}

export function follow(tw){const r=rumourFor(tw);if(!r)return'';S.heard[r.key]=1;r.id=(S.lid=(S.lid||0)+1);r.exp=mi()+(r.kind=='market'?3:6);leads().push(r);
 if(r.kind=='market'){S.tips=S.tips||{};S.tips[r.town+':'+r.g]=r.exp}
 log('Rumour: '+r.title+'.');bus.emit('leads');return r.kind=='market'?'You note it down. The tip holds for about three months.':'Marked on your realm map. You have about six months before the trail goes cold.'}
export const tipAt=(twid,g)=>S.tips&&S.tips[twid+':'+g]>=mi();
export const leadAt=(x,y)=>leads().find(l=>l.kind!='market'&&l.x==x&&l.y==y);
export const daysTo=l=>{const p=realmPath([S.hero.rx,S.hero.ry],[l.x,l.y]);return p?pathDays(p):null};

// arriving at a lead's tile
export function resolve(l){const done=()=>{S.leads=leads().filter(x=>x!==l);S.leadsDone=(S.leadsDone||0)+1;S.qfame=(S.qfame||0)+2;bus.emit('leads');ranks()};const g=R(l.id*131+l.x*7+l.y);
 if(l.kind=='hoard'){const c=120+Math.floor(g()*380);S.coin+=c;grow('acumen',4);done();if(g()<.35)gainMap('in the smuggler\'s jar');log(`You dug up ${c} cash of smuggler's silver.`);
  return bus.emit('modal',`<h2>Buried silver</h2><p>Under the split rock, just as the boatman said: a clay jar of silver ingots, ${c} cash in all.</p><button class="btn red" data-close>Wonderful</button>`)}
 if(l.kind=='hermit'){grow('learning',14);S.inf+=6;done();log('You studied with a hermit in the hills.');
  return bus.emit('modal',`<h2>The hermit</h2><p>An old man in a grass hut pours you tea. "The court is a river," he says. "Those who fight the current drown, those who float with it rot. Learn where it bends." You stay three days and leave wiser.</p><p class="ok">Learning +14, influence +6</p><button class="btn red" data-close>Bow and leave</button>`)}
 if(l.kind=='wreck'){const room=Math.max(0,cargoCap()-cargoUsed());const gd=g()<.5?'arom':'porcelain',n=Math.min(room,5+Math.floor(g()*6));S.cargo[gd]=(S.cargo[gd]||0)+n;const c=n<5?150:0;S.coin+=c;done();log('You salvaged the wreck: '+n+' '+GN[gd].toLowerCase()+'.');
  return bus.emit('modal',`<h2>The wreck</h2><p>Broken ribs of a southern junk lie in the surf. Your men wade out and haul ${n} crates of ${GN[gd].toLowerCase()} onto your carts${c?' and find '+c+' cash in a sea chest':''}.</p><button class="btn red" data-close>Load up</button>`)}
 if(l.kind=='beast')return bus.emit('battle',{title:'The white-browed tiger',en:{k:'tiger',str:l.str,loot:80+l.str*2},extra:'It watches you from the ferns.',onWin:()=>{grow('valor',12);S.rep.people+=4;done();log('You killed the white-browed tiger.')}});
 if(l.kind=='ambush')return bus.emit('battle',{title:'Robbers on the tax road',en:{k:'bandit',str:l.str,loot:200+l.str*3},extra:'You reach the road as the robbers draw their blades on the tax carts.',onWin:()=>{grow('valor',8);S.rep.court+=5;S.rep.people+=3;done();log('You saved the tax carts from robbers.')}})}
export function monthly(){const n=mi();const before=leads().length;S.leads=leads().filter(l=>l.exp>=n);if(S.leads.length<before){log('A rumour you followed has gone cold.');bus.emit('leads')}}

// a little rolled scroll marks each lead on the realm map
export function leadTex(add){for(let f=0;f<2;f++){const c=document.createElement('canvas');c.width=20;c.height=24;const x=c.getContext('2d');
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(4,21,12,3);const y0=f?1:3;x.fillStyle='#7a4a22';x.fillRect(3,y0,14,3);x.fillRect(3,y0+14,14,3);x.fillStyle='#f3e4c0';x.fillRect(5,y0+3,10,11);
  x.fillStyle='#b03020';x.fillRect(8,y0+5,4,2);x.fillRect(10,y0+7,2,2);x.fillRect(9,y0+9,2,1);x.fillRect(9,y0+11,2,2);x.fillStyle='#2b1b14';x.fillRect(5,y0+3,1,11);add('q_lead'+f,c)}}
