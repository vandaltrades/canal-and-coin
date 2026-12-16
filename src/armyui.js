// armyui.js (v1.47, Alvin: "enhance the UI of the army panel, it's poorly presented").
// The look of every banner army screen: one banner's orders, the combined army (split / merge), the garrison's
// banner section and the realm list. Only presentation lives here; the rules stay in armies.js. Every button keeps
// the data-wx / data-army codes the old panels used, so ui.js and the tests drive them the same way.
import {S} from './state.js';
import * as VET from './veterans.js';
import {list,size,str,KN,LEADN,targets,isRaid,friends,atHome,spare,spareParts,cap,besiegers,colOf,clusters,byId} from './armies.js';

// a character on each banner's flag
const GLYPH={'Black':'虎','Red':'鳳','Iron':'松','White':'馬','Thunder':'雷','Green':'河','Golden':'翼','Mountain':'狼'};
const glyph=a=>GLYPH[a.n.split(' ')[0]]||'旗';
const light=c=>{const n=parseInt(c.slice(1),16);return((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000>150};
export const flag=(a,big)=>{const c=colOf(a);return`<span class="aflag${big?' big':''}" style="--fc:${c};color:${light(c)?'#2b1b14':'#fff4d8'}"><i>${glyph(a)}</i></span>`};
const short=a=>a.n.replace(' Banner','');
// troop kinds, with a colour for the make-up bar
const KC={army:'#b8342a',yamen:'#5a6a78',merc:'#8a5a2a',priv:'#2f7a4a',biaoju:'#d8a830',disc:'#6a4aa0',archer:'#3a7a8a',larcher:'#3a7a8a',spear:'#9a7a3a',lspear:'#9a7a3a',xbow:'#4a4a8a',lxbow:'#4a4a8a',cav:'#a0582a',lcav:'#a0582a'};
function comp(a,esc,legend=true){const n=size(a)||1;const E=Object.entries(a.men).filter(([,v])=>v>0);
 return`<div class="acomp"><div class="abar">${E.map(([k,v])=>`<i style="width:${v/n*100}%;background:${KC[k]||'#7a6a5a'}" title="${esc(KN[k]||k)}: ${v}"></i>`).join('')}</div>`+
  (legend?`<div class="aleg">${E.map(([k,v])=>`<span><i style="background:${KC[k]||'#7a6a5a'}"></i>${esc(KN[k]||k)} <b>${v}</b></span>`).join('')}</div>`:'')+`</div>`}
const upkeep=a=>Math.round(size(a)*(S.path=='fu'?1.2:1));
// what the banner is doing, as a short coloured pill
function status(a,esc){const here=targets(a).find(x=>x.d<=1);
 if(a.path.length)return[isRaid(a.order.k)?'go':'go',`${isRaid(a.order.k)?'Marching to attack':'Marching to'} ${esc(a.order.n)} · ${a.path.length} lg`];
 if(a.order.k=='siege'||a.order.k=='retake')return['war',`${a.order.k=='retake'?'Retaking':'Besieging'} ${esc(a.order.n)}`];
 if(isRaid(a.order.k))return['war',`Waiting to attack ${esc(a.order.n)}`];
 return['camp',atHome(a)?'In camp at Qingshui':'In camp'+(here?' at '+esc(here.n):'')]}
const pill=(a,esc)=>{const[c,t]=status(a,esc);return`<span class="apill ${c}">${t}</span>`};
// chance a storm succeeds (the same curve armies.js rolls with)
const odds=(you,en)=>{const r=you/Math.max(1,en);return Math.round(r*r/(1+r*r)*100)};
const oddsTag=p=>`<span class="aodds ${p>=75?'g':p>=50?'y':p>=25?'o':'r'}" title="Chance to win if this banner attacks alone">${p}%</span>`;
const KTAG={siege:['City','war'],retake:['Retake','war'],lair:['Lair','hill'],fort:['Fortress','hill'],town:['Town','go'],home:['Home','camp'],city:['Held','camp']};
function tgRow(a,x,esc){const[tg,tc]=KTAG[x.k]||['','go'];const fight=x.k=='siege'||x.k=='retake'||isRaid(x.k);const p=fight?odds(str(a),x.str||1):null;
 const lbl=x.k=='siege'?'Besiege':x.k=='retake'?'Retake':isRaid(x.k)?'Attack':'March';
 return`<div class="atg"><span class="atag ${tc}">${tg}</span><div class="atn"><b>${esc(x.n)}</b><small>${esc(x.who)} · ${x.d} leagues${fight?` · defenders ${x.str}`:''}</small></div>${fight?oddsTag(p):'<span></span>'}<button class="btn ${fight?'red':''}" data-wx="ago:${a.id}:${x.id}">${lbl}</button></div>`}
const tile=(k,v,s='')=>`<div class="atile"><small>${k}</small><b>${v}</b>${s?`<em>${s}</em>`:''}</div>`;

// one banner's orders
export function html(id,esc){const a=list().find(x=>x.id==id);if(!a)return'';const t=targets(a);const n=size(a);
 const xp=a.xp||0,nx=VET.nextAt(xp),r0=VET.RANKS[VET.rankOf(xp)][1],mul=VET.mult(xp);
 let h=`<div class="arm"><div class="ahd">${flag(a,1)}<div class="aht"><h2>${esc(a.n)}</h2><p>Commander ${esc(a.cmd)} · ${LEADN[S.path]||''}</p></div>${pill(a,esc)}</div>`;
 h+=`<div class="astats">${tile('Men',n)}${tile('Strength',str(a),mul>1?'+'+Math.round((mul-1)*100)+'% from rank':'')}${tile('Rank',VET.rankName(xp),VET.stars(xp)||'no honours yet')}${tile('Upkeep',upkeep(a),'cash a month')}</div>`;
 h+=comp(a,esc);
 if(nx!=null){const f=Math.max(0,Math.min(1,(xp-r0)/(nx-r0)));h+=`<div class="aprog"><span>To ${VET.RANKS[VET.rankOf(xp)+1][0]}</span><div class="pb"><i style="width:${f*100}%"></i></div><small>${Math.max(1,Math.ceil(nx-xp))} more honours · a won siege gives 2</small></div>`}
 if((a.order.k=='siege'||a.order.k=='retake')&&!a.path.length){const d=Math.floor(a.days);h+=`<div class="aprog war"><span>Siege</span><div class="pb"><i style="width:${Math.min(1,d/10)*100}%"></i></div><small>day ${d} of 10, then the storm</small></div>`;
  const B=besiegers(a.order.id);if(B.length>1&&a.order.k=='siege')h+=`<p class="anote ok">${B.map(b=>esc(b.n)).join(', ')} besiege ${esc(a.order.n)} together and storm it as one host (strength ${B.reduce((s,b)=>s+str(b),0)}).</p>`}
 // left: where to send it
 const W=t.filter(x=>x.k=='siege'||x.k=='retake').slice(0,8),R=t.filter(x=>isRaid(x.k)),M=t.filter(x=>x.d>1&&(x.k=='town'||x.k=='home'||x.k=='city')).slice(0,6);
 let L=`<h3>Orders</h3><p class="hint">Or select the banner and click anywhere on the map. Odds are for this banner alone; banners sent to the same place fight together.</p>`;
 // fights first (the nearer kind on top), then plain marches
 L+=[['Besiege',W],['Clear the hills',R]].filter(g=>g[1].length).sort((p,q)=>p[1][0].d-q[1][0].d).concat(M.length?[['March on',M]]:[]).map(([k,G])=>`<h4>${k}</h4>`+G.map(x=>tgRow(a,x,esc)).join('')).join('');
 // right: the men
 let Rt=`<h3>Men</h3>`;
 Rt+=`<div class="ablk"><h4>If a city falls</h4><div class="aseg"><button class="${a.pol=='hold'?'on':''}" data-wx="apol:${a.id}:hold">Hold it</button><button class="${a.pol=='sack'?'on':''}" data-wx="apol:${a.id}:sack">Sack it</button></div><small>${a.pol=='sack'?'Loot it and march on: cash now, no town.':'Leave a garrison of about a third of the men.'}</small></div>`;
 const fr=friends(a.id);
 Rt+=`<div class="ablk"><h4>Send men to another banner</h4>`+(fr.length?fr.map(b=>`<div class="afr">${flag(b)}<div class="atn"><b>${esc(short(b))}</b><small>${size(b)} men</small></div><div class="abtns">${[10,Math.floor(n/2)].filter((v,i,A)=>v>0&&v<n&&A.indexOf(v)==i).map(v=>`<button class="mini" data-wx="atr:${a.id}:${b.id}_${v}">${v}</button>`).join('')}<button class="mini" data-wx="atr:${a.id}:${b.id}_${n}">All ${n} (merge)</button></div></div>`).join(''):`<small>${list().length>1?'No banner stands within a league. March two banners to the same spot to move men between them.':'This is your only banner.'}</small>`)+`</div>`;
 if(atHome(a)){const sp=spare();Rt+=`<div class="ablk"><h4>Qingshui garrison <small>${sp} spare men</small></h4><div class="abtns">${[10,50].map(v=>`<button class="mini" data-wx="arein:${a.id}:${v}" ${sp>=v?'':'disabled'}>Draw ${v}</button>`).join('')}<button class="mini" data-wx="arein:${a.id}:${sp}" ${sp?'':'disabled'}>Draw all ${sp}</button></div><div class="abtns">${[10,Math.floor(n/2)].filter((v,i,A)=>v>0&&v<n&&A.indexOf(v)==i).map(v=>`<button class="mini" data-wx="arel:${a.id}:${v}">Send ${v} back</button>`).join('')}</div></div>`}
 if(Object.keys(a.men).some(k=>k[0]=='l'&&a.men[k]>0))Rt+=`<div class="ablk"><h4>Borrowed men</h4><button class="mini" data-ga="home:${a.id}">Send the borrowed men home now</button></div>`;
 h+=`<div class="acols"><section class="ascr">${L}</section><section>${Rt}</section></div>`;
 const here=t.find(x=>x.d<=1);
 h+=`<div class="aft"><button class="btn" data-wx="aorg:${a.id}">Split, merge or share out men…</button>${here&&here.k=='home'?`<button class="btn" data-wx="adis:${a.id}">Stand down: back to the garrison</button>`:''}<span></span><button class="btn" data-close>Close</button></div></div>`;
 return h}

// the combined army: every chosen banner, grouped by where they stand
export function orgHTML(ids,esc){const L=ids.map(byId).filter(Boolean);if(!L.length)return'<p>No banners.</p><button class="btn" data-close>Close</button>';const all=L.map(a=>a.id).join(',');
 const tot=L.reduce((s,a)=>s+size(a),0),st=L.reduce((s,a)=>s+str(a),0),up=L.reduce((s,a)=>s+upkeep(a),0);
 let h=`<div class="arm"><h2>${L.length>1?'Combined army':'Banner'}: ${L.length} banner${L.length>1?'s':''}, ${tot} men</h2>`;
 h+=`<div class="astats">${tile('Banners',L.length)}${tile('Men',tot)}${tile('Strength',st)}${tile('Upkeep',up,'cash a month')}</div>`;
 h+=`<div class="acomp"><div class="abar tall">${L.map(a=>`<i style="width:${size(a)/Math.max(1,tot)*100}%;background:${colOf(a)}" title="${esc(a.n)}: ${size(a)} men"></i>`).join('')}</div></div>`;
 h+=`<p class="hint">Split a banner to send men two ways. Banners standing together can merge, even out or swap men; banners apart gather on one first.</p>`;
 const C=clusters(L.map(a=>a.id));
 for(const g of C){const gid=g.map(a=>a.id).join(',');const[pc,pt]=status(g[0],esc);
  h+=`<div class="agrp"><div class="agh"><b>${g.length>1?`${g.length} banners together`:'Alone'}</b><span class="apill ${pc}">${pt}</span></div><div class="acards">`;
  for(const a of g){const n=size(a);const fr=g.filter(b=>b!==a);
   h+=`<div class="acard"><div class="ach">${flag(a)}<div class="atn"><b>${esc(a.n)}</b><small>${n} men · strength ${str(a)} · ${VET.rankName(a.xp||0)} ${VET.stars(a.xp||0)}</small></div></div>${comp(a,esc,false)}`;
   h+=`<div class="aact"><span>Split off</span>${n>=2?`<div class="abtns">${[Math.floor(n/2),Math.floor(n/3)].filter((v,i,A)=>v>0&&v<n&&A.indexOf(v)==i).map(v=>`<button class="mini" data-wx="asplit:${a.id}:${v}">${v==Math.floor(n/2)?'Half ('+v+')':'Third ('+v+')'}</button>`).join('')}<input type="number" id="asn-${a.id}" min="1" max="${n-1}" value="${Math.min(n-1,20)}"><button class="mini red" data-wx="asplitn:${a.id}">Split</button></div>`:'<small>too few men</small>'}</div>`;
   if(fr.length)h+=`<div class="aact"><span>Move</span><div class="abtns"><input type="number" id="amvn-${a.id}" min="1" max="${n}" value="${Math.min(n,10)}"><small>to</small><select id="amvt-${a.id}">${fr.map(b=>`<option value="${b.id}">${esc(short(b))}</option>`).join('')}</select><button class="mini red" data-wx="amv:${a.id}">Move</button></div></div>`;
   h+=`</div>`}
  h+=`</div>`;
  if(g.length>1)h+=`<div class="agact">${g.map(a=>`<button class="btn" data-wx="amerge:${a.id}:${gid}">Merge all into ${esc(short(a))}</button>`).join('')}<button class="btn" data-wx="abal:${gid}">Even out the men</button></div>`;
  if(C.length>1)h+=`<div class="agact"><button class="mini" data-wx="agather:${g[0].id}:${all}">Gather the others here</button></div>`;
  h+=`</div>`}
 return h+`<div class="aft"><span></span><button class="btn" data-close>Done</button></div></div>`}

// the garrison panel's banner section
export function garrisonHTML(esc){let h=`<h3>Armies under a banner</h3><p class="hint">Men who follow you fight beside you. Men under a banner march on their own under a commander: to besiege and take cities of the Xia, Liao and Jin while you are elsewhere. ${S.path=='fu'?'A merchant\'s hired men are weaker man for man (x0.7), so bring big numbers.':S.path=='wu'?'Your regulars fight best under your officers (x1.25).':''} One banner per garrison; each man costs 1 cash a month in the field.</p>`;
 h+=list().map(a=>bannerRow(a,esc,`<button class="mini" data-army="${a.id}">Orders</button>`)).join('');
 const sp=spare();h+=`<div class="aspare"><b>${sp}</b> men can march${sp?' <small>('+spareParts().map(([k,v])=>v+' '+({army:'army',yamen:'yamen',merc:'mercenaries',priv:'retainers',biaoju:'escorts',disc:'school drill sergeants'}[k])).join(', ')+')</small>':''}</div>`;
 if(list().filter(b=>!b.from).length<cap())h+=`<div class="abtns">${[20,50,100].map(n=>`<button class="btn red" data-act="war" data-w="banner" data-n="${n}" ${sp>=n?'':'disabled'}>Raise ${n}</button>`).join('')}<button class="btn red" data-act="war" data-w="banner" data-n="${sp}" ${sp>=20?'':'disabled'}>Raise all ${sp}</button></div>`;
 else h+=`<p class="hint">Build another garrison to raise another banner.</p>`;return h}
function bannerRow(a,esc,btns){return`<div class="arow">${flag(a)}<div class="atn"><b>${esc(a.n)}</b><small>${size(a)} men · strength ${str(a)}</small></div><div class="abtns">${pill(a,esc)}<span class="sp"></span>${btns}</div></div>`}
// the realm panel's list
export function listHTML(esc){if(!list().length)return'';return`<h3>Banner armies</h3>`+list().map(a=>bannerRow(a,esc,`<button class="mini red" data-army="${a.id}">Orders</button><button class="mini" data-army-find="${a.id}">Find</button>`)).join('')}
