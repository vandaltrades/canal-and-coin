import {begin,box,tube,roof,finish,lantern} from './qmodels.js';
import {ink} from './territory.js';

// Local Z follows the road. Keep a cart-width opening between the piers.
export function gateway(g,p,secured,contested=false){
 begin(13+p.x*14+p.y*36);
 const color=parseInt(ink[secured?'song':p.r].slice(1),16),wood=0x713721,stone=0x968369;
 const level=p.level||0,fort=p.kind==='Fort'||level>=2,pass=p.kind==='Pass';
 for(const side of [-1,1]){
  const a=side*.44;
  if(level){
   const start=(pass?7:fort?5:0);
   for(let j=start;j<start+level*2;j++){
    const x=side*(.64+j*.126);
    box(x,-.17,0,.13,.62,.27,level===1?wood:stone);
    if(j%2===0)box(x,.45,0,.105,.14,.24,level===1?wood:0xc4b197)
   }
   const x=side*(.64+(start+level*2-1)*.126);
   box(x,-.16,0,.29,.93,.36,level===1?wood:stone);
   tube([x,.77,0],[x,1.42,0],.019,wood);
   box(x-side*.12,1.13,0,.26,.24,.03,0xa63823);
   if(level===3){
    box(x,.75,0,.37,.32,.39,wood);
    roof(x,1.07,0,.57,.58,.2,false,0x365060)
   }
  }
  box(a,-.13,0,.27,.7,.42,stone);
  box(a,.57,0,.31,.085,.45,0x4d4c42);
  box(a,.62,0,.114,.3,.11,wood);
  if(fort||pass){
   const n=pass?7:5;
   for(let j=0;j<n;j++){
    const x=side*(.64+j*.126),y=.38+(pass?j*.047:0);
    box(x,-.25,0,.129,y+.25,.275,j%2?0xa18f70:stone);
    if(j%2===0)box(x,y,0,.115,.15,.27,0xb5a181)
   }
   if(fort){
    const x=side*.98;
    box(x,-.14,0,.53,.65,.49,stone);
    box(x,.49,0,.55,.08,.5,wood);
    for(const z of [-.19,.19])for(const i of [-1,1])box(x+i*.18,.56,z,.055,.26,.055,wood);
    roof(x,.82,0,.74,.65,.23,false,0x365060)
   }
  }
  tube([a,.88,0],[a,1.8,0],.018,wood);
  box(a+side*.13,1.49,0,.26,.3,.025,color);
  box(a+side*.13,1.59,0,.095,.095,.03,0xf6ce63);
  lantern(a,.73,-.19,.12)
 }
 box(0,.87,0,1.17,.12,.19,wood);
 if(fort||pass){
  box(0,.97,0,1.05,.19,.37,0x8c341c);
  for(const z of [-.2,.2])for(let j=-2;j<=2;j++)box(j*.19,1,z,.12,.105,.02,0x392319);
  roof(0,1.16,0,1.37,.73,.3,false,0x344f64)
 }
 box(0,.87,-.12,.36,.13,.022,0x362410);
 for(let j=-1;j<=1;j++)box(j*.09,.905,-.135,.046,.07,.01,0xf1cc71);
 if(!secured&&!contested)box(0,.24,0,.85,.055,.065,0xbc482c);
 finish(g)
}
