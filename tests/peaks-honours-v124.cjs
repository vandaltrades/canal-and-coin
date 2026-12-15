// v1.24 (Alvin): armies and the hero climb mountains, just slower; companies that win battles are promoted and get stronger
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close()});
// peaks: find a sheer-peak tile next to open land
let r=await p.evaluate(()=>{let pk=null;for(let y=5;y<100&&!pk;y++)for(let x=5;x<130&&!pk;x++){const c=RM.rat(x,y);if(c&&c.t=='M'&&!c.realm){const n=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[x+dx,y+dy]).find(([a,b])=>{const o=RM.rat(a,b);return o&&o.t!='M'&&RM.passable(a,b)});if(n)pk={x,y,n}}}
 if(!pk)return null;return{pk,pass:RM.passable(pk.x,pk.y),cost:RM.dayCost(pk.x,pk.y),plain:RM.dayCost(pk.n[0],pk.n[1]),path:!!RM.realmPath(pk.n,[pk.x,pk.y]),why:RM.blockedWhy(pk.x,pk.y)}});
ok(r&&r.pass&&r.path&&!r.why,'the hero can walk onto a mountain peak '+JSON.stringify(r));
ok(r&&r.cost>=4,'a peak costs several days a league (peak '+(r&&r.cost)+', plain '+(r&&r.plain)+')');
// a banner can march over it too
r=await p.evaluate(pk=>{S.party.priv=40;S.party.merc=10;const t=ARM.form(30);const a=S.armies[0];a.x=pk.n[0];a.y=pk.n[1];const m=ARM.moveTo(a.id,pk.x,pk.y);return{t,m,path:a.path.length}},r.pk);
ok(r.path>=1&&!r.m,'a banner marches onto the peak '+JSON.stringify(r));
// honours: a won fight promotes the companies that fought
r=await p.evaluate(()=>{S.party.yamen=20;S.party.biaoju=10;VET.sync();const s0=GAME.strength();VET.partyWin(1);const s1=GAME.strength();return{s0,s1,y:VET.rankName(VET.xpOf('yamen')),b:VET.rankName(VET.xpOf('biaoju'))}});
ok(r.y=='Seasoned'&&r.b=='Seasoned'&&r.s1>r.s0,'one win: yamen and escorts become Seasoned and the following grows stronger '+JSON.stringify(r));
r=await p.evaluate(()=>{const a=S.armies[0];const s0=ARM.str(a);VET.bannerWin(a,3);return{s0,s1:ARM.str(a),rk:VET.rankName(a.xp)}});
ok(r.rk=='Veterans'&&r.s1>r.s0,'a banner with 3 honours is Veterans and stronger '+JSON.stringify(r));
ok(await p.evaluate(()=>{ui.modal(ARM.html(S.armies[0].id,x=>x,(a,b)=>'<p>'+a+' '+b+'</p>'));const t=document.querySelector('#modal').innerText;ui.close();return /Rank\s*Veterans/.test(t)}),'the banner panel shows its rank');
// hiring fresh men thins the honours
r=await p.evaluate(()=>{S.vet.yamen=6;VET.sync();S.party.yamen+=20;VET.sync();return VET.xpOf('yamen')});
ok(r>2.9&&r<3.1,'doubling the yamen with recruits halves their honours ('+r+')');
// a Jin assault won in town honours everyone who turned out
r=await p.evaluate(()=>{const before={y:VET.xpOf('yamen'),a:S.armies[0].xp};bus.emit('raidTown',{k:'bandit',str:5,n:'test'});return{...before,raid:!!game.scene.getScene('town').raid}});
await p.evaluate(()=>{ui.speed=1;ui.refresh()});
const won=await p.evaluate(async()=>{for(let i=0;i<120;i++){await new Promise(r=>setTimeout(r,250));const R=game.scene.getScene('town').raid;if(!R)break;R.kills=R.units.filter(u=>u.side==0).length;R.end();break}await new Promise(r=>setTimeout(r,300));return VET.xpOf('yamen')});
ok(won>=r.y+1,'winning a raid fight honours the yamen who fought ('+r.y+' -> '+won+')');
ok(!errs.length,'no page errors');console.log(bad?'FAILED '+bad:'all ok');await b.close();process.exit(bad?1:0)})();
