import assert from 'node:assert/strict';
import {fieldBattle} from '../src/fieldOrders.js';

const ground={open:()=>true,h:()=>0,snap:(x,z)=>[x,z],tile:()=>0};
const battle=fieldBattle({hero:true,roster:[{cav:14,army:10}],enemy:{spear:24},you:65,str:30},ground);
const cavalry=battle.cavalry,hero=cavalry.take();
assert.ok(hero.hero&&hero.mounted);
assert.equal(battle.ranks.length,49);
assert.equal(cavalry.ready,15);
assert.ok(battle.sides[0].filter(u=>!u.mounted).every(u=>u.mode==='hold'));
assert.equal(battle.started,false);
battle.started=true;
function ride(seconds,x,z){
 for(let i=0;i<Math.round(seconds/.025)&&!battle.result;i++){
  const before=cavalry.riders.map(u=>[u.px,u.pz]);
  battle.step(.025,hero,x,z);
  cavalry.riders.forEach((u,j)=>{
   assert.ok(Math.hypot(u.px-before[j][0],u.pz-before[j][1])<.65,'a rider jumped')
  })
 }
}
ride(1.55,1,-1);
ride(1.15,0,-1);
ride(4.6,-1,0);
assert.ok(cavalry.breaks>0,'the wedge never made contact');
assert.ok(hero.px< -10,'the commander did not come through');
ride(1,0,0);
const positions=cavalry.riders.map(u=>[u.px,u.pz]);
cavalry.rally();
assert.deepEqual(cavalry.riders.map(u=>[u.px,u.pz]),positions);
ride(5,0,0);
assert.equal(cavalry.ready,cavalry.total);
assert.equal(cavalry.total,cavalry.riders.filter(u=>u.hp>0).length);
assert.ok(cavalry.riders.every(u=>!u.hp||u===hero||u.px>hero.px));
cavalry.release();
assert.ok(cavalry.riders.every(u=>u.mode!=='escort'));
battle.withdraw();
assert.equal(battle.result.casualties[0].cav||0,15-cavalry.total);
const alone=fieldBattle({hero:true,roster:[{army:2}],enemy:{spear:1},you:5,str:3},ground);
assert.equal(alone.cavalry.take(),null);
console.log('Commander, continuous turns, breakthrough, rally, release and casualty accounting passed');
