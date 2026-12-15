// v1.27: economy and stock panel on the realm map; hired merchant teams with escorts run buy/sell routes on their own
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};const D=process.env.SHOTS||'/tmp/s';require('fs').mkdirSync(D,{recursive:true});
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>ui.close());
// contracts with Hangzhou, Suzhou and Mingzhou; some money
await p.evaluate(()=>{S.coin=5000;S.pacts=S.pacts||{};for(const id of['linan','suzhou','mingzhou'])S.pacts[id]={y:S.y,m:S.m};S.rank=1});
// the panel opens from the realm map
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>getComputedStyle(document.getElementById('econBtn')).display!='none'),'Economy button shows on the realm map');
await p.evaluate(()=>document.getElementById('econBtn').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>ui.modalOpen&&/Economy and stock/.test(document.querySelector('#modal').innerText)&&!!document.querySelector('.ec-tab')),'Economy panel opens with the stock table');
await p.screenshot({path:D+'/econ-stock.png'});
await p.evaluate(()=>document.querySelector('[data-ec="tab:markets"]').click());await p.waitForTimeout(300);
const mk=await p.evaluate(()=>({rows:document.querySelectorAll('.ec-grid tr').length,best:document.querySelectorAll('[data-ec^="give:"]').length}));console.log('markets',JSON.stringify(mk));
ok(mk.rows>3,'Markets page shows a price grid');ok(mk.best>0,'Markets page lists best trades');
await p.screenshot({path:D+'/econ-markets.png'});
// "Give to a team" opens the hire form prefilled with that trade
await p.evaluate(()=>document.querySelector('[data-ec^="give:"]').click());await p.waitForTimeout(300);
const fm=await p.evaluate(()=>({from:document.querySelector('[data-ecf="from"]').value,to:document.querySelector('[data-ecf="to"]').value,g:document.querySelector('[data-ecf="g"]').value}));console.log('form',JSON.stringify(fm));
ok(fm.from&&fm.to&&fm.from!=fm.to,'Give to a team prefills the hire form');
await p.evaluate(()=>{const r=document.querySelector('[data-ecf="esc"][value="biaoju"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
await p.screenshot({path:D+'/econ-hire.png'});
const c0=await p.evaluate(()=>S.coin);
await p.evaluate(()=>document.querySelector('[data-ec="hire"]').click());await p.waitForTimeout(300);
const t1=await p.evaluate(()=>TM.teams().map(t=>({n:t.n,esc:t.esc,from:t.from,to:t.to,g:t.g,st:t.st})));console.log('teams',JSON.stringify(t1),'paid',c0-await p.evaluate(()=>S.coin));
ok(t1.length==1&&t1[0].esc=='biaoju','A team with a biaoju escort was hired');
// second team: Qingshui stores to Hangzhou, and back with a load
await p.evaluate(()=>{const h=TOWNS.find(t=>t.home);S.coin=5000;});
const e2=await p.evaluate(()=>TM.hire({from:'home',to:'linan',g:'auto',esc:'guards',back:1}));ok(e2=='','A second team (Qingshui to Hangzhou and back) was hired: '+e2);
// run the days: no ambushes for the trade check
await p.evaluate(()=>{window.__rr=Math.random;});
const run=await p.evaluate(()=>{const out=[];const cash0=S.coin;for(let d=0;d<240;d++){TM.tick(1);}return{teams:TM.teams().map(t=>({n:t.n,st:t.st,trips:t.trips,profit:t.profit,spent:t.spent,got:t.got,robbed:t.robbed,why:t.why,status:TM.status(t)})),cash:S.coin-cash0}});
console.log(JSON.stringify(run,null,1));
ok(run.teams.some(t=>t.trips>=2),'a team completed several runs by itself');
ok(run.teams.some(t=>t.got>0),'a team sold goods for cash');
// visible on the realm map, beside the hero, while paused
await p.evaluate(()=>{ui.close();const t=TM.teams()[0];t.cargo={jade:10};t.cost={jade:1160};TM.legTo(t,TOWNS.find(x=>x.id=='linan'),TOWNS.find(x=>x.id=='mingzhou'));t.lbl='Factor Li: 10 raw jade to Mingzhou';const k=Math.floor(t.path.length/2);t.i=k;const[x,y]=t.path[k];S.hero.rx=Math.round(x)+1;S.hero.ry=Math.round(y);bus.emit('leaveTown')});await p.waitForTimeout(2500);
await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh()});await p.waitForTimeout(600);
const vis=await p.evaluate(()=>{const sc=game.scene.getScene('realm');const s=sc.tmSpr&&[...sc.tmSpr.values()][0];return s?{x:s.x,y:s.y,men:s.e.length,flag:!!s.flag,label:s.f.text}:null});console.log('sprite',JSON.stringify(vis));
ok(vis&&vis.men==3&&vis.flag,'the team walks the map with three escorts and a biaoju flag');
await p.evaluate(({x,y})=>{const cm=game.scene.getScene('realm').cameras.main;cm.stopFollow();cm.centerOn(x,y-10)},vis);await p.waitForTimeout(400);
await p.screenshot({path:D+'/team-realm.png'});
// clicking the team opens the teams page
const sp=await p.evaluate(({x,y})=>{const sc=game.scene.getScene('realm');const cm=sc.cameras.main;const r=game.canvas.getBoundingClientRect();return{x:r.left+(x-cm.worldView.x)*cm.zoom,y:r.top+(y-20-cm.worldView.y)*cm.zoom}},vis);
await p.mouse.move(sp.x,sp.y);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(400);
ok(await p.evaluate(()=>ui.modalOpen&&!!document.querySelector('.ec-team')),'clicking a team on the map opens its orders');
await p.screenshot({path:D+'/econ-teams.png'});await p.evaluate(()=>ui.close());
// ambush: an unescorted loaded team loses its cargo
const am=await p.evaluate(()=>{const t=TM.teams()[1];t.esc='none';t.st='go';t.cargo={silk:10};t.cost={silk:100};const r=Math.random;Math.random=()=>0;CV.riskOf;const before=JSON.stringify(t.cargo);
 // force a fight on the next step
 const rk=CV.riskOf;let lost;try{Math.random=()=>0.0;for(let i=0;i<3&&Object.keys(t.cargo).length;i++)TM.tick(.2)}finally{Math.random=r}return{before,after:JSON.stringify(t.cargo),robbed:t.robbed}});
console.log('ambush',JSON.stringify(am));ok(am.robbed>0&&am.after=='{}','bandits rob an unescorted team');
// wages are paid each month
const w=await p.evaluate(()=>{const c=S.coin;TM.teams().forEach(t=>t.st='wait');bus.emit('month');return c-S.coin});console.log('wages',w);ok(w>0,'monthly wages are paid');
// survives save and reload
await p.evaluate(()=>{window.__save&&__save()});await p.evaluate(()=>localStorage.setItem('canalcoin-v2',JSON.stringify(S)));await p.reload();await p.waitForTimeout(2500);
const n2=await p.evaluate(()=>(S.teams||[]).length);ok(n2==2,'teams survive a reload ('+n2+')');
console.log('errors',errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
