import {gateway} from './pass3d.js';
import {equip,drawCart} from './traffic3d.js';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import * as Q from './qmodels.js';
import {mounts} from './siegeCavalry.js';
import {fieldBattle} from './fieldOrders.js';

const {sin,cos,abs,min,max,PI}=Math;
const red=0xb43823,blue=0x225681,gold=0xe7b95e;
function landscape(scene,land){
 const {radius:r,w,kind,height}=land;
 let seed=1+land.x*101+land.y;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ground=new T.PlaneGeometry(2*r,2*r,w-1,w-1);
 ground.rotateX(-PI/2);
 const pos=ground.attributes.position,colors=[],trees=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=height[i],k=kind[i];
  pos.setY(i,h);
  const c=new T.Color([0x929b55,0xc7a673,0x59673b,h>-.38?0xb8a378:0x46817d][k]);
  if(k===3)c.multiplyScalar(1+.24*sin(x*.87+z*5+cos(x*2)));
  if(!k)c.lerp(new T.Color(0xc2ae63),.38+.26*sin(x*.22+cos(z*.32))+.13*sin(z*.61));
  if(h>1)c.lerp(new T.Color(0x827664),min(1,h/6));
  c.multiplyScalar(.72+rand()*.31+.09*sin(x*.37+z*.21));colors.push(c.r,c.g,c.b);
  if(k===2&&rand()<.087||k===0&&rand()<.007&&abs(z)>24)trees.push([x,h,z])
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();
 const bytes=new Uint8Array(256*256*4);
 for(let i=0;i<bytes.length;i+=4){
  const f=155+rand()*80+13*sin(i*.037);
  bytes.set([f,f,f,255],i)
 }
 const tex=new T.DataTexture(bytes,256,256);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(r/5,r/5);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 // Share the full-resolution vertex buffers. Separate tile indices let
 // Three reject terrain outside the view for both drawing and mouse picks.
 const earth=new T.Group(),soil=new T.MeshLambertMaterial({vertexColors:true,map:tex});
 scene.add(earth);
 const tile=r>100?48:w;
 for(let j=0;j<w-1;j+=tile)for(let i=0;i<w-1;i+=tile){
  const geo=new T.BufferGeometry(),width=min(tile,w-i-1),depth=min(tile,w-j-1);
  for(const [name,attr] of Object.entries(ground.attributes))geo.setAttribute(name,attr);
  const index=new Uint32Array(width*depth*6),bounds=new T.Box3(),v=new T.Vector3();
  for(let k=0;k<=depth;k++){
   const start=((j+k)*(w-1)+i)*6;
   if(k<depth)index.set(ground.index.array.subarray(start,start+width*6),k*width*6);
   for(let n=0;n<=width;n++)bounds.expandByPoint(v.fromBufferAttribute(pos,(j+k)*w+i+n))
  }
  geo.setIndex(new T.BufferAttribute(index,1));
  geo.boundingBox=bounds;geo.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  const patch=new T.Mesh(geo,soil);patch.receiveShadow=true;earth.add(patch)
 }
 const water=new T.Mesh(new T.PlaneGeometry(2*r,2*r),new T.MeshPhongMaterial({color:0x4d8184,shininess:35,transparent:true,opacity:.51}));
 water.rotation.x=-PI/2;water.position.y=-.22;scene.add(water);
 // Cluster the static vegetation so the camera can reject whole
 // patches instead of submitting the entire province on every frame.
 const patches=new Map();
 function patch(x,z){
  const key=Math.floor(x/48)+65536*Math.floor(z/48);
  if(!patches.has(key))patches.set(key,{grass:[],trees:[]});
  return patches.get(key)
 }
 for(const tree of trees)patch(tree[0],tree[2]).trees.push(tree);
 Q.begin(173);
 for(let i=0;i<r*r*3;i++){
  const x=(rand()-.5)*2*r,z=(rand()-.5)*2*r,k=land.tile(x,z);
  if(k===1||k===3)continue;
  const y=land.h(x,z)-.023;
  patch(x,z).grass.push([x,y,z,rand(),rand()])
 }
 for(const region of patches.values()){
  if(!region.grass.length)continue;
  for(const [x,y,z,size,tint] of region.grass){
  Q.quad([x-.04,y,z],[x+.04,y,z],[x+.06,y+.08+size*.23,z+.03],[x+.04,y+.11,z+.03],tint<.5?0x868636:0xd1b463)
 }
 const grass=Q.finish(scene,false);grass.material.onBeforeCompile=()=>{};
 }
 if(trees.length){
  Q.conifer(0,0,0,1,false,true);const pine=Q.finish(new T.Group());
  pine.material.onBeforeCompile=()=>{};
  for(const {trees} of patches.values()){
  if(!trees.length)continue;
  const m=new T.InstancedMesh(pine.geometry,pine.material,trees.length),o=new T.Object3D();
  trees.forEach(([x,y,z],i)=>{o.position.set(x,y-.08,z);o.scale.setScalar(.75+rand()*1.86);o.rotation.y=rand()*6;o.updateMatrix();m.setMatrixAt(i,o.matrix)});
  m.castShadow=true;scene.add(m)
  }
 }
 return earth
}

