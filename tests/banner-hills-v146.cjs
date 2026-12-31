const {start3D}=require('./start3D.cjs');
// v1.46 (Alvin): banner armies attack bandits in the hills; the combined army panel splits, merges and shares out men
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};

await start3D(p,'wu');
await p.evaluate(()=>{S.party.army=400;ARM.form(200)});
ok(await p.evaluate(()=>S.armies.length==1&&ARM.size(S.armies[0])==200),'a banner of 200 is raised');
// split, then the panel
let r=await p.evaluate(()=>{const a=S.armies[0];const t=ARM.split(a.id,80);return{t,n:S.armies.length,s:S.armies.map(ARM.size)}});
ok(r.n==2&&r.s[0]==120&&r.s[1]==80,'split off 80 men as a second banner '+JSON.stringify(r));
ok(await p.evaluate(()=>/garrison/.test(ARM.form(20))||S.armies.length==3),'a split banner does not block raising (cap counts only raised banners)');
await p.evaluate(()=>{while(S.armies.length>2){const x=S.armies.pop();for(const k in x.men)S.party[k]=(S.party[k]||0)+x.men[k]}});
await p.evaluate(()=>{const {orgModal}=window;});
await p.evaluate(()=>{ui.asel=S.armies.map(a=>a.id);document.querySelector('#armsel')});
// open the combined panel through the bar on the realm map
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh();ui.asel=S.armies.map(a=>a.id)});await p.waitForTimeout(800);
ok(await p.evaluate(()=>!!document.querySelector('#armsel [data-asx="org"]')),'the banner bar has a split / merge button');
await p.evaluate(()=>document.querySelector('#armsel [data-asx="org"]').click());await p.waitForTimeout(300);
ok(await p.evaluate(()=>/Combined army: 2 banners, 200 men/.test(document.querySelector('#modal').innerText)),'combined army panel opens');
await p.screenshot({path:'/tmp/s/org.png'});
await p.evaluate(()=>document.querySelector('#modal [data-wx^="abal:"]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.armies.map(ARM.size).join()=='100,100'),'even out the men: '+await p.evaluate(()=>S.armies.map(ARM.size).join()));
await p.evaluate(()=>{const a=S.armies[0];document.getElementById('amvn-'+a.id).value=30;document.querySelector(`#modal [data-wx="amv:${a.id}"]`).click()});await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.armies.map(ARM.size).join()=='70,130'),'move 30 men from one to the other: '+await p.evaluate(()=>S.armies.map(ARM.size).join()));
await p.evaluate(()=>document.querySelector('#modal [data-wx^="asplit:"]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.armies.length==3&&/3 banners, 200 men/.test(document.querySelector('#modal').innerText)),'split half from the panel: '+await p.evaluate(()=>S.armies.map(ARM.size).join()));
await p.evaluate(()=>document.querySelector('#modal [data-wx^="amerge:"]').click());await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.armies.length==1&&ARM.size(S.armies[0])==200),'merge all back into one: '+await p.evaluate(()=>S.armies.map(ARM.size).join()));
await p.evaluate(()=>ui.close());
// gather: two banners apart
r=await p.evaluate(()=>{const a=S.armies[0];ARM.split(a.id,60);const b=S.armies[1];let best=null;for(let d=3;d<8&&!best;d++)for(const[dx,dy]of[[d,0],[-d,0],[0,d],[0,-d]]){const c=RM.rat(a.x+dx,a.y+dy);if(c&&RM.passable(a.x+dx,a.y+dy)&&!c.town&&c.t!='M'){best=[a.x+dx,a.y+dy];break}}b.x=best[0];b.y=best[1];const t=ARM.gather(a.id,[a.id,b.id]);return{t,len:b.path.length}});
ok(r.len>0,'gather marches the far banner to the other: '+r.t);
await p.evaluate(()=>{const[a,b]=S.armies;b.x=a.x;b.y=a.y;b.path=[];b.order={k:'idle'};ARM.merge(a.id,[b.id])});
// attack a bandit lair: moveTo on the lair tile, then days pass
r=await p.evaluate(()=>{const a=S.armies[0];const L=LAIRS.find(l=>l.id=='band1');const t=ARM.moveTo(a.id,L.x,L.y);return{t,k:a.order.k,len:a.path.length,intent:(ui.asel=[a.id],AS.intent(L.x,L.y))}});
ok(r.k=='lair'&&r.len>0,'clicking a bandit lair orders an attack '+JSON.stringify(r));
ok(/Attack Bandit fort/.test(r.intent),'hover label says Attack');
await p.evaluate(()=>{S.party.army+=0;});
r=await p.evaluate(()=>{
 const c0=S.coin;let order;
 ui.modal('<p>Pending decision</p>');
 const off=bus.on('commandField',o=>{order=o});
 for(let i=0;i<200&&!order;i++)ARM.tick(1);
 off();ui.close();
 if(!order?.accepted||order.stats.k!=='bandit'||S.lairs?.band1||S.coin!==c0)throw Error('Expected a pending field command');
 const result={win:true,casualties:order.stats.roster.map(()=>({}))};
 order.resolve(result);const paid=S.coin;order.resolve(result);
 if(S.coin!==paid)throw Error('Duplicate spoils');
 return{cl:!!(S.lairs||{}).band1,coin:S.coin-c0,men:ARM.size(S.armies[0]),maps:TR.maps().length}});
