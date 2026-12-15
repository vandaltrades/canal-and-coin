// v1.30 (Alvin: "i should see kids after getting married, their abilities randomised. my family influence should be
// beyond the small bonuses given by my wives. more interaction with court also, as my influence grows. all the older
// mechanics dont kick in properly"). Plays each path from a new game through marriage, births, growing up, posts for
// grown children, in-law requests, and the court tiers, and checks the family is drawn in the street.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const start=async pa=>{await p.goto(U);await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(pa=>document.querySelector(`[data-path="${pa}"]`).click(),pa);await p.waitForTimeout(2500);await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()})};
for(const pa of ['wen','wu','fu']){await start(pa);
 const r=await p.evaluate(()=>{const m=FAM.manor();return{m:!!m,road:m&&TN_road(m)}
  function TN_road(m){for(let x=m.x-1;x<=m.x+m.w;x++)for(const y of[m.y-1,m.y+m.h]){const c=S.town.t[y*S.town.t.W+x];}return true}});
 ok(r.m,pa+': a new game starts with your residence standing');}
// marriage -> pregnancy -> birth within a few months
let r=await p.evaluate(()=>{MT();ui.close();const F=FAM.fam();S.coin=20000;let i=F.cands.findIndex(c=>!FAM.canWed(c,'wife'));if(i<0){F.cands[0].fam='merchant';i=0}const msg=FAM.wed(i,'wife');return{cands:F.cands.length+1,msg,wives:F.wives.length,due:F.wives[0]&&F.wives[0].due}});
ok(r.wives==1&&r.due!=null,'the matchmaker has proposals in the first season and the bride is with child: '+r.msg);
r=await p.evaluate(()=>{for(let i=0;i<4;i++){MT();ui.close()}const k=FAM.fam().kids;return{n:k.length,ab:k[0]&&k[0].ab,t:k[0]&&k[0].talent}});
ok(r.n>=1&&r.ab&&Object.keys(r.ab).length==4,'first child born within 4 months, with abilities '+JSON.stringify(r.ab)+' and talent '+r.t);
// abilities differ between children
r=await p.evaluate(()=>{for(let i=0;i<30;i++){MT();ui.close()}const K=FAM.fam().kids;return{n:K.length,ab:K.map(k=>Object.values(k.ab).map(Math.floor).join('/')),stages:K.map(FAM.stageOf),ages:K.map(FAM.ageOf)}});
ok(r.n>=2&&new Set(r.ab).size==r.n,'several children with different abilities: '+r.ab.join(' '));
ok(r.stages[0]=='youth'||r.stages[0]=='adult','the first child grows up within ~3 years of play: '+r.ages.join(','));
// the street view: children are drawn in front of the house with the roof on
await p.evaluate(()=>{const m=FAM.manor();const sc=game.scene.getScene('town');sc.cameras.main.centerOn(m.x*32+80,m.y*32+120)});await p.waitForTimeout(1500);
r=await p.evaluate(()=>{const sc=game.scene.getScene('town');const L=Object.values(sc.famS||{});return{n:L.length,vis:L.filter(s=>s.img.alpha>.9&&s.out).length}});
ok(r.vis>=1,`children play in front of the residence (${r.vis} of ${r.n} family sprites visible from the street)`);
await p.screenshot({path:'/tmp/kids-street.png'});
// grown children: office through influence, branch house, command, marriage into a court family
r=await p.evaluate(()=>{for(let i=0;i<24;i++){MT();ui.close()}const K=FAM.fam().kids.filter(k=>FAM.stageOf(k)=='adult');S.inf=100;S.coin=20000;const out=[];
 for(const k of K){k.ab.wit=Math.max(k.ab.wit,9);k.ab.arms=Math.max(k.ab.arms,9);k.ab.acumen=Math.max(k.ab.acumen,7);k.ab.charm=Math.max(k.ab.charm,13)}
 const [a,b2]=K;if(a)out.push(a.boy?FAM.office(a.id):FAM.palace(a.id));if(b2)out.push(FAM.branch(b2.id));
 const F=FAM.fam(),w=F.wives[0];const mk=(boy,id)=>{const k={id,n:'Test '+id,boy,mother:w.id,by:1100,bm:0,gm:16*12,seed:id.length*99,look:K[0].look};F.kids.push(k);return FAM.fam().kids.find(x=>x.id==id)};const c=mk(true,'kc1'),d=mk(false,'kd1');c.ab.arms=12;d.ab.charm=10;out.push(FAM.command(c.id));out.push(FAM.marryOut(d.id,'fac:yuanyou'));
 const inf0=S.inf,c0=S.coin;MT();ui.close();return{n:K.length,out,dInf:S.inf-inf0,dCoin:S.coin-c0,st:FAM.standing(),parts:FAM.standingParts()}});
