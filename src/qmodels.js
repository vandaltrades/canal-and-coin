import {painted,surface} from './light3d.js';
import * as T from 'three';
const pi=Math.PI,{sin,cos,abs,max,min,pow,sqrt}=Math;
let seed=1120;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),r=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)],clamp=(x,a,b)=>min(b,max(a,x));
let pos=[],cols=[],tags=[],lamps=[],material=0;const color=new T.Color(),stone=0xada397,tile=0x414252,red=0xad3323,wood=0x67351e,gold=0xf3b53e,ivory=0xf5deb1;
function tri(a,b,c,col,k=1){const tag=material||surface(col);tags.push(tag,tag,tag);pos.push(...a,...b,...c);color.setHex(col).multiplyScalar(k);for(let i=0;i<3;i++)cols.push(color.r,color.g,color.b)}
function quad(a,b,c,d,col,k){tri(a,b,c,col,k);tri(a,c,d,col,k)}
function flush(parent,sh=true,mat=null){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setAttribute("finishId",new T.Uint8BufferAttribute(tags,1));geo.userData.lamps=lamps;lamps=[];tags=[];geo.computeVertexNormals();const obj=new T.Mesh(geo,mat||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));if(!mat)obj.material.onBeforeCompile=painted;parent.add(obj);obj.castShadow=sh;obj.receiveShadow=true;pos=[];cols=[];return obj
}
export function ground(x,y,z,w,h,d,col){material=5;box(x,y,z,w,h,d,col);material=0}
function box(x,y,z,w,h,d,col){
 const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
 const l=[a,y,c],m=[b,y,c],n=[b,y,e],o=[a,y,e],L=[a,t,c],M=[b,t,c],N=[b,t,e],O=[a,t,e];
 quad(L,O,N,M,col);quad(o,n,N,O,col,.92);quad(m,l,L,M,col,.93);quad(l,o,O,L,col);quad(n,m,M,N,col);quad(l,m,n,o,col,.6)
}
function tube(a,b,R,col,n=7,R2=R){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize(),u=new T.Vector3(0,0,1);
 if(abs(v.z)>.93)u.set(1,0,0);u.cross(v).normalize();const w=v.clone().cross(u);
 let p,q;for(let i=0;i<=n;i++){const t=i*2*pi/n,f=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t)),m=A.clone().addScaledVector(f,R).toArray(),l=B.clone().addScaledVector(f,R2).toArray();if(i){quad(p,m,l,q,col);tri(b,q,l,col)}p=m;q=l}
}
const gem=new T.IcosahedronGeometry(1,0).attributes.position;
function clump(x,y,z,a,b,d,col,noise=.09){let arr=[];for(let i=0;i<gem.count;i++){arr.push([x+gem.getX(i)*a,y+gem.getY(i)*b,z+gem.getZ(i)*d]);if(arr.length===3){tri(...arr,col,r(1-noise,1+noise));arr=[]}}}
const windows=[];
function lantern(x,y,z,size=.14){lamps.push([x,y,z]);tube([x,y-size*1.45,z],[x,y+size*1.5,z],size*.56,wood);clump(x,y,z,size*1.16,size*1.48,size*1.16,0xff3514);box(x,y-size*2.2,z,.04,size,.04,gold)}
function roof(x,y,z,w,d,h,imperial=false,hue=null){
 const c=hue??(imperial?0xd48b20:tile),edge=imperial?0xffcf56:0x989190;
 const P=(side,u,v)=>{const xlen=w/2*(1-v)+w*.27*v,zlen=d/2*(1-v),t=y+h*(.4*v+.6*v*v+.24*pow(abs(u),5)*(1-v));
 return [x+(side<2?u:side===2?1:-1)*xlen,t,z+(side<2?(side?1:-1):u)*zlen]};
 for(let side=0;side<4;side++){
 const n=Math.ceil((side<2?w:d)*4);
 for(let i=0;i<n;i++){
 const u=i*2/n-1,U=(i+1)*2/n-1;
 const k=i%2?.95:1.11;
 for(let j=0;j<3;j++){
 const v=j/3,V=(j+1)/3;
 material=1;quad(P(side,u,v),P(side,U,v),P(side,U,V),P(side,u,V),c,k);material=0;
 if(side===1)tube(P(side,u,v),P(side,u,V),.022,imperial?gold:0x676778,4)
 }
 const a=P(side,u,0),b=P(side,U,0);
 quad(a,b,[b[0],b[1]-.1,b[2]],[a[0],a[1]-.1,a[2]],edge);
 }
 if(side<2)for(const t of [-1,1]){
 tube(P(side,t,0),P(side,t,1),.055,edge,5);
 const [a,b,e]=P(side,t,0);tube([a,b,e],[a+t*.1,b+.18,e],.07,edge,5,.015)
 }
 }
 box(x-w*.0,y+h,z,w*.61,.11,.14,edge);box(x,y-.12,z,w*.92,.12,d*.88,wood)
}
function house(x,y,z,w,d,h,royal=false,levels=1,hue=null){
 box(x,y,z,w+.2,.19,d+.2,stone);y+=.19;
 for(let l=0;l<levels;l++){
 const f=z+d/2;
 box(x,y,z,w,h,d,royal?0x973023:pick([0xefe0c9,0xeac8a3,0xe6b582]));
 box(x,y+h-.14,z,w+.26,.13,d+.22,red);
 box(x,y+h*.62,f+.084,w,.034,.034,wood);
 box(x,y+.095,f+.085,w,.12,.12,0x74402c);
 for(let a=-w*.46;a<w*.49;a+=.24)box(x+a,y+h-.095,f+.15,.09,.09,.27,royal?gold:0x674431);
 const n=max(3,Math.round(w/.81));
 for(let i=0;i<=n;i++){
 const a=x-w/2+i*w/n;
 box(a,y,f,.095,h,.12,red);
 if(i===n)break;
 const m=a+w/n/2;
 if(l===0)lamps.push([m,y+.5,f+.36,46]);
 box(m,y+.12,f+.015,w/n*.8,h*.74,.055,wood);
 for(let j=-1;j<2;j++)windows.push([m+j*w/n*.21,y+h*.37,f+.052,w/n*.15,h*.38])
 }
 if(royal||rand()<.35)for(let k of [-1,1])lantern(x+k*w*.42,y+h*.68,f+.25);
 roof(x,y+h,z,w+.92,d+.85,h*.66,royal,hue);
 y+=h*1.46;w*=.81;d*=.82;h*=.92
 }
}
function tree(x,y,z,scale,kind=0){
 const h=scale; tube([x,y,z],[x+.08*h,y+h*.81,z],.092*h,0x563720,6,.045*h);
 if(kind===2){for(let j=0;j<4;j++)tube([x,y+h*(.24+j*.18),z],[x,y+h*(.69+j*.17),z],h*(.34-j*.055),j%2?0x326449:0x285843,8,.02);return}
 const pal=kind===4?[0xf0aa32,0xdc6923,0xb43721,0xe7b343]:kind===1?[0xe97499,0xffc3c8,0xffa6b6,0xf38499]:kind===3?[0xaac539,0x8cae2c,0x688f2a]:[0x4e832c,0x7eac2c,0x5b942a,0x95bb38];
 for(let j=0;j<7;j++){
 const a=j*2.4,b=j<6?.31:.14,X=x+cos(a)*b*h,Z=z+sin(a)*b*h,Y=y+h*(j<6?r(.57,.81):.95);
 if(j<5)tube([x,y+h*.33,z],[X,Y,Z],h*.05,wood,4,h*.022);
 clump(X,Y,Z,h*.29,h*.24,h*.28,pick(pal),.16);
  for(let l=0;l<2;l++){const v=l*2.39;clump(X+.21*h*cos(v),Y+h*r(-.11,.135),Z+.21*h*sin(v),h*.135,h*.121,h*.14,pick(pal),.16)}
 if(kind===3&&j<6)for(let k=0;k<4;k++){const u=X+r(-.16,.16)*h,v=Z+r(-.18,.18)*h;tube([u,Y,v],[u+.09,Y-r(.29,.63)*h,v],h*.066,pick(pal),5,.015)}
 }
}
const ink=0x2b1d20,skin=0xffbd83,hair=0x342429,leather=0x733a23;
function joint(o,x,y,z){const p=new T.Group();o.add(p);p.position.set(x,y,z);return p}
function oval(x,y,z,w,h,d,c){
 const pt=(i,j)=>{const a=i*pi/6,b=j*pi/6;return [x+w*sin(b)*cos(a),y+h*cos(b),z+d*sin(b)*sin(a)]};
 for(let j=0;j<6;j++)for(let i=0;i<12;i++)quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c)
}
function person(o,id,x,y,z,h,bow=false){
 material=6;
 const root=joint(o,x,y,z),body=joint(root,0,.28,0),head=joint(body,0,.48,0),arms=[],legs=[];
 root.scale.setScalar(h/1.23);
 const north=id>=18,fur=id===19||id===21||id===23,prince=id===22||id===23;
 const guard=id===13||id===18||id===19,rider=id===12,straw=id===0||id===1,hat=(id>=14&&id<=17)||id===6||rider||id===11,lady=[2,9].includes(id);
 const robe=[0x99904e,0x304e71,0xcb6552,0x467371,0xe99f36,0x805335,0x24634b,0xb9b19b,0x87553a,0x659a70,0xa73928,0x903f24,0xb12e20,0x76322b,0xffb51e,0x6e3884,0xc53026,0x206473,0x244a8c,0x653324,0x324d87,0x98522a,0x234699,0xb74817][id],trim=rider||hat||prince?gold:fur?0xe6bb87:ivory;
 tube([0,0,0],[0,.39,0],.211,robe,12,.154);
 tube([0,.015,0],[0,.043,0],.215,trim,12,.21);
 tube([0,.159,0],[0,.21,0],.196,leather,12,.19);
 box(.19,.159,0,.03,.055,.082,gold);
 for(const s of [-1,1])tube([.1,.385,.12*s],[.18,.24,.01*s],.026,trim,5);
 // Back details stay visible in formation and on the march.
 if(guard){
  for(const s of [-1,1]){
   for(let i=0;i<3;i++)box(s*.17,.206+i*.049,0,.042,.042,.224,fur?leather:tile);
   box(-.19,.213,.076*s,.018,.144,.019,gold);
   box(0,.282,.184*s,.177,.077,.092,tile);
   box(0,.281,.185*s,.186,.018,.098,gold)
  }
  box(-.199,.241,0,.012,.078,.077,gold)
 }else{
  tube([-.093,.359,-.125],[-.177,.19,.069],.025,trim,5);
  box(-.198,.072,0,.048,.131,.056,rider?gold:robe);
  box(-.205,.144,0,.029,.052,.132,trim);
  if(lady){
   for(const s of [-1,1])oval(-.208,.193,s*.063,.048,.044,.067,0xf7be64)
  }
 }
 if(north)tube([0,.331,0],[0,.385,0],.202,trim,10,.166);
 if(id===11||rider){
  box(.014,.098,-.198,.103,.118,.07,leather);
  box(.014,.163,-.237,.081,.018,.014,gold)
 }
 if(id===5){box(-.2,.1,0,.18,.24,.33,leather);box(-.2,.2,0,.19,.035,.34,0xc88a46)}
 flush(body,false);
 oval(0,.087,0,.246,.239,.245,hair);oval(.062,.061,0,.209,.197,.224,skin);
 for(const s of [-1,1]){
  oval(.025,.045,s*.22,.047,.054,.031,skin);
  oval(.243,.066,s*.105,.017,.048,.024,ink);
  oval(.256,.084,s*.105,.007,.01,.012,0xfff7e0);
  oval(.208,.018,s*.137,.021,.019,.035,0xef8e68);
  tube([.236,.127,.072*s],[.21,.131,.151*s],.011,hair,5);
  oval(.019,.15,s*.197,.069,.09,.043,hair);
 }
 oval(.263,.021,0,.017,.016,.025,0xf09e6a);
 tube([.255,-.018,-.034],[.255,-.018,.034],.008,ink,6);
 oval(-.01,.218,0,.235,.108,.241,hair);
 if(prince||id===14||rider||id===11||id===7){
  for(const s of [-1,1])tube([.264,-.005,0],[.23,-.05,.084*s],.021,hair,7,.009);
  oval(.158,-.096,0,.074,.071,.096,hair)
 }
 if(north){
  const color=fur?0x764026:0x233c6c;
  tube([0,.193,0],[0,.386,0],.27,guard?tile:color,12,.104);
  tube([0,.178,0],[0,.241,0],.276,fur?0xceb592:gold,12,.271);
  if(guard||prince){
   tube([0,.367,0],[0,.461,0],.085,gold,9,.021);
   tube([0,.432,0],[-.238,.385,0],.052,red,7,.024);
   box(.267,.209,0,.026,.083,.063,red)
  }
  for(const side of [-1,1]){
   box(-.076,.062,side*.215,.166,.144,.061,color);
   if(!guard)tube([-.16,.119,.176*side],[-.21,-.124,.16*side],.041,hair,6,.019)
  }
 }else if(guard){
  oval(0,.235,0,.265,.148,.265,tile);
  tube([0,.187,0],[0,.22,0],.285,gold,12);
  tube([0,.34,0],[-.105,.435,0],.06,red,7,.02);
  for(const a of [-1,1])box(-.074,.078,a*.216,.24,.123,.055,tile)
 }else if(hat){
  tube([0,.201,0],[0,.25,0],.282,ink,12,.28);
  tube([-.016,.227,0],[-.029,.41,0],.239,0x403239,10,.198);
  tube([0,.239,0],[0,.26,0],.25,leather,12);
  box(.237,.222,0,.037,.058,.052,gold);
  if(id===14){
   box(0,.404,0,.49,.048,.57,gold);
   for(let i=-3;i<=3;i++)tube([.24,.42,i*.078],[.24,.25,i*.078],.01,gold,5)
  }else if(id!==11)for(const s of [-1,1])box(-.089,.203,.315*s,.108,.044,.31,ink)
 }else if(straw){
  tube([0,.215,0],[0,.39,0],.39,0xc68b39,16,.057);
  tube([0,.208,0],[0,.227,0],.4,0xf2bc57,16,.375);
  for(let i=0;i<12;i++)tube([0,.402,0],[cos(i*pi/6)*.383,.22,sin(i*pi/6)*.383],.008,0x915323,4)
 }else{
  oval(-.107,.326,0,.109,.105,.104,hair);
  tube([-.105,.281,0],[-.105,.311,0],.107,lady?red:0x35405c,9);
  if(lady){
   oval(-.184,.092,0,.105,.137,.176,hair);
   for(const a of [-1,1])tube([-.155,.269,.081*a],[-.237,.019,.144*a],.023,red,6,.013);
   tube([-.11,.29,-.16],[-.11,.29,.16],.014,gold);for(const s of [-1,1])oval(-.11,.29,.15*s,.04,.042,.04,0xfb7291)}
  else tube([0,.197,0],[0,.24,0],.254,robe,12,.235)
 }
 flush(head,false);
 for(const s of [-1,1]){
  const arm=joint(body,0,.325,.167*s);arms.push(arm);
  tube([0,0,0],[.055,-.226,.052*s],.071,robe,8,.098);
  tube([.049,-.2,.048*s],[.055,-.23,.053*s],.1,trim,8);
  oval(.068,-.263,.055*s,.061,.064,.061,skin);
  if(bow&&s===1){
   for(const t of [-1,1]){
    tube([.08,-.18,.05],[-.07,-.18+t*.39,.05],.025,wood);
    tube([-.07,-.18+t*.39,.05],[-.17,-.18,.05],.006,ivory,4)
   }
  }else if(guard&&s===1){tube([.084,-.59,.055],[.084,.55,.055],.017,wood);tube([.084,.55,.055],[.084,.74,.055],.044,stone,5,.002)}
  if(id===0&&s===1){tube([-.2,-.21,.05],[.55,-.36,.05],.018,wood);box(.55,-.48,.05,.044,.15,.13,tile)}
  flush(arm,false);
  const leg=joint(root,0,.315,.092*s);legs.push(leg);
  tube([0,0,0],[.01,-.239,0],.078,0x52332b,8,.065);
  tube([.01,-.232,0],[.01,-.19,0],.071,ink,8);
  oval(.043,-.282,0,.113,.027,.079,0x896249);
  oval(.04,-.253,0,.112,.06,.077,ink);
  flush(leg,false)
 }
 material=0;
 return {root,body,head,arms,legs}
}

