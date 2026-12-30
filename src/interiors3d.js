import * as T from 'three';
import {begin,finish,box,tube,clump,lantern} from './qmodels.js';
import {makeCrew} from './handling3d.js';
import {GN,B} from './data.js';
import {S} from './state.js';
import {ui} from './ui.js';

const wood=0x744022,ink=0x3b2420,brass=0xd8a450,paper=0xf2dfad,red=0x962921;
const sides=[-1,1];
const supply={yamen:'paper',academy:'books',temple:'arom',garrison:'arms',wuguan:'arms',escort:'armour',manor:'silk',den:'wine',teahouse:'tea',jiulou:'buns',qinglou:'wine',shopf:'rice'};

function table(x,z,w,d,y,h,trim){
 for(const i of sides)for(const j of sides)box(x+i*(w*.5-.067),y,z+j*(d*.5-.058),.079,h,.079,ink);
 box(x,y+h-.121,z,w-.044,.078,d-.05,trim);
 box(x,y+h-.059,z,w,.059,d,0xb4733c);
 box(x,y+h-.055,z+d*.5,.863*w,.025,.014,brass)
}

export function furnish(parent,{w,d,kind,building,venue,roles,live=true}){
 const hall=!!building,source=building||venue?.sourceBuilding,warehouse=kind==='warehouse',home=kind==='house'||kind==='manor';
 const court=kind==='yamen'||kind==='academy'||kind==='temple';
 const military=['escort','garrison','wuguan'].includes(kind);
 const food=['den','teahouse','jiulou','qinglou'].includes(kind);
 const jin=S.visiting==='dongjing',north=S.visiting==='yanjing';
 const hue=military?0x374861:food?0x346151:home?0xad4e34:court?red:jin?0x854122:north?0x334a82:0x944129;
 const floor=hall?.071:.026,scale=hall?Math.min(.934,w*.23):1.19;
 const back=-d*.5,front=d*.5,top=(hall?2.26:2.88)*scale;
 const shelfZ=back+.475*scale,benchZ=front-.816*scale;
 const span={inner:w*.107,width:w*.341},columns=Math.min(8,Math.max(3,Math.floor(span.width/(.39*scale))));
 const level=[.194,.563,.932].map(x=>x*scale);
 const tableX=w*.315,benchY=.407*scale;
 const walls=[];
 const stock=()=>{
  if(venue&&!warehouse&&!source)return {[venue.good]:venue.qty()??6};
  const all={};
  for(const bin of [source?.st,source?.inv])for(const [k,n] of Object.entries(bin||{}))
   if(n>0&&GN[k])all[k]=(all[k]||0)+n;
  if(!warehouse&&!Object.keys(all).length&&kind!=='shopf'){
   const g=supply[kind]||venue?.good||'paper';all[g]=court?9:4
  }
  return all
 };
 function bind(o,label,fn){
  o.userData.click=fn;o.userData.hit={label,action:fn}
 }
 const details=()=>home&&source?ui.show({type:'building',id:source.id}):hall?ui.show({type:'inside',id:building.id}):ui.toast(venue.roomName+' · '+(GN[venue.good]||venue.good));
 const inspect=(o,title,get)=>{
  const label=title();bind(o,label,()=>{
   const g=get(),n=source?source.st?.[g]??source.inv?.[g]:venue.qty();
   ui.toast(label+(n==null?' · '+(warehouse?'Empty bay':'Work material'):' · '+n+' in stock'))
  })
 };
 begin(981);
 for(let i=0;i<Math.ceil(d/.277);i++){
  const dz=d/Math.ceil(d/.277),seam=Math.sin(i*1.42)*w*.28;
  for(const side of sides){
   const len=w/2-seam*side;
   box(seam+side*len/2,floor-.091,back+(i+.5)*dz,len-.009,.091,dz-.009,[0x945a30,0xad6b37,0xb47947,0x9f6136][(i+(side+1))%4])
  }
 }
 const runner=warehouse?.88:Math.min(1.74,w*.346);
 box(0,floor,0,runner,.016,d-.115,warehouse?0x96774e:hue);
 for(const side of sides){
  for(const margin of [.052,.094])box(side*(runner/2-margin),floor+.016,0,.017,.007,d-.12,brass);
  for(let i=0;i<Math.floor(d/.37);i++)box(side*(runner*.5-.135),floor+.018,back+.21+i*.37,.061,.012,.061,0xe2bd7e)
 }
 if(home){
  // Keep the entrance and the centre aisle open for household members.
  const x=tableX,z=front*.46;
  table(x,z,w*.245,.59,floor,.31,0x305349);
  for(const side of sides){
   box(x,floor,z+side*.51,.42,.073,.33,0x396157);
   box(x,floor+.074,z+side*.51,.34,.012,.26,0xcda35d);
   tube([x+side*.15,floor+.31,z+.13],[x+side*.15,floor+.39,z+.13],.047,paper,10,.062)
  }
  clump(x,floor+.39,z-.06,.106,.091,.101,0x639089);
  tube([x,floor+.47,z-.06],[x,floor+.5,z-.06],.074,brass,10);
  for(const side of sides){
   const cx=side*w*.28;
   for(let i=-1;i<=1;i++){
    const px=cx+i*w*.096,pz=back+.32+Math.abs(i)*.068;
    box(px,floor,pz,w*.1,1.42*scale,.05,wood);
    box(px,floor+.21*scale,pz+.031,w*.087,1.12*scale,.022,paper);
    for(let k=0;k<3;k++)clump(px+(k-1)*.05,floor+(.39+k*.07)*scale,pz+.05,w*.029,.21*scale,.018,k===2?0x486c61:0x789786);
    clump(px,floor+1.08*scale,pz+.055,.071,.071,.012,0xb74e33)
   }
   table(cx,back+.72,w*.22,.33,floor,.43,wood);
   if(side<0)lantern(cx,floor+.63,back+.72,.143);
   else{
    clump(cx,floor+.58,back+.72,.13,.19,.12,0x487a78);
    for(let i=-2;i<=2;i++){
     const end=[cx+i*.098,floor+.93+.063*Math.cos(i*2),back+.72+i*.027];
     tube([cx,floor+.64,back+.72],end,.013,ink,5);clump(...end,.065,.048,.057,0xd77c78)
    }
   }
  }
 }else for(const s of sides){
  const x=s*tableX;
  table(x,benchZ,Math.min(w*.312,1.68),.523*scale,floor,benchY,hue);
  // Fixtures sit on the ends of the counter, clear of the moving load.
  const end=s*(tableX+Math.min(.101*w,.55));
  if(court||warehouse){
   for(let i=0;i<4;i++)box(end,floor+benchY+i*.028,benchZ,.256,.027,.196,i===3?hue:paper);
   tube([end,floor+benchY+.11,benchZ],[end+.067,floor+benchY+.323,benchZ],.014,ink,6)
  }else if(food||home){
   for(let j=0;j<2;j++)tube([end,floor+benchY,benchZ+j*.13],[end,floor+benchY+.092,benchZ+j*.13],.048,0xe6ede0,9,.066)
  }else if(military||kind==='craft'){
   box(end,floor+benchY,benchZ,.167,.13,.24,0x434048);
   tube([end,floor+benchY+.117,benchZ],[end+s*.125,floor+benchY+.117,benchZ+.189],.024,wood,6)
  }
 }
 finish(parent);
 if(!home)for(const s of sides){
  const center=s*(span.inner+span.width/2);
  for(const dx of sides)box(center+dx*(span.width*.5+.028),floor,shelfZ,.058,1.41*scale,.425*scale,wood);
  for(const y of [...level,1.337*scale]){
   box(center,floor+y-.064,shelfZ,span.width+.106,.064,.447*scale,wood);
   box(center,floor+y-.066,shelfZ+.222*scale,span.width,.035,.023,0xc48a48)
  }
  for(let j=0;j<3;j++)box(center,floor+level[j]-.059,shelfZ+.24*scale,.142,.039,.014,brass);
  const rack=finish(parent);rack.name='Timber rack';
  bind(rack,'Inspect shelves',()=>{
   const tally=Object.entries(stock()).filter(([,n])=>n>0).map(([g,n])=>(GN[g]||g)+((source?source.st?.[g]==null&&source.inv?.[g]==null:venue?.qty()==null)?'':' × '+n));
   ui.toast(tally.join(' · ')||'Empty shelves')
  })
 }
 // Independent wall sections are cut away only on the camera side.
 for(let i=0;i<3;i++){
  const wing=i!==0,side=i===1?1:-1,len=wing?d:w,n=Math.ceil(len/.94);
  box(0,0,0,len,top,.097,wood);
  for(let j=0;j<n;j++){
   const width=len/n,x=(j+.5)*width-len/2;
   box(x,.066,.058,width-.077,top-.238,.069,jin?0xa96337:north?0xeed6a8:0xd5a266);
   for(let k=-2;k<=2;k++)box(x+k*width*.152,top*.37,.104,.026,top*.523,.038,wood);
   for(let k=0;k<4;k++)box(x,top*(.36+k*.17),.112,width-.058,.032,.049,wood);
   box(x-width/2,0,.116,.076,top,.116,ink);
   box(x,top*.288,.114,width,.061,.078,hue)
  }
  box(0,top-.102,.089,len,.148,.149,hue);
  box(0,top-.14,.129,len,.036,.113,brass);
  for(const s of sides)lantern(s*len*.324,top*.761,.291,.123*scale);
  const panel=finish(parent);walls.push(panel);
  if(wing){panel.rotation.y=-sides[i-1]*Math.PI/2;panel.position.x=sides[i-1]*w*.5}
  else panel.position.z=back;
 }
 const focus=back+.224;
 box(0,floor,focus,w*.155,1.72*scale,.063,hue);
 for(const s of sides)box(s*w*.068,floor+.086,focus+.039,.028,1.49*scale,.021,brass);
 clump(0,floor+1.042*scale,focus+.065,w*.049,.198*scale,.034,brass);
 for(const side of sides){
  const x=side*(w/2-.259*scale);
  if(military){
   box(x,floor,-.2,.247,.141,1.19,ink);
   for(let j=-2;j<=2;j++){
    tube([x,floor,-.2+j*.214],[x,1.28*scale,-.2+j*.214],.023,wood,6);
    tube([x,1.28*scale,-.2+j*.214],[x,1.523*scale,-.2+j*.214],.073,0xa4adb5,6,.003)
   }
  }else if(home&&side<0){
   const bedX=hall?x+.11:x+1.24;
   for(const i of sides)for(const j of sides)box(bedX+i*.344,floor,j*.68,.046,1.23,.046,ink);
   box(bedX,floor+1.22,0,.75,.063,1.45,wood);
   box(bedX,floor+1.16,0,.76,.061,1.46,brass);
   for(const j of sides)box(bedX,floor+.39,j*.67,.7,.78,.04,hue);
   box(bedX-.32,floor+.33,0,.043,.86,1.34,hue);
   box(bedX,floor,0,.624,.209,1.36,wood);box(bedX,floor+.21,0,.593,.12,1.31,0xe9c990);
   box(bedX,floor+.329,-.43,.48,.085,.241,paper);
   box(bedX,floor+.327,.279,.59,.052,.713,hue)
  }else if(home){
   box(x-.06,floor,-.37,.44,.38,.86,wood);box(x-.06,floor+.38,-.37,.47,.07,.9,ink);box(x-.29,floor+.31,-.37,.033,.106,.112,brass)
  }else if(food||kind==='craft'&&side<0){
   tube([x,floor,0],[x,floor+.369,0],.213,0x4b4140,12,.18);
   clump(x,floor+.386,0,.174,.082,.174,0xf08828);
   tube([x,floor+.41,0],[x,floor+.589,0],.139,0x493830,12,.191);
   clump(x,floor+.6,0,.13,.073,.13,0x856648)
  }else{
   for(let i=-1;i<=1;i++){
    const z=i*.387;
    tube([x,floor,z],[x,floor+.307,z],.128,court?0x416078:0x834525,10,.161);
    for(const y of [.09,.262])tube([x,floor+y,z],[x,floor+y+.027,z],.161,brass,10)
   }
  }
 }
 const fixture=finish(parent);bind(fixture,hall?B[kind].n:venue.roomName,details);
 const tick=live&&!home?makeCrew(parent,{floor,scale,columns,benchZ,shelfZ,span,level,benchY,tableX,single:w<3.8},{
  inspect,counts:stock,warehouse,roles:roles|| (military?[13,13]:court?[6,6]:food?[11,9]:warehouse?[5,5]:[11,3]),
  staff:(root,i,current)=>bind(root,warehouse?'Warehouse porter':military?'Quartermaster':court?'Clerk':'Attendant',()=>{
   const g=current();if(g&&source)ui.toast((GN[g]||g)+' · '+(stock()[g]||0)+' in room');
   else if(venue)venue.team[i].body.emit('pointerdown');
   else if(g)ui.toast((GN[g]||g)+' · '+B[kind].n);
   else details()
  })
 }):null;
 return (time,az,speed)=>{
  walls[0].visible=Math.cos(az)>-.06;
  walls[1].visible=Math.sin(az)<.061;walls[2].visible=Math.sin(az)>-.061;
  tick?.(time,speed)
 }
}
