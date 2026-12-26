// Grid-aligned curtain walls. Each span owns the cells it closes. Gate
// passages and the side streets through the enceinte stay in the nav grid.
import {at} from './town.js';
import {S} from './state.js';
export function fortify(){
 const id=S.visiting,k=id==='kaifeng',y=id==='yanjing';
 const segments=[],town=S.town;
 const [l,r,n,s]=k?[16,36,1,17]:y?[15,37,4,19]:[14,38,2,19];
 const blocked=(x,z)=>{
  const c=at(x,z);
  return !c||c.bi>=0||c.rare||c.ore||'RCS'.includes(c.t)
 };
 const passage=(x,z,w,name,palace=false)=>{
  for(let i=x;i<x+w;i++)if(blocked(i,z))return;
  for(let i=x+1;i<x+w-1;i++){const c=at(i,z);if(!c.capb)c.road=1}
  for(const edge of [x,x+w-1])at(edge,z).capb=1;
  segments.push({x:x+w/2,z:z+.5,w,h:1,gate:true,name,palace,to:[x+Math.floor(w/2),z]})
 };
 function span(a,b,f,vertical=false,palace=false){
  for(let i=a;i<=b;){
   const X=j=>vertical?f:j,Z=j=>vertical?j:f;
   if(blocked(X(i),Z(i))){i++;continue}
   const start=i;
   for(;i<=b&&i-start<5&&!blocked(X(i),Z(i));i++){
    const c=at(X(i),Z(i));c.capb=1;c.capw=1;
   }
   const len=i-start,x=X(start)+.5,z=Z(start)+.5;
   segments.push({x:x+(vertical?0:(len-1)/2),z:z+(vertical?(len-1)/2:0),
    w:vertical?1:len,h:vertical?len:1,vertical,palace,
    tower:[l,r].includes(X(start))&&[n,s].includes(Z(start))||!vertical&&i-1===r,
    end:!vertical&&i-1===r,name:palace?'Palace wall':'City wall'})
  }
 }
 if(y){span(l,23,n);span(29,r,n)}
 else if(k){span(l,r,n,false,true)}
 else {span(l,21,n);passage(22,n,3,'Northern river gate');span(25,r,n)}
 if(k){
  // Two unobstructed side passages into the palace court.
  span(16,17,7,false,true);span(35,36,7,false,true);
  span(l,23,s);span(29,r,s);
  // Project the gatehouse across the canal to frame the bridge approach.
  span(19,20,23,true);span(19,20,29,true);
  passage(24,20,5,'Imperial Way gate',true)
 }else if(y){
  // The outer ward can have an existing building opposite the old avenue.
  const centre=[26,25,24,23,27].find(x=>[18,20,21].every(z=>
   !blocked(x,z)&&!at(x,z).capb))??25;
  span(l,centre-3,s);passage(centre-2,s,5,'Southern caravan gate');span(centre+3,r,s)
 }else{span(l,23,s);span(28,r,s)}
 for(const x of [l,r]){
  if(k){
   span(2,6,x,true,true);span(8,8,x,true);span(12,12,x,true)
  }else if(y){
   // Built-up sections use the back walls of the cloister and the market.
   span(5,5,x,true);span(7,7,x,true);span(10,12,x,true);span(15,17,x,true)
  }else{
   span(3,8,x,true);span(11,11,x,true);span(15,17,x,true)
  }
 }
 town.ramparts=segments
}
