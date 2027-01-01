import {CITIES} from './city.js';
import {prepareCombat} from './combatView.js';
import {S,bus} from './state.js';
import {TOWNS} from './data.js';
import {hero} from './realm.js';
import {ui} from './ui.js';
import * as GFX from './gfx.js';
import {watch} from './glguard.js';

export function installQingshui(){
 const game=window.game,baseZoom=ui.setZoom.bind(ui);
 let village,world,view,mode,back,broken=false,zoom=2.25;
 const home=()=>TOWNS.find(t=>t.home);
 function close(){
  view?.hide(false);view=null;mode=null
 }
 function fallback(e){
  broken=true;close();village?.hide(false);
  const sc=game.scene.getScene(ui.mode);
  if(sc?.cameras?.main)sc.cameras.main.visible=true;
  console.error('3D unavailable',e);ui.toast('Continuing in 2D')
 }
 const ready=Promise.all([import('./qvillage.js'),import('./world3d.js')]).then(([a,b])=>{
  village=a.createVillage();window.VILLAGE3D=village;watch(village.renderer.domElement);world=b.world;ui.has3d=true;prepareCombat()
 }).catch(fallback);
 bus.on('scene',next=>{
  if(mode==='realm'&&next==='town'&&['kaifeng','yanjing','dongjing'].includes(S.visiting))zoom=1;
  if(mode==='town')zoom=ui.zoom;
  if(mode==='town'&&next==='realm')baseZoom(1.75);
  close()
 });
 game.events.on('poststep',(time,dt)=>{
  if(!world||broken)return;
  const next=ui.mode;
  try{
   if(!['realm','town','court','venue'].includes(next)||next==='realm'&&ui.zoom<=1){if(view)close();return}
   // The battle card covers the map, so all the drawing goes to the fight.
   if(ui.modalOpen&&view&&mode===next&&document.getElementById('btlcv'))return;
   const sc=game.scene.getScene(next);
   if(!sc?.scene.isActive()||!sc.cameras.main)return;
   if(mode!==next){
    close();
    if(next==='town'){
     if(!sc.hp)return;
     ui.zoom=zoom;view=village;view.start(sc,zoom)
    }else view=world(village.renderer,next,sc);
    mode=next
   }
   view.render(time,dt);
   if(!ui.modalOpen&&GFX.sample(dt))ui.toast('Switched to faster graphics. You can change it in the menu.')
  }catch(e){fallback(e)}
 });
 ui.setZoom=z=>{
  if(ui.modalOpen)return;
  if(!broken&&mode==='town'){
   if(z<.85){
    back=S.visiting?null:{town:S.town,x:S.hero.x,y:S.hero.y};
    bus.emit('leaveTown');return
   }
   ui.zoom=Math.max(.85,Math.min(5,z));view.zoom(ui.zoom);return
  }
  if(!broken&&ui.mode==='realm'&&z>2.65&&z>ui.zoom&&!hero.goal&&!S.visiting){
   const h=home(),cam=game.scene.getScene('realm')?.cameras.main;
   if(h&&Math.abs(S.hero.rx-h.x-.5)<=2.5&&Math.abs(S.hero.ry-h.y-.5)<=2.5&&cam?.worldView.contains((h.x+1)*32,(h.y+1)*32)){
    const same=back?.town===S.town&&h.gate?.[0]===S.hero.rx&&h.gate?.[1]===S.hero.ry;
    zoom=1.25;bus.emit('enterTown',same?{zoomReturn:back}:undefined);back=null;return
   }
   const city=TOWNS.find(t=>!t.home&&CITIES[t.id]&&
    ((S.hero.rx>=t.x&&S.hero.rx<=t.x+1&&S.hero.ry>=t.y&&S.hero.ry<=t.y+1)||
     (t.gate?.[0]===S.hero.rx&&t.gate?.[1]===S.hero.ry)));
   if(city&&cam?.worldView.contains((city.x+1)*32,(city.y+1)*32)){
    zoom=1.45;bus.emit('enterCity',city.id);return
   }
  }
  // The 3D realm stops at its widest view. The flat atlas opens only from its own button.
  baseZoom(!broken&&world&&ui.mode==='realm'&&ui.zoom>1?Math.max(1.25,z):z)
 };
 ui.atlas=()=>{baseZoom(1);ui.toast('The atlas. Zoom in to return to the 3D map.')};
 return ready
}
