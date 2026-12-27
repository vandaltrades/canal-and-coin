// node tests/streetFight.mjs
import assert from 'node:assert/strict';
import {streetBattle} from '../src/streetFight.js';
import {commandState,bindRoster} from '../src/siegeOrders.js';

const site={gap:2,targets:[{name:'Imperial Court',priority:2,door:[0,-21]}],
 blocked:[[0,-10,5,2]]};
const stats={men:2,arch:0,you:300,str:180};
const soldier=(i,side,px,pz)=>({i,side,px,pz,py:0,phase:i,threshold:.9,
 row:0,cohort:0,fall:Infinity});
const a=soldier(0,0,0,4),b=soldier(1,0,3,6),guard=soldier(0,1,0,-20);
const state=commandState(stats);
const battle=state.street=streetBattle(site,[a,b,guard],state,stats);
battle.drive(a,1,0);
battle.pre(.04);
assert.ok(a.px>0&&b.px===3);
battle.drive(a,0,-1);
for(let i=0;i<40;i++)battle.pre(.04);
assert.ok(a.pz>=2,'manual control cannot cross a closed gate');
a.drive=null;
state.issue(3,'Hold');
state.gate=1;
state.step(.04);
assert.equal(state.result,null);
const goal=battle.nav.field(7,-12);
battle.order(0,a,'Advance',goal);
function advance(seconds){
 for(let i=0;i<25*seconds&&!state.result;i++){
  state.step(.04);
  for(const u of [a,b,guard]){
   assert.ok(battle.nav.reach[battle.nav.index(u.px,u.pz)]>=0,'stayed on walkable ground')
  }
 }
}
advance(10);
assert.ok(Math.hypot(a.px-7,a.pz+12)<1,'arrived beside the building');
assert.deepEqual([b.px,b.pz],[3,6],'neighbour held position');
assert.equal(state.result,null,'breaking the gate did not win');
battle.order(3,null,'Assault');
advance(30);
assert.ok(guard.hp<=0);
assert.ok(state.result.win&&battle.control>=4,'held the contested court');
state.issue(3,'Withdraw');
assert.ok(state.result.win,'settled only once');
console.log('Street routing, selection, defence and capture passed');

const host=Array.from({length:1200},(_,i)=>({...soldier(i,0,i%40-20,5+Math.floor(i/40)),mounted:i>=1000}));
const losses=bindRoster(host,[{army:900,cav:120},{merc:100,lcav:80}]);
const large=commandState({...stats,men:host.length});
const fight=large.street=streetBattle(site,host,large,{...stats,men:host.length});
const rider=host.at(-1),other=host.at(-2);
fight.drive(rider,-1,0);
fight.pre(.04);
assert.ok(rider.px<19&&other.px===18,'a mounted order affects only one rider');
rider.fall=1;
host[0].fall=1;
assert.deepEqual(losses(),[{cav:1},{merc:1}]);
other.drive=null;
large.issue(3,'Hold');large.gate=1;
large.step(.04);
fight.drive(other,0,-1);large.step(.04);
assert.ok(other.pz<34,'mounted orders work in the city');
assert.equal(host.length,1200);
console.log('Full contingent, individual rider movement and mounted casualty checks passed');
