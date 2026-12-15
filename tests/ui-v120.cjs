// v1.20 interface overhaul (outside design review): grouped top bar, grouped tabs, folding panel, one tracked
// objective, contextual tips that respect where you are, the realm cargo row stays inside the panel, and the
// merchant opening (Gu Wenhui's credit, the Mingzhou shortage, Shen Wen, settling up at home).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};const errs=[];
for(const [W,H] of [[1440,900],[960,600]]){const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>errs.push(e.message));
 const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
 await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForSelector('[data-fx="mo:self"]',{timeout:8000});
 if(W==1440){const t=await p.evaluate(()=>document.querySelector('#modal .card').innerText);ok(/Gu Wenhui/.test(t)&&/Mingzhou/.test(t)&&/Hire a carter/.test(t),'opening names the creditor, the Mingzhou shortage and three ways to deliver')}
 await p.evaluate(()=>document.querySelector('[data-fx="mo:self"]').click());await p.evaluate(()=>ui.close());await p.waitForTimeout(800);
 const top=await p.evaluate(()=>{const g=[...document.querySelectorAll('#top .grp')].filter(e=>e.offsetWidth);const R=g.map(e=>e.getBoundingClientRect());const hdr=document.querySelector('#top').getBoundingClientRect();const btn=document.querySelector('#top .tgrp').getBoundingClientRect();
  let ov=0;for(let i=1;i<R.length;i++)if(R[i].left<R[i-1].right)ov++;for(const e of document.querySelectorAll('#top .gv'))if(e.scrollWidth>e.clientWidth+1)ov++;return{n:g.length,ov,fit:R.every(r=>r.bottom<=hdr.bottom&&r.right<=btn.left+1),labels:[...document.querySelectorAll('#top .grp em')].map(e=>e.textContent)}});
 ok(top.n>=3&&!top.ov&&top.fit,`${W}x${H}: top bar groups do not overlap or run under the buttons `+JSON.stringify(top));
 if(W==1440)ok(top.labels.join()=='Treasury,Population,Economy,Authority','four groups: '+top.labels.join());
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('.tabs [data-g] span:not(.badge)')].map(e=>e.textContent).join());ok(tabs=='Character,Settlement,Realm,Records','tabs grouped: '+tabs);
 const obj=await p.evaluate(()=>{const o=document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp');return{k:o.querySelectorAll('.obj-k').length,secs:o.querySelectorAll('.obj-sec').length,more:!!o.querySelector('[data-obj="more"]'),t:o.innerText}});
 ok(obj.k==1&&obj.secs==0&&obj.more&&/Order for Mingzhou/.test(obj.t),'one tracked objective (the order), the rest folded');
 const obj2=await p.evaluate(()=>{document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp [data-obj="more"]').click();const n=document.querySelectorAll((ui.objOpen=1,ui.refresh(),'')+'#opp .obj-sec').length;document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp [data-obj="track"][data-k="career"]').click();return{n,t:document.querySelector((ui.objOpen=1,ui.refresh(),'')+'#opp').innerText.slice(0,80),track:S.track}});
 ok(obj2.n>=2&&obj2.track=='career'&&/Career/.test(obj2.t),'secondaries expand and any can be tracked: '+obj2.t.split('\n').slice(0,2).join(' | '));
 await p.evaluate(()=>{S.track=null;ui.refresh()});
 const homeTip=await p.evaluate(()=>document.querySelector('#hints').innerText);ok(/Welcome to Qingshui/.test(homeTip),'home tip shows in Qingshui');
 await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);
 const rl=await p.evaluate(()=>({tip:document.querySelector('#hints').style.display=='none'?'':document.querySelector('#hints').innerText,fold:document.body.classList.contains('nopanel'),view:document.querySelector('#view').getBoundingClientRect().width/innerWidth}));
 ok(!/Qingshui|Build/.test(rl.tip)&&/On the road/.test(rl.tip),'on the road: no Qingshui tips, a road tip instead ('+rl.tip.split('\n')[0]+')');
 ok(rl.fold&&rl.view>=.9,`panel folds on the road: world gets ${Math.round(rl.view*100)}% of the width`);
 const cg=await p.evaluate(()=>{document.querySelector('.tabs [data-g="set"]').click();S.cargo={game:20,porcelain:10,silk:5};ui.tab='here';ui.refresh();const pane=document.querySelector('#pane'),r=pane.getBoundingClientRect();return{open:!document.body.classList.contains('nopanel'),ok:[...pane.querySelectorAll('.row')].every(e=>e.getBoundingClientRect().right<=r.right+1),over:pane.scrollWidth<=pane.clientWidth+1}});
 ok(cg.open&&cg.ok&&cg.over,'a group button opens the folded panel, and the cargo rows stay inside it');
 const clk=await p.evaluate(()=>{const h=document.querySelector('#hud .hd').getBoundingClientRect();return{h:Math.round(h.height),w:Math.round(h.width)}});ok(clk.h<=34,'compact clock: '+JSON.stringify(clk));
 if(W==1440){// the rest of the opening
  await p.evaluate(()=>{const t=TOWNS.find(t=>t.id=='mingzhou');S.hero.rx=t.x;S.hero.ry=t.y;ui.close()});await p.waitForSelector('[data-fx="ms:bow"]',{timeout:5000});
  ok(true,'Shen Wen meets you in Mingzhou');await p.evaluate(()=>{document.querySelector('[data-fx="ms:bow"]').click();ui.close();RM.trade(TOWNS.find(t=>t.id=='mingzhou'),'game',false,20);ui.close()});
  await p.evaluate(()=>bus.emit('enterTown'));await p.waitForTimeout(2500);const bk=await p.evaluate(()=>({t:document.querySelector('#modal .card').innerText,o:S.open}));
  ok(/Home again/.test(bk.t)&&/Competition/.test(bk.t)&&bk.o.back&&bk.o.debt==0,'home again: Gu is paid and the Shen answer with competition');}
 await p.close()}
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
