import * as T from 'three';
import {S} from './state.js';
import {DAY_S,nightF} from './trade.js';
import {now,mist} from './weather.js';

// Soft shadow edges from four weighted samples. The stock filter takes seventeen for every pixel on the screen, which
// was about a third of the drawing time in a city.
{
 const chunk=T.ShaderChunk.shadowmap_pars_fragment,from=chunk.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),to=chunk.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
 if(from>0&&to>from)T.ShaderChunk.shadowmap_pars_fragment=chunk.slice(0,from)+`#if defined( SHADOWMAP_TYPE_PCF )
   vec2 texel=1./shadowMapSize,spot=shadowCoord.xy*shadowMapSize-.5,part=fract(spot),base=(floor(spot)+.5)*texel;
   shadow=mix(
    mix(texture2DCompare(shadowMap,base,shadowCoord.z),texture2DCompare(shadowMap,base+vec2(texel.x,0.),shadowCoord.z),part.x),
    mix(texture2DCompare(shadowMap,base+vec2(0.,texel.y),shadowCoord.z),texture2DCompare(shadowMap,base+texel,shadowCoord.z),part.x),part.y);
  `+chunk.slice(to)
}
// A tileable, mipmapped set of value noise, timber fibres, stipple and weave.
// All batches sample the same small atlas in object space.
let grain;
function atlas(){
 if(grain)return grain;
 const size=256,data=new Uint8Array(size*size*4),noise=new Float32Array(size*size);
 let seed=1120;
 for(let i=0;i<noise.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;noise[i]=seed/4294967296}
 function sample(x,y,n){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,at=(a,b)=>noise[(a&n-1)+256*(b&n-1)];
  return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*256+x,a=sample(x/32,y/32,8),b=sample(x/8,y/8,32),c=noise[i];
  data[4*i]=255*(.45*a+.32*b+.23*c);
  data[4*i+1]=125+65*Math.sin(y*Math.PI/4+a*8+b*.81)+54*(c-.5);
  data[4*i+2]=255*c;
  data[4*i+3]=Math.abs((x%6)-3)<1||Math.abs((y%6)-3)<1?55:168+c*64
 }
 grain=new T.DataTexture(data,size,size);grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
 return grain
}
// Bake nearby lamps into one ground-space irradiance texture shared by batches.
// A single texture lookup lights roads, people and water regardless of lamp count.
const side=512,energy=new Uint8Array(side*side);
const lanternMap=new T.DataTexture(energy,side,side,T.RedFormat);
lanternMap.magFilter=lanternMap.minFilter=T.LinearFilter;lanternMap.needsUpdate=true;
let lastScene;
function spill(x,z,amplitude){
 const u=Math.round((x+16)*4),v=Math.round((z+16)*4);
 for(let j=Math.max(0,v-9);j<=Math.min(side-1,v+9);j++)for(let i=Math.max(0,u-9);i<=Math.min(side-1,u+9);i++){
  const k=j*side+i,d=(i-u)**2+(j-v)**2;
  energy[k]=Math.min(255,energy[k]+amplitude*Math.exp(-d*.044))
 }
}
// One repeatable, mipmapped brush sheet. Long tapered locks survive zoom
// changes better than independent flecks of per-pixel white noise.
function coatSheet(){
 const n=256,pixels=new Float32Array(n*n);
 let state=711;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<4900;i++){
  const x=rand()*n,y=rand()*n,length=9+rand()*35,bend=(rand()-.5)*7;
  const tone=rand()-.5;
  for(let j=0;j<length;j++){
   const t=j/length,u=(x+j)&255,v=y+bend*t*t+1.7*t;
   const f=v-Math.floor(v),shade=tone*Math.sin(t*Math.PI);
   pixels[(Math.floor(v)&255)*n+u]+=shade*(1-f);
   pixels[((Math.floor(v)+1)&255)*n+u]+=shade*f
  }
 }
 const map=new T.DataTexture(Uint8Array.from(pixels,v=>Math.max(0,Math.min(255,128+v*128))),n,n,T.RedFormat);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
 return map
}
const env={coatMap:{value:null},lanternMap:{value:lanternMap},air:{value:new T.Vector4()},skyTime:{value:0},indoors:{value:0},units:{value:1},grainMap:{value:null}};
const luminous=new Set([0xfac063,0xffc466,0xffb335,0xff3514,0xf34516,0xff7021,0xffbc22]);
const wood=new Set([0x67351e,0x854422,0x824726,0x743b22,0x56221a,0x9a5123,0xb66d31,0x734023,0x97522e,0x77361d,0x914522,0x5a3320,0xa66c39,0xb47f46,0x854721,0xa76c39,0xb98047,0xb07841,0xae7443,0x63331d]);
for(const c of [0x795032,0x744022,0x74402c,0x51271c,0x674431,0x795137,0x582820,0x795031,0x6c3723,0x67351e,0x743b22,0x943522,0x9a281b,0xad3323,0xa92e22,0xbc8355,0xb77c51,0x945a30,0xad6b37,0xb47947,0x9f6136])wood.add(c);
const masonry=new Set([0xada397,0x777470,0x746858,0xb6aba0,0xa29c8d,0xb9a889,0xb1a68e,0xb9a588,0xb7a690]);
const lime=new Set([0xefe0c9,0xeac8a3,0xe6b582,0xc9a581,0xd6b68b,0xe4d2b1,0x973023,0x99362a]);
const silk=new Set([0xa5201b,0x213971,0x852a1b,0x244a8c,0x324d87,0xffebbd,0xffedc7,0x2a4990,0x6e3884,0xc53026,0x206473,0xb12e20]);
export const surface=c=>luminous.has(c)?4:wood.has(c)?2:silk.has(c)?3:masonry.has(c)?19:lime.has(c)?20:0;
export function painted(shader){
 env.coatMap.value??=coatSheet();env.grainMap.value=atlas();Object.assign(shader.uniforms,env);
 shader.vertexShader='uniform float skyTime; attribute float finishId; varying float matId; varying vec3 pointLocal,pointWorld,faceLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  if(finishId>9.5&&finishId<10.5){
   float breeze=sin(skyTime*2.3+position.x*1.61+position.z*.9)+.32*sin(skyTime*4.8+position.z*3.);
   transformed.xz+=vec2(.307,.17)*breeze*pow(max(0.,position.y+.141),2.);
  }
  matId=finishId;pointLocal=position;
  #ifdef USE_INSTANCING
  pointWorld=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
  #else
  pointWorld=(modelMatrix*vec4(position,1.)).xyz;
  #endif
  faceLocal=normal;
 `);
 shader.fragmentShader=`uniform sampler2D grainMap, lanternMap, coatMap;
 uniform float skyTime,indoors,units;
 uniform vec4 air;
 varying float matId;
 varying vec3 pointLocal,pointWorld,faceLocal;
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 N=abs(faceLocal);
 vec2 panel=(N.y>.57?pointLocal.xz:N.x>N.z?pointLocal.zy:pointLocal.xy)/units;
 vec4 brush=texture2D(grainMap,panel*.61);
 float patina=(brush.r-.5)*.44+(brush.b-.5)*.16;
 if(matId>6.5&&matId<7.5){
  vec2 crown=vec2(pointWorld.x+.48*pointWorld.y,pointWorld.z+.89*pointWorld.y)/units;
  vec4 veins=texture2D(grainMap,crown*.847);
  float vein=veins.r*.56+veins.b*.44;
  patina+=(vein-.49)*1.14;
  diffuseColor.rgb=mix(diffuseColor.rgb*.77,diffuseColor.rgb*vec3(1.43,1.29,.94),smoothstep(.32,.75,vein));
 }
 float lit=step(3.5,matId)*step(matId,4.5);
 float horizontal=smoothstep(.66,.98,N.y);
 float outside=1.-indoors;
 float top=horizontal*outside*(1.-step(5.5,matId)+step(6.5,matId));
 vec2 soil=pointWorld.xz/units;
 // Local coordinates stay attached to each joint when the animal moves.
 if(matId>21.5){
  vec2 roofPlane=abs(faceLocal.z)>abs(faceLocal.x)?pointLocal.xz:pointLocal.zx;
  vec2 reed=roofPlane*vec2(1.6,.124);
  vec4 straw=texture2D(grainMap,reed);
  float tie=fract(roofPlane.y*4.9);
  patina+=.76*(texture2D(coatMap,roofPlane.yx*vec2(.32,.52)).r-.5);
  patina+=(straw.b-.5)*.65+(straw.r-.5)*.59;
  patina-=(1.-smoothstep(.0,.12,tie))*.19;
 }else if(matId>20.5||abs(matId-2.)<.5){
  // Grain follows the beam, including the vertical mortises and door frames.
  vec2 run=matId>20.5?panel.yx:panel;
  float curl=texture2D(grainMap,run*vec2(.061,.36)).r;
  vec2 cut=vec2(run.x*.106,run.y*.93+.045*curl);
  vec4 oak=texture2D(grainMap,cut);
  patina+=.32*(texture2D(coatMap,cut*vec2(2.,.48)).r-.5);
  patina+=(oak.g-.5)*.47+(oak.r-.5)*.54+(curl-.5)*.29;
  diffuseColor.rgb*=mix(vec3(.89,.8,.73),vec3(1.14,1.1,.99),oak.r);
 }else if(matId>19.5){
  vec4 wash=texture2D(grainMap,panel*.127);
  float stain=(1.-smoothstep(.15,.58,pointLocal.y+.18*(wash.r-.5)));
  patina+=(wash.r-.5)*.31+(brush.b-.5)*.16-.24*stain;
  diffuseColor.rgb*=mix(vec3(.86,.85,.77),vec3(1.065,1.04,1.),wash.r);
 }else if(matId>18.5){
  vec2 course=panel*vec2(2.14,5.25);
  course.x+=.5*mod(floor(course.y),2.);
  vec2 edge=abs(fract(course)-.5);
  float joint=max(edge.x,edge.y)+.032*(brush.r-.5);
  float sharp=1.-smoothstep(.19,.71,max(fwidth(panel.x)*2.14,fwidth(panel.y)*5.25));
  float variation=texture2D(grainMap,(floor(course)+.5)/256.).r;
  patina+=sharp*(.42*(variation-.5)-.37*smoothstep(.435,.49,joint)+.12*smoothstep(.39,.436,joint));
 }else if(matId>10.5){
  vec3 p=pointLocal;
  vec2 coatUV=vec2(p.x+.21*p.z,p.y+.29*abs(p.z));
  float clumps=texture2D(grainMap,coatUV*.94).r;
  float slope=matId<11.5?.42:.19;
  vec2 lock=vec2(coatUV.x,coatUV.y-slope*coatUV.x+.016*clumps);
  float fibers=texture2D(coatMap,lock*vec2(1.56,1.22)).r;
  float locks=texture2D(coatMap,lock*vec2(.93,.51)).r;
  float under=texture2D(grainMap,lock*vec2(.55,2.3)).r;
  float tufts=(fibers-.5)*.84+(locks-.5)*.63+(under-.5)*.56+(clumps-.5)*.48;
  float y=p.y+.026*tufts;
  patina=clamp(tufts*(matId>17.5?.66:.94)+.16*faceLocal.y,-.54,.72);
  if(abs(matId-13.)<.5||abs(matId-17.)<.5){
   float band=p.x*10.6+1.23*y+.207*sin(32.*p.x+12.*y)+.081*tufts;
   float cut=.139+.062*sin(19.*p.x+9.*y)+.095*y;
   float stripe=1.-smoothstep(cut-.048,cut+.044,abs(fract(band)-.5));
   if(matId<14.){
    stripe*=smoothstep(-.116,.015,y+.086*cos(p.x*43.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.802,.51),1.-smoothstep(-.14,-.075,y));
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.047,.021,.015),stripe);
  }else if(abs(matId-12.)<.5||abs(matId-16.)<.5){
   float bib=1.-smoothstep(-.092,-.027,y-.13*p.x);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.748,.554),bib);
   diffuseColor.rgb*=1.-.56*smoothstep(.047,.131,y+.018*sin(p.x*26.));
  }else if(abs(matId-15.)<.5){
   diffuseColor.rgb*=1.-.54*smoothstep(.081,.204,y);
  }
 }else if(matId>9.5){patina*=.55;}else if(matId>8.5){
  // Continuous stone wash and sediment streaks across changes in slope.
  vec3 P=pointWorld/units;
  vec2 rockUV=vec2(P.x+.65*P.z,P.y+.13*P.x-.19*P.z);
  vec4 wash=texture2D(grainMap,rockUV*.138);
  vec4 grit=texture2D(grainMap,vec2(P.z-.47*P.x,P.y)*.52);
  float strata=rockUV.y*5.7+wash.r*1.7+grit.r*.42;
  float line=smoothstep(.69,.99,cos(strata*6.283));
  float face=1.-smoothstep(.55,.96,N.y);
  patina=(wash.r-.5)*.68+(grit.r-.5)*.38+(grit.b-.5)*.19;
  patina-=face*line*.145*(1.-smoothstep(.14,.53,fwidth(strata)));
  diffuseColor.rgb*=mix(vec3(.81,.93,.97),vec3(1.13,1.04,.89),wash.r);
 }else if(matId>7.5){
  vec2 cobble=soil*vec2(1.82,3.06);
  cobble.x+=mod(floor(cobble.y),2.)*.5;
  vec2 tile=floor(cobble);
  vec2 cut=fract(cobble)-.5;
  vec2 border=abs(cut)+vec2(.026*(brush.r-.5));
  float joint=max(border.x,border.y);
  float face=1.-smoothstep(.448,.50,joint);
  float clay=texture2D(grainMap,(tile+.5)/256.).b;
  patina+=.21*(clay-.5)+.13*(brush.g-.5);
  patina-=.28*(1.-face)+.081*smoothstep(.36,.45,joint);
  patina+=.08*smoothstep(.31,.45,-cut.y)*face;
  diffuseColor.rgb*=mix(vec3(.69,.73,.61),vec3(1.),smoothstep(.04,.53,texture2D(grainMap,soil*.132).r));
 }else if(matId>.5 && matId<1.5){
  vec2 tileUV=N.z>N.x?pointLocal.xz:pointLocal.zx;
  vec2 courses=tileUV*vec2(5.5,5.8);
  vec2 row=fract(courses);
  vec2 detail=1.-smoothstep(vec2(.10),vec2(.57),fwidth(courses));
  float glaze=texture2D(grainMap,(floor(courses)+.5)/256.).r;
  float channel=cos(row.x*6.283);
  float soot=texture2D(grainMap,tileUV*.17).r;
  patina+=.44*(soot-.5);
  diffuseColor.rgb*=mix(vec3(.69,.81,.80),vec3(1.24,1.17,1.1),soot);
  patina+=(.17*channel+.085*sin(row.x*6.283))*detail.x;
  patina+=(.21*smoothstep(.74,.96,row.y)-.24*(1.-smoothstep(.0,.12,row.y))-.08*row.y)*detail.y;
  patina+=.4*(glaze-.5)*min(detail.x,detail.y);
  diffuseColor.rgb*=mix(vec3(.86,.91,1.05),vec3(1.15,1.11,.94),glaze);
 }else if(matId>2.5&&matId<3.5){
  vec2 weave=vec2(pointLocal.x+pointLocal.z*.62,pointLocal.y)*6.;
  vec2 thread=abs(fract(weave)-.5);
  float trim=1.-smoothstep(.025,.079,abs(thread.x+thread.y-.45));
  float nearCloth=1.-smoothstep(.1,.42,max(fwidth(weave.x),fwidth(weave.y)));
  patina+=(brush.a-.5)*.29+nearCloth*(trim-.26)*.31;
 }else if(matId>4.5&&matId<5.5){
  vec4 turf=texture2D(grainMap,soil*.121);
  patina+=(turf.r-.48)*.63+(brush.b-.5)*.38;
  vec4 moss=texture2D(grainMap,soil*.033);
  diffuseColor.rgb*=mix(vec3(.62,.75,.59),vec3(1.19,1.14,.91),smoothstep(.2,.71,moss.r));
  diffuseColor.rgb*=mix(vec3(.81,.88,.89),vec3(1.21,1.11,.94),turf.r);
 }
 diffuseColor.rgb*=1.+patina;
 diffuseColor.rgb*=1.-.23*air.y*top;
 float frost=smoothstep(.1,.8,brush.r+.1)*air.z*top;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.91,1.),frost*.84);
 `).replace('#include <opaque_fragment>',`
 if(matId>10.5&&matId<18.5){
  float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  outgoingLight+=velvet*(diffuseColor.rgb+.095)*(.31-.18*air.x);
 }
 if(matId>5.5&&matId<6.5){
  float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
  outgoingLight+=diffuseColor.rgb*(air.x*vec3(.21,.206,.227)+.15*rim);
 }
 float flicker=.94+.038*sin(skyTime*4.+pointWorld.x)+.022*sin(skyTime*7.3);
 outgoingLight+=lit*vec3(1.,.445,.108)*(.14+air.x*1.28)*flicker;
 float wet=top*air.y*smoothstep(.35,.72,texture2D(grainMap,soil*.079).r);
 outgoingLight+=wet*vec3(.043,.065,.089)*(1.-.67*air.x);
 float pool=texture2D(lanternMap,(pointWorld.xz+16.)/128.).r;
 outgoingLight+=pool*(air.x+.31*air.y)*vec3(1.,.41,.09)*(.17+diffuseColor.rgb*.67)*flicker*(1.-smoothstep(1.1,2.7,pointWorld.y));
 float low=1.-smoothstep(.06,1.87,pointWorld.y/units);
 outgoingLight=mix(outgoingLight,vec3(.69,.76,.79),air.w*outside*(.08+.17*low)*(1.-air.x*.8));
 #include <opaque_fragment>`)
}
export function waterPaint(shader,params){
 Object.assign(shader.uniforms,env,params);env.grainMap.value=atlas();
 shader.vertexShader='varying vec3 riverPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nriverPoint=(modelMatrix*vec4(position,1.)).xyz;');
 shader.fragmentShader=`uniform vec4 air;
 uniform float skyTime;
 uniform sampler2D grainMap,lanternMap,channel,reflection;
 uniform mat4 reflectVP;
 uniform vec2 extentWater;
 uniform vec4 wakes[8];
 uniform int wakeCount;
 varying vec3 riverPoint;
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 shore=riverPoint.xz;
 vec4 river=texture2D(channel,shore/extentWater);
 vec2 flow=(river.rg-128./255.)*2.;
 float depth=smoothstep(.19,.86,river.a);
 float speed=length(flow);
 vec2 axis=normalize(flow+vec2(.028,.014));
 // Two offset advection clocks prevent stretching at turns in the current.
 float t=skyTime*.153;
 float u=fract(t),v=fract(t+.5);
 vec2 drift=flow*1.87;
 vec2 bend=texture2D(grainMap,shore*.083+skyTime*.002).rg-.5;
 vec2 p=shore+bend*.096;
 vec2 wave=mix(texture2D(grainMap,(p-drift*u)*.228).rg,
               texture2D(grainMap,(p-drift*v)*.228).rg,abs(u*2.-1.));
 float ripple=texture2D(grainMap,(p+axis*skyTime*.048)*vec2(.17,.47)).r;
 vec2 streakUV=vec2(shore.x+.31*shore.y,shore.y-.16*shore.x);
 float swell=texture2D(grainMap,streakUV*.046+vec2(-.012,.007)*skyTime).r;
 float crest=.62*wave.x+.28*ripple+.1*wave.y;
 float streak=mix(texture2D(grainMap,(p-drift*u)*vec2(.095,.41)).r,
                  texture2D(grainMap,(p-drift*v)*vec2(.095,.41)).r,abs(u*2.-1.));
 // Scatter the raindrops inside their cells so the rings do not line up in rows.
 vec2 cell=floor(shore*2.),scatter=texture2D(grainMap,cell*vec2(.137,.291)).rb-.5;
 vec2 drop=fract(shore*2.)-.5-scatter*.46;
 float cycle=fract(skyTime*1.82+texture2D(grainMap,cell/256.).b);
 float splash=(1.-smoothstep(.01,.049,abs(length(drop)-cycle*.26)))*(1.-cycle)*air.y;
 float edge=1.-smoothstep(.47,.83,river.b+.19*(wave.x-.5));
 vec3 shallows=mix(vec3(.091,.287,.203),vec3(.239,.407,.221),edge);
 vec3 deep=mix(vec3(.026,.146,.169),vec3(.035,.235,.216),speed);
 diffuseColor.rgb=mix(shallows,deep,depth)*(.18+.79*crest+.89*swell);
 diffuseColor.rgb+=vec3(.39,.48,.39)*(splash+edge*smoothstep(.52,.79,crest));
 `).replace('#include <opaque_fragment>',`
 vec4 projected=reflectVP*vec4(riverPoint,1.);
 vec2 coord=projected.xy/projected.w*.5+.5;
 vec2 distort=vec2(wave.y-.5,crest-.5)*vec2(.012,.038);
 vec4 imageWater=texture2D(reflection,coord+distort);
 float fresh=smoothstep(0.,.052,min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y)));
 float grazing=1.-abs(viewMatrix[1][2]);
 vec3 skyWater=mix(vec3(.28,.54,.61),vec3(.043,.076,.149),air.x);
 vec3 reflected=mix(skyWater,imageWater.rgb,imageWater.a);
 outgoingLight=mix(outgoingLight,reflected,(.085+.29*grazing+.32*imageWater.a)*fresh);
 // Two feathered trails open behind each boat along its actual velocity.
 float foam=0.;
 for(int i=0;i<8;i++){
  if(i>=wakeCount)break;
  vec2 offset=shore-wakes[i].xy,course=wakes[i].zw;
  float aft=.51-dot(offset,course);
  float side=abs(dot(offset,vec2(course.y,-course.x)));
  float delta=abs(side-.063-.177*aft+.133*(wave.r-.5));
  foam+=smoothstep(.04,.44,aft)*(1.-smoothstep(.55,2.43,aft))*(1.-smoothstep(.006,.072,delta));
 }
 outgoingLight+=vec3(.54,.69,.61)*foam*(.18+.61*crest)*(1.-air.x*.74);
 float glowWater=texture2D(lanternMap,(shore+16.+.22*wave)/128.).r;
 outgoingLight+=glowWater*air.x*vec3(.82,.31,.07)*(.29+.95*crest);
 outgoingLight+=vec3(.64,.79,.74)*smoothstep(.551,.71,.42*crest+.58*streak)*(.66-.57*air.x);
 #include <opaque_fragment>`)
}

