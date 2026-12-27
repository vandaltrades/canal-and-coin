// v1.45: the Governor's personal grade (9..1) is separate from his five appointments; dress follows the grade
// (Yuanfeng 1078: green 9-7, scarlet 6-5, purple 4-1); old saves get a grade from their appointment; townsfolk,
// the Governor and the Soldier walk with the supplied figures, feet stepping in turn.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const start=async pa=>{await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(pa=>document.querySelector(`[data-path="${pa}"]`).click(),pa);await p.waitForTimeout(3500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});await p.waitForTimeout(500)};
await start('wen');
let r=await p.evaluate(()=>({g:GRADE.grade(),d:GRADE.dress(),fig:GRADE.figure(),key:document.querySelector('#hud')&&1}));
ok(r.g==9&&r.d=='green'&&r.fig==0,'new Governor: grade 9, green robe ('+JSON.stringify(r)+')');
r=await p.evaluate(()=>{ui.tab='hero';ui.open&&ui.open('hero');ui.refresh();const t=document.body.textContent;return{has:/Personal grade 9/.test(t)&&/wooden tablet/.test(t)&&/Appointment: Acting governor/.test(t)}});
ok(r.has,'hero panel shows grade, dress and appointment separately');
// an old save: no grade, third appointment
r=await p.evaluate(()=>{delete S.grade;S.rank=2;return{g:GRADE.grade(),d:GRADE.dress(),fig:GRADE.figure()}});
ok(r.g==6&&r.d=='scarlet'&&r.fig==3,'old save at Circuit intendant migrates to grade 6, scarlet ('+JSON.stringify(r)+')');
// merit review at the new year
r=await p.evaluate(()=>{S.rank=0;S.grade=9;S.dressGrant=null;S.meritY={judged:0,works:0};S.judged=4;S.happy=70;S.rep.court=50;S.m=11;MT();const a=S.grade;
 S.judged=6;S.m=11;MT();const b2=S.grade;S.judged=10;S.m=11;MT();return{a,b2,c:S.grade,m:S.m}});
ok(r.a==8&&r.b2==8&&r.c==8,'yearly merit review raises grade 9 to 8, capped at 8 as Acting governor ('+JSON.stringify(r)+')');
r=await p.evaluate(()=>{S.rep.court=72;S.judged=14;S.m=11;MT();return{grant:S.dressGrant,d:GRADE.dress(),g:S.grade,fig:GRADE.figure()}});
ok(r.grant=='scarlet'&&r.d=='scarlet'&&r.g==8&&r.fig==3,'court favour grants the scarlet robe apart from the grade ('+JSON.stringify(r)+')');
// promotion raises the grade to the appointment's floor, and the save keeps it
r=await p.evaluate(()=>{delete S.dressGrant;GRADE.promoted();S.rank=3;GRADE.promoted();autoSave();return{g:S.grade}});
await p.reload();await p.waitForTimeout(2500);
r=await p.evaluate(()=>{return{g:JSON.parse(localStorage.getItem('canalcoin-v2')).grade}});
ok(r.g==4,'promotion to Vice minister sets grade 4 and it is saved ('+r.g+')');
// sprites: the hero and townsfolk use the supplied figures; down steps lift a foot
await start('wen');
r=await p.evaluate(()=>{const T=game.textures,px=k=>{const c=T.get(k).getSourceImage(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n};
 const diff=(a,b2)=>{const A=T.get(a).getSourceImage().getContext('2d').getImageData(0,0,32,50).data,B=T.get(b2).getSourceImage().getContext('2d').getImageData(0,0,32,50).data;let n=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-B[i])+Math.abs(A[i+3]-B[i+3])>40)n++;return n};
 const keys=['hero_wen0','hero_wen4','hero_wen8','hero_wu0','folk0','folk3','hero_fu','porter0'];const o={};for(const k of keys)o[k]=[px('c_'+k+'_downi'),diff('c_'+k+'_down1','c_'+k+'_down3'),diff('c_'+k+'_downi','c_'+k+'_up1')];
 return o});
for(const k in r)ok(r[k][0]>250&&r[k][1]>3,k+': drawn ('+r[k][0]+' px) and its feet step in turn ('+r[k][1]+' px differ)');
r=await p.evaluate(()=>{const keys=game.textures.getTextureKeys().filter(k=>/^c_v\d+_downi$/.test(k));return{n:keys.length}});
ok(r.n>0,'residents have walking textures ('+r.n+')');
await start('wu');
ok(errs.length==0,'no page errors '+errs.slice(0,3).join(' | '));
await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
