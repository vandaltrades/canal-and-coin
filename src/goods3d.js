import {boulder,box,tube,clump,finish,dispose} from './qmodels.js';
import * as T from 'three';

const wood=0x854422,rope=0xd2a85d,ink=0x442b23,ruby=0xa5201b,ivory=0xffebbd,blue=0x2a4990;
const ore={gold:0xeeb63b,copper:0xbd6749,silver:0xd2dce5,iron:0x47495a,stone:0x949183,jade:0x60b993,clay:0xbe7449};
const basket={wheat:0xe8b04c,soy:0xcfa765,rice:0xffefd1,greens:0x559544,lotus:0xe3c897,pepper:0xc43820,
 leaves:0x618c36,mulb:0x387644,cocoon:0xfff4d5,salt:0xf3f7ff,buns:0xffebc3,flour:0xf2e1c0,arom:0x9b5744,herbs:0x428553,game:0xa64f37};
// Normalised parcel, bottom centred on shelf, hand, cart or stall.
export function goods(g,X,Y,Z,size=1){
 const p=(x,y,z)=>[X+x*size,Y+y*size,Z+z*size];
 const block=(x,y,z,w,h,d,c)=>box(...p(x,y,z),w*size,h*size,d*size,c);
 const bead=(x,y,z,w,h,d,c)=>clump(...p(x,y,z),w*size,h*size,d*size,c);
 const round=(y,h,a,b,c)=>tube(p(0,y,0),p(0,y+h,0),a*size,c,12,b*size);
 const sides=[-1,1];
 if(g==='horse'||g==='stock'){
  const coat=g==='horse'?0x8b4a29:0xf2e5bd;
  for(const i of sides)for(const j of sides)block(i*.103,0,j*.049,.037,.127,.032,ink);
  bead(0,.14,0,.17,.086,.093,coat);
  bead(.122,.206,0,.051,.093,.052,coat);bead(.16,.257,0,.069,.047,.046,coat);
  for(const s of sides)bead(.134,.301,s*.029,.014,.033,.015,ink)
 }else if(g==='barge'||g==='cart'){
  block(0,.077,0,.39,.065,.203,wood);
  for(const i of sides)block(0,.14,.094*i,.38,.073,.023,rope);
  if(g==='cart')for(const s of sides)tube(p(0,.078,.098*s),p(0,.078,.13*s),.078*size,ink,9);
  else tube(p(-.135,.151,0),p(.106,.151,0),.089*size,rope,9)
 }else if(g==='armour'){
  round(0,.16,.14,.115,0x47495a);
  round(.163,.103,.122,.041,0x556371);
  for(let i=0;i<3;i++)round(.031+i*.059,.012,.145-i*.007,.145-i*.007,rope);
  bead(0,.283,0,.043,.038,.042,ruby)
 }else if(g in basket){
  round(0,.138,.134,.179,g==='buns'?rope:wood);
  for(let i=0;i<3;i++)round(.028+i*.05,.016,.153+i*.014,.157+i*.014,rope);
  for(let i=0;i<8;i++)bead(.092*Math.sin(i*.785),.154,.092*Math.cos(i*.785),.062,.054,.056,basket[g]);
  bead(0,.185,0,.101,.079,.1,basket[g]);
  if(['greens','leaves','herbs','mulb'].includes(g))for(const s of sides)
   tube(p(0,.151,0),p(s*.119,.284,.036),.028*size,0x94b14c,5,.046*size)
 }else if(g in ore){
  block(0,0,0,.35,.054,.273,wood);
  for(const i of sides)for(const j of sides)bead(i*.081,.105,j*.058,.107,.084,.09,ore[g]);
  bead(.018,.19,.013,.124,.091,.106,ore[g])
 }else if(['wine','porcelain','water'].includes(g)){
  const c=g==='porcelain'?0xe4f4f2:g==='wine'?0x6e3221:0x418282;
  round(0,.143,.098,.156,c);round(.143,.108,.156,.072,c);
  round(.245,.038,.079,.078,c);
  for(const h of [.05,.169])round(h,.018,h<.1?.126:.144,h<.1?.135:.136,g==='porcelain'?blue:rope);
  round(.276,.03,.088,.091,g==='wine'?ruby:g==='water'?0x235068:blue);
  if(g==='wine'){block(0,.082,.143,.113,.107,.022,ruby);block(0,.103,.155,.04,.062,.012,rope)}
 }else if(['logs','silk','paper','hide'].includes(g)){
  for(let i=0;i<3;i++){
   const z=i===2?0:(i-.5)*.161,y=i===2?.214:.079,c=g==='silk'?[ruby,blue,0x307e73][i]:g==='paper'?ivory:g==='hide'?0x805437:wood;
   tube(p(-.19,y,z),p(.19,y,z),.079*size,c,9);
   for(const s of sides){
    tube(p(s*.188,y,z),p(s*.194,y,z),.057*size,rope,9);
    tube(p(s*.114,y,z),p(s*.137,y,z),.083*size,g==='silk'?rope:ink,9)
   }
  }
 }else if(g==='fish'){
  block(0,0,0,.39,.054,.288,wood);
  for(const s of sides){
   bead(0,.094,s*.067,.14,.053,.06,0x8abfc9);
   tube(p(-.18,.092,s*.067),p(-.087,.092,s*.067),.052*size,0x2c6566,4,.01*size);
   bead(.093,.127,s*.067,.016,.017,.016,ink)
  }
 }else if(['spears','arms','bows'].includes(g)){
  block(0,0,0,.31,.083,.245,wood);
  for(let i=-1;i<=1;i++){
   const a=p(-.174,.115,.078*i),b=p(.128,.183,.078*i);
   tube(a,b,.024*size,wood,5);
   if(g==='bows'){
    tube(a,p(0,.233,.078*i),.019*size,rope,5);
    tube(b,p(0,.233,.078*i),.019*size,rope,5)
   }else tube(b,p(.217,.201,.078*i),.046*size,0xc5c9cd,5,.009*size)
  }
 }else if(['tea','planks','books','tiles'].includes(g)){
  const c={tea:0x546638,planks:0xad7041,books:blue,tiles:0x4a5266}[g];
  for(let i=0;i<3;i++){
   block(0,i*.082,0,.369,.076,.256,c);
   block(0,.018+i*.082,.127,.342,.047,.01,g==='books'?ivory:g==='tiles'?0x697684:0x825332)
  }
  for(const s of sides)block(.104*s,0,0,.027,.251,.272,rope)
 }else{
  block(0,0,0,.37,.251,.286,0xac673b);
  for(const s of sides)block(.127*s,0,0,.031,.268,.299,ink)
 }
}

