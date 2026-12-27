// v1.40 capitals from the bespoke art pack (src/capart/capital-art.json): Kaifeng, Liao and Jin hearts laid to the layout
// references with native-pixel, bottom-centre sprites; doors, gates, bridges, collision, the market and saves keep working.
// (v1.34/v1.37 checks for the old look were replaced; the season, snow, houses and wall checks carry over.)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message)});
let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const U='http://localhost:4173/';await p.goto(U);await p.waitForTimeout(1000);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>document.querySelector('[data-path="fu"]').click());await p.waitForTimeout(2500);await p.evaluate(()=>{/* v2.00: a new life starts in town, so answer its opening scene */if(S.open&&!S.open.how)S.open.how='self';if(S.wo)S.wo.back=1;if(ui.modalOpen)ui.close()});await p.evaluate(()=>ui.close());
ok(await p.evaluate(()=>CAPX.cult()==''&&CAPX.season(0)==0&&!CAPX.snow()),'home town keeps its own season and no snow');
const enter=async id=>{await p.evaluate(()=>bus.emit('leaveTown'));await p.waitForTimeout(2000);await p.evaluate(id=>{ui.close();bus.emit('enterCity',id)},id);await p.waitForTimeout(4500);await p.evaluate(()=>ui.close())};
const info=()=>p.evaluate(()=>{const sc=game.scene.getScene('town');const T=S.town,ks=(T.capd||[]).map(i=>i.k),art=ks.filter(k=>k[0]=='%');
 const houses=Object.values(T.bl).filter(b=>b.k=='house').map(b=>sc.texFor(b));const keys=[...new Set(houses.map(k=>k.replace(/\d+$/,'')))];
 const missing=ks.filter(k=>{const[t,f]=CAPX.texOf(k);return f?!sc.textures.exists(t)||!sc.textures.get(t).has(f):!sc.textures.exists(t)});
 const solidOk=(T.capd||[]).filter(i=>!i.nb).every(i=>{let n=0;for(let j=i.y-i.h+1;j<=i.y;j++)for(let x=i.x;x<i.x+i.w;x++)if(!sc.walkable(x,j,x,j+1))n++;return n>0});
 const imgs=sc.capImgs||[],nat=imgs.filter(im=>/^cap(new|anim)$/.test(im.texture.key));
 // can the hero walk from the heart to a tile? (4-way flood over walkable tiles)
 if(!imgs.some(im=>im.texture.key.startsWith('district-'+S.visiting)&&im.visible&&im.displayWidth>650))missing.push('district');
 return{ks,art,solidOk,keys,missing,imgs:imgs.length,native:nat.length&&nat.every(im=>im.scaleX==1&&im.originX==.5&&im.originY==1),season:CAPX.season(0),snow:CAPX.snow(),wall:T.wallT,cult:CAPX.cult(),kinds:[...new Set(Object.values(T.bl).map(b=>b.k))],court:T.court,door:sc.courtDoor?[Math.floor(sc.courtDoor.x/32),Math.floor(sc.courtDoor.y/32)]:null}});
const reach=(tx,ty)=>p.evaluate(([tx,ty])=>{const sc=game.scene.getScene('town'),[hx,hy]=S.town.heart,W=72,H=54,seen=new Uint8Array(W*H),q=[[hx,hy]];seen[hy*W+hx]=1;
 while(q.length){const[x,y]=q.shift();if(x==tx&&y==ty)return true;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||seen[ny*W+nx])continue;if(!sc.walkable(nx,ny,x,y))continue;seen[ny*W+nx]=1;q.push([nx,ny])}}return false},[tx,ty]);
