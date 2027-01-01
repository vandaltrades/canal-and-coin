import assert from 'node:assert/strict';
import {streetBattle} from '../src/streetFight.js';
import {commandState} from '../src/siegeOrders.js';

// January 1127. Both unbroken route armies have grown by 40 strength.
const count=(700+40+560+40)*25;
const site={gap:2,targets:[{name:'Court',priority:1,door:[0,-40]}],blocked:[[0,-15,5,2]]};
const stats={men:1,foe:count,arch:0,you:900,str:1340};
const hero={side:0,hero:true,px:0,pz:5,py:0,cohort:1,fall:Infinity,phase:1,i:0};
const guards=Array.from({length:count},(_,i)=>({side:1,i,row:36+i,phase:i%6,fall:Infinity,threshold:.95,py:0}));
const state=commandState(stats);
const battle=state.street=streetBattle(site,[hero,...guards],state,stats);
const cells=new Set();
for(const u of guards){
 [u.px,u.pz]=u.dry;
 const cell=battle.nav.index(u.px,u.pz);
 assert.ok(u.pz< -2&&battle.nav.reach[cell]>=0);
 cells.add(cell);
}
assert.equal(cells.size,count);
state.issue(3,'Hold');
state.gate=1;
state.step(.04);
assert.equal(battle.remaining,count);
const rear=guards.at(-1);
assert.ok(rear.resting);
hero.px=rear.px;hero.pz=rear.pz+.2;
state.step(.04);
assert.ok(!rear.resting&&rear.strike);
assert.equal(battle.remaining,count);
console.log('Kaifeng',count,'distinct defender posts, rear ranks respond to contact');
