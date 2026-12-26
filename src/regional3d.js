import {gatehouse} from './fort3d.js';
import {goods} from './goods3d.js';
// Local coordinates: centre of the surveyed lot, positive Z towards the door.
// All trim goes into the parent's single pickable, shadow-casting mesh.
import {box,tube,clump,lantern,roof,house,tree,quad} from './qmodels.js';
const gold=0xf3bb44,red=0xa92e22,ink=0x382526,blue=0x2a4990,cream=0xffebbd,
 timber=0x854422,snow=0xf4f7f9,stone=0xb6aba0;
const sides=[-1,1],tau=Math.PI*2;

function banner(x,y,z,c,h){
 box(x,y,z,.19,h,.037,c);
 for(const t of [0,h-.034])box(x,y+t,z,.22,.034,.051,gold);
 for(let i=1;i<4;i++)box(x,y+i*h/4,z+.023,.083,.042,.013,cream)
}
function steps(w,f,n){
 for(let j=0;j<n;j++)box(0,.02+j*.075,f-.1-j*.117,w-j*.07,.078,.21,j%2?stone:0xd6c9ac)
}
function song(w,d,royal,tower){
 const f=d*.5,W=w-(tower?1.16:.53),D=Math.max(.7,d-.94),z=-.2,y=.36;
 box(0,.03,z,W+.32,y,D+.35,stone);
 steps(W*.56,f,4);
 // Raised stone parapets, mouldings and lantern standards frame the central stair.
 for(const s of sides){
  const X=s*w*.384;
  box(X,.023,f-.154,w*.208,.209,.268,stone);
  box(X,.225,f-.154,w*.227,.061,.291,cream);
  for(let j=-2;j<=2;j++){
   const u=X+j*.042*w;
   box(u,.28,f-.14,.064,.243,.069,stone);
   if(j%2===0)clump(u,.562,f-.14,.067,.079,.066,cream)
  }
  box(X,.496,f-.14,w*.197,.041,.085,0xd8c9ad);
  if(royal){
   const x=s*w*.285;
   tube([x,0,f-.083],[x,1.85,f-.083],.044,red,9);
   box(x,1.71,f-.083,.46,.057,.07,gold);
   banner(x, .551,f-.013,red,1.033);
   for(const side of sides)lantern(x+side*.16,1.523,f-.028,.066)
  }
 }
 for(const s of sides){
  for(let i=0;i<4;i++)box(s*(W*.31-i*.034),.08+i*.075,f-.09-i*.11,.105,.19,.19,cream);
  for(let i=0;i<4;i++)box(s*(W*.415),.1+i*.085,f-.53,W*.16,.076,.055,0x917963)
 }
 for(let l=0;l<2;l++){
  const a=W*(l?.79:1),b=D*(l?.8:1),base=y+l*(tower?1.23:1.71),h=tower?.91:l?1.14:1.38;
  box(0,base,z,a*.91,h,b*.78,red);
  for(const side of sides){
   const end=a*.456*side;
   box(end,base+.087,z,.126,.162,b*.823,0x692817);
   for(let j=-2;j<=2;j++){
    box(end,base+.16,z+j*b*.17,.091,h-.16,.086,timber);
    if(j<2)box(end,base+.37,z+(j+.5)*b*.17,.057,h*.39,b*.112,0xffc466)
   }
   box(end,base+h-.162,z,.24,.084,b*.886,0x23675b);
   box(end,base+h-.072,z,.28,.05,b*.933,gold)
  }
  for(let j=-3;j<=3;j++){
   box(a*j*.139,base+.08,z-b*.402,.077,h,.065,ink);
   box(a*j*.139,base+h-.187,z-b*.45,.168,.151,.241,0x257469)
  }
  const front=z+b*.41,count=royal?7:5;
  for(let j=0;j<count;j++){
   const x=a*.89*((j+.5)/count-.5),size=a*.89/count;
   box(x,base+.06,front,size*.87,h-.14,.065,ink);
   if(l||Math.abs(j-count/2+.5)>1){
    box(x,base+.33,front+.044,size*.78,h*.51,.04,0xffc466);
    for(let i=-1;i<=1;i++)box(x+i*size*.19,base+.31,front+.074,.027,h*.56,.032,timber);
    for(const i of [.47,.69])box(x,base+i*h,front+.08,size*.86,.029,.031,timber)
   }else{
    for(let i=0;i<3;i++)box(x,base+.28+i*.27,front+.05,.055,.055,.033,gold)
   }
  }
  box(0,base,front+.11,a+.13,.078,.47,0x702a1b);
  for(let j=0;j<=count;j++){
   const x=a*.92*(j/count-.5);
   tube([x,base,front+.2],[x,base+h,front+.2],.061,red,8);
   for(const [v,width,c] of [[0,.15,gold],[h-.23,.19,blue],[h-.157,.31,0x267361],[h-.09,.43,red]])
    box(x,base+v,front+.2,width,.067,.218,c);
   if(j<count&&(l||tower)){
    const span=a*.92/count;
    for(let k=1;k<=3;k++)box(x+k*span/4,base+.071,front+.32,.025,.205,.036,red);
    box(x+span*.5,base+.19,front+.327,span,.036,.034,gold)
   }
   if(l||tower)box(x,base+.05,front+.32,.059,.29,.068,cream)
  }
  if(!l&&royal){
   // Recessed semicircular gate surround and paired studded doors.
   for(let j=0;j<15;j++){
    const pt=t=>[Math.cos(t*Math.PI/15)*.598,base+.59+Math.sin(t*Math.PI/15)*.54,front+.226];
    tube(pt(j),pt(j+1),.069,j%2?0xe9c488:gold,8)
   }
   for(const s of sides){
    box(s*.587,base+.028,front+.226,.11,.587,.13,cream);
    box(s*.251,base+.027,front+.146,.47,.756,.076,0x7b2214);
    for(let a=0;a<3;a++)for(let b=0;b<4;b++)clump(s*(.1+a*.153),base+.173+b*.155,front+.196,.027,.032,.026,gold)
   }
  }
  if(l||tower)box(0,base+.308,front+.32,a,.056,.07,red);
  for(const s of sides){
   lantern(s*a*.405,base+h*.62,front+.31,.112);
   if(!l&&royal)banner(s*a*.27,base+.19,front+.28,red,.77)
  }
  box(0,base+h-.086,front+.28,a+.23,.051,.11,gold);
  box(0,base+h-.274,front+.335,.83,.29,.066,gold);
  box(0,base+h-.254,front+.38,.77,.25,.032,0x162b35);
  for(let i=-1;i<=1;i++)box(i*.18,base+h-.18,front+.41,.079,.11,.021,gold);
  roof(0,base+h+.03,z,a+.57,b+1.02,l?.82:.51,true,tower?0xc27324:null);
  if(l)for(const s of sides){
   tube([s*a*.29,base+h+.83,z],[s*a*.365,base+h+1.01,z],.076,gold,6,.021);
   for(let i=0;i<4;i++)clump(s*(a*.34+i*.13),base+h+.62-i*.093,z+.22+i*.19,.065,.105,.065,gold)
  }
 }
}
function tent(w,d,royal){
 const a=Math.min(w*.455,d*.766),b=d*.44,r=royal?1.84:Math.min(1.13,d*.736),z=-.035;
 const pt=(i,y,k)=>[Math.sin(i*tau/32)*a*k,y,z+Math.cos(i*tau/32)*b*k];
 function band(y,Y,u,v,c){
  for(let i=0;i<32;i++)quad(pt(i,y,u),pt(i+1,y,u),pt(i+1,Y,v),pt(i,Y,v),c,i%2?.965:1)
 }
 band(.04,r,1,1,cream);
 for(const y of [.09,r-.36])band(y,y+.26,1.013,1.013,blue);
 for(const y of [.075,.34,r-.38,r-.114,r-.01])band(y,y+.044,1.019,1.019,gold);
 for(let i=2;i<=30;i++){
  if(i%2===0)tube(pt(i,.05,1.02),pt(i,r,1.02),.036,timber,6);
  for(const h of [.21,r-.23]){
   const p=pt(i,h,1.023);
   clump(...p,.077,.08,.071,i%2?cream:gold)
  }
 }
 // Felt canopy in successively pitched courses, with a painted blue border.
 const dome=t=>[r*(1+.58*t),1.075-.858*t+.142*Math.sin(t*Math.PI)];
 for(let i=0;i<8;i++){
  const [y,u]=dome(i/8),[Y,v]=dome((i+1)/8);
  band(y,Y,u,v,i===1?blue:i===2?0xd9ae57:0xffedc7);
  for(let j=0;j<32;j+=2)tube(pt(j,y,u+.004),pt(j,Y,v+.004),.014,0xb98641,5)
 }
 for(let i=0;i<32;i++){
  const [y,k]=dome(.181);
  const c=pt(i,y,k+.013);
  clump(...c,.064,.052,.067,i%2?cream:gold)
 }
 band(r,r+.075,1.084,1.044,blue);
 band(r*1.48,r*1.58,.375,.23,gold);

 tube([0,r*1.565,z],[0,r*1.66,z],a*.222,blue,16,a*.164);
 tube([0,r*1.66,z],[0,r*1.81,z],a*.182,gold,16,.046);
 clump(0,r*1.83,z,.093,.112,.093,gold);
 const gate=Math.min(1.28,w*.36);
 box(0,.04,b,gate,r,.105,ink);
 box(0,.065,b+.064,gate*.72,r*.85,.065,0x6c251a);
 for(const s of sides){
  tube([s*gate*.42,.04,b+.125],[s*gate*.19,r,b+.125],gate*.137,red,7,.246*gate);
  box(s*gate*.52,.04,b+.08,.069,r,.126,gold);
  if(royal)for(let j=0;j<5;j++){
   const v=.26+j*.253;
   tube([s*gate*.53,v,b+.091],[s*gate*.53,v+.048,b+.091],.088,blue,8);
   clump(s*gate*.53,v+.102,b+.156,.056,.048,.04,cream)
  }
  lantern(s*gate*.55,r*.74,b+.14,.082)
 }
 box(0,r-.08,b+.06,gate*1.27,.15,.26,blue);
 box(0,.055,b-.011,gate*1.1,.05,.32,red)
}
function pagoda(w,d){
 for(let i=0;i<6;i++){
  const a=w*(.68-i*.059),h=i?.48:.98,y=i?1.04+(i-1)*.57:.06;
  tube([0,y,0],[0,y+h,0],a*.415,i?0xcfb490:red,8);
  for(const s of sides)box(s*a*.23,y,0,.085,h,a*.57,ink);
  roof(0,y+h,0,a+.48,a+.39,.39,false,0x41404a)
 }
 tube([0,4,0],[0,5.14,0],.138,gold,8,.017);
 for(let i=0;i<4;i++)tube([0,4.26+i*.165,0],[0,4.33+i*.165,0],.235-i*.035,gold)
}
function lodge(w,d,royal,forge=false){
 const a=w-.49,b=Math.max(.49,d-.6),h=royal?1.53:d<1.5?.74:1.03,z=-.09,f=b/2+z;
 box(0,.064,z,a,h,b,0x63331d);
 for(let i=0;i<h/.137;i++)for(const s of sides){
  const y=.115+i*.135;
  tube([-a*.5-.08,y,z+s*b*.49],[a*.5+.08,y,z+s*b*.49],.078,i%2?0xb66d31:0x9a5123,7);
  tube([s*a*.477,y,z-b/2-.125],[s*a*.477,y,f+.127],.079,0x854721,7);
  clump(s*a*.477,y,f+.13,.071,.072,.022,0xd2924a)
 }
 const gate=Math.min(royal?1.31:.74,a*.51);
 box(0,.06,f+.096,gate,h,.12,ink);
 for(const s of sides){
  box(s*gate*.505,.05,f+.18,.116,h,.115,timber);
  if(!forge)box(s*gate*.22,.094,f+.171,gate*.38,h*.91,.059,royal?red:0x77361d);
  if(w>2.6){
   box(s*a*.335,.4*h,f+.08,.48,h*.39,.079,0xffb335);
   for(let j=-1;j<=1;j++)box(s*a*.335+j*.125,h*.39,f+.127,.04,h*.43,.046,ink)
  }
  lantern(s*gate*.64,h*.71,f+.239,.083)
 }
 for(const s of sides){
  if(royal){
   banner(s*gate*.735,.14,f+.207,red,h*.681);
   tube([s*a*.431,.028,f+.174],[s*a*.431,h+.138,f+.174],.078,timber,9);
   for(const t of [.062,h*.33,h*.91])tube([s*a*.431,t,f+.174],[s*a*.431,t+.068,f+.174],.084,gold,9);
   lantern(s*a*.431,h*.69,f+.296,.119)
  }
  if(!forge){
   for(let i=0;i<3;i++)box(s*gate*.272,.27+.217*i,f+.213,gate*.258,.035,.046,ink);
   clump(s*.078,.496,f+.23,.049,.049,.038,gold)
  }
 }
 if(forge){
  clump(0,.23,f+.22,.36,.235,.15,0xf34516);
  clump(0,.25,f+.32,.24,.144,.105,0xffbc22);
  box(-a*.26,h,z,.38,.96,.39,0x534337);box(-a*.26,h+.95,z,.46,.09,.45,snow)
 }
 for(let l=0;l<(royal?2:1);l++){
  const W=w*(l?.64:1),D=d*(l?.65:1),y=h+.165+l*.86;
  if(l)box(0,y-.62,z,W*.84,.63,D*.79,0x914522);
  roof(0,y,z,W,D+.17,.71,false,0xc6792e);
  for(const s of sides){
   for(let i=0;i<Math.floor(W*5);i++){
    const t=(i+.5)/Math.floor(W*5)-.5;
    clump(t*W,y+.083+.16*Math.pow(2*t,6),z+s*(D+.17)*.47,.169,.07+.039*Math.cos(i*3),.14,snow)
   }
   if(s===1)tube([-W*.31,y+.72,z],[W*.31,y+.72,z],.092,snow,7)
  }
  if(royal)for(const s of sides)tube([s*W*.27,y+.71,z],[s*W*.385,y+1.01,z],.083,0x72401e,7,.037)
 }
 steps(gate,d/2,2)
}