// Only rebuild a mobile load when its contents change.
export function carry(a,list,hand=false){
 const key=list.join('|');if(a.loadKey===key)return;
 if(a.goods){dispose(a.goods);a.goods=null}
 a.loadKey=key;if(!key)return;
 const parcel=new T.Group();a.g.add(parcel);a.goods=parcel;
 if(hand)goods(list[0],.306,.411,0,.83);
 else list.forEach((g,i)=>goods(g,(i%2-.5)*.416,.46+Math.floor(i/2)*.275,0,1.04));
 finish(parcel,false)
}
export function cargo(stock){
 const list=[];
 for(const [g,count] of Object.entries(stock||{}))if(count>0&&g!=='horse'&&g!=='stock'){
  list.push(g);if(list.length===4)break
 }
 for(let i=0;i<list.length&&list.length<4;i++){
  const g=list[i];if(stock[g]>list.filter(v=>v===g).length)list.push(g)
 }
 return list
}

export function deposit(c,x,z){
 const kind=c.rare?.g||c.ore;
 if(!kind)return;
 const h=c.rare?.n??3;
 if(kind==='herbs'){
  for(let i=-2;i<=2;i++){
   tube([x,.02,z],[x+i*.142,.39-Math.abs(i)*.052,z+i*.05],.034,0x52913e,5,.084);
   clump(x+i*.142,.4-Math.abs(i)*.052,z+i*.05,.065,.075,.064,0xff9fc0)
  }
 }else{
  boulder(x,.015,z,.506,.238,.41,0x736d62);
  for(let i=0;i<Math.min(6,h+1);i++){
   const a=i*2.4,u=Math.sin(a),v=Math.cos(a);
   tube([x+u*.14,.11,z+v*.14],[x+u*.289,.36+.115*(i%3),z+v*.276],.126,ore[kind]||0x97764e,5,.062);
   clump(x+u*.289,.36+.115*(i%3),z+v*.276,.072,.068,.068,kind==='gold'?0xffdb68:kind==='jade'?0x9cf0c4:kind==='silver'?0xf4fbff:0xaa9384)
  }
 }
}
