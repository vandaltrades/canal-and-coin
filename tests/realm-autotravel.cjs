// v1.16 (Alvin's second playtest): auto-travel must reach the town, never stop silently, explain a stop and let you
// continue, walk to the nearest bank when you click water, and the clock must move while you travel.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
await p.evaluate(()=>{window.TL=[];const t=ui.toast;ui.toast=function(m){TL.push(m);return t.apply(this,arguments)};ui.close()});
// run until arrival in the realm panel, closing windows and pressing Continue when the route is held
async function travel(dest,maxS=40){const t0=await p.evaluate(()=>S.dayT);let held=0,silent=0;
 for(let i=0;i<maxS*4;i++){await p.waitForTimeout(250);const st=await p.evaluate(()=>({pl:RM.hero.path.length,goal:!!RM.hero.goal,held:RM.hero.held,mo:ui.modalOpen,bar:(document.querySelector('#route')||{}).innerText||'',town:(RM.heroTown()||{}).id,mode:ui.mode}));
  if(st.mo){await p.evaluate(()=>{const c=document.querySelector('#modal [data-close]');if(c)c.click();else ui.close()});continue}
  if(!st.pl&&st.town==dest&&!st.goal)return{ok:1,held,silent,dt:await p.evaluate(t0=>S.dayT!=t0,t0)};
  if(!st.pl&&st.held){held++;if(!/Continue/.test(st.bar))return{ok:0,why:'held without a Continue bar: '+st.bar};await p.evaluate(()=>document.querySelector('#route [data-rt="go"]').click())}
  else if(!st.pl&&!st.held&&st.mode=='realm'){silent++;if(silent>16)return{ok:0,why:"stopped silently"}}}
 return{ok:0,why:'timeout'}}
await p.evaluate(()=>ui.routeTo('mingzhou'));let r=await travel('mingzhou');ok(r.ok,'Show the road to Mingzhou arrives at Mingzhou '+JSON.stringify(r));
ok(await p.evaluate(()=>TL.some(t=>/arrive at Mingzhou/.test(t))),'arrival is announced');
// a quiet lead and a cleared lair on the way no longer stop the hero
const set=await p.evaluate(()=>{const tw=TOWNS.find(t=>t.id=='linan');const path=RM.realmPath([S.hero.rx,S.hero.ry],[tw.x,tw.y+1]);const mid=path[Math.floor(path.length/2)];S.leads=S.leads||[];S.leads.push({kind:'und',und:9999,q:'x',x:mid[0],y:mid[1],id:99999,exp:1e9,title:'quiet'});return path.length});
await p.evaluate(()=>{S.encT=0;ui.routeTo('linan')});r=await travel('linan');ok(r.ok,'Show the road to Hangzhou arrives past a quiet lead '+JSON.stringify(r));
ok(r.dt,'the clock hour moved while travelling');
// a fight on the road holds the route and Continue takes you on
await p.evaluate(()=>{const tw=TOWNS.find(t=>t.id=='mingzhou');RM.travelTo(tw.x,tw.y+1,'town','Mingzhou')});await p.waitForTimeout(400);
await p.evaluate(()=>{RM.hero.path=[];RM.afterStop.call(null)});
const hold=await p.evaluate(()=>{RM.hero.path=[];ui.modal('<h2>Bandits</h2><button data-close>ok</button>');RM.afterStop();return RM.hero.held});ok(hold==1,'a stop that opens a window holds the route');
await p.evaluate(()=>ui.close());await p.waitForTimeout(400);ok(/Continue/.test(await p.evaluate(()=>document.querySelector('#route').innerText)),'route bar offers Continue');
r=await travel('mingzhou');ok(r.ok,'Continue reaches Mingzhou '+JSON.stringify(r));
// clicking water walks to the nearest bank and says why
const w=await p.evaluate(()=>{let best=null;for(let y=0;y<82;y++)for(let x=0;x<100;x++){const c=RM.rat(x,y);if(c&&(c.t=='R')&&!c.road){const d=Math.hypot(x-S.hero.rx,y-S.hero.ry);if(!best||d<best[0])best=[d,x,y]}}const r=RM.travelTo(best[1],best[2],null,'');return{err:r.err,note:r.note,len:r.path&&r.path.length,at:[best[1],best[2]]}});
ok(!w.err&&/bridge|Water/i.test(w.note)&&w.len>=0,'clicking a river walks to the nearest bank: '+JSON.stringify(w));
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
