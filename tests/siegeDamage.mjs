import assert from 'node:assert/strict';
import {S,reset,ser} from '../src/state.js';
import {sectionsOf,damageReport,mergeDamage,dispatched,bill,stage} from '../src/siegeDamage.js';

const pieces=sectionsOf({x:10,z:20,w:6,h:1});
assert.deepEqual(pieces.map(p=>p.x),[8,10,12]);
const site={gate:{x:20,z:20,w:5,h:1},sections:pieces.map((part,i)=>({part,damage:i/2})),
 targets:[{lot:{x:15,z:16,w:3,h:3},name:'Shop',timber:{burn:1}},{name:'Undamaged'}]};
const report=damageReport(site,.5);
assert.equal(report.length,4);
reset({ecity:{yanjing:{held:1}},siegeDamage:{yanjing:{}}});
const jobs=S.siegeDamage.yanjing;
mergeDamage(jobs,report);
const job=jobs.wall_1200_2000;
assert.deepEqual(bill(job),{stone:10,logs:3});
job.work=2;job.paid=true;
mergeDamage(jobs,report);
assert.equal(dispatched(S),1);
reset(JSON.parse(ser()));
assert.deepEqual(S.siegeDamage.yanjing,jobs);
assert.equal(stage(S.siegeDamage.yanjing.wall_1200_2000),2);
delete S.ecity.yanjing;
assert.equal(dispatched(S),0);
assert.equal(dispatched({}),0);
console.log('Siege damage, repeat surveys, construction progress and save round trip passed');
