const {start3D}=require('./start3D.cjs');
// v1.26: Qingshui first; once it has enough, an owned town's surplus is carried by porters to your nearest other town,
// visibly walking the realm road (realm days keep turning while they are on the road)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const fail=m=>{throw new Error(m)};

await start3D(p,'fu');
await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';ui.close&&ui.close()});
const r1=await p.evaluate(()=>{ui.speed=0;S.truce=100;S.coin=99999;for(const id of['pineridge','suzhou','yangzhou']){const tw=TOWNS.find(t=>t.id==id);[S.hero.rx,S.hero.ry]=[tw.x,tw.y];ui.show({type:'town',tw});document.querySelector('.ownbox [data-m="cash"]').click()}ui.close&&ui.close();
 const h=TOWNS.find(t=>t.home);[S.hero.rx,S.hero.ry]=h.gate;
 // Qingshui has plenty of rice; Suzhou's storehouse is full of it
 dbg.addGood('rice',60);const su=TOWNS.find(t=>t.id=='suzhou');SUP.st(su).st=50;CV.convoys().length=0;
 const near=SUP.neighbours(su).map(x=>x.tw.id+':'+x.d);const lack=SUP.lack('rice');SUP.check();
 const c=CV.convoys().find(c=>c.from=='suzhou');return{near,lack,c:c&&{sup:c.sup,to:c.to,lbl:c.lbl},note:SUP.st(su).note,towns:S.towns.length}});
console.log('share',JSON.stringify(r1));
if(r1.lack)console.log('(Qingshui still lacks rice: '+r1.lack+')');
if(!r1.c||r1.c.sup!=2)fail('Suzhou did not send its surplus to another town');if(r1.c.to!=r1.near[0].split(':')[0])fail('surplus did not go to the nearest town');
// realm map: the porters walk while the hero stands still
await p.evaluate(()=>{const c=CV.convoys().find(c=>c.from=='suzhou');const [x,y]=CV.where(c);S.hero.rx=Math.round(x)+1;S.hero.ry=Math.round(y)+1;bus.emit('leaveTown');ui.speed=0});await p.waitForTimeout(2000);
const i0=await p.evaluate(()=>{ui.close();ui.speed=0;ui.setZoom(2);const c=CV.convoys().find(c=>c.from==='suzhou');const i=c.i;CV.tick(.3);return i});
await p.waitForFunction(()=>{const sc=game.scene.getScene('realm');return sc.supSpr?.size&&!sc.cameras.main.visible&&document.querySelector('#qingshui3d')?.offsetWidth>0},null,{timeout:90000});
const r2=await p.evaluate(()=>{const c=CV.convoys().find(c=>c.from=='suzhou');const sc=game.scene.getScene('realm');return{i:c.i,heads:sc.supSpr?[...sc.supSpr.values()].map(s=>({ppl:s.ppl.length,cart:!!s.cart,vis:s.ppl[0].w.visible,tex:s.ppl[0].w.texture.key,it:s.ppl[0].it.texture.key})):[],mode:ui.mode}});
console.log('realm',i0,JSON.stringify(r2));if(!(r2.i>i0))fail('porters did not move on the realm map while the hero stood still');if(!r2.heads.length||r2.heads[0].ppl<2)fail('no porter file drawn');
await p.evaluate(()=>{const sc=game.scene.getScene('realm');const s=[...sc.supSpr.values()][0];sc.cameras.main.stopFollow();sc.cameras.main.centerOn(s.guard.x,s.guard.y);ui.setZoom(2.5)});await p.waitForTimeout(600);
await p.screenshot({path:'/tmp/shots/share-porters-realm.png'});
// arrival: the goods sit in the other town's storehouse; next month they lift its output
const r3=await p.evaluate(()=>{const c=CV.convoys().find(c=>c.from=='suzhou');const to=TOWNS.find(t=>t.id==c.to);CV.tick(CV.daysLeft(c)+1);const s=SUP.st(to);const got={...s.got};const st0=s.st;bus.emit('month');return{to:to.id,got,st0,st1:s.st,boost:s.boost,rate:SUP.rate(to)}});
console.log('arrive',JSON.stringify(r3));if(!r3.got.rice)fail('shared rice not delivered');if(!(r3.boost>=1))fail('no boost from shared goods');
// Qingshui runs short of rice: the town holding shared rice sends it home first
const r4=await p.evaluate(()=>{const to=TOWNS.find(t=>t.id=='pineridge'||t.id=='yangzhou');for(const x of Object.values(S.town.bl))if(x.st)delete x.st.rice;S.foodStage='hungry';
 const holder=SUP.ownedTowns().find(t=>SUP.st(t).got.rice);if(holder)SUP.st(holder).got.rice=20;SUP.st(TOWNS.find(t=>t.id=='suzhou')).st=0;CV.convoys().length=0;const lack=SUP.lack('rice');SUP.check();
 return{holder:holder&&holder.id,lack,cv:CV.convoys().map(c=>[c.from,c.to,c.lbl])}});
console.log('recall',JSON.stringify(r4));if(!r4.cv.some(c=>c[0]==r4.holder&&c[1]=='home'))fail('shared rice not sent back to Qingshui');
await p.evaluate(()=>{const tw=TOWNS.find(t=>t.id=='suzhou');ui.show({type:'town',tw})});await p.waitForTimeout(300);
console.log('panel',(await p.evaluate(()=>document.querySelector('.ownbox').innerText)).replace(/\n+/g,' | ').slice(0,600));
console.log('errors',errs.slice(0,3));await b.close();if(errs.length)process.exit(1)})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
