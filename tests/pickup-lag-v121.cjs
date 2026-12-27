// v1.21 (Alvin: "porters dont pickup on completed tiles", "theres also lag"):
// a new game's stores open with room, so porters carry goods away from finished workshops;
// the town ground is painted by a worker thread without long stalls, and the full-storage warning fires.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};const errs=[];
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:4173/');await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>{window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__lt.push(Math.round(e.duration))}).observe({type:'longtask'})});
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(1500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});
await p.evaluate(()=>{if(S.open&&!S.open.how)S.open.how='self';try{ui.close()}catch(e){}});
const st=await p.evaluate(()=>{const used=b=>Object.values(b.st).reduce((a,v)=>a+v,0);return dbg.blds().filter(b=>b.k=='yamen'||b.k=='yard').map(b=>[b.k,used(b),({yamen:60,yard:40})[b.k]])});
for(const [k,u,c] of st)ok(u<=Math.floor(c*.75),`${k} opens with room: ${u}/${c}`);
let done=0;for(let i=0;i<40&&!done;i++){await p.waitForTimeout(500);done=await p.evaluate(()=>{const s=game.scene.getScene('town');return !s.paintQ&&!s.wq})}
ok(done,'ground painting finished');
const lt=await p.evaluate(()=>__lt);ok(lt.length<30,`few long stalls while the town paints (${lt.length} long tasks, ${lt.filter(d=>d>150).length} over 150 ms)`);
// painted ground: sample pixels away from the hero
const px=await p.evaluate(()=>{const s=game.scene.getScene('town'),g=s.gctx,W=g.canvas.width,H=g.canvas.height;let n=0;for(let k=0;k<40;k++){const d=g.getImageData(Math.floor((k*97)%W),Math.floor((k*61)%H),1,1).data;if(d[3]>0)n++}return n});
ok(px>=20,`far ground is painted (${px}/40 samples)`);
// porters carry goods away from finished producers: give every finished producer two loads waiting at its door
const prod=await p.evaluate(()=>{const T=dbg;S.coin=99999;const ya=T.blds().find(b=>b.k=='yamen');const L=[];
 for(const k of ['woodcut','quarry','clay','well']){let done=false;for(let r=2;r<20&&!done;r++)for(let y=ya.y-r;y<=ya.y+r&&!done;y++)for(let x=ya.x-r;x<=ya.x+r&&!done;x++){if(T.why(k,x,y))continue;T.place(k,x,y);const b=T.blds().find(b=>b.k==k&&b.x==x&&b.y==y);if(b){if(b.site)delete b.site;done=true;if(T.door(b))L.push(b)}}}
 T.roadsChanged();game.scene.getScene('town').syncAll();for(const b of L)b.out=2;window.__prod=L;return L.map(b=>b.k)});
ok(prod.length>0,'finished producers to test: '+prod.join(','));
await p.waitForTimeout(15000);
const left=await p.evaluate(()=>__prod.reduce((a,b)=>a+b.out,0));
ok(left<prod.length*2,`porters picked up from finished producers (${prod.length*2} loads waiting -> ${left})`);
// full-storage warning
const warn=await p.evaluate(async()=>{const toasts=[];const off=bus.on('toast',m=>toasts.push(m));for(const s of dbg.blds().filter(b=>['yamen','yard','warehouse','granary'].includes(b.k)))s.st.stone=(s.st.stone||0)+200;
 for(const w of __prod)w.out=3;S.fullWarn=0;await new Promise(r=>setTimeout(r,7000));off();return toasts.find(t=>/stores are full/.test(t))||''});
ok(!!warn,'full stores warning: '+warn.slice(0,80));
ok(!errs.length,'no page errors '+errs.join('|'));
console.log(bad?'FAILED '+bad:'ALL PASSED');await b.close();process.exit(bad?1:0)})();
