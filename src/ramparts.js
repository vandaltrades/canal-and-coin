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
 // These are the inner palace precincts. Retain the side lanes as
 // covered posterns. The original gate buildings are separate venues.
 for(const p of segments){
  if(!p.gate){p.name='Palace wall';p.inner=true}
 }
 for(const x of [l,r]){
  const gaps=k?[9,13,16]:y?[6,9,13,14,18]:[9,10,13,14,18];
  for(const z of gaps){
   const c=at(x,z);if(!c||c.capb||blocked(x,z))continue;
   segments.push({x:x+.5,z:z+.5,w:1,h:1,vertical:true,arch:true,inner:true,name:'Palace passage',to:[x,z]})
  }
 }
 // Separate outer enceinte around the canal, markets and homes. North
 // follows the far lip of the map so the existing buildings keep their lots.
 const south=k?43:41,west=k?24:22;
 function edge(from,last,f,vertical,gateAt,label){
  const X=i=>vertical?f:i,Z=i=>vertical?i:f;
  function kind(i){
   if(f<0)return 'stone';
   const c=at(X(i),Z(i));
   if(!c||c.bi>=0||c.rare||c.ore||c.deco||c.lair||c.stump)return 'skip';
   if(c.t==='R'||c.t==='C'||c.t==='S')return 'sluice';
   if(c.road&&!c.outerStone)return 'arch';
   return 'stone'
  }
  for(let i=from;i<=last;){
   const a=i,gate=i===gateAt-2;
   let type=kind(i);
   if(gate&&[0,1,2,3,4].every(j=>['stone','arch'].includes(kind(a+j)))){
    type='gate';i+=5
   }else{
    i++;
    if(type==='stone')while(i<=last&&i-a<6&&i!==gateAt-2&&kind(i)===type)i++
   }
   if(type==='skip')continue;
   const len=i-a,mid=a+(len-1)/2,door=type==='gate'||type==='arch';
   for(let j=a;j<i&&f>=0;j++){
    const c=at(X(j),Z(j));
    if(type==='sluice')continue;
    c.capw=1;
    if(door&&Math.abs(j-mid)<=(len===5?1:0)){
     c.road=1;c.t='G';c.wild=0
    }else{c.outerStone=1;c.capb=1}
   }
   const tower=type==='stone'&&(!vertical&&(a===from||i>last)||len>=4&&a%3===1);
   segments.push({x:X(mid)+.5,z:Z(mid)+.5,w:vertical?1:len,h:vertical?len:1,vertical,
    outer:true,tower,end:i>last,gate:type==='gate',arch:type==='arch'||type==='sluice',
    name:type==='gate'?label:type==='sluice'?'Water gate':door?'City passage':'Outer city wall',
    to:door?[X(mid),Z(mid)]:null})
  }
 }
 edge(4,61,-1,false,-50);
 edge(4,61,south,false,y?28:26,'South city gate');
 edge(0,south-1,4,true,west,'West market gate');
 edge(0,south-1,61,true,14,'East wharf gate');
 town.ramparts=segments
}