ok(await p.evaluate(()=>{const a=CAPX.artKeys();return a.sprites.length==36&&a.animations.length==24}),'the art pack lists 36 sprites and 24 pose frames');
await enter('kaifeng');let k=await info();
ok(k.cult=='kaifeng'&&['%kaifeng_palace_gate','%kaifeng_stone_bridge'].every(x=>k.ks.includes(x))&&k.ks.filter(x=>x=='%kaifeng_palace_wing').length==2&&k.ks.filter(x=>x=='%kaifeng_silk_shop').length>=2,'Kaifeng: palace gate between two wings, silk shops, the canal bridge ('+k.art.length+' pieces of new art)');
ok(k.art.filter(x=>/_(official|guard|merchant|porter)$/.test(x)).length>=18&&k.art.filter(x=>/_(silk|porcelain|tea|coins)$/.test(x)).length>=4,'Kaifeng square is crowded with officials, guards, merchants and porters, goods laid out');
ok(k.missing.length==0&&k.native,'district and required art are present, the new art at native pixels from the bottom centre ('+k.imgs+' images)');
ok(k.solidOk,'Kaifeng buildings are solid');
ok(await p.evaluate(()=>ui.zoom==2&&S.hero.x==S.town.heart[0]&&S.hero.y==S.town.heart[1]),'entering a capital opens close up on its heart');
ok(k.court&&k.door&&k.door[0]==k.court[0]&&k.door[1]==k.court[1]&&await reach(k.court[0],k.court[1]),'the court door stands before the palace gate and can be walked to');
ok(await reach(26,18)&&await reach(26,22),'the Imperial Way crosses the canal over the marble bridge');
ok(await p.evaluate(()=>{const sc=game.scene.getScene('town');return!sc.walkable(24,6,24,7)&&!sc.walkable(26,6,26,7)}),'the palace gate itself is a wall');
ok(k.wall==3,'Kaifeng has the great brick wall');
ok(k.kinds.includes('market'),'the city market is still there (moved off the square): '+k.kinds.join(','));
await enter('yanjing');k=await info();
ok(k.cult=='liao'&&['%liao_brick_gate','%liao_pagoda'].every(x=>k.ks.includes(x))&&k.ks.filter(x=>x=='%liao_yurt').length>=3&&k.ks.filter(x=>x=='%liao_tile_hall').length>=2&&k.ks.includes('lo_horses'),'Yanjing: brick gatehouse, pagoda with temple halls, felt-tent camp, horse pen');
ok(k.art.filter(x=>/_(archer|monk|rug_seller|guard)$/.test(x)).length>=14&&k.art.filter(x=>/_(rugs|wool|saddles|tea_jars)$/.test(x)).length>=4,'Liao monks, archers, guards and rug sellers, the carpet market');
ok(k.solidOk&&k.missing.length==0&&k.native,'Liao landmarks are solid and drawn');
ok(await reach(26,1)&&await reach(k.court[0],k.court[1]),'the road runs out through the gatehouse arch');
ok(k.season==2&&!k.snow,'Liao city shows autumn colours in spring');
ok(k.keys.length&&k.keys.every(x=>/b_LH|b_YH|b_Lh/.test(x)),'Liao houses use Liao halls and felt tents: '+k.keys.join(','));
await enter('dongjing');k=await info();
ok(k.cult=='jin'&&['%jin_great_hall','%jin_smithy','%jin_palisade_gate'].every(x=>k.ks.includes(x))&&k.ks.filter(x=>x=='%jin_pit_house').length==2&&k.ks.filter(x=>x=='jn_pal').length>=10,'Liaoyang: great hall, smithy, pit houses, palisade with its gate tower');
ok(k.art.filter(x=>/_(warrior|smith|fur_trader|sled_porter)$/.test(x)).length>=12&&k.art.filter(x=>/_(furs|iron|firewood|grain)$/.test(x)).length>=6,'Jurchen warriors, smiths, fur traders and sled porters with their goods');
ok(k.solidOk&&k.missing.length==0&&k.native,'Jin landmarks are solid and drawn');
ok(await reach(25,22)&&await reach(k.court[0],k.court[1]),'the road leaves through the palisade gate; the hall door can be reached');
ok(await reach(36,12)||await reach(37,12),'the footbridge carries the road over the river');
ok(k.snow&&k.season==2&&k.wall===0,'Jin city lies under patchy snow (its own palisade, no ring wall)');
ok(k.keys.every(x=>/b_JH|b_Jh/.test(x)),'Jin houses are log cabins and pit houses: '+k.keys.join(','));
// a plain reload inside the Jin capital comes back to the same composed heart
const before=await p.evaluate(()=>S.town.capd.length);await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>{const c=document.querySelector('[data-continue]');if(c)c.click()});await p.waitForTimeout(4500);
ok(await p.evaluate(n=>S.visiting=='dongjing'&&S.town.capd.length==n&&(game.scene.getScene('town').capImgs||[]).some(im=>im.texture.key==='district-dongjing'&&im.visible&&im.displayWidth>700),before),'after a reload the Jin heart is saved and drawn again');
await enter('linan');k=await info();ok(k.cult==''&&k.season==0&&!k.snow&&!k.ks.length,'Lin\'an (not a capital here) keeps the Song look');
ok(errs.length==0,'no page errors');
console.log(bad?bad+' FAILED':'ALL OK');await b.close();process.exit(bad?1:0)})();
