// v1.44 (Alvin): with a garrison, soldiers guard the gates; only a grey brick (stone) wall gets sentries on top.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
const start=async path=>{await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(k=>document.querySelector('[data-path="'+k+'"]').click(),path);await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>{ui.close&&ui.close()})};
const setPop=n=>p.evaluate(n=>{const H=Object.values(S.town.bl).filter(b=>b.k=='house');H.forEach(h=>h.p=Math.ceil(n/H.length));const t=game.scene.getScene('town');t.wallT=0},n);
const look=()=>p.evaluate(()=>{const t=game.scene.getScene('town'),L=t.wallGuards||[];return{tier:dbg.wallPlan().t,gar:dbg.count('garrison'),gate:L.filter(o=>o.k=='gate').length,top:L.filter(o=>o.k!='gate').length,gates:dbg.wallPlan().items.filter(i=>i.k=='gate').length+dbg.wallPlan().sides.length,tex:L.every(o=>t.textures.exists(o.img.texture.key)&&o.img.texture.key!='__MISSING')}});
// soldier path: starts with a garrison
await start('wu');
await setPop(120);await p.waitForTimeout(2200);let r=await look();console.log(JSON.stringify(r));
ok(r.tier==1&&r.gar>=1&&r.gate==r.gates*2&&r.gate>0,'palisade with a garrison: two guards per gate');ok(r.top==0,'palisade: nobody on top of the wall');
await setPop(300);await p.waitForTimeout(2200);r=await look();console.log(JSON.stringify(r));ok(r.tier==2&&r.top==0&&r.gate>0,'rammed earth: gate guards only');
await setPop(700);await p.waitForTimeout(2200);r=await look();console.log(JSON.stringify(r));ok(r.tier==3&&r.top>0&&r.top<=8*r.gar,'stone wall: sentries on top, at most 8 per garrison ('+r.top+')');ok(r.tex,'all guard frames exist');
// sentries move
const xy=()=>p.evaluate(()=>game.scene.getScene('town').wallGuards.filter(o=>o.k=='h'||o.k=='v').map(o=>Math.round(o.img.x)+','+Math.round(o.img.y)).join(' '));
const a=await xy();await p.waitForTimeout(3000);const c=await xy();ok(a!=c,'sentries pace the wall walk');
// screenshot at a gate
await p.evaluate(()=>{const g=dbg.wallPlan().items.find(i=>i.k=='gate');const t=game.scene.getScene('town');t.cameras.main.stopFollow();t.cameras.main.centerOn(g.x*32+16,g.y*32-20);t.cameras.main.setZoom(2)});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/wg-gate.png'});
await p.evaluate(()=>{const it=dbg.wallPlan().items.find(i=>i.k=='h');const t=game.scene.getScene('town');t.cameras.main.centerOn(it.x*32+16,it.y*32);t.cameras.main.setZoom(1.5)});await p.waitForTimeout(800);await p.screenshot({path:'/tmp/wg-wall.png'});
// merchant: no garrison, no guards even with a stone wall
await start('fu');await setPop(700);await p.waitForTimeout(2200);r=await look();console.log(JSON.stringify(r));ok(r.gar==0&&r.gate==0&&r.top==0,'no garrison: no guards');
console.log('errors',errs.slice(0,4));if(errs.length)bad++;console.log(bad?'FAILED '+bad:'ALL OK');await b.close();process.exit(bad?1:0)})();
