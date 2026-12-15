const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const U='http://localhost:4173/';
await p.goto(U);await p.waitForTimeout(1200);await p.evaluate(()=>localStorage.clear());await p.goto(U);await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-path="wu"]').click());await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{S.coin=9999;let wg=null;for(let y=4;y<50&&!wg;y++)for(let x=4;x<66&&!wg;x++){if(dbg.why('wuguan',x,y))continue;// v1.36: the school is 6x4 now; why() already insists on a road alongside
 const r=dbg.place('wuguan',x,y);if(!r||typeof r=='object'){wg=Object.values(S.town.bl).find(b=>b.k=='wuguan');delete wg.site;wg.prog=0}}
 // an old-style school with counted postings, to check migration
 S.wuguan={style:'fist',disc:5,lvl:1,champ:{n:'Old Wolf Gu',sk:2},wins:0,losses:0,spons:1,post:{escort:2,army:1,merc:0},pol:'escort',tr:3};
 MT();const G=window.MAx?null:null;return {wg:!!wg}});
console.log(r);await p.waitForTimeout(800);
const o=await p.evaluate(()=>{const g=S.wuguan.grads;const s0=game.scene.getScene('town');const before=window.game&&0;
 const str0=document.querySelector('#pane')&&0;return {n:g.length,roles:g.map(x=>x.role).join(','),post:JSON.stringify(S.wuguan.post),spr:s0.dSpr?s0.dSpr.size:0}});
console.log(o);
const o2=await p.evaluate(async()=>{const g=S.wuguan.grads;const ready=g.find(x=>x.role=='ready')||g[0];ui.show({type:'disc',id:ready.id});const txt=document.querySelector('#pane').innerText.slice(0,200);
 document.querySelector('[data-act="gdep"][data-r="follow"]').click();const g2=g.find(x=>x.role!='follow');ui.show({type:'disc',id:g2.id});const sel=document.querySelector('[data-act="gguard"]');sel.value=sel.options[1].value;sel.dispatchEvent(new Event('change',{bubbles:true}));
 await new Promise(r=>setTimeout(r,600));const sc=game.scene.getScene('town');return {txt,roles:g.map(x=>x.role+(x.at!=null?'@'+x.at:'')).join(','),spr:sc.dSpr.size,vis:[...sc.dSpr.values()].map(s=>[Math.round(s.x),Math.round(s.y)]).join(' ')}});
console.log(o2);
await p.evaluate(()=>{const sc=game.scene.getScene('town');sc.cameras.main.stopFollow();const wg=Object.values(S.town.bl).find(b=>b.k=='wuguan');sc.cameras.main.centerOn(wg.x*32+64,wg.y*32+100)});await p.waitForTimeout(500);await p.screenshot({path:'/tmp/disc.png'});
console.log(errs.slice(0,3));await b.close()})();