export function fieldView(canvas,host,stats,land,complete){
 const sim=fieldBattle(stats,land),{ranks,sides}=sim;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.14,max(480,land.radius*4));
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(min(ranks.length>5000?1:1.35,devicePixelRatio));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const sky=0xecd9b5;
 scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,64,145);
 const sun=new T.DirectionalLight(0xffe0aa,2.35);
 scene.add(sun,sun.target,new T.HemisphereLight(0xf7ebcf,0x918060,1.43));
 sun.position.set(-46,58,-32);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:.1,far:190});
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.02;sun.shadow.bias=-.00018;
 const orbit=new OrbitControls(cam,canvas);
 orbit.mouseButtons={LEFT:null,MIDDLE:T.MOUSE.ROTATE,RIGHT:null};
 orbit.minDistance=5;orbit.maxDistance=land.radius*1.9;orbit.maxPolarAngle=1.36;
 const earth=landscape(scene,land),ray=new T.Raycaster(),point=new T.Vector3();
 if(stats.gate){
  const g=new T.Group(),{a,b}=stats.gate;
  gateway(g,stats.gate,!!stats.gate.defending,true);g.scale.setScalar(5.5);
  g.position.y=.07;g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  g.traverse(m=>{if(m.isMesh)m.material.onBeforeCompile=()=>{}});
  scene.add(g)
 }
 const dummy=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4(),clip=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),2);
 const batches=[];
 function make(geo,n,material){
  const m=new T.InstancedMesh(geo,material,n);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.units=[];scene.add(m);batches.push(m);return m
 }
 function batch(n){
  const src=Q.finish(new T.Group());src.material.onBeforeCompile=()=>{};
  return make(src.geometry,n,src.material)
 }
 function put(m,u,transform){
  m.setMatrixAt(m.units.length,transform);m.units.push(u)
 }
 const {tube,box}=Q;
 const standards=[];
 const commandFlag=new T.Group();scene.add(commandFlag);
 tube([0,0,0],[0,1.87,0],.026,0x683917,6);
 tube([0,1.87,0],[0,2.1,0],.07,gold,6,.001);
 Q.quad([0,1.83,0],[.78,1.83,0],[.55,1.57,0],[0,1.57,0],gold);
 Q.quad([0,1.56,0],[.55,1.56,0],[.83,1.34,0],[0,1.34,0],red);
 Q.finish(commandFlag).material.onBeforeCompile=()=>{};
 for(const [side,team] of sides.entries()){
  const soldiers=team.filter(u=>u.type==='foot');
  for(let i=0;i<soldiers.length;i+=44){
   const block=soldiers.slice(i,i+44);
   const pole=new T.Group();scene.add(pole);
   tube([0,0,0],[0,3.55,0],.035,0x513322,6);
   tube([0,3.55,0],[0,3.84,0],.088,gold,6,.002);
   const carrier=Q.finish(pole);carrier.material.onBeforeCompile=()=>{};
   const fabric=new T.PlaneGeometry(1.14,1.46,8,6);
   fabric.translate(.58,2.7,0);
   const colors=[],pos=fabric.attributes.position;
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j);
    const border=x<.15||x>1||y>3.28||y<2.15;
    const c=new T.Color(border||Math.abs(x-.58)+Math.abs(y-2.7)<.28?gold:side?blue:red);colors.push(c.r,c.g,c.b)
   }
   fabric.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const cloth=new T.Mesh(fabric,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
   pole.add(cloth);standards.push({block,pole,pos,man:block[Math.floor(block.length/2)]})
  }
 }
 for(const [side,team] of sides.entries()){
  const coat=side?blue:red;
  for(const type of ['foot','bow']){
   const group=team.filter(u=>u.type===type),n=group.length;if(!n)continue;
   const bow=type==='bow';
   tube([0,.32,0],[0,.79,0],.223,coat,9,.167);
   tube([0,.56,0],[0,.81,0],.169,0x35363b,9,.196);
   tube([0,.55,0],[0,.61,0],.193,gold,9);
   tube([0,.82,0],[0,1.06,0],.161,0xdc9f75,9);
   for(const sign of [-1,1]){
    box(sign*.065,.944,.15,.031,.045,.028,0x35231e);
    tube([sign*.17,.78,0],[sign*.208,.63,.21],.079,coat,7,.054)
   }
   tube([0,1.012,0],[0,1.161,0],bow?.275:.203,bow?0xd4a253:0x2e3843,10,.088);
   tube([0,1.16,0],[0,1.33,-.12],.066,coat,6,.01);
   if(!bow){
    tube([-.17,.66,.19],[-.17,.66,.26],.201,0x602e26,10);
    tube([-.17,.66,.27],[-.17,.66,.28],.149,gold,9);
    tube([-.17,.66,.28],[-.17,.66,.31],.111,coat,9)
   }else box(-.16,.52,-.18,.115,.47,.133,0x704425);
   const body=batch(n);
   if(bow){
    for(const j of [-1,1]){
     tube([0,0,.16],[0,j*.47,0],.023,0x633a20,6);tube([0,j*.47,0],[0,0,-.067],.009,0xeee1bd,4)
    }
   }else{
    tube([0,-.49,0],[0,1.1,0],.022,0x674229,5);tube([0,1.1,0],[0,1.31,0],.06,0xe8e5d6,5,.001);
    tube([0,.98,0],[0,1.09,0],.046,coat,6)
   }
   const weapon=batch(n);
   tube([0,-.419,0],[0,0,0],.06,0x322828,6,.08);box(0,-.435,.032,.14,.082,.18,0x252022);
   const boots=batch(2*n);
   tube([0,.32,0],[0,.82,0],.214,coat,6,.17);
   tube([0,.82,0],[0,1.04,0],.16,0xdc9f75,6);
   tube([0,1.01,0],[0,1.18,0],bow?.275:.204,bow?0xd4a253:0x343339,7,.09);
   if(bow)box(-.15,.55,-.17,.12,.46,.13,0x704425);
   else tube([.17,.2,0],[.17,1.74,.25],.02,0x583722,4);
   // Distant infantry use a single instance transform. Rotate both legs
   // on the GPU with the same stride as the close-up articulated model.
   for(const sign of [-1,1]){
    const x=sign*.092;
    tube([x,.021,0],[x,.44,0],.06,0x322828,5,.08);
    box(x,.005,.032,.14,.082,.18,0x252022)
   }
   const far=batch(n);far.castShadow=false;
   const pos=far.geometry.attributes.position,legs=new Float32Array(pos.count);
   // Leg geometry is appended last, all below the hip. The preceding
   // quiver and staff both end with a vertex above the hip.
   for(let i=pos.count-1;i>=0;i--){
    const y=pos.getY(i);
    if(y>.441)break;
    if(y<.1||Math.abs(y-.44)<.001)legs[i]=Math.sign(pos.getX(i))
   }
   far.geometry.setAttribute('legSide',new T.BufferAttribute(legs,1));
   far.stride=new T.InstancedBufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage);
   far.geometry.setAttribute('strideAngle',far.stride);
   far.material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float legSide; attribute float strideAngle;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float a = legSide * strideAngle;
     vec2 p = position.yz - vec2(.44, 0.);
     transformed.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p + vec2(.44, 0.);
    `)
   };
   for(const u of group)Object.assign(u,{body,weapon,boots,far})
  }
 }
 const horses=sides.map((team,i)=>mounts(scene,team.filter(u=>u.mounted).length,()=>{},i===1));
 const ring=(color,size)=>{const m=make(new T.RingGeometry(size*.81,size,24).rotateX(-PI/2),ranks.length,new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.castShadow=false;return m};
 const selectedRing=ring(0xffef89,.58),broken=ring(0xff951f,.51);
 tube([0,0,-.48],[0,0,.48],.026,0x35241a,4);tube([0,0,.48],[0,0,.66],.055,0xf5ddb1,4,.001);
 const arrows=batch(ranks.length);arrows.castShadow=false;
 let selection=new Set(sides[0]),follow=null,paused=false,speed=1,done=false;
 function view(u){
  follow=u;const x=u?.px||0,z=u?.pz||0,y=land.h(x,z);
  if(!u&&stats.gate){
   const {a,b}=stats.gate;
   orbit.target.set(0,.65,0);cam.position.set((a[0]-b[0])*45,42,(a[1]-b[1])*45);orbit.update();return
  }
  if(!u&&stats.aid){
   const [a,b]=sim.column.exit;
   orbit.target.set(a*.21,y+.6,b*.21);
   cam.position.set(-stats.aid.dx*39,y+36,-stats.aid.dz*39);orbit.update();return
  }
  const wing=u&&u===sim.cavalry.leader;
  const range=wing?Math.min(46,Math.max(19,sim.cavalry.depth*2.14)):7;
  orbit.target.set(x,y+.6,z);cam.position.set(x,y+(u?range:44),z+(u?wing?range*.78:10:53));orbit.update()
 }
 view(null);
 let dirty=true;
 function resize(){dirty=true;const w=host.clientWidth,h=host.clientHeight;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false)}
 resize();window.addEventListener('resize',resize);
 const $=q=>host.querySelector(q);
 const controls=$('.war-tools'),mark=$('.war-unit'),phase=$('.war-phase');
 $('#btl-skip').hidden=true;
 controls.innerHTML=['All','Infantry · Q','Archers · R','Cavalry · C','Overview','Pause','1×','Withdraw','Lead · L','Regroup · G'].map((s,i)=>'<button data-f="'+i+'">'+s+'</button>').join(' ');
 const cavalry=sim.cavalry;
 const leadButton=controls.children[8],rallyButton=controls.children[9];
 leadButton.hidden=rallyButton.hidden=!cavalry.riders.length;
 const panel=document.createElement('div');
 panel.style.cssText='position:absolute;top:72px;left:15px;padding:13px 15px;width:190px;background:#231a11e6;border:1px solid #ac8552;color:#f2dfba;font:14px/1.45 Georgia;pointer-events:none';
 panel.innerHTML='<small style="color:#e8bd70">FIELD COMMAND · '+land.x+', '+land.y+(stats.gate?.defending?' · Hold the pass':'')+'</small><div class="unit"></div><hr style="border:0;border-top:1px solid #80613c">Click a soldier or drag a box.<br>Right-drag to draw ranks.<br>Right-click to move or attack.<br>WASD steers one soldier.<br>L leads the cavalry.<br>G regroups survivors.<br>Middle drag rotates the view.<br>Space pauses the battle.';
 host.append(panel);
 const aid=sim.column;
 if(!aid)controls.insertAdjacentHTML('beforeend','<button data-f="13" title="Keep the selected troops in place and engage approaching enemies">Hold · H</button>');
 let waypoint=false;
 if(aid){
  const [x,z]=aid.exit;
  const safe=new T.Mesh(new T.RingGeometry(2.5,2.8,48).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x70ffac,side:T.DoubleSide}));
  safe.position.set(x,land.h(x,z)+.14,z);scene.add(safe);
  const beacon=new T.Group();scene.add(beacon);beacon.position.set(x,land.h(x,z),z);
  tube([0,0,0],[0,4.3,0],.066,0x734823);
  box(.82,3.5,0,1.64,1.18,.06,0x178356);box(.82,3.5,0,.63,.65,.085,0xffdf80);Q.finish(beacon);
  for(const [i,u] of aid.units.entries()){
   const g=u.model=new T.Group();scene.add(g);
   if(aid.cart){g.scale.setScalar(1.45);u.cart=equip(g,{seed:1})}
   else u.person=Q.person(g,[9,3,11,2,7][i%5],0,0,0,i%5===3?.86:1.24);
   g.traverse(o=>{if(o.isMesh)o.material.onBeforeCompile=()=>{}})
  }
  panel.innerHTML='<small style="color:#e8bd70">ROAD AMBUSH · '+land.x.toFixed(1)+', '+land.y.toFixed(1)+'</small><div class="unit"></div><div class="count" style="color:#a5f7be"></div><hr>Reach the green flag or rout the bandits.<br>Click a guard. WASD steers.<br>Right-click to move or attack. Right-drag for ranks.<br>Route sets a waypoint for the column.<br>Space pauses.';
  controls.insertAdjacentHTML('beforeend','<button data-f="10">Run to safety</button> <button data-f="11">Hold column</button> <button data-f="12">Route</button>');
  controls.children[7].textContent='Abandon';
  if(!sides[0].length)for(const i of [0,1,2,3])controls.children[i].hidden=true
 }
 const drag=document.createElement('div');drag.style.cssText='position:absolute;pointer-events:none;background:#efd67724;border:1px solid #ffe9a3;display:none;transform-origin:left center';host.append(drag);
 const keys=new Set(),types=['','foot','bow','horse'];
 let down=null;
 const single=()=>selection.size===1?selection.values().next().value:null;
 function choose(type,cycle=false){
  const units=sides[0].filter(u=>u.hp&&(!type||u.type===type));
  if(!units.length)return;
  if(cycle){const u=units[(units.indexOf(single())+1)%units.length];selection=new Set([u]);view(u)}
  else{selection=new Set(units);follow=null}
 }
 function lead(rally=false){
  keys.clear();
  if(!rally&&cavalry.leader&&single()===cavalry.leader){cavalry.release();return}
  let u=cavalry.leader;
  if(!u?.hp)u=cavalry.take(single());
  else if(rally)cavalry.rally();
  if(!u)return;
  selection=new Set([u]);view(u)
 }
 function action(i){
  if(i<4)choose(types[i]);
  if(i===4)view(null);
  if(i===13&&selection.size){keys.clear();sim.hold(selection)}
  if(i===5){paused=!paused;controls.children[i].textContent=paused?'Resume':'Pause'}
  if(i===6){speed=3-speed;controls.children[i].textContent=speed+'×'}
  if(i===7){
   if(!aid||controls.children[7].dataset.confirm)sim.withdraw();
   else{paused=true;controls.children[5].textContent='Resume';controls.children[7].dataset.confirm=1;controls.children[7].textContent='Confirm loss'}
  }else if(aid){
   delete controls.children[7].dataset.confirm;controls.children[7].textContent='Abandon';
   waypoint=i===12;controls.children[12].classList.toggle('chosen',waypoint);
   if(i===10||i===11){aid.move(i===10?aid.exit:null);sim.started=true}
  }
  if(i===8||i===9)lead(i===9)
 }
 controls.onclick=e=>{if(e.target.dataset.f!=null)action(+e.target.dataset.f)};
 function key(e){
  if(done||e.ctrlKey||e.altKey||e.metaKey)return;
  if(!['KeyH','KeyL','KeyG','KeyQ','KeyR','KeyC','KeyW','KeyA','KeyS','KeyD','Space','Escape'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==='keyup'){keys.delete(e.code);return}
  if(e.repeat)return;
  const i=['','KeyQ','KeyR','KeyC'].indexOf(e.code);
  if(e.code==='KeyH'&&!aid)action(13);
  else if(e.code==='KeyL'||e.code==='KeyG')lead(e.code==='KeyG');
  else if(i>0)choose(types[i],true);
  else if(e.code==='Space')action(5);
  else if(e.code==='Escape')view(null);
  else{
   if(!single())choose(selection.values().next().value?.type||'foot',true);
   if(single()){sim.started=true;keys.add(e.code);follow=single()}
  }
 }
 function blur(){keys.clear();down=null;drag.style.display='none'}
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);window.addEventListener('blur',blur);
 function world(x,y){
  ray.setFromCamera({x:x/host.clientWidth*2-1,y:1-y/host.clientHeight*2},cam);
  const p=ray.intersectObject(earth,true)[0]?.point;
  return p?[p.x,p.z]:null
 }
 function projected(u,w,h){
  point.set(u.px,land.h(u.px,u.pz)+(u.mounted?1:.7),u.pz).project(cam);
  return [(point.x+1)*w/2,(1-point.y)*h/2,point.z]
 }
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(e.button===1){follow=null;return}
  canvas.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,e.button]
 };
 canvas.onpointermove=e=>{
  if(!down)return;
  const [x,y,right]=down,dx=e.clientX-x,dy=e.clientY-y;
  Object.assign(drag.style,{display:'block',left:(right?x:min(x,e.clientX))+'px',top:(right?y:min(y,e.clientY))+'px',width:(right?Math.hypot(dx,dy):abs(dx))+'px',height:(right?3:abs(dy))+'px',transform:right?'rotate('+Math.atan2(dy,dx)+'rad)':''})
 };
 canvas.onpointercancel=blur;
 canvas.onpointerup=e=>{
  if(!down)return;
  const [x,y,right]=down,X=e.clientX,Y=e.clientY,box=Math.hypot(x-X,y-Y)>6;
  down=null;drag.style.display='none';
  if(waypoint){
   const target=world(X,Y);
   if(target){aid.move(target);sim.started=true;waypoint=false;controls.children[12].classList.remove('chosen')}
   return
  }
  let best=Infinity,pick=null;
  const group=[],w=host.clientWidth,h=host.clientHeight;
  if(!box||!right)for(const u of box?sides[0]:ranks)if(u.hp){
   const [a,b,z]=projected(u,w,h);if(z>1||z< -1)continue;
   if(box&&!u.side&&a>=min(x,X)&&a<=max(x,X)&&b>=min(y,Y)&&b<=max(y,Y))group.push(u);
   const d=Math.hypot(x-a,y-b);if(d<best&&d<max(10,480/cam.position.distanceTo(sphere.center.set(u.px,land.h(u.px,u.pz),u.pz)))){pick=u;best=d}
  }
  if(!right&&box){if(group.length)selection=new Set(group);follow=null;return}
  if(!right&&pick&&!pick.side){selection=new Set([pick]);follow=null;return}
  if(!box&&pick?.side){sim.focus(selection,pick);return}
  if(right||single()){
   const a=world(x,y),b=world(X,Y);if(!a||!b)return;
   sim.line([...selection],(a[0]+b[0])/2,(a[1]+b[1])/2,b[0]-a[0],b[1]-a[1])
  }
 };
 function render(){
  const range=cam.position.distanceTo(orbit.target),limit=max(145,range*1.85);
  scene.fog.near=max(64,range*1.05);scene.fog.far=limit;
  if(cam.far!==limit+8){cam.far=limit+8;cam.updateProjectionMatrix()}
  if(aid){
   $('.count').textContent=(aid.cart?'Supplies ':'Refugees ')+aid.left()+'/'+aid.count+' · '+(waypoint?'Click terrain':aid.order);
   for(const u of aid.units){
    const g=u.model;g.visible=u.hp>0;if(!g.visible)continue;
    const d=Math.hypot(u.px-g.position.x,u.pz-g.position.z);
    g.position.set(u.px,land.h(u.px,u.pz)+.04,u.pz);g.rotation.y=u.yaw-PI/2;
    if(u.cart)drawCart(u.cart,d,1.45,sim.time);
    else for(let j=0;j<2;j++){
     const swing=d>.001?sin(u.stride)*(j?1:-1):0;
     u.person.legs[j].rotation.z=.67*swing;u.person.arms[j].rotation.z=-.54*swing
    }
   }
  }
  for(const m of batches)m.units.length=0;
  for(const rig of horses)rig?.reset();cam.updateMatrixWorld();clip.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const u of ranks){
   const dx=u.px-cam.position.x,dz=u.pz-cam.position.z;
   if(dx*dx+dz*dz>(limit+3)**2)continue;
   const h=u.restHeight??land.h(u.px,u.pz);sphere.center.set(u.px,h+.8,u.pz);
   if(!clip.intersectsSphere(sphere))continue;
   const distance2=cam.position.distanceToSquared(sphere.center);
   if(distance2>(scene.fog.far+3)**2)continue;
   const settled=!u.hp&&sim.time-u.fall>=.34;
   const far=settled&&distance2>324||distance2>(ranks.length>2000?(u.mounted?484:1296):2800);
   const dead=min(1,max(0,sim.time-u.fall)*3),swing=u.walk&&u.hp?sin(u.stride):0;
   const thrust=u.strike&&u.hp?max(0,sin(u.cool*4))**3:0;
   dummy.position.set(u.px,h+.055+dead*.1,u.pz);

   if(u.hp&&(u.stun>0||u===cavalry.leader||selection.size<sim.alive[0]&&selection.has(u))){
    dummy.rotation.set(0,0,0);dummy.scale.setScalar(u.mounted?1.75:1);dummy.updateMatrix();
    put(u.stun>0?broken:selectedRing,u,dummy.matrix)
   }
   if(settled&&u.restMatrix)dummy.matrix.copy(u.restMatrix);
   else{
    dummy.scale.setScalar(u.mounted?.92:u.hero?1.14:1);
    dummy.rotation.set(1.51*dead+.13*thrust,u.yaw-(u.mounted?PI/2:0),u.stun>0?.46:0,'YXZ');dummy.updateMatrix();
    if(settled){u.restMatrix=dummy.matrix.clone();u.restHeight=h}
   }
   if(u.mounted){horses[u.side].draw(u,dummy.matrix,far);continue}
   if(far){
    u.far.stride.setX(u.far.units.length,swing*.7);
    put(u.far,u,dummy.matrix);continue
   }
   put(u.body,u,dummy.matrix);
   for(const j of [-1,1]){
    part.position.set(j*.092,.44,0);part.rotation.set(j*swing*.7,0,0);part.updateMatrix();
    put(u.boots,u,matrix.multiplyMatrices(dummy.matrix,part.matrix))
   }
   part.position.set(.194,.67,.17);part.rotation.set(u.type==='bow'?.11:.26+(u.rest>.85?.56:0)+thrust*.67,0,0);part.updateMatrix();
   put(u.weapon,u,matrix.multiplyMatrices(dummy.matrix,part.matrix))
  }
  const lead=cavalry.leader;
  commandFlag.visible=!!lead?.hp;
  if(commandFlag.visible){
   commandFlag.position.set(lead.px-.22,land.h(lead.px,lead.pz)+.92,lead.pz);
   commandFlag.rotation.z=.06*sin(sim.time*5)
  }
  for(const flag of standards){
   if(!flag.man?.hp)flag.man=flag.block.find(u=>u.hp);
   const {man,pole,pos}=flag;pole.visible=!!man;if(!man)continue;
   pole.position.set(man.px-.22,land.h(man.px,man.pz)+.36,man.pz);
   sphere.center.copy(pole.position);sphere.center.y+=2;
   if(!clip.intersectsSphere(sphere)){pole.visible=false;continue}
   pole.rotation.z=man.stun>0?.65:.055*sin(sim.time*3+man.i);
   for(let j=0;j<pos.count;j++)pos.setZ(j,.17*pos.getX(j)*sin(sim.time*6-5*pos.getX(j)+pos.getY(j)+man.i));
   pos.needsUpdate=true
  }
  for(const a of sim.shots){
   const t=a.age/a.duration,x=a.sx+(a.x-a.sx)*t,z=a.sz+(a.z-a.sz)*t;
   const y=land.h(a.sx,a.sz)+1,dy=land.h(a.x,a.z)+.8-y;
   sphere.center.set(x,y+t*dy+9*t*(1-t),z);
   if(!clip.intersectsSphere(sphere))continue;
   dummy.position.copy(sphere.center);dummy.scale.setScalar(1);
   dummy.rotation.set(-Math.atan2(dy+9-18*t,Math.hypot(a.x-a.sx,a.z-a.sz)),Math.atan2(a.x-a.sx,a.z-a.sz),0,'YXZ');dummy.updateMatrix();put(arrows,a,dummy.matrix)
  }
  for(const rig of horses)rig?.finish();
  for(const m of batches){
   m.count=m.units.length;m.visible=!!m.count;
   if(m.visible&&m.stride){
    m.stride.clearUpdateRanges();m.stride.addUpdateRange(0,m.count);m.stride.needsUpdate=true
   }
   if(m.visible){m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.addUpdateRange(0,m.count*16);m.instanceMatrix.needsUpdate=true}
  }
  renderer.render(scene,cam)
 }
 let frame,previous=performance.now(),disposed=false;
 function close(){
  if(disposed)return;disposed=true;done=true;cancelAnimationFrame(frame);
  window.removeEventListener('resize',resize);window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);window.removeEventListener('blur',blur);
  orbit.dispose();earth.children[0].material.map.dispose();scene.traverse(m=>{if(m.isInstancedMesh)m.dispose()});Q.dispose(scene);renderer.dispose();
  panel.remove();drag.remove();controls.onclick=canvas.onpointerup=canvas.onpointerdown=canvas.onpointermove=canvas.onpointercancel=canvas.oncontextmenu=null
 }
 let previousAlive=-1,lastSelection,lastLeader,lastTime=-1;
 orbit.addEventListener("change",()=>{dirty=true});
 function tick(now){
  if(!canvas.isConnected||host.closest('#modal')?.style.display==='none'){close();return}
  let dt=paused?0:min(.24,(now-previous)*.001)*speed;previous=now;
  const u=single(),x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),e=cam.matrixWorld.elements;
  // Bound catch-up work after a slow frame so input and rendering stay live.
  if(ranks.length>2000)dt=min(dt,ranks.length>=20000?.1:.07);
  while(dt>1e-7){const d=min(ranks.length>=20000?.05:.035,dt);sim.step(d,u,x*e[0]+z*e[2],x*e[2]-z*e[0]);dt-=d}
  if(follow&&!follow.hp)view(null);
  if(follow?.hp){
   const offset=follow===cavalry.leader ? min(.42,11/max(1,cavalry.depth)) : 0;
   point.set(follow.px+(offset?(cavalry.tailX-follow.px)*offset:0),
    land.h(follow.px,follow.pz)+.7,follow.pz+(offset?(cavalry.tailZ-follow.pz)*offset:0)).sub(orbit.target);
   cam.position.add(point);orbit.target.add(point)
  }
  orbit.update();
  // Keep input and the HUD live without rebuilding thousands of unchanged
  // instance matrices while waiting for orders or paused.
  if(dirty||lastTime!==sim.time||selection!==lastSelection||lastLeader!==cavalry.leader||aid){
   render();dirty=false;lastTime=sim.time;lastSelection=selection;lastLeader=cavalry.leader
  }
  if(previousAlive!==sim.alive[0]){
   for(const v of selection)if(!v.hp)selection.delete(v);
   previousAlive=sim.alive[0]
  }
  phase.textContent=paused?'Paused':!sim.started?(aid?'Give an order':'Give an order or H to hold'):sim.time<sim.until?sim.event:aid?'Protect the column':Math.floor(sim.time/60)+':'+String(Math.floor(sim.time)%60).padStart(2,'0');
  const unit=single();
  const leading=cavalry.leader&&unit===cavalry.leader;
  leadButton.classList.toggle('chosen',!!leading);
  leadButton.textContent=leading?'Release · L':'Lead · L';
  rallyButton.disabled=!cavalry.leader;
  if(leading){
   $('.unit').textContent='Leading · '+cavalry.ready+'/'+cavalry.total+' in formation · '+Math.ceil(unit.hp/unit.max*100)+'% HP';
   mark.textContent=Math.hypot(unit.vx,unit.vz).toFixed(1)+' m/s · '+cavalry.breaks+' breaks · WASD steer · G regroup';
  }else{
  $('.unit').textContent=unit?(unit.hero?'Commander':unit.type==='horse'?'Cavalry':unit.type==='bow'?'Archer':'Infantry')+' · '+Math.ceil(100*unit.hp/unit.max)+'% HP':selection.size+' selected';
  mark.textContent=unit?.mounted?'Speed '+Math.hypot(unit.vx,unit.vz).toFixed(1)+' m/s · '+(unit.breaks?unit.breaks+' breaks by this rider':'Ride into a flank at speed')+' · Avoid braced spears':sim.breaks+' formations broken · '+sim.volleys+' arrows fired';
  }
  if(aid)mark.textContent='Green flag · '+(aid.cart?'Cart':'Families')+' to safety · '+aid.left()+' of '+aid.count+' remaining';
  $('#btl-you').textContent=(aid?'Escorts ':'Your troops ')+sim.alive[0];$('#btl-foe').textContent=(aid?'Bandits ':'Enemy ')+sim.alive[1];
  if(sim.result){close();complete(sim.result);return}
  frame=requestAnimationFrame(tick)
 }
 tick(previous)
}
