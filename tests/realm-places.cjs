const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
await p.evaluate(()=>document.querySelectorAll('.tip button,#hints button').forEach(b=>/Hide/.test(b.textContent)&&b.click()));
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);
const L=await p.evaluate(()=>{const RLm=window.RLM;return 0});
console.log(await p.evaluate(()=>{const c={};for(let y=0;y<82;y++)for(let x=0;x<100;x++){const t=RM.rat(x,y);if(t&&t.rpl){const k=t.rpl.replace(/[0-9_]+/g,'');c[k]=(c[k]||0)+1}}return JSON.stringify(c)}));
// walk onto the nearest hamlet
const r=await p.evaluate(()=>{let best=null;for(let y=0;y<82;y++)for(let x=0;x<100;x++){const t=RM.rat(x,y);if(t&&t.rpl&&t.rpl.startsWith('hamlet')){const d=Math.hypot(x-S.hero.rx,y-S.hero.ry);if(!best||d<best[0])best=[d,x,y,t.rpl]}}const path=RM.realmPath([S.hero.rx,S.hero.ry],[best[1],best[2]]);RM.hero.path=path;RM.hero.k=0;return best});
console.log('hamlet',r);for(let i=0;i<80;i++){await p.waitForTimeout(500);const st=await p.evaluate(([x,y])=>{if(ui.modalOpen){if(document.querySelector('#modal [data-wx^="rpl"]'))return 'rpl';ui.close();}if(!RM.hero.path.length&&(S.hero.rx!=x||S.hero.ry!=y)){const pp=RM.realmPath([S.hero.rx,S.hero.ry],[x,y]);RM.hero.path=pp;RM.hero.k=0}return ''},[r[1],r[2]]);if(st)break}
console.log('modal',await p.evaluate(()=>document.querySelector('#modal').innerText.slice(0,300)));
await p.evaluate(()=>document.querySelector('[data-wx^="rpl"]').click());await p.waitForTimeout(300);
console.log('after',await p.evaluate(()=>document.querySelector('#modal').innerText.slice(0,200)),await p.evaluate(()=>JSON.stringify(S.rpl)));
await p.evaluate(()=>{ui.close()});await p.screenshot({path:'/tmp/rl1.png'});
const before=await p.evaluate(()=>JSON.stringify(Object.values(S.town.bl).filter(b=>['yamen','warehouse','yard'].includes(b.k)).map(b=>b.st)));
await p.evaluate(()=>{MT();MT()});
console.log('stores before',before,'\nafter',await p.evaluate(()=>JSON.stringify(Object.values(S.town.bl).filter(b=>['yamen','warehouse','yard'].includes(b.k)).map(b=>b.st))));
console.log(errs.slice(0,3));await b.close()})();
