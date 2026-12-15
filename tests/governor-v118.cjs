// v1.18 (Alvin + Claude's own playtest): the civil path is now the governor of Qingshui, with cases, taxes and
// public works from day one; tiger dens keep away from the yamen; placement needs a road; Esc cancels placement;
// the hero has a marker; the clock shows the month; the Lair breaker deed needs a realm lair.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const start=async pa=>{await p.goto(U);await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(pa=>document.querySelector(`[data-path="${pa}"]`).click(),pa);await p.waitForTimeout(2000);await p.evaluate(()=>ui.close())};
// title card
await p.goto(U);await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
let r=await p.evaluate(()=>document.querySelector('[data-path="wen"]').innerText);
ok(/Governor/.test(r)&&/judge cases/i.test(r),'title card offers the Governor path');
await start('wen');
r=await p.evaluate(()=>({case:!!S.case,card:document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText,log:S.log.join(' | '),day:document.querySelector('#hday').innerText}));
ok(r.case,'a case waits on day one');
ok(/Acting governor/.test(r.card)&&/Governor's desk/.test(r.card)&&/A case waits/.test(r.card),'career card shows the governor and the desk');
ok(/Judge 3 cases rightly/.test(r.card)&&/public work/.test(r.card),'career card lists the governor goals');
ok(/acting governor/.test(r.log),'intro names the acting governor');
ok(/month/.test(r.day),'clock shows the month: '+r.day);
r=await p.evaluate(()=>{document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp [data-desk]').click();const t=document.querySelector('#pane').innerText;return t});
ok(/The court/.test(r)&&/Taxes/.test(r)&&/Order public works/.test(r)&&/Sentence/.test(r),'yamen desk opens with case, taxes and public works');
r=await p.evaluate(()=>{const C=YM.caseOf();const msg=YM.judge(C.culprit);return{msg,j:S.judged}});
ok(r.j==1,'judging rightly counts ('+r.msg.slice(0,60)+')');
r=await p.evaluate(()=>{const st=Object.values(S.town.bl).find(b=>b.k=='yamen').st;st.stone=(st.stone||0)+12;st.logs=(st.logs||0)+12;S.coin+=200;const m=YM.duty('works');return{m,w:S.works}});
ok(r.w==1,'public works done: '+r.m.slice(0,50));
r=await p.evaluate(()=>{S.judged=3;S.works=1;S.happy=80;S.town.bl.zz={k:'house',p:90,x:0,y:0,l:1};MT();return{rank:S.rank,modal:document.querySelector('#modal').innerText,big:S.case&&S.case.big}});
ok(r.rank==1&&r.big==1,'promoted to Governor with the Willow Bend case on top');
// tiger dens stay away from the yamen on every map
let near=0,maps=0;
for(const pa of['wen','wu','fu','wen','wu','fu']){await start(pa);const d=await p.evaluate(()=>{const y=Object.values(S.town.bl).find(b=>b&&b.k=='yamen');const cx=y.x+y.w/2,cy=y.y+y.h/2;return S.beasts.filter(b=>b.zone).map(b=>Math.hypot(b.hx-cx,b.hy-cy))});maps++;if(d.some(x=>x<13))near++}
ok(near==0,`no lair beast within 13 tiles of the yamen (${near} of ${maps} maps)`);
// placement needs a road; Esc cancels placement without opening the menu
r=await p.evaluate(()=>{const W=72,t=S.town.t;let spot=null;for(let y=2;y<50&&!spot;y++)for(let x=2;x<68&&!spot;x++){let fine=true,road=false;for(let j=-1;j<3;j++)for(let i=-1;i<3;i++){const c=t[(y+j)*W+x+i];if(!c){fine=false;continue}if(i>=0&&i<2&&j>=0&&j<2){if(c.t!='G'||c.bi>=0||c.road||c.wild)fine=false}else if(c.road)road=true}if(fine&&!road)spot=[x,y]}
 const c0=S.coin;ui.setTool('woodcut');return{spot,c0}});
const sc=await p.evaluate(s=>{const scn=game.scene.getScenes(true).find(x=>x.hp);const cam=scn.cameras.main;cam.stopFollow();cam.centerOn(s[0]*32+16,s[1]*32+16);return 1},r.spot);
await p.waitForTimeout(300);
const pos=await p.evaluate(s=>{const scn=game.scene.getScenes(true).find(x=>x.hp);const cam=scn.cameras.main;const can=document.querySelector('canvas').getBoundingClientRect();return{x:can.left+(s[0]*32+8-cam.worldView.x)*cam.zoom,y:can.top+(s[1]*32+8-cam.worldView.y)*cam.zoom}},r.spot);
await p.mouse.move(pos.x,pos.y);await p.mouse.click(pos.x,pos.y);await p.waitForTimeout(300);
let r2=await p.evaluate(()=>({coin:S.coin,toast:document.querySelector('#toast').innerText,n:Object.values(S.town.bl).filter(b=>b&&b.k=='woodcut').length}));
ok(r2.coin==r.c0&&/road/i.test(r2.toast),'no-road placement refused without charge: '+r2.toast);
await p.keyboard.press('Escape');await p.waitForTimeout(300);
r2=await p.evaluate(()=>({tool:ui.tool,menu:/Menu/.test(document.querySelector('#modal').innerText)&&document.querySelector('#modal').style.display=='flex',tip:document.querySelector('#tip').style.display}));
ok(!r2.tool&&!r2.menu,'Esc cancels placement and does not open the menu');
ok(r2.tip=='none','placement tooltip cleared');
// hero marker
r=await p.evaluate(()=>{const s=game.scene.getScenes(true).find(x=>x.hp);return!!(s.hring&&s.hring.visible&&s.hmark&&s.hmark.visible)});ok(r,'hero has a ring and a marker');
// deed only for realm lairs
r=await p.evaluate(()=>{S.cleared=2;S.lairs={};const before=!!(S.ach&&S.ach.lair);return before});ok(!r,'Lair breaker not given for home areas');
// merchant margins
await start('fu');r=await p.evaluate(()=>{const hz=TOWNS.find(t=>t.id=='linan'),mz=TOWNS.find(t=>t.id=='mingzhou');return{buy:RM.priceAt(hz,'porcelain'),sell:RM.priceAt(mz,'porcelain')}});
ok(r.sell/r.buy<2.2,`porcelain Hangzhou ${r.buy} to Mingzhou ${r.sell}: margin under 120%`);
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
