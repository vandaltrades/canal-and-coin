// v1.07: each approach clearly wins in its own circumstances.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2200);await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const G=window.GAME;const all=en=>Object.fromEntries(['scout','fast','safe'].map(k=>{const s=G.planStats(en,k);return[k,{p:Math.round(s.p*100),loss:s.lossEst,cost:s.cost,good:s.good,bad:s.bad}]}));const out={};
 const base=()=>{S.party.yamen=20;S.party.biaoju=0;S.party.merc=0;S.party.army=0;S.party.priv=0;S.troops={archer:0,spear:0,xbow:0,cav:0};S.deal=null;if(S.wuguan)S.wuguan.grads=[];S.camp=null;S.jinMarch=null};
 // 1 rough ground: Black Pine lair, hero on a hill tile
 base();const L=LAIRS.find(l=>/Black Pine/.test(l.n));S.hero.rx=L.x;S.hero.ry=L.y;out.rough=all({k:L.k,str:L.str,loot:L.loot});
 // 2 open ground, cavalry-heavy party
 base();const tw=TOWNS.find(t=>t.id=='yangzhou');[S.hero.rx,S.hero.ry]=tw.gate;S.troops.cav=14;out.cav=all({k:'bandit',str:45,loot:60});
 // 3 veterans in the party
 base();S.party.priv=6;S.party.army=10;out.vets=all({k:'bandit',str:45,loot:60});
 // 4 a deadline in 5 days
 base();S.deal={to:'linan',g:'rice',n:10,sold:0,bonus:100,due:S.y*12+S.m};S.mt=0;out.due=all({k:'bandit',str:45,loot:60});
 // 5 Jin horsemen on open ground
 base();out.jin=all({k:'jin',str:120,loot:60});
 out.modal=(()=>{bus.emit('battle',{title:'T',en:{k:'bandit',str:45,loot:60}});return document.querySelector('#modal').innerText})();return out});
for(const k of['rough','cav','vets','due','jin'])console.log(k,JSON.stringify(r[k]));
const best=(o,f)=>Object.entries(o).sort((a,b)=>f(b[1])-f(a[1]))[0][0];
ok(best(r.rough,x=>x.p-x.loss)=='scout'&&r.rough.scout.p-r.rough.fast.p>=15,'broken ground: scouting is clearly best, a fast strike walks into ambushes');
ok(best(r.cav,x=>x.p)=='fast','cavalry-heavy on open ground: the strike has the best odds');
ok(r.vets.safe.loss<r.vets.scout.loss&&r.vets.safe.good.some(g=>/veterans/.test(g)),'veterans: paid support spares them');
ok(r.due.scout.bad.some(g=>/week/.test(g))&&r.due.fast.good.some(g=>/no time lost/.test(g)),'deadline: scouting warns of the lost week, the strike keeps time');
ok(r.jin.scout.good.some(g=>/horsemen/.test(g))&&r.jin.scout.p>r.jin.fast.p,'enemy horsemen: scouting picks ground they cannot charge');
ok(/Circumstances:/.test(r.modal),'prep screen lists the circumstances');console.log(r.modal.split('\n').filter(l=>/Circumstances|^[+-] /.test(l)).join(' | '));
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
