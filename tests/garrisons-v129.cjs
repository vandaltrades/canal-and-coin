// v1.29 garrison cities: marked on the realm map, influence, borrow (loan comes home), buy (joins trained troops)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh()});await p.waitForTimeout(500);
// map marks
const marks=await p.evaluate(()=>{const sc=game.scene.getScene('realm');return Object.keys(sc.over).filter(k=>/^gt/.test(k)).map(k=>sc.over[k].text)});
ok(marks.length==8&&marks.every(t=>/^Garrison/.test(t)),'eight garrison cities tagged on the realm map: '+marks.join(' | '));
await p.evaluate(()=>{ui.tab='realm';ui.refresh()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>/Garrison cities/.test(document.querySelector('#pane').innerText)&&document.querySelectorAll('#pane [data-goto]').length==8),'realm tab lists the garrison cities with Go buttons');
// stand the hero in Yan'an
await p.evaluate(()=>{const t=TOWNS.find(t=>t.id=='yanan');S.hero.rx=t.x;S.hero.ry=t.y;S.coin=20000;S.cargo.rice=40;S.cargo.iron=20;ui.ctx={type:'town',tw:t};ui.tab='here';ui.refresh()});await p.waitForTimeout(300);
const pane=()=>p.evaluate(()=>document.querySelector('#pane').innerText);
ok(/Garrison of Yan'an: Crossbowmen/.test(await pane()),'Yan\'an panel shows its garrison');
const sc=async(n)=>{const sc=await p.evaluate(()=>{const sc=game.scene.getScene('realm');const t=TOWNS.find(t=>t.id=='yanan');sc.cameras.main.stopFollow();sc.cameras.main.centerOn(t.x*32+32,t.y*32+40);return 1});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/s/'+n+'.png'})};
await sc('ga-panel-start');
const inf0=await p.evaluate(()=>GA.G('yanan').inf);
await p.evaluate(()=>document.querySelector('[data-ga="feast:yanan"]').click());await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('[data-ga="supply:yanan:rice"]').click());await p.waitForTimeout(200);
const inf1=await p.evaluate(()=>GA.G('yanan').inf);ok(inf1>=inf0+12+8,`feast and rice raise influence ${inf0} -> ${inf1}`);
ok(await p.evaluate(()=>!document.querySelector('[data-ga^="borrow:"]')||GA.G('yanan').inf>=30),'borrow buttons only at influence 30');
await p.evaluate(()=>{GA.G('yanan').inf=70;ui.refresh()});await p.waitForTimeout(200);
await p.evaluate(()=>document.querySelector('[data-ga="borrow:yanan:20"]').click());await p.waitForTimeout(300);
let a=await p.evaluate(()=>S.armies.map(a=>({n:a.n,men:a.men,from:a.from,str:ARM.str(a)})));
ok(a.length==1&&a[0].men.lxbow==20&&a[0].from=='yanan','20 borrowed crossbowmen muster under a new banner at Yan\'an: '+JSON.stringify(a));
ok(a[0].str==60,'lent men fight at full strength under a merchant (str '+a[0].str+')');
await p.evaluate(()=>document.querySelector('[data-ga="buy:yanan:10"]').click());await p.waitForTimeout(300);
a=await p.evaluate(()=>S.armies.map(a=>a.men));ok(a.length==1&&a[0].xbow==10,'10 bought crossbowmen join the banner camped at the gate');
await p.evaluate(()=>{ui.ctx={type:'town',tw:TOWNS.find(t=>t.id=='yanan')};ui.refresh()});await p.waitForTimeout(300);await p.screenshot({path:'/tmp/s/ga-panel-deals.png'});
// banners from garrisons do not use up the home garrison limit
ok(await p.evaluate(()=>{S.party.priv=50;return /raised/.test(ARM.form(20))}),'a home banner can still be raised beside the garrison banner');
// loan ends: 5 die first, the rest go home, the family payment is charged
const r=await p.evaluate(()=>{const a=S.armies.find(a=>a.from=='yanan');a.men.lxbow-=5;const c0=S.coin;const i0=GA.G('yanan').inf;for(let k=0;k<3;k++){S.m++;if(S.m>12){S.m=1;S.y++}bus.emit('month')}return{lx:a.men.lxbow,xb:a.men.xbow,paid:c0-S.coin,loans:GA.loans().length,lent:GA.G('yanan').lent,inf:[i0,GA.G('yanan').inf]}});
ok(r.lx==0&&r.xb==10&&r.loans==0&&r.lent==0,'after three months the loan ends and the lent men leave: '+JSON.stringify(r));
ok(r.paid>=150,'lost men are paid for (150 + wages): '+r.paid);
// march the bought men home and stand down: they join trained troops
const t=await p.evaluate(()=>{const a=S.armies.find(a=>a.from=='yanan');const h=TOWNS.find(t=>t.home);a.x=h.gate[0];a.y=h.gate[1];const tr0=(S.troops||{}).xbow||0;const m=ARM.disband(a.id);return{m,tr:S.troops.xbow-tr0}});
ok(t.tr==10,'standing the banner down at Qingshui adds 10 crossbowmen to trained troops: '+t.m);
// send home early from the army panel
await p.evaluate(()=>{GA.G('yanan').inf=70;ui.ctx={type:'town',tw:TOWNS.find(t=>t.id=='yanan')};ui.refresh();document.querySelector('[data-ga="borrow:yanan:10"]').click()});await p.waitForTimeout(300);
await p.evaluate(()=>{const a=S.armies.find(a=>a.from=='yanan');armyModalTest(a.id)}).catch(()=>{});
const sh=await p.evaluate(()=>{const a=S.armies.find(a=>a.from=='yanan');return GA.act('home:'+a.id)+' | banners left '+S.armies.filter(a=>a.from=='yanan').length+' loans '+GA.loans().length});
ok(/go back to Yan'an/.test(sh)&&/banners left 0 loans 0/.test(sh),'borrowed men can be sent home early: '+sh);
await p.evaluate(()=>{ui.close();ui.ctx=null;ui.tab='realm';ui.refresh()});await sc('ga-realm-map');
// hover tag and save round trip
ok(await p.evaluate(()=>GA.hoverTag('xiongzhou')=='(garrison: cavalry)'.replace(/^/,' ')),'hovering a garrison city names its troops');
ok(errs.length==0,'no page errors');console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0)})();
