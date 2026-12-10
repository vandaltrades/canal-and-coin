// v1.03 town life: weather particles, night watchman, quarrel judging, Great Pagoda stages + festival, frame time.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
const U='http://localhost:4173/?land=river';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
const sc=()=>'game.scene.getScene("Town")';
// weather
await p.evaluate(()=>{S.wx={k:'rain',day:Math.floor((S.dayAbs||0)/240)}});await p.waitForTimeout(1500);
console.log('rain:',await p.evaluate(()=>{const t=game.scene.getScene('town');return JSON.stringify({wxK:t.wxK,emit:!!(t.wxE&&Object.keys(t.wxE).length),label:WX.label(),umb:t.life.folk.filter(f=>f.umb&&f.umb.visible).length})}));
await p.evaluate(()=>{S.wx={k:'snow',day:Math.floor((S.dayAbs||0)/240)}});await p.waitForTimeout(800);
console.log('snow:',await p.evaluate(()=>game.scene.getScene('town').wxK));
await p.screenshot({path:'/tmp/tl-snow.png'});
// night watchman
await p.evaluate(()=>{S.wx={k:'clear',day:Math.floor((S.dayAbs||0)/240)};S.dayT=240*.85});await p.waitForTimeout(2500);
console.log('watch:',await p.evaluate(()=>{const t=game.scene.getScene('town');return !!t.life.watch}));
// frame time at night with life running
const ms=await p.evaluate(()=>new Promise(r=>{const g=game,cb=g.loop.callback;let n=0,tot=0;g.loop.callback=function(a,b){const s=performance.now();cb.call(this,a,b);tot+=performance.now()-s;n++};setTimeout(()=>{g.loop.callback=cb;r((tot/n).toFixed(2)+' ms over '+n)},4000)}));
console.log('frame JS:',ms);
// quarrel
console.log('quarrel:',await p.evaluate(()=>{const P=Object.values(S.people).filter(x=>x.home!=null);S.quarrel={k:'pig',t:'A stolen pig',a:P[0].id,b:P[P.length-1].id,since:S.y*12+S.m,until:S.y*12+S.m+2};const c0=S.coin,r0=S.rep.people;const h=QR.html(s=>s);const res=QR.choose(2);return JSON.stringify({hasBtns:(h.match(/data-fx/g)||[]).length,res:res.slice(0,60),cash:c0-S.coin,rep:S.rep.people-r0,active:!!QR.active()})}));
await p.waitForTimeout(300);
// pagoda
console.log('pagoda:',await p.evaluate(()=>{const out=[];const y=Object.values(S.town.bl).find(b=>b.k=='yamen');let spot=null;
 for(let j=4;j<48&&!spot;j++)for(let i=4;i<66&&!spot;i++)if(!dbg.why('pagoda',i,j))spot=[i,j];out.push('spot '+spot);S.coin+=1000;out.push('place '+dbg.place('pagoda',...spot));
 const pg=Object.values(S.town.bl).find(b=>b.k=='pagoda');out.push('second: '+dbg.why('pagoda',spot[0]+5,spot[1]));
 for(let st=0;st<3;st++){pg.site.have={...pg.site.need};pg.site.prog=1;dbg.update(.1);out.push('after '+st+': stage '+pg.stage+' site '+!!pg.site+(pg.site?' need '+JSON.stringify(pg.site.need):''))}
 out.push('festive '+LM.festive()+' landmk '+S.landmk);return out.join(' | ')}));
await p.evaluate(()=>{const pg=Object.values(S.town.bl).find(b=>b.k=='pagoda');const t=game.scene.getScene('town');t.cameras.main.centerOn((pg.x+1.5)*32,(pg.y+1)*32);S.dayT=240*.85});
await p.waitForTimeout(3500);await p.screenshot({path:'/tmp/tl-pagoda.png'});
console.log('tex:',await p.evaluate(()=>{const pg=Object.values(S.town.bl).find(b=>b.k=='pagoda');const t=game.scene.getScene('town');return t.vis[pg.id].img.texture.key+' fw '+!!t.fwE}));
console.log('errors',errs.slice(0,4));await b.close()})();
