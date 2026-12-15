const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
// v1.20 merchant opening: answer the creditor's question so the game is not paused behind the modal
await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';try{ui.close()}catch(e){}});
// regression: cut the road in front of the yamen door, then re-enter town: builders must still exist and stay >= 20% of people
const r=await p.evaluate(()=>{const y=dbg.blds().find(b=>b.k=='yamen');const d=dbg.door(y);if(d)dbg.at(d[0],d[1]).road=0;return{doorAfterCut:dbg.door(y)}});console.log(r);
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);await p.evaluate(()=>bus.emit('enterTown'));await p.waitForTimeout(2500);
const s=await p.evaluate(()=>{for(const h of dbg.blds())if(h.k=='house')h.p+=20;return 0});await p.waitForTimeout(2500);
const o=await p.evaluate(()=>({builders:dbg.builders.length,porters:dbg.porters.length,pop:dbg.pop(),fifth:Math.floor(dbg.pop()*.2)}));console.log(o,o.builders>=Math.min(60,o.fifth)?'PASS':'FAIL');
console.log('errors',errs.slice(0,5));await b.close()})();