function stall(w,d,city,good){
 const z=d*.5-.39,c=city==='yanjing'?blue:city==='dongjing'?timber:red;
 for(const s of sides)box(s*w*.392,.04,z-.26,.072,1.06,.08,timber);
 for(let i=-4;i<=4;i++){
  box(i*w*.104,.99,z-.26,w*.105,.07,.84,i%2?cream:c);
  box(i*w*.104,.84,z+.14,w*.105,.17,.056,i%2?cream:c)
 }
 box(0,.03,z,w*.82,.35,.46,timber);
 for(let j=-4;j<=4;j++)box(j*w*.085,.088,z+.237,w*.079,.259,.037,j%2?0x945932:0xa86434);
 for(const s of sides)box(s*w*.391,.035,z+.21,.064,.375,.085,ink);
 box(0,.348,z+.249,w*.83,.041,.054,0x67351e);
 for(let i=-4;i<=4;i++){
  const x=i*w*.104;
  quad([x-w*.05,.846,z+.173],[x,.759,z+.198],[x+w*.05,.846,z+.173],[x,.883,z+.178],i%2?cream:c)
 }
 for(let i=-1;i<=1;i++)goods(good,i*w*.243,.385,z,.98);
 lantern(w*.381,.719,z+.15,.083)
}
export function streetBuilding(city,venue,key,w,d,variant){
 const royal=venue.room<0,liao=city==='yanjing',jin=city==='dongjing',f=d/2;
 box(0,.002,0,w-.05,.047,d-.05,jin?0xd2c4a8:liao?0xcbb180:stone);
 if(/brick_gate|palisade_gate/.test(key))return gatehouse(city,w);
 if(/Drum Tower|Bell Tower/.test(venue.name)){
  box(0,0,0,.94,1.93,1.69,red);
  house(0,1.91,0,.61,.94,.79,true,2);return
 }
 if(/Hall of State|Hanlin Academy|Imperial Secretariat/.test(venue.name)){
  const grand=venue.name==='Hall of State';
  box(0,0,0,w-.18,.53,d-.07,stone);
  house(0,.53,0,w-.81,d-.73,grand?1.32:.94,true,grand?3:2);
  steps(1.8,f,5);return
 }
 const shop=variant===6||variant===8;
 if(variant===7)return stall(w,d,city,venue.g);
 const urban=shop||variant===2||variant===3||variant===5||
  /Exchange|Office|Guild|Lodge|Inn|Chancellery|Hall|Watch|Arsenal|Repository|Hostel|Granary|Scriptorium|Caravanserai|Reliquary/.test(venue.name)&&!royal;
 if(urban&&d>1){
  const high=w>=3&&/Hall|Inn|Exchange|Watch|Chancellery|Repository/.test(venue.name)||variant===3;
  const color=jin?0x945128:liao?0x394053:variant===5?0x584842:0x384854;
  const D=d-.97,front=D/2-.09;
  house(0,.047,-.12,w-.94,D,high?.88:.83,false,high?3:2,color);
  box(0,.187,front+.042,.53,.785,.13,ink);
  for(const sign of sides){
   const x=sign*(w-.91)*.405;
   box(x,.077,front+.207,.073,1.03,.078,red);
   lantern(x,.773,front+.304,.088);
   if(w>=3)banner(sign*(w-.96)*.33,.275,front+.223,liao?blue:red,.535)
  }
  if(shop||/Exchange|Inn|Guild/.test(venue.name)){
   const dye=liao?blue:variant===8?0x28685b:red;
   for(let i=-3;i<=3;i++){
    box(i*w*.107,1.013,front+.265,w*.108,.056,.49,i%2?dye:cream);
    box(i*w*.107,.917,front+.495,w*.108,.119,.033,i%2?dye:cream)
   }
   const x=w*.28;
   box(x,.057,f-.187,.52,.26,.38,timber);
   goods(venue.g,x,.323,f-.187,.66)
  }
  steps(.66,f,2);return
 }
 if(jin)return lodge(w,d,royal,/smithy/.test(key));
 if(liao&&/pagoda/.test(key))return pagoda(w,d);
 if(liao&&(royal||/yurt|Lh1/.test(key)||variant>=0&&variant<4))return tent(w,d,royal);
 if(royal||/palace_wing/.test(key))return song(w,d,royal,!royal);
 if(d<=1&&!liao)return stall(w,d,city,venue.g);
 const levels=/silk_shop/.test(key)?3:w>=3||variant===1?2:1;
 const color=liao?0x443949:[0x43434c,0x36464a,0x595360][(variant+3)%3];
 const depth=Math.max(.52,d-.84);
 house(0,.039,-.16,w-.74,depth,1.02,false,levels,color);
 const front=depth/2-.053;
 box(0,.115,front,.59,1.01,.14,ink);
 for(const s of sides){
  box(s*.32,.13,front+.06,.065,1.03,.096,red);
  lantern(s*w*.31,.807,front+.115,.092)
 }
 steps(.83,f,2);
 if(venue.domestic){
  if(variant===5)for(let j=0;j<3;j++)box(w*.32,.06+j*.17,f-.24,.42,.162,.36,timber);
  else tree(-w*.365,.04,f-.28,.77,liao?4:variant%2?1:3)
 }else{
  banner(-w*.35,.21,front+.177,liao?blue:red,.61);
  box(0,1.027,front+.07,w*.35,.105,.17,gold);
  if(w>=3)for(const s of sides){
   box(s*w*.274,.06,f-.23,.67,.29,.34,timber);
   for(let i=-1;i<=1;i++)clump(s*w*.274+i*.18,.433,f-.22,.115,.119,.116,i?0xee9932:0xb44927)
  }
 }
}
export function localHouse(city,w,d,high,royal,kind,seed,profile){
 if(city==='dongjing'&&!royal&&!high&&seed%3===1){lodge(w,d,false,kind==='smithy');return true}
 if(city==='yanjing'&&['house','ranch','manor'].includes(kind)&&seed%3!==1){tent(w,d,false);return true}
 const tile=[0x424452,0x4a5355,0x655450,0x363d46][seed%4];
 let levels=kind==='pagoda'||high&&w>=4?3:high||w>=3&&seed%3!==1?2:1;
 let color=royal?null:tile,storey=royal?1.29:1.02;
 if(profile){
  const {rank,plan,north,foreign}=profile;
  levels=Math.min(levels,rank<2?1:rank<4?2:3);
  if(kind==='pagoda')levels=Math.max(2,levels);
  storey=royal?1.01+rank*.057:.855+rank*.049;
  color=foreign==='xia'?0x925237:plan==='port'?0x35484d:north?0x59403c:tile;
  if(royal)color=rank>=3&&kind==='temple'?0xb36f2d:north?0x493633:0x33434a
 }
 house(0,.055,-d*.09,Math.max(.65,w-.93),Math.max(.65,d*.64-.2),storey,royal,levels,color);
 const front=d*.23;
 // Trade-specific fixtures are kept off the middle approach tile.
 const side=w*.336,edge=d*.391;
 if(['warehouse','wharf','port','fishery','stable','ranch'].includes(kind)){
  for(const sign of sides){
   const x=side*sign;
   for(const dx of sides)box(x+dx*.193,.06,edge,.059,1.12,.068,timber);
   box(x,1.18,edge,.54,.084,.4,0x5a3320);
   for(let j=0;j<3;j++)box(x,.167+j*.18,edge,.47,.053,.062,timber);
   if(kind==='fishery'||kind==='wharf')for(let j=-1;j<=1;j++){
    tube([x+j*.12,.65,edge],[x+j*.12,1.18,edge],.009,cream,4);
    clump(x+j*.12,.807,edge+.035,.067,.173,.04,0xa1b8b5)
   }
   if(kind==='warehouse')for(let i=0;i<2;i++){
    tube([x,.07+i*.26,edge+.1],[x,.32+i*.26,edge+.1],.15,0xa67033,8);
    tube([x,.237+i*.26,edge+.1],[x,.267+i*.26,edge+.1],.154,ink,8)
   }
  }
 }else if(['escort','garrison','spearsmith','bowyer','armourer','wuguan'].includes(kind)){
  for(const s of sides){
   const x=s*side;
   tube([x,0,edge],[x,1.84,edge],.032,timber);
   box(x+s*.167,1.14,edge,.333,.614,.027,s===1?red:blue);
   clump(x+s*.167,1.445,edge+.02,.12,.132,.035,gold);
   tube([x,1.84,edge],[x,2.01,edge],.056,gold,6,.004)
  }
 }else if(['teahouse','jiulou','inn','qinglou','brew','wineshop','silkshop','teashop','chinashop','pharmacy'].includes(kind)){
  const hue=kind.includes('tea')?0x397465:kind.includes('silk')?0xbb5774:0x9c2925;
  for(let j=-4;j<=4;j++){
   box(w*.083*j,1.09,front+.214,w*.084,.061,.39,j%2?hue:cream);
   box(w*.083*j,.986,front+.396,w*.082,.109,.038,j%2?hue:cream)
  }
  for(let j=0;j<3;j++)lantern(side,.65+j*.347,edge,.092)
 }
 if(royal||high)for(const s of sides){
  banner(s*w*.28,.26,front+.11,royal?red:blue,.69);
  box(s*w*.32,.153,front+.139,.093,1.07,.119,red)
 }
 if(kind==='house'&&w>=2.5){
  for(const s of sides){
   box(s*w*.368,.1,d*.439,w*.235,.047,.045,timber);
   for(let j=0;j<5;j++)box(s*w*(.26+j*.055),.06,d*.439,.04,.278,.038,timber)
  }
 }
 return false
}
export function landmark(city){
 if(city==='yanjing')tent(4.4,4.3,true);
 else if(city==='dongjing')lodge(4.6,4.2,true);
 else song(4.8,4.1,true,false)
}

