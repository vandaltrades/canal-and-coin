const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{S.y=1124;for(const h of dbg.blds())if(h.k=='house')h.p=Math.max(h.p,20);const rows=[];for(let mo=0;mo<40;mo++){for(let i=0;i<160;i++)dbg.update(.25);MT();const f=dbg.foodStats();rows.push([S.y+'.'+S.m,dbg.pop(),f.stock,f.net,f.left,S.foodStage,!!S.foodWarn].join(' '));if(S.foodStage=='famine'&&rows.length>3&&/famine/.test(rows[rows.length-2]))break}return {rows,warn:S.foodWarn,why:S.foodWhy,chip:document.querySelector('.chip.food')&&document.querySelector('.chip.food').outerHTML.slice(0,300),story:(S.story||[]).slice(-3).map(s=>JSON.stringify(s).slice(0,160))}});
for(const r of out.rows)console.log(r);console.log(out.warn,'\n',out.why,'\n',out.chip,'\n',out.story);console.log('errors',errs.slice(0,3));await b.close()})();
