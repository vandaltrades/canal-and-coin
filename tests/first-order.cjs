// v1.07: the merchant's first order is always completable, shows loads left, pays out and offers the next order;
// the pinned opportunity only suggests what the contracts, stock, buyer and carts allow.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
for(let run=0;run<4;run++){
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2000);await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
const r=await p.evaluate(()=>{const d=S.deal,tw=TOWNS.find(t=>t.id==d.to);
 // worst case: the buyer is already glutted with this good and has spent its purse
 S.tstock[tw.id]=S.tstock[tw.id]||{};S.tstock[tw.id][d.g]=999;S.tpurse=S.tpurse||{};S.tpurse[tw.id]=0;
 const out={g:d.g,to:d.to,n:d.n};out.card=document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText;
 out.e1=RM.trade(tw,d.g,false,8);out.left1=VE.left();ui.show({type:'town',tw});out.mkt=document.querySelector('#pane').innerText.includes('still owed');
 out.e2=RM.trade(tw,d.g,false,12);out.done=!!(S.deal.k);out.modal=(document.querySelector('#modal')||{}).innerText||'';out.next=S.deal;
 // the opportunity honours contracts
 const o=VE.opportunity();out.opp=o&&{g:o.g,to:o.to.id,fee:o.fee,ok:PA.allows(o.to.id,o.g)||o.fee>0,src:o.src};return out});
ok(r.card.includes('still to deliver'),`run ${run}: card shows the order (${r.n} ${r.g} to ${r.to})`);
ok(r.e1===''&&r.left1==r.n-8,`run ${run}: glutted, broke buyer still takes order loads (${r.e1||'sold 8'}, left ${r.left1})`);
ok(r.mkt,`run ${run}: market row shows loads still owed`);
ok(r.e2===''&&r.done,`run ${run}: order filled and next order given (${r.e2})`);
ok(/Order filled/.test(r.modal)&&/next order/i.test(r.modal),`run ${run}: payout modal with next order`);
ok(!r.opp||r.opp.ok,`run ${run}: opportunity is allowed by contract ${JSON.stringify(r.opp)}`);
}
// limited contract excluding a good: no suggestion to sell it there without a fee
const r2=await p.evaluate(()=>{S.deal.done=1;S.cargo={arom:20};S.cbasis={arom:20};const hz=TOWNS.find(t=>t.id=='linan');S.pacts.linan.goods=['rice'];S.coin=0;const o=VE.opportunity();return o&&{to:o.to.id,g:o.g,fee:o.fee,net:o.net,m:o.m}});
ok(!r2||!(r2.to=='linan'&&r2.g=='arom'&&!r2.fee),'aromatics not suggested for Hangzhou without its fee '+JSON.stringify(r2));
await p.evaluate(()=>{S.coin=5000});const r3=await p.evaluate(()=>{const o=VE.opportunity();return o&&{to:o.to.id,g:o.g,fee:o.fee,net:o.net,m:o.m,html:VE.oppHTML(s=>s)}});
console.log('with cash:',JSON.stringify(r3));
ok(!r3||r3.net==r3.m-r3.fee,'net = margin - fee');
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
