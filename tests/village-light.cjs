const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('three');
const moduleBody=name=>fs.readFileSync('src/'+name+'.js','utf8').replace(/^import .*$/gm,'').replaceAll('export ','');
const S={},lighting=Function('T','S','DAY_S','nightF','now','mist',moduleBody('light3d')+';return lighting;')(T,S,240,()=>+(S.dayT>150),()=>S.wx,()=>0);
const sun=new T.DirectionalLight(),sky=new T.HemisphereLight();
const light=lighting(new T.Scene(),sun,sky,'town');
for(const wx of ['clear','rain','snow']){
 S.wx=wx;S.dayT=72;light(1000,{top:10});
 const day=sky.intensity+sun.intensity;
 assert(day>3.5);
 S.dayT=205;light(2000,{top:10});
 assert(sky.intensity>=1.5&&sky.intensity+sun.intensity<day)
}
let quick=false,now=0;
const present=Function('T','fast','detail','performance',moduleBody('brush3d')+';return present;')(T,()=>quick,()=>{},{now:()=>now});
const renderer={capabilities:{maxSamples:2},domElement:{width:1000,height:800},setRenderTarget(){},render(){}};
function measure(town){
 for(let i=0;i<210;i++){now+=50;present(renderer,{}, {top:8,bottom:-8},town)}
 return renderer.userDataScale
}
assert.equal(measure(true),1);assert.equal(measure(false),.62);
quick=true;assert.equal(measure(true),.8);assert.equal(measure(false),.62);
console.log('Passed village lighting and resolution budgets for both modes')
