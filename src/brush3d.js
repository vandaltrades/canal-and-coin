import * as T from 'three';
import {fast} from './gfx.js';
import {detail} from './lod.js';

// Reuse one multisampled target per WebGL context. This pass never touches
// pointer coordinates, the depth of the world, or the DOM and battle HUD.
const passes=new WeakMap();
function make(renderer,quick){
 const target=new T.WebGLRenderTarget(1,1,{
  samples:Math.min(2,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace,
  depthBuffer:true,stencilBuffer:false,resolveDepthBuffer:false
 });
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,2),screen=new T.Scene();
 const size=new T.Vector2();
 const material=new T.ShaderMaterial({
  uniforms:{source:{value:target.texture},texel:{value:size},town:{value:0}},
  depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 st; void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }',
  // fast graphics copy the picture as it is; full graphics add the painted edges and washes
  fragmentShader:quick?`uniform sampler2D source;varying vec2 st;
  void main(){
   gl_FragColor=vec4(texture2D(source,st).rgb,1.);
   #include <colorspace_fragment>
  }`:`uniform sampler2D source;uniform vec2 texel;uniform float town;varying vec2 st;
  float luma(vec3 c){return dot(c,vec3(.27,.61,.12));}
  vec3 tap(vec2 p){return texture2D(source,st+p*texel).rgb;}
  void main(){
   vec3 c=tap(vec2(0.)),n=tap(vec2(0.,1.)),s=tap(vec2(0.,-1.)),e=tap(vec2(1.,0.)),w=tap(vec2(-1.,0.));
   if(town>.5){
    // Preserve the native outlines on roof tiles, hands and faces. Limit
    // local contrast to prevent dark halos at high-contrast silhouettes.
    vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));
    vec3 sharp=clamp(c+.42*(c-(n+s+e+w)*.25),lo,hi);
    vec3 grade=sharp*(1.+.16*(1.-smoothstep(.05,.55,luma(sharp))));
    gl_FragColor=vec4(grade,1.);
    #include <colorspace_fragment>
    return;
   }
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
 // Budget the 3D pass separately from the full-resolution UI and final wash.
 // Hysteresis avoids resizing on short stalls during map changes.
 let start=0,count=0,scale=1,last=0;
 return (world,cam,village)=>{
  material.uniforms.town.value=village?1:0;
  const now=performance.now();
  if(now-last>1000||!start){start=now;count=0}
  last=now;count++;
  if(now-start>1850){
   const ms=(now-start)/count;
   if(ms>21)scale=Math.max(.62,scale-(ms>32?.2:.1));
   else if(ms<17.6)scale=Math.min(1,scale+.07);
   start=now;count=0
  }
  // Keep Full village detail at screen resolution. Fast retains a GPU budget.
  const effective=village?(quick?Math.max(scale,.8):1):scale;
  renderer.userDataScale=effective;
  const {width,height}=renderer.domElement;
  if(width===0||height===0)return;
  const w=Math.ceil(width*effective),h=Math.ceil(height*effective);
  target.setSize(w,h);size.set(1/w,1/h);
  // leave out parts smaller than about a pixel
  detail((quick?1.9:1.15)*(cam.top-cam.bottom)/h);
  renderer.setRenderTarget(target);
  try{renderer.render(world,cam)}finally{renderer.setRenderTarget(null)}
  renderer.render(screen,camera)
 }
}
export function present(renderer,world,cam,village=false){
 const quick=fast(),key=quick?'fast':'full';
 let set=passes.get(renderer);
 if(!set)passes.set(renderer,set={});
 (set[key]??=make(renderer,quick))(world,cam,village)
}
