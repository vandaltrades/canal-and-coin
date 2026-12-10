// soak (v0.93): a town that keeps producing food must never flip to hunger or famine
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto('http://localhost:4173/');await p.waitForTimeout(1800);
await p.evaluate(pa=>document.querySelector(`[data-path="${pa}"]`).click(),process.argv[2]||'fu');await p.waitForTimeout(2500);
const setup=await p.evaluate(()=>{S.coin=99999;const placed={};const want={paddy:4,fishery:1,teahouse:1,house:4,warehouse:1};
 const W=72,H=54;for(const k in want){placed[k]=0;for(let y=2;y<H-4&&placed[k]<want[k];y++)for(let x=2;x<W-4&&placed[k]<want[k];x++){if(dbg.why(k,x,y))continue;const r=dbg.place(k,x,y);if(!r||typeof r=='object')placed[k]++}}
 for(const b of dbg.blds())if(b.site){delete b.site;b.prog=0}
 // lay roads from every roadless building to the network (BFS over tiles a road may go on)
 let roads=0;for(const b of dbg.blds()){if(dbg.door(b))continue;const q=[],prev=new Map();for(let x=b.x-1;x<=b.x+b.w;x++)for(let y=b.y-1;y<=b.y+b.h;y++){const k=x+','+y;if(dbg.why('road',x,y))continue;q.push([x,y]);prev.set(k,null)}
  let hit=null;for(let i=0;i<q.length&&i<6000&&!hit;i++){const[x,y]=q[i];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(prev.has(k))continue;const c=dbg.at(nx,ny);if(!c)continue;if(c.road){prev.set(k,x+','+y);hit=k;break}if(dbg.why('road',nx,ny))continue;prev.set(k,x+','+y);q.push([nx,ny])}}
  if(hit){let k=prev.get(hit);while(k){const[x,y]=k.split(',').map(Number);dbg.place('road',x,y);roads++;k=prev.get(k)}}}
 placed.roads=roads;placed.noDoor=dbg.blds().filter(b=>!dbg.door(b)).map(b=>b.k);
 // roads to everything new so porters can reach it
 return placed});console.log('placed',setup);
const out=await p.evaluate(async()=>{const rows=[];for(let mo=0;mo<36;mo++){for(let i=0;i<640;i++)dbg.update(.25);MT();const f=dbg.foodStats();rows.push([S.y+'.'+S.m,dbg.pop(),f.stock,f.made,f.used,f.net,S.foodStage,S.starve.toFixed(2)].join(' '))}return rows});
console.log('month pop stock made used net stage starve');for(const r of out)console.log(r);
const bad=out.filter(r=>/hunger|famine/.test(r));console.log(bad.length?'FAIL '+bad.length+' hungry months':'PASS','errors',errs.slice(0,3));await b.close()})();