// Repeated courtyard plans share geometry in the district renderer. Each
// household still has its own front gate, approach and interior.
export function wardHouse(city,lot,wealth=1){
 const {w,h,n,g}=lot,liao=city==='yanjing',jin=city==='dongjing';
 const plaster=jin?0xc9a581:liao?0xd6b68b:0xe4d2b1;
 const tile=jin?0x914726:liao?0x434051:[0x31424a,0x444955,0x594a46][n%3];
 const trim=jin?snow:liao?0xa28c7d:0x888575;
 const f=h/2;
 box(0,.004,0,w-.012,.048,h-.012,jin?0xd0bd9e:liao?0xc8aa7d:0xb29b84);
 if(h===1){
  box(0,.057,0,w-.16,.908,.71,plaster);
  for(let j=-2;j<=2;j++)box(j*.446,.047,.36,.066,.959,.074,timber);
  for(const x of [-.671,-.22]){
   box(x,.351,.371,.341,.446,.066,ink);
   for(let j=-1;j<=1;j++)box(x+j*.094,.399,.412,.069,.338,.033,0xe9ad67)
  }
  box(.484,.073,.372,.509,.792,.064,ink);
  lantern(.786,.726,.476,.08);
  if(n%2){
   box(0,.912,0,w-.204,.582,.749,timber);
   for(let j=-3;j<=3;j++)box(j*.227,1.02,.379,.151,.313,.048,0xd39e66);
   box(0,.93,.439,w,.076,.167,trim)
  }
  roof(0,n%2?1.47:.941,0,w-.015,1.113,.433,false,tile);
  return
 }
 if(n>=6){
  if(!wealth){
   house(0,.05,-.31,1.055,.64,.84,false,1,0x534b46);
   for(const s of sides)for(let j=0;j<5;j++)box(s*.387,.19+j*.128,.206,.654,.114,.06,j%2?0x74513a:0x88644a);
   box(-.55,.061,.729,.715,.246,.367,timber);
   return
  }
  const dye=({fish:0x176276,tea:0x286147,silk:0x963053,logs:0x9c5e25,
   iron:0x414762,hide:0x8d471e,porcelain:0x31588a})[g]||[red,blue,0x9c6426][n-6];
  if(n===6)house(0,.05,-.392,1.068,.481,.891,false,2,tile);
  else{
   box(0,.046,-.804,1.9,1.2,.22,plaster);
   roof(0,1.234,-.6,2.015,.99,.448,false,tile);
   for(let i=-2;i<=2;i++)box(i*.39,.074,-.655,.058,1.17,.063,timber);
   for(let i=-1;i<=1;i++)box(0,.591+i*.33,-.522,1.76,.053,.28,timber);
   for(let i=-2;i<=2;i++)goods(g,i*.302,.656,-.51,.57)
  }
  for(const s of sides){
   box(s*.821,.052,.568,.067,1.35,.075,timber);
   lantern(s*.812,1.027,.717,.102)
  }
  // Sloping dyed sailcloth, scalloped valance and a full counter.
  for(let j=0;j<9;j++){
   const x=j*.209-.94,c=j%2===0?dye:cream;
   quad([x,1.51,-.24],[x+.21,1.51,-.24],[x+.21,1.197,.842],[x,1.197,.842],c,1);
   box(x+.105,1.056,.84,.21,.145,.037,c);
   quad([x,1.062,.854],[x+.105,.97,.871],[x+.21,1.062,.854],[x+.105,1.092,.854],c,1)
  }
  box(-.17,.062,.751,1.349,.368,.37,timber);
  for(let j=0;j<4;j++){
   const x=-.684+j*.339;
   box(x,.398,.751,.312,.087,.345,0xb57b46);goods(g,x,.475,.751,.762)
  }
  if(wealth===2)for(const x of [-.67,-.31,.03])goods(g,x,.691,.76,.64);
  box(.618,.056,.733,.398,.203,.37,ink);goods(g,.62,.273,.733,.86);
  return
 }
 const floors=n===3?3:n===1||n===4?2:1;
 house(0,.05,-.55,w-.97,h-1.88,.911,false,floors,tile);
 for(const s of sides){
  box(s*(w*.5-.084),.055,.566,.147,.624,h-.99,plaster);
  box(s*(w*.5-.084),.652,.566,.174,.087,h-.96,trim);
  const x=s*(w*.25+.179);
  box(x,.055,f-.142,w*.5-.36,.578,.183,plaster);
  box(x,.594,f-.142,w*.5-.32,.091,.226,trim);
  box(s*.368,.076,f-.164,.107,1.053,.114,timber);
  lantern(s*.354,.883,f-.023,.077)
 }
 roof(0,1.126,f-.173,1.237,.537,.312,false,tile);
 for(let j=0;j<4;j++)box(0,.058,.214+j*.317,.584,.041,.293,stone);
 if(!wealth){box(-.83,.062,.662,.5,.16,.391,0x856040);return}
 if(n%2)tree(-.79,.067,.649,1.22,jin?2:liao?4:1);
 else{
  box(-.838,.076,.608,.674,.35,.561,timber);
  goods(g,-.851,.439,.62,.94)
 }
 box(.861,.079,.611,.594,.217,.459,stone);
 for(let j=0;j<3;j++)clump(.685+j*.16,.357,.613,.145,.196,.142,jin?0xdfe1d7:0x65853a)
}
