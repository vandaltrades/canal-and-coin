// household.js: residents you take into your household as apprentices. Each trains for a calling and grows
// over the months into a manager of your trade, a captain of your men, or an official who sits the exams.
import {S,bus,log} from './state.js';
import {count} from './town.js';
import {lv} from './quests.js';

export const ROLES={
 manager:{n:'Manager',ranks:['Shop apprentice','Clerk','Steward','Manager','Chief manager'],need:['market','warehouse','exchange'],d:'Runs your shops and stores. Adds cash every month.'},
 captain:{n:'Captain',ranks:['Recruit','Squad leader','Sergeant','Captain','Commander'],need:['garrison','escort'],d:'Drills your men and leads them. Adds to your strength and guards your caravans.'},
 official:{n:'Official',ranks:['Student','Licentiate','Provincial graduate','Jinshi','Prefect'],need:['academy','yamen'],d:'Studies for the exams and serves at court. Adds influence every month.'}};
export const house=()=>(S.house=S.house||[]);
export const MAX=4;
export const lvlOf=m=>Math.min(4,Math.floor(Math.sqrt(m.xp/12)));
export const nextXp=m=>12*(lvlOf(m)+1)**2;
export const canTake=p=>p&&p.home&&p.met&&(p.mood||0)>=60&&!p.hired&&!p.ward&&house().length<MAX&&!S.visiting;
export function take(p,role){if(!canTake(p))return'They are not ready to join your household.';p.ward=role;house().push({id:p.id,n:p.name,role,xp:0,since:S.y});log(`${p.name} joins your household to train as a ${ROLES[role].n.toLowerCase()}.`);p.mood=Math.min(100,p.mood+10);return`${p.name} bows and moves into your household.`}
export function dismiss(i){const m=house()[i];if(!m)return'';house().splice(i,1);const p=S.people&&S.people[m.id];if(p){delete p.ward;p.mood=Math.max(0,p.mood-15)}return`${m.n} leaves your household.`}
// they learn every month, faster with the right buildings and when your own virtue matches their calling
export function monthly(){for(const m of house()){const R=ROLES[m.role];const before=lvlOf(m);const bld=R.need.reduce((a,k)=>a+Math.min(1,count(k)),0);
  const mine=m.role=='manager'?lv('acumen'):m.role=='captain'?lv('valor'):lv('learning');m.xp+=2+bld*2+mine;
  if(m.role=='official'&&before==2&&lvlOf(m)>=3&&!examYear())m.xp=12*9-1;// the jinshi exam is only held every third year
  const a=lvlOf(m);if(a>before){log(`${m.n} is now a ${R.ranks[a].toLowerCase()}.`);bus.emit('toast',`${m.n} rose to ${R.ranks[a]}`);if(m.role=='official'&&a==3){S.rep.court=Math.min(100,S.rep.court+8);log(`${m.n} passed the palace examination. A jinshi from your household!`)}}
  if(m.away)continue;// away leading an undertaking (undertake.js)
  if(m.role=='manager')S.coin+=a*30;if(m.role=='official')S.inf+=a*1.5}}
export const examYear=()=>(S.y-1121)%3==0;
export const captainStr=()=>house().filter(m=>m.role=='captain'&&!m.away).reduce((s,m)=>s+lvlOf(m)*12,0);
export const captainEscort=()=>house().some(m=>m.role=='captain'&&lvlOf(m)>=2)?25:0;
// a marriage into the Shen clan brings a capable spouse into the household
export function spouse(name){if(house().some(m=>m.spouse))return;house().push({id:'spouse',n:name,role:'manager',xp:12*4,since:S.y,spouse:1})}
export function houseHTML(esc,bar){const H=house();let h=`<h3>Household (${H.length} of ${MAX})</h3>`;
 if(!H.length)return h+'<p class="hint">Take residents who trust you (mood 60+) into your household from the People tab. They grow into managers, captains and officials.</p>';
 return h+H.map((m,i)=>{const L=lvlOf(m),R=ROLES[m.role],pv=12*L*L,nx=nextXp(m);return`<div class="virt"><b>${esc(m.n)}</b>${m.spouse?' <small>(spouse)</small>':''} <span class="lvl">${esc(R.ranks[L])}</span>${bar(L>=4?100:Math.round((m.xp-pv)/(nx-pv)*100),'#3b5590')}<small>${esc(R.d)}${m.role=='official'&&L==2?(examYear()?' The exams are held this year.':' Waits for the next exam year.'):''}</small>${m.away?' <small class="bad">away on an undertaking</small>':''}${m.spouse||m.away?'':` <button class="mini" data-act="hdis" data-i="${i}">Dismiss</button>`}</div>`}).join('')}
export function takeButtons(p,esc){if(!canTake(p))return'';return'<small>Take into household as:</small> '+Object.entries(ROLES).map(([k,r])=>`<button class="mini" data-act="htake" data-p="${p.id}" data-r="${k}">${r.n}</button>`).join(' ')+'<br>'}
