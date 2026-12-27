const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
await p.evaluate(()=>{ui.tab='story';ui.sub='und';ui.refresh()});await p.waitForTimeout(300);
await p.locator('aside').screenshot({path:'/tmp/locked.png'});
await p.evaluate(()=>{for(const h of dbg.blds())if(h.k=='house')h.p=Math.max(h.p,30);S.rank=1;S.coin=5000;HH.house().push({id:'t1',n:'Li Mei',role:'manager',xp:200,since:1120});UN.refreshOffers(true);ui.refresh()});await p.waitForTimeout(800);
await p.locator('aside').screenshot({path:'/tmp/offers.png'});
await p.locator('[data-ux^="take:"]').nth(1).click();await p.waitForTimeout(800);
await p.evaluate(()=>{const a=UN.U().act[0];a.mo=1;});
// force a complication
await p.evaluate(()=>{MT();const a=UN.U().act[0];if(!a.pending)UN.complicate(a)});await p.waitForTimeout(800);
await p.locator('aside').screenshot({path:'/tmp/active.png'});
const st=await p.evaluate(()=>{const e=(S.story||[]).find(e=>/data-ux="ev/.test(e.html));if(e){ui.storyId=e.id;STY.open(e.id);ui.modal(e.html)}return !!e});
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/event.png'});
if(st){await p.locator('#modal [data-ux^="ev:"]').first().click();await p.waitForTimeout(500);await p.screenshot({path:'/tmp/event2.png'})}
console.log('event',st,'errors',errs.slice(0,5));await b.close()})();
