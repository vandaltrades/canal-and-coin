// soldier road: offers, column taken from yamen soldiers, captain fights stages, hold phase, counter-attack, recovery attempts
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const L=[];for(const h of dbg.blds())if(h.k=='house')h.p=Math.max(h.p,30);S.rank=1;S.coin=5000;S.party.yamen=50;dbg.addGood('rice',60);dbg.addGood('planks',20);dbg.addGood('stone',20);
 HH.house().push({id:'c1',n:'Captain Yue',role:'captain',xp:200,since:1120});UN.refreshOffers(true);const u=UN.U();
 L.push('offers '+u.offers.map(o=>o.title+' '+o.stages.map(s=>s.str).join('/')).join(' | '));
 L.push(UN.take(u.offers[0].id,'c1'));L.push(UN.take(u.offers[0].id,'hero'));const a=u.act[0],h=u.act[1];
 L.push('yamen home '+S.party.yamen+' col '+a.men+'/'+h.men+' leads '+S.leads.filter(l=>l.kind=='und').map(l=>l.title).join(','));
 L.push(UN.roadMen(a.id,1));for(let k=0;k<5;k++)UN.roadMen(a.id,1);
 for(let i=0;i<10;i++){if(a.ph=='hold'&&!a.fort)L.push(UN.roadFort(a.id));MT();L.push('m'+i+' '+(u.act.includes(a)?a.ph+' men '+a.men+' | '+a.log[0]:'done'))}
 L.push('hist '+JSON.stringify(u.hist));L.push('story '+S.story.filter(e=>/road|pass|crossing/i.test(e.title)).map(e=>e.html.replace(/<[^>]+>/g,' ').slice(0,260)).join(' ## '));L.push('cmds '+JSON.stringify((u.legacy.commands||[]).map(c=>[c.n,c.men,c.toll,c.next])));L.push('vets '+u.legacy.vets+' bonus '+S.hero.bonus);
 const c=(u.legacy.commands||[])[0];if(c){c.next=0;MT();L.push('recovery '+JSON.stringify([c.lost,c.men,c.str]));L.push('held road '+(c.route&&UN.heldRoad(c.route[3][0],c.route[3][1])))}
 return L});
for(const r of out)console.log(r);
await p.evaluate(()=>{ui.tab='story';ui.sub='und';ui.refresh()});await p.waitForTimeout(500);
await p.locator('aside').screenshot({path:'/tmp/soldier.png'});console.log('errors',errs.slice(0,5));await b.close()})();
