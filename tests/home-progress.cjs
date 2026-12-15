// v1.07: visiting a big city must not count its people or buildings toward ranks, deeds, goals or the marriage terms.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
for(const path of['wen','fu','wu']){
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(pa=>document.querySelector(`[data-path="${pa}"]`).click(),path);await p.waitForTimeout(2000);
await p.evaluate(()=>{bus.emit('leaveTown')});await p.waitForTimeout(800);
await p.evaluate(()=>{bus.emit('enterCity','mingzhou')});await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const here=dbg.pop(),home=dbg.homePop();S.ach={};S.goals={};S.coin=9000;S.traded=0;S.rank=0;S.happy=80;
 S.exam={passed:1};MT();return{visiting:S.visiting,here,home,ach:Object.keys(S.ach),marry:RV.MARRY.find(m=>m[0]=='Household')[2](),rank:S.rank,card:(document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp')||{}).innerText||''}});
console.log(path,JSON.stringify(r));
ok(r.visiting=='mingzhou'&&r.here>r.home,`${path}: in Mingzhou (${r.here} people) while home has ${r.home}`);
ok(!r.ach.some(a=>/pop|build10|tile3/.test(a)),`${path}: no housing or population deeds from the visited city (${r.ach.join(',')})`);
ok(!r.marry,`${path}: marriage household requirement not met by the visited city`);
ok(r.rank==0,`${path}: no promotion from the visited city's people`);
}
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
