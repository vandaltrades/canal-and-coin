import folk from './capart/roadfolk.webp';
import {stepFrame} from './cast.js';
import road from './capart/road.webp';
import riders from './capart/riders.webp';

export function loadRoad(sc){
 sc.load.image('road-folk',folk);
 sc.load.image('road-art',road);
 sc.load.image('mounted-art',riders)
}
export function registerRoad(sc){
 const piece=(name,src,x,y,w,h,height)=>{
  if(sc.textures.exists(name))return;
  const c=document.createElement('canvas');c.height=height;c.width=Math.round(w*height/h);
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.drawImage(sc.textures.get(src).getSourceImage(),x,y,w,h,0,0,c.width,height);
  sc.textures.addCanvas(name,c)
 };
 for(const [name,...rect] of [
  ['outlaw-camp',82,26,462,389,46],['outlaw-keep',657,10,566,400,64],
  ['draft-down',212,432,205,388,38],['draft-up',831,432,204,388,38],
  ['wagon-down',138,857,328,366,35],['wagon-up',764,857,343,312,30]
 ])piece(name,'road-art',...rect);
 for(const [j,d] of ['down','up','side'].entries()){
  piece('mounted-envoy-'+d,'road-folk',[100,470,778][j],401,[264,262,421][j],470,49);
  for(const [name,y,h,x,w] of [
   ['bandit',15,372,[126,493,868],[222,220,182]],
   ['builder',883,400,[85,466,866],[288,276,206]]
  ]){
   const key=name+'-'+d;
   piece(key,'road-folk',x[j],y,w[j],h,38);
   const src=sc.textures.get(key).getSourceImage();
   if(name==='bandit'&&d==='side'){
    for(const id of ['bandit','q3_banditred','q3_banditgrey','rebel']){
     for(const [pose,shift] of [['a0',-3],['a1',2],['a2',6],['a3',1],['h',-5],['k',-2]]){
      const key='c_'+id+'_'+pose;
      if(sc.textures.exists(key))continue;
      const c=document.createElement('canvas');c.width=40;c.height=50;
      c.getContext('2d').drawImage(stepFrame(src,32,50,pose==='a2'?1:0),4+shift,0);
      sc.textures.addCanvas(key,c)
     }
    }
   }
   for(const id of name==='builder'?['builder0','builder1']:['bandit','q3_banditred','q3_banditgrey','rebel']){
    for(const f of [0,1,2,3,'i']){
     const texture='c_'+id+'_'+d+f;
     if(!sc.textures.exists(texture))sc.textures.addCanvas(texture,stepFrame(src,32,50,f))
    }
   }
  }
 }
 for(const [j,kind] of ['song','liao','jin'].entries()){
  const [y,h]=[[1,404],[412,401],[815,424]][j];
  for(const [d,x,w] of [['down',140,194],['up',511,202],['side',828,372]])
   piece('mounted-'+kind+'-'+d,'mounted-art',x,y,w,h,49)
 }
}
export function riderKey(kind,dir){
 return 'mounted-'+(kind==='envoy'?'envoy':/liao|xia/.test(kind)?'liao':/jin/.test(kind)?'jin':'song')+'-'+dir
}
export function ride(im,kind,x,y,dx,dy,moving,time){
 if(dx||dy){im.heading=Math.abs(dy)>Math.abs(dx)?dy<0?'up':'down':'side';im.west=im.heading==='side'&&dx<0}
 const bob=moving?Math.round(Math.sin(time/78)*1.5):0;
 return im.setTexture(riderKey(kind,im.heading||'down')).setFlipX(!!im.west).setPosition(x,y+bob).setDepth(y+1)
}
