// v1.28 (Alvin: lag, then a black screen while playing): the animated water under the map used to be one tile sprite as big as
// the whole map. Phaser gives every tile sprite its own canvas and GPU texture of that size (3200x2624 on the realm map,
// 2304x1728 in town, about 50 MB more memory on each scene change). This one only covers what the camera sees,
// and its pattern offset follows the view so the water still sits still in the world and drifts the same way.
const M=64;
export function waterLayer(scene,depth=-2){const cam=scene.cameras.main;const w0=Math.ceil(scene.scale.width/Math.max(.25,cam.zoom))+2*M,h0=Math.ceil(scene.scale.height/Math.max(.25,cam.zoom))+2*M;
 const w=scene.add.tileSprite(0,0,w0,h0,'water').setOrigin(0).setDepth(depth);
 const sync=()=>{if(!w.active)return;const v=cam.worldView,t=scene.time.now;const vw=v.width||scene.scale.width/cam.zoom,vh=v.height||scene.scale.height/cam.zoom;
  const ww=Math.ceil(vw)+2*M,hh=Math.ceil(vh)+2*M;if(w.width<ww||w.height<hh)w.setSize(Math.max(w.width,ww),Math.max(w.height,hh));
  const x=Math.floor((v.width?v.x:cam.scrollX)-M),y=Math.floor((v.height?v.y:cam.scrollY)-M);w.setPosition(x,y);w.tilePositionX=x+t*.006;w.tilePositionY=y+Math.sin(t/1800)*6};
 scene.events.on('postupdate',sync);scene.events.once('shutdown',()=>scene.events.off('postupdate',sync));sync();return w}
