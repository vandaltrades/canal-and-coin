const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const L=[];for(const h of dbg.blds())if(h.k=='house')h.p=Math.max(h.p,30);S.rank=1;S.coin=5000;
 L.push('ready '+UN.ready()+' pop '+dbg.pop());HH.house().push({id:'t1',n:'Test Li',role:'manager',xp:200,since:1120});
 UN.refreshOffers(true);const u=UN.U();L.push('offers '+u.offers.map(o=>o.title+' '+o.lines.map(l=>l.tw+':'+l.q+l.g).join(',')+' bond '+o.bond).join(' | '));
 L.push(UN.take(u.offers[0].id,'hero'));L.push(UN.take(u.offers[0].id,'t1'));L.push('load '+UN.load()+'/'+UN.capacity());
 const a=u.act[0],b=u.act[1];for(const l of b.lines)dbg.addGood(l.g,200);
 // deliver in person for a
 bus.emit('sold',TOWNS.find(t=>t.id==a.lines[0].tw),a.lines[0].g,a.lines[0].q);
 for(let mo=0;mo<8;mo++){if(a.pending&&mo%2)UN.answer(a.id,a.pending.id,'zz');for(const x of u.act)if(x.lead=='hero')for(const l of x.lines)bus.emit('sold',TOWNS.find(t=>t.id==l.tw),l.g,l.q*2);MT();L.push(S.y+'.'+S.m+' coin '+Math.round(S.coin)+' act '+u.act.map(x=>x.title+' mo'+x.mo+' '+x.log[0]).join(' || '))}
 L.push('fin '+JSON.stringify(window.__fin));L.push('hist '+JSON.stringify(u.hist));L.push('legacy '+JSON.stringify(u.legacy));L.push('offers now '+u.offers.map(o=>o.title).join(','));
 ui.tab='story';ui.sub='und';ui.refresh();return L});
for(const r of out)console.log(r);await p.screenshot({path:'/tmp/und.png'});console.log('errors',errs.slice(0,5));await b.close()})();
