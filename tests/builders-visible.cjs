// regression (v0.98, Alvin: "missing builders again"): with building sites waiting on goods, every builder must stay
// on the map and visible, and the crew must stay at least a fifth of the people (cap 60).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const U=process.argv[2]||'http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{S.coin=9999;const ks=['silkshop','teashop','wineshop'];const got=[];
 for(const k of ks){let ok=0;for(let y=4;y<50&&!ok;y++)for(let x=4;x<68&&!ok;x++){const c=dbg.at(x,y+2);if(!c||!c.road||dbg.why(k,x,y))continue;const r=dbg.place(k,x,y);if(!r||typeof r=='object'){ok=1;got.push(k)}}}
 // every site waits on a good nobody has
 for(const b of dbg.blds())if(b.site)b.site.need.silk=9;for(const h of dbg.blds())if(h.k=='house')h.p+=12;
 for(let i=0;i<1200;i++)dbg.update(.1);return got});
await p.waitForTimeout(1500);
const o=await p.evaluate(()=>{const sc=game.scene.getScene('town');const vis=(sc.bSpr||[]).filter(s=>s.visible&&s.active).length;
 return{builders:dbg.builders.length,visible:vis,pop:dbg.pop(),fifth:Math.min(60,Math.floor(dbg.pop()*.2)),states:dbg.builders.map(w=>w.st).join(',')}});
const ok=o.builders>=o.fifth&&o.visible==o.builders&&o.builders>0;console.log(r,o,ok?'PASS':'FAIL');
console.log('errors',errs.slice(0,5));await b.close();process.exit(ok&&!errs.length?0:1)})();