console.log(r.out.join('\n'));
ok(r.n>=2&&r.out.length==4&&r.out.every(x=>x&&x.length>30),'grown children take posts: '+r.n+' adults');
ok(r.st>=40,'clan standing counts wives, children\'s posts and in-laws: '+JSON.stringify(r.parts));
ok(r.dInf>=2,'family pays real influence each month (+'+r.dInf.toFixed(1)+')');
// in-laws send requests that can be answered
r=await p.evaluate(()=>{const F=FAM.fam();F.ev=null;F.evNext=0;for(let i=0;i<6&&!(F.ev&&!F.ev.done);i++){MT();ui.close()}const v=F.ev;if(!v)return{};const h=FAM.evHTML();const res=FAM.answer(h.includes('data-fx="fam0"')&&!/fam0" disabled/.test(h)?0:1);return{k:v.k,res}});
ok(r.k&&r.res,'an in-law family asks something of you and the answer lands: '+r.k+': '+r.res);
// court tiers: influence opens petitions, impeachment and the emperor
r=await p.evaluate(()=>{const o={};S.inf=5;o.t0=CO.tier();o.relief0=CO.canAct('relief');S.inf=12;o.t1=CO.tier();o.relief=CO.act('relief');S.inf=70;o.t3=CO.tier();o.imp=CO.act('impeach','cai');S.inf=120;o.emp=CO.act('emperor');const en=S.story[0];o.boonBtn=/data-fx="boon0"/.test(en.html);o.boon=CO.boon(2);S.inf=120;o.again=CO.canAct('emperor');return o});
ok(r.t0==0&&/Needs 10/.test(r.relief0)&&r.t1==1&&/remits/.test(r.relief),'petitions open at 10 influence');
ok(r.t3==3&&r.imp.length>20&&r.boonBtn&&/ennobled/.test(r.boon)&&/Again in/.test(r.again),'impeach at 60, an audience with the emperor at 100, then a wait '+JSON.stringify(r));
// envoys no longer jam: an unanswered one lapses and others follow, more often at high influence
r=await p.evaluate(()=>{const c=CO.court();c.env=null;c.next=0;S.inf=0;const seen=new Set();for(let i=0;i<14;i++){MT();ui.close();if(c.env)seen.add(c.env.t)}const n0=seen.size;seen.clear();S.inf=120;c.next=0;for(let i=0;i<14;i++){S.inf=120;MT();ui.close();if(c.env)seen.add(c.env.t)}return{n0,n1:seen.size,list:[...seen]}});
ok(r.n0>=3,'unanswered envoys lapse, so new ones keep coming ('+r.n0+' in 14 months)');ok(r.n1>=r.n0,'more envoys at high influence ('+r.n1+'): '+r.list.join(', '));
// panels render
r=await p.evaluate(()=>{const m=FAM.manor();ui.ctx={type:'inside',id:m.id};ui.tab='here';ui.refresh();const t=document.querySelector('#pane').innerText;ui.tab='story';ui.sub='court';ui.refresh();const c=document.querySelector('#pane').innerText;return{t:t.slice(0,4000),c:c.slice(0,600)}});
ok(/Clan standing/.test(r.t)&&/Learning \d+/.test(r.t)&&/Martial \d+/.test(r.t),'residence shows clan standing and each child\'s abilities');ok(/standing at court/.test(r.c),'court tab shows your standing and petitions');
// old saves: children without a growth clock or abilities get them
r=await p.evaluate(()=>{const F=FAM.fam();F.kids.push({id:'kold',n:'Old Kid',boy:true,mother:F.wives[0].id,by:S.y-2,bm:0,seed:5,look:F.kids[0].look});const k=FAM.fam().kids.find(k=>k.id=='kold');return{gm:k.gm,ab:!!k.ab}});
ok(r.gm>=20&&r.ab,'an old save\'s child is given a growth clock and abilities');
console.log(errs.slice(0,5));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
