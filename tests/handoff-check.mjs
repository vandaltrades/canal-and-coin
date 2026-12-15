// the handoff's own mock test for qingshui.js (lantern, stall and reflection textures; water lights), run with node
import assert from 'node:assert/strict'
import {registerQingshui,waterLights} from '../src/qingshui.js'
const map=new Map()
const textures={exists:k=>map.has(k),addCanvas:(k,c)=>map.set(k,c)}
const factory=()=>({getContext(){return {fillRect:(x,y,w,h)=>assert(x>=0&&y>=0&&x+w<=this.width&&y+h<=this.height)}}})
for(let i=0;i<2;i++)registerQingshui({textures},factory)
assert.equal(map.size,6)
let count=0,shutdown,s
const fx=waterLights({events:{once:(key,fn)=>shutdown=fn},add:{image(){
  count++
  return s={setDepth(){return this},setPosition(){},setAlpha(a){this.alpha=a;return this},setTexture(k){assert(map.has(k));this.key=k},destroy(){count--}}
}}},1)
for(let i=0;i<3;i++)fx.sync([{id:'dock',x:16,y:16}])
assert.equal(count,1)
fx.update(200,1);assert.equal(s.key,'cc_qs_reflection1')
fx.update(200,0);assert.equal(s.alpha,0)
fx.sync([]);assert.equal(count,0)
fx.sync([{id:'dock',x:16,y:16}]);shutdown();assert.equal(count,0)
console.log('Passed texture bounds, registration, reuse, animation, daylight and shutdown checks.')
