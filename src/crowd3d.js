// crowd3d.js: people of the same kind share their body parts, so each part is drawn once for the whole street
// instead of once for every person. The originals stay in the scene, on a layer only the pointer looks at.
import * as T from 'three';
export const TOUCH=1;
export function crowd(scene){
 const lots=new Map();
 // Hand a figure's parts over to the crowd. It keeps its joints, so walking and turning work as before.
 function join(a){
  a.shared=[];a.g.traverse(o=>{if(o.isMesh){o.layers.set(TOUCH);a.shared.push(o)}})
 }
 function room(o,need){
  const key=o.geometry.uuid;let lot=lots.get(key);
  if(lot&&lot.mesh.instanceMatrix.count>=need)return lot;
  const size=Math.max(16,need*2),mesh=new T.InstancedMesh(o.geometry,o.material,size);
  mesh.onBeforeRender=o.onBeforeRender;mesh.frustumCulled=false;mesh.receiveShadow=o.receiveShadow;mesh.renderOrder=o.renderOrder;
  mesh.raycast=()=>{};mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if(lot){mesh.instanceMatrix.array.set(lot.mesh.instanceMatrix.array);lot.mesh.removeFromParent();lot.mesh.dispose()}
  lot={mesh,n:lot?.n||0};lots.set(key,lot);scene.add(mesh);return lot
 }
 return {join,update(actors){
  for(const lot of lots.values())lot.n=0;
  for(const a of actors){
   if(!a.shared||!a.g.visible)continue;
   a.g.updateMatrixWorld();
   for(const o of a.shared){const lot=room(o,(lots.get(o.geometry.uuid)?.n||0)+1);o.matrixWorld.toArray(lot.mesh.instanceMatrix.array,lot.n++*16)}
  }
  for(const {mesh,n} of lots.values()){mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true}
 }}
}
