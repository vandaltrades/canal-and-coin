// regression (v0.99, Alvin: builders "just not going to the sites"): in a grown town with sites near, far, roadless and
// on a road island cut off from the yamen, every site that can be reached gets builders and materials and is finished.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const U=process.argv[2]||'http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{S.coin=99999;const want={house:12,paddy:3,woodcut:2};for(const k in want){let n=0;for(let y=2;y<50&&n<want[k];y++)for(let x=2;x<68&&n<want[k];x++){if(dbg.why(k,x,y))continue;const r=dbg.place(k,x,y);if(!r||typeof r=='object')n++}}
 for(const b of dbg.blds())if(b.site){delete b.site;b.prog=0}for(const h of dbg.blds())if(h.k=='house')h.p=8;
 // plenty of materials in the yamen
 const y=dbg.blds().find(b=>b.k=='yamen');Object.assign(y.st,{planks:60,tiles:40,logs:40,stone:40});
 const placeAt=(k,test)=>{for(let yy=3;yy<52;yy++)for(let x=3;x<70;x++){if(!test(x,yy)||dbg.why(k,x,yy))continue;const r=dbg.place(k,x,yy);if(!r||typeof r=='object')return Object.values(S.town.bl).find(b=>b.k==k&&b.x==x&&b.y==yy)}return null};
 const road=(x,y)=>{const c=dbg.at(x,y);return c&&c.road};
 const s1=placeAt('teashop',(x,yy)=>road(x,yy+2)),s2=placeAt('wineshop',(x,yy)=>road(x,yy+2)&&x>40),s3=placeAt('mill',(x,yy)=>road(x-1,yy)&&yy>30);
 const s4=placeAt('bunshop',(x,yy)=>!road(x,yy+2)&&!road(x,yy-1)&&!road(x-1,yy)&&!road(x+2,yy)&&!road(x+1,yy+2)&&!road(x-1,yy+1)&&!road(x+2,yy+1)&&!road(x+1,yy-1));
 return {sites:[s1,s2,s3,s4].map(s=>s&&[s.k,s.x,s.y,!!dbg.door(s)])}});
console.log(r);
const o=await p.evaluate(()=>{for(let i=0;i<6000;i++)dbg.update(.1);return Object.values(S.town.bl).filter(b=>['teashop','wineshop','mill','bunshop'].includes(b.k)).map(b=>[b.k,!!dbg.door(b),b.site?Math.round(b.site.prog*100)+'%':'done'])});
console.log(o);const ok=o.every(([k,d,s])=>!d||s=='done');console.log(ok?'PASS':'FAIL','builders',await p.evaluate(()=>dbg.builders.map(w=>w.st).join(',')));
console.log('errors',errs.slice(0,5));await b.close();process.exit(ok&&!errs.length?0:1)})();
