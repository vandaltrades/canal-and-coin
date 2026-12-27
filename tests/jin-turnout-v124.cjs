// v1.24 (Alvin): when the Jin attack, the martial school, escort agency, yamen and garrison send ALL their men out,
// and school drill sergeants posted to the army count as men who can march under a banner.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
await p.evaluate(()=>{S.coin=9999;let wg=null;for(let y=4;y<50&&!wg;y++)for(let x=4;x<66&&!wg;x++){const c=dbg.at(x,y+4);if(!c||!c.road||dbg.why('wuguan',x,y))continue;const r=dbg.place('wuguan',x,y);if(!r||typeof r=='object'){wg=Object.values(S.town.bl).find(b=>b.k=='wuguan');delete wg.site;wg.prog=0}}
 S.wuguan={style:'fist',disc:5,lvl:1,champ:{n:'Old Wolf Gu',sk:2},wins:0,losses:0,spons:1,post:{escort:1,army:4,merc:1},pol:'ready',tr:0};MA.grads();
 S.party.yamen=30;S.party.biaoju=12;S.party.army=0;S.party.merc=0});
// drill sergeants count for a banner
let r=await p.evaluate(()=>({sp:ARM.spare(),dr:MA.drillers().length}));
ok(r.dr==4&&r.sp==34,'4 drill sergeants posted to the army are men who can march (spare '+r.sp+', yamen 30 + 4 sergeants)');
await p.evaluate(()=>{const g=S.town&&Object.values(S.town.bl).find(b=>b.k=='garrison');ui.show({type:'building',id:g?g.id:null})});
r=await p.evaluate(()=>{const t=ARM.form(34);const a=S.armies[0];return{t,disc:a.men.disc,ids:(a.discs||[]).length,roles:MA.grads().map(g=>g.role).join(',')}});
ok(r.disc==4&&r.ids==4&&(r.roles.match(/banner/g)||[]).length==4,'raising a banner takes the 4 sergeants by name: '+r.roles);
ok(await p.evaluate(()=>{ui.modal(ARM.html(S.armies[0].id,x=>x,(a,b)=>'<p>'+a+' '+b+'</p>'));const t=document.querySelector('#modal').innerText;ui.close();return /School drill sergeants\s*4/.test(t)}),'the banner panel lists 4 school drill sergeants');
r=await p.evaluate(()=>{const id=S.armies[0].id;const t=ARM.disband(id);return{t,roles:MA.grads().map(g=>g.role).join(','),y:S.party.yamen}});
ok((r.roles.match(/army/g)||[]).length==4&&r.y==30,'standing the banner down sends them back to the army post: '+r.roles);
// raise it again for the Jin test, with 20 men
await p.evaluate(()=>ARM.form(20));
// what the Jin face when you are away: the turnout adds banners at home, the school and its trainees
r=await p.evaluate(()=>({to:GAME.turnout(),home:ARM.homeStr(),tr:MA.trainees(),grads:MA.homeGrads().length}));
ok(r.to>=r.home&&r.home>0&&r.tr==5,'defence against the Jin counts the banner at home and the school '+JSON.stringify(r));
// the Jin storm Qingshui in person: everyone turns out
const pre=await p.evaluate(()=>({y:S.party.yamen,e:S.party.biaoju,g:MA.homeGrads().length,a:ARM.size(S.armies[0])}));
await p.evaluate(()=>{ui.speed=1;ui.refresh();bus.emit('raidTown',{k:'jin',str:400,n:'The Jin storm Qingshui'})});await p.waitForTimeout(900);
r=await p.evaluate(()=>{const R=game.scene.getScene('town').raid;if(!R)return null;const D=R.units.filter(u=>u.side==1);const by={};for(const u of D){const k=(u.pool||'other').replace(/^ban:.*/,'banner');by[k]=(by[k]||0)+(u.per||1)}return{by,figs:D.length,log:(S.log||[]).slice(-3).map(l=>l.t||l).join(' | ')}});
ok(r&&r.by.yamen==pre.y&&r.by.biaoju==pre.e&&r.by.disc==pre.g&&r.by.trainee==5&&r.by.banner==pre.a,'yamen, escorts, the school, its trainees and the banner all turn out: '+JSON.stringify(r&&r.by));
await p.screenshot({path:'/tmp/s/turnout.png'});
// losses fall on the right people
r=await p.evaluate(()=>{const R=game.scene.getScene('town').raid;const g0=MA.homeGrads().length,a0=ARM.size(S.armies[0]),t0=S.wuguan.disc;R.lose('disc',1);R.lose('ban:'+S.armies[0].id,5);R.lose('trainee',1);return{g:g0-MA.homeGrads().length,a:a0-ARM.size(S.armies[0]),t:t0-S.wuguan.disc}});
ok(r.g==1&&r.a==5&&r.t==1,'a fallen graduate, 5 banner men and a trainee are lost '+JSON.stringify(r));
// a banner that loses its sergeants buries them by name
r=await p.evaluate(()=>{ARM.disband(S.armies[0].id);S.party.army=10;const t=ARM.form(ARM.spare());const a=S.armies[0];if(!a)return{t,sp:ARM.spare(),vis:S.visiting};const n0=MA.grads().length;const dd=(a.discs||[]).length;ARM.loseMen(a.id,ARM.size(a));return{n:n0-MA.grads().length,dd,arm:S.armies.length}});
ok(r.dd>=1&&r.n==r.dd&&r.arm==0,'a banner wiped out takes its named sergeants with it '+JSON.stringify(r));
ok(!errs.length,'no page errors');console.log(bad?'FAILED '+bad:'all ok');await b.close();process.exit(bad?1:0)})();
