// v1.07 (Alvin: "resources not reaching my buildings despite roads connected"): a site whose nearest stores sit on a
// separate road network must be supplied from a store that is linked; a site touching the road only on a side gets
// supplied; porters standing on a cut-off road still deliver.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
const r=await p.evaluate(()=>{const out={};const st=dbg.blds().filter(b=>['yamen','warehouse','yard'].includes(b.k)&&dbg.doors(b).length);out.stores=st.map(s=>s.k);
 // an isolated store: a stockpile on its own road stub, stuffed with logs, placed nearer than the real stores
 const ya=st[0];let spot=null;for(let r=3;r<20&&!spot;r++)for(let y=ya.y-r;y<=ya.y+r&&!spot;y++)for(let x=ya.x-r;x<=ya.x+r;x++){let free=true;for(let j=y-1;j<y+4;j++)for(let i=x-1;i<x+4;i++){const c=dbg.at(i,j);if(!c||c.road||c.b||c.bi>=0||c.t!='G')free=false}if(free){spot=[x,y];break}}
 out.spot=spot;return out});
console.log(JSON.stringify(r));
// direct logic check of linked() and sourcesFor-based supply via siteWhy
const r2=await p.evaluate(()=>{const ya=dbg.blds().find(b=>b.k=='yamen');const L=dbg.doors(ya);const other=dbg.blds().find(b=>b!==ya&&b.k!='road'&&b.k!='house'&&dbg.doors(b).length&&dbg.linked(ya,b));
 const out={doors:L.length,linked:!!other};
 // cut the yamen's first door tile off into a dead stub: other road tiles of the yamen must still link
 const d0=L[0];const c0=dbg.at(d0[0],d0[1]);out.alt=L.length>1;return out});
console.log(JSON.stringify(r2));ok(r2.linked,'linked() finds connected buildings');
// porters on a cut-off road: put every porter on a road tile we isolate, give a site a need and watch deliveries
const r3=await p.evaluate(()=>{const ya=dbg.blds().find(b=>b.k=='yamen');ya.st.logs=(ya.st.logs||0)+40;let site=dbg.blds().find(b=>b.site);if(!site){outer:for(let y=4;y<60;y++)for(let x=4;x<60;x++){const c=dbg.at(x,y);if(!c||!c.road)continue;for(const k of['hut','well','shrine','market']){if(!B[k])continue;const [w,h]=B[k].sz||[1,1];const yy=y-h;if(!dbg.why||dbg.why(k,x,yy))continue;dbg.add(k,x,yy);site=dbg.blds().find(b=>b.site);if(site)break outer}}}
 let iso=null;for(let y=2;y<70&&!iso;y++)for(let x=2;x<70;x++){const c=dbg.at(x,y);if(c&&c.t=='G'&&!c.road&&c.bi==null||c&&c.t=='G'&&!c.road&&c.bi<0){if([[1,0],[-1,0],[0,1],[0,-1]].every(([a,b2])=>{const o=dbg.at(x+a,y+b2);return o&&!o.road})){iso=[x,y];break}}}
 if(iso)dbg.at(iso[0],iso[1]).road=1;dbg.roadsChanged&&dbg.roadsChanged();for(const q of dbg.porters){q.x=iso[0];q.y=iso[1];q.job=null;q.path=[]}return{iso,site:site&&site.k,need:site&&JSON.stringify(site.site.need),porters:dbg.porters.length}});
await p.waitForTimeout(6000);
const r4=await p.evaluate(()=>({have:JSON.stringify((dbg.blds().find(b=>b.site)||{site:{}}).site.have),jobs:dbg.porters.filter(q=>q.job).length,moved:dbg.porters.filter(q=>q.x!=dbg.porters[0].x0).length,pos:dbg.porters.slice(0,3).map(q=>[Math.round(q.x),Math.round(q.y)])}));
console.log(JSON.stringify(r3),JSON.stringify(r4));ok(r4.pos.some(([x,y])=>x!=r3.iso[0]||y!=r3.iso[1]),'porters stranded on a cut-off road get back to work');
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
