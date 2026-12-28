import assert from 'node:assert/strict';
import {census,closed,production,yields} from '../src/cityRecovery.js';
import {damageReport,mergeDamage,daysFor} from '../src/siegeDamage.js';
const city={id:'yanjing',inc:260,horses:3};
const plan={lots:[
 [3,5,2,2,'stall',{n:7,g:'hide'}],
 [5,7,2,2,'mill',{building:true,g:'flour'}],
 [1,3,2,2,'house',{building:true,population:28}]
]};
const S={siegeCensus:{yanjing:census(plan)},siegeDamage:{yanjing:{}},town:{city:'yanjing'}};
const full=yields(S,city);
assert.equal(full.cash,260);
assert.equal(full.open,2);
const report=damageReport({sections:[],gate:{temporary:true},targets:[{
 lot:{x:3,z:5,w:2,h:2,shop:true,residents:3,good:'hide'},name:'Saddlery',timber:{burn:1}
}]},0);
mergeDamage(S.siegeDamage.yanjing,report);
mergeDamage(S.siegeDamage.yanjing,report);
const hit=yields(S,city);
assert.equal(hit.open,1);
assert.equal(hit.population,25);
assert.ok(hit.cash<full.cash);
assert.equal(production(S,city.id,'hide'),0);
assert.ok(production(S,city.id,'flour')>0);
const shop={x:2,y:4,w:2,h:2};
assert.ok(closed(S,shop));
assert.equal(closed(S,shop,'other'),false);
const saved=JSON.parse(JSON.stringify(S));
assert.deepEqual(yields(saved,city),hit);
const j=saved.siegeDamage.yanjing[report[0].key];
j.work=daysFor(j)*.6;
assert.equal(production(saved,city.id,'hide'),0);
assert.ok(yields(saved,city).cash>hit.cash);
delete saved.siegeDamage.yanjing[j.key];
assert.equal(production(saved,city.id,'hide'),1);
assert.deepEqual(yields(saved,city),full);
assert.equal(yields({},city).cash,260);
console.log('Population, closed businesses, trade, save round trip and recovery passed');
