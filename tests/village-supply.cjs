// v1.15: each ownable town has a unique speciality; owned towns send it to Qingshui by wagon when Qingshui is short
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
const r1=await p.evaluate(()=>{const own=TOWNS.filter(t=>t.own);const specs=own.map(t=>t.spec);const dup=specs.filter((g,i)=>specs.indexOf(g)!=i);return{n:own.length,missing:own.filter(t=>!t.spec).map(t=>t.id),dup}});
console.log('specs',JSON.stringify(r1));if(r1.missing.length||r1.dup.length)throw new Error('specs not unique/complete');
// empty Qingshui of logs, buy Pine Ridge (logs) and Suzhou (rice)
const r2=await p.evaluate(()=>{for(const x of Object.values(S.town.bl))if(x.st){delete x.st.logs;delete x.st.stone}S.coin=99999;const out=[];
 for(const id of['pineridge','suzhou']){const tw=TOWNS.find(t=>t.id==id);[S.hero.rx,S.hero.ry]=[tw.x,tw.y];ui.show({type:'town',tw});out.push(document.querySelector('.ownbox').innerText.replace(/\n/g,' | ').slice(0,300));document.querySelector('.ownbox [data-m="cash"]').click()}
 const h=TOWNS.find(t=>t.home);[S.hero.rx,S.hero.ry]=h.gate;
 SUP.check();out.push('lack logs '+SUP.lack('logs')+' convoys '+JSON.stringify(CV.convoys().filter(c=>c.sup).map(c=>[c.from,c.lbl,CV.daysLeft(c)])));
 out.push('towns '+JSON.stringify(S.towns)+' notes '+JSON.stringify(S.vsup));return out.join('\n')});
console.log(r2);
const cv=await p.evaluate(()=>CV.convoys().filter(c=>c.sup&&c.from=='pineridge').length);if(!cv)throw new Error('no wagon from Pine Ridge');
// realm view with the wagon on the road
await p.evaluate(()=>{ui.close&&ui.close();const c=CV.convoys().find(c=>c.from=='pineridge');CV.tick(CV.daysLeft(c)-3);const [x,y]=CV.where(c);S.hero.rx=Math.round(x);S.hero.ry=Math.round(y);bus.emit('leaveTown')});await p.waitForTimeout(2500);
await p.screenshot({path:'/tmp/shots/supply-realm.png'});
await p.evaluate(()=>{bus.emit('enterTown')});await p.waitForTimeout(2500);
const before=await p.evaluate(()=>{const n=[];for(const x of Object.values(S.town.bl))n.push(x.st&&x.st.logs||0);return n.reduce((a,b)=>a+b,0)});
await p.evaluate(()=>{for(const c of CV.convoys().filter(c=>c.sup))CV.tick(CV.daysLeft(c)+1)});await p.waitForTimeout(300);
const w=await p.evaluate(()=>JSON.stringify((S.supW||[]).map(w=>[w.from,w.g,w.n,w.path.length])));console.log('wagons in town',w);
await p.evaluate(()=>{const w=(S.supW||[])[0];if(w){const k=Math.min(w.path.length-1,Math.floor(w.path.length/2));const t=w.path[k];w.x=t[0];w.y=t[1];w.path=w.path.slice(k+1);const sc=game.scene.getScene('town');sc.hp.x=w.x*32+40;sc.hp.y=w.y*32+60;S.hero.x=w.x+1;S.hero.y=w.y+2}});
await p.waitForTimeout(800);await p.screenshot({path:'/tmp/shots/supply-town.png'});console.log('town wagon sprites',await p.evaluate(()=>{const sc=game.scene.getScene('town');return sc.supS?sc.supS.size:-1}));
for(let i=0;i<120;i++)await p.evaluate(()=>SUP.townTick(.5));
const after=await p.evaluate(()=>{const n=[];for(const x of Object.values(S.town.bl))n.push(x.st&&x.st.logs||0);return n.reduce((a,b)=>a+b,0)});
console.log('logs before',before,'after',after,'left',JSON.stringify(S=await p.evaluate(()=>(window.S.supW||[]).length)));
if(!(after>before))throw new Error('logs not delivered');
console.log('errors',errs.slice(0,3));await b.close();if(errs.length)process.exit(1)})();
