const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const p=await b.newPage({viewport:{width:940,height:590}}),port=process.argv[2]||4173,err=[];
p.on('pageerror',e=>{err.push(e.message);console.log(e.message.slice(0,180))});
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))});
await p.addInitScript(()=>{
 // Speed up software WebGL testing. Keep scene updates, matrices and draw preparation.
 const gl=WebGL2RenderingContext.prototype;
 for(const k of ['drawArrays','drawElements','drawElementsInstanced','drawArraysInstanced']){
 const original=gl[k];gl[k]=function(...a){if(window.paintFrame)return original.apply(this,a)}
 }
});
await p.route('https://**',r=>r.fulfill({body:''}));await p.goto('http://127.0.0.1:'+port+'/');
await p.waitForFunction(()=>window.ui&&document.querySelector('[data-path="wu"]')&&document.querySelector('#qingshui3d'),null,{timeout:100000});
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());
await p.waitForFunction(()=>window.S?.hero&&window.game&&['town','realm'].includes(ui.mode),null,{timeout:90000});
console.log('scene',await p.evaluate(()=>ui.mode));
await p.evaluate(()=>{if(ui.mode==='realm'){document.querySelector('[data-fx="mo:self"]')?.click();if(S.open&&!S.open.how)S.open.how='self';ui.close();bus.emit('enterTown')}else {document.querySelector('[data-fx="mw:hunters"]')?.click();ui.close()}});
await p.waitForFunction(()=>ui.mode==='town'&&document.querySelector('#qingshui3d')?.offsetWidth>0,null,{timeout:90000});
console.log('work',await p.evaluate(()=>{
 ui.close();ui.speed=1;window.townScene=game.scene.getScene('town');
 const life=townScene.life;S.dayT=80;S.night=false;
 const results=new Set(),arrivals=new Set();
 function simulate(n){
 for(let i=0;i<n;i++){
 life.update(.05,i*50);
 const sites=new Set();
 for(const f of life.folk)if(f.duty){
 const g=f.duty.site;
 if(sites.has(g))throw Error('duplicate work');sites.add(g);
 results.add(g.k);if(f.duty.here)arrivals.add(g.k)
 }}}
 simulate(800);if(!arrivals.has('house')||!arrivals.has('yard'))throw Error('missing chores '+[...arrivals]);
 const yard=dbg.blds().find(b=>b.k==='yard'),[dx,dy]=dbg.door(yard);dbg.remove(yard);const farm=dbg.add('greens',Math.max(yard.x,Math.min(yard.x+yard.w-1,dx)),Math.max(yard.y,Math.min(yard.y+yard.h-1,dy)),true);S.staff=1;
 simulate(1500);if(!arrivals.has('greens'))throw Error('missing farm '+JSON.stringify([farm,dbg.door(farm),S.staff,[...results]]));
 for(let i=0;i<1500&&!life.folk.some(f=>f.duty?.here&&f.duty.site===farm);i++)simulate(1);
 const worker=life.folk.find(f=>f.duty?.here&&f.duty.site===farm);if(!worker)throw Error('no worker');
 dbg.update(.001);const a=farm.prog;dbg.update(.1);const rate=farm.prog-a;
 worker.talking=true;const old=farm.prog;dbg.update(.1);worker.talking=false;
 const ratio=rate/(farm.prog-old);if(Math.abs(ratio-1.1)>.0001||!Number.isFinite(ratio))throw Error('bonus '+ratio);
 S.night=true;simulate(1);if(life.folk.some(f=>f.duty))throw Error('still working');S.night=false;simulate(400);
 return [[...results],[...arrivals],ratio]
}));
for(const a of [0,90,180,270,360]){
 await p.evaluate(a=>{const el=document.querySelector('[aria-label="Village camera angle"]');el.value=a;el.dispatchEvent(new Event('input'))},a);
 await p.waitForFunction(a=>Math.abs(townScene.viewYaw-a*Math.PI/180)<.001,a,{timeout:45000});
 console.log(a)
}
await p.keyboard.down('BracketLeft');await p.waitForFunction(()=>townScene.viewYaw<6.1);await p.keyboard.up('BracketLeft');
console.log('orbit ok',err);assert.deepEqual(err,[])
}finally{await b.close()}
})()
