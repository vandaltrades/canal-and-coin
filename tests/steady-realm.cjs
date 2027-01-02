const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('three');
const code=fs.readFileSync('src/light3d.js','utf8').replace(/^import .*$/gm,'').replaceAll('export ','');
const S={},lighting=Function('T','S','DAY_S','nightF','now','mist',code+';return lighting;')(T,S,240,()=>+(S.dayT>150),()=>S.wx,()=>+(S.dayT<30));
function sample(kind){
 const scene=new T.Scene(),sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),light=lighting(scene,sun,sky,kind);
 return [10,72,130,210].map(day=>{
 S.dayT=day;light(day*1000,{top:12});return [sun.intensity,sun.color.getHex(),sky.intensity,sky.color.getHex()]
 })
}
for(const wx of ['clear','rain','snow']){
 S.wx=wx;const r=sample('realm'),t=sample('town');
 assert.ok(r.every(x=>JSON.stringify(x)===JSON.stringify(r[0])));assert.notDeepEqual(t[1],t[3])
}
console.log('Realm stable and town cycling across three weather types')
