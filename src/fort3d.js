import {box,house,lantern,roof,tube,clump} from './qmodels.js';
const red=0x9a281b,gold=0xf4c15a,cream=0xf4deac,ink=0x382720;
const sides=[-1,1];
// Local X follows the wall. A span and all its trim share a single mesh.
export function curtain(city,w,palace,tower,end,face=null){
 const jin=city==='dongjing',h=palace?1.8:jin?1.42:1.67;
 const stone=palace?0x99362a:jin?0x795137:city==='yanjing'?0x746858:0x777470;
 const cap=jin?0xe2e4e6:palace?0xd39c41:0xb7afa0;
 // A besieged span exposes a recessed core behind detachable facing blocks.
 if(face){
  box(0,0,-.067,w,h,.676,0x494033);
  const rows=jin?2:7,top=jin?.68:h-.13;
  for(let j=0;j<rows;j++){
   const dh=(top-.31)/rows;
   for(let i=0;i<w*2+(j%2);i++){
    const l=Math.max(0,i*.5-(j%2)*.25),r=Math.min(w,(i+1)*.5-(j%2)*.25);
    face((l+r-w)/2,.31+j*dh,.345,r-l-.009,dh-.008,.15,jin?0x726455:stone)
   }
  }
 }else box(0,0,0,w,h,.81,stone);
 box(0,0,0,w,.31,.98,0x625851);
 box(0,.29,0,w,.083,.93,0xada391);
 box(0,h-.13,0,w,.14,.98,cap);
 for(const s of sides){
  if(face&&s===1){
   if(jin){
    for(let i=0;i<w*6;i++)face((i+.5)/6-w/2,.68,.41,.154,h-.42,.16,i%2?0x613925:0x976036,true)
   }else{
    for(let i=0;i<w*2;i++){
     const x=(i+.5)*.5-w/2;
     face(x,h,.37,.498,.15,.18,stone);
     face(x,h+.15,.37,.33,.264,.19,stone);
     face(x,h+.404,.37,.37,.049,.226,cap)
    }
   }
   continue
  }
  if(jin){
   for(let i=0;i<w*6;i++){
    const x=(i+.5)/6-w/2;
    tube([x,.32,s*.41],[x,h+.17,s*.41],.082,i%2?0x613925:0x976036,6);
    tube([x,h+.17,s*.41],[x,h+.31,s*.41],.084,cap,6,.012)
   }
   box(0,h-.31,s*.5,w,.12,.066,ink)
  }else{
   for(let j=0;j<6;j++){
    const y=.446+j*.179;
    box(0,y,s*.408,w,.014,.012,palace?0x81281e:0x5c554d);
    for(let i=0;i<w*2;i++){
     const x=(i+(j%2?.8:.28))*.5-w/2;
     box(x,y,s*.408,.014,.177,.016,palace?0x862d21:0x534d49)
    }
   }
   box(0,h,s*.37,w,.15,.18,stone);
   for(let i=0;i<w*2;i++){
    const x=(i+.5)*.5-w/2;
    box(x,h+.15,s*.37,.33,.264,.19,stone);
    box(x,h+.404,s*.37,.37,.049,.226,cap);
    box(x,h+.19,s*.47,.059,.159,.014,ink)
   }
  }
 }
 if(palace)roof(0,h+.39,0,w+.08,1.17,.31,true);
 if(tower){
  const x=(end?1:-1)*(w/2-.5);
  box(x,0,0,1.43,h+.45,1.48,stone);
  box(x,h+.4,0,1.61,.158,1.59,cap);
  house(x,h+.56,0,1.06,1.02,.81,palace,2,palace?null:jin?0x995029:0x3e3e49);
  for(const s of sides)lantern(x+s*.54,h+1.18,.71,.099)
 }
}
export function gatehouse(city,w,royal=false){
 const jin=city==='dongjing',liao=city==='yanjing';
 const stone=jin?0x6d4631:liao?0x766451:0x757473,wood=jin?0x743a1d:red;
 const tile=royal?0xce861a:jin?0xb26431:0x373540;
 const gap=(w-2)/2,h=royal?2.18:1.85;
 for(const s of sides){
  const x=s*(gap+.5);
  box(x,0,0,1,h,1.16,stone);
  box(x,0,0,1.06,.24,1.31,0x534943);
  for(let j=1;j<8;j++)box(x,j*.218,0,1,.031,1.171,0x514c43);
  for(const f of sides){
   box(s*(gap+.096),0,f*.591,.183,h,.148,wood);
   box(x,.245,f*.604,.408,1.46,.072,red);
   box(x,1.66,f*.617,.5,.075,.099,gold);
   for(let i=0;i<3;i++)clump(x,.56+i*.35,f*.661,.094,.106,.025,gold);
   lantern(s*(gap+.13),1.53,f*.78,.13);
   for(let i=0;i<4;i++)box(s*(gap-i*.065),h-.55+i*.097,f*.52,.163,.104,.28,cream)
  }
  // Doors fold back inside the passage, clear of its walkable centre.
  box(s*(gap-.024),0,0,.073,h-.24,1.06,red);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)
   clump(s*(gap-.072),.25+j*.27,i*.23-.345,.029,.03,.03,gold)
 }
 box(0,h-.24,0,w,.26,1.26,stone);
 box(0,h-.031,0,w+.24,.136,1.47,cream);
 for(const f of sides){
  box(0,h-.372,f*.678,w*.402,.45,.092,gold);
  box(0,h-.34,f*.701,w*.38,.38,.102,0x23222c);
  for(let j=-1;j<=1;j++){
   const x=j*w*.111;
   box(x,h-.293,f*.759,.043,.289,.022,gold);
   for(let i=0;i<3;i++)box(x,h-.257+i*.086,f*.759,.167,.023,.022,gold)
  }
  for(let j=0;j<w*4;j++)box((j+.5)*.25-w/2,h+.098,f*.687,.058,.34,.06,wood);
  box(0,h+.39,f*.687,w,.062,.072,gold)
 }
 house(0,h+.113,0,w-.86,.89,.88,royal,w>=4?2:1,tile);
 for(const s of sides){
  const x=s*(w/2-.17);
  tube([x,h,0],[x,h+1.92,0],.032,wood,6);
  box(x+s*.174,h+.79,0,.344,.945,.044,liao?0x2c4577:red);
  box(x+s*.174,h+.85,0,.355,.046,.053,gold);
  clump(x,h+1.93,0,.064,.094,.064,gold)
 }
}

// Through-arches span one lane without putting a pillar in its centre.
export function postern(city,inner,water){
 const jin=city==='dongjing',liao=city==='yanjing';
 const frame=inner?(liao?0x693b28:red):jin?0x67351c:0x645c54;
 const top=jin?0xf0f1e9:inner?gold:0xa39b8e;
 const h=water?1.14:1.41;
 for(const s of sides){
  box(s*.456,water?-.27:0,0,.086,h+(water?.27:0),.83,frame);
  for(let i=0;i<3;i++)box(s*(.411-.044*i),h-.27+.091*i,0,.087,.096,.864,top);
  if(!water)lantern(s*.36,h-.12,.468,.079)
 }
 box(0,h,0,1,.33,.92,frame);
 box(0,h+.33,0,1.02,.097,1,top);
 if(inner)roof(0,h+.43,0,1.1,1.24,.335,!jin&&!liao,jin?0x894a28:liao?0x393641:null);
 else for(const s of sides)for(const x of [-.25,.25])box(x,h+.42,s*.379,.32,.214,.19,frame)
}
