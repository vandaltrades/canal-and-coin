import assert from 'node:assert/strict';
import {fieldBattle} from '../src/fieldOrders.js';

const plain={open:()=>true,h:()=>0,snap:(x,z)=>[x,z],tile:()=>0};
function ride(flank,land=plain){
 const battle=fieldBattle({roster:[{cav:1}],enemy:{spear:9},you:3,str:12},land);
 const rider=battle.ranks[0];rider.px=flank?-15:0;rider.pz=flank?-12:3;
 battle.started=true;
 for(let i=0;i<90;i++)battle.step(.035,rider,flank?1:0,flank?0:-1);
 return battle
}
const frontal=ride(false),flank=ride(true);
assert.equal(frontal.stops,1);
flank.sides[1][0].fall=1;
flank.withdraw();
assert.deepEqual(flank.result.casualties,[{}],'enemy losses stay off the player roster');
assert.equal(frontal.breaks,0);
assert.ok(flank.breaks>=1&&flank.sides[1].filter(u=>u.stun>0).length>1);
assert.equal(ride(true,{...plain,tile:()=>2}).breaks,0);
assert.equal(ride(true,{...plain,h:(x,z)=>x}).breaks,0);
const battle=fieldBattle({roster:[{army:500,archer:110,cav:44}],enemy:{spear:320},you:1240,str:540},plain);
assert.deepEqual(battle.start,[654,320]);
const archers=battle.sides[0].filter(u=>u.type==='bow');
assert.equal(archers.length,110);
battle.line(archers,0,3,24,0);
assert.equal(archers[24].slot[1]>archers[0].slot[1],true);
assert.ok(battle.sides[0].filter(u=>!archers.includes(u)).every(u=>u.mode==='hold'));
for(let i=0;i<170;i++)battle.step(.035);
assert.ok(battle.volleys>0);
battle.withdraw();
assert.equal(battle.result.win,false);
assert.equal(Object.values(battle.result.casualties[0]).reduce((a,b)=>a+b,0),654-battle.alive[0]);
console.log('Passed flank impact, spear brace, forest and uphill braking, full roster, formation orders, archery and withdrawal');
