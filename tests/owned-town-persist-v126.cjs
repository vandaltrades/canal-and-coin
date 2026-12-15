// v1.26: towns you own keep their map across visits and reloads, and what you build there stays and helps the town
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:850}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';const fail=m=>{throw new Error(m)};
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close&&ui.close()});
const sig=()=>p.evaluate(()=>(()=>{const j=S.town.t.map(c=>Object.keys(c).sort().map(k=>k+'='+c[k]).join(',')).join(';');return j.length+'/'+j.split('').reduce((h,c)=>(h*31+c.charCodeAt(0))|0,0)})()+'/'+Object.values(S.town.bl).filter(Boolean).map(b=>b.k+b.x+','+b.y).sort().join('|').length+':'+Object.values(S.town.bl).filter(Boolean).map(b=>b.k+b.x+','+b.y).sort().slice(0,6).join('|'));
// an unowned town looks the same on every visit (seeded layout), even after it is forgotten
const enter=id=>p.evaluate(id=>{const tw=TOWNS.find(t=>t.id==id);[S.hero.rx,S.hero.ry]=tw.gate;bus.emit('enterCity',id)},id);
const leave=()=>p.evaluate(()=>bus.emit('leaveTown'));
await enter('reedbank');await p.waitForTimeout(1500);const a1=await sig();await leave();await p.waitForTimeout(1200);
await p.evaluate(()=>{delete S.xt.reedbank});await enter('reedbank');await p.waitForTimeout(1500);const a2=await sig();await leave();await p.waitForTimeout(1200);
console.log('unowned same layout',a1==a2,a1.slice(0,80));if(a1!=a2)fail('town layout changes between visits');
// buy Pine Ridge, walk in, build a warehouse and a sawmill
await p.evaluate(()=>{S.coin=99999;const tw=TOWNS.find(t=>t.id=='pineridge');[S.hero.rx,S.hero.ry]=[tw.x,tw.y];ui.show({type:'town',tw});document.querySelector('.ownbox [data-m="cash"]').click();ui.close&&ui.close()});
await enter('pineridge');await p.waitForTimeout(1800);
const r=await p.evaluate(()=>{const out={plan:getComputedStyle(document.querySelector('#planBtn')).display};const placed=[];
 for(const k of['warehouse','woodcut','house']){let done=0;for(let y=2;y<30&&!done;y++)for(let x=2;x<46&&!done;x++){if(!dbg.why(k,x,y)){const c0=S.coin;const e=dbg.place(k,x,y);if(!e){placed.push(k+'@'+x+','+y+' cost '+(c0-S.coin));done=1}}}if(!done)placed.push(k+': '+dbg.why(k,10,10))}
 out.placed=placed;out.blocked=dbg.why('manor',20,20);out.sites=Object.values(S.town.bl).filter(b=>b&&b.mine).map(b=>[b.k,!!b.site,b.site&&b.site.days]);return out});
console.log('build',JSON.stringify(r));if(r.plan=='none')fail('no Build button in an owned town');if(!r.sites.length)fail('could not build in owned town');
await p.waitForTimeout(800);await p.screenshot({path:'/tmp/shots/owned-build-site.png'});
const b1=await sig();await leave();await p.waitForTimeout(1200);
// the builders finish while you are away
await p.evaluate(()=>OWN.tick(30));const bon=await p.evaluate(()=>({bonus:OWN.bonus('pineridge'),list:OWN.list('pineridge'),rate:SUP.rate(TOWNS.find(t=>t.id=='pineridge')),cap:SUP.cap(TOWNS.find(t=>t.id=='pineridge'))}));
console.log('away',JSON.stringify(bon));if(!bon.bonus.n)fail('buildings did not finish while away');
// save, reload the page, load the game, walk back in: same map, buildings still there
await p.evaluate(()=>autoSave());const sz=await p.evaluate(()=>localStorage.getItem('canalcoin-v2').length);console.log('save size',sz);
await p.evaluate(()=>sessionStorage.setItem('cc-autoload','1'));await p.goto(U);await p.waitForTimeout(3500);
await enter('pineridge');await p.waitForTimeout(1800);const b2=await sig();
const mine=await p.evaluate(()=>Object.values(S.town.bl).filter(b=>b&&b.mine).map(b=>[b.k,!!b.site]));
console.log('after reload same',b1==b2,JSON.stringify(mine));if(b1!=b2)fail('owned town map changed after reload');if(!mine.length||mine.some(m=>m[1]))fail('buildings lost or unfinished after reload');
await p.screenshot({path:'/tmp/shots/owned-build-done.png'});
console.log('errors',errs.slice(0,3));await b.close();if(errs.length)process.exit(1)})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
