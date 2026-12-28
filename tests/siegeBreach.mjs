import assert from 'node:assert/strict';
import {bombardment} from '../src/siegeImpact.js';
import {streets} from '../src/streetFight.js';
import {fireArrows} from '../src/siegeFire.js';

const wall={x:10,z:0,h:5.6,w:6,d:2.85,mesh:{visible:true},front:true,
 obstacle:[10,0,3,1.425],damage:0};
const site={gap:3,targets:[{name:'Court',priority:2,door:[0,-25]}],
 sections:[wall],blocked:[wall.obstacle]};
const nav=streets(site);
const path=nav.field(0,-16);
assert.ok(nav.reach[nav.index(0,0)]>=0);
assert.equal(nav.reach[nav.index(10,0)],-1);
const sim=bombardment([]);
sim.onCollapse=()=>assert.ok(nav.breach(true));
assert.ok(sim.lock(wall));
sim.step(7,true);
assert.equal(sim.hits,2);
assert.ok(wall.mesh.visible);
sim.step(2.5,true);
assert.ok(wall.destroyed&&wall.obstacle.destroyed&&!wall.mesh.visible);
assert.equal(nav.reach[nav.index(0,0)],-1,'closed gate stays impassable');
assert.ok(nav.reach[nav.index(10,0)]>=0);
assert.ok(nav.route.some(([x,z])=>z===0&&x>=8));
assert.equal(path.d[nav.index(0,0)],-1);
assert.ok(path.d[nav.index(10,0)]>0);
assert.equal(sim.lock(wall),false);

const houses=[-13,-20,-50].map(z=>({x:0,z,y:4,w:5,d:5}));
const fire=fireArrows(3,[],houses);
fire.step(.04,[{px:1,pz:14,fall:Infinity}],false);
for(let i=0;i<160;i++)fire.step(.04,[],false);
assert.ok(fire.embers.length);
for(let i=0;i<240;i++)fire.step(.04,[],false);
assert.ok(houses[0].burn>houses[1].burn&&houses[1].burn>0);
assert.ok(!houses[2].burn);
console.log('Closed gate, core collapse, live path update and building ignition passed');