export function begin(n){seed=n;windows.length=0}
export function finish(parent,sh=true){
 for(const [x,y,z,w,h] of windows)box(x,y,z,w,h,.015,0xfac063);
 windows.length=0;
 return flush(parent,sh)
}
function horse(o,i){
 const chest=joint(o,0,.746,0),neck=joint(chest,.39,.078,0),legs=[],coat=[0x99502c,0x78412a,0xb66c39][i],mane=0x3a2524;
 oval(0,0,0,.629,.264,.256,coat);
 oval(-.4,.01,0,.298,.274,.26,coat);oval(.39,.01,0,.244,.286,.237,coat);
 for(const s of [-1,1]){
  box(-.05,.013,s*.237,.57,.225,.044,i?leather:red);
  box(-.05,.02,s*.265,.56,.026,.017,gold);
  box(.06,-.162,s*.246,.064,.24,.022,ink);
  tube([.365,.19,s*.173],[.37,-.157,.235*s],.037,leather);
  oval(.35,.018,s*.251,.054,.052,.026,gold)
 }
 oval(-.057,.244,0,.316,.08,.244,leather);
 flush(chest,false);
 const tail=joint(chest,-.62,.082,0);
 tube([0,0,0],[-.168,-.24,0],.08,mane,8,.098);tube([-.168,-.24,0],[-.216,-.578,0],.098,mane,8,.034);flush(tail,false);
 tube([0,-.02,0],[.167,.441,0],.219,coat,10,.141);
 tube([-.119,.064,0],[.062,.523,0],.112,mane,10,.073);
 oval(.241,.462,0,.224,.19,.179,coat);
 tube([.305,.421,0],[.51,.275,0],.171,coat,10,.114);
 oval(.514,.275,0,.116,.098,.122,0x4d3027);
 for(const s of [-1,1]){
  tube([.166,.579,.087*s],[.14,.78,.131*s],.062,coat,6,.01);
  oval(.307,.481,.166*s,.033,.038,.016,ink);
  oval(.318,.496,.178*s,.01,.012,.005,ivory);
  oval(.574,.297,.092*s,.023,.019,.01,ink);
  tube([.16,.564,.146*s],[.39,.282,.157*s],.023,leather);
  tube([.387,.28,.157*s],[.502,.399,.105*s],.023,gold);
  oval(.39,.282,.158*s,.037,.037,.018,gold);
  
 }
 flush(neck,false);
 for(const s of [-1,1])for(const d of [-1,1]){
  const leg=joint(o,d*.408,.73,s*.145),shin=joint(leg,.02*d,-.357,0);
  tube([0,0,0],[.02*d,-.357,0],.114,coat,9,.061);flush(leg,false);
  tube([0,0,0],[0,-.297,0],.059,coat,8,.048);
  tube([0,-.222,0],[0,-.308,0],.055,ivory);
  tube([0,-.298,0],[.02,-.369,0],.059,ink,9,.084);flush(shin,false);
  legs.push({leg,shin,s,d})
 }
 return {chest,neck,tail,legs}
}
function cart(o,loaded=true){
 box(0,.29,0,1,.17,.65,wood);
 for(let s of [-1,1]){
 box(.37,.32,s*.25,1.55,.067,.07,0x9c5d34);
 for(let j=0;j<3;j++)box(0,.46+j*.1,s*.31,1,.085,.04,0xae7443);
 for(let j=0;j<10;j++){const point=a=>[.31*cos(a),.31+.31*sin(a),s*.4];tube(point(j*pi/5),point((j+1)*pi/5),.046,wood,5);tube([0,.31,s*.4],point(j*pi/5),.022,0xbe8653,4)}
 }
 if(loaded)for(let i=-1;i<=1;i++)clump(i*.29,.74,0,.24,.25,.31,0xe8b65e);
 flush(o,false)
}

