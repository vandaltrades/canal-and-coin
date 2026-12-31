const {start3D,waitTown}=require('./start3D.cjs');
// Verify the live 3D districts, walkable approaches, court, market and save.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};

await start3D(p,'fu');
ok(await p.evaluate(()=>CAPX.cult()==''&&CAPX.season(0)==0&&!CAPX.snow()),'home town keeps its own season and no snow');
async function enter(id){
 await p.evaluate(()=>{ui.close();bus.emit('leaveTown')});
 await p.waitForFunction(()=>game.scene.isActive('realm'));
 await p.evaluate(id=>{ui.close();bus.emit('enterCity',id)},id);
 await waitTown(p);await p.evaluate(()=>ui.close())
}
async function survey(){
 return p.evaluate(()=>{
  const sc=game.scene.getScene('town'),t=S.town;
  const gates=t.ramparts.filter(g=>g.gate&&g.to),lots=sc.venues;
  const open=(x,z)=>!!sc.pathTo(x,z);
  return {id:S.visiting,season:CAPX.season(0),snow:CAPX.snow(),culture:CAPX.cult(),
   venueCount:lots.length,market:lots.some(v=>v.room===3),wards:t.wards.length,
   unreachable:lots.filter(v=>!open(Math.floor(v.px/32),Math.floor(v.py/32))).map(v=>v.name),
   blocked:gates.filter(g=>[-1,0,1].some(j=>!open(g.to[0]+(g.vertical?j:0),g.to[1]+(g.vertical?0:j)))).map(g=>g.name),
   gates:gates.length,court:!!sc.courtDoor&&open(...t.court),
   solid:t.t.some(c=>c.capb),people:sc.townView.models().length}
 })
}
for(const [id,culture] of [['kaifeng','kaifeng'],['yanjing','liao'],['dongjing','jin']]){
 await enter(id);
 await p.waitForFunction(()=>game.scene.getScene('town').venues?.length&&game.scene.getScene('town').townView.models().length);
 const x=await survey();console.log(x);
 ok(x.id===id&&x.culture===culture&&x.season===(id==='kaifeng'?0:2)&&!!x.snow===(id==='dongjing'),id+' regional appearance');
 ok(x.wards>0&&x.market&&x.solid&&x.people>0&&!x.unreachable.length,id+' staffed wards and accessible shops');
 ok(x.gates>0&&!x.blocked.length&&x.court,id+' both sides of the gates and court door');
 await p.evaluate(()=>game.scene.getScene('town').courtDoor.emit('pointerdown'));
 await p.waitForFunction(()=>game.scene.isActive('court')&&!game.scene.getScene('court').cameras.main.visible);
 await p.evaluate(()=>game.scene.getScene('court').leave());await waitTown(p)
}
const before=await survey();
await p.reload();await p.locator('[data-continue]').click({timeout:90000});await waitTown(p);
const after=await survey();
ok(after.id==='dongjing'&&after.venueCount===before.venueCount&&after.wards===before.wards&&!after.unreachable.length,'Jin city retained on reload');
await enter('linan');
ok(await p.evaluate(()=>S.visiting==='linan'&&!CAPX.cult()&&!CAPX.snow()&&CAPX.season(0)===0),'Lin’an retains its local look');
ok(errs.length==0,'no page errors');
console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0)})();
