import * as T from 'three';
import {fast} from './gfx.js';

// Reuse one multisampled target per WebGL context. This pass never touches
// pointer coordinates, the depth of the world, or the DOM and battle HUD.
const passes=new WeakMap();
function make(renderer){
 const target=new T.WebGLRenderTarget(1,1,{
  samples:Math.min(4,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace,
  depthBuffer:true,stencilBuffer:false,resolveDepthBuffer:false
 });
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,2),screen=new T.Scene();
 const size=new T.Vector2();
 const material=new T.ShaderMaterial({
  uniforms:{source:{value:target.texture},texel:{value:size}},
  depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 st; void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader:`uniform sampler2D source;uniform vec2 texel;varying vec2 st;
  float luma(vec3 c){return dot(c,vec3(.27,.61,.12));}
  vec3 tap(vec2 p){return texture2D(source,st+p*texel).rgb;}
  void main(){
   vec3 c=tap(vec2(0.)),n=tap(vec2(0.,1.)),s=tap(vec2(0.,-1.)),e=tap(vec2(1.,0.)),w=tap(vec2(-1.,0.));
   vec2 tangent=vec2(luma(n-s),luma(w-e));
   float grad=length(tangent);
   vec2 stroke=tangent/max(.006,grad);
   vec3 along=.5*(tap(stroke*1.31)+tap(-stroke*1.31));
   vec3 local=(n+s+e+w)*.25;
   vec3 tint=mix(c,along,.26*smoothstep(.025,.28,grad));
   tint=mix(tint,local,.115);
   vec3 wash=.25*(tap(vec2(3.,2.))+tap(vec2(2.,-3.))+tap(vec2(-3.,-2.))+tap(vec2(-2.,3.)));
   float light=luma(tint);
   float outline=clamp(luma(wash)-light,0.,.48);
   tint*=1.-outline*.42;
   tint+=max(wash-.43,vec3(0.))*.089;
   tint=mix(vec3(luma(tint)),tint,1.064);
   tint=mix(tint*vec3(.965,1.,1.032)+vec3(.003,.004,.007),tint*vec3(1.046,1.014,.93),smoothstep(.04,.64,light));
   gl_FragColor=vec4(max(tint,vec3(0.)),1.);
   #include <colorspace_fragment>
  }`
 });
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);quad.frustumCulled=false;screen.add(quad);
 return (world,cam)=>{
  const {width,height}=renderer.domElement;
  if(width===0||height===0)return;
  target.setSize(width,height);size.set(1/width,1/height);
  renderer.setRenderTarget(target);
  try{renderer.render(world,cam)}finally{renderer.setRenderTarget(null)}
  renderer.render(screen,camera)
 }
}
export function present(renderer,world,cam){
 let paint=passes.get(renderer);
 // Fast graphics skip the painted pass and its multisampled target.
 if(fast()){renderer.setRenderTarget(null);renderer.render(world,cam);return}
 if(!paint){paint=make(renderer);passes.set(renderer,paint)}
 paint(world,cam)
}
