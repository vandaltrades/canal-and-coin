// career.js: a pinned card that keeps the governor's and soldier's road in view: the next rank and what is still
// missing, the next examination, books, influence and what earns it, and (for the soldier) the next target.
import {S} from './state.js';
import {PATHS,LAIRS,TOWNS} from './data.js';
import {pop,count,totals,homePop,atHome} from './town.js';
import * as EX from './exam.js';
import {nextTarget,tnow,armyOpen} from './game.js';
import {cdLeft,whenAt} from './realm.js';
import * as LD from './leads.js';
import * as PROMO from './promo.js';
import * as YM from './yamen.js';

const tick=(ok,t)=>`<div class="cr ${ok?'ok':''}">${ok?'&#10003;':'&#9675;'} ${t}</div>`;
function homeTotals(){if(S.visiting&&S.home){const t=S.town;S.town=S.home.town;try{return totals()}finally{S.town=t}}return totals()}
export function html(esc){if(!S.town||S.path=='fu')return'';const pa=PATHS[S.path];const nx=pa.ranks[S.rank+1];let h=`<b>Your career: ${esc(pa.ranks[S.rank][0])}</b>`;
 if(S.path=='wen'){const bk=homeTotals().books||0,P=homePop();
  if(nx){h+=`<p>Next: <b>${esc(nx[0])}</b></p>`;
   if(S.rank==0){h+=tick((S.judged||0)>=3,`Judge 3 cases rightly (${S.judged||0})`)+tick((S.works||0)>=1,`Finish a public work (${S.works||0})`)+tick(P>=80,`80 people at home (${P})`)+tick(S.happy>=50,`Mood 50 (${Math.round(S.happy)})`)}
   else{const need=[0,0,15,30,50][S.rank+1]||0;const cf=[0,0,55,65,80][S.rank+1]||0,pn=[0,0,200,400,700][S.rank+1]||0;h+=tick(bk>=need,`${need} books in your stores (${bk})`)+tick(Math.round(S.rep.court)>=cf,`Court favour ${cf} (${Math.round(S.rep.court)})`)+tick(P>=pn,`${pn} people at home (${P})`)+`<p class="hint">${esc(nx[2])}</p>`}
   h+='<p class="hint">Leads:</p>'+LD.leadsList(LD.wenLeads())}
  h+=`<p><b>Governor's desk:</b> ${YM.deskLine()} <button class="mini" data-desk="1">Open the yamen desk</button></p>`;
  if(bk<5&&!count('printer'))h+=`<p class="hint">Books come from a printing house fed by a paper mill.</p>`;
  const lec=TOWNS.filter(t=>t.act&&t.act.includes('lecture'));const ready=lec.filter(t=>!cdLeft('lec_'+t.id));
  h+=`<p>Influence <b>${Math.round(S.inf||0)}</b> · court favour ${Math.round(S.rep.court)} · cases judged rightly ${S.judged||0} of ${S.cases||0}</p>`;
  h+=`<p class="hint">Earn influence by lecturing (${ready.length?ready.slice(0,3).map(t=>t.n).join(', ')+' ready':'none ready: next '+whenAt(Math.min(...lec.map(t=>cdLeft('lec_'+t.id))))}), gifts at court in Kaifeng${cdLeft('court')?' (again '+whenAt(cdLeft('court'))+')':''}, memorials from your yamen, and judging cases well.</p>`}
 else{const P=homePop();
  if(nx){h+=`<p>Next: <b>${esc(nx[0])}</b></p>`;const r=S.rank+1;
   if(r==1)h+=tick(atHome(()=>count('garrison'))>=1,'Build a garrison')+tick(S.wins>=1,`Win a battle (${S.wins})`);
   else if(r==2)h+=tick(S.wins>=4,`Win 4 battles (${S.wins})`)+tick((S.cleared||0)>=1,`Clear a lair or wild area (${S.cleared||0})`);
   else if(r==3)h+=tick(S.wins>=8,`Win 8 battles (${S.wins})`)+tick((S.cleared||0)>=3,`Clear 3 lairs (${S.cleared||0})`)+tick(P>=300,`300 people (${P})`);
   else h+=tick(S.wins>=14,`Win 14 battles (${S.wins})`)+tick((S.jinBeaten||0)>=1,'Beat a Jin army');
   if(!armyOpen())h+=`<p class="hint">At Garrison commander the court lets you levy an army.</p>`;h+='<p class="hint">Leads:</p>'+LD.leadsList(LD.wuLeads())}
  if(S.commission){const cl=PROMO.commissionLine();if(cl)h+=`<p class="ok"><b>${esc(cl)}</b></p>`}const t=nextTarget();h+=`<p><b>Next target:</b> ${esc(t.t)}<br><small>${esc(t.d)}</small></p>`}
 return h}
