import * as T from 'three';
import * as Q from './qmodels.js';
import {gait,reins} from './traffic3d.js';

// Sample the town horse rig once. A pose is a set of local transforms,
// so every rider shares geometry, even with different strides and headings.
export function mounts(scene,count,selectable,enemy=false){
 if(!count)return null;
 const root=new T.Group(),rig=Q.horse(root,0),a=Q.person(root,enemy?18:13,0,0,0,1.23);
 Q.seatRider(a);a.arms[1].rotation.z=.17;reins(rig,a);
 Q.tube([0,0,0],[0,-1.85,0],.024,0x793b1a,6);
 Q.tube([0,-1.85,0],[0,-2.07,0],.07,0xe3dbbb,6,.002);
 const lance=Q.finish(a.arms[1]);lance.position.y=-.19;lance.rotation.z=2.87;
 const parts=[],poses=[],frame=new T.Matrix4(),visible=[],remote=[];
 function batch(mesh,records){
  const m=new T.InstancedMesh(mesh.geometry,mesh.material,count);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.material.onBeforeCompile=()=>{};
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
  m.units=records;selectable(m,'Cavalry');scene.add(m);return m
 }
 root.traverseVisible(m=>{if(m.isMesh)parts.push([m,batch(m,visible)])});
 for(let i=0;i<34;i++){
  const phase=i*Math.PI/16,attack=i>32;
  a.root.position.y=.759+gait(rig,phase,i<32?1:0,phase,true);
  lance.rotation.z=attack?1.6:2.87;
  a.arms[1].rotation.x=attack?-.4:0;
  reins(rig,a);root.updateMatrixWorld(true);
  poses.push(parts.map(([src])=>src.matrixWorld.clone()))
 }
 // A lighter silhouette for distant riders. The same soldiers remain pickable.
 const chest=0x914821;
 Q.tube([-.55,.75,0],[.52,.75,0],.28,chest,8,.24);
 Q.tube([.32,.77,0],[.71,1.33,0],.22,chest,7,.13);
 Q.tube([.65,1.34,0],[1,1.14,0],.156,chest,6,.082);
 for(const x of [-.43,.42])for(const z of [-.16,.16])Q.tube([x,0,z],[x,.76,z],.051,0x483329,5,.088);
 Q.tube([0,.93,0],[0,1.51,0],.18,enemy?0x225681:0xbe3424,7,.21);
 Q.tube([0,1.51,0],[0,1.83,0],.16,0x25303c,7);
 Q.tube([.28,1.13,.18],[.71,2.34,.18],.025,0x61321b,5);
 const far=batch(Q.finish(new T.Group()),remote);
 far.castShadow=false;
 function upload(m,n){
  m.count=n;m.visible=n>0;m.boundingSphere=null;
  if(n){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,n*16);m.instanceMatrix.needsUpdate=true}
 }
 return {
  reset(){visible.length=remote.length=0},
  draw(u,matrix,distant){
   if(distant){far.setMatrixAt(remote.length,matrix);remote.push(u);return}
   const pose=poses[u.walk?Math.floor(u.stride*16/Math.PI)&31:u.strike?33:32];
   for(let j=0;j<parts.length;j++)parts[j][1].setMatrixAt(visible.length,frame.multiplyMatrices(matrix,pose[j]));
   visible.push(u)
  },
  finish(){for(const [,m] of parts)upload(m,visible.length);upload(far,remote.length)}
 }
}
