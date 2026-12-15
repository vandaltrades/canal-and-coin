// v1.07: the merchant's career card names the missing favour and concrete ways to raise it; each lead works.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2000);await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
const r=await p.evaluate(()=>{S.track='career';S.rank=1;S.traded=4200;S.rep.merch=50;S.coin=2000;ui.refresh();const card=document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText;
 const mz=TOWNS.find(t=>t.id=='mingzhou');const g=FA.of('mingzhou').find(f=>f.type=='guild');g.att=40;ui.show({type:'town',tw:mz});const pane=document.querySelector('#pane').innerText;
 const m1=LD.patron(mz),f1=S.rep.merch;const m2=LD.patron(mz);
 const yz=TOWNS.find(t=>t.id=='yangzhou');S.cargo.rice=20;const m3=LD.army(yz);
 return{card,pane:/Dine with a patron/.test(pane)&&/Army contract|Patrons/.test(pane),m1,f1,m2,m3,f2:S.rep.merch,rank:S.rank}});
console.log(r.card);
ok(/Merchant favour 55 \(50\)/.test(r.card),'card shows the missing favour');ok(/Raise merchant favour by 5/.test(r.card)&&/order/i.test(r.card)&&/patron/i.test(r.card)&&/Army contract/.test(r.card),'card lists order, patron and army leads');
ok(r.pane,'town panel offers the patron dinner');ok(r.f1==55,'patron adds 5 favour: '+r.m1);ok(/lately/.test(r.m2),'patron has a cooldown: '+r.m2);ok(r.f2==60,'army contract adds 5: '+r.m3);
await p.evaluate(()=>MT());const rk=await p.evaluate(()=>S.rank);ok(rk==2,'promoted to Guild head after the favour rose ('+rk+')');
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
