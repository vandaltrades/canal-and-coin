// v2.00 the 3D version as the game: new lives open in 3D, roofs open over the hero, the realm map names its places and
// stays 3D when you zoom out, battles keep their figures apart, and the soldier's opening runs from the gate and back.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};const errs=[];
const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/',w=ms=>p.waitForTimeout(ms);
const open=async path=>{await p.goto(U);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForFunction(()=>window.ui&&ui.has3d&&document.querySelector('.title [data-path]'),null,{timeout:40000});await p.evaluate(k=>document.querySelector(`[data-path="${k}"]`).click(),path);await w(1800)};
const in3d=()=>p.evaluate(()=>[...document.querySelectorAll('#view canvas')].some(c=>c!==game.canvas&&c.offsetParent&&c.width>100));
for(const path of ['fu','wen','wu']){await open(path);for(let i=0;i<20&&!(await in3d()&&await p.evaluate(()=>!document.querySelector('#veil3d')));i++)await w(300);ok(await in3d()&&await p.evaluate(()=>ui.mode==='town'&&!document.querySelector('#veil3d')),`a new ${path} game opens in 3D Qingshui`)}

// the soldier's opening
await p.waitForFunction(()=>ui.modalOpen&&document.querySelector('[data-fx="mw:march"]'),null,{timeout:8000}).catch(()=>{});
let t=await p.evaluate(()=>document.querySelector('#modal .card').innerText);ok(/Old Fang/.test(t)&&/Tianmu/.test(t)&&/March today/.test(t),'the soldier opening names the man, the beast and three ways to go');
const s0=await p.evaluate(()=>GAME.strength());await p.evaluate(()=>document.querySelector('[data-fx="mw:hunters"]').click());
ok(await p.evaluate(s=>GAME.strength()>=s+10&&S.party.merc===4,s0),'hired hunters add their strength');

// a roof opens over the hero
await p.evaluate(()=>ui.close());for(const k of ['teahouse','yamen']){const same=await p.evaluate(k=>{const B=dbg.blds().find(b=>b.k===k),sc=game.scene.getScene('town');sc.hp.x=(B.x+B.w/2)*32;sc.hp.y=(B.y+B.h/2+.6)*32;return B.id},k);await w(1200);
 ok(await p.evaluate(id=>game.scene.getScene('town').inside?.id===id&&[...document.querySelectorAll('#view button')].some(b=>b.textContent==='Room view'&&b.offsetParent),same),`inside the ${k} the room is shown`)}

// the road button leads to the marked den
await p.evaluate(()=>{const b=document.createElement('button');b.dataset.lair='tiger1';document.body.append(b);b.click();b.remove()});await p.waitForFunction(()=>ui.mode==='realm'&&RM.hero.goal,null,{timeout:8000}).catch(()=>{});
ok(await p.evaluate(()=>ui.mode==='realm'&&RM.hero.goal?.n==='Tiger den of the Tianmu hills'),'the den button sets the route');
await p.evaluate(()=>{ui.speed=0;RM.cancelRoute()});await w(600);
const tags=await p.evaluate(()=>[...document.querySelectorAll('.mtag')].map(b=>b.textContent));ok(await in3d()&&tags.includes('Qingshui')&&tags.includes('Mingzhou'),'the 3D realm names its towns: '+tags.slice(0,5).join(', '));
await p.evaluate(()=>{for(let i=0;i<12;i++)ui.setZoom(ui.zoom*.8)});await w(900);ok(await in3d(),'zooming all the way out stays in 3D');
ok(await p.evaluate(()=>!!document.querySelector('.mtag.next')),'the target den is marked');
await p.evaluate(()=>ui.atlas());await w(500);ok(!await in3d(),'the Atlas button opens the flat map');await p.evaluate(()=>ui.setZoom(1.75));await w(900);ok(await in3d(),'zooming in returns to 3D');

// a battle: figures keep their distance, and winning at the den counts before the promotion is announced
await p.evaluate(()=>{S.party.yamen=20;S.party.biaoju=15;bus.emit('lair',LAIRS.find(l=>l.id==='band1'))});await w(200);
await p.evaluate(()=>{S.party.yamen=20;S.party.biaoju=15;document.querySelector('[data-b="fight:scout"]').click()});
await p.waitForFunction(()=>window.__btl&&__btl.phase==='melee'&&__btl.t>2,null,{timeout:30000}).catch(()=>{});
const near=await p.evaluate(()=>{const A=__btl.U.filter(u=>!['dead','gone','flee'].includes(u.st));let close=0;for(const a of A)if(A.some(b=>b!==a&&Math.hypot(b.x-a.x,b.y-a.y)<9))close++;return{n:A.length,close}});ok(near.n>10&&near.close<=near.n*.12,`the lines stay readable (${near.close} of ${near.n} figures crowded)`);
await p.evaluate(()=>{document.querySelector('#btl-skip').click();ui.close();ui.queue=[]});
await p.evaluate(()=>{S.party.yamen=200;S.wins=0;S.rank=0;bus.emit('lair',LAIRS.find(l=>l.id==='tiger1'))});await w(200);
for(let i=0;i<8&&!await p.evaluate(()=>S.lairs.tiger1);i++){await p.evaluate(()=>{ui.close();S.party.yamen=200;bus.emit('lair',LAIRS.find(l=>l.id==='tiger1'));document.querySelector('[data-b="fight:scout"]').click();document.querySelector('#btl-skip').click()});await w(200)}
ok(await p.evaluate(()=>!!S.lairs.tiger1&&S.commission?.lair!=='tiger1'),'the promotion does not order you to clear the den you just cleared');
await p.evaluate(()=>{ui.queue=[];ui.close();bus.emit('enterTown')});for(let i=0;i<14;i++){await w(500);const m=await p.evaluate(()=>ui.modalOpen?document.querySelector('#modal .card').innerText:'');if(/skin at the gate/i.test(m))break;if(m)await p.evaluate(()=>ui.close())}
t=await p.evaluate(()=>document.querySelector('#modal .card').innerText);ok(/skin at the gate/i.test(t)&&/Black Pine Pass/.test(t)&&await p.evaluate(()=>S.wo.back===1),'home again: Old Fang, and the next enemy is named');

// graphics choice
await p.evaluate(()=>{ui.close();ui.gameMenu();document.querySelector('[data-gfx="fast"]').click()});ok(await p.evaluate(()=>localStorage.getItem('cc-gfx')==='fast'),'fast graphics can be chosen in the menu');await p.evaluate(()=>ui.close());await w(700);ok(await in3d(),'fast graphics still draw the 3D town');
ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
await b.close();process.exit(bad?1:0)})();
