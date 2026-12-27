// v1.07: each promotion grants something that changes your options and shows it with the promotion.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const start=async pa=>{await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(pa=>document.querySelector(`[data-path="${pa}"]`).click(),pa);await p.waitForTimeout(2000);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close())};
await start('fu');
let r=await p.evaluate(()=>{const lim=Object.keys(S.pacts).filter(k=>S.pacts[k].goods);S.deal.done=1;S.coin=3000;S.traded=900;RM.trade(TOWNS.find(t=>t.id=='linan'),'rice',false,0);
 window.__t=0;dbg; const g=window.game;  // ranks via a sale
 const before=lim.length;S.traded=900;const gm=Object.keys(S);return{before,lim}});
await p.evaluate(()=>{MT()});await p.waitForTimeout(300);
r=await p.evaluate(()=>({rank:S.rank,modal:(document.querySelector('#modal')||{}).innerText||'',lim:Object.keys(S.pacts).filter(k=>S.pacts[k].goods),deal:S.deal}));
console.log(r.modal.replace(/\n+/g,' | '));
ok(r.rank==1&&/What this appointment opens/.test(r.modal)&&/Full contract/.test(r.modal),'merchant: Shopkeeper opens a full contract');ok(r.deal&&r.deal.big&&!r.deal.done,'merchant: a larger order is in hand ('+(r.deal&&r.deal.n)+' loads)');ok(/Next ambition/.test(r.modal),'merchant: next ambition shown');
await start('wu');
r=await p.evaluate(()=>{S.wins=1;const y=S.party.yamen||0;MT();return{rank:S.rank,y0:y,y1:S.party.yamen,modal:(document.querySelector('#modal')||{}).innerText||'',com:S.commission,card:document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText}});
console.log(r.modal.replace(/\n+/g,' | '));
ok(r.rank==1&&r.y1>=r.y0+10,'soldier: Commandant brings a commission of 10 men');ok(r.com&&/Your first command/.test(r.modal),'soldier: a command with a bounty');ok(/Command: clear/.test(r.card),'soldier: the command is on the career card');
r=await p.evaluate(()=>{ui.close();const c0=S.coin;S.lairs[S.commission.lair]=1;bus.emit('lairCleared');return{paid:S.coin-c0,modal:(document.querySelector('#modal')||{}).innerText||''}});
ok(r.paid>0&&/Command fulfilled/.test(r.modal),'soldier: bounty paid when the lair falls ('+r.paid+')');
await start('wen');
r=await p.evaluate(()=>{S.judged=3;S.works=1;S.happy=80;S.town.bl.zz={k:'house',p:90,x:0,y:0,l:1};const st=Object.values(S.town.bl).find(b=>b.st);st.st.books=6;MT();return{rank:S.rank,modal:(document.querySelector('#modal')||{}).innerText||'',cas:S.case}});
console.log(r.modal.replace(/\n+/g,' | ').slice(0,300));
ok(r.rank==1&&/consequential case/.test(r.modal),'governor: promotion to Governor brings a consequential case');ok(r.cas&&r.cas.big==1,'scholar: the Willow Bend case is in the yamen');
r=await p.evaluate(()=>{ui.close();const h0=S.happy;const msg=YM.judge(1);return{msg,dh:S.happy-h0,modal:(document.querySelector('#modal')||{}).innerText||''}});
ok(/fields at Willow Bend go back/.test(r.msg)&&r.dh>0,'scholar: the right verdict changes lives: '+r.msg.slice(0,80));
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
