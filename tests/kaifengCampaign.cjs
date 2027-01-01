// Regression fixtures for the two siege dates, cart unloading and the
// southern court. Run with node tests/kaifengCampaign.cjs <game URL>.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await b.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(180000);
  await page.goto(process.argv[2]||'http://localhost:5173/');
  await page.locator('[data-path=fu]').click();
  await page.waitForFunction(()=>window.game?.scene.isActive('realm')&&window.S?.hero);
  console.log(await page.evaluate(()=>{
   ui.close();ui.speed=0;
   const check=(ok,txt)=>{if(!ok)throw Error(txt)};
   const capital=TOWNS.find(t=>t.id==='kaifeng'),south=TOWNS.find(t=>t.id==='linan');
   const stock=dbg.total('books'),load=dbg.freeStorage('books')+1;
   S.cargo.books=load;
   check(RM.load('books',false,load)&&dbg.total('books')===stock&&S.cargo.books===load,'partial unload duplicated books');
   S.y=1126;S.m=0;S.mt=0;
   const east=JH.live().find(h=>h.id==='east');
   check(east.sg==='kaifeng'&&east.men===18000,'first siege');
   S.y++;S.party.merc=400;
   const attack=JK.counterattack(true);
   check(attack.stats.foe===33500&&attack.stats.men===406,'both route armies and player party');
   check(!S.restored&&!capital.jin,'preview committed a result');
   const hosts=JH.live().filter(h=>h.sg==='kaifeng'&&h.side==='jin');
   JH.settleKaifeng(hosts,25871,false);
   check(JK.counterattack(true).stats.foe===25871,'host casualties not conserved');
   JK.fall(['kaifeng']);
   S.y=1130;S.m=5;S.linan=1;JK.applyFallen();
   const checkThrone=()=>document.querySelectorAll('[data-act=throne]').length;
   ui.show({type:'town',tw:capital});
   check(!checkThrone()&&document.querySelector('[data-a=recapture]'),'occupied capital');
   check(JK.counterattack(false).stats.foe===JH.garrison('kaifeng'),'postwar garrison');
   ui.show({type:'town',tw:south});
   check(checkThrone()===3,'court did not move south');
   check(!document.querySelector('[data-act=throne]:enabled'),'unearned victory');
   S.rank=3;S.towns=TOWNS.flatMap((t,i)=>t.own?[i]:[]).slice(0,3);
   for(const [path,method] of [['fu','cash'],['wen','inf'],['wu','tr']]){
    S.path=path;S.emperor=0;S.coin=36000;S.inf=108;
    ui.show({type:'town',tw:south});
    const action=document.querySelector('[data-act=throne][data-m='+method+']');
    check(action&&!action.disabled,path+' locked');
    action.click();check(S.emperor,path+' accession');
    const cash=S.coin;
    RM.throne('cash');check(S.coin===cash,'duplicate charge');ui.close()
   }
   S.fallen=[];S.linan=0;JK.applyFallen();
   check(!capital.jin&&!capital.act.includes('recapture')&&south.n==='Hangzhou','stale map flags');
   return 'PASS both siege dates, surviving hosts, storage, relocation and three accession controls'
  }));
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
