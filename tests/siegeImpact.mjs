import assert from 'node:assert/strict';
import {bombardment} from '../src/siegeImpact.js';
import {fireArrows} from '../src/siegeFire.js';
import {commandState} from '../src/siegeOrders.js';
import {streetBattle} from '../src/streetFight.js';

const stats={men:5,you:200,str:180};
const live=commandState(stats);
live.issue(3,'Assault');
for(let i=0;i<250&&!live.ramHits;i++){
 assert.equal(live.gate,0);
 live.step(.04)
}
assert.equal(live.ramHits,1);
const damage=live.gate;
assert.ok(damage>0);
live.issue(3,'Hold');
for(let i=0;i<50;i++)live.step(.04);
assert.equal(live.gate,damage);

const stone={x:10,y:3.3,z:1.1,w:1.3,h:.6,d:.4};
const other={...stone,x:22};
const sim=bombardment([stone,other]);
assert.ok(sim.aim(10,3));
assert.equal(sim.aim(75,5),false);
sim.step(1.5,true);
assert.equal(sim.shots.length,1);
assert.equal(sim.fallen,0);
sim.step(2.5,false);
assert.equal(sim.hits,1);
assert.ok(stone.loose&&!stone.rest&&!other.loose);
sim.step(4,false);
assert.ok(stone.rest&&stone.y<1&&sim.bounces>0);

const fire=fireArrows(3,[other]);
fire.step(.04,[{px:3,pz:19,fall:Infinity}],false);
assert.equal(fire.heat,0);
for(let i=0;i<95;i++)fire.step(.04,[],false);
assert.equal(fire.hits,1);
assert.ok(fire.panels.filter(b=>b.heat).length>=3&&!other.heat);
live.heat=fire.heat;live.step(.04);
assert.ok(live.gate>damage);
for(let i=0;i<700;i++)fire.step(.04,[],true);
assert.equal(fire.heat,0);

const army=Array.from({length:5},(_,i)=>({i,side:0,px:0,pz:7+2*i,py:0,yaw:Math.PI,
 mounted:true,hero:i===0,phase:i,cohort:0,threshold:1,fall:Infinity}));
const site={gap:2,targets:[{name:'Court',priority:2,door:[0,-32]}],blocked:[]};
const f=live.street=streetBattle(site,army,live,stats);
const lead=f.column.take();
f.drive(lead,0,-1);
for(let i=0;i<60;i++)f.pre(.04);
assert.ok(lead.pz>2);
live.gate=1;
for(let i=0;i<80;i++)live.step(.04);
assert.ok(army.every(u=>u.pz<0));
lead.drive=null;
f.column.regroup();
for(let i=0;i<110;i++)live.step(.04);
assert.ok(f.column.parked&&f.column.ready===5&&f.column.distance(lead)===8&&!live.result);
f.drive(lead,0,-1);
for(let i=0;i<35;i++)live.step(.04);
lead.drive=null;
for(let i=0;i<120;i++)live.step(.04);
assert.ok(live.result?.win);
console.log('Ram, masonry impact, settling, pitch spread, breach, mounted rally and capture passed');
