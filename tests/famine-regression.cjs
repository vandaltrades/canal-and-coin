// regression (v0.93): families must eat food lying in fields, markets and workshops before anyone counts as hungry
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const FOOD=['rice','buns','wheat','fish','game','soy','lotus','greens'];
 S.y=1123;// past the lenient first years, no relief grain
 for(const b of dbg.blds())if(b.st)for(const g of FOOD)if(b.k!='house')b.st[g]=0;
 // food only in a paddy's harvest pile and a brewery's input stock
 const fake=[{k:'paddy',id:9001,x:2,y:2,w:1,h:1,out:4,res:{},st:{},inv:{},inc:{}},{k:'brew',id:9002,x:4,y:2,w:2,h:2,out:0,res:{},st:{},inc:{},inv:{rice:8}}];
 for(const f of fake)S.town.bl[f.id]=f;const L=dbg.blds();
 for(const h of L)if(h.k=='house')h.p=Math.max(h.p,6);
 for(let i=0;i<3;i++)dbg.monthly();const hs=L.filter(h=>h.k=='house');
 const a={unfed:hs.filter(h=>h.fed===false).length,houses:hs.length,famine:S.famine,leftField:fake[0].out,leftBrew:fake[1].inv.rice,why:S.foodWhy};
 fake[0].out=0;fake[1].inv.rice=0;for(let i=0;i<3;i++)dbg.monthly();
 a.after={unfed:hs.filter(h=>h.fed===false).length,why:S.foodWhy,left:S.rep_last&&S.rep_last.leftTxt};
 delete S.town.bl[9001];delete S.town.bl[9002];return a});
console.log(JSON.stringify(r,null,1));
const ok=r.unfed==0&&!r.famine&&(r.leftField+r.leftBrew)<12&&r.after.unfed>0&&/out of food/.test(r.after.why||'');
console.log(ok?'PASS':'FAIL','errors',errs.slice(0,3));await b.close()})();
