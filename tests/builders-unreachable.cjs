// v1.12 (Alvin's save): many ready or starred sites on a separate road must not stop builders from going to a site
// they can reach; roads that touch only at the corners count as joined.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
// corner-joined roads
const d=await p.evaluate(()=>{let spot=null;for(let y=5;y<45&&!spot;y++)for(let x=5;x<60;x++){let f=true;for(let j=-1;j<3;j++)for(let i=-1;i<3;i++){const c=dbg.at(x+i,y+j);if(!c||c.road||c.bi>=0||c.t!='G')f=false}if(f){spot=[x,y];break}}if(!spot)return null;const[x,y]=spot;dbg.at(x,y).road=1;dbg.at(x+1,y+1).road=1;dbg.roadsChanged();return !!dbg.roadPath([x,y],[x+1,y+1])});
ok(d,'roads touching at a corner are walkable');
// ten starred unreachable sites, one reachable
const r=await p.evaluate(()=>{const iso=[];for(let y=3;y<50&&iso.length<10;y+=2)for(let x=3;x<68&&iso.length<10;x+=3){const c=dbg.at(x,y),u=dbg.at(x,y+1);if(!c||!u||c.road||u.road||c.bi>=0||u.bi>=0||c.t!='G'||u.t!='G')continue;if([[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[1,1],[-1,1],[1,2],[-1,2],[0,2]].some(([a,b2])=>{const o=dbg.at(x+a,y+b2);return!o||o.road||o.bi>=0}))continue;u.road=1;dbg.add('well',x,y);const s=dbg.blds().find(b=>b.x==x&&b.y==y&&b.site);if(s){s.prio=1;s.site.need={};iso.push(s.id)}else u.road=0}
 dbg.roadsChanged();let target=null;for(let y=4;y<50&&!target;y++)for(let x=4;x<68;x++){const c=dbg.at(x,y);if(!c||!c.road)continue;const ym=dbg.blds().find(b=>b.k=='yamen');if(!dbg.roadPath(dbg.doors(ym),[x,y]))continue;if(dbg.why('well',x,y-1))continue;dbg.add('well',x,y-1);target=dbg.blds().find(b=>b.x==x&&b.y==y-1&&b.site);if(target){target.site.need={};break}}
 for(const w of dbg.builders){w.st='idle';w.job=null;w.path=[];w.retry=0}return{iso:iso.length,target:target&&target.id}});
await p.waitForTimeout(4000);
const s=await p.evaluate(t=>({toTarget:dbg.builders.filter(w=>w.job==t).length,busy:dbg.builders.filter(w=>w.job).length,all:dbg.builders.length}),r.target);console.log(JSON.stringify(r),JSON.stringify(s));
ok(r.iso>=8&&s.busy==s.all,`no builder stands idle although ${r.iso} starred sites sit on roads they cannot walk to (${s.busy} of ${s.all} at work)`);
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
