const fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync('src/weather.js','utf8').split('const W=')[1].split('export const now')[0].replaceAll('export ','');
const S={},bus={emit(){}},math=Object.create(Math);
const tick=Function('S','bus','Math','DAY_S','seasonOf','const W='+code+';return tick')(S,bus,math,240,m=>m);
for(const [m,expected] of [10,15,5,0].entries()){
 const counts={rain:0,snow:0,petals:0,clear:0};S.m=m;
 for(let i=0;i<100;i++){
  S.wx={day:0,k:'clear'};S.dayAbs=240;math.random=()=>(i+.5)/100;
  const k=tick();counts[k]++;math.random=()=>0;assert.equal(tick(),k);
  S.dayAbs+=240;if(k==='rain')assert.notEqual(tick(),'rain')
 }
 assert.equal(counts.rain,expected);assert.equal(counts.snow,m===3?45:0);assert.equal(counts.petals,m===0?45:0);
 console.log(m,counts)
}