export function boat(g){
 box(0,.01,0,1.95,.14,.58,wood);
 box(0,.15,0,1.84,.08,.57,0xbb8042);
 for(const s of [-1,1]){
  tube([s*.78,.1,0],[s*1.19,.29,0],.24,0x734023,6,.05);
  box(0,.23,s*.29,1.97,.07,.045,leather)
 }
 for(let i=0;i<9;i++)tube([-.7+i*.12,.23,0],[-.58+i*.12,.23,0],.33,i%4?0xda9d4a:leather,12);
 flush(g,false);person(g,1,.62,.22,0,.84).root.rotation.y=-.65
}
export function animal(g,k){
 if(['tiger','wolf','bear','boar'].includes(k)){
  const tiger=k==='tiger',bear=k==='bear',wolf=k==='wolf';
  const fur=tiger?0xe08629:bear?0x392625:wolf?0x787b82:0x654133;
  for(const side of [-1,1]){
   for(const end of [-1,1]){
    tube([end*.24,.04,side*.123],[end*.21,.37,side*.123],bear?.085:.053,fur);
    oval(end*.24,.038,side*.123,.08,.052,.061,leather)
   }
   oval(.315,.567,side*.115,.072,.106,.064,fur);
   oval(.461,.478,side*.093,.024,.022,.021,gold);
   if(k==='boar')tube([.47,.336,side*.067],[.53,.422,side*.1],.029,ivory,6,.005)
  }
  oval(0,.338,0,.39,bear?.274:.192,bear?.236:.181,fur);
  oval(.32,.43,0,.176,.167,.161,fur);
  oval(.47,.398,0,wolf?.153:.092,.072,.085,tiger?ivory:leather);
  oval(wolf?.592:.545,.427,0,.047,.034,.047,ink);
  tube([-.32,.34,0],[-.62,.206,0],wolf?.078:.034,fur);
  if(tiger)for(let i=-2;i<3;i++)for(const side of [-1,1])
   tube([i*.102,.522-Math.abs(i)*.012,0],[i*.112,.325,side*(.195-.016*Math.abs(i))],.035,ink,5,.011);
  flush(g,false);return
 }
 const hen=k==='hen',dog=k==='dog',c=hen?ivory:dog?0xbe7543:0x875230;
 for(const s of [-1,1])for(const j of [-1,1])box(s*.134,0,j*.08,.063,.27,.075,hen?gold:leather);
 oval(0,.265,0,.29,.167,.143,c);
 oval(.226,.407,0,.14,.14,.137,c);
 for(const j of [-1,1]){
  oval(.307,.437,j*.096,.021,.02,.018,ink);
  if(!hen)tube([.22,.477,j*.078],[.16,.597,j*.097],.064,c,6,.013)
 }
 oval(.353,.381,0,.084,.055,.071,hen?gold:ink);
 if(hen)oval(.235,.549,0,.064,.064,.032,red);
 tube([-.21,.251,0],[-.4,.436,0],.074,c,6,.046);flush(g,false)
}
export {quad,box,tree,house,roof,clump,person,tube,lantern,horse,cart}
export function dispose(root){
 root.removeFromParent();
 const seen=new Set();
 root.traverse(o=>{for(const v of [o.material,o.geometry,o.shadow])if(v&&!seen.has(v)){seen.add(v);v.dispose()}})
}

