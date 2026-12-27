// v1.17 itch.io launch blockers (Alvin, Dec 12): at 960x600 cash is readable, the side panel hides and shows, a full-screen
// button exists; the soldier's tiger-den lead has a Road button that reaches the lair fight, the lair is named and ringed on the
// realm map, and a Back to Qingshui button walks the party home into the town.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
const cash=await p.evaluate(()=>{const c=document.querySelector('#top .gc.cash'),r=c.getBoundingClientRect(),top=document.getElementById('top').getBoundingClientRect();return{t:c.innerText,w:r.width,in:r.right<=top.right&&r.left>=0}});
ok(/\d/.test(cash.t)&&cash.w>40&&cash.in,`cash chip readable at 960x600: "${cash.t}" (${Math.round(cash.w)}px)`);
const ov=await p.evaluate(()=>{const kids=[...document.querySelectorAll('#top > *')].filter(e=>e.offsetParent);const R=kids.map(e=>e.getBoundingClientRect());let o=0;for(let i=1;i<R.length;i++)if(R[i].left<R[i-1].right-1&&R[i].top<R[i-1].bottom-1)o++;return{o,h:document.getElementById('top').offsetHeight}});
ok(!ov.o&&ov.h<60,'header fits on one row without overlaps ('+ov.h+'px)');
// v1.33: the panel starts folded until opened; open it first, as a player would
await p.evaluate(()=>{if(document.body.classList.contains('nopanel'))window.togglePanel()});await p.waitForTimeout(400);
const aw=await p.evaluate(()=>document.querySelector('aside').offsetWidth);ok(aw<=300,'side panel is narrower at 960 wide ('+aw+'px)');
const hid=await p.evaluate(async()=>{document.getElementById('panelBtn').click();await new Promise(r=>setTimeout(r,900));const r={hidden:document.querySelector('aside').offsetWidth<70,game:game.scale.width,view:document.getElementById('view').clientWidth};document.getElementById('panelBtn').click();await new Promise(r=>setTimeout(r,900));r.back=document.querySelector('aside').offsetWidth>200;r.game2=game.scale.width;return r});
ok(hid.hidden&&hid.game==hid.view&&hid.back&&hid.game2<hid.game,'panel button folds the panel to a slim rail (v1.20), the map fills the space, and it comes back '+JSON.stringify(hid));
ok(await p.evaluate(()=>{const f=document.getElementById('fsBtn');return !!f&&getComputedStyle(f).display!='none'}),'full-screen button is in the header');
// soldier: the tiger den lead
const lead=await p.evaluate(()=>{const b=document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp [data-lair]');return b&&{id:b.dataset.lair,li:b.closest('li').innerText}});ok(lead&&lead.id=='tiger1','career card lead has a Road button: '+(lead&&lead.li));
await p.evaluate(()=>document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp [data-lair]').click());await p.waitForTimeout(1500);
await p.waitForFunction(()=>game.scene.getScene('realm').ring?.visible,null,{timeout:4000}).catch(()=>{});
const rt=await p.evaluate(()=>({mode:ui.mode,goal:RM.hero.goal,ring:game.scene.getScene('realm').ring.visible,label:document.querySelector('.mtag.next')?.textContent}));
ok(rt.mode=='realm'&&rt.goal&&rt.goal.want=='lair'&&rt.goal.n=='Tiger den of the Tianmu hills','clicking it leaves town and sets the road to the tiger den');
ok(rt.ring&&/^Tiger den/.test(rt.label),'tiger den is named on the realm map ("'+rt.label+'") with a ring marker');
let fight=false;for(let i=0;i<60&&!fight;i++){await p.waitForTimeout(500);fight=await p.evaluate(()=>ui.modalOpen&&/How do you go in\?/.test(document.querySelector('#modal').innerText))}
ok(fight,'walking there opens the lair battle choice');
const won=await p.evaluate(async()=>{const b=document.querySelector('#modal [data-fx], #modal button.btn');const bs=[...document.querySelectorAll('#modal button')].map(b=>b.innerText).slice(0,6);return bs});console.log('  battle buttons:',won.join(' | '));
// back home
await p.evaluate(()=>{ui.close()});await p.waitForTimeout(500);const hb=await p.evaluate(()=>({top:document.getElementById('modeBtn').innerText,pane:!!document.querySelector('#pane [data-gohome]')}));
ok(hb.top=='Back to Qingshui'&&hb.pane,'top button and the road panel both offer Back to Qingshui');
await p.evaluate(()=>document.querySelector('#pane [data-gohome]').click());let home=false;for(let i=0;i<80&&!home;i++){await p.waitForTimeout(500);home=await p.evaluate(()=>{if(ui.modalOpen&&!/How do you go in/.test(document.querySelector('#modal').innerText))ui.close();if(RM.hero.held&&!ui.modalOpen)RM.resume();return ui.mode=='town'&&!S.visiting})}
ok(home,'Back to Qingshui walks home and enters the town');
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);const nh=await p.evaluate(()=>{ui.refresh();return document.getElementById('modeBtn').innerText});ok(nh=='Enter Qingshui','just outside the gate the top button reads Enter Qingshui');
await p.evaluate(()=>document.getElementById('modeBtn').click());await p.waitForTimeout(1500);ok(await p.evaluate(()=>ui.mode=='town'),'and one click goes in');
await p.screenshot({path:'/tmp/t/embed-end.png'});console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
