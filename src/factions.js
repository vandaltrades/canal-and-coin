import * as VE from './venture.js';
// factions.js: every town is run as much by its local powers as by its prefect. A merchant guild sets the prices,
// a gentry clan owns the land, a sworn brotherhood runs the docks and the protection money, the yamen clerks
// (xuli) skim every tax, and an escort bureau keeps the roads. They compete with each other month by month, and
// each one remembers how you treat it: you can court them, back one against another, crush one, or take one over.
import {S,bus,log} from './state.js';
import {TOWNS,GN} from './data.js';
import {strength} from './game.js';
import {addGood,takeGood} from './town.js';

const SURN=['Wang','Li','Zhang','Liu','Chen','Yang','Zhao','Huang','Zhou','Wu','Xu','Sun','Hu','Zhu','Gao','Lin','He','Guo','Ma','Luo','Song','Zheng','Xie','Han','Tang','Feng','Lu','Jiang','Cai','Ye','Pan','Du'];
const GANGS=['Black Tide Brotherhood','Green Reed Gang','Iron Oar Society','Night Owl Hall','Salt Smugglers of the Marsh','Twin Dragon Brotherhood','Grey Heron Hall'];
const BUREAUS=['Zhenyuan','Weiwu','Changsheng','Pingan','Shunfeng','Tianxing'];
export const TYPES={
 guild:{n:'Merchant guild',icon:'#e0a63a',d:'Sets prices and controls the markets.',ally:'Market income +80 a month and better prices in this town.',feud:'They squeeze your traders: market income falls.'},
 clan:{n:'Gentry clan',icon:'#4f9a52',d:'Owns the paddies and the ancestral hall; the villages follow it.',ally:'Rice from their estates and calmer villagers.',feud:'Tenants grumble and mood falls.'},
 gang:{n:'Sworn brotherhood',icon:'#2a1a10',d:'Runs the docks, the smuggling and the protection money.',ally:'A cut of the smuggling, but the court frowns on it.',feud:'Goods vanish from your stores at night.'},
 clerks:{n:'Yamen clerks',icon:'#3b5590',d:'Write every ledger and skim every tax.',ally:'Taxes collected in full, and a little influence.',feud:'Ledgers go missing: taxes leak away.'},
 bureau:{n:'Escort bureau',icon:'#c2412d',d:'Guards caravans and knows every road and bandit.',ally:'Adds to your strength and guards your caravans.',feud:'Caravans near this town are ambushed more often.'}};
