import assert from 'node:assert/strict';
import {battleRoutes} from '../src/battleRoutes.js';
import {fieldBattle} from '../src/fieldOrders.js';
import {commandState} from '../src/siegeOrders.js';

const w=65,valid=new Uint8Array(w*w),idx=(x,z)=>Math.round(x)+32+(Math.round(z)+32)*w;
for(let x=-30;x<=30;x++)for(let z=-30;z<=30;z++){
 if(Math.abs(x)>1||Math.abs(z)===9)valid[idx(x,z)]=1
}
const open=(x,z)=>!!valid[idx(x,z)];
const routes=()=>battleRoutes(w,valid,idx);
function cross(queue){
 const u={px:-6,pz:1,i:0,hp:1},path=routes(),v=[0,0];
 path.update(0,queue,[{px:6,pz:1,i:7,hp:1}]);
 assert.equal(path.target(u),7);
 let bridge;
 for(let i=0;i<70&&u.px<6;i++){
  assert.ok(path.guide(u,v));u.px+=v[0];u.pz+=v[1];
  assert.ok(open(u.px,u.pz));
  if(!u.px)bridge=u.pz
 }
 assert.equal(u.px,6);return bridge
}
assert.equal(cross([]),9);
assert.equal(cross(Array.from({length:5},(_,i)=>({px:i-2,pz:9,hp:1,mounted:true}))),-9);
const land={routes,open,h:()=>0,tile:()=>0,snap:(x,z)=>[x,z]};
const make=()=>fieldBattle({roster:[{spear:1}],enemy:{spear:1},you:5,str:1},land);
const live=make();
const [a,b]=live.ranks;
Object.assign(a,{px:6,pz:1});Object.assign(b,{px:-6,pz:1});
live.time=239.9;
live.hold([a]);
for(let i=0;i<800&&!live.result;i++){
 live.step(.035);
 assert.ok(open(b.px,b.pz));
 if(i===10)assert.equal(live.result,undefined)
}
assert.ok(live.result?.elapsed>240);
assert.match(live.result.reason,/routed/);
const withdraw=make();for(const u of withdraw.ranks)u.px=8;withdraw.time=1200;withdraw.hold(withdraw.ranks);withdraw.step(.04);
assert.equal(withdraw.result,undefined);withdraw.withdraw();assert.equal(withdraw.result.reason,'Withdrew from the field');
const siege=commandState({you:1000,str:100,men:200});
siege.issue(3,'Hold');siege.elapsed=111;siege.step(.01);assert.equal(siege.result,null);
siege.breached=true;siege.street={step(){}};
siege.elapsed=720;siege.step(.01);assert.equal(siege.result,null);
siege.issue(3,'Withdraw');assert.equal(siege.result.reason,'Withdrew from the field');
// A blocked crossing should divert the same file on the next update.
const changing=routes(),file={i:0,px:-6,pz:1},direction=[];
const goal=[{px:6,pz:1,i:1,hp:1}];
changing.update(0,[],goal);changing.guide(file,direction);
assert.ok(direction[1]>0);
changing.update(2,Array.from({length:5},(_,i)=>({px:i-2,pz:9,hp:1,mounted:true})),goal);
changing.guide(file,direction);assert.ok(direction[1]<0);
const wide={...land,w:151,radius:75,open:(x,z)=>Math.abs(x)<74&&Math.abs(z)<74,
 routes:undefined,detour:(a,b,x,z)=>[x,z]};
const mass=fieldBattle({roster:[{spear:1100}],enemy:{spear:1100},you:2000,str:2000},wide);
for(const side of mass.sides)for(const [i,u] of side.entries()){
 u.px=i%44-22;u.pz=(u.side?-1:1)*(2+Math.floor(i/44))
}
mass.hold(mass.sides[0]);mass.time=241;
for(let k=0;k<60;k++)mass.step(.05);
const cells=new Map();
for(const u of mass.ranks)if(u.hp){
 const id=Math.round(u.px)+151*Math.round(u.pz);
 cells.set(id,(cells.get(id)||0)+1)
}
assert.ok(Math.max(...cells.values())<=2);
assert.equal(mass.ranks.length,2200);
assert.ok(!mass.result);
// Run the indexed combat path through a real rout. Dead ranks must stay
// addressable for campaign accounting even after the active set shrinks.
const ids=mass.ranks.slice();
for(let k=0;k<5000&&!mass.result;k++)mass.step(.05);
assert.match(mass.result?.reason||'',/routed/);
const loser=mass.result.win?1:0;
assert.ok(mass.alive[loser]<=Math.floor(mass.start[loser]*.14));
assert.equal(mass.ranks.length,ids.length);
for(const u of ids)assert.equal(mass.ranks[u.i],u);
assert.deepEqual(mass.alive,mass.sides.map(units=>units.filter(u=>u.hp).length));
assert.equal(mass.result.enemyLeft,mass.alive[1]);
console.log('Bridge diversion, dry land, post-240 rout, withdrawal and untimed siege passed');
// Large maps stop expanding after the last occupied approach and a
// movement margin. Every soldier must still have a downhill route.
{
 const width=301,valid=new Uint8Array(width*width),idx=(x,z)=>x+width*z;
 for(let z=1;z<300;z++)for(let x=1;x<300;x++)valid[idx(x,z)]=x!==150||z===160;
 const flow=battleRoutes(width,valid,idx),out=[];
 const group=[110,110,140,151].map((px,i)=>({px,pz:150,i,hp:1}));
 flow.update(0,group,[{i:9,px:151,pz:150,hp:1}]);
 for(const u of group){
  assert.equal(flow.target(u),9);
  for(let i=0;i<100&&(u.px!==151||u.pz!==150);i++){
   assert.ok(flow.guide(u,out));u.px+=out[0];u.pz+=out[1];
   assert.ok(valid[idx(u.px,u.pz)])
  }
  assert.deepEqual([u.px,u.pz],[151,150])
 }
 assert.equal(flow.target({px:2,pz:2}),-1);
 group[0].px=2;group[0].pz=2;
 flow.update(2,group,[{i:10,px:151,pz:150,hp:1}]);
 assert.equal(flow.target(group[0]),10)
}
