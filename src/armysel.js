// armysel.js (v1.22, Alvin: "I want them to be selectable like my main character, transfer troops between them,
// and attack together"). On the realm map a click on a banner selects it, shift-click adds more, and the next
// click on the map marches every selected banner there: an enemy city means they besiege it together and storm
// it as one host. A bar along the bottom lists every banner; Esc, right-click or a click on the hero lets go.
import {S,bus} from './state.js';
import {ui,armyModal,orgModal} from './ui.js';
import * as ARM from './armies.js';
import {flag} from './armyui.js';
import {rat} from './realm.js';
import * as WAR from './war.js';
import {TOWNS,LAIRS} from './data.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const sel=()=>{const ids=new Set(ARM.list().map(a=>a.id));ui.asel=(ui.asel||[]).filter(id=>ids.has(id));return ui.asel};
export const isSel=id=>sel().includes(id);
export function pick(id,add){const L=sel();if(add){ui.asel=L.includes(id)?L.filter(x=>x!=id):L.concat(id)}else ui.asel=[id];render()}
export function clear(){if(!sel().length)return;ui.asel=[];render()}
export function all(){ui.asel=ARM.list().map(a=>a.id);render()}
// what a click on this tile would do with the selection, for the hover label
export function intent(x,y){const c=rat(x,y);if(!c)return'';const n=sel().length>1?`${sel().length} banners`:'March';
 // v1.46: hill bandits, beast dens and the marsh fortress can be attacked
 {const you=sel().map(id=>ARM.list().find(a=>a.id==id)).filter(Boolean).reduce((t,a)=>t+ARM.str(a),0);
  if(c.lair&&!(S.lairs||{})[c.lair]){const L=LAIRS.find(l=>l.id==c.lair);return`${sel().length>1?n+': attack':'Attack'} ${L.n} (defenders ${L.str}, yours ${you})`}
  if(c.fort&&window.FT&&!window.FT.fort().gone)return`${sel().length>1?n+': attack':'Attack'} ${window.FT.FORT.n} (defenders ${window.FT.fort().str}, yours ${you})`;
  if(c.rpl&&S.rpl&&S.rpl[c.rpl]&&S.rpl[c.rpl].threat)return`${n}: drive the bandits from this village`}
 if(c.ecity){const e=WAR.ec(c.ecity),st=WAR.state(e.id);return st.held?`${n}: to ${e.n} (your holding)`:`${sel().length>1?n+': besiege':'Besiege'} ${e.n} together`}
 if(c.town){const t=TOWNS.find(t=>t.id==c.town);return`${n} to ${t.n}`}return sel().length>1?`${n}: march here`:'March here'}
export function march(x,y){const L=sel();if(!L.length)return false;let err='',ok=0;for(const id of L){const t=ARM.moveTo(id,x,y);if(/cannot|No way/.test(t))err=t;else ok++}
 const c=rat(x,y);if(ok){const names=L.map(id=>ARM.list().find(a=>a.id==id)).filter(Boolean).map(a=>a.n.replace(' Banner',''));
  ui.toast(c&&c.lair&&!(S.lairs||{})[c.lair]?`${names.join(' and ')} march to attack the ${LAIRS.find(l=>l.id==c.lair).n}. Banners sent to the same place attack together.`:c&&c.ecity&&!WAR.state(c.ecity).held?`${names.join(' and ')} march to besiege ${WAR.ec(c.ecity).n}. Banners camped before the same city storm it together.`:`${names.join(' and ')} on the march.`);if(!ui.speed){ui.speed=1;ui.refresh()}}
 else if(err)ui.toast(err);render();return true}

// the banner bar: one chip per army; selected chips are lit, with what you can do with them
function chip(a){const st=a.path.length?'marching':a.order.k=='siege'?'siege':ARM.isRaid(a.order.k)?'attack':'camp';const sc=a.path.length?'go':st=='camp'?'':'war';
 return`<button class="ab ${isSel(a.id)?'on':''}" data-asel="${a.id}" title="Click to select, shift-click to add">${flag(a)}${esc(a.n.replace(' Banner',''))} <b>×${ARM.size(a)}</b> <span class="st ${sc}">${st}</span></button>`}
let last='';
export function render(){let el=document.getElementById('armsel');const v=document.getElementById('view');if(!v)return;
 if(!el){el=document.createElement('div');el.id='armsel';v.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-asel],[data-asx]');if(!b)return;e.stopPropagation();
   if(b.dataset.asel){pick(b.dataset.asel,e.shiftKey||e.ctrlKey||e.metaKey);bus.emit('findArmy',b.dataset.asel,1);return}
   const k=b.dataset.asx;if(k=='all')all();else if(k=='none')clear();else if(k=='orders')armyModal(sel()[0]);else if(k=='org')orgModal(sel().length?sel():ARM.list().map(a=>a.id));
   else if(k=='stop'){for(const id of sel()){const a=ARM.list().find(x=>x.id==id);if(a){a.path=[];a.order={k:'idle'};a.days=0}}ui.toast('The banners halt and make camp.');render()}})}
 const L=ARM.list();if(ui.mode!='realm'||!L.length){el.style.display='none';last='';return}
 const s=sel();let h=`<div class="chips">${L.map(chip).join('')}${L.length>1?`<button class="mini" data-asx="all">All</button>`:''}</div>`;
 if(s.length){const one=s.length==1?L.find(a=>a.id==s[0]):null;
  h+=`<div class="do"><span>${one?`<b>${esc(one.n)}</b> selected.`:`<b>${s.length} banners</b> selected.`} Click the map to march; click an enemy city or a bandit lair to attack${s.length>1?' together':''}.</span>`+
   (one?`<button data-asx="orders">Orders &amp; men</button>`:'')+`<button data-asx="org">${s.length>1?'Combined army: split / merge':'Split / merge'}</button>`+`<button data-asx="stop">Halt</button><button class="x" data-asx="none">Deselect</button></div>`}
 else h+=`<div class="do"><span class="hint">Click a banner on the map or here to command it, as you do your hero.</span>${L.length>1?'<button data-asx="org">Split / merge banners</button>':''}</div>`;
 if(h!==last){el.innerHTML=h;last=h}el.style.display='flex'}
setInterval(render,600);
