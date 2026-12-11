// v1.07: no two realm places share a tile, nothing sits on a settlement's footprint or its gate ring,
// every lair and town gate can be reached from home, and a click on a shared tile asks which place you mean.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:4173/';let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2000);
await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const out={clash:[],ring:[],unreach:[],moved:[]};const seen={};const put=(k,x,y)=>{const key=x+','+y;if(seen[key])out.clash.push(seen[key]+' / '+k+' at '+key);else seen[key]=k};
 const foot=[...TOWNS,...WAR.ECITIES||[]];
 for(const L of LAIRS){put('lair '+L.n,L.x,L.y);if(L.x!=L.x0||L.y!=L.y0)out.moved.push(L.n+' '+L.x0+','+L.y0+' -> '+L.x+','+L.y)}
 for(let y=0;y<RWH[1];y++)for(let x=0;x<RWH[0];x++){const c=RM.rat(x,y);if(!c)continue;const k=['fort','ruin','site','rpl'].filter(f=>c[f]);if(c.lair&&k.length)out.clash.push('lair+'+k+' at '+x+','+y);if(k.length>1)out.clash.push(k.join('+')+' at '+x+','+y);
  if((c.lair||c.fort||c.ruin||c.site||c.rpl)&&(c.ring||c.town||c.ecity))out.ring.push(Object.keys(c).filter(f=>['lair','fort','ruin','site','rpl','ring','town','ecity'].includes(f)).join('+')+' at '+x+','+y)}
 const home=TOWNS.find(t=>t.home);const from=home.gate;
 for(const t of TOWNS){if(t.home||t.jin)continue;if(!RM.realmPath(from,t.gate||[t.x,t.y+1]))out.unreach.push('town '+t.n)}
 for(const L of LAIRS){const c=RM.rat(L.x,L.y);if(c.realm)continue;if(!RM.realmPath(from,[L.x,L.y]))out.unreach.push('lair '+L.n)}
 const bp=LAIRS.find(l=>/Black Pine/.test(l.n)),tc=TOWNS.find(t=>t.id=='teacliff');out.bp=[bp.x,bp.y,tc.x,tc.y];return out});
console.log(JSON.stringify(r,null,1));
ok(!r.clash.length,'no two places on one tile');ok(!r.ring.length,'nothing on a settlement footprint or gate ring');ok(!r.unreach.length,'every town gate and lair reachable from home');
ok(!(r.bp[0]>=r.bp[2]-1&&r.bp[0]<=r.bp[2]+2&&r.bp[1]>=r.bp[3]-1&&r.bp[1]<=r.bp[3]+2),'Black Pine Pass clear of Tea Cliff');
// an intentional overlap: a rumour on a lair tile asks which you mean
const m=await p.evaluate(()=>{const L=LAIRS[0];S.leads=S.leads||[];S.leads.push({id:999,kind:'lost',x:L.x,y:L.y,title:'Test rumour'});const sc=game.scene.getScene('realm');const cam=sc.cameras.main;const T=32;
 const px=(L.x*T+16-cam.worldView.x)*cam.zoom,py=(L.y*T+16-cam.worldView.y)*cam.zoom;sc.input.emit('pointerdown',{x:px,y:py});sc.input.emit('pointerup',{x:px,y:py});return (document.querySelector('#modal')||{}).innerText||''});
ok(/Which place/.test(m),'shared tile asks which place: '+m.replace(/\n+/g,' | ').slice(0,120));
console.log(errs.slice(0,3));ok(!errs.length,'no page errors');await b.close();process.exit(bad?1:0)})();
