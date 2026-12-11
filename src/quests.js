// quests.js: the hero's growth (four virtues), deeds (achievements), errands from villagers and
// notice-board tasks in other towns. Everything here is plain data in S so it saves with the game.
import {S,log,bus} from './state.js';
import {GN,TOWNS,B,BASE} from './data.js';
import {total,takeGood,count,blds,pop,at,W,H,isW,atHome} from './town.js';

// ---------- the hero's four virtues ----------
export const STATS={valor:{n:'Valor',cn:'勇',d:'Each level adds 10% to your party strength.'},learning:{n:'Learning',cn:'學',d:'Each level lifts town mood a little every month.'},
 acumen:{n:'Acumen',cn:'商',d:'Each level adds 3% to what you get when selling cargo.'},charm:{n:'Charm',cn:'德',d:'Each level makes gifts and errands win more goodwill.'}};
export const hstat=()=>{if(!S.hstat)S.hstat={valor:S.path=='wu'?10:0,learning:S.path=='wen'?10:0,acumen:S.path=='fu'?10:0,charm:0};return S.hstat};
export const lvl=x=>Math.floor(Math.sqrt((x||0)/10));// 10, 40, 90, 160 ... xp per level
export const lv=k=>lvl(hstat()[k]);
export function grow(k,n){const h=hstat(),b=lvl(h[k]);h[k]+=n;const a=lvl(h[k]);if(a>b){log(`Your ${STATS[k].n.toLowerCase()} grows. It is now level ${a}.`);bus.emit('toast',`${STATS[k].n} ${STATS[k].cn} rose to level ${a}`)}}

// ---------- deeds (achievements) ----------
const got=g=>(S.got&&S.got[g])||0;
export const ACH=[
 ['wood','Woodsman','Fell 50 logs',()=>got('logs')>=50,5],
 ['stone','Stonecutter','Quarry 40 stone',()=>got('stone')>=40,5],
 ['tiles','Roof of grey tile','Fire your first roof tiles',()=>!!S.made.tiles,5],
 ['fish','Master of nets','Land 40 fish',()=>got('fish')>=40,5],
 ['hunt','Hunter of the hills','Bring in 25 venison',()=>got('game')>=25,5],
 ['herd','Herdsman','Raise 15 livestock',()=>got('stock')>=15,5],
 ['ore','Vein finder','Dig your first ore',()=>got('copper')+got('iron')>0,8],
 ['gold','Gold strike','Dig gold from your own hills',()=>got('gold')>0,15],
 ['build10','Builder of Qingshui','Have 10 finished buildings',()=>blds().filter(b=>!b.site&&b.k!='road').length>=10,5],
 ['pop100','A real town','Reach 100 people',()=>pop()>=100,8],
 ['pop400','Bustling streets','Reach 400 people',()=>pop()>=400,15],
 ['tile3','Houses of three storeys','Have 5 houses at the highest level',()=>blds().filter(b=>b.k=='house'&&b.l>=3).length>=5,10],
 ['talk','Friend of the lanes','Speak with 15 different villagers',()=>Object.values(S.people||{}).filter(p=>p.met).length>=15,5],
 ['loved','Beloved prefect','Reach 75 with the people',()=>S.rep.people>=75,10],
 ['q5','Helping hand','Finish 5 errands',()=>(S.qdone||0)>=5,8],
 ['q20','Talk of the province','Finish 20 errands and tasks',()=>(S.qdone||0)>=20,15],
 ['away','Far traveller','Finish a task in another town',()=>(S.qaway||0)>=1,8],
 ['trade','Sharp dealer','Earn 1,000 cash in trade',()=>S.traded>=1000,5],
 ['rich','Ten thousand strings','Hold 10,000 cash',()=>S.coin>=10000,10],
 ['tiger','Tiger slayer','Clear the tiger hills',()=>!!(S.zones&&S.zones[1]),10],
 ['bandit','Scourge of bandits','Clear the bandit woods',()=>!!(S.zones&&S.zones[2]),10],
 ['lair','Lair breaker','Clear a lair out in the realm',()=>S.cleared>=1,10],
 ['win5','Veteran','Win 5 battles',()=>S.wins>=5,10],
 ['rumour','Ear to the ground','Follow 3 rumours to the end',()=>(S.leadsDone||0)>=3,10],
 ['rivalruin','House breaker','Ruin the Shen clan',()=>!!(S.rival&&S.rival.ruined),25],['married','Two houses joined','Marry into the Shen clan',()=>!!(S.rival&&S.rival.allied),25],
 ['patron','Patron of the arts','Meet 3 famous guests',()=>(S.guestsMet||0)>=3,15],
 ['confidant','Confidant','Learn 3 residents\' secrets',()=>(S.secrets||0)>=3,10],['peace','Peacemaker','End 2 feuds',()=>(S.feudsEnded||0)>=2,10],
 ['cricket','Cricket master','Win 10 cricket fights',()=>(S.cricketWins||0)>=10,10],
 ['jinshi','A jinshi in the family','Train a household official through the palace exam',()=>(S.house||[]).some(m=>m.role=='official'&&Math.floor(Math.sqrt(m.xp/12))>=3),20],['household','Full house','Have 4 members in your household',()=>(S.house||[]).length>=4,10],
 ['virtue','A rounded man','Reach level 3 in every virtue',()=>Object.keys(STATS).every(k=>lv(k)>=3),20]];
