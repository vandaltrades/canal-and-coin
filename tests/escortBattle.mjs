import assert from 'node:assert/strict';
import {fieldBattle} from '../src/fieldOrders.js';
import {LIAOLAND,JINLAND,DALI} from '../src/geo.js';
const land={h:()=>0,open:()=>true,snap:(x,y)=>[x,y],tile:()=>1};
function encounter(men,cart=false){
 return fieldBattle({roster:[men],enemy:{spear:10,archer:2},you:36,str:18,aid:{count:5,dx:0,dz:-1,cart}},land)
}
for(const cart of [true,false]){
 const s=encounter({},cart);
 for(let i=0;i<1000;i++)s.step(.03);
 assert.equal(s.result,undefined);
 assert.equal(s.time,0);
 s.started=true;
 for(let i=0;i<1000&&!s.result;i++)s.step(.03);
 assert.equal(s.result.protectedLoss,5);
 assert.equal(s.result.win,false);
 const rescue=encounter({gar:16},cart);
 rescue.line(rescue.sides[0],-4,-4,0,12);
 rescue.column.move(rescue.column.exit);
 for(let i=0;i<1500&&!rescue.result;i++)rescue.step(.03);
 assert.equal(rescue.result.win,true);
 assert.ok(rescue.result.protectedLoss<5);
}
const left=encounter({cav:2,spear:4,archer:2});
left.withdraw();
assert.equal(left.result.protectedLoss,5);
assert.deepEqual(left.result.casualties,[{}]);
assert.equal(LIAOLAND(116.4,39.9),true);
assert.equal(LIAOLAND(116.1,38.99),false);
assert.equal(LIAOLAND(112.86,39.07),false);
assert.equal(JINLAND(122.8,41.27),true);
assert.equal(JINLAND(119.38,43.95),false);
assert.equal(DALI(104.07,30.67),false);
console.log('Live escort outcomes, no order, abandonment and opening frontiers passed')