// One batched line field for showers, one soft point field for snow or petals.
export function skyEffects(scene){
 const N=1600,geo=new T.BufferGeometry(),lineGeo=new T.BufferGeometry();
 const pos=new Float32Array(N*3),lines=new Float32Array(N*6);
 geo.setAttribute('position',new T.BufferAttribute(pos,3));lineGeo.setAttribute('position',new T.BufferAttribute(lines,3));
 const soft=new T.ShaderMaterial({uniforms:{radius:{value:4},tint:{value:new T.Color()}},transparent:true,depthWrite:false,
  vertexShader:'uniform float radius; varying float angle; void main(){angle=position.x+position.y;gl_PointSize=radius*(.81+.19*sin(angle));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 tint;varying float angle;void main(){vec2 p=gl_PointCoord-.5;float d=length(vec2(p.x*cos(angle)-p.y*sin(angle),(p.y*cos(angle)+p.x*sin(angle))*1.35));gl_FragColor=vec4(tint,(1.-smoothstep(.21,.51,d))*.9);}'});
 const flakes=new T.Points(geo,soft),drops=new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:0xdcefff,depthWrite:false,opacity:.49,transparent:true}));
 for(const o of [flakes,drops]){o.frustumCulled=false;o.raycast=()=>{};scene.add(o)}
 return (time,kind,x,z,r,scale=1)=>{
  const snow=kind==='snow',rain=kind==='rain',petals=kind==='petals';
  drops.visible=rain;flakes.visible=snow||petals;if(!rain&&!flakes.visible)return;
  const count=petals?225:snow?1100:N,t=time*.001;
  soft.uniforms.tint.value.setHex(petals?0xffaac5:0xffffff);soft.uniforms.radius.value=petals?7:5;
  for(let i=0;i<count;i++){
   const y=8-(i*2.359+t*(snow?1.15:rain?10.8:.78))%8;
   const u=((i*.618034)%1-.5)*2*r+(rain?y*.23:scale*(.54*Math.sin(i+t)+y*.37));
   const v=((i*.91371)%1-.5)*2*r;
   if(rain){const j=i*6;lines[j]=u;lines[j+1]=y*scale;lines[j+2]=v;
    lines[j+3]=u+.086*scale;lines[j+4]=(y+.38)*scale;lines[j+5]=v
   }else{pos[i*3]=u;pos[i*3+1]=y*scale;pos[i*3+2]=v+scale*Math.sin(t*.82+i)*.36}
  }
  const obj=rain?drops:flakes;
  obj.position.set(x,0,z);obj.geometry.setDrawRange(0,count*(rain?2:1));obj.geometry.attributes.position.needsUpdate=true
 }
}

