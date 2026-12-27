import * as T from 'three';
import {begin,finish,person,tube,box,quad,lantern,clump} from './qmodels.js';
import {goods} from './goods3d.js';
import {rat} from './realm.js';

const wood=0x673a23,canvas=0xc4a878;
const free=c=>c&&!c.road&&!c.trail&&!c.town&&!c.ecity&&!c.site&&!c.lair&&!c.fort&&!c.ruin&&'PNBf'.includes(c.t);
function shelter(x,z,w,h,tint){
 const d=w*.42;
 for(const s of [-1,1]){
  for(const i of [-1,1])tube([x+s*w*.46,0,z+i*d],[x+s*w*.46,h*.7,z+i*d],.023,wood,5);
  for(let i=0;i<5;i++){
   const edge=(a,v)=>[x+a*w*.2-w*.5,h*(1-v*.36),z+s*d*1.18*v];
   quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),i%2?tint:canvas);
   quad(edge(i,1),edge(i+1,1),edge(i+1,1).map((v,j)=>j===1?v-.077:v),edge(i,1).map((v,j)=>j===1?v-.077:v),tint)
  }
 }
}

export function waystation(parent,i,j,seed,base){
 const routes=[[0,1],[0,-1],[1,0],[-1,0]];
 const lane=routes.find(([dx,dz])=>rat(i+dx,j+dz)?.road);
 if(!lane||base>.042||!free(rat(i,j)))return false;
 const [dx,dz]=lane;
 const stall=new T.Group();parent.add(stall);
 stall.position.set(i+.5,base,j+.5);stall.rotation.y=Math.atan2(dx,dz);
 const tea=seed%2===0;
 stall.userData.patrol={target:{x:i+.5+dx,z:j+.5+dz},label:tea?'Roadside tea shelter · Travel here':'Porters’ rest · Travel here'};
 begin(seed);shelter(0,-.09,.911,.74,tea?0x34615a:0x923821);
 box(0,.12,.135,.75,.119,.187,wood);
 for(const side of [-1,1])box(side*.293,0,.135,.093,.131,.134,wood);
 goods(tea?'tea':'rice',-.183,.238,.13,.52);
 for(let n=0;n<3;n++)tube([.068+n*.079,.238,.143],[.068+n*.079,.305,.143],.03,0xf4dcab,7,.038);
 lantern(.4,.47,.244,.067);
 finish(stall,false);
 const host=person(stall,tea?11:5,0,0,-.062,.47),guest=person(stall,1,0,0,.496,.466);
 host.root.rotation.y=-Math.PI/2;
 stall.userData.update=t=>{
  const u=t*.0014+seed,v=Math.cos(u);
  guest.root.position.x=.387*v;
  guest.root.rotation.y=Math.PI/2+1.51*Math.sin(u);
  const swing=Math.sin(guest.root.position.x*18)*Math.sin(u);
  guest.legs[0].rotation.z=swing*.47;guest.legs[1].rotation.z=-swing*.47;
  guest.arms[0].rotation.z=.28-.38*swing;guest.arms[1].rotation.z=.28+.38*swing;
  host.arms[1].rotation.z=.84+.49*Math.sin(u*1.51);
  host.head.rotation.y=v*.48
 };
 return true
}

export function encampment(parent,x,z,relief,tint){
 const camp=new T.Group();parent.add(camp);
 const tents=[];
 for(const [u,v] of [[-1.52,-.54],[-1.52,.57],[.34,1.26],[.34,-1.26],[-.81,1.43],[-.81,-1.43]]){
  if(tents.length>=2)break;
  if(!free(rat(Math.floor(x+u),Math.floor(z+v)))||relief(x+u,z+v)>.08)continue;
  tents.push([u,v])
 }
 if(!tents.length)return camp;
 begin(712);
 for(const [u,v] of tents){
  const h=relief(x+u,z+v);
  const color=new T.Color(tint).getHex();
  for(const s of [-1,1]){
   quad([u-.48,h+.691,v],[u+.48,h+.691,v],[u+.48,h,v+s*.452],[u-.48,h,v+s*.452],canvas);
   quad([u+.459,h+.673,v],[u+.459,h+.671,v+s*.013],[u+.459,h,v+s*.417],[u+.459,h,v+s*.159],0xaa855d);
   tube([u+s*.493,h,v],[u+s*.493,h+.78,v],.021,wood,6);
   tube([u+.475,h+.68,v],[u+.551,h,v+s*.513],.008,0xe8c688,5)
  }
  box(u,h+.67,v,1.03,.047,.079,color);
  box(u+.271,h,v,.052,.52,.389,0x3d2a24);
  box(u+.497,h+.461,v+.09,.026,.154,.219,color);
  lantern(u+.517,h+.39,v-.143,.063);
  for(let i=-1;i<=1;i++)tube([u+.5,h,v+.265+.06*i],[u+.41,h+.774,v+.265+.06*i],.014,wood,6);
  goods('rice',u+.183,h,v-.463,.56)
 }
 const [u,v]=tents[0],fx=u+.711,fz=v-.283,fy=relief(x+fx,z+fz);
 for(let j=0;j<7;j++)clump(fx+.098*Math.sin(j*.898),fy+.026,fz+.098*Math.cos(j*.898),.047,.042,.05,0x716459);
 finish(camp,false);
 const flame=new T.Group();camp.add(flame);flame.position.set(fx,fy+.023,fz);
 tube([0,0,0],[.017,.191,0],.071,0xff7021,8,.005);
 tube([.024,0,.021],[-.032,.136,.026],.048,0xffc466,7,.003);
 finish(flame,false);
 camp.userData.tick=t=>{flame.scale.y=1+.21*Math.sin(t*9)+.143*Math.sin(t*17);flame.rotation.z=.14*Math.sin(t*7)};
 return camp
}
