const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{S.y=1124;S.coin=99999;S.party.priv=20;const out=[];for(const id of ['yanjing','xijing','shangjing','xingqing']){ui.show({type:'ecity',id});const t=document.querySelector('#pane').innerText;out.push(id+': '+(t.match(/Buy the city[\s\S]{0,140}/)||t.match(/will not sell[^.]*/)||['-'])[0].replace(/\n/g,' '))}
 ui.show({type:'ecity',id:'yanjing'});document.querySelector('[data-w="ebuy"]').click();out.push(JSON.stringify(S.ecity),S.coin);return out.join('\n')}));
await p.evaluate(()=>MT());console.log('coin after month',await p.evaluate(()=>S.coin));
console.log(errs.slice(0,3));await b.close()})();
