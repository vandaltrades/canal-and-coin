// v1.07: realm fights play out on an animated battle screen before the result.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
const U='http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1800);
for(const [k,str,shot] of [['bandit',30,'bandit'],['jin',140,'jin'],['wolf',20,'wolf']]){
 await p.evaluate(([k,str])=>{ui.close();S.party.yamen=Math.max(S.party.yamen||0,20);S.party.biaoju=8;bus.emit('battle',{title:'Test: '+k,en:{k,str,loot:50}})},[k,str]);await p.waitForTimeout(400);
 await p.evaluate(()=>document.querySelector('#modal [data-b^="fight"]').click());
 await p.waitForTimeout(3600);await p.screenshot({path:'/tmp/btl-'+shot+'.png',clip:{x:250,y:60,width:900,height:560}});
 const r=await p.waitForFunction(()=>{const e=document.getElementById('btlres');return e&&e.style.display!='none'&&e.textContent.slice(0,120)},{timeout:25000}).then(h=>h.jsonValue()).catch(()=>'NO RESULT');
 const ms=await p.evaluate(()=>new Promise(r=>{const g=game,cb=g.loop.callback;let n=0,tot=0;g.loop.callback=function(a,b){const s=performance.now();cb.call(this,a,b);tot+=performance.now()-s;n++};setTimeout(()=>{g.loop.callback=cb;r((tot/n).toFixed(2))},1500)}));
 console.log(k,'->',r,'| game JS ms',ms,'| close btn',await p.evaluate(()=>!!document.querySelector('#btlres [data-close],#btlres [data-wx]')));
}
// soldier path: conscript beaten bandits
console.log('conscript:',await p.evaluate(async()=>{ui.close();S.party.yamen=40;bus.emit('battle',{title:'Bandits',en:{k:'bandit',str:40,loot:10}});await new Promise(r=>setTimeout(r,300));document.querySelector('#modal [data-b^="fight"]').click();await new Promise(r=>setTimeout(r,200));document.getElementById('btl-skip').click();await new Promise(r=>setTimeout(r,200));
 const b=document.querySelector('#btlres [data-consc="1"]');if(!b)return 'no button (lost?) '+document.getElementById('btlres').textContent.slice(0,40);const a0=S.party.army||0;b.click();return 'army '+a0+' -> '+S.party.army+' | '+document.querySelector('#btlres .ownbox').textContent.slice(0,50)}));
// skip works
await p.evaluate(()=>{ui.close();bus.emit('battle',{title:'Skip test',en:{k:'bandit',str:20,loot:10}})});await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#modal [data-b^="fight"]').click());await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('btl-skip').click());await p.waitForTimeout(300);
console.log('skip shows result:',await p.evaluate(()=>document.getElementById('btlres').style.display!='none'));
console.log('errors',errs.slice(0,4));await b.close()})();