export const fame=()=>ACH.reduce((a,x)=>a+(S.ach&&S.ach[x[0]]?x[4]:0),0)+(S.qfame||0);
export const TITLES=[[0,'Unknown newcomer'],[20,'Known in the county'],[60,'Talked of in the prefecture'],[120,'Famous in the circuit'],[220,'Renowned across the realm']];
export const title=()=>{const f=fame();let t=TITLES[0][1];for(const[n,s]of TITLES)if(f>=n)t=s;return t};
export function checkAch(){S.ach=S.ach||{};for(const[id,n,d,f,pts]of ACH){if(S.ach[id])continue;let ok=false;try{ok=atHome(f)}catch(e){}if(ok){S.ach[id]=S.y*12+S.m;log('Deed: '+n+'. '+d+'.');bus.emit('toast','Deed: '+n+' (+'+pts+' renown)')}}}

// ---------- errands from villagers ----------
const R=s=>{let x=s|0;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff}};
const pick=(g,a)=>a[Math.floor(g()*a.length)];
const season=()=>Math.floor((S.y*12+S.m)/3);
export const active=()=>(S.quests=S.quests||[]);
export const questOf=p=>active().find(q=>q.giver==p.id);
const LOST=[['jade hairpin','my mother gave it to me'],['bronze mirror','it was part of my dowry'],['bag of copper cash','my whole month of wages'],['seal of my shop','I cannot sign anything without it'],['wooden flute','my late husband carved it'],['letter from my son','he is a soldier in the north']];
const BUILDS=[['well','The water from the river makes the children sick. A well would help.'],['market','We walk too far for rice and salt. A market nearer the houses, please.'],['temple','There is no place to pray. A temple would calm everyone.'],['teahouse','A town needs somewhere to sit and talk.'],['fishery','Fish would fill our bowls when the rice runs short.'],['hunter','Boar dig up the fields. A hunter would keep them away.']];
// does this villager have something to ask this season? (deterministic, so it stays put if you walk away)
export function offerFor(p){if(!p||!p.home||p.hired)return null;if(questOf(p)||active().length>=4)return null;if((S.qlast||{})[p.id]==season())return null;
 const g=R(p.seed*31+season()*7919);const nres=Object.keys(S.people||{}).length||1;if(g()>Math.max(.06,Math.min(.8,(active().length==0?4:2.5)/nres)))return null;const kinds=S.visiting?['fetch','fetch','find','letter']:['fetch','fetch','find','find','build','letter'];let kind=pick(g,kinds);
 const mood=Math.min(1.5,.8+(p.mood||50)/100);
 if(kind=='build'){const opts=BUILDS.filter(([k])=>!count(k)&&B[k]);if(!opts.length)kind='fetch';else{const[k,why]=pick(g,opts);return{kind,k,giver:p.id,gname:p.name,text:why,ask:`Build a ${B[k].n.toLowerCase()} in town.`,rw:{coin:Math.round(60*mood),stat:'learning',xp:8,mood:15}}}}
 if(kind=='letter'){const opts=TOWNS.filter(t=>!t.home&&!t.jin);const t=pick(g,opts);return{kind,town:t.id,giver:p.id,gname:p.name,text:`My brother keeps a shop in ${t.n}. Would you carry this letter there next time you travel?`,ask:`Carry a letter to ${t.n}.`,rw:{coin:Math.round(40*mood),stat:'charm',xp:10,mood:20}}}
 if(kind=='find'){let spot=null;for(let i=0;i<60&&!spot;i++){const x=2+Math.floor(g()*(W-4)),y=2+Math.floor(g()*(H-4));const c=at(x,y);if(c&&!c.wild&&c.bi<0&&!isW(c)&&c.t!='S'&&c.t!='K')spot=[x,y]}
  if(spot){const[item,why]=pick(g,LOST);const dir=spot[1]<12?'north':spot[1]>22?'south':'middle';const side=spot[0]<16?'west':spot[0]>32?'east':'centre';
   return{kind,item,x:spot[0],y:spot[1],giver:p.id,gname:p.name,text:`I lost my ${item} somewhere in the ${dir} ${side} of town. ${why[0].toUpperCase()+why.slice(1)}. Please, if you see it glinting...`,ask:`Find the lost ${item} (${dir} ${side} of town) and bring it back.`,rw:{coin:Math.round(25*mood),stat:'charm',xp:8,mood:25}}}}
 // fetch: something the town can make now
 const can=['logs','stone','clay','rice','planks','tiles','fish','game','stock','tea','salt','wine'].filter(x=>S.made[x]||x=='logs'||x=='rice');const gd=pick(g,can);const n=gd=='logs'||gd=='stone'||gd=='rice'?6+Math.floor(g()*6):3+Math.floor(g()*3);
 const why={logs:'Our roof beam cracked in the rain.',stone:'I want to pave the yard before my daughter marries.',clay:'I make toys and stoves from clay.',rice:'My cousins came from the flooded villages. So many mouths!',planks:'A new bed for the baby.',tiles:'The thatch leaks on my old father.',fish:'A feast for my mother\'s sixtieth birthday!',game:'A feast for the village elders.',stock:'Our ox died. We cannot plough.',tea:'Guests are coming from the city.',salt:'For pickling vegetables before winter.',wine:'For my son\'s wedding.'}[gd];
 const tw=S.visiting&&TOWNS.find(t=>t.id==S.visiting);return{kind:'fetch',g:gd,n,giver:p.id,gname:p.name,text:why+(tw?` Could you bring me ${n} ${GN[gd].toLowerCase()} in your carts?`:` Could the yamen spare ${n} ${GN[gd].toLowerCase()}?`),ask:tw?`Bring ${n} ${GN[gd].toLowerCase()} in your carts to ${p.name} in ${tw.n}.`:`Bring ${n} ${GN[gd].toLowerCase()} from your stores.`,rw:{coin:Math.round(n*4*mood),stat:pick(g,['charm','acumen']),xp:6,mood:15}}}
