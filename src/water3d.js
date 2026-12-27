import * as T from 'three';
import {detail} from './lod.js';
import {waterPaint} from './light3d.js';
import {boulder,quad,tube,reeds} from './qmodels.js';

// Filtered direction, channel coverage and depth in simulation coordinates.
// Neighbouring channels share samples at their bends and junctions.
export function waterways(scene,mesh,w,h,cell,level){
 const data=new Uint8Array(w*h*4),field=new T.DataTexture(data,w,h);
 field.minFilter=field.magFilter=T.LinearFilter;
 const wet=(x,z)=>x>=0&&z>=0&&x<w&&z<h&&cell(x,z);
 const wetCells=[],project=new T.Matrix4();
 function rebuild(){
  wetCells.length=0;
  for(let z=0;z<h;z++)for(let x=0;x<w;x++){
   const c=wet(x,z),k=4*(z*w+x);
   if(!c){data.set([128,128,0,0],k);continue}
   wetCells.push(x+.5,z+.5);
   const l=+!!wet(x-1,z),r=+!!wet(x+1,z),n=+!!wet(x,z-1),s=+!!wet(x,z+1);
   const dx=l+r,dz=n+s;
   const cross=(r-l)*(n-s);
   const dir=new T.Vector2(dx||.14,dz*(cross<0?-1:1)).normalize();
   const strength=c.t==='C'?.47:c.t==='S'||c.t==='L'?.23:.96;
   data[k]=128+dir.x*strength*125;data[k+1]=128+dir.y*strength*125;
   data[k+2]=255;data[k+3]=Math.min(255,68+38*(dx+dz)+(c.t==='S'?52:0))
  }
  field.needsUpdate=true
 }

 const mirror=new T.OrthographicCamera(),matrix=new T.Matrix4(),look=new T.Vector3();
 const target=new T.WebGLRenderTarget(512,320,{depthBuffer:true});
 const wakes=Array.from({length:8},()=>new T.Vector4());
 const wakeCount={value:0};
 scene.userData.wake=(x,z,dx,dz)=>{
  const length=Math.hypot(dx,dz);
  if(wakeCount.value<wakes.length&&length>.0001&&length<1)
   wakes[wakeCount.value++].set(x,z,dx/length,dz/length)
 };
 scene.userData.beginWater=()=>{wakeCount.value=0};
 const params={wakes:{value:wakes},wakeCount,channel:{value:field},extentWater:{value:new T.Vector2(w,h)},reflection:{value:target.texture},reflectVP:{value:matrix}};
 mesh.material.onBeforeCompile=shader=>waterPaint(shader,params);
 mesh.material.addEventListener('dispose',()=>{field.dispose();target.dispose()});
 mesh.receiveShadow=true;
 let last=-Infinity;
 // Render the actual banks, boats and buildings from below the waterline.
 // Keep the last view-projection matrix for stable reprojection between passes.
 const clip=[new T.Plane(new T.Vector3(0,1,0),-level)];
 scene.userData.reflect=(renderer,cam,time)=>{
  const scale=renderer.userDataScale||1;
  if(time>=last&&time-last<(scale<.9?220:100))return;
  cam.updateMatrixWorld();project.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  const p=project.elements;
  let visible=false;
  for(let i=0;i<wetCells.length;i+=2){
   const x=wetCells[i],z=wetCells[i+1];
   if(Math.abs(x*p[0]+level*p[4]+z*p[8]+p[12])<1+1/cam.right&&
      Math.abs(x*p[1]+level*p[5]+z*p[9]+p[13])<1+1/cam.top){visible=true;break}
  }
  if(!visible)return;
  last=time;
  const width=Math.min(640,Math.ceil(renderer.domElement.width*.38*scale));
  target.setSize(width,Math.max(1,Math.round(width*cam.top/cam.right)));
  mirror.copy(cam);mirror.position.y=2*level-cam.position.y;
  cam.getWorldDirection(look);look.y*=-1;
  mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up.y*=-1;
  mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();
  matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  const old=renderer.getRenderTarget(),planes=renderer.clippingPlanes,bg=scene.background;
  const shadows=renderer.shadowMap,auto=shadows.autoUpdate,dirty=shadows.needsUpdate;
  const hidden=scene.children.filter(o=>o.visible&&(o===mesh||o.isPoints||o.isLineSegments||o.userData.noMirror));
  for(const o of hidden)o.visible=false;
  const alpha=renderer.getClearAlpha();
  try{
   renderer.setClearAlpha(0);
   shadows.autoUpdate=shadows.needsUpdate=false;
   renderer.clippingPlanes=clip;scene.background=null;
   detail(3*(cam.top-cam.bottom)/target.height);
   renderer.setRenderTarget(target);renderer.render(scene,mirror)
  }finally{
   renderer.setClearAlpha(alpha);renderer.setRenderTarget(old);scene.background=bg;renderer.clippingPlanes=planes;
   shadows.autoUpdate=auto;shadows.needsUpdate=dirty;
   for(const o of hidden)o.visible=true
  }
 };
 return rebuild
}

// Along-bank coordinates keep the channel centre and bridge approach clear.
export function shorePlants(x,z,dx,dz,seed,scale=1){
 const point=(a,b,y)=>[x+scale*(a*dz+b*dx),y,z+scale*(a*dx+b*dz)];
 for(let i=0;i<4;i++){
  const a=.196*i-.29,b=.068*Math.sin(seed+i*5);
  const [u,y,v]=point(a,b,-.132);
  boulder(u,y,v,scale*(.075+.045*Math.cos(i+seed)),.072+.045*Math.sin(i*4+seed),.096*scale,i%2?0x897c59:0x777553)
 }
 reeds(true);
 const shift=.21*Math.sin(seed*2);
 for(let j=-4;j<=4;j++){
  const a=shift+j*.028,b=.047+.036*Math.sin(seed+j*5),H=scale*(.24+.11*Math.sin(seed+j*2));
  const reed=j%3===0,green=j%2?0x74893a:0xa9ac45;
  quad(point(a-.022,b,-.169),point(a+.022,b,-.169),point(a+j*.017,b+.066,H-.145),point(a+j*.008,b+.021,H*.5-.15),green);
  if(reed){
   const tip=point(a+.021,b,H-.08);
   tube(point(a,b,-.18),tip,.009*scale,0x697536,4);
   tube(tip,point(a+.028,b,H-.009),.017*scale,0x8c4f24,5)
  }
 }
 reeds(false)
}
