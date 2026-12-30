import assert from 'node:assert/strict';
import {districts} from '../src/districts.js';

const width=12,height=7;
const seats=[{id:'west',origin:'song'},{id:'east',origin:'song'},{id:'north',origin:'liao'}];
const cells=Array.from({length:width*height},(_,i)=>({t:i%width===11?'S':'P',realm:i<width*2?'liao':null}));
const cell=(x,y)=>cells[x+y*width];
cell(1,4).town='west';cell(9,4).town='east';cell(6,0).ecity='north';
for(let y=2;y<7;y++)cell(4,y).t='R';
for(let x=1;x<=6;x++)cell(x,4).road=true;
const land=districts(width,height,cell,seats);
const start=new Map(seats.map(t=>[t.id,t.origin]));
const opening=land.resolve(start);
assert.equal(opening.at(2,1),'liao');
assert.equal(opening.at(11,1),'sea');
assert.equal(land.seat[5+4*width],'west');
const taken=land.resolve(new Map(start).set('west','jin'));
assert.equal(taken.at(5,4),'jin');
assert.equal(taken.at(2,1),'liao');
assert.equal(taken.at(9,4),'song');
assert.ok(taken.edges.length>opening.edges.length);
assert.deepEqual(land.resolve(start).cells,opening.cells);
assert.deepEqual(land.resolve(start).edges,opening.edges);
assert.equal(land.resolve(new Map(start).set('north','song')).edges.length,0);
assert.equal(cell(4,4).t,'R');
assert.equal(cell(4,4).road,true);
console.log('District capture, natural barriers, recapture and frontier removal passed')
