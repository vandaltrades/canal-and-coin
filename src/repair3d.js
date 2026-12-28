import {begin,box,tube,finish} from './qmodels.js';
import {stage} from './siegeDamage.js';

// Local coordinates in town tiles. Scaffolds stay separate from shared
// house geometry, so scorching one house never tints its neighbours.
export function repairSite(group,j){
 const w=j.w,h=j.h,s=stage(j),wall=j.kind==='wall',gate=j.kind==='gate';
 const original=group.children[0],full=wall&&j.damage>=1;
 const tall=group.userData.lot?.height||1.45;
 if(full)original.visible=false;
 else{
  original.material.color.setScalar((gate||wall?1-.65*j.damage:.19)+s*.08);
  if(!gate&&!wall)original.scale.y*=.58+.11*s
 }
 begin(82);
 const vert=wall&&h>w,len=vert?h:w;
 if(full){
  for(let i=0;i<24;i++){
   const u=Math.sin(i*17)*len*.41,v=Math.sin(i*13)*.54,r=.07+.08*Math.abs(Math.sin(i));
   box(vert?v:u,0,vert?u:v,r,.06+r*.67,r*1.3,i%2?0x686157:0x89817a)
  }
  for(let row=0;row<s*2;row++)for(let i=0;i<5;i++){
   const p=(i-2)*len/5;
   box(vert?0:p,row*.19,vert?p:0,vert?.78:len*.19,.18,vert?len*.19:.78,0x837c72)
  }
  group.userData.lot.height=.28+s*.4
 }else if(!gate&&!wall){
  for(let i=0;i<8;i++){
   const x=Math.sin(i*37)*w*.35,z=Math.cos(i*11)*h*.29;
   tube([x,.06,z],[x+.19,tall*(.46+.11*(i%4)),z-.13],.044,0x302621,5)
  }
  for(let i=0;i<12;i++)box(Math.sin(i*12)*w*.41,.03,h*.43,.16,.08,.19,0x332822)
 }else{
  for(let i=-2;i<=2;i++)
   box(vert?.52:i*w*.16,.08,vert?i*h*.16:h*.52,.13,.06+.12*Math.abs(i),.14,0x46362d)
 }
 if(s){
  const y=Math.min(2.8,.74+s*.46),front=h*.5+.08;
  for(const side of [-1,1]){
   tube([w*.44*side,0,front],[w*.44*side,y,front],.037,0xa86d3b,6);
   tube([w*.44*side,.14,front],[-w*.44*side,y*.83,front],.029,0xd49b59,6)
  }
  for(let i=1;i<=s;i++)box(0,y*i/(s+1),front,w,.05,.24,0xc69056);
  for(let i=0;i<4;i++)box(-w*.39,.1*i,front+.25,.41,.09,.18,wall?0x867e74:0x916142)
 }
 finish(group)
}