export function accept(q){q.id=(S.qid=(S.qid||0)+1);if(S.visiting&&q.giver!=null&&!String(q.giver).startsWith('t_'))q.city=S.visiting;q.start=S.y*12+S.m;if(q.kind=='build')q.base=count(q.k);active().push(q);S.qlast=S.qlast||{};S.qlast[q.giver]=season();log('Errand taken: '+q.ask);bus.emit('quests')}
export function ready(q){if(q.kind=='fetch')return q.city?(S.cargo[q.g]||0)>=q.n:total(q.g)>=q.n;if(q.kind=='build')return count(q.k)>q.base;if(q.kind=='find')return!!q.found;if(q.kind=='letter'||q.kind=='parcel')return!!q.delivered;if(q.kind=='supply')return(S.cargo[q.g]||0)>=q.n;if(q.kind=='bandit')return S.wins>q.base;return false}
function reward(q,p){const r=q.rw||{};const ch=1+lv('charm')*.1;if(r.coin){S.coin+=r.coin}if(r.stat)grow(r.stat,r.xp||5);if(p&&r.mood)p.mood=Math.min(100,(p.mood||50)+Math.round(r.mood*ch));
 if(r.rep)for(const k in r.rep)S.rep[k]=Math.max(0,Math.min(100,S.rep[k]+r.rep[k]));S.rep.people=Math.min(100,S.rep.people+(p?1:0));S.qdone=(S.qdone||0)+1;S.qfame=(S.qfame||0)+(r.fame||1);
 S.quests=active().filter(x=>x!==q);log('Errand done: '+q.ask+(r.coin?' (+'+r.coin+' cash)':''));bus.emit('toast','Errand done'+(r.stat?': '+STATS[r.stat].n+' +'+(r.xp||5):''));bus.emit('quests');checkAch()}
// hand in to the villager who asked; returns their line
export function handIn(q,p){if(!ready(q))return null;if(q.kind=='fetch'){if(q.city){if((S.cargo[q.g]||0)<q.n)return null;S.cargo[q.g]-=q.n}else if(!takeGood(q.g,q.n,false,'Errands for villagers'))return null}reward(q,p);
 return{fetch:'Thank you, prefect! I will tell everyone how kind the yamen is.',build:'I saw it go up with my own eyes. You listen to us!',find:'My '+q.item+'! I thought it was gone forever. Thank you, thank you.',letter:'He got it? Heaven bless you. Here, for your trouble.'}[q.kind]}
