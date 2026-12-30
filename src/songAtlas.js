import {frontierPosts,fortState,selectPost} from './border.js';
import {P,RW,RH,RIVERS,CANALS,LAKES,RANGES,SEA,ISLES} from './geo.js';
import {rat} from './realm.js';
import {TOWNS} from './data.js';
import {ECITIES} from './ecities.js';
import {territory,trace,ink as flag,wash as color,title as seatTitle,names} from './territory.js';
import {S} from './state.js';

// The atlas uses the campaign projection and the very same land and road cells.
// Keep sub-tile river bends for legibility at the whole-realm scale.
export function atlas(ui,zoom=2){
 ui.modal('<div style="display:flex;align-items:center;gap:1em"><b>Imperial atlas · '+S.y+'</b><small>Click the map to explore · North up</small><button style="margin-left:auto" class="btn" data-close>Close</button></div><canvas id="song-atlas" width="1600" height="1312" style="width:100%;display:block;cursor:crosshair"></canvas><small>Ochre routes · Blue rivers · Jade canals · Dotted frontiers · Diamonds mark crossings</small>');
 const canvas=document.querySelector('#song-atlas'),card=canvas.closest('.card');
 const style=card.style.cssText;card.style.width='min(96vw, 96vh)';card.style.maxWidth='96vw';
 const done=()=>{card.style.cssText=style;observer.disconnect()};
 const observer=new MutationObserver(()=>{if(!canvas.isConnected||!ui.modalOpen)done()});
 observer.observe(card,{childList:true});observer.observe(card.parentElement,{attributes:true});
 const c=canvas.getContext('2d');c.scale(1.6,1.6);
 const map=territory(),land=map.at;
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){
  const t=rat(x,y),r=land(x,y);
  c.fillStyle=r==='sea'?(y<19?color.liao:color.song):color[r]||color.song;c.fillRect(x*10,y*10,10,10);
  if(r==='sea')continue;
  c.fillStyle='rgba(60,75,34,'+((t.v%7)*.007+(t.t==='F'?.09:0))+')';c.fillRect(x*10,y*10,10,10)
 }
 c.lineJoin=c.lineCap='round';
 function line(points,ink,width){
  c.strokeStyle=ink;c.lineWidth=width;c.beginPath();
  points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()
 }
 const project=([x,y])=>P(x,y).map(v=>v*10);
 for(const range of RANGES){
  const points=range.map(project);
  for(const w of [26,15,7])line(points,'rgba(77,66,41,.08)',w);
  for(let k=1;k<points.length;k++){
   const [a,b]=points[k-1],[d,e]=points[k],n=Math.ceil(Math.hypot(a-d,b-e)/6);
   for(let j=0;j<n;j++){
    const u=a+(d-a)*j/n+3*Math.sin(j*7),v=b+(e-b)*j/n+4*Math.sin(j*2);
    const h=3+3*Math.cos(u*.3);
    line([[u-5,v+3],[u,v-h],[u+6,v+3]],'#8779548c',1.1);
    line([[u,v-h],[u+1,v+1],[u+3,v+2]],'#8779546b',1.5)
   }
  }
 }
 for(let y=0;y<RH;y++)for(let x=0;x<RW;x++){
  const t=rat(x,y),r=land(x,y),u=x*10,v=y*10;
  for(const [dx,dy] of [[1,0],[0,1]]){
   const other=rat(x+dx,y+dy);if(!other)continue;
   if((t.road||t.town||t.ecity)&&(other.road||other.town||other.ecity))
    line([[u+5,v+5],[u+5+dx*10,v+5+dy*10]],'#ac733f',1.6)
  }
 }
 const shape=(points,fill)=>{
  line(points.map(project),'#748d78',1.3);c.closePath();c.fillStyle=fill;c.fill()
 };
 shape(SEA,color.sea);
 for(const island of ISLES)shape(island.pts,color[island.realm]);
 for(const [i,r] of RIVERS.entries())line(r.map(project),'#407e91',[0,4,8].includes(i)?3.2:1.8);
 for(const r of CANALS)line(r.map(project),'#187660',2.6);
 for(const [a,b,w,h] of LAKES){
  const [x,y]=project([a,b]);c.fillStyle='#508b97';c.beginPath();c.ellipse(x,y,w*40,h*39,0,0,7);c.fill()
 }
 trace(c,map,10);
 c.strokeStyle='#562818';c.lineWidth=1.8;c.setLineDash([3,2.6]);c.stroke();c.setLineDash([]);
 const boxes=[];
 const gates=frontierPosts().posts;
 for(const p of gates){
  const x=(p.x+.5)*10,y=(p.y+.5)*10;
  c.fillStyle=fortState(p)?.taken?'#247147':'#592d18';
  c.strokeStyle='#ffda8a';c.lineWidth=1.3;
  c.beginPath();c.moveTo(x,y-4);c.lineTo(x+4,y);c.lineTo(x,y+4);c.lineTo(x-4,y);c.closePath();c.fill();c.stroke()
 }
 function label(x,y,name,size,ink,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.font='bold '+size+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#f2e1b9';c.lineWidth=2.7;c.strokeText(name,0,0);c.fillStyle=ink;c.fillText(name,0,0);c.restore()
 }
 const captions=new Set();
 for(const [name,x,y,size,ink,a] of [
  ['WESTERN XIA',255,149,22],['LIAO',602,60,24],['JIN',944,40,23],['QINGTANG',87,390,19],['DALI',208,748,20],['GREAT SONG',547,469,28],
  ['Yellow Sea',956,356,15,'#275962'],['Yellow River',495,285,13,'#275962',-1.5],['Yangzi',487,516,14,'#275962'],['Bian Canal',730,366,12,'#165a48',.34],['Taihang',619,247,13,'#6e5941',-1.32],['Qinling',408,420,14,'#6e5941'],['Bohai',861,219,14,'#275962']
 ]){
  const state=names[land(Math.floor(x/10),Math.floor(y/10))];
  const text=ink||!state||state==='Open sea'?name:state==='Song'?'GREAT SONG':state.toUpperCase();
  if(captions.has(text))continue;
  captions.add(text);
  label(x,y,text,size,ink||'#714026',a);boxes.push([x,y,a?25:name.length*size*.32,size*.6])
 }
 const centres=['kaifeng','dongjing','yanjing','home','shangjing','zhongjing','xijing','xingqing'];
 const sites=[...TOWNS,...ECITIES].map(t=>({t,x:(t.x+1)*10,y:(t.y+1)*10,major:centres.includes(t.id)})).sort((a,b)=>Number(b.major)-Number(a.major));
 for(const {x,y} of sites)boxes.push([x,y,5,5]);
 for(const {t,x,y,major} of sites){
  c.fillStyle=flag[map.owners.get(t.id)];c.strokeStyle='#fff0c5';c.lineWidth=1.6;c.beginPath();c.arc(x,y,major?6:4,0,7);c.fill();c.stroke();
  const title=seatTitle(t);
  const size=major?16:13;c.font='bold '+size+'px Georgia';const w=c.measureText(title).width*.5+2;
  for(const [a,b] of [[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1],[-1,-1],[1,1],[0,2],[0,-2],[1,2],[-1,2],[1,-2],[-1,-2]]){
   const u=x+a*(9+w),v=y+b*16;
   if(u<w||u>1000-w||v<9||v>809||boxes.some(([i,j,r,h])=>Math.abs(i-u)<r+w&&Math.abs(j-v)<h+7))continue;
   if(b&&a||Math.abs(b)>1)line([[x,y],[u-a*w,v]],'#795634',.85);
   label(u,v,title,size,major?'#902c20':'#392914');boxes.push([u,v,w,8]);break
  }
 }
 canvas.onclick=e=>{
  const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*RW,y=(e.clientY-box.top)/box.height*RH;
  const gate=gates.find(p=>Math.hypot(p.x+.5-x,p.y+.5-y)<.48);
  if(gate)selectPost(gate.id);
  done();ui.close();
  const sc=window.game.scene.getScene('realm');sc.watchFlight=null;ui.setZoom(zoom);sc.cameras.main.stopFollow();sc.cameras.main.centerOn(x*32,y*32);
  if(gate){ui.tab='realm';ui.refresh();window.autoPanel(false)}
 }
}
