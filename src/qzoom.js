import {S,bus} from './state.js';
import {TOWNS} from './data.js';
import {ui} from './ui.js';

// Own only the band above the home gate. Keep travel, saves and away cities in Phaser.
export function installQingshui(){
 const game=window.game,baseZoom=ui.setZoom.bind(ui);
 let back=null,view,active=false,broken=false,transition=false,cover=null,entryZoom=2.25;
 const town=()=>game.scene.getScene('town');
 const home=()=>TOWNS.find(t=>t.home);
 function canEnter(){
  const h=home(),cam=game.scene.getScene('realm')?.cameras.main;
  if(!h||!cam||S.visiting||S.hero.goal||ui.modalOpen)return false;
  const dx=S.hero.rx-h.x,dy=S.hero.ry-h.y;
  return dx>=-2&&dx<=3&&dy>=-2&&dy<=3&&cam.worldView.contains((h.x+1)*32,(h.y+1)*32)
 }
 function release(){
  transition=false;
  if(cover){
   const old=cover;cover=null;
   old.animate([{opacity:1},{opacity:0}],{duration:420}).finished.then(()=>old.remove())
  }
 }
 function fallback(e){
  broken=true;active=false;release();view?.hide(false);
  if(town()?.cameras?.main)town().cameras.main.visible=true;
  console.error('Qingshui 3D',e);ui.toast('3D unavailable. Continuing in the 2D town.')
 }
 const ready=import('./qvillage.js').catch(fallback);
 function open(){
  if(broken||active||ui.mode!=='town'||S.visiting)return;
  ready.then(m=>{
   if(!m||active||ui.mode!=='town'||S.visiting||!town().scene.isActive())return;
   view??=m.createVillage();active=true;ui.zoom=entryZoom;
   view.start(town(),ui.zoom);entryZoom=2.25;release()
  }).catch(fallback)
 }
 bus.on('scene',mode=>{
  if(mode==='town'&&!S.visiting){back=null;open();return}
  if(active){
   active=false;view.hide(mode==='realm');
   if(mode==='realm')baseZoom(1.75)
  }
  release()
 });
 game.events.on('poststep',(time,delta)=>{
  if(!active)return;
  if(ui.mode!=='town'||S.visiting||!town().scene.isActive()){active=false;view.hide(false);return}
  try{view.render(time,delta)}catch(e){fallback(e)}
 });
 ui.setZoom=z=>{
  if(transition||ui.modalOpen)return;
  if(active){
   if(z<.85){
    back={town:S.town,x:S.hero.x,y:S.hero.y};
    bus.emit('leaveTown');return
   }
   ui.zoom=Math.max(.85,Math.min(5,z));view.zoom(ui.zoom);return
  }
  if(!broken&&ui.mode==='realm'&&z>2.65&&z>ui.zoom&&canEnter()){
   transition=true;entryZoom=1.25;
   game.events.once('postrender',()=>{
    if(ui.mode!=='realm'||!canEnter()){release();return}
    const c=game.canvas;
    cover=document.createElement('canvas');cover.width=c.width;cover.height=c.height;
    cover.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
    cover.getContext('2d').drawImage(c,0,0);
    const h=home(),cam=game.scene.getScene('realm').cameras.main;
    const u=((h.x+1)*32-cam.worldView.x)/cam.worldView.width;
    const v=((h.y+1)*32-cam.worldView.y)/cam.worldView.height;
    cover.style.transformOrigin=(100*u)+'% '+(100*v)+'%';
    document.getElementById('view').append(cover);
    cover.animate([{transform:'scale(1)'},{transform:'scale(2.15)'}],{duration:650,fill:'forwards',easing:'ease-in-out'});
    const sameGate=back?.town===S.town&&home().gate?.[0]===S.hero.rx&&home().gate?.[1]===S.hero.ry;
    bus.emit('enterTown',sameGate?{zoomReturn:back}:undefined);back=null
   });return
  }
  baseZoom(z)
 }
}
