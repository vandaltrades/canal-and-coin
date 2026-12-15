// v1.31 (Alvin): Jin armies mass and march on Kaifeng and other towns with the timeline; Song court armies muster and
// fight them on the map; your banners join in; retaken Song cities go back to the court or stay yours.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh()});
const setM=(y,m)=>p.evaluate(([y,m])=>{S.y=y;S.m=m;S.mt=0;delete S.jh},[y,m]);
ok(await p.evaluate(()=>JH.live().length==0),'1120: no armies on the map yet');
await setM(1125,3);let r=await p.evaluate(()=>JH.live().map(h=>[h.id,h.doing,h.str]));
ok(r.some(x=>x[0]=='east'&&x[1]=='mass')&&r.some(x=>x[0]=='west'&&x[1]=='mass'),'spring 1125: both Jin route armies are gathering '+JSON.stringify(r));
const s1=r.find(x=>x[0]=='east')[2];await setM(1125,8);const s2=await p.evaluate(()=>JH.live().find(h=>h.id=='east').str);ok(s2>s1,'they grow month by month ('+s1+' -> '+s2+')');
ok(await p.evaluate(()=>JH.live().some(h=>h.id=='hebei')),'the Song Hebei Army musters at Daming');
await p.evaluate(()=>{S.y=1125;S.m=10;S.mt=80;delete S.jh});r=await p.evaluate(()=>{const e=JH.live().find(h=>h.id=='east');return{d:e.doing,x:e.x,y:e.y}});
ok(r.d=='march','tenth month 1125: the Eastern Route Army is on the march '+JSON.stringify(r));
await setM(1126,0);r=await p.evaluate(()=>{const e=JH.live().find(h=>h.id=='east');return e&&{d:e.doing,sg:e.sg}});ok(r&&r.d=='siege'&&r.sg=='kaifeng','first month 1126: Wolibu besieges Kaifeng '+JSON.stringify(r));
// on the map
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2500);await p.evaluate(()=>{ui.close();ui.speed=0;ui.refresh();delete S.jh});await p.waitForTimeout(600);
r=await p.evaluate(()=>{const sc=game.scene.getScene('realm');return sc.hostSpr?[...sc.hostSpr.keys()]:[]});ok(r.includes('east'),'hosts are drawn on the realm map: '+r.join(','));
await p.evaluate(()=>bus.emit('findHost','east'));await p.waitForTimeout(900);await p.screenshot({path:'/tmp/s/kaifeng-siege.png'});
// a Song army fights a Jin host when they meet
r=await p.evaluate(()=>{S.y=1125;S.m=10;S.mt=0;delete S.jh;const n0=S.story.length;let md=99;for(let k=0;k<64;k++){S.mt=k*5;if(k>=32){S.m=11;S.mt=(k-32)*5}const L=JH.live(),g=L.find(h=>h.id=='hebei'),e=L.find(h=>h.id=='east');if(g&&e)md=Math.min(md,Math.hypot(g.x-e.x,g.y-e.y));JH.tick(.1);if(S.story.length>n0)break}return{d:md.toFixed(1),t:(S.story[0]||{}).title,n:S.story.length-n0}});
ok(r.n>=1&&/Song/.test(r.t),'the Hebei Army and the Jin clash when they meet '+JSON.stringify(r));
await p.evaluate(()=>ui.close());
// your banner joins a battle with a Jin host and can break it; history then turns
r=await p.evaluate(()=>{delete S.jh;S.y=1125;S.m=11;S.mt=0;S.party.army=900;ARM.form(900);const a=S.armies[S.armies.length-1];a.xp=15;const e=JH.live().find(h=>h.id=='east');a.x=Math.round(e.x);a.y=Math.round(e.y);a.path=[];let won=false;for(let i=0;i<8&&!JH.broken('east');i++){S.jh.east&&(S.jh.east.cool=0);JH.tick(.1)}return{broken:JH.broken('east'),str:ARM.str(a),es:e.str}});
ok(r.broken,'a strong banner breaks the Eastern Route Army in the field '+JSON.stringify(r));
r=await p.evaluate(()=>{ui.close();S.jk=S.jk||{};for(const k of['sea','fangla','tongguan','yanjing','buyback','liao','invade','abdicate'])S.jk[k]=1;S.y=1126;S.m=0;JK.monthly();return{t:S.story[0].title+': '+S.story[0].html.replace(/<[^>]+>/g,' ').slice(0,160),f:S.fallen||[]}});
ok(/History turns/.test(r.t),'with Wolibu broken, the first siege of Kaifeng never happens: '+r.t.slice(0,80));
await p.evaluate(()=>ui.close());
// retaking a fallen Song city: offer to the court or keep
r=await p.evaluate(()=>{JK.fall(['luoyang']);const tw=TOWNS.find(t=>t.id=='luoyang');const a=S.armies[S.armies.length-1];a.x=tw.gate?tw.gate[0]:tw.x;a.y=tw.gate?tw.gate[1]:tw.y+1;a.path=[];a.order={k:'retake',id:'luoyang',n:tw.n};a.days=9.9;ARM.tick(.5);return{jin:!!tw.jin,pend:(S.retaken||{}).luoyang,m:S.story[0].html.replace(/<[^>]+>/g,' ').slice(0,300)}});
ok(!r.jin&&r.pend=='pending'&&/Whose city/.test(r.m),'the banner retakes Luoyang and you are asked whose city it is '+JSON.stringify(r));
r=await p.evaluate(()=>{const n0=S.towns.length;ui.modal(S.story[0].html);document.querySelector('#modal [data-fx^="rt_keep"]').click();return{n:S.towns.length-n0,st:S.retaken.luoyang}});
ok(r.n==1&&r.st=='kept','keeping it puts Luoyang under your influence');
r=await p.evaluate(()=>{ui.close();JK.fall(['daming']);const tw=TOWNS.find(t=>t.id=='daming');const a=S.armies[S.armies.length-1];a.order={k:'retake',id:'daming',n:tw.n};a.x=tw.gate?tw.gate[0]:tw.x;a.y=tw.gate?tw.gate[1]:tw.y+1;a.days=9.9;const c0=S.rep.court;ARM.tick(.5);ui.modal(S.story[0].html);const b=document.querySelector('#modal [data-fx^="rt_court"]');if(b)b.click();return{st:(S.retaken||{}).daming,dc:S.rep.court-c0}});
ok(r.st=='court'&&r.dc>0,'offering Daming back raises your court standing '+JSON.stringify(r));
ok(await p.evaluate(()=>{ui.tab='realm';ui.refresh();return /Jin armies|Banner armies/.test(document.querySelector('#pane').innerText)}),'the realm panel lists the armies');
ok(!errs.length,'no page errors');console.log(bad?'FAILED '+bad:'all ok');await b.close();process.exit(bad?1:0)})();
