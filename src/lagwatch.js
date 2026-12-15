// v1.41 (Alvin: "look at the lag comprehensively and ensure it doesnt happen"): a stall recorder. Every frame that
// takes longer than 150 ms while the game is on screen is kept (last 25) in localStorage 'cc-lag' with what was going
// on: the view, the town, the game events fired just before, and the frame rate. The version label counts them, and
// its tooltip lists the latest, so a lag report can be answered with the exact cause instead of a guess.
import {S,bus} from './state.js';
const KEY='cc-lag',LIMIT=150;let recent=[],last=0,hidden=document.hidden,list=null;
function load(){if(list)return list;try{list=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){list=[]}if(!Array.isArray(list))list=[];return list}
export function stalls(){return load()}
export function sessionStalls(){return load().filter(s=>s.ses==SES).length}
const SES=Date.now().toString(36);
// remember the names of game events from the last half second (what the player or the world just did)
const em=bus.emit;bus.emit=(n,...a)=>{const t=performance.now();recent.push([t,n]);if(recent.length>40)recent=recent.slice(-20);return em(n,...a)};
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;last=0});
function frame(t){requestAnimationFrame(frame);if(hidden){last=0;return}
 if(last&&t-last>LIMIT&&S.town){const g=window.game,ui=window.ui||{};const ev=[...new Set(recent.filter(r=>t-r[0]<t-last+500).map(r=>r[1]))].slice(-6);
  const sc=g&&g.scene?g.scene.getScenes(true).map(s=>s.sys.settings.key).filter(k=>k!='boot'&&k!='clock').join('+'):'';
  const L=load();L.push({at:new Date().toISOString(),ms:Math.round(t-last),view:sc,town:S.visiting||(S.town&&S.town.id)||'home',speed:ui.speed,modal:!!ui.modalOpen,ev,fps:g&&g.loop?Math.round(g.loop.actualFps):0,v:__VERSION__,ses:SES});
  while(L.length>25)L.shift();try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}}
 last=t}
requestAnimationFrame(frame);
export function lagNote(){const L=load().filter(s=>s.ses==SES);if(!L.length)return'';const l=L[L.length-1];return`\n${L.length} stall${L.length>1?'s':''} this session. Latest: ${l.ms} ms in ${l.view||'?'} (${l.town})${l.ev.length?' after '+l.ev.join(', '):''}.`}
