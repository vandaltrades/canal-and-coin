// scholar county dispute: offers, leads on the realm map, register, negotiation, judgement, deputy out of time
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="wen"]').click());await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const L=[];for(const h of dbg.blds())if(h.k=='house')h.p=Math.max(h.p,30);S.rank=1;S.coin=5000;
 HH.house().push({id:'o1',n:'Wen Bo',role:'official',xp:120,since:1120});UN.refreshOffers(true);const u=UN.U();
 L.push('offers '+u.offers.map(o=>o.title+' truth '+o.truth).join(' | '));
 L.push(UN.take(u.offers[0].id,'hero'));L.push(UN.take(u.offers[0].id,'o1'));
 const a=u.act[0],d=u.act[1];const leads=S.leads.filter(l=>l.kind=='und'&&l.und==a.id);L.push('leads '+leads.map(l=>l.q+'@'+l.x+','+l.y).join(' '));
 bus.emit('lead',leads[0]);ui.close();L.push('inq '+UN.inquire(a.id,'reg'));L.push(UN.negotiate(a.id,'punish'));L.push(UN.negotiate(a.id,'rota'));
 L.push('clues '+JSON.stringify(Object.fromEntries(Object.entries(a.clues).map(([k,v])=>[k,v.t]))));
 MT();const v=a.truth=='A'?'B':a.truth=='B'?'A':'split';L.push(UN.judge(a.id,v).replace(/<[^>]+>/g,' '));
 for(let i=0;i<6;i++){MT();L.push('m'+i+' '+(u.act[0]?u.act[0].log[0]:'-'))}
 L.push('hist '+JSON.stringify(u.hist));L.push('legacy '+JSON.stringify(u.legacy));L.push('inf '+S.inf+' court '+S.rep.court+' judged '+S.judged+'/'+S.cases);
 return L});
for(const r of out)console.log(r);
await p.evaluate(()=>{const u=UN.U();UN.refreshOffers(true);UN.take(u.offers.find(o=>o.kind=='dispute').id,'hero');ui.tab='story';ui.sub='und';ui.refresh()});await p.waitForTimeout(500);
await p.locator('aside').screenshot({path:'/tmp/scholar.png'});console.log('errors',errs.slice(0,5));await b.close()})();