// Lanterns are registered at mesh creation and drawn as a single additive pass.
// The glow is excluded from ray picking and shadow maps.
function lampGlow(scene){
 const geo=new T.BufferGeometry(),pts=new Float32Array(1200*3);
 geo.setAttribute('position',new T.BufferAttribute(pts,3));
 const uniforms={power:{value:0},diameter:{value:1}};
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
  vertexShader:'uniform float diameter;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=diameter;}',
  fragmentShader:'uniform float power;void main(){float d=length(gl_PointCoord-.5);float a=exp(-9.*d)*max(0.,1.-d*2.);gl_FragColor=vec4(1.,.45,.096,a*power);}'});
 const lights=new T.Points(geo,mat);lights.frustumCulled=false;lights.raycast=()=>{};scene.add(lights);
 let last=-1;
 const p=new T.Vector3();
 return (t,level,pixels)=>{
  lights.visible=level>.02;
  if(!lights.visible){
   if(lastScene!==-1){energy.fill(0);lanternMap.needsUpdate=true;lastScene=-1}
   return
  }
  uniforms.power.value=level*1.08;uniforms.diameter.value=Math.min(256,3.1*pixels);
  if(lastScene===scene.id&&last>=0&&t-last<330)return;
  last=t;lastScene=scene.id;energy.fill(0);
  let n=0;
  scene.traverseVisible(o=>{
   const lamps=o.geometry?.userData.lamps;if(!lamps?.length)return;
   o.updateWorldMatrix(true,false);
   for(const pos of lamps){
    if(n>=pts.length)break;
    p.fromArray(pos).applyMatrix4(o.matrixWorld);spill(p.x,p.z,pos[3]||155);
    if(pos[3])continue;
    p.y+=.066;p.toArray(pts,n);n+=3
   }
  });
  lanternMap.needsUpdate=true;geo.setDrawRange(0,n/3);geo.attributes.position.needsUpdate=true
 }
}
const noon=new T.Color(0xffecc6),sunset=new T.Color(0xff9953),moon=new T.Color(0x819fee),storm=new T.Color(0xb5c8d4);
const pale=new T.Color(0xfff6e3),cool=new T.Color(0x869cd3),warm=new T.Color(0xffbc81);
export function lighting(scene,sun,sky,kind){
 const interior=['court','venue'].includes(kind),battle=kind==='battle';
 const glow=lampGlow(scene);
 if(interior){
  for(const s of [-1,1]){
   const fire=new T.PointLight(0xff9c43,6,kind==='court'?9:6,1.65);
   fire.position.set(s*(kind==='court'?4.9:2.4),2.45,kind==='court'?1.2:-1.53);scene.add(fire)
  }
 }
 return (time,cam,scale=1)=>{
  const village=kind==='town',map=kind==='realm',phase=map?.3:(S.dayT??72)/DAY_S,n=map?0:nightF(),wx=now(),rain=+(wx==='rain'),snow=+(wx==='snow');
  const dusk=Math.max(0,1-Math.min(Math.abs(phase-.081),Math.abs(phase-.551))/.131);
  const cloud=rain*.78+snow*.56;
  env.air.value.set(n,rain,snow,map?0:mist()*(village?.52:1));env.skyTime.value=time*.001;
  env.indoors.value=+interior;env.units.value=scale;
  sun.color.copy(noon).lerp(sunset,dusk).lerp(storm,cloud).lerp(moon,n);
  sky.color.copy(pale).lerp(warm,dusk*.43).lerp(storm,cloud*.59).lerp(cool,n);
  sky.groundColor.setHex(interior?0xbe8160:0x999978).lerp(moon,n*.45);
  sun.intensity=(2.36-.36*dusk)*(1-cloud*.75)*(1-n)+n*.85;
  sky.intensity=1.57+cloud*.36-n*(interior?.69:.91)+(battle?.23:0);
  if(village){
   // Diffuse skylight reaches the shadowed side of walls and the ground beneath eaves.
   // Keep lanterns warm against a cooler night without losing the street surface.
   sky.groundColor.lerp(pale,.24);
   sky.color.lerp(pale,.15+.13*n);
   sky.intensity+=.53+.29*cloud+.48*n;
   sun.intensity+=.12+.46*cloud*(1-n)+.18*n;
  }
  glow(time,Math.min(1,n+.27*dusk+cloud*.26+(interior?.3:0)),scale*(scene.userData.pixelHeight||900)/(2*cam.top));
 }
}
