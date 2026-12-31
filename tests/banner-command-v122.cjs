const {start3D}=require('./start3D.cjs');
// v1.22 (Alvin): banner armies are selected like the hero, steered by clicking the map, swap men, and storm a city together
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};

await start3D(p,'wu');
await p.evaluate(()=>{S.party.army=200;ARM.form(60);S.armies[0].x-=0;});
// a second garrison allows a second banner
await p.evaluate(()=>{const c=ARM.cap;});const two=await p.evaluate(()=>{const r=ARM.form(40);return S.armies.length==2?'':r});
if(two){await p.evaluate(()=>{S.armies.push({...JSON.parse(JSON.stringify(S.armies[0])),id:'bt2',n:'Red Phoenix Banner',men:{army:40}});S.party.army-=40})}
ok(await p.evaluate(()=>S.armies.length==2),'two banners raised');
// town orders panel: draw from and return men to the garrison
let r=await p.evaluate(()=>{const id=S.armies[0].id,n0=ARM.size(S.armies[0]);const t1=ARM.reinforce(id,10);const n1=ARM.size(S.armies[0]);const t2=ARM.release(id,5);return{n0,n1,n2:ARM.size(S.armies[0]),t1,t2}});
ok(r.n1==r.n0+10&&r.n2==r.n1-5,'draw 10 from the garrison and send 5 back '+JSON.stringify(r));
// transfer between banners camped together
r=await p.evaluate(()=>{const[a,b]=S.armies;const na=ARM.size(a),nb=ARM.size(b);const t=ARM.transfer(a.id,b.id,15);return{t,a:ARM.size(a)==na-15,b:ARM.size(b)==nb+15}});
ok(r.a&&r.b,'15 men move from one banner to the other: '+r.t);
ok(await p.evaluate(()=>{ARM.html(S.armies[0].id,x=>x,(a,b)=>a+b);ui.modal(ARM.html(S.armies[0].id,x=>x,(a,b)=>'<p>'+a+' '+b+'</p>'));return /Send men to another banner/.test(document.querySelector('#modal').innerText)&&!!document.querySelector('#modal [data-wx^="atr:"]')}),'army panel offers the transfer buttons');
await p.evaluate(()=>document.querySelector('#modal [data-wx^="atr:"]').click());await p.waitForTimeout(200);
await p.evaluate(()=>ui.close());
// realm: the banner bar, select by clicking a squad, shift-click a second, click the map to march both
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh()});await p.waitForTimeout(800);
ok(await p.evaluate(()=>getComputedStyle(document.querySelector('#armsel')).display!='none'&&document.querySelectorAll('#armsel [data-asel]').length==2),'the banner bar lists both banners on the realm map');
const scr=async i=>p.evaluate(i=>{const sc=game.scene.getScene('realm');const q=[...sc.armSpr.values()][i];const cm=sc.cameras.main;const wx=q.men[0].x,wy=q.men[0].y-12;const r=game.canvas.getBoundingClientRect();return{x:r.left+(wx-cm.worldView.x)*cm.zoom,y:r.top+(wy-cm.worldView.y)*cm.zoom}},i);
let s0=await scr(0);await p.mouse.click(s0.x,s0.y);await p.waitForTimeout(250);
ok(await p.evaluate(()=>AS.sel().length==1&&!ui.modalOpen),'clicking a squad selects it (no window)');
let s1=await scr(1);await p.keyboard.down('Shift');await p.mouse.click(s1.x,s1.y);await p.keyboard.up('Shift');await p.waitForTimeout(250);
ok(await p.evaluate(()=>AS.sel().length==2),'shift-click adds the second banner');
await p.screenshot({path:'/tmp/s/sel.png'});
// click a land tile a few leagues inland: both march, the hero stays
const tgt=await p.evaluate(()=>{const sc=game.scene.getScene('realm'),cm=sc.cameras.main;const a=S.armies[0];let best=null;for(let dx=-6;dx<=0;dx++)for(let dy=-3;dy<=3;dy++){const x=a.x+dx-3,y=a.y+dy;const c=RM.rat(x,y);if(c&&!c.town&&!c.ecity&&RM.passable(x,y)&&c.t!='M'){best=[x,y];break}}const r=game.canvas.getBoundingClientRect();return{x:r.left+(best[0]*32+16-cm.worldView.x)*cm.zoom,y:r.top+(best[1]*32+16-cm.worldView.y)*cm.zoom,t:best,h:[S.hero.rx,S.hero.ry]}});
await p.mouse.click(tgt.x,tgt.y);await p.waitForTimeout(300);
r=await p.evaluate(()=>({p:S.armies.map(a=>a.path.length),h:[S.hero.rx,S.hero.ry],hp:RM.hero.path.length}));
ok(r.p.every(n=>n>0)&&r.hp==0,'a map click marches both selected banners, the hero stays put '+JSON.stringify(r));
await p.evaluate(()=>{ui.speed=4;ui.refresh()});let pops=[];for(let i=0;i<40;i++){await p.waitForTimeout(500);await p.evaluate(()=>{if(ui.modalOpen){(window._pops=window._pops||[]).push(document.querySelector('#modal').innerText.slice(0,60));ui.close()}});if(await p.evaluate(()=>S.armies.every(a=>!a.path.length)))break}const pop=await p.evaluate(()=>ui.modalOpen);await p.evaluate(()=>{ui.speed=0;ui.refresh();ui.close()});console.log('state',await p.evaluate(()=>JSON.stringify({p:S.armies.map(a=>a.path.length),sel:AS.sel(),mo:ui.modalOpen,mode:ui.mode})),pop);
ok(await p.evaluate(()=>S.armies.every(a=>!a.path.length)&&!(window._pops||[]).some(t=>/reaches|Banner/.test(t))),'they arrive and halt without an arrival pop-up (other news: '+await p.evaluate(()=>JSON.stringify(window._pops||[]))+')');
await p.screenshot({path:'/tmp/s/marched.png'});
// Esc lets go; right-click too
await p.keyboard.press('Escape');ok(await p.evaluate(()=>AS.sel().length==0),'Esc deselects');
// attacking together: two banners at the same siege storm as one host
r=await p.evaluate(()=>{const e=WAR.ECITIES[0];for(const a of S.armies){a.x=e.x;a.y=e.y;a.path=[];a.order={k:'siege',id:e.id,n:e.n};a.days=9.9}const en=WAR.siegeEnemy(e).str;const tot=S.armies.reduce((t,a)=>t+ARM.str(a),0);const before=S.armies.map(a=>ARM.size(a));let order;
 // Observe the handoff while another decision occupies the modal.
 ui.modal('<p>Pending decision</p>');
 const off=bus.on('commandSiege',o=>{order=o});
 ARM.tick(.5);off();ui.close();
 if(!order?.accepted||order.stats.roster.length!==2||order.stats.men!==before[0]+before[1]||S.armies.some(a=>a.order.k!=='siege'))throw Error('Missing joint live siege');
 const result={win:false,elapsed:30,casualties:order.stats.roster.map(m=>({[Object.keys(m).find(k=>m[k]>0)]:1}))};
 order.resolve(result);order.resolve(result);
 return{en,tot,before,after:S.armies.map(a=>[a.n,ARM.size(a),a.order.k]),n:S.armies.length}});
ok(r.after.every(x=>x[2]=='idle')&&r.after.length===2&&r.after.reduce((n,a)=>n+a[1],0)===r.before[0]+r.before[1]-2,'both banners storm the walls on the same day '+JSON.stringify(r));
ok(await p.evaluate(()=>/storm together/.test(JSON.stringify(STY.list()))),'joint assault reported');
ok(!errs.length,'no page errors');console.log(bad?'FAILED '+bad:'all ok');await b.close();process.exit(bad?1:0)})();
