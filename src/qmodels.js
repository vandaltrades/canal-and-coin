import {painted,surface} from './light3d.js';
import {Part,pack,HIDDEN} from './lod.js';
import * as T from 'three';
const pi=Math.PI,{sin,cos,abs,max,min,pow,sqrt}=Math;
let seed=1120;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),r=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)],clamp=(x,a,b)=>min(b,max(a,x));
let pos=[],cols=[],tags=[],lamps=[],material=0;const color=new T.Color(),stone=0xada397,tile=0x414252,red=0xad3323,wood=0x67351e,gold=0xf3b53e,ivory=0xf5deb1;
function tri(a,b,c,col,k=1){
 const tag=material||surface(col);tags.push(tag,tag,tag);
 pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
 color.setHex(col).multiplyScalar(k);const {r,g,b:blue}=color;cols.push(r,g,blue,r,g,blue,r,g,blue)
}
export function reeds(on){material=on?10:0}
function quad(a,b,c,d,col,k){tri(a,b,c,col,k);tri(a,c,d,col,k)}
// Note how small a finished part is, so that it can be left out when it would cover less than a pixel.
let marks=[];
const mark=(from,size)=>marks.push(from,tags.length,size);
const middle=(a,b,c)=>max(min(a,b),min(max(a,b),c));
let curved=[];
const profiles=[];
const rotations=new Map();
function soften(first,x,y,z,w,h,d){curved.push(first,pos.length,x,y,z,1/(w*w),1/(h*h),1/(d*d))}
function roundNormals(geo){
 const n=geo.attributes.normal.array;
 for(let m=0;m<curved.length;m+=8){
  const end=curved[m+1],q=rotations.get(curved[m]);
  if(q){
   const inv=q.clone().invert(),v=new T.Vector3(),center=new T.Vector3(curved[m+2],curved[m+3],curved[m+4]);
   const dims=new T.Vector3(curved[m+5],curved[m+6],curved[m+7]);
   for(let i=curved[m];i<end;i+=3){
    v.fromArray(pos,i).sub(center).applyQuaternion(inv).multiply(dims).normalize().applyQuaternion(q);
    if(n[i]*v.x+n[i+1]*v.y+n[i+2]*v.z<0)v.negate();
    v.toArray(n,i)
   }
   continue
  }
  for(let i=curved[m];i<end;i+=3){
   const x=(pos[i]-curved[m+2])*curved[m+5],y=(pos[i+1]-curved[m+3])*curved[m+6],z=(pos[i+2]-curved[m+4])*curved[m+7];
   const k=(n[i]*x+n[i+1]*y+n[i+2]*z<0?-1:1)/(sqrt(x*x+y*y+z*z)||1);
   n[i]=x*k;n[i+1]=y*k;n[i+2]=z*k
  }
 }
 for(const {offset,normals} of profiles)n.set(normals,offset);
 profiles.length=0;rotations.clear();curved.length=0
}
function flush(parent,sh=true,mat=null){
 const raw=new T.BufferGeometry();raw.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 raw.computeVertexNormals();roundNormals(raw);
 // Undersides are left out of anything that stands on the ground. Limbs and animals turn over, so they keep theirs.
 const geo=pack(raw.attributes.position.array,raw.attributes.normal.array,cols,tags,marks,!sh);
 geo.userData.lamps=lamps;lamps=[];
 const obj=new Part(geo,mat||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 if(!mat)obj.material.onBeforeCompile=painted;
 parent.add(obj);obj.castShadow=sh;obj.receiveShadow=true;pos=[];cols=[];tags=[];marks=[];return obj
}
export function paving(x,z,col){material=8;box(x,-.35,z,1,.365,1,col);material=0}
export function ground(x,y,z,w,h,d,col){material=5;box(x,y,z,w,h,d,col);material=0}
function box(x,y,z,w,h,d,col){
 const inherited=material,from=tags.length;
 if(!material&&h>max(w,d)*1.4&&surface(col)===2)material=21;
 const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
 const l=[a,y,c],m=[b,y,c],n=[b,y,e],o=[a,y,e],L=[a,t,c],M=[b,t,c],N=[b,t,e],O=[a,t,e];
 quad(L,O,N,M,col);quad(o,n,N,O,col,.92);quad(m,l,L,M,col,.93);quad(l,o,O,L,col);quad(n,m,M,N,col);mark(from,middle(w,h,d));
 const under=tags.length;quad(l,m,n,o,col,.6);mark(under,HIDDEN);material=inherited
}
function tube(a,b,R,col,n=7,R2=R){
 const from=tags.length;
 if(material===6&&R>.12)n=max(20,n);
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize(),u=new T.Vector3(0,0,1);
 if(abs(v.z)>.93)u.set(1,0,0);u.cross(v).normalize();const w=v.clone().cross(u);
 let p,q;for(let i=0;i<=n;i++){const t=i*2*pi/n,f=u.clone().multiplyScalar(cos(t)).addScaledVector(w,sin(t)),m=A.clone().addScaledVector(f,R).toArray(),l=B.clone().addScaledVector(f,R2).toArray();if(i){quad(p,m,l,q,col);tri(b,q,l,col)}p=m;q=l}
 mark(from,2*max(R,R2))
}
const gem=new T.IcosahedronGeometry(1,0).attributes.position;
function clump(x,y,z,a,b,d,col,noise=.09){
 if(max(a,b,d)>.118&&max(a,b,d)<.34&&noise<.15&&material===6){oval(x,y,z,a,b,d,col);return}
 const start=pos.length,from=tags.length;let arr=[];for(let i=0;i<gem.count;i++){arr.push([x+gem.getX(i)*a,y+gem.getY(i)*b,z+gem.getZ(i)*d]);if(arr.length===3){tri(...arr,col,r(1-noise*.35,1+noise*.35));arr=[]}}
 mark(from,2*middle(a,b,d));soften(start,x,y,z,a,b,d)
}
const windows=[];
function lantern(x,y,z,size=.14){
 lamps.push([x,y,z]);
 oval(x,y,z,size*1.035,size*1.364,size*1.035,0xff3514);
 for(const t of [-1,1]){
  const a=y+t*size*1.22;
  tube([x,a-size*.093,z],[x,a+size*.093,z],size*.63,gold,10);
  tube([x,a,z],[x,a+t*size*.263,z],size*.49,wood,10);
  tube([x,y+t*size*.733,z],[x,y+t*size*.794,z],size*.901,0xe8a438,12)
 }
 tube([x,y-1.41*size,z],[x,y-2.37*size,z],size*.082,gold,6,size*.179)
}
function roof(x,y,z,w,d,h,imperial=false,hue=null){
 const thatch=hue===0xaf8745||hue===0x99683e||hue===0xc6792e;
 const c=hue??(imperial?0xd48b20:tile),edge=imperial?0xffcf56:0x989190;
 const P=(side,u,v)=>{const xlen=w/2*(1-v)+w*.27*v,zlen=d/2*(1-v),t=y+h*(.22*v+.78*v*v+.315*pow(abs(u),5)*(1-v));
 return [x+(side<2?u:side===2?1:-1)*xlen,t,z+(side<2?(side?1:-1):u)*zlen]};
 for(let side=0;side<4;side++){
 const n=Math.ceil((side<2?w:d)*5.5),rows=side<2?7:5;
 for(let i=0;i<n;i++){
 const u=i*2/n-1,U=(i+1)*2/n-1;
 const k=i%2?.94:1.035;
 for(let j=0;j<rows;j++){
  const v=j/rows,V=(j+1)/rows;
  const a=P(side,u,v),b=P(side,U,v),m=P(side,u,V),p=P(side,U,V);
  const lift=q=>[q[0],q[1]+.028,q[2]];
  const fire=.969+.088*sin(31*i+27*j+x*.43);
  material=thatch?22:1;quad(lift(a),lift(b),p,m,c,fire*k*(.76+.31*v));material=0;
  quad(a,b,lift(b),lift(a),imperial?0x97471a:0x292936);
  const ribs=tags.length;
  if(side>=2&&!thatch&&i>0){
   const radius=.022*(1-v);
   const crest=q=>[q[0],q[1]+.046,q[2]];
   quad([a[0],a[1]+.019,a[2]-radius],crest(a),crest(m),[m[0],m[1],m[2]-radius*.72],imperial?0xe6ad42:0x727381,fire);
   quad(crest(a),[a[0],a[1]+.019,a[2]+radius],[m[0],m[1],m[2]+radius*.72],crest(m),imperial?0xb77319:0x474454,fire)
  }
  if(side<2&&!thatch){
   const offset=q=>[q[0]+.027,q[1],q[2]];
   const ridge=q=>[q[0],q[1]+.058,q[2]];
   quad(offset(a),ridge(a),ridge(m),offset(m),imperial?0xffbf47:0x777683,fire*(.7+.42*v));
   quad([a[0]-.027,a[1],a[2]],ridge(a),ridge(m),[m[0]-.027,m[1],m[2]],imperial?0xc77919:0x4b4c5a,fire*(.77+.35*v))
  }
  if(tags.length>ribs)mark(ribs,.032)
 }
 const a=P(side,u,0),b=P(side,U,0);
 if(thatch){
  for(let t=0;t<4;t++){
   const f=t*.25,tx=a[0]*(1-f)+b[0]*f,tz=a[2]*(1-f)+b[2]*f;
   const height=.056+.049*cos(t+i*313),ty=a[1]*(1-f)+b[1]*f;
   const ox=side<2?.026:0,oz=side<2?0:.026;
   tri([tx-ox,ty,tz-oz],[tx+ox,ty,tz+oz],[tx+(side===2?.047:side===3?-.047:0),ty-height,tz+(side===1?.047:side===0?-.047:0)],0xd09b4a)
  }
 }
 if(side===1&&!thatch){
  tube(a,[a[0],a[1],a[2]+.063],.048,imperial?0xdc8517:0x505065,7);
  tube([a[0],a[1],a[2]+.062],[a[0],a[1],a[2]+.072],.024,imperial?gold:0xb0a9a2,6)
 }
 quad(a,b,[b[0],b[1]-.1,b[2]],[a[0],a[1]-.1,a[2]],edge);
 }
 if(side<2)for(const t of [-1,1]){
 for(let j=0;j<6;j++){
  const A=P(side,t,j/6),B=P(side,t,(j+1)/6);
  A[1]+=.041;B[1]+=.041;tube(A,B,.052,edge,7)
 }
 const [a,b,e]=P(side,t,0),tip=[a+t*.111,b+.094,e];
 tube([a,b,e],tip,.071,edge,7,.047);
 tube(tip,[a+t*.142,b+.236,e],.05,edge,7,.008);
 if(imperial)for(let j=1;j<=3;j++){
  const pt=P(side,t,j*.105);
  tube(pt,[pt[0]+t*.043,pt[1]+.158,pt[2]],.054,gold,6,.029)
 }
 }
 }
 tube([x-w*.3,y+h+.064,z],[x+w*.3,y+h+.064,z],.087,edge,10);
 for(const j of [-1,1]){
  const X=x+w*.298*j;
  tube([X,y+h,z],[X+.074*j,y+h+.205,z],.085,edge,8,.038);
  tube([X+.074*j,y+h+.205,z],[X-.032*j,y+h+.29,z],.042,edge,6,.005)
 }
 box(x,y-.12,z,w*.92,.12,d*.88,wood);
 for(const s of [-1,1]){
  box(x,y-.092,z+s*d*.447,w*.923,.056,.058,imperial?0x1e695c:0x52281b);
  box(x,y-.046,z+s*d*.454,w*.923,.018,.037,imperial?gold:0xd99a51)
 }
}
function house(x,y,z,w,d,h,royal=false,levels=1,hue=null){
 box(x,y,z,w+.2,.19,d+.2,stone);
 box(x,y+.144,z,w+.254,.045,d+.247,0xb6aba0);y+=.19;
 for(let l=0;l<levels;l++){
 const f=z+d/2,back=z-d/2;
 box(x,y,z,w,h,d,royal?0x973023:pick([0xefe0c9,0xeac8a3,0xe6b582]));
 box(x,y+h-.14,z,w+.26,.13,d+.22,red);
 box(x,y+h*.62,f+.084,w,.034,.034,wood);
 box(x,y+.095,f+.085,w,.12,.12,0x74402c);
 for(const side of [-1,1]){
  const X=x+side*(w*.5+.012);
  box(X,y+h*.52,z,.055,.057,d,royal?red:wood);
  for(let j=-1;j<=1;j++){
   box(X,y,z+d*j*.42,.075,h,.066,royal?red:wood);
   if(!j)continue;
   box(X,y+.272,z+d*j*.205,.052,h*.47,d*.24,wood);
   for(let r=1;r<3;r++)box(X+side*.057,y+.32+h*.112*r,z+d*j*.205,.028,.022,d*.235,0x53271c);
   for(let i=-1;i<=1;i++)box(X+side*.031,y+.321,z+d*j*.205+i*d*.069,.027,h*.338,d*.048,0xfac063)
  }
 }
 for(let a=-w*.46;a<w*.49;a+=.24){
  box(x+a,y+h-.095,f+.15,.09,.09,.27,royal?gold:0x674431);
  box(x+a,y+h-.081,f+.29,.067,.051,.024,royal?0x249686:0xcf9e60)
 }
 const n=max(3,Math.round(w/.81));
 for(let i=0;i<=n;i++){
 const a=x-w/2+i*w/n;
 // Continue the frame around the back so a camera orbit reveals real joinery.
 box(a,y,back-.024,.081,h,.092,royal?red:wood);
 tube([a,y,f+.03],[a,y+h,f+.03],.062,royal?red:wood,9);
 box(a,y,f+.03,.159,.107,.163,stone);
 for(let t=0;t<3;t++)box(a,y+h-.248+t*.069,f+.086,.122+t*.109,.061,.137+t*.074,t===1?0x2b665d:royal?gold:red);
 if(i===n)break;
 const m=a+w/n/2;
 const panel=w/n;
 box(m,y+.131,back-.048,panel*.92,.081,.038,wood);
 if(panel>.391){
  box(m,y+h*.42,back-.027,panel*.62,h*.331,.071,wood);
  for(const d of [-1,0,1])box(m+d*panel*.18,y+h*.47,back-.072,panel*.135,h*.217,.024,0xfac063);
  box(m,y+h*.566,back-.092,panel*.608,.028,.04,wood)
 }
 if(l>0){
  box(m,y+.021,f+.19,panel,.083,.46,0x6c3723);
  for(let j=-1;j<=1;j++)box(m+panel*.32*j,y+.089,f+.387,.035,.283,.035,red);
  box(m,y+.32,f+.387,panel,.057,.064,royal?gold:wood)
 }
 if(l===0)lamps.push([m,y+.5,f+.36,46]);
 box(m,y+.12,f+.015,w/n*.8,h*.74,.055,wood);
 box(m,y+h*.78,f+.065,panel*.86,.047,.09,0x38251c);
 box(m,y+h*.82,f+.091,panel*.847,.025,.049,royal?gold:0xbb8042);
 for(const s of [-1,1]){
  const px=m+s*panel*.181;
  box(px,y+h*.132,f+.061,panel*.311,h*.17,.023,royal?0x982a1e:0x9c502d);
  box(px,y+h*.154,f+.076,panel*.254,h*.129,.014,royal?0x742219:0x63321d);
  box(px,y+h*.673,f+.077,.026,h*.08,.022,wood)
 }
 for(const high of [.39,.56,.743])box(m,y+h*high,f+.086,w/n*.795,.023,.031,0x51271c);
 for(const dir of [-1,1])box(m+dir*w/n*.174,y+.19,f+.061,.027,h*.15,.036,0xbd783a);
 for(let j=-1;j<2;j++)windows.push([m+j*w/n*.21,y+h*.37,f+.052,w/n*.15,h*.38])
 }
 if(royal||rand()<.35)for(let k of [-1,1])lantern(x+k*w*.42,y+h*.68,f+.25);
 roof(x,y+h,z,w+.92,d+.85,h*.66,royal,hue);
 y+=h*1.46;w*=.81;d*=.82;h*=.92
 }
}
// Small clusters use a continuous surface with a broken fringe of individual
// leaves. Branches, petals and needles all share the parent terrain batch.
const crownMesh=new T.IcosahedronGeometry(1,1).attributes.position;
function bough(x,y,z,R,col,tip,amount=32){
 material=7;
 const start=pos.length,mesh=amount>11?crownMesh:gem;
 // Vary the outline continuously across shared vertices, then light it
 // with a smooth canopy normal and a height gradient instead of face bands.
 const phase=(x*.715+z*1.312)*3;
 function point(j){
  const a=mesh.getX(j),b=mesh.getY(j),c=mesh.getZ(j);
  const swell=R*(.97+.071*sin(a*4+c*3+phase)*cos(b*4-phase));
  return [x+swell*a,y+swell*b*.816,z+swell*c]
 }
 for(let i=0;i<mesh.count;i+=3){
  tri(point(i),point(i+1),point(i+2),col);
  for(let k=0;k<3;k++){
   const f=.89+.31*mesh.getY(i+k);
   const offset=cols.length-9+k*3;
   for(let j=0;j<3;j++)cols[offset+j]*=f
  }
 }
 soften(start,x,y,z,R,R*.816,R);
 for(let i=0;i<amount;i++){
  const from=tags.length,a=i*2.399+r(-.16,.16),v=r(-.81,.98),s=sqrt(1-v*v),q=r(.94,1.11);
  const X=x+cos(a)*s*R*q,Y=y+R*v*.788,Z=z+sin(a)*s*R*q;
  const w=R*r(.106,.227),c=i%4===0||v>.66?tip:col;
  const dx=cos(a)*w,dz=sin(a)*w;
  const leaf=(len,side,h)=>[X+dx*len-dz*side,Y+w*h,Z+dz*len+dx*side];
  const base=leaf(-.67,0,.02);
  quad(base,leaf(.02,.585,.39),leaf(1,.25,-.27),leaf(.35,-.29,.11),c,r(.89,1.18));
  if(amount>=30)quad(base,leaf(.17,-.09,.42),leaf(.82,-.98,-.38),leaf(-.15,-.77,.14),i%2?tip:col,.91);
  // the crown thins out leaf by leaf with distance
  mark(from,w*(i%2?.4:.9))
 }
 material=0
}
export function conifer(x,y,z,h,frost=false,small=false){
 tube([x,y,z],[x,y+h*.99,z],.056*h,0x583624,6,.012*h);
 material=7;
 const phase=rand()*6;
 for(let j=0;j<(small?3:6);j++){
  const v=j/(small?3:6),radius=(.355-.258*v)*h;
  const top=y+h*(.56+v*.62),low=y+h*(.17+v*.83);
  const n=small?8:17;
  for(let i=0;i<n;i++){
   const a=phase+i*2*pi/n+j*.92,b=a+pi/n;
   const u=radius*r(.75,1.16),Y=low+r(-.042,.05)*h;
   const point=(angle,len,H)=>[x+len*cos(angle),H,z+len*sin(angle)];
   const P=[x,top,z],A=point(a-pi/n,.54*u,Y+.052*h),B=point(a,u,Y),C=point(b,.54*u,Y+.052*h);
   const c=pick([0x1e5141,0x295d46,0x426d4b,0x2d6248]);
   if(small){
    const start=pos.length,J=point(a,.61*u,Y+.115*h);
    quad(P,A,J,C,c);
    quad(A,B,point(a+.23,.76*u,Y+.041*h),J,c,.94);
    tri(J,point(b,.864*u,Y+.065*h),C,0x557744);
    soften(start,x,low-.12*h,z,radius,.38*h,radius)
   }
   if(!small){
    const D=point(a,.45*u,Y+.14*h),E=point(b,.91*u,Y+.092*h);
    // Downward sweeping sprays with curled tips and shorter side shoots.
    const J=point(a,.68*u,Y+.094*h),base=pos.length;
    quad(P,A,J,C,c);
    quad(A,point(a-.11,.83*u,Y+.012*h),B,J,c,.93);
    quad(J,B,point(a+.142,.82*u,Y+.024*h),C,c);
    soften(base,x,low-.14*h,z,radius,.43*h,radius);
    for(const sign of [-1,1]){
     const needle=point(a+sign*.238,.872*u,Y+.021*h);
     tri(D,needle,J,j%2?0x38583f:0x48704b)
    }
    if(frost){
     const cap=pick([0xe2e9f5,0xf8f7ee,0xf2f6fb]);
     const ridge=point(a,u*.69,Y+.127*h);
     quad([x,top+h*.012,z],point(a-.156,.517*u,Y+.115*h),ridge,point(a+.156,.518*u,Y+.118*h),cap);
     quad(ridge,point(a-.115,.793*u,Y+.082*h),point(a,.939*u,Y+.041*h),point(a+.107,.778*u,Y+.068*h),cap)
    }else tri(D,E,point(b-.16,.94*u,Y+.054*h),0x66864c)
   }
  }
 }
 material=0
}
function tree(x,y,z,h,kind=0){
 if(kind===2)return conifer(x,y,z,h,true);
 const base=[x,y,z],fork=[x+.055*h,y+.39*h,z-.031*h];
 tube(base,fork,.087*h,0x59351e,8,.056*h);
 const pal=kind===4?[0x94351f,0xdc6522,0xee9820,0xffca42]:kind===1?[0xa83e58,0xe06b87,0xffabc2,0xffdae0]:kind===3?[0x3f6322,0x689223,0x9cbb3a,0xc5da52]:[0x284928,0x48792c,0x71972c,0xa4bc46];
 for(let j=0;j<4;j++){
  const a=j*1.57+.38;
  tube([x+.17*h*cos(a),y+.008,z+.17*h*sin(a)],[x,y+.19*h,z],h*.017,0x5c361e,5,h*.046)
 }
 for(let j=0;j<10;j++){
  const a=j*2.4,q=j<6?.34:j<9?.205:.044;
  const X=x+h*q*cos(a),Z=z+h*q*sin(a),Y=y+h*(j<6?r(.52,.775):j<9?r(.76,.91):.99);
  const bend=[X*.61+x*.39,Y-.14*h,Z*.61+z*.39];
  tube(fork,bend,h*.037,0x593d2b,5,h*.024);
  tube(bend,[X,Y,Z],h*.024,0x65412a,5,.009*h);
  const radius=h*r(.183,.267);
  bough(X,Y,Z,radius,pal[j<6?1:2],pal[j<6?2:3],31);
  if(kind===3&&j<8){
   for(let k=0;k<10;k++){
    const u=X+h*r(-.15,.15),v=Z+h*r(-.16,.16),drop=min(Y-y-.09*h,h*r(.29,.69));
    const side=cos(a)*.135*h,dir=sin(a)*.135*h;
    for(let m=0;m<5;m++){
     const t=m*.2,T=t+.24,w=h*(.036-.023*t);
     const pt=(f,off)=>[u+side*sin(2*f)+off,Y-f*drop,v+dir*sin(2*f)+off*.47];
     quad(pt(t,-w),pt(t,w),pt(T,w*.49),pt(T,-w*.49),pal[1+(k+m)%3])
    }
   }
  }else{
   for(let k=0;k<3;k++){
    const u=X+h*r(-.155,.155),v=Z+h*r(-.16,.16);
    bough(u,Y+h*r(-.09,.12),v,h*r(.063,.119),pick(pal),pal[3],11)
   }
  }
 }
}
export function sapling(x,y,z,h,pink=false){
 tube([x,y,z],[x,y+h*.7,z],.062*h,wood,5,.023*h);
 for(let i=0;i<4;i++){
  const a=i*2.39;
  bough(x+h*.203*cos(a),y+h*(.51+i*.118),z+h*.203*sin(a),h*.28,pink?0xe48391:i%2?0x376635:0x548138,pink?0xffc6d2:0x9cb447,12)
 }
}
const ink=0x2b1d20,skin=0xffbd83,hair=0x342429,leather=0x733a23;
function joint(o,x,y,z){const p=new T.Group();o.add(p);p.position.set(x,y,z);return p}
function oval(x,y,z,w,h,d,c){
 const from=tags.length,start=pos.length,R=max(w,h,d),cols=R>.176?14:R>.068?10:6,rows=cols/2;
 const pt=(i,j)=>{const a=i*2*pi/cols,b=j*pi/rows;return [x+w*sin(b)*cos(a),y+h*cos(b),z+d*sin(b)*sin(a)]};
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const a=pt(i,j),b=pt(i+1,j+1);
  if(j)tri(a,pt(i+1,j),b,c);
  if(j<rows-1)tri(a,b,pt(i,j+1),c)
 }
 mark(from,2*middle(w,h,d));soften(start,x,y,z,w,h,d)
}
function person(o,id,x,y,z,h,bow=false){
 material=6;
 const root=joint(o,x,y,z),body=joint(root,0,.28,0),head=joint(body,0,.48,0),arms=[],legs=[];
 head.scale.setScalar(.915);head.position.y-=.014;
 root.scale.setScalar(h/1.23);
 const north=id>=18,fur=id===19||id===21||id===23,prince=id===22||id===23;
 const guard=id===13||id===18||id===19,rider=id===12,straw=id===0||id===1,hat=(id>=14&&id<=17)||id===6||rider||id===11,lady=[2,9].includes(id);
 const robe=[0x99904e,0x304e71,0xcb6552,0x467371,0xe99f36,0x805335,0x24634b,0xb9b19b,0x87553a,0x659a70,0xa73928,0x903f24,0xb12e20,0x76322b,0xffb51e,0x6e3884,0xc53026,0x206473,0x244a8c,0x653324,0x324d87,0x98522a,0x234699,0xb74817][id],trim=rider||hat||prince?gold:fur?0xe6bb87:ivory;
 // Tailor each flared hem around the moving legs. The top ring fits the belt.
 const pleat=(i,y)=>{
  const a=2*pi*i/36,R=.19+(.17-y)*(lady?.38:.235)+.011*cos(a*12)*(1-y/.17);
  return [R*cos(a),y+.008*sin(a*6)*(1-y/.17),R*sin(a)]
 };
 for(let i=0;i<36;i++){
  const base=lady?-.05:0;
  for(const [a,b,c] of [[base,base+.022,trim],[base+.022,.17,robe]]){
   quad(pleat(i,a),pleat(i,b),pleat(i+1,b),pleat(i+1,a),c,.89+.135*sin(i*2*pi/3))
  }
 }
 tube([0,.163,0],[0,.337,0],.184,robe,16,.178);
 tube([0,.337,0],[0,.398,0],.178,robe,14,.097);
 tube([0,.38,0],[0,.409,0],.121,trim,14,.108);
 for(const side of [-1,1]){
  tube([.053,.389,side*.122],[.19,.286,.018*side],.021,trim,6,.016);
  tube([-.044,.412,.109*side],[-.147,.341,.055*side],.016,trim,6)
 }
 tube([.166,.31,.068],[.189,.209,-.064],.018,trim,6);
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
  box(-.199,.241,0,.012,.078,.077,gold);
  for(const side of [-1,1])for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)box(side*.197,.222+i*.043,.064*j,.014,.014,.017,gold)
 }else{
  tube([-.093,.359,-.125],[-.177,.19,.069],.025,trim,5);
  box(-.198,.072,0,.048,.131,.056,rider?gold:robe);
  box(-.205,.144,0,.029,.052,.132,trim);
  if(lady){
   for(const s of [-1,1])oval(-.208,.193,s*.063,.048,.044,.067,0xf7be64)
  }
 }
 if(hat||guard||prince){
  for(let i=0;i<10;i++){
   const a=i*pi/5;
   tube([.19*cos(a),.176,.19*sin(a)],[.2*cos(a),.177,.2*sin(a)],.015,gold,5)
  }
  tube([.037,.18,.196],[.061,.036,.231],.011,gold,6);
  oval(.061,.036,.231,.027,.035,.021,0x3f9378)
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
  oval(.241,.066,s*.105,.023,.05,.032,ink);
  oval(.26,.084,s*.105,.009,.012,.012,0xfff7e0);
  oval(.259,.048,s*.112,.005,.009,.011,0xae6440);
  oval(.208,.018,s*.137,.021,.019,.035,0xef8e68);
  tube([.236,.127,.072*s],[.21,.131,.151*s],.011,hair,5);
  oval(.019,.15,s*.197,.069,.09,.043,hair);
  oval(.135,.146,s*.174,.047,.083,.028,hair);
  if(lady){
   tube([.016,.023,.229*s],[.014,-.05,.237*s],.008,gold,5);
   oval(.014,-.051,.237*s,.02,.03,.019,0x4cb9b2)
  }
 }
 oval(.263,.021,0,.017,.016,.025,0xf09e6a);
 tube([.255,-.018,-.034],[.255,-.018,.034],.008,ink,6);
 oval(-.01,.218,0,.235,.108,.241,hair);
 if(!guard&&!hat&&!north){
  for(let i=-2;i<=2;i++)oval(.149,.219-.017*i*i,.066*i,.071,.045,.043,hair);
  for(const side of [-1,1])tube([-.155,.216,.144*side],[-.223,.02,.109*side],.033,0x4a3030,7,.012)
 }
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
  for(let i=0;i<8;i++){
   const a=i*pi/4;
   tube([0,.384,0],[.247*cos(a),.272,.247*sin(a)],.013,0x85818a,5);
   oval(.271*cos(a),.229,.271*sin(a),.014,.016,.014,gold)
  }
  tube([0,.361,0],[0,.408,0],.055,gold,7,.037);
  for(let m=-1;m<=1;m++)tube([0,.4,0],[-.182,.47+m*.034,m*.026],.038,red,7,.009);
  for(const a of [-1,1])box(-.074,.078,a*.216,.24,.123,.055,tile)
 }else if(hat){
  tube([0,.201,0],[0,.25,0],.282,ink,12,.28);
  tube([-.016,.227,0],[-.029,.41,0],.239,0x403239,10,.198);
  tube([0,.239,0],[0,.26,0],.25,leather,12);
  box(.237,.222,0,.037,.058,.052,gold);
  tube([-.025,.394,0],[-.026,.405,0],.206,trim,18);
  for(let i=0;i<6;i++){
   const a=i*pi/3;
   tube([-.01+.237*cos(a),.252,.237*sin(a)],[-.028+.199*cos(a),.394,.199*sin(a)],.009,0x725044,5)
  }
  oval(.26,.25,0,.018,.023,.023,0x4ca18a);
  if(id===14){
   box(0,.404,0,.49,.048,.57,gold);
   for(let i=-3;i<=3;i++)tube([.24,.42,i*.078],[.24,.25,i*.078],.01,gold,5)
  }else if(rider)for(const s of [-1,1]){
   // The merchant's cap has two soft tails that hang down the back.
   tube([-.2,.262,.07*s],[-.292,.12,.098*s],.043,ink,7,.05);
   tube([-.292,.12,.098*s],[-.3,-.075,.128*s],.05,0x403239,7,.033)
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
  oval(0,-.026,.014*s,.087,.083,.091,robe);
  tube([.006,-.044,.016*s],[.055,-.226,.052*s],.085,robe,12,.104);
  tube([.039,-.16,.041*s],[.044,-.178,.046*s],.102,trim,12,.103);
  if(guard){
   for(let j=0;j<3;j++)tube([.014,-.02-j*.045,.025*s],[.022,-.053-j*.045,.031*s],.102,tile,10,.11);
   box(.02,-.117,.139*s,.036,.093,.021,gold)
  }
  tube([.049,-.2,.048*s],[.055,-.23,.053*s],.1,trim,8);
  oval(.068,-.263,.055*s,.061,.064,.061,skin);
  if(bow&&s===1){
   for(const t of [-1,1]){
    tube([.08,-.18,.05],[-.07,-.18+t*.39,.05],.025,wood);
    tube([-.07,-.18+t*.39,.05],[-.17,-.18,.05],.006,ivory,4)
   }
  }else if(guard&&s===1){tube([.084,-.59,.055],[.084,.55,.055],.017,wood);tube([.084,.55,.055],[.084,.74,.055],.044,stone,5,.002)}
  if(guard&&s===1&&!bow)for(let j=-1;j<=1;j++)tube([.083,.539,.055],[.018,.406,.055+.031*j],.019,red,5,.009);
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
// Project and smooth the surface along the anatomical axis, including
// tapered sections of the neck, muzzle, fetlocks and tail.
function muscle(a,b,width,depth,c){
 const A=new T.Vector3(...a),B=new T.Vector3(...b);
 const axis=B.clone().sub(A),len=axis.length(),centre=A.lerp(B,.5);
 const first=pos.length;
 oval(0,0,0,width,len*.62,depth,c);
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
 const point=new T.Vector3();
 for(let j=first;j<pos.length;j+=3)point.fromArray(pos,j).applyQuaternion(q).add(centre).toArray(pos,j);
 // Keep the smooth ellipsoid normals in the same rotated frame.
 const entry=curved.length-8;
 curved[entry+2]=centre.x;curved[entry+3]=centre.y;curved[entry+4]=centre.z;
 rotations.set(first,q)
}
// All quadrupeds face +X. Elbow/stifle, carpus/hock and foot have
// independent pivots so that the sole stays level throughout support.
function limbs(parent,k,height,length,track,thick,coat,foot){
 const legs=[],horse=k==='horse',deer=k==='deer',bear=k==='bear';
 const split=['ox','deer','sheep','boar'].includes(k);
 const radius=horse?.054:bear?.046:Math.min(.035,height*.087);
 const reach=height*(horse?.226:bear?.235:k==='ox'?.259:.317);
 const A=.315*height,C=.375*height;
 // Allow full extension at the ends of stance, with extra bend behind.
 const span=Math.hypot(height-radius,reach);
 material=11;
 for(const side of [-1,1])for(const end of [-1,1]){
  const front=end>0,B=span+height*(front?.016:.052)-A-C;
  const hip=joint(parent,end*length,height,side*track);
  const knee=joint(hip,0,-A,0),hock=joint(knee,0,-B,0),paw=joint(hock,0,-C,0);
  const broad=thick*(deer?.34:front?.433:.526),narrow=thick*(deer?.132:horse?.153:split?.176:.235);
  muscle([0,A*.36,0],[0,-A,0],broad,broad*.82,coat);
  oval(0,-A,0,broad*.64,broad*.63,broad*.58,coat);
  flush(hip,false);
  tube([0,0,0],[0,-B,0],broad*.55,coat,12,narrow*.87);
  muscle([0,0,0],[0,-B*.8,0],broad*.59,broad*.52,coat);
  oval(0,-B,0,narrow*1.33,narrow*1.44,narrow*1.17,coat);
  flush(knee,false);
  tube([0,0,0],[-radius*.38,-C+radius,0],narrow,coat,12,narrow*.81);
  oval(-radius*.38,-C+radius,0,narrow*1.2,narrow*1.45,narrow*1.14,coat);
  tube([-radius*.38,-C+radius,0],[0,-C,0],narrow*.86,horse&&side===end?ivory:coat,10,narrow);
  flush(hock,false);
  material=0;
  if(horse||split){
   for(const j of horse?[0]:[-1,1]){
    const z=j*radius*.52;
    tube([radius*.26,radius*.62,z],[radius*.26,-radius,z],radius*(horse?.92:.51),foot,12,radius*(horse?1.21:.635))
   }
  }else{
   oval(0,0,0,radius*1.62,radius,radius*1.38,foot);
   for(let j=-1;j<=1;j++)oval(radius*(1.38-.16*j*j),-.28*radius,.75*j*radius,.82*radius,.72*radius,.6*radius,foot)
  }
  flush(paw,false);material=11;
  legs.push({hip,knee,hock,paw,side,end,A,B,C,radius,height,reach})
 }
 material=0;
 stepLimbs(legs,0,0);
 return legs
}
export function travelPhase(rig,distance,trot=false){
 return distance*pi*(trot?.52:.62)/rig.legs[0].reach
}
export function stepLimbs(legs,phase,motion,trot=false){
 const duty=trot?.52:.62;
 for(const {hip,knee,hock,paw,side,end,A,B,C,radius,height,reach} of legs){
  const cycle=phase/(2*pi)+(side<0?.5:0)+(end<0?(trot?.5:.25):0);
  const t=cycle-Math.floor(cycle),u=max(0,(t-duty)/(1-duty));
  // Match the backward velocity at both ends of the recovery arc.
  const sweep=t<duty?1-2*t/duty:2*u*u*(3-2*u)-1-2*(1-duty)/duty*u*(1-u)*(1-2*u);
  const rise=motion*sin(pi*u)**2,x=reach*motion*sweep;
  const ankle=x/height*.97+(end>0?-.107-.74*rise:.231+.37*rise);
  const X=x-C*sin(ankle),Y=height-radius-height*(trot?.205:.157)*rise-C*cos(ankle);
  const bend=end*Math.acos(clamp((X*X+Y*Y-A*A-B*B)/(2*A*B),-1,1));
  hip.rotation.z=Math.atan2(X,Y)-Math.atan2(B*sin(bend),A+B*cos(bend));
  knee.rotation.z=bend;
  hock.rotation.z=ankle-hip.rotation.z-bend;
  paw.rotation.z=-ankle+rise*(u-.67)*1.28
 }
}

export function seatRider(a){
 a.root.position.set(-.07,.759,0);
 for(const leg of a.legs)leg.visible=false;
 for(const s of [-1,1]){
  muscle([0,.317,s*.085],[.148,.187,s*.277],.089,.074,0x463732);
  muscle([.148,.193,s*.277],[.081,.006,s*.298],.059,.053,ink);
  oval(.118,.008,s*.298,.096,.045,.056,ink);
  tube([-.035,.235,.255*s],[.097,-.035,.354*s],.013,leather);
  box(.123,-.036,s*.299,.096,.017,.127,gold)
 }
 flush(a.root,false);
 a.arms[0].rotation.z=1.12
}

function horse(o,i,draft=false){
 material=18;
 const chest=joint(o,0,.746,0),neck=joint(chest,.39,.078,0),coat=[0x99502c,0x78412a,0xb66c39][i],mane=0x3a2524;
 pelt([[-.696,.017,.012,.008],[-.637,.017,.192,.18],[-.486,.017,.272,.255],
  [-.323,.009,.263,.239],[-.129,-.026,.263,.224],[.124,-.023,.282,.249],
  [.328,.011,.296,.241],[.526,.027,.243,.19],[.635,.049,.102,.096],[.65,.052,.008,.006]],coat);
 material=0;
 for(const s of [-1,1]){
  if(!draft)box(-.05,.013,s*.237,.57,.225,.044,i?leather:red);
  if(!draft)box(-.05,.02,s*.265,.56,.026,.017,gold);
  else{
   tube([.06,-.07,s*.246],[.06,.23,s*.209],.034,leather);
   tube([.06,.23,s*.209],[.06,.315,s*.257],.019,leather);
   oval(.06,.315,s*.257,.031,.032,.028,gold)
  }
  box(.06,-.162,s*.246,.064,.24,.022,ink);
  tube([.365,.19,s*.173],[.37,-.157,.235*s],.037,leather);
  oval(.35,.018,s*.251,.054,.052,.026,gold)
 }
 if(!draft)oval(-.057,.244,0,.316,.08,.244,leather);
 flush(chest,false);
 material=18;
 const tail=joint(chest,-.62,.082,0);
 muscle([0,0,0],[-.173,-.31,0],.081,.079,mane);
 muscle([-.142,-.206,0],[-.236,-.593,0],.069,.061,mane);flush(tail,false);
 muscle([-.029,-.122,0],[.158,.493,0],.194,.187,coat);
 muscle([.119,.197,0],[.212,.503,0],.143,.135,coat);
 muscle([-.13,.079,0],[.078,.541,0],.088,.104,mane);
 oval(.241,.462,0,.209,.173,.161,coat);
 muscle([.276,.466,0],[.536,.268,0],.126,.117,coat);
 material=0;
 oval(.514,.275,0,.116,.098,.122,0x4d3027);
 for(const s of [-1,1]){
  muscle([.166,.557,.087*s],[.14,.738,.131*s],.042,.036,coat);
  oval(.307,.481,.166*s,.033,.038,.016,ink);
  oval(.318,.496,.178*s,.01,.012,.005,ivory);
  oval(.574,.297,.092*s,.023,.019,.01,ink);
  tube([.16,.564,.146*s],[.39,.282,.157*s],.023,leather);
  tube([.387,.28,.157*s],[.502,.399,.105*s],.023,gold);
  oval(.39,.282,.158*s,.037,.037,.018,gold);
  
 }
 flush(neck,false);
 const legs=limbs(o,'horse',.79,.414,.142,.249,coat,ink);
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
 flush(g,false);const rower=person(g,1,.62,.22,0,.84);rower.root.rotation.y=-.65;return rower
}
// Shoulder height, half stride, chest depth and colour vary by species.
// Each cross-section is [longitudinal position, centre height, half-height,
// half-width]. Smooth rings carry the flank markings across the shoulders.
function pelt(sections,tint){
 const offset=pos.length,normals=[],rings=[],steps=16;
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<3;i++){
  const t=i/3,A=sections[Math.max(0,j-1)],B=sections[j],C=sections[j+1],D=sections[Math.min(sections.length-1,j+2)];
  rings.push(B.map((b,k)=>b+.5*t*(C[k]-A[k]+t*(2*A[k]-5*b+4*C[k]-D[k]+t*(3*b-3*C[k]+D[k]-A[k])))))
 }
 rings.push(sections.at(-1));
 const grid=rings.map(([x,y,h,w])=>Array.from({length:steps},(_,i)=>new T.Vector3(x,y+max(.002,h)*cos(i*2*pi/steps),max(.002,w)*sin(i*2*pi/steps))));
 const N=grid.map((row,j)=>row.map((p,i)=>{
  const around=row[(i+1)%steps].clone().sub(row[(i+steps-1)%steps]);
  const along=grid[min(grid.length-1,j+1)][i].clone().sub(grid[max(0,j-1)][i]);
  return around.cross(along).normalize().toArray()
 }));
 for(let j=1;j<grid.length;j++)for(let i=0;i<steps;i++){
  const k=(i+1)%steps;
  quad(grid[j-1][i].toArray(),grid[j-1][k].toArray(),grid[j][k].toArray(),grid[j][i].toArray(),tint);
  normals.push(...N[j-1][i],...N[j-1][k],...N[j][k],...N[j-1][i],...N[j][k],...N[j][i])
 }
 profiles.push({offset,normals})
}
const coats={
 deer:[.538,.229,.151,0xac6231,0xffebc7,0x35281f,11],
 ox:[.596,.334,.254,0x8d502f,0xdab784,0x3d281e,11],
 sheep:[.359,.194,.192,0xf2dda9,0xffedbf,0x644734,11],
 wolf:[.421,.225,.15,0x85857f,0xf1e1c7,0x40404a,12],
 tiger:[.43,.285,.183,0xe4822c,0xffefd1,0x2f211e,13],
 bear:[.478,.267,.226,0x634535,0xd7ab76,0x372621,14],
 boar:[.339,.19,.191,0x795342,0xe5b17a,0x392a27,15],
 dog:[.295,.155,.119,0xbd6b35,0xffebc6,0x63351e,16]
};
function wildBody(g,k){
 const [height,length,thick,coat,light,dark,tag]=coats[k];
 const bear=k==='bear',cat=k==='tiger',pig=k==='boar',dog=k==='dog',canine=k==='wolf'||dog;
 const deer=k==='deer',ox=k==='ox',sheep=k==='sheep',hoof=deer||ox||sheep;
 const body=joint(g,0,height,0),head=joint(body,length+(ox?.171:bear||deer?.117:pig?.094:.076),deer?.274:ox?.095:pig?.018:cat?.077:bear?.078:.114,0);
 const tail=joint(body,-length-thick*.48,.035,0),ears=[];
 const width=thick*(bear?.91:canine?.76:.82);
 const l=length,h=thick,w=width;
 material=tag;
 pelt([[-l-h*.72,.018,.003,.003],[-l-h*.53,.014,h*.69,w*.74],
  [-l*.89,.013,h*.94,w*.94],[-l*.39,.018,h*(canine?.72:.93),w*.82],
  [.017,0,h*.954,w*.96],[l*.55,.025,h*1.09,w*1.07],
  [l*.91,bear?.072:.041,h*(pig?1.12:1),w],[l+h*.52,.045,h*.73,w*.723],
  [l+h*.77,.061,.002,.002]],coat);
 material=11;
 if(sheep)for(let j=0;j<5;j++)for(let i=0;i<8;i++){
  const a=(i+j*.41)*pi*.25;
  oval((j-2)*.092,.017+cos(a)*h*.718,sin(a)*w*.73,.106,.072,.077,i%2?coat:0xe8cd99)
 }
 if(deer)for(const s of [-1,1])for(let i=0;i<8;i++){
  const x=i*.052-.203;
  oval(x,i%2?.065:.033,s*w*(i>4?.989:.904),.018,.011,.011,light)
 }
 muscle([length-.045,.014,0],[head.position.x+.062,head.position.y+.068,0],h*.768,w*.91,coat);
 if(canine||bear){
  muscle([length+.024,-.073,0],[head.position.x+.044,head.position.y+.069,0],h*.53,w*.78,bear?0x84624b:light);
  for(const side of [-1,1])for(let j=0;j<6;j++){
   const t=j*.021;
   const edge=[l-.021+.011*sin(j*14),.135-1.48*t,side*w*1.055];
   tube([l+.081,.143-t,side*w*.525],edge,.031,j%2?coat:bear?0x563825:dog?0xaa5726:0x69665e,6,.002)
  }
 }
 flush(body,false);
 const r=ox?.171:deer?.103:sheep?.112:cat?.159:bear?.171:pig?.134:dog?.12:.131;
 oval(.077,.039,0,r*1.08,r,r,sheep?dark:coat);
 const snout=ox?.339:deer?.248:pig?.301:canine?(dog?.245:.29):bear?.281:.253;
 muscle([.129,.036,0],[snout,-.023,0],r*.515,r*.605,sheep?dark:pig?coat:light);
 oval(snout,-.006,0,ox?.052:.034,ox?.066:pig?.051:.031,ox?.104:pig?.066:.048,pig?0xad735f:ox?0x493434:ink);
 if(sheep)oval(.077,.135,0,.11,.067,.111,light);
 for(const side of [-1,1]){
  const eyeX=.077+r*.764,eyeZ=r*.73*side;
  oval(eyeX-.006,.092,eyeZ*.91,.038,.017,.026,cat||canine?light:coat);
  material=0;oval(eyeX,.063,eyeZ,.024,.027,.021,ink);
  oval(eyeX+.012,.067,eyeZ+.015*side,.007,.009,.007,ivory);
  material=11;
  if(cat){
   oval(.196,-.008,.078*side,.072,.054,.064,light);
   tube([.042,.106,.13*side],[.096,.04,.158*side],.018,dark,7,.004);
   tube([.105,.19,0],[.124,.142,.108*side],.021,dark,6,.005);
   tube([.11,.004,.147*side],[.156,-.037,.114*side],.015,dark,6,.003);
   for(let t=0;t<3;t++)tube([.23,-.021+t*.012,.126*side],[.26,-.047+t*.029,.205*side],.003,light,4,.001)
  }
  if(ox){
   tube([.036,.14,.086*side],[.007,.215,.273*side],.046,ivory,10,.029);
   tube([.007,.215,.273*side],[.093,.328,.331*side],.029,ivory,10,.002);
   oval(.38,-.003,.055*side,.014,.021,.019,ink)
  }
  if(deer){
   const A=[.04,.121,.048*side],B=[.006,.248,.123*side],C=[-.074,.334,.167*side];
   tube(A,B,.019,0x75441f,7,.014);tube(B,C,.014,0xa26a37,7,.01);
   tube(C,[-.085,.424,.219*side],.011,ivory,7,.002);
   tube(B,[.082,.309,.149*side],.013,0x9a6432,7,.002);
   tube(C,[.002,.385,.17*side],.011,0xc18a4a,7,.002)
  }
  if(pig){
   oval(.326,-.01,.029*side,.014,.016,.013,ink);
   tube([.181,-.076,.069*side],[.242,-.038,.102*side],.026,ivory,8,.019);
   tube([.242,-.038,.102*side],[.253,.021,.111*side],.019,ivory,8,.003)
  }
 }
 flush(head,false);
 for(const side of [-1,1]){
  const ear=joint(head,.032,r*.95,r*.665*side);ears.push(ear);
  if(hoof){
   muscle([0,0,0],[-.036,deer?.064:-.048,.108*side],.038,.026,dark)
  }else if(canine||pig){
   const tip=[pig?.06:-.031,dog?.087:pig?.079:.118,.036*side];
   tube([0,0,0],tip,.056,dark,12,.006);
   tube([.026,.006,0],[tip[0]+.019,tip[1]*.83,.031*side],.032,light,9,.004)
  }else{
   oval(0,.026,0,.048,.061,.052,dark);oval(.029,.029,0,.029,.037,.034,coat)
  }
  flush(ear,false)
 }
 const tip=joint(tail,cat?-.243:-.175,dog?.093:-.096,0);
 if(ox){tube([0,0,0],[-.082,-.312,0],.025,coat,7,.018);oval(-.082,-.31,0,.035,.094,.034,dark)}
 else if(deer||sheep)oval(-.051,.019,0,.071,.067,.05,light);
 else if(bear||pig)oval(-.052,0,0,.057,.049,.045,coat);
 else{
  material=cat?17:11;
  muscle([.028,0,0],tip.position.toArray(),cat?.028:.061,cat?.026:.051,coat)
 }
 flush(tail,false);
 if(!bear&&!pig&&!hoof){
  muscle([.018,.008,0],[dog?-.012:cat?-.216:-.172,dog?.15:-.067,0],cat?.024:.048,cat?.023:.043,dog?light:coat);
  if(!dog)tube([-.15,-.055,0],[-.239,cat?.012:-.097,0],cat?.023:.037,dark,9,.013);
  flush(tip,false)
 }
 const legs=limbs(g,k,height,length,width*.692,thick,coat,hoof||pig?ink:cat||canine?light:dark);
 return {body,legs,head,tail,tip,ears,height,k}
}
export function stride(rig,time,phase,motion){
 const {body,legs,head,tail,tip,ears,height,k}=rig;
 const cat=k==='tiger',bear=k==='bear',pig=k==='boar';
 const bob=.009*Math.sin(time*2.21)+.016*motion*Math.cos(phase*2);
 body.position.y=height+bob;body.rotation.x=.044*motion*Math.sin(phase);
 body.rotation.y=.059*motion*Math.sin(phase);
 stepLimbs(legs,phase,motion);
 const sniff=Math.pow(max(0,sin(time*1.4)),3)*(1-motion);
 head.rotation.z=(pig?-.32:k==='ox'?-.44:k==='deer'?-.24:k==='sheep'?-.29:cat?-.18:-.055)-sniff*.53+.068*motion*Math.sin(phase*2+.76);
 head.rotation.y=.31*Math.sin(time*1.37)*(1-.65*motion);
 ears.forEach((ear,i)=>ear.rotation.x=(i?1:-1)*(.18+.44*Math.pow(max(0,sin(time*3+i)),12)));
 tail.rotation.y=.35*sin(time*2.4)+.19*motion*sin(phase);
 tip.rotation.y=.54*sin(time*2.4-.83);tip.rotation.z=cat?-.27+.21*sin(time*2):.156*sin(time*3)
}
export function animal(g,k){
 if(coats[k])return wildBody(g,k);
 if(k==='hen'){
  for(const s of [-1,1]){
   tube([0,.034,s*.058],[.017,.167,s*.058],.013,0xd09432,7);
   for(let j=-1;j<=1;j++)tube([0,.022,s*.058],[.072,.009,s*.058+j*.037],.012,gold,5,.005)
  }
  material=11;
  oval(0,.212,0,.218,.144,.139,ivory);
  muscle([.114,.194,0],[.176,.411,0],.087,.083,0xe5b565);
  for(const side of [-1,1]){
   oval(-.036,.221,.112*side,.152,.092,.053,0xb96c36);
   for(let i=0;i<4;i++)muscle([-.042,.216+i*.016,.148*side],[-.182-i*.012,.19+i*.027,.119*side],.02,.018,0x835030)
  }
  for(let i=0;i<5;i++)muscle([-.133,.236,0],[-.303+i*.016,.307+i*.034,(i-2)*.029],.039,.033,i%2?0x415748:0x324039);
  oval(.184,.401,0,.086,.082,.075,ivory);
  material=0;
  for(const side of [-1,1])oval(.219,.406,.064*side,.015,.016,.015,ink);
  for(let i=0;i<3;i++)oval(.144+i*.036,.477,0,.022,.033,.017,red);
  tube([.249,.387,0],[.329,.371,0],.034,gold,7,.003);
  oval(.244,.338,0,.026,.035,.022,red);
  flush(g,false);return
 }
 return wildBody(g,'dog')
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

// Continuous bands of scree and vegetation share vertices along each ring.
// The smaller travel map uses fewer rings than a walkable mountain tile.
const cragMesh=new T.IcosahedronGeometry(1,2).attributes.position;
export function boulder(x,y,z,w,h,d,tint){
 const first=pos.length,mesh=h>.35?cragMesh:crownMesh,phase=x*3.19+z*5.23;
 material=9;
 // Warp shared vertices continuously. Each ledge leans with the strata.
 function vertex(i){
  const a=mesh.getX(i),b=mesh.getY(i),c=mesh.getZ(i);
  const bulge=1+.112*sin(3*a+4*c+phase)*cos(3*b-phase)+.045*sin(6*b-3*c);
  return [x+w*(a*bulge+b*.135),y+h*(b*(1.13-.13*b*b)*bulge-.12*a),z+d*(c*bulge+b*.072)]
 }
 for(let i=0;i<mesh.count;i+=3){
  tri(vertex(i),vertex(i+1),vertex(i+2),tint);
  for(let k=0;k<3;k++){
   const light=.85+.29*mesh.getY(i+k),j=cols.length-9+k*3;
   cols[j]*=light;cols[j+1]*=light;cols[j+2]*=light
  }
 }
 soften(first,x,y,z,w,h,d);material=0
}
export function outcrop(x,z,h,alpine=false){
 const phase=rand()*6,lean=r(-.12,.12);
 const stone=alpine?0x89918c:pick([0x868276,0x77796a,0x938b79]);
 boulder(x,h*.11,z,.55,h*.49,.54,0x697050);
 boulder(x+lean,h*.39,z-.045,.358,h*.58,.398,stone);
 for(let k=0;k<5;k++){
  const a=phase+k*2.4,u=cos(a),v=sin(a),s=r(.17,.288);
  const rise=h*(.19+.105*(1+v));
  boulder(x+u*.307,rise*.49,z+v*.32,s,rise,s*1.14,k%2?stone:0x767964);
  if(k%2===0)bough(x+.442*u,rise*.44,z+.442*v,.154,0x425a2e,0x819445,14)
 }
 if(alpine)boulder(x+lean+.052,h*.854,z-.026,.243,h*.145,.247,0xe3e7da);
 if(sin(phase)>.26)conifer(x-.328,h*.365,z+.151,.68,alpine,true)
}
export function meadow(x,z,autumn=false,count=11){
 const green=autumn?[0x87612d,0xb58037,0xe1b74b]:[0x507c31,0x638836,0xb5c855];
 const u=x+r(-.21,.21),v=z+r(-.21,.21),from=tags.length;
 for(let i=0;i<count;i++){
  const a=i*2.4,L=r(.052,.166),X=u+r(-.226,.226),Z=v+r(-.23,.23);
  tri([X-.026,.004,Z-.013],[X+.026,.004,Z+.013],[X+.063*cos(a),L,Z+.052*sin(a)],pick(green))
 }
 mark(from,.034)
}
export function sprout(x,z,h,k,ripe){
 const stalk=k==='wheat'||k==='paddy',color=stalk&&ripe?0xeeb940:k==='tea'?0x396f38:0x7aab39;
 const size=stalk?.045:.083;
 for(let i=0;i<6;i++){
  const a=i*2.399,dx=.113*cos(a),dz=.113*sin(a),u=size*sin(a),v=size*cos(a);
  const tip=.072+h*r(1.35,2.31),mid=.069+h*.83;
  quad([x,.073,z],[x+dx*.52+u,mid,z+dz*.52-v],[x+dx,tip,z+dz],[x+dx*.52-u,mid,z+dz*.52+v],color,r(.63,1.29));
  if(stalk&&ripe)tube([x+dx*.83,tip-.085,z+dz*.83],[x+dx,tip+.025,z+dz],.022,0xf5cd71,4,.013)
 }
}

