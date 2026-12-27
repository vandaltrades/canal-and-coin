const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
await p.evaluate(()=>{S.party.army=60;ARM.form(40)});await p.waitForTimeout(800);
// town: the camp is drawn and clicking its flag opens the orders
const tw=await p.evaluate(()=>{const sc=game.scene.getScene('town');const q=sc.camps&&[...sc.camps.values()][0];if(!q)return null;const cm=sc.cameras.main;const wx=q.flag.x+6,wy=q.flag.y-20;cm.stopFollow();cm.centerOn(wx,wy);return{wx,wy}});
ok(!!tw,'the banner army camps in town');await p.waitForTimeout(300);
let sp=await p.evaluate(({wx,wy})=>{const sc=game.scene.getScene('town');const cm=sc.cameras.main;const r=game.canvas.getBoundingClientRect();return{x:r.left+(wx-cm.worldView.x)*cm.zoom,y:r.top+(wy-cm.worldView.y)*cm.zoom}},tw);
await p.mouse.move(sp.x,sp.y);await p.waitForTimeout(150);await p.screenshot({path:'/tmp/s/town2.png'});await p.mouse.down();await p.mouse.up();await p.waitForTimeout(400);
ok(await p.evaluate(()=>ui.modalOpen&&/Black Tiger Banner/.test(document.querySelector('#modal').innerText)),'clicking the camp in town opens its orders');
await p.evaluate(()=>ui.close());
// realm tab lists it
await p.evaluate(()=>{ui.tab='realm';ui.refresh()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('#pane [data-army]')),'realm tab lists the banner army with an Orders button');
await p.evaluate(()=>document.querySelector('#pane [data-army]').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>ui.modalOpen&&/March on/.test(document.querySelector('#modal').innerText)),'Orders button opens the army panel');await p.evaluate(()=>ui.close());
// realm: visible while paused, beside the hero, clickable
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh()});await p.waitForTimeout(600);
const rq=await p.evaluate(()=>{const sc=game.scene.getScene('realm');const q=sc.armSpr&&[...sc.armSpr.values()][0];if(!q)return null;const cm=sc.cameras.main;const wx=q.men[0].x,wy=q.men[0].y-12;const r=game.canvas.getBoundingClientRect();return{x:r.left+(wx-cm.worldView.x)*cm.zoom,y:r.top+(wy-cm.worldView.y)*cm.zoom,vis:q.men[0].visible,hx:sc.heroC.x,ax:q.men[0].x}});
ok(rq&&rq.vis,'the army is drawn on the realm map while paused');ok(rq&&Math.abs(rq.hx-rq.ax)>40,'it stands beside the hero, not under him: '+JSON.stringify(rq));
await p.mouse.move(rq.x,rq.y);await p.waitForTimeout(150);await p.screenshot({path:'/tmp/s/realm2.png'});await p.mouse.down();await p.mouse.up();await p.waitForTimeout(400);
ok(await p.evaluate(()=>AS.sel().length==1),'the first click selects the squad');await p.mouse.down();await p.mouse.up();await p.waitForTimeout(400);
ok(await p.evaluate(()=>ui.modalOpen&&/Black Tiger Banner/.test(document.querySelector('#modal').innerText)),'a second click on the selected squad opens its orders');
// order it away and it marches as a squad
await p.evaluate(()=>{const b=document.querySelector('#modal [data-wx^="ago:"]');b.click()});await p.evaluate(()=>{ui.speed=4;ui.refresh()});await p.waitForTimeout(4000);
const st=await p.evaluate(()=>JSON.stringify({a:S.armies.map(a=>[a.x,a.y,a.path.length,a.order]),mo:ui.modalOpen,m:(document.querySelector('#modal')||{}).innerText.slice(0,200)}));ok(await p.evaluate(()=>S.armies[0].path.length>0||S.armies[0].x!=93||S.armies[0].y!=58),'ordered army marches '+st);
await p.evaluate(()=>{ui.speed=0;ui.refresh();document.querySelector('[data-army-find]')||(ui.tab='realm',ui.refresh());document.querySelector('#pane [data-army-find]').click()});await p.waitForTimeout(900);
await p.screenshot({path:'/tmp/s/realm3.png'});
ok(!errs.length,'no page errors');console.log(bad?'FAILED '+bad:'all ok');await b.close();process.exit(bad?1:0)})();