const R=seed=>{let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const pick=(g,a)=>a[Math.floor(g()*a.length)];

export function of(twid){S.fac=S.fac||{};if(!S.fac[twid])S.fac[twid]=gen(twid);return S.fac[twid]}
function gen(twid){const tw=TOWNS.find(t=>t.id==twid)||{n:'Qingshui',pro:['rice']};const g=R([...twid].reduce((a,c)=>a*31+c.charCodeAt(0),7)+(S.seed||1));
 const good=(tw.pro&&tw.pro[0])||'rice';const out=[];
 out.push({id:twid+'-guild',type:'guild',n:`${GN[good]||'Rice'} Guild of ${tw.n}`,leader:'Master '+pick(g,SURN)});
 const clan=pick(g,SURN);out.push({id:twid+'-clan',type:'clan',n:`The ${clan} clan`,leader:'Elder '+clan});
 out.push({id:twid+'-gang',type:'gang',n:pick(g,GANGS),leader:'Big Brother '+pick(g,SURN)});
 out.push({id:twid+'-clerks',type:'clerks',n:`Clerks of the ${tw.n} yamen`,leader:'Chief clerk '+pick(g,SURN)});
 out.push({id:twid+'-bureau',type:'bureau',n:`${pick(g,BUREAUS)} Escort Bureau`,leader:'Escort master '+pick(g,SURN)});
 for(const f of out){f.power=25+Math.floor(g()*50);f.wealth=300+Math.floor(g()*900);f.att=Math.floor(g()*30)-10;f.st='neutral'}
 if(twid=='home')out.find(f=>f.type=='clerks').att=20;return out}
export const homeId=()=>(TOWNS.find(t=>t.home)||{id:'home'}).id;
const known=()=>Object.keys(S.fac||{});

// what each standing does for you, applied once a month
function effects(twid,f,home){const k=f.st=='yours'?2:f.st=='ally'?1:f.st=='feud'?-1:0;if(!k)return;
 if(f.type=='guild'){S.coin+=k>0?40*k*(home?2:1):-30}
 if(f.type=='clan'&&home){if(k>0){addGood('rice',3*k);S.happy=Math.min(100,S.happy+.6*k)}else S.happy=Math.max(0,S.happy-1.2)}
 if(f.type=='gang'){if(k>0){S.coin+=50*k;S.rep.court=Math.max(0,S.rep.court-.6)}else if(home&&Math.random()<.5){const gs=['silk','salt','wine','tea','porcelain','rice'];const gg=gs[Math.floor(Math.random()*gs.length)];if(takeGood(gg,3,true,'Stolen by a gang'))log(`Thieves of the ${f.n} broke into your stores and took ${GN[gg].toLowerCase()}.`)}}
 if(f.type=='clerks'){if(home){S.coin+=k>0?30*k:-45;if(k>0)S.inf+=.3*k}}
 if(f.type=='bureau'&&k<0&&Math.random()<.2)log(`The ${f.n} let bandits know your caravans' routes.`)}
export const facStr=()=>known().reduce((s,t)=>s+of(t).filter(f=>f.type=='bureau'&&(f.st=='ally'||f.st=='yours')).reduce((a,f)=>a+(f.st=='yours'?20:10),0),0);
export const priceMult=twid=>{if(!S.fac||!S.fac[twid])return 1;const g=S.fac[twid].find(f=>f.type=='guild');return g.st=='yours'?1.1:g.st=='ally'?1.05:g.st=='feud'?.9:1};
export const escortRisk=twid=>{if(!S.fac||!S.fac[twid])return 0;const b=S.fac[twid].find(f=>f.type=='bureau');return b.st=='feud'?.15:b.st=='ally'||b.st=='yours'?-.1:0};

// v1.18: names that already begin with "The" do not get a second one
const bare=n=>String(n).replace(/^the /i,'');
// the factions of a town struggle among themselves every month
const RIVAL={guild:'gang',gang:'clerks',clerks:'clan',clan:'guild',bureau:'gang'};
const CLASH={guild:['undercuts','buys out the stalls of','bribes the magistrate against'],clan:['turns the tenants against','sues','marries into and swallows a branch of'],gang:['burns a warehouse of','extorts the men of','ambushes the carts of'],clerks:['audit','lose the deeds of','tax the shops of'],bureau:['drives off the thugs of','refuses to guard the goods of','hires away the men of']};
export function monthly(){for(const t of known()){const L=of(t),home=t==homeId();
  const a=L[Math.floor(Math.random()*L.length)],b=L.find(f=>f.type==RIVAL[a.type]);if(b&&Math.random()<.5){const win=Math.random()*(a.power+10)>Math.random()*(b.power+10);const[w,l]=win?[a,b]:[b,a];w.power=Math.min(100,w.power+4);l.power=Math.max(5,l.power-4);w.wealth+=60;l.wealth=Math.max(50,l.wealth-60);
   if(home||Math.random()<.15)log(`${t==homeId()?'Qingshui':TOWNS.find(x=>x.id==t).n}: the ${bare(w.n)} ${CLASH[w.type][Math.floor(Math.random()*3)]} the ${bare(l.n)}.`)}
  for(const f of L){if(f.st=='neutral')f.att+=f.att>0?-.5:f.att<0?.5:0;if(f.st=='ally'&&f.att<30){f.st='neutral';log(`The ${bare(f.n)} no longer count${f.type=='clerks'?'':'s'} ${f.type=='clerks'?'themselves':'itself'} your ally.`)}if(!home)effects(t,f,false)}}}
export function monthlyHome(){for(const f of of(homeId()))effects(homeId(),f,true)}

// what you can do with a faction
export function act(twid,i,what,j){const L=of(twid),f=L[i];if(!f)return'';
 if(what=='gift'){const c=Math.round(f.wealth*.2/10)*10+50;if(S.coin<c)return`A worthy gift costs ${c}.`;S.coin-=c;VE.fee(c);f.att=Math.min(100,f.att+15);f.wealth+=c/2;return`${f.leader} accepts your gift graciously. (+15 regard)`}
 if(what=='ally'){if(f.att<50)return`${f.leader} does not trust you enough yet (regard 50 needed).`;if(f.st=='yours')return'';f.st='ally';rivalsOf(L,f).forEach(o=>o.att-=10);log(`You swear friendship with the ${f.n}.`);return`You and ${f.leader} drink to an alliance. Their rivals take note.`}
 if(what=='feud'){const need=f.power*2;if(strength()<need)return`Crushing them needs strength ${need}.`;f.st='feud';f.att=-60;f.power=Math.max(5,f.power-25);f.wealth=Math.max(50,f.wealth-300);S.coin+=150;rivalsOf(L,f).forEach(o=>o.att+=10);log(`You move against the ${f.n}.`);return`Your men raid the ${f.n}. They are weakened, and they will not forget it.`}
 if(what=='back'){const o=L[j];if(!o||o===f)return'';if(S.coin<300)return'Backing them costs 300.';S.coin-=300;f.power=Math.min(100,f.power+10);f.att=Math.min(100,f.att+8);o.power=Math.max(5,o.power-10);o.att-=15;return`Your silver flows to the ${f.n}. The ${o.n} loses ground, and suspects you.`}
 if(what=='take'){const c=takeCost(f);if(f.att<80&&f.power>15)return'They must revere you (regard 80) or be broken (power 15 or less) before you can take them over.';if(S.coin<c)return`Buying out ${f.leader} costs ${c}.`;S.coin-=c;f.st='yours';f.att=100;f.leader='Your man';S.qfame=(S.qfame||0)+5;log(`The ${f.n} now answers to you.`);bus.emit('toast','The '+f.n+' is yours');return`${f.n}: the old master steps aside. Your own man takes the seat.`}
 if(what=='peace'){if(f.st!='feud')return'';if(S.coin<400)return'Making peace costs 400 in compensation.';S.coin-=400;f.st='neutral';f.att=0;return`Compensation paid. The feud with the ${f.n} is over.`}
 return''}
const rivalsOf=(L,f)=>L.filter(o=>RIVAL[o.type]==f.type||RIVAL[f.type]==o.type);
export const takeCost=f=>Math.round((f.wealth+f.power*20)/50)*50;
export const sway=twid=>of(twid).filter(f=>f.st=='yours').length;

const STL={neutral:'neutral',ally:'ally',feud:'feud',yours:'yours'};
export function html(twid,esc,bar){const L=of(twid);let h=`<h3>Local powers</h3><p class="hint">Who really runs ${twid==homeId()?'Qingshui':esc((TOWNS.find(t=>t.id==twid)||{}).n||'')}. They fight each other each month and remember how you treat them.</p>`;
 return h+L.map((f,i)=>{const T=TYPES[f.type];return`<div class="fac fac-${f.st}"><div class="fac-h"><i style="background:${T.icon}"></i><b>${esc(f.n)}</b><span class="fac-st">${STL[f.st]}</span></div>
  <small>${esc(T.n)}, led by ${esc(f.leader)}. ${esc(T.d)}</small>
  <div class="fac-r"><span>Power</span>${bar(f.power,'#8a2420')}<span>Regard</span>${bar(Math.max(0,(f.att+100)/2),f.att<0?'#c2412d':'#4f9a52')}</div>
  <small class="${f.st=='feud'?'bad':'ok'}">${f.st=='ally'||f.st=='yours'?esc(T.ally):f.st=='feud'?esc(T.feud):''}</small>
  <div class="fac-b">${f.st!='yours'?`<button class="mini" data-act="fac" data-t="${twid}" data-i="${i}" data-w="gift">Gift</button>`:''}${f.st=='neutral'?`<button class="mini" data-act="fac" data-t="${twid}" data-i="${i}" data-w="ally">Ally</button>`:''}${f.st!='feud'&&f.st!='yours'?`<button class="mini" data-act="fac" data-t="${twid}" data-i="${i}" data-w="feud">Crush (str ${f.power*2})</button>`:''}${f.st=='feud'?`<button class="mini" data-act="fac" data-t="${twid}" data-i="${i}" data-w="peace">Make peace (400)</button>`:''}${f.st!='yours'?`<button class="mini" data-act="fac" data-t="${twid}" data-i="${i}" data-w="take">Take over (${takeCost(f)})</button>`:''}${f.st!='feud'?L.filter((o,j)=>j!=i&&RIVAL[f.type]==o.type).map(o=>`<button class="mini" data-act="fac" data-t="${twid}" data-i="${i}" data-w="back" data-j="${L.indexOf(o)}">Back vs ${esc(TYPES[o.type].n.toLowerCase())} (300)</button>`).join(''):''}</div></div>`}).join('')}
