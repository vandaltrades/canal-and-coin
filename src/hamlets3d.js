import {box,clump,house,lantern,tube,tree,quad} from './qmodels.js';
import {goods} from './goods3d.js';
import {wardHouse} from './regional3d.js';

const wood=0x795032,red=0xad3a26,hemp=0xffdfaa;
const sides=[-1,1];
export function residence(p,b){
 const {w,h:d}=b,seed=b.id*177+b.x*29+b.y*43;
 const r=p.rank;
 if(r>=2&&w===3&&d===3&&seed%4!==0){
  const n=r===4&&b.l>=2&&seed%3===0?3:b.l>=2?2:0;
  wardHouse(p.region,{w,h:d,n,g:p.products[seed%p.products.length]},p.wealth);
  return
 }
 const low=r<2;
 const color=low&&seed%3!==1?(p.north?0x99683e:0xaf8745):p.north?0x65413c:p.plan==='port'?0x484a52:0x34424b;
 house(0,.042,-.425,w-1.04,d-1.72,low?.81:.94,false,b.l>=2&&r?2:1,color);
 const front=(d-1.72)/2-.425;
 box(0,.162,front+.087,.499,.717,.091,0x4b3026);
 for(let i=0;i<4;i++)box(0,.065,front+.281+i*.256,.555,.047,.235,0xb5a796);
 for(const s of sides){
  const x=s*(w*.5-.19);
  box(x,.054,.757,.055,.093,1.27,wood);
  for(let j=0;j<6;j++)box(x,.06,.162+j*.229,.061,.408,.055,wood);
  for(const y of [.19,.38])box(x,y,.75,.069,.048,1.32,wood);
  for(let j=0;j<5;j++)box(s*(.515+j*.201),.057,1.361,.058,.383,.054,wood);
  box(s*.921,.288,1.365,.922,.059,.052,wood)
 }
 const green=p.tea?0x458037:p.north?0x9d8933:0x719832;
 box(-.861,.063,.851,.766,.067,.748,0x80502c);
 if(p.wealth)for(let x=0;x<3;x++)for(let z=0;z<3;z++)
  clump(-1.114+x*.251,.163,.59+.259*z,.135,.146,.115,green);
 for(let i=0;i<3;i++)tube([.61,.171+i*.146,.622],[1.163,.171+i*.146,.622],.086,wood,7);
 if(p.wealth&&seed%2)tree(.921,.089,.937,1.17,p.north?4:p.tea?1:3);
 if(p.wealth===2)lantern(-.607,.851,front+.223,.102)
}

// The doorway stays clear. Trim occupies the sides of the actual footprint.
export function tradeFront(p,b,good){
 const w=b.w,d=b.h,front=d*.5,k=b.k;
 const dye=p.wealth===0?0x88735d:p.tea?0x226848:p.foreign?0x414d74:p.north?0x983826:p.plan==='port'?0x21687a:0xb14936;
 if(!p.wealth){
  for(const side of sides)for(let j=0;j<4;j++)box(side*w*.319,.23+j*.172,front-.19,w*.267,.151,.055,j%2?0x78563c:0x927253);
  return
 }
 if(['wharf','port','fishery','warehouse','ranch','stable'].includes(k)){
  for(const s of sides){
   const x=s*w*.32;
   box(x,.056,front-.202,.447,.093,.379,wood);
   goods(k==='fishery'?'fish':good,x,.15,front-.192,.815)
  }
  return
 }
 if(['temple','pagoda','academy','yamen','manor','clanhall'].includes(k)){
  for(const s of sides){
   const x=s*w*.413;
   box(x,.066,front-.224,.294,.227,.309,0x958772);
   tube([x,.263,front-.224],[x,1.625,front-.224],.053,red,8);
   box(x,1.571,front-.22,.418,.068,.099,wood);
   lantern(x,1.281,front-.139,.124);
   if(p.rank>=3)lantern(x,.928,front-.139,.104)
  }
  return
 }
 for(const side of sides){
  const x=side*w*.333;
  box(x,.078,front-.215,.484,.329,.374,wood);
  goods(good,x,.431,front-.223,.86);
  if(p.wealth===2)goods(good,x,.669,front-.223,.628);
  box(x,.219,front-.028,.431,.052,.049,0xc79253)
 }
 if(!/kiln|smithy|mine|quarry/.test(k)){
  for(let i=0;i<7;i++){
   const a=w*(i/8-.4375),b=a+w/8,color=i%2?hemp:dye;
   quad([a,1.318,front-.613],[b,1.318,front-.613],[b,1.091,front-.053],[a,1.091,front-.053],color,1);
   box((a+b)*.5,.969,front-.047,w/8,.128,.043,color)
  }
  for(const s of sides)box(s*w*.4,.079,front-.089,.047,1.06,.056,wood)
 }
}

export function streetEdge(p,x,z,n,bank){
 const dry=p.wealth===0;
 if(bank){
  box(x,-.201,z,.129,.28,1,0x797569);
  for(const s of sides)box(x,.054,z+s*.247,.142,.058,.467,0xb2a493);
  if(n%3===1)tube([x,-.16,z],[x,.328,z],.067,wood,7)
 }
 if(n%(p.rank>2?5:9)!==1||dry)return;
 tube([x,.024,z],[x,1.46,z],.04,wood,7);
 box(x,1.387,z,.487,.066,.069,wood);
 if(p.north||p.foreign){
  box(x+.139,.654,z,.203,.699,.037,p.foreign?0x29486f:red);
  box(x+.139,.71,z,.216,.057,.047,hemp)
 }else for(const s of sides)lantern(x+s*.163,1.154,z,.101)
}
