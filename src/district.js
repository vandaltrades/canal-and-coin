import {mapDoors} from './venues.js';
import {blockStreet,walks} from './streets.js';
// Perspective landmarks are split at their sills. Street traffic and the hero
// sort between the layers, using the original saved tile coordinates.
import song from './capart/kaifeng-district.webp';
import liao from './capart/yanjing-district.webp';
import jin from './capart/dongjing-district.webp';
import {S} from './state.js';
import {at} from './town.js';
const plans={
 kaifeng:{url:song,box:[15.5,3.9,22,16],cuts:[[0,0,640,140,8],[0,140,160,105,15],[480,140,160,105,15],[0,245,216,48,17],[424,245,216,48,17]],
 lights:[[235,152],[405,152],[261,190],[379,190],[200,300],[440,300],[97,113],[542,114]]},
 yanjing:{url:liao,box:[15,2,23,16],cuts:[[0,0,370,94,5],[420,0,220,94,5],[0,94,203,185,13],[459,94,181,82,10],[520,176,120,82,14]],
 lights:[[363,65],[428,65],[175,170],[200,170],[260,214],[282,311],[109,310],[578,145]]},
 dongjing:{url:jin,box:[14,4,25,16],cuts:[[0,0,150,132,9],[150,0,273,105,8],[460,87,150,65,10],[0,173,110,47,14],[112,199,105,52,17],[0,279,298,63,20],[345,279,295,63,20],[229,246,183,39,20]],
 lights:[[177,67],[402,67],[107,112],[285,305],[365,305],[79,191],[145,221],[552,136]]}
};
export function preloadDistricts(sc){
 for(const [id,p] of Object.entries(plans))sc.load.image('district-'+id,p.url)
}
export function frameSquare(sc){
 const p=plans[S.visiting];if(!p||!S.town.capd)return;
 const [l,t,w,h]=p.box,cam=sc.cameras.main;
 // Keep the skyline visible at arrival. Follow normally beyond the square.
 const cx=(l+w/2)*32,cy=(t+h/2)*32-10;
 const clamp=(x,r)=>Math.max(-r,Math.min(r,x));
 cam.setFollowOffset(clamp(sc.hp.x-cx,Math.min(114,cam.width/cam.zoom*.21)),clamp(sc.hp.y-cy,Math.min(95,cam.height/cam.zoom*.21)));
}
export function buildDistrict(sc,decline){
 const id=S.visiting,p=plans[id],key='district-'+id;
 if(!p||!sc.textures.exists(key)||!S.town.court)return false;
 const [l,t,w,h]=p.box,left=l*32,top=t*32,W=w*32,H=h*32;
 // Leave older or modified layouts intact when a working building occupies the square.
 for(let y=Math.ceil(t);y<t+h;y++)for(let x=Math.ceil(l);x<Math.floor(l+w);x++)if(at(x,y)?.bi>=0)return false;
 // Align the northern arch with the saved north road at column 26.
 const mapX=x=>id!=='yanjing'?x:x<=270?x*211/270:x<=430?x-59:371+(x-430)*269/210;
 const source=sc.textures.get(key).getSourceImage();
 const artKey=id==='yanjing'?key+'-aligned':key;
 if(!sc.textures.exists(artKey)){
  const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
  const ctx=canvas.getContext('2d'),px=x=>Math.round(x*canvas.width/640);
  for(const [a,b] of [[0,270],[270,430],[430,640]]){
   ctx.drawImage(source,px(a),0,px(b)-px(a),canvas.height,px(mapX(a)),0,px(mapX(b))-px(mapX(a)),canvas.height)
  }
  sc.textures.addCanvas(artKey,canvas)
 }
 const tex=sc.textures.get(artKey),src=tex.getSourceImage();
 const X=x=>Math.round(mapX(x)*src.width/640),Y=y=>Math.round(y*src.height/360);
 const add=im=>{sc.capImgs.push(im);return im};
 const layer=(x,y,a,b,d)=>{
  const k='slice'+x+'-'+y+'-'+a+'-'+b;
  if(!tex.has(k))tex.add(k,0,X(x),Y(y),X(x+a)-X(x),Y(y+b)-Y(y));
  const im=add(sc.add.image(left+W*X(x)/src.width,top+H*Y(y)/src.height,artKey,k).setOrigin(0).setScale(W/src.width,H/src.height).setDepth(d));
  if(decline)im.setTint(0x928779);
 };
 layer(0,0,640,360,.45);
 for(const [x,y,a,b,row] of p.cuts){
  layer(x,y,a,b,row*32-.5)
 }
 const point=(x,y)=>[left+W*mapX(x)/640,top+H*y/360];
 mapDoors(sc,point);
 const lights=p.lights.map(([x,y])=>add(sc.add.image(...point(x,y),'fx_glow').setDepth(800001).setBlendMode('ADD').setScale(.55).setAlpha(0)));
 const movers=[];
 function walk(key,x,y,end,speed,scale=1){
  const [px,py]=point(x,y),im=add(sc.add.image(px,py,key).setOrigin(.5,1).setDepth(py).setScale(scale));
  movers.push({im,px,py,range:(mapX(end)-mapX(x))*W/640,speed})
 }
 if(!decline){
  if(id==='kaifeng'){
   walk('l_wupeng0',32,328,153,4700,1.45);walk('l_wupengc0',463,330,594,5400,1.45)
  }else if(id==='yanjing'){
   walk('l_horse0',338,232,367,3200,1.58);walk('l_horse0',374,292,399,4700,1.63)
  }else walk('l_dog0',242,216,340,2300)
 }
 const steam=id==='dongjing'?[[106,107]]:id==='kaifeng'?[[554,208],[582,208]]:[[168,278]];
 const smoke=steam.map(([x,y])=>{const [px,py]=point(x,y);return {px,py,im:add(sc.add.image(px,py,'l_smoke').setDepth(py+1))}});
 sc.capTw.push(sc.time.addEvent({delay:90,loop:true,callback:()=>{
  const now=sc.time.now;
  for(const [i,im] of lights.entries())im.alpha=S.night&&!decline?.69+.09*Math.sin(now/153+i):0;
  for(const {im,px,py,range,speed} of movers){
   const a=now/speed;im.setPosition(px+range*(1-Math.cos(a))/2,py+Math.sin(now/190)).setFlipX(Math.sin(a)<0)
  }
  smoke.forEach(({im,px,py},i)=>{const f=(now/2200+i*.45)%1;im.setPosition(px+6*f,py-28*f).setScale(.35+f).setAlpha(decline?0:.68*(1-f))})
 }}));
 for(const im of Object.values(sc.props))if(im.x>left&&im.x<left+W&&im.y>top&&im.y<top+H+28)im.setVisible(false);
 const routes=walks[id].map(([x,y,u,v=y])=>[point(x,y),point(u,v)].map(([px,py])=>[px/32-.5,(py+4)/32-1]));
 return {place:blockStreet(id,point),routes}
}