export function drop(q){S.quests=active().filter(x=>x!==q);const p=S.people&&S.people[q.giver];if(p)p.mood=Math.max(0,p.mood-6);log('Errand abandoned: '+q.ask);bus.emit('quests')}
// called from the town scene every frame with the hero's tile
export const hereTown=q=>(q.city||null)==(S.visiting||null);
export function questTick(tx,ty){for(const q of active())if(q.kind=='find'&&!q.found&&hereTown(q)&&Math.abs(q.x-tx)<=1&&Math.abs(q.y-ty)<=1){q.found=1;log('You found the '+q.item+'.');bus.emit('toast','Found: '+q.item+'. Take it back to '+q.gname+'.');bus.emit('quests')}}

// ---------- notice boards in other towns ----------
export function boardFor(tw){if(!tw||tw.home||tw.jin)return null;S.qboard=S.qboard||{};const key=tw.id+':'+season();if(S.qboard[key])return null;if(active().some(q=>q.from==tw.id))return null;
 const g=R(tw.x*977+tw.y*131+season()*7);const k=pick(g,['supply','supply','parcel','bandit']);
 if(k=='supply'){const gd=pick(g,(tw.dem&&tw.dem.length?tw.dem:['rice']));const n=5*(1+Math.floor(g()*3));return{kind:'supply',g:gd,n,from:tw.id,giver:'t_'+tw.id,gname:'the magistrate of '+tw.n,text:`The magistrate of ${tw.n} posts a notice: the town is short of ${GN[gd].toLowerCase()}.`,ask:`Bring ${n} ${GN[gd].toLowerCase()} to ${tw.n} in your carts.`,rw:{coin:n*Math.round(BASE[gd]*(1.3+g()*.3)),stat:'acumen',xp:12,rep:{merch:3},fame:3}}}
 if(k=='parcel'){const opts=TOWNS.filter(t=>!t.home&&!t.jin&&t.id!=tw.id);const to=pick(g,opts);return{kind:'parcel',town:to.id,from:tw.id,giver:'t_'+tw.id,gname:'a silk dealer of '+tw.n,text:`A silk dealer needs a sealed parcel carried safely to ${to.n}.`,ask:`Carry a sealed parcel from ${tw.n} to ${to.n}.`,rw:{coin:90+Math.round(g()*60),stat:'charm',xp:12,rep:{merch:2},fame:3}}}
 return{kind:'bandit',from:tw.id,giver:'t_'+tw.id,gname:'the militia of '+tw.n,text:`Bandits have been robbing carts on the roads near ${tw.n}. A reward is posted.`,ask:`Defeat a bandit band on the roads, then report to ${tw.n}.`,rw:{coin:150,stat:'valor',xp:15,rep:{people:3},fame:4}}}
export function takeBoard(tw,q){S.qboard=S.qboard||{};S.qboard[tw.id+':'+season()]=1;q.base=S.wins;accept(q)}
// tasks you can finish while standing in this town
export function here(tw){return active().filter(q=>((q.kind=='letter'||q.kind=='parcel')&&q.town==tw.id&&!q.delivered)||((q.kind=='supply'||q.kind=='bandit')&&q.from==tw.id))}
export function finishHere(q,tw){if(q.kind=='letter'){q.delivered=1;log('You delivered the letter in '+tw.n+'. Tell '+q.gname+' when you are home.');bus.emit('quests');return'The shopkeeper reads the letter and weeps with joy.'}
 if(q.kind=='parcel'){q.delivered=1;S.qaway=(S.qaway||0)+1;reward(q,null);return'The parcel is handed over, seal unbroken. You are paid on the spot.'}
 if(!ready(q))return q.kind=='supply'?`You need ${q.n} ${GN[q.g].toLowerCase()} in your carts.`:'You have not beaten a bandit band since you took this task.';
 if(q.kind=='supply')S.cargo[q.g]-=q.n;S.qaway=(S.qaway||0)+1;reward(q,null);return q.kind=='supply'?'The magistrate thanks you and pays above market price.':'The militia captain pays the bounty and toasts your name.'}

// ---------- art: the glint of a lost thing ----------
export function sparkle(){const out=[];for(let f=0;f<2;f++){const c=document.createElement('canvas');c.width=12;c.height=12;const x=c.getContext('2d');x.fillStyle='#fff8c0';
 const s=f?4:3;x.fillRect(6,6-s,1,s*2+1);x.fillRect(6-s,6,s*2+1,1);x.fillStyle='#ffffff';x.fillRect(5,5,3,3);x.fillStyle='#e0a63a';x.fillRect(6,6,1,1);out.push(c)}return out}