ok(r.cl&&r.coin>=400,'the banner storms and clears the bandit fort, spoils paid '+JSON.stringify(r));
// two banners at one lair attack together
r=await p.evaluate(()=>{const a=S.armies[0];ARM.split(a.id,100);const[x,y]=[a.x,a.y];const L=LAIRS.find(l=>l.id=='tiger2');for(const b of S.armies)ARM.order(b.id,'go','tiger2');S.armies[1].path.push(...Array(0));let story='';const P0=0;for(let i=0;i<200&&!(S.lairs||{}).tiger2;i++)ARM.tick(1);const s=STY.list()[0];return{cl:!!S.lairs.tiger2,txt:s?(s.html||'').slice(0,300):''}});
ok(r.cl&&/attack together/.test(r.txt),'two banners clear a den together: '+r.txt.replace(/<[^>]+>/g,' ').slice(0,160));
// the army panel lists lairs to attack
ok(await p.evaluate(()=>{ui.modal(ARM.html(S.armies[0].id,x=>x,(a,b)=>'<p>'+a+' '+b+'</p>'));return /Clear the hills/.test(document.querySelector('#modal').innerText)&&!!document.querySelector('#modal [data-wx$=":liangshan"]')}),'orders panel offers Clear the hills with Attack buttons');
await p.screenshot({path:'/tmp/s/orders.png'});await p.evaluate(()=>ui.close());
// threatened patron hamlet: a banner camping there drives the bandits off
r=await p.evaluate(()=>{const h=RL.places().find(p=>p.k=='hamlet');S.rpl=S.rpl||{};S.rpl[h.id]={pat:1,threat:S.m||1};const a=S.armies[0];ARM.moveTo(a.id,h.x,h.y);for(let i=0;i<300&&a.path.length;i++)ARM.tick(1);ARM.tick(1);return{th:S.rpl[h.id].threat,at:[a.x,a.y],h:[h.x,h.y]}});
ok(!r.th,'a banner camping at a threatened hamlet drives the bandits off '+JSON.stringify(r));
// losing: a tiny banner against Liangshan
r=await p.evaluate(()=>{const a=S.armies[0];ARM.split(a.id,ARM.size(a)-4);const L=LAIRS.find(l=>l.id=='liangshan');a.x=L.x;a.y=L.y+1;a.path=[];a.order={k:'lair',id:'liangshan',n:L.n};a.days=0;let order;ui.modal('<p>Busy</p>');const off=bus.on('commandField',o=>{order=o});ARM.raid(a);off();ui.close();if(!order?.accepted)throw Error('No command');order.resolve({win:false,casualties:[{}]});return{res:a.order.k,cl:!!S.lairs.liangshan}});
ok(r.res=='idle'&&!r.cl,'a beaten attack leaves the lair standing');
ok(!errs.length,'no page errors '+errs.join('|'));
console.log(bad?`${bad} FAILED`:'ALL OK');await b.close();process.exit(bad?1:0)})();
