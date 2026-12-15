// v1.16 (Alvin's second playtest): order card points at the next stop, tips survive a reload, storage starts within
// capacity, carrying is quoted the same everywhere, "1 log" is singular, left cards do not overlap at 1440x900.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
ok(await p.evaluate(()=>{const t=Object.values(dbg.totals()).reduce((a,v)=>a+v,0);return t<=dbg.storeCap()}),'storage starts within capacity');
const o=await p.evaluate(()=>{S.deal={to:'mingzhou',from:'linan',g:'porcelain',n:10,bonus:90,y:S.y};S.cargo={};ui.refresh();return document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText});
ok(/Go to Hangzhou to buy porcelain/.test(o),'order card points to Hangzhou for porcelain: '+o.split('\n').slice(0,4).join(' | '));
const o2=await p.evaluate(()=>{S.cargo={porcelain:10};ui.refresh();return document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText});ok(/Take them to Mingzhou/.test(o2),'with the cargo aboard it points to Mingzhou');
ok(await p.evaluate(()=>{document.querySelector('#planBtn').click();const t=document.querySelector('#tools').innerText;document.querySelector('#planBtn').click();return !/\b1 logs\b/.test(t)&&window.QTY(1,'logs')=='1 log'&&window.QTY(3,'logs')=='3 logs'}),'1 log is singular');
const lay=await p.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();const h=r('#hints'),o=r('#opp');document.querySelector('#planBtn').click();const t=r('#tools');ui.toast('hello');const ts=r('#toast');const ov=(a,b)=>a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;return{ho:ov(h,o),to:ov(t,o)||ov(t,h),tt:ov(ts,h)||ov(ts,o)}});
ok(!lay.ho&&!lay.to&&!lay.tt,'tip card, order card, build tray and toast do not overlap '+JSON.stringify(lay));
await p.evaluate(()=>{document.querySelector('#planBtn').click();document.querySelector('#hints [data-hint="next"]').click()});const tip=await p.evaluate(()=>document.querySelector('#hints').innerText);
await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(()=>{const c=document.querySelector('[data-continue]');if(c)c.click()});await p.waitForTimeout(2500);
const tip2=await p.evaluate(()=>{const h=document.querySelector('#hints');return h?h.innerText:''});ok(!/Welcome to Qingshui/.test(tip2),'a dismissed tip stays dismissed after reload (now: '+(tip2.split('\n')[0]||'none')+')');
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
