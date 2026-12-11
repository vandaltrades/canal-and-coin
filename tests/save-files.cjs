// v1.07: download a save and load it back while travelling, while visiting a city and partway through a local hunt;
// slots keep the save they replaced; the rolling backup restores; the last-save time shows.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1400,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2200);await p.evaluate(()=>ui.close());
const dl=async()=>{await p.evaluate(()=>ui.gameMenu());const [d]=await Promise.all([p.waitForEvent('download'),p.click('#modal [data-export]')]);const f='/tmp/t/'+d.suggestedFilename();await d.saveAs(f);return f};
const load=async f=>{await p.evaluate(()=>{S.coin=1;ui.gameMenu()});const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('#modal [data-import]')]);await fc.setFiles(f);await p.waitForTimeout(2500)};
// 1. travelling on the realm map, partway along a road
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);
await p.evaluate(()=>{const tw=TOWNS.find(t=>t.id=='linan');ui.routeTo('linan')});await p.waitForTimeout(2500);
const t1=await p.evaluate(()=>({rx:S.hero.rx,ry:S.hero.ry,mode:S.hero.mode,coin:S.coin,y:S.y,m:S.m}));let f=await dl();
const meta=JSON.parse(fs.readFileSync(f,'utf8'));ok(meta.game=='canal-and-coin'&&meta.save&&meta.save.town,'download is a full save file: '+f.split('/').pop()+' ('+Math.round(fs.statSync(f).size/1024)+' KB)');
await load(f);const a1=await p.evaluate(()=>({rx:S.hero.rx,ry:S.hero.ry,mode:S.hero.mode,coin:S.coin,scene:game.scene.isActive('realm')}));
ok(a1.rx==t1.rx&&a1.ry==t1.ry&&a1.coin==t1.coin&&a1.scene,`travelling: restored on the road at ${a1.rx},${a1.ry} with ${a1.coin} cash`);
// 2. visiting a city
await p.evaluate(()=>{ui.close();bus.emit('enterCity','mingzhou')});await p.waitForTimeout(2000);
const t2=await p.evaluate(()=>({v:S.visiting,home:dbg.homePop(),here:dbg.pop(),coin:S.coin}));f=await dl();await load(f);
const a2=await p.evaluate(()=>({v:S.visiting,home:dbg.homePop(),here:dbg.pop(),coin:S.coin,scene:game.scene.isActive('town')}));
ok(a2.v=='mingzhou'&&a2.home==t2.home&&a2.scene&&a2.coin==t2.coin,`visiting: restored inside Mingzhou (home ${a2.home}, here ${a2.here})`);
await p.evaluate(()=>{ui.close();bus.emit('leaveTown')});await p.waitForTimeout(1500);await p.evaluate(()=>bus.emit('enterTown'));await p.waitForTimeout(2000);
const back=await p.evaluate(()=>({v:S.visiting||null,pop:dbg.pop()}));ok(!back.v&&back.pop==t2.home,'and walking home afterwards finds the home town intact ('+back.pop+')');
// 3. partway through a local hunt: wound a beast and stand next to it
const t3=await p.evaluate(()=>{ui.close();const L=S.beasts||[];const bz=L.find(x=>x.hp>0);if(!bz)return null;bz.hp=Math.round(bz.hp/2);S.hero.x=bz.x+1;S.hero.y=bz.y;return{id:bz.id,hp:bz.hp,n:L.length}});
if(t3){f=await dl();await load(f);const a3=await p.evaluate(id=>{const bz=(S.beasts||[]).find(x=>x.id==id);return bz&&{hp:bz.hp,n:S.beasts.length}},t3.id);ok(a3&&a3.hp==t3.hp,`mid-hunt: wounded beast keeps ${a3&&a3.hp} hp after loading`)}else console.log('no beasts in this town to hunt');
// 4. slot overwrite backup, undo, rolling backup, last saved shown
const r=await p.evaluate(()=>{ui.close();S.coin=111;ui.gameMenu();document.querySelector('#modal [data-saveslot="1"]').click();S.coin=222;document.querySelector('#modal [data-saveslot="1"]').click();const undo=!!document.querySelector('#modal [data-undoslot="1"]');document.querySelector('#modal [data-undoslot="1"]').click();
 const m=JSON.parse(localStorage.getItem('canalcoin-v2-slot1-meta'));return{undo,coin:m.coin,last:/Last saved: (just now|\d+ seconds ago)/.test(document.querySelector('#modal').innerText),bak:!!document.querySelector('#modal [data-restorebak]'),ver:document.getElementById('ver').textContent}});
ok(r.undo&&r.coin==111,'overwriting a slot keeps the old save; Undo overwrite puts it back');ok(r.last,'menu shows the last save time');ok(r.bak,'a rolling backup is offered');
await p.waitForTimeout(1200);ok(/saved/.test(await p.evaluate(()=>document.getElementById('ver').textContent)),'HUD shows when the game last saved');
// a bad file is refused without touching the game
fs.writeFileSync('/tmp/t/bad.json','{"hello":1}');const c0=await p.evaluate(()=>S.coin);await load('/tmp/t/bad.json');const c1=await p.evaluate(()=>S.coin);ok(c1==1&&!!(await p.evaluate(()=>S.town)),'a bad file is refused and the game keeps running');
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
