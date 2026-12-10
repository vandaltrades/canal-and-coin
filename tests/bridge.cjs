const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const U='http://localhost:4173/?land=river';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const out=[];let w=null;for(let y=2;y<52&&!w;y++)for(let x=2;x<70&&!w;x++){const c=dbg.at(x,y);if(c&&(c.t=='W'||c.t=='R'||c.t=='C')&&!c.road)w=[x,y]}
 out.push('water '+w+' t='+dbg.at(...w).t);const L0=Object.values(S.town.bl).filter(b=>b.k=='yamen').map(b=>b.st.logs);out.push('why '+dbg.why('bridge',...w));out.push('place '+dbg.place('bridge',...w));out.push('road '+dbg.at(...w).road+' logs '+L0+' -> '+Object.values(S.town.bl).filter(b=>b.k=='yamen').map(b=>b.st.logs));
 const lnd=[w[0]+3,w[1]];out.push('bridge on land: '+dbg.why('bridge',w[0],w[1]+0)+' / '+dbg.why('bridge',2,2));
 out.push('tray has bridge: '+!!document.querySelector('[data-tool="bridge"],[data-k="bridge"]'));return out.join('\n')}));
console.log(errs.slice(0,3));await b.close()})();
