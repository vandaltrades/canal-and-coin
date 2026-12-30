import * as T from 'three';
import {RW,RH} from './data.js';
import {rat} from './realm.js';
import {painted} from './light3d.js';

// Interpolate the simulation's samples at tile centres. Roads and shores are
// continuous fields, not a collection of tiles. Cell centres remain navigable.
const wet=c=>c&&'RCLS'.includes(c.t)&&!c.town&&!c.ecity;
const lane=c=>c&&(c.road||c.trail||c.town||c.ecity);
const centre=(x,z)=>wet(rat(x,z))?[x+.5,z+.5]:
 [x+.5+.105*Math.sin(z*1.7+x),z+.5+.105*Math.cos(x*1.35-z)];
const neighbours=[[1,0],[0,1],[-1,0],[0,-1]];
function roads(){
 const canvas=document.createElement('canvas'),px=20;
 canvas.width=RW*px;canvas.height=RH*px;
 const ctx=canvas.getContext('2d',{alpha:false});
 const paths=[new Path2D(),new Path2D()];
 ctx.scale(px,px);ctx.lineCap='round';ctx.lineJoin='round';
 for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){
  const c=rat(i,j);if(!lane(c)||c.town||c.ecity)continue;
  const [x,z]=centre(i,j),ends=[],p=paths[c.road?1:0];
  for(const [dx,dz] of neighbours){
   const n=rat(i+dx,j+dz);if(!lane(n))continue;
   const [a,b]=centre(i+dx,j+dz);
   const reach=(n.town||n.ecity) ? .9 : .5;
   ends.push([x+(a-x)*reach,z+(b-z)*reach])
  }
  if(ends.length===2){
   p.moveTo(...ends[0]);p.quadraticCurveTo(x,z,...ends[1])
  }else for(const end of ends){
   p.moveTo(x,z);p.lineTo(...end)
  }
 }
 for(const [width,c] of [[.54,'#252525'],[.42,'#666'],[.34,'#bbb'],[.275,'#fff'],[.15,'#ddd']]){
  for(let i=0;i<2;i++){ctx.lineWidth=width*(i?1:.54);ctx.strokeStyle=c;ctx.stroke(paths[i])}
 }
 const tex=new T.CanvasTexture(canvas);tex.flipY=false;tex.anisotropy=4;return tex
}
export function floodplain(scene){
 const pixels=new Uint8Array(RW*RH*4);
 for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){
  const c=rat(i,j),k=(j*RW+i)*4;
  pixels[k]=wet(c)?0:255;
  pixels[k+1]=c.t==='F'?255:c.t==='H'?122:0;
  pixels[k+2]=c.realm==='xia'||c.t==='B'?255:c.t==='N'?145:0;
  pixels[k+3]=c.town||c.ecity?255:c.t==='f'?175:0
 }
 const field=new T.DataTexture(pixels,RW,RH);
 field.magFilter=field.minFilter=T.LinearFilter;field.needsUpdate=true;
 const path=roads();
 const geometry=new T.PlaneGeometry(RW,RH);geometry.rotateX(-Math.PI/2);
 geometry.setAttribute('finishId',new T.Float32BufferAttribute([0,0,0,0],1));
 const mat=new T.MeshLambertMaterial();
 mat.onBeforeCompile=shader=>{
  painted(shader);
  shader.uniforms.field={value:field};shader.uniforms.routes={value:path};
  shader.fragmentShader='uniform sampler2D field, routes;\n'+shader.fragmentShader.replace('float patina=',`
   vec2 extent=vec2(${RW}.0,${RH}.0);
   vec2 land=pointWorld.xz;
   vec4 noiseA=texture2D(grainMap,land*.058);
   vec4 noiseB=texture2D(grainMap,land*.18);
   vec2 curve=vec2(sin(land.y*2.8+land.x*.94)+.57*sin(land.y*6.9),cos(land.x*2.37+land.y*.86)+.49*cos(land.x*5.7));
   vec2 domain=land+curve*.106+(noiseB.rg-.5)*.093+(noiseA.rb-.5)*.13;
   vec2 atMap=domain/extent;
   vec4 c=texture2D(field,atMap);
   vec2 stepMap=.42/extent;
   float coast=c.r*.36+.16*(texture2D(field,atMap+vec2(stepMap.x,0.)).r+texture2D(field,atMap-vec2(stepMap.x,0.)).r+texture2D(field,atMap+vec2(0.,stepMap.y)).r+texture2D(field,atMap-vec2(0.,stepMap.y)).r);
   coast+=.105*(brush.r-.5)+.031*(brush.b-.5);
   if(coast<.49)discard;
   float meadow=smoothstep(.19,.76,noiseA.r*.63+noiseB.r*.37);
   vec3 loam=mix(vec3(.108,.219,.045),vec3(.51,.583,.124),meadow);
   loam=mix(loam,vec3(.056,.177,.065),.82*c.g);
   loam=mix(loam,vec3(.67,.47,.181),c.b*.92);
   loam=mix(loam,vec3(.59,.422,.172),smoothstep(.4,.97,c.a)*.84);
   float stripe=sin((domain.x*.7+domain.y*.42)*44.+noiseB.r*1.7);
   loam*=1.+stripe*.12*c.a;
   float road=texture2D(routes,(land+.045*(noiseB.rg-.5))/extent).r;
   float earth=smoothstep(.494,.711,coast);
   vec3 sand=mix(vec3(.93,.87,.588),vec3(.53,.398,.182),smoothstep(.49,.547,coast));
   // Narrow ribbons of reeds and damp alluvium soften the grass/sand join.
   float bank=smoothstep(.53,.66,coast)*(1.-smoothstep(.66,.89,coast));
   loam=mix(loam,vec3(.12,.237,.086),bank*(.32+.56*noiseB.r)*(1.-c.b));
   loam=mix(sand,loam,earth);
   loam=mix(loam,vec3(.281,.158,.057),smoothstep(.028,.339,road));
   loam=mix(loam,vec3(.815,.549,.241),smoothstep(.26,.927,road));
   loam*=.94+.24*(noiseB.g-.5)+.11*noiseB.b;
   diffuseColor.rgb=loam;
   float patina=`)
  scene.userData.frontier?.shade(shader)
 };
 mat.addEventListener('dispose',()=>{field.dispose();path.dispose()});
 const plane=new T.Mesh(geometry,mat);plane.position.set(RW/2,0,RH/2);plane.receiveShadow=true;scene.add(plane)
}
