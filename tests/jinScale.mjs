import assert from 'node:assert/strict';
import {enemyRanks,fieldBattle} from '../src/fieldOrders.js';

// The Eastern Route marches from Yanjing with 700 strength and 25 men per point.
const land={radius:278,open:()=>true,h:()=>0,tile:()=>0,snap:(x,z)=>[x,z]};
const roster=[{spear:145,archer:130}];
const sim=fieldBattle({roster,you:820,str:700,enemy:enemyRanks('jin',700,17500)},land);
assert.deepEqual(sim.start,[275,17500]);
assert.equal(sim.sides[1].filter(u=>u.mounted).length,10500);
assert.equal(new Set(sim.ranks.map(u=>u.i)).size,17775);
const soldier=sim.sides[0][12],last=sim.sides[1].at(-1);
sim.started=true;
sim.time=7;
const x=soldier.px;
sim.step(1/30,soldier,1,0);
assert.ok(soldier.px>x,'Individual control is live');
assert.ok(last.seek?.hp,'Back ranks participate in the advance');
const before=last.pz;
for(let i=0;i<6;i++)sim.step(1/30);
assert.notEqual(last.pz,before);
const victim=sim.sides[1][0];
victim.hp=.001;victim.px=soldier.px+.4;victim.pz=soldier.pz;
soldier.cool=0;
sim.focus([soldier],victim);
sim.step(1/30);
assert.equal(victim.hp,0);
sim.withdraw();
assert.equal(sim.result.enemyLeft,sim.sides[1].filter(u=>u.hp).length);
assert.equal(sim.result.enemyLeft,17499);
assert.equal(sim.result.casualties.length,1);
console.log('Full Eastern Route roster, individual control, rear advance and exact losses passed');

// Stress both sides together without changing the two scripted campaign routes.
const host=fieldBattle({roster:[{spear:12000},{archer:8000,cav:5000}],
 you:72500,str:1260,enemy:enemyRanks('jin',1260,31500),
 gate:{defending:true,a:[0,0],b:[1,0]}},{...land,radius:476});
assert.deepEqual(host.start,[25000,31500]);
const [song,jin]=host.sides;
assert.ok(song.every(u=>u.px<0)&&jin.every(u=>u.px>0));
assert.equal(jin.filter(u=>u.mounted).length,18900);
assert.ok(song.some(u=>u.type==='bow'&&Math.abs(u.px)<20),'Front archers can cover the gate');
const rider=song.find(u=>u.mounted),oldX=rider.px;
host.cavalry.take(rider);
assert.ok(song.every(u=>u.px<0),'Deployment faces the east gate');
host.cavalry.release();
assert.equal(rider.px,oldX);
host.hold(song);
host.step(.035,rider,1,0);
assert.ok(rider.px>oldX);
assert.equal(host.cavalry.take(rider),rider);
host.step(.035,rider,1,0);
assert.equal(host.cavalry.total,5000);
host.hold(song);
assert.equal(host.cavalry.leader,null);
host.line(song,0,0,4,0);
assert.ok(song.every(u=>Math.abs(u.slot[1])<476),'Short drag must fit all ranks');
assert.equal(new Set(song.map(u=>u.slot.join(','))).size,25000);
host.hold(song);
assert.ok(song.every(u=>u.mode==='hold'));
host.withdraw();
assert.equal(host.result.casualties.length,2);
console.log('56,500 troops, two banners, short drag, hold, rider and cavalry control passed');
