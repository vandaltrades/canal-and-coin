// Campaigns open on the atlas. Wait for the real scene transition and WebGL frame.
async function start3D(page,career,{home=true,opening=false}={}){
 // Disarm the old session's pagehide save before starting a new career.
 if(page.url().startsWith('http'))await page.evaluate(()=>sessionStorage.removeItem('career-ready'));
 if(page.url()!=='about:blank')await page.goto('about:blank');
 await page.addInitScript(()=>{if(location.protocol.startsWith('http')&&!sessionStorage.getItem('career-ready'))localStorage.clear()});
 await page.goto(process.env.GAME_URL||'http://localhost:4173/');
 await page.evaluate(()=>sessionStorage.setItem('career-ready','1'));
 await page.locator('[data-path="'+career+'"]').click({timeout:90000});
 await page.waitForFunction(()=>window.game?.scene.isActive('realm')&&window.S?.hero,null,{timeout:90000});
 if(opening)return;
 await page.evaluate(()=>{
  document.querySelector('[data-fx="mo:self"]')?.click();
  if(S.open&&!S.open.how)S.open.how='self';
  ui.close()
 });
 if(home){
  await page.evaluate(()=>bus.emit('enterTown'));
  await waitTown(page);
  await page.evaluate(()=>{ui.close();ui.speed=1;ui.refresh()})
 }
}
async function waitTown(p){
 await p.waitForFunction(()=>ui.mode==='town'&&game.scene.isActive('town')&&
  !game.scene.getScene('town').cameras.main.visible&&document.querySelector('#qingshui3d')?.offsetWidth>0,null,{timeout:90000})
}
module.exports={start3D,waitTown};
