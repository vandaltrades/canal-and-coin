// heroes3d.js: the three hero cards on the title screen, drawn once from the game's own 3D models as a short walk
// cycle. The small renderer is given back to the browser as soon as the pictures are ready.
import * as T from 'three';
import {person} from './qmodels.js';
import {lighting} from './light3d.js';
const ROLE={wen:6,wu:13,fu:12},W=210,H=252,STEPS=8;
export function heroFrames(){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),out={};
 renderer.setSize(W,H,false);
 for(const [path,id] of Object.entries(ROLE)){
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-.6,.6,.72,-.72,.1,20);
  const sun=new T.DirectionalLight(0xfff0d4,2),sky=new T.HemisphereLight(0xfff6e3,0xb0a090,1.7);sun.position.set(3,6,5);scene.add(sun,sky);
  const light=lighting(scene,sun,sky,'portrait'),a=person(scene,id,0,0,0,1.23);
  a.root.rotation.y=-Math.PI/2+.42;
  cam.position.set(0,2.1,8);cam.lookAt(0,.6,0);
  out[path]=[];
  for(let i=0;i<=STEPS;i++){
   const f=i<STEPS?Math.sin(i/STEPS*Math.PI*2):0;
   for(let k=0;k<2;k++){a.legs[k].rotation.z=(k?-1:1)*f*.46;a.arms[k].rotation.z=(k?1:-1)*f*.36}
   a.root.position.y=.03*Math.abs(f);
   light(0,cam);renderer.render(scene,cam);out[path].push(renderer.domElement.toDataURL('image/webp',.9))
  }
 }
 renderer.dispose();renderer.forceContextLoss();
 return out
}
