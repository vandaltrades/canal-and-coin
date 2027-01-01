import {selectPost,borderHTML,frontierOrder} from './border.js';
import {atlas as songAtlas} from './songAtlas.js';
import {deploy as deployEscort,supply as sendAid,roads as reliefRoads} from './camps.js';
import {evacuate,reliefHTML} from './relief.js';
import {position as flightPosition} from './displacement.js';
import {mergeDamage} from './siegeDamage.js';
import {civicReport,dispatch,repairsHTML} from './reconstruction.js';
import * as GRADE from './grade.js';
import {warehouseEvent} from './q2/shelves.js';
import {portrait as careerPortrait} from './q2/wardrobe.js';
import * as TH from './teahouse.js';
import * as HO from './hosting.js';
import * as RS from './restaurant.js';
import * as CT from './carts.js';
import {load as RLOAD} from './realm.js';
import * as PA from './pacts.js';
import * as TN from './town.js';
import * as TS from './townstock.js';
import * as RL from './realmlife.js';
import * as BT from './battle.js';
import * as WX from './weather.js';
import * as QR from './quarrels.js';
import * as OP from './outposts.js';
import * as WAR from './war.js';
import * as SHP from './shops.js';
import * as TRP from './troops.js';
import * as ADM from './admin.js';
import * as GD from './guide.js';
import * as SF from './shopfront.js';
import * as AU2 from './auction.js';
import * as YM from './yamen.js';
import * as FA from './factions.js';
import * as FAM from './family.js';
// ui.js: the HTML layer around the map: top bar, side panel, tool tray, dialogs
import {S,bus,save,log,saveSlot,loadSlot,undoSlot,exportSave,exportName,importSave,restoreBackup} from './state.js';
import * as R from './rumours.js';
import * as RV from './rival.js';
import * as CV from './convoy.js';
import * as TMS from './teams.js';
import * as SUP from './supply.js';
import * as OWN from './owned.js';
import * as MK from './market.js';
import * as GU from './guests.js';
import * as TR from './ruins.js';
import * as SE from './secrets.js';
import * as JK from './jingkang.js';
import * as DN from './den.js';
import * as HH from './household.js';
import * as DT from './dicetable.js';
import {B,GOODS,GN,TOOLS,PATHS,TOWNS,LAIRS,EXPORTS,CAP,MONTH_S,qty} from './data.js';
import {BLD,SP,BIG,gName,itemImg} from './art.js';
import {landName} from './land.js';
import {reserve,horseCargo,horseStrength,DAY_S} from './trade.js';
import {WALLS,wallTier,wallPlan,count as tcount} from './town.js';
import {posts as wallPosts} from './wallguards.js';
import * as FR from './frontier.js';
import * as ARM from './armies.js';
import * as VETU from './veterans.js';
import * as JHU from './jinhost.js';
import * as ENC from './encounters.js';
import {CITIES} from './city.js';
import {STATS,hstat,lvl,lv,ACH,fame,title,active,questOf,offerFor,accept,ready,handIn,drop,boardFor,takeBoard,here as qHere,finishHere} from './quests.js';
import {titleHTML,startTitle,CHIP,GROUPS,slotsHTML,ago} from './menu.js';
import {genPerson,portrait,talkLine,newsLine} from './villagers.js';
import {resetRuntime,pop,count,totals,storeCap,cost,needOf,bld,blds,porters,door,ZONES,at,porterTarget,builders,crewSize} from './town.js';
import {strengthParts,strength,partyCap,armyOpen,defense,jinPower,cargoCap,cargoUsed,cargoSum,fight,ranks,PLANS,planStats,battleCtx,nextTarget,cavalryEdge,GOALS,tnow,pickTale,resolve,TALES,PETITIONS,newGame} from './game.js';
import {heroTown,priceAt,trade,load,MODE,priceOf,have,winTown,deed,throne,THRONE,hero,removeBand,ENEMY,realmPath,travelTo,pathDays,cdLeft,whenAt,cancelRoute} from './realm.js';

import * as ST from './story.js';
import * as CO from './court.js';
import * as HN from './hints.js';
import * as OPN from './opening.js';
import * as SH from './shipping.js';
import * as EX from './exam.js';
import * as FT from './fortress.js';
import * as VE from './venture.js';
import * as LD from './leads.js';
import * as CR from './crafts.js';
import * as HE from './heirs.js';
import * as EN from './envoy.js';
import * as MA from './martial.js';
import * as CAR from './career.js';
import * as WL from './wildlife.js';
import * as UN from './undertake.js';
import * as GA from './garrisons.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString();
const row=(a,b,cl='')=>`<div class="row"><span>${a}</span><span class="${cl}">${b}</span></div>`;
const bar=(v,col)=>`<span class="bar"><i style="width:${Math.max(0,Math.min(100,v))}%;background:${col}"></i></span>`;
export const ui={zoom:2,tool:null,plan:false,modalOpen:false,ctx:null,tab:'here',speed:1,mode:'town',
 setZoom(z){this.zoom=Math.max(1,Math.min(4,Math.round(z*4)/4));for(const k of['town','realm']){const sc=window.game&&window.game.scene.getScene(k);if(sc&&sc.cameras&&sc.cameras.main)sc.cameras.main.setZoom(this.zoom)}},
 toast(s){if(!s)return;const e=$('#toast');e.textContent=s;e.style.display='block';clearTimeout(this.tt);this.tt=setTimeout(()=>e.style.display='none',3500)},
 tip(s,p){const e=$('#tip');if(!s){e.style.display='none';return}e.textContent=s;e.style.display='block';e.style.left=(p.x+14)+'px';e.style.top=(p.y+14)+'px'},
 setTool(k){this.tool=k;if(!k)this.tip('');tools();this.tab='here';this.refresh()},
 show(ctx){this.ctx=ctx;this.tab='here';if(ctx&&window.autoPanel)window.autoPanel(false);this.refresh()},
 refresh(){top();pane();tabs();HN.seen[this.tab]=1;HN.render($('#hints'));opp()},
 guide(g){this.modal(GD.html(g,bIcon,esc));const c=$('#modal .card');if(c){c.classList.add('wide');c.scrollTop=g?c.querySelector('.gsel')?.offsetTop-10||0:0}},
 modal(html){$('#modal .card').classList.remove('wide');$('#modal .card').innerHTML=html;$('#modal').style.display='flex';this.modalOpen=true},
 close(){this.storyId=null;$('#modal').style.display='none';$('#modal').classList.remove('full');this.modalOpen=false;this.refresh();if(this.queue&&this.queue.length)setTimeout(()=>{if(!this.modalOpen&&this.queue.length)this.modal(this.queue.shift())},60)},
 talk(p,onEnd){const g=genPerson(p.seed,p.city),look=g.look,home=p.home?bld(p.home):null;p.met=(p.met||0)+1;const ctx={famine:S.famine&&!!S.foodWhy,jin:S.jin,tiger:S.zones&&S.zones[1],bandit:S.zones&&S.zones[2]};
  let pend=null;const qbtn=()=>{const q=questOf(p);if(pend)return`<button class="btn red" data-talk="qyes">Accept the errand</button><button class="btn" data-talk="qno">Not now</button>`;
   if(q)return(ready(q)?`<button class="btn red" data-talk="qin">Hand over: ${esc(q.ask)}</button>`:`<button class="btn" data-talk="qwhat">About your errand</button>`)+`<button class="btn" data-talk="qdrop">Give up the errand</button>`;
   return offerFor(p)?`<button class="btn red" data-talk="ask">Any troubles I can help with?</button>`:''};
  const draw=(line)=>{this.modal(`<div class="talk"><div class="tk-por"><img src="${portrait(look)}" alt=""></div><div class="tk-body"><h2>${esc(p.name)}</h2><p class="tk-meta">${esc(p.job)}, ${esc(p.temper)}${home?', lives in a house on the '+(home.y<14?'north':'south')+' side':', passing through'}${p.hired?', <b>working for you as a '+p.hired+'</b>':''}</p><div class="tk-mood">Mood <span class="bar"><i style="width:${p.mood}%;background:${p.mood>60?'#4f9a52':p.mood>35?'#e0a63a':'#c2412d'}"></i></span></div><div class="tk-say">${line.map(l=>`<p>“${esc(l)}”</p>`).join('')}</div>
   <div class="btns">${qbtn()}<button class="btn" data-talk="news">Ask for news</button><button class="btn" data-talk="gift" ${S.coin<10?'disabled':''}>Give 10 cash</button>${!p.hired&&!S.visiting?`<button class="btn" data-talk="hire">Hire as builder (4 a month)</button><button class="btn" data-talk="hirew">Hire for the workshops (4 a month)</button>`:''}${p.hired?`<button class="btn" data-talk="fire">Let them go</button>`:''}<button class="btn red" data-talk="bye">Farewell</button></div></div></div>`)};
  draw(talkLine(p,ctx));this.onTalk=a=>{if(a=='ask'){pend=offerFor(p);draw(pend?[pend.text]:['No, all is well.']);return}if(a=='qyes'&&pend){accept(pend);pend=null;draw(['Thank you! I knew the yamen would listen.']);this.refresh();return}if(a=='qno'){pend=null;draw(['I understand. Another time.']);return}
   if(a=='qwhat'){const q=questOf(p);draw([q.kind=='find'&&q.found?'You found it? Please, give it here!':q.kind=='letter'&&!q.delivered?'Has the letter reached '+(TOWNS.find(t=>t.id==q.town)||{}).n+' yet?':'Remember: '+q.ask]);return}
   if(a=='qin'){const q=questOf(p);const line=q&&handIn(q,p);draw([line||'Not quite yet, I think.']);this.refresh();return}if(a=='qdrop'){const q=questOf(p);if(q)drop(q);draw(['Oh. I see. I will manage somehow.']);this.refresh();return}
   if(a=='bye'){this.onTalk=null;this.close();onEnd&&onEnd();return}if(a=='news')draw([newsLine(p,ctx)]);if(a=='gift'&&S.coin>=10){S.coin-=10;p.mood=Math.min(100,p.mood+12);S.happy=Math.min(100,S.happy+.3);draw(['You are generous, prefect. I will remember this.'])}
   if(a=='hire'){p.hired='builder';draw(['A builder? I can carry, saw and lay tiles. When do I start?'])}if(a=='hirew'){p.hired='worker';TN.staffNow();draw(['The workshops? Steady pay. I will be there at first light.'])}if(a=='fire'){p.hired=null;p.mood=Math.max(0,p.mood-8);draw(['Very well. I will find other work.'])}this.refresh()}},
 gameMenu(){if(!S.town)return;save();this.modal(`<h2>Menu</h2><p>Your progress is also saved automatically every 20 seconds, whenever you travel and when you close the page. <b>Last saved: ${ago(S.savedAt)}</b>.</p>${slotsHTML(true)}<div class="btns"><button class="btn" data-close>Back to the game</button><button class="btn" data-quit>Save and quit to title</button></div>`)},
 title(save){this.modal(titleHTML(save));$('#modal').classList.add('full');startTitle()}};

// ---------- clock and purse panel ----------
const SEAS=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
// the Song day was told in twelve double-hours, each named for a branch of the zodiac
const SHI=[['Zi','Rat'],['Chou','Ox'],['Yin','Tiger'],['Mao','Rabbit'],['Chen','Dragon'],['Si','Snake'],['Wu','Horse'],['Wei','Goat'],['Shen','Monkey'],['You','Rooster'],['Xu','Dog'],['Hai','Pig']];
function hud(){if(!S.town||!$('#hud'))return;const day=Math.min(30,Math.floor((S.mt||0)/MONTH_S*30)+1);const fr=((S.dayT??DAY_S*.3)%DAY_S)/DAY_S;const hr=(6+fr*24)%24;const sh=SHI[Math.floor(((hr+1)%24)/2)];
 // v1.20: a compact seasonal clock: one line, details on hover
 const mo=S.m+1,od=mo+(mo==1?'st':mo==2?'nd':mo==3?'rd':'th');$('#hday').textContent=SEAS[S.m]+' · '+od+' month';$('#hyr').textContent='day '+day+', '+S.y;
 const h12=Math.floor(hr)%12||12,mi=Math.floor((hr%1)*6)*10;$('#htime').textContent=`${h12}:${String(mi).padStart(2,'0')}${hr<12?'am':'pm'}`;
 const hd=$('#hud .hd');if(hd)hd.title=`${SEAS[S.m]}, ${od} month, day ${day} of the Xuanhe era, ${S.y}. Hour of the ${sh[1]} (${sh[0]}).${ui.mode=='town'?' '+WX.label()+'.':''}`;
 $('#hud .hd').dataset.season=SEAS[S.m].toLowerCase();
 $('#hdial i').style.transform=`rotate(${fr*360-90}deg)`;$('#hdial').classList.toggle('night',hr<5||hr>=19);
 $('#hcoin').innerHTML=`<img src="${CHIP.cash}" alt=""><span>${String(Math.max(0,Math.floor(S.coin))).padStart(7,' ').split('').map(c=>`<b>${c==' '?'':c}</b>`).join('')}</span>`}
setInterval(()=>{try{hud()}catch(e){}},400);
// ---------- food balance (Alvin v0.93) ----------
function foodChip(){let f;const k=S.town,kp=S.people;if(S.visiting&&S.home){S.town=S.home.town;S.people=S.home.people}try{f=TN.foodStats()}finally{S.town=k;S.people=kp}
 const cl=S.foodStage=='famine'||S.foodStage=='hunger'||(f.trend<0&&f.left<=1)?'bad':f.trend<0&&f.left<=3||S.foodStage=='ration'?'warn':'ok';
 const st={ok:'',ration:' Rationing: houses have stopped growing.',hunger:' Some families went hungry last month.',famine:' Famine: families are leaving.'}[S.foodStage||'ok']||'';
 const ti=`Food in hand ${f.stock}. Last month made ${f.made}, used ${f.used} (families ${f.fam}). ${!f.stock?'No food left.':f.trend<0?'About '+f.left+' months left at this rate.':'Stocks are holding.'}${st} Details in the Ledger.`;
 return`<span class="gc food ${cl}" title="${esc(ti)}">${gName('rice','')}<b>${fmt(f.stock)}</b><small>${f.net>=0?'+':''}${f.net}</small></span>`}
export const encModal=k=>ui.modal(ENC.html(k));
export const armyModal=id=>ui.modal(ARM.html(id,esc,row));
export const orgModal=ids=>{const live=new Set((S.armies||[]).map(a=>a.id));ui.orgIds=ids.filter(i=>live.has(i));if(!ui.orgIds.length)ui.orgIds=(S.armies||[]).map(a=>a.id);ui.modal(ARM.orgHTML(ui.orgIds,esc,row))};
export function foodHTML(){const f=TN.foodStats();const L=Object.entries(f.uses).sort((a,b)=>b[1]-a[1]);
 const stage={ok:'Everyone is fed.',ration:'Rationing: less than a month of food left, so houses have stopped growing.',hunger:'Hunger: some families went without last month. Houses stop growing and mood falls.',famine:'Famine: most of the town has gone hungry two months running, and families are leaving.'}[S.foodStage||'ok'];
 return'<h3>Food</h3>'+(S.foodWarn?'<p class="bad">'+esc(S.foodWarn)+'</p>':'')+(S.foodWhy?'<p class="bad">'+esc(S.foodWhy)+'</p>':'')+'<p>'+stage+'</p>'+row('Food in hand',f.stock)+row('Families need a month',f.need)+row('Made last month',f.made)+row('Families ate',f.fam)+L.map(([k,v])=>row(esc(k),Math.round(v))).join('')+row('Balance',(f.net>=0?'+':'')+f.net)+(f.trend<0?row('Months left at this rate',f.left):'')}
// ---------- top bar ----------
function top(){if(!S.town)return;let P=pop(),here=null,use=0,cap=0;const sum=t=>Object.values(t).reduce((a,v)=>a+v,0);
 if(S.visiting&&S.home){here={n:(TOWNS.find(x=>x.id==S.visiting)||WAR.ec(S.visiting)||{}).n,p:P};const k=S.town,kp=S.people;S.town=S.home.town;S.people=S.home.people;try{P=pop();use=sum(totals());cap=storeCap()}finally{S.town=k;S.people=kp}}else{use=sum(totals());cap=storeCap()}
 // v1.20 (outside review): four groups instead of a row of loose numbers. Click a group for its page.
 const RL=S.rep_last,NET=RL?Math.round(RL.tax+RL.com+RL.trade+(RL.towns||0)+(RL.den||0)+(RL.shops||0)-RL.up-(RL.trib||0)-RL.imp):null;
 const rk=PATHS[S.path].ranks[S.rank][0].replace(/\s*\(.*\)$/,''),sf=Math.round((S.staff??1)*100);
 const ch=(img,v,ti,cl='')=>`<span class="gc ${cl}" title="${esc(ti)}">${img?`<img src="${CHIP[img]}" alt="">`:''}<b>${v}</b></span>`;
 const grp=(k,lab,go,ti,body)=>`<span class="grp g-${k}" data-go="${go}" title="${esc(ti)}"><em>${lab}</em><span class="gv">${body}</span></span>`;
 setH($('#chips'),
  grp('tre','Treasury','ledger','Treasury: cash in hand and last month\'s net income. Click for the Ledger.',ch('cash',fmt(S.coin),'Cash in hand','cash')+(NET!=null?`<small class="${NET<0?'bad':'ok'}">${NET>=0?'+':''}${fmt(NET)}/mo</small>`:''))+
  grp('pop','Population','people','Population of Qingshui: people, mood and food. Click for your residents.',ch('people',fmt(P),'People in Qingshui')+ch('mood',Math.round(S.happy),'Mood of the people',S.happy>60?'ok':S.happy>40?'':'bad')+foodChip())+
  grp('eco','Economy','stores','Economy: storage used and how many workshop jobs are filled. Click for your stores.',`<span class="gc ${use>cap?'bad':''}" title="Storage used / capacity"><i class="ico">倉</i><b>${fmt(use)}</b><small>/${fmt(cap)}</small></span><span class="gc ${sf<100?'bad':''}" title="Workshop jobs filled"><i class="ico">工</i><b>${sf}%</b></span>`)+
  grp('aut','Authority','hero',`Authority: ${PATHS[S.path].ranks[S.rank][0]}. Influence at court, your party's strength and the Jin threat. Click for your hero.`,`<span class="gc rk">${esc(rk)}</span>`+ch('influence',fmt(S.inf),'Influence at court')+ch('strength',strength(),'Your party\'s fighting strength')+`<span class="gc jinc ${S.jin>=70?'bad':''}" title="Jin threat ${Math.round(S.jin)}%: at 100% they invade${S.y<1123?' (the frontier holds until 1123)':''}"><img src="${CHIP.Jin}" alt=""><span class="jbar"><i style="width:${Math.min(100,S.jin)}%"></i></span></span>`)+
  (here?`<span class="chip away" title="The town you are visiting">In ${esc(here.n)}: <b>${fmt(here.p)}</b></span>`:''));
 $('#rank').textContent=PATHS[S.path].ranks[S.rank][0];$('#date').textContent='';
hud();
 $('#planBtn').style.display=ui.mode=='town'&&(!S.visiting||OWN.isOwned(S.visiting))?'':'none';{const eb=$('#econBtn');if(eb)eb.style.display=ui.mode=='realm'?'':'none'}$('#planBtn').classList.toggle('on',ui.plan);$('#modeBtn').textContent=ui.mode==='court'?'Exit court':ui.mode==='venue'?'Return to street':ui.mode=='town'?(S.visiting?'Leave the city':'Travel the realm'):(nearHome()?'Enter Qingshui':'Back to Qingshui');$('#modeBtn').classList.toggle('home',ui.mode=='realm');
 document.querySelectorAll('#spd button').forEach(b=>b.classList.toggle('on',+b.dataset.s==ui.speed))}
// v1.20 (outside review): seven tabs grouped into four: Character, Settlement, Realm, Records
export const TABG={chr:[['hero','Hero'],['people','People']],set:[['here','Here'],['stores','Stores']],rlm:[['realm','Realm']],rec:[['story','Chronicle'],['ledger','Ledger']]};
const grpOf=t=>Object.keys(TABG).find(g=>TABG[g].some(([k])=>k==t))||'set';
function hereLabel(){return ui.mode=='realm'?'On the road':S.visiting?((TOWNS.find(x=>x.id==S.visiting)||WAR.ec(S.visiting)||{}).n||'Here'):'Qingshui'}
function tabs(){const g=grpOf(ui.tab);ui.last=ui.last||{};ui.last[g]=ui.tab;document.querySelectorAll('.tabs [data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g==g));
 const sub=$('#subt');if(sub){const L=TABG[g];const h=L.length>1?L.map(([k,n])=>`<button data-t="${k}" class="${k==ui.tab?'on':''}">${esc(k=='here'?hereLabel():n)}${k=='story'?'<span class="badge sb" style="display:none"></span>':''}</button>`).join(''):'';if(sub.innerHTML!=h)sub.innerHTML=h;sub.style.display=h?'':'none'}
 const n=S.town?ST.unread():0;for(const bd of document.querySelectorAll('#storyBadge,#subt .sb')){bd.textContent=n>9?'9+':n;bd.style.display=n?'':'none'}}
let ICON={};
// v1.40: icons come from the game's own textures, so the build tray shows the same (supplied) art as the town
const texImg=n=>{const g=window.game;return g&&g.textures.exists(n)?g.textures.get(n).getSourceImage():null};
function makeIcons(){if(!Object.keys(ICON).length&&window.game&&game.textures.exists('b_H2')){for(const k of TOOLS){const n=BIG[k]?'big_'+k+'_roof':k=='yard'?'b_yard':BLD[k]?'b_'+k:BLD[k+'0']?'b_'+k+'0':k=='house'?'b_H2':k=='paddy'?'b_pd_grow0':k=='tea'?'b_tea0':k=='kiln'?'b_kiln0':null;const c=n&&texImg(n);
  const cv=document.createElement('canvas');cv.width=48;cv.height=48;const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
  if(c){const sc=Math.min(48/c.width,48/c.height);const w=Math.round(c.width*sc),h=Math.round(c.height*sc);x.drawImage(c,0,0,c.width,c.height,(48-w)>>1,48-h,w,h)}
  else{x.fillStyle=k=='road'?'#a8845a':k=='canal'?'#4f98c4':'#c2412d';x.fillRect(8,16,32,28);x.fillStyle=k=='road'?'#bf9c70':k=='canal'?'#80c2e2':'#f4e8d0';if(k=='bull'){x.fillRect(14,28,20,4)}else x.fillRect(12,20,24,4)}ICON[k]=cv.toDataURL()}}}
const bIcon=k=>{makeIcons();return ICON[k]||''};
function tools(){const tr=$('#tools');tr.style.display=ui.plan&&ui.mode=='town'?'flex':'none';if(!ui.plan){ui._planOpen=0;ui.tip('');return}if(!ui._planOpen){ui._planOpen=1;HN.onBuildOpen();const hg=HN.group();if(hg)ui.group=hg}ui.group=ui.group||'Homes';
 makeIcons();
 // Alvin: other paths' buildings are hidden entirely, not shown locked
 const GR=GROUPS.map(([g,l])=>[g,l.filter(k=>B[k]&&(!B[k].path||B[k].path==S.path))]).filter(g=>g[1].length);if(!GR.some(g=>g[0]==ui.group))ui.group='Homes';
 const P=pop(),list=(GR.find(g=>g[0]==ui.group)||GR[1])[1];
 tr.innerHTML=`<div class="tgroups">${GR.map(([g])=>`<button class="tg ${g==ui.group?'on':''}" data-g="${g}">${g}</button>`).join('')}</div><div class="titems">`+list.map(k=>`<button class="tool ${k==ui.tool?'on':''} ${needOf(k)&&P<needOf(k)?'lock':''}" data-k="${k}" title="${esc(B[k].n)}${B[k].d?': '+esc(B[k].d):''}"><img alt="" src="${ICON[k]}"><span>${esc(B[k].n)}</span><small>${cost(k)} cash${B[k].mat?' + '+Object.entries(B[k].mat).map(([g,n])=>qty(n,g)).join(', '):''}</small>${needOf(k)&&P<needOf(k)?`<em>needs ${needOf(k)} people</em>`:''}</button>`).join('')+'</div>'}

// ---------- side panel ----------
function pane(){const p=$('#pane');if(!S.town)return;if(p.contains(document.activeElement)&&document.activeElement.tagName=='SELECT')return;
 setH(p,ui.tab=='here'?here():ui.tab=='stores'?storesP():ui.tab=='realm'?realmP():ui.tab=='hero'?heroP():ui.tab=='people'?peopleP():ui.tab=='story'?storyP():ledger())}
// v1.21 lag fix: only touch the DOM when the panel's markup really changed
function setH(el,h){if(el._h!==h){el._h=h;el.innerHTML=h}}
function storyP(){const sub=ui.sub||'chron';let o=`<div class="subtabs"><button class="mini ${sub=='chron'?'on':''}" data-act="sub" data-s="chron">Chronicle</button><button class="mini ${sub=='court'?'on':''}" data-act="sub" data-s="court">Factions</button><button class="mini ${sub=='und'?'on':''}" data-act="sub" data-s="und">Undertakings${UN.U().act.length?' ('+UN.U().act.length+')':UN.U().offers.length?' (new)':''}</button></div>`;
 if(sub=='court')return o+CO.html(esc,row,bar);if(sub=='und')return o+UN.html(esc);
 const L=ST.list();if(!L.length)return o+'<p class="hint">Nothing has happened yet. Great events, envoys and the court\'s doings will be written here instead of interrupting you.</p>';
 return o+'<p class="hint">Events land here without stopping the game. Open one to read it or answer it.</p>'+L.map(e=>`<button class="story ${e.read?'':'new'} ${e.ask&&!e.done?'ask':''}" data-act="story" data-id="${e.id}"><b>${e.title}</b><small>${esc(e.when)}${e.kind=='court'?' · envoy':''}${e.ask&&!e.done?' · <i>needs an answer</i>':!e.read?' · <i>new</i>':''}</small></button>`).join('')}
const dbgBooks=()=>EX.books();
function routeTo(id){const tw=TOWNS.find(t=>t.id==id);if(!tw)return;if(S.visiting==id||(!S.visiting&&tw.home&&ui.mode!='realm')){ui.toast('You are already in '+tw.n+'.');return}if(ui.mode!='realm')bus.emit('leaveTown');setTimeout(()=>{const r=travelTo(tw.x,tw.y+1,'town',tw.n);if(r.err){ui.toast(r.err);return}if(!ui.speed){ui.speed=1;ui.refresh()}ui.toast('On the road to '+tw.n+': about '+pathDays(r.path)+' days.');bus.emit('routeSet',r)},400)}
ui.routeTo=routeTo;
// v1.17 (Alvin: getting back into Qingshui was not signposted): within two tiles of home the top button walks straight in;
// from anywhere else it sets the road home, and arriving there enters the town
function nearHome(){const tw=TOWNS.find(t=>t.home);if(!tw||ui.mode!='realm')return false;const h=heroTown();if(h&&h.home)return true;const dx=S.hero.rx-tw.x,dy=S.hero.ry-tw.y;return dx>=-2&&dx<=3&&dy>=-2&&dy<=3}
function goHomeTown(){if(ui.mode!='realm')return;if(nearHome()){cancelRoute();bus.emit('enterTown');return}routeTo(TOWNS.find(t=>t.home).id)}
ui.goHomeTown=goHomeTown;ui.nearHome=nearHome;
// v1.17 (Alvin: soldier combat was unreachable): a lair named in the career leads has a button that sets the road to it
function routeLair(id){const L=LAIRS.find(l=>l.id==id);if(!L)return;if(S.lairs[id]){ui.toast(L.n+' is already cleared.');return}if(ui.mode!='realm')bus.emit('leaveTown');
 setTimeout(()=>{const r=travelTo(L.x,L.y,'lair',L.n);if(r.err){ui.toast(r.err);return}if(!ui.speed){ui.speed=1;ui.refresh()}const st=strength();ui.toast(`On the road to ${L.n}: about ${pathDays(r.path)} days. Your party ${st} against about ${L.str}${st<L.str?': hire men first, or choose a careful approach':''}.`);bus.emit('routeSet',r);bus.emit('lairTarget',id)},400)}
ui.routeLair=routeLair;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lair]');if(b){e.stopPropagation();routeLair(b.dataset.lair)}const h=e.target.closest&&e.target.closest('[data-gohome]');if(h)goHomeTown();const dk=e.target.closest&&e.target.closest('[data-desk]');if(dk)openDesk()},true);
// v1.18: the governor opens the yamen desk from the career card without walking into the hall
function openDesk(){if(ui.mode=='realm'||S.visiting){ui.toast('Your yamen desk is in Qingshui. Go home to hear cases and order duties.');return}const y=Object.values(S.town.bl).find(b=>b&&b.k=='yamen');if(!y){ui.toast('Qingshui has no yamen.');return}ui.tab='here';ui.show({type:'inside',id:y.id})}
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('hirefold'))ui.hireOpen=e.target.open},true);
// v1.20 (outside review): one tracked objective, the rest folded under "more goals". Track any of them instead.
function goalsHTML(){const open=GOALS.map((g,i)=>[g,i]).filter(([,i])=>!S.goals[i]).slice(0,3);if(!open.length)return'';
 return`<b>Town goals</b>`+open.map(([[t,,rw]])=>`<div class="cr">&#9675; ${t}${rw?` <span class="ok">(+${rw})</span>`:''}</div>`).join('')}
export function objectives(){const L=[];const add=(k,h)=>{if(h)L.push([k,h])};
 if(S.path=='fu'){const ur=OPN.urgent();if(ur)add('open',OPN.cardHTML(esc));add('order',VE.orderLine(esc));if(!ur)add('open',OPN.cardHTML(esc));add('opp',VE.oppOnly(esc));add('career',LD.merchHTML(esc))}
 else add('career',CAR.html(esc));
 add('goals',goalsHTML());return L}
const titleOf=h=>{const m=/<b>([^<]*)<\/b>/.exec(h);return m?m[1]:''};
let oppLast='';function opp(){const el=$('#opp');if(!el||!S.town)return;let h='';
 if(!ui.oppOff){const L=objectives();if(L.length){const i=Math.max(0,L.findIndex(([k])=>k==S.track));const pri=L.splice(i,1)[0];
  // v1.33 (art brief): the objective opens folded to one line (its title and next step) until clicked
  if(!ui.objOpen){const nx=(/&#9675;\s*([^<]*)/.exec(pri[1])||/○\s*([^<]*)/.exec(pri[1])||[])[1];h=`<button class="obj-fold" data-obj="open" title="Show the objective"><span class="obj-k">Objective &#9656;</span> <b>${esc(titleOf(pri[1]))}</b>${nx?`<span class="obj-nx">Next: ${esc(nx.trim())}</span>`:''}</button>`;L.length=0}
  else h=`<button class="obj-k obj-up" data-obj="close" title="Fold the objective">Objective &#9662;</button>`+pri[1];
  if(L.length){h+=`<button class="obj-more" data-obj="more">${ui.objMore?'&#9662;':'&#9656;'} ${L.length} more goal${L.length>1?'s':''}: ${L.map(([,x])=>esc(titleOf(x).replace(/^(Your )?career: /i,'Career: '))).join(' · ')}</button>`;
   if(ui.objMore)h+=L.map(([k,x])=>`<div class="obj-sec"><button class="mini obj-tr" data-obj="track" data-k="${k}" title="Make this the tracked objective">Track</button>${x}</div>`).join('')}}}
 if(h==oppLast)return;oppLast=h;el.innerHTML=h?h+'<button class="x" data-opp="off" title="Hide">&times;</button>':'';el.style.display=h?'block':'none'}
function duelOpen(){if(!MA.startDuel()){ui.toast('No challenge is waiting.');return}ui.modal(MA.html(esc));let busy=0,done=0;
 const loop=now=>{const cv=$('#duelcv');const D=MA.duel();if(!cv||!D||!ui.modalOpen)return;MA.draw(cv,now);
  if(D.done&&!done){done=1;D.result=MA.finish();ui.modal(MA.html(esc));ui.refresh()}else if(!D.busy&&!D.done&&!D.wait){D.wait=now+500}if(D.wait&&now>D.wait&&!D.busy&&!D.done){D.wait=0;MA.exchange(MA.autoMove());const lg=$('.duellog');if(lg)lg.innerHTML=MA.logHTML(esc)}busy=D.busy;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
const PORT={};const por=p=>PORT[p.seed]||(PORT[p.seed]=portrait(genPerson(p.seed,p.city).look));
function rivalP(){const r=RV.rival();let o=`<h3>Rival house: the ${r.n} clan of ${esc(TOWNS.find(t=>t.id==r.town).n)}</h3>`+row('Head of house',r.head)+row('Standing',RV.stance(r),r.hate>45&&!r.allied?'bad':'ok');
 if(r.ruined)return o+'<p class="hint">Their wharves and shops are yours now.</p>';
 o+=row('Their wealth',fmt(Math.max(0,r.wealth)))+row('Hostility',r.allied?'-':r.hate);
 if(!r.allied){o+=Object.entries(RV.MOVES).map(([k,m])=>`<div class="row"><span>${esc(m.n)}<br><small>${esc(m.d)}</small></span><span><button class="mini" data-act="rival" data-m="${k}" ${m.ok()?'':'disabled'}>Do it</button></span></div>`).join('');
  o+='<p class="hint">For a marriage alliance you need:</p>'+RV.MARRY.map(([n,d,f])=>`<div class="goal ${f()?'done':''}">${f()?'&#10003;':'&#9675;'} ${esc(d)}</div>`).join('')}
 if(r.log.length)o+='<p class="hint">'+r.log.map(esc).join('<br>')+'</p>';return o}
function heroP(){const h=hstat(),f=fame(),pa=PATHS[S.path];let o=careerPortrait(S)+`<h2>${esc(pa.ranks[S.rank][0])}</h2><p class="tk-meta">${esc(title())}. Renown ${f}.</p>`+GRADE.html(esc,pa.ranks[S.rank][0])+HE.html(esc)+CR.invHTML(esc);
 o+='<h3>Virtues</h3>'+Object.entries(STATS).map(([k,st])=>{const x=h[k]||0,L=lvl(x),nx=10*(L+1)*(L+1),pv=10*L*L;return`<div class="virt"><b>${st.cn}</b> ${st.n} <span class="lvl">Lv ${L}</span>${bar(Math.round((x-pv)/(nx-pv)*100),'#c2412d')}<small>${st.d}</small></div>`}).join('');
 const q=active();o+='<h3>Errands and tasks</h3>'+(q.length?q.map(x=>`<div class="goal ${ready(x)?'done':''}">${ready(x)?'&#10003;':'&#9675;'} ${esc(x.ask)} <small>for ${esc(x.gname)}${ready(x)&&x.kind!='supply'&&x.kind!='bandit'&&x.kind!='parcel'?', go back to them':''}</small></div>`).join(''):'<p class="hint">Villagers with a red ! above their heads need help. Notice boards in other towns post tasks too.</p>');
 o+=FAM.summary(esc)+HH.houseHTML(esc,bar);o+=rivalP();if((S.relics||[]).length)o+='<h3>Relics</h3>'+S.relics.map(k=>`<p><b>${esc(TR.RELICS[k].n)}</b><br><small>${esc(TR.RELICS[k].d)}</small></p>`).join('');
 const n=ACH.filter(a=>S.ach&&S.ach[a[0]]).length;o+=`<button class="fold" data-act="fold" data-f="deeds">${ui.deedsOpen?'&#9662;':'&#9656;'} Deeds (${n} of ${ACH.length})</button>`+(!ui.deedsOpen?'':`<div class="deeds">`+ACH.map(([id,t,d,,pts])=>{const on=S.ach&&S.ach[id];return`<div class="deed ${on?'on':''}" title="${esc(d)}"><b>${on?'&#9733;':'&#9734;'} ${esc(t)}</b><small>${esc(d)} (+${pts})</small></div>`}).join('')+'</div>');
 return o}
function peopleP(){const ps=Object.values(S.people||{});let o=`<h2>Residents</h2><p class="hint">${ps.length} people you know of. Click a villager in town to talk.</p>`;
 if(!ps.length)return o+'<p>No one has moved in yet. Houses fill as rice and work arrive.</p>';
 ps.sort((a,b)=>(b.met?1:0)-(a.met?1:0)||(b.mood||0)-(a.mood||0));
 return o+'<div class="folk">'+ps.map(p=>{const q=questOf(p),off=!q&&offerFor(p),hm=p.home&&bld(p.home);return`<div class="fk"><img src="${por(p)}" alt=""><div><b>${esc(p.name)}</b>${off?' <span class="bad">!</span>':''}<br><small>${esc(p.job)}, ${esc(p.temper)}${hm?', '+(hm.y<14?'north':'south')+' side':', moved away'}${p.hired?', <b>your '+p.hired+'</b>':''}${p.met?'':', not yet met'}</small>${bar(p.mood||0,p.mood>60?'#4f9a52':p.mood>35?'#e0a63a':'#c2412d')}${q?'<small>Errand: '+esc(q.ask)+'</small><br>':''}${S.visiting?'':SE.tags(p,esc)+HH.takeButtons(p,esc)}${p.ward?'<small><b>In your household</b></small>':''}</div></div>`}).join('')+'</div>'}
function matLine(b,j=b.site){return Object.entries(j.need).map(([g,n])=>`${GN[g]} ${j.have[g]||0}/${n}`).join(', ')}
function crewLine(b){const n=builders.filter(w=>w.job==b.id&&w.st=='work').length,c=builders.filter(w=>w.job==b.id).length;return n?n+' at work':c?c+' on the way':builders.length?'Waiting for a free builder':'No builders. Hire some from among your people.'}
function here(){if(ui.tool){const d=B[ui.tool];return`<h2>${esc(d.n)}</h2><p>${esc(d.d)}</p>`+row('Cost',fmt(cost(ui.tool))+' cash')+(d.mat?row('Materials',Object.entries(d.mat).map(([g,n])=>qty(n,g,1)).join(', ')):'')+(d.w?row('Workers',d.w):'')+(d.in?row('Uses',Object.entries(d.in).map(([g,n])=>qty(n,g,1)).join(' + ')):'')+(d.out?row('Makes',ui.tool=='mine'?'Ore from a vein it touches, otherwise stone':GN[d.out]):'')+(d.need?row('Unlocks at',needOf(ui.tool)+' people',pop()<needOf(ui.tool)?'bad':'ok'):'')+'<p class="hint">Porters will carry the materials to the site. Right-click or Esc to stop.</p>'}
 const c=ui.ctx;
 if(c&&c.type=='inside')return inside(bld(c.id));
 if(c&&c.type=='disc')return MA.gradHTML(c.id,esc,blds().filter(b=>!b.site&&!['road','house','canal','mpath','bridge','paddy','wheat','soy','greens','lotus','pepper','tea'].includes(b.k)).map(b=>[b.id,B[b.k].n+(count(b.k)>1?' at '+b.x+','+b.y:'')]));
 if(c&&c.type=='town')return townP(c.tw);
 if(c&&c.type=='fort')return FT.html(esc,row)||overview();
 if(c&&c.type=='site')return OP.html(c.id,esc,row);
 if(c&&c.type=='ecity')return WAR.cityHTML(c.id,esc,row,S.path=='wu'||S.path=='fu'&&(S.party.priv||0)>0)+repairsHTML(esc,c.id);
 if(c&&c.type=='building'){const b=bld(c.id);if(!b)return overview();const D=B[b.k];if(b.k=='shopf'&&!b.site&&!S.visiting)return SF.html(b,esc,row);let h=`<h2>${esc(D.n)}</h2>`;
  const cartH=(()=>{const cw=!S.visiting?TN.cartWants(b):{};const gs=Object.keys(cw);return gs.length?'<h3>From your carts</h3><p>'+gs.map(g=>`<button class="mini" data-act="cunload" data-id="${b.id}" data-g="${g}">Unload ${qty(cw[g],g)} here</button>`).join(' ')+'</p>':''})();
  if(b.upg)h+=row('Rebuilding with a tile roof',Math.round(b.upg.prog*100)+'%')+row('Materials',matLine(b,b.upg))+row('Builders',crewLine(b));
  if(b.site)h+=row('Building site',Math.round(b.site.prog*100)+'%')+row('Materials',matLine(b))+row('Builders',crewLine(b))+(TN.siteWhy(b)?`<p class="bad">${TN.siteWhy(b)}</p>`:'')+`<p><button class="mini ${b.prio?'on':''}" data-act="prio" data-id="${b.id}">${b.prio?'&#9733; Priority (click to clear)':'Make this a priority'}</button> <small class="hint">${b.site||b.upg?'Builders and porters go here first.':'Workers fill this first; porters fetch its inputs first and keep a bigger stock there.'}</small></p>`+(door(b)?'':'<p class="bad">Needs a road beside it so porters can reach it.</p>');
  else{if(!door(b)&&b.k!='road')h+='<p class="bad">Needs a road beside it.</p>';
   if(b.k=='house'){h+=row('Level',b.l||1)+row('Residents',b.p+' / '+CAP[b.l||1])+(b.why=='reach'?'<p class="bad">Not growing: the town has no storehouse to feed it from.</p>':b.why=='food'?'<p class="bad">Not growing: hungry. '+esc(S.foodWhy||'Every store, market and field ran out of food.')+' If most of the town goes hungry, families start leaving.</p>':b.why=='ration'?'<p class="bad">Not growing: the town is rationing food, with less than a month left in hand.</p>':b.why=='road'?'<p class="bad">Not growing: it needs a road beside it.</p>':b.why=='mood'?'<p class="bad">Not growing: the town is unhappy. If happiness falls much further, families leave.</p>':'')}
   if(D.w){const sf=b.prio?(S.staffP??1):(S.staff??1);h+=row('Staffing',Math.round(sf*100)+'%'+(b.prio?' (priority)':''),sf<1?'bad':'ok')+`<p><button class="mini ${b.prio?'on':''}" data-act="prio" data-id="${b.id}">${b.prio?'&#9873; Work priority (click to clear)':'Make this a work priority'}</button> <small class="hint">Workers fill this first; porters fetch its inputs first and keep a bigger stock there. Shown with a small pennant.</small></p>`}
   if(D.in)h+=row('Inputs waiting',Object.keys(D.in).map(g=>`${gName(g,GN[g])} ${b.inv[g]||0}`).join(', '))+(b.working?'':'<p class="bad">Waiting for porters to bring '+Object.keys(D.in).map(g=>GN[g].toLowerCase()).join(' and ')+'.</p>');
   if(b.k=='market'&&!b.site&&!S.visiting)h+=row('Stall rents','50 cash a month, plus what it sells','ok');
   if(SHP.SHOPS[b.k]&&!b.site&&!S.visiting)h+=SHP.html(b,row);
   if(b.k=='garrison'&&!b.site&&!S.visiting)return WAR.garrisonHTML(row,esc,partyCap(),armyOpen(),strengthParts)+VETU.html(row)+ARM.garrisonHTML(esc,row);
   if(b.k=='wuguan'&&!b.site&&!S.visiting)return MA.schoolHTML(esc,row);
   if(b.k=='archive'&&!b.site&&!S.visiting)h+=ADM.officeHTML(row,esc);
   if(b.k=='spyhall'&&!b.site&&!S.visiting)h+=ADM.spyHTML(row,esc);
   if(D.out)h+=row('Ready to carry',gName(D.out,`${qty(b.out,D.out,1)}`));if(D.kind=='make'&&!S.visiting)h+=CR.masterHTML(b,esc);if(D.kind=='store'&&!S.visiting&&!b.site)h+=loadHTML(b);else if(D.kind=='store'||b.k=='market'||b.k=='wharf'||b.k=='port')h+=stockList(b.st);if(D.enter)h+='<p class="hint">Walk through the door to go inside.</p>'}
  return h+cartH+`<p>${esc(D.d)}</p>`}
 if(c&&c.type=='zone'){const z=c.z;if(S.zones[z.id])return overview();const L=WL.alive(z.id);const cnt={};for(const b of L)cnt[WL.KINDS[b.k].n]=(cnt[WL.KINDS[b.k].n]||0)+1;return`<h2>${esc(z.n)}</h2><p>${esc(z.d)}</p>`+row('Still out there',Object.entries(cnt).map(([n,k])=>k+' '+n+(k>1?(n.endsWith('f')?'':'s'):'')).join(', ')||'none')+row('Bounty when cleared',z.loot+' cash')+`<p class="hint">The beasts prowl the slopes and attack anyone who comes close. Build a mountain path into the hills, walk in and fight: you strike anything in reach, and your yamen soldiers (${S.party.yamen||0}) come with you. Kill every one to clear the area.</p>`}
 if(c&&c.type=='lair'){const L=c.L;return`<h2>${esc(L.n)}</h2>`+row('Enemy strength',L.str)+row('Your strength',strength(),strength()<L.str?'bad':'ok')+row('Spoils','about '+L.loot)+`<p><button class="btn red" data-act="lair" data-l="${L.id}">Attack</button></p><p>Clearing it opens the highlands around it.</p><p><button class="btn" data-gohome>Back to Qingshui</button></p>`}
 return overview()}
// v1.16 (Alvin): your next goals come first on the Here tab; hiring labourers folds away lower down
function goalsCard(){const open=GOALS.map((g,i)=>[g,i]).filter(([,i])=>!S.goals[i]).slice(0,3);if(!open.length)return'';
 return`<div class="card2 goals"><b>Next goals</b>`+open.map(([[t,,rw]])=>`<div class="goal">&#9675; ${t}${rw?` <span class="ok">(+${rw})</span>`:''}</div>`).join('')+`<small class="hint">All goals are on the Hero tab.</small></div>`}
function overview(){const P=pop();if(ui.mode=='realm'){const tw=heroTown();return`<h2>On the road</h2>`+row('Party strength',strength())+`<div class="row wrap"><span>Cargo</span><span>${cargoSum()}</span></div>`+Object.entries(S.cargo).filter(([,n])=>n>0).map(([g,n])=>row(gName(g,GN[g]),n)).join('')+(()=>{const tw=TOWNS.find(t=>t.home);if(nearHome())return`<p><button class="btn red" data-gohome>Enter ${esc(tw.n)}</button></p><p class="hint">${esc(tw.n)} is right here, beside you.</p>`;const p=realmPath([Math.round(S.hero.rx),Math.round(S.hero.ry)],[tw.x,tw.y+1]);return`<p><button class="btn" data-gohome>Back to ${esc(tw.n)}${p?' ('+pathDays(p)+' days)':''}</button></p>`})()+(S.path=='wu'?(()=>{const L=LD.nearLair();return L?`<p><button class="btn" data-lair="${L.id}">Road to ${esc(L.n)}</button><br><small class="hint">Lair: strength about ${L.str}, spoils ${L.loot}. Your party ${strength()}.</small></p>`:''})():'')+'<p class="hint">Click a place on the map to travel there, or use WASD. Towns trade, hire and scheme. Lairs (the red-flag dens and forts) hold spoils, and danger.</p>'}
 if(S.visiting&&!TOWNS.find(t=>t.id==S.visiting)){const e=WAR.ec(S.visiting);return`<h2>${esc(e.n)}</h2><p class="hint">${WAR.ONAME[WAR.owner(e)]} city</p><p>${esc(e.d)}</p>`+row('People',fmt(P))+FR.foreignHint(e)+'<p class="hint">Walk its streets and talk to its people. Walk off the edge of the map to return to the road.</p>'}
 if(S.visiting){const tw=TOWNS.find(t=>t.id==S.visiting);return townP(tw).replace('</p>','</p>'+row('People',fmt(P))+(OWN.isOwned(tw.id)?'<p class="ok">This town is yours. Its streets stay as you leave them, and you can build here with the Build button: the headman buys the materials and its builders finish the work while you travel.</p>':'')+'<p class="hint">Walk its streets, talk to its people and take their errands. The market and notice board are below. Walk off the edge of the map to return to the road.</p>')}
 const RL=S.rep_last,NET=RL?Math.round(RL.tax+RL.com+RL.trade+(RL.towns||0)+(RL.den||0)+(RL.shops||0)-RL.up-(RL.trib||0)-RL.imp):null;return`<h2>Qingshui</h2>`+(NET!=null?row('Last month\'s income',(NET>=0?'+':'')+fmt(NET)+' cash <small class="hint">(see Ledger)</small>',NET<0?'bad':'ok'):'')+(GU.visiting()&&!S.visiting?`<div class="card2"><b>&#9733; ${esc(GU.visiting().n)}</b>, ${esc(GU.visiting().role.toLowerCase())}, is staying in town.${S.guest.met?'':` <button class="mini" data-act="guest">Meet</button>`}</div>`:'')+row('People',fmt(P))+row('Porters',porters.length+' (want '+porterTarget()+')')+row('Builders',crewSize()+' (a fifth of your '+pop()+' citizens'+(TN.streetB()?', '+TN.streetB()+' hired':'')+')')+row('Workers',TN.workerSupply()+' for '+TN.jobSlots()+' jobs ('+Math.round(TN.staffNow()*100)+'% filled)',(S.staff??1)<1?'bad':'ok')+row('Mood',Math.round(S.happy))+(()=>{const u=Object.values(totals()).reduce((a,v)=>a+v,0),c=storeCap();return row('Storage',u+' / '+c,u>c?'bad':'')+(u>c?`<p class="hint bad">Over capacity by ${u-c}: porters stop bringing goods in until you use some or build a storage yard or warehouse.</p>`:'')})()+(S.petition!=null?'<p class="ok">A petition waits at the yamen.</p>':'')+(S.tale!==tnow()?'<p class="ok">Something is stirring at the teahouse.</p>':'')+(S.town&&S.town.land?row('Land',landName(S.town.land)):'')+row('Walls',WALLS[wallTier()]+(wallTier()<3?' <small>(grows at '+[60,250,600][wallTier()]+' people)</small>':''))+(()=>{if(!wallTier())return'';const g=tcount('garrison'),P=wallPosts(wallPlan(),g);return`<p class="hint">${g?`Your garrison posts ${P.gate.length} guards at the gates`+(wallTier()>=3?` and ${P.top.length} sentries on the wall (up to 8 per garrison).`:'. Soldiers go up on the wall once it is grey brick.'):'Build a garrison and its soldiers will guard the gates.'}</p>`})()+`<details class="card2 hirefold" ${ui.hireOpen?'open':''}><summary><b>Hire labourers off the street</b></summary><p class="hint">Your citizens supply builders and workers as the town grows. When that is not enough, take on labourers from the street at a premium.</p><div class="row"><span>Builder: ${TN.hireFee('b')} cash now, ${TN.hireWage('b')} a month</span><span><button class="mini" data-act="shire" data-k="b" ${S.coin<TN.hireFee('b')?'disabled':''}>Hire</button>${TN.streetB()?'<button class="mini" data-act="unhire" data-k="b">Let one go</button>':''}</span></div><div class="row"><span>Workshop hand: ${TN.hireFee('w')} cash now, ${TN.hireWage('w')} a month</span><span><button class="mini" data-act="shire" data-k="w" ${S.coin<TN.hireFee('w')?'disabled':''}>Hire</button>${TN.streetW()?'<button class="mini" data-act="unhire" data-k="w">Let one go</button>':''}</span></div></details>`+'<p class="hint">Walk with WASD or click the map. Press Build (or B) to build. Walk through a hall\'s door to go inside.</p>'+powersFold(FA.homeId())}
// load carts from a store for trade with other towns; these loads stay aboard instead of auto-unloading
function loadHTML(b){const e=Object.entries(b.st||{}).filter(([,n])=>n>0);const room=cargoCap()-cargoUsed();const tl=S.tradeLoad||{};const tk=Object.keys(tl).filter(g=>Math.min(tl[g],S.cargo[g]||0)>0);
 return'<h3>Stock, and load carts for trade</h3>'+row('Cart space',cargoSum(),room>0?'ok':'bad')+(e.length?'<table class="ld">'+e.map(([g,n])=>`<tr><td>${gName(g,GN[g])}</td><td>${n}</td><td>${[5,20].map(k=>`<button class="mini" data-act="ldc" data-b="${b.id}" data-g="${g}" data-n="${k}" ${room<=0?'disabled':''}>+${k}</button>`).join('')}<button class="mini" data-act="ldc" data-b="${b.id}" data-g="${g}" data-n="all" ${room<=0?'disabled':''}>All</button></td></tr>`).join('')+'</table>':'<p>Nothing here to load.</p>')
 +(tk.length?`<p>Packed for trade: ${tk.map(g=>Math.min(tl[g],S.cargo[g])+' '+GN[g].toLowerCase()).join(', ')}. These stay on the carts until you sell them in another town. <button class="mini" data-act="ldoff">Unpack</button></p>`:'')+(CT.carts()?'<p class="hint">Walk out of town with your carts, then sell at a town where you hold a trade contract.</p>':'<p class="bad">You have no carts. A cartwright makes them from planks and a horse.</p>')}
function stockList(st){const e=Object.entries(st||{}).filter(([,n])=>n>0);return e.length?'<h3>Stock</h3>'+e.map(([g,n])=>row(gName(g,GN[g]),n)).join(''):'<p>Empty.</p>'}
function inside(b){if(!b)return overview();if(b.k=='shopf'&&!S.visiting)return SF.html(b,esc,row);if(b.k=='garrison'&&!S.visiting)return WAR.garrisonHTML(row,esc,partyCap(),armyOpen(),strengthParts)+VETU.html(row)+ARM.garrisonHTML(esc,row);if(b.k=='wuguan'&&!S.visiting)return MA.schoolHTML(esc,row);if(b.k=='boatyard'&&!S.visiting)return`<h2>Boatyard</h2><p>The smell of tung oil and fresh-cut camphor. Shipwrights caulk a hull with lime and hemp.</p>`+SH.html(esc);if(b.k=='den')return DN.denHTML(esc,row);if(b.k=='jiulou'||b.k=='qinglou')return HO.venueHTML(b.k,esc,row)+(b.k=='jiulou'&&!S.visiting?'<h3>Wine counter</h3>'+SHP.html(b,row):'')+(b.k=='jiulou'?RS.html(esc,row,!S.visiting):'')+(GU.visiting()&&!S.guest.met&&!S.visiting?`<p><button class="btn red" data-act="guest">Receive ${esc(GU.visiting().n)} here</button></p>`:'');if(b.k=='manor')return FAM.manorHTML(esc,row,bar);const cap=partyCap();
 if(S.visiting&&(b.k=='yamen'||b.k=='warehouse'||b.k=='escort')){const tw=TOWNS.find(t=>t.id==S.visiting)||WAR.ec(S.visiting);return`<h2>${esc(B[b.k].n)} of ${esc(tw.n)}</h2><p>${b.k=='yamen'?'Clerks of the prefecture hurry past with petitions. The prefect here is not you, not yet.':b.k=='escort'?'The escort masters of '+esc(tw.n)+' size you up. Hire escorts at the notice board in the realm panel.':'Bales and jars stacked to the rafters. This city is rich.'}</p>`}
 if(b.k=='yamen'){let h='<h2>The yamen hall</h2><p>Clerks bow as you enter. Ledgers are stacked high on your desk.</p>';
  if(S.petition!=null){const pt=PETITIONS[S.petition];h+=`<div class="card2"><h3>${esc(pt.t)}</h3><p>${esc(pt.q)}</p>${pt.o.map((o,i)=>`<button class="btn" data-act="pet" data-o="${i}">${esc(o[0])}</button>`).join(' ')}</div>`}else h+='<p>No petitions today.</p>';
  h+=YM.html(esc,row);
  h+='<h3>Yamen soldiers</h3>'+row('Soldiers',S.party.yamen+' / '+cap.yamen)+`<p><button class="btn" data-act="hire" data-k="yamen" ${S.party.yamen<cap.yamen&&S.coin>=50?'':'disabled'}>Hire up to 10 (50 cash)</button></p><p class="hint">Each garrison raises the cap by 15. Upkeep 0.3 a month each.</p>`;
  h+='<h3>Army</h3>'+(armyOpen()?row('Soldiers',S.party.army+' / '+cap.army)+`<p><button class="btn" data-act="hire" data-k="army" ${S.party.army<cap.army&&S.coin>=300?'':'disabled'}>Levy up to 25 (300 cash)</button></p>`:`<p>The court lets you raise an army at rank ${S.path=='wu'?3:4}.</p>`);return h+(B.yamen.kind=='store'?loadHTML(b):stockList(b.st))}
 if(b.k=='teahouse'){let h='<h2>The teahouse</h2><p>Steam, chatter and the clack of a storyteller\'s blocks.</p>';h+=TH.html(esc,row,!S.visiting);if(!S.visiting)h+='<h3>Tea counter</h3>'+SHP.html(b,row);if(S.tale!==tnow()){const t=pickTale();const i=TALES.indexOf(t);h+=`<div class="card2"><h3>${esc(t.t)}</h3><p>${esc(t.q)}</p>${t.o.map((o,j)=>`<button class="btn" data-act="tale" data-i="${i}" data-o="${j}">${esc(o[0])}</button>`).join(' ')}</div>`}else h+='<p>Nothing new this month. Come back next month.</p>';
  h+='<h3>Overheard</h3><p>'+rumor()+'</p>'+rumourBox(TOWNS.find(t=>S.visiting?t.id==S.visiting:t.home));return h}
 if(b.k=='escort')return`<h2>Escort agency</h2><p>Banners of the agency hang over racks of spears. The master bows.</p>`+row('Biaoju with you',S.party.biaoju+(S.party.biaoju?' ('+S.party.bjT+' months left)':''))+`<p><button class="btn" data-act="deed" data-a="escort">Hire 10 escorts for 3 months (120)</button></p><p class="hint">Escorts fight at twice the strength of yamen soldiers.</p>`;
 // Alvin: the warehouse (any store you walk into) loads carts just like the stockpile and yard
 return`<h2>${esc(B[b.k].n)}</h2>`+(B[b.k].kind=='store'&&!S.visiting&&!b.site?loadHTML(b):stockList(b.st))}
// a rumour you can follow, in a teahouse or a town square
function rumourBox(tw){const r=R.rumourFor(tw);if(!r)return'';return`<div class="card2"><h3>A rumour</h3><p>${esc(r.text)}</p><button class="btn" data-act="follow" data-t="${tw.id}">Follow this rumour</button></div>`}
// news that moves prices, and where each good is cheapest and dearest right now
const BOARD=['rice','tea','silk','salt','porcelain','wine','arom','horse','iron','planks'];
function marketNews(){const N=MK.activeNews();let h='<h3>Market news</h3>'+(N.length?N.map(n=>`<p><b>${esc(n.n)}</b> <small>${n.left} mo</small><br><small>${esc(n.d)}</small></p>`).join(''):'<p class="hint">Quiet markets this month.</p>');
 const T=TOWNS.filter(t=>!t.home&&!t.jin);h+='<h3>Price board</h3><table><tr><th>Good</th><th>Cheapest</th><th>Dearest</th></tr>'+BOARD.map(g=>{const ps=T.map(t=>[t,priceAt(t,g)]).sort((a,b)=>a[1]-b[1]);const lo=ps[0],hi=ps[ps.length-1];return`<tr><td>${GN[g]}</td><td><small>${esc(lo[0].n)}</small> ${lo[1]}</td><td><small>${esc(hi[0].n)}</small> ${hi[1]}</td></tr>`}).join('')+'</table><p class="hint">Selling a lot in one town drives its price down for a few months. Buying drives it up.</p>';return h}
function leadsList(){const L=R.leads();if(!L.length)return'<p class="hint">Listen in teahouses and town squares for rumours worth following.</p>';const n=R.mi();
 return L.map(l=>{const left=l.exp-n;if(l.kind=='market')return row(esc(l.title),'tip, '+left+' mo');const d=R.daysTo(l);return`<div class="row"><span>${esc(l.title)} <small>${left} mo left</small></span><span><button class="mini" data-act="goto" data-x="${l.x}" data-y="${l.y}">${d==null?'No way':'Go ('+d+' days)'}</button></span></div>`}).join('')}
function rumor(){const r=[];if(S.jin>60)r.push('They say Jin riders have been seen crossing the Liao frontier.');for(const L of LAIRS)if(!S.lairs[L.id]){r.push('Travellers whisper about the '+L.n.toLowerCase()+'.');break}if(S.rep.outlaw<25)r.push('The bandit brothers curse your name over their wine.');if(S.rep.court>65)r.push('Word is the ministers speak well of you.');if(S.rep.people<35)r.push('People grumble about the prefect.');if(!S.zones[1])r.push('A tiger was seen in the hills north-west of town.');return esc(r[Math.floor(Math.random()*r.length)]||'Talk is of the price of rice.')}
function townP(tw){const idx=TOWNS.indexOf(tw);let h=`<h2>${esc(tw.n)}</h2>${tw.home?'':`<p class="hint">${esc(TS.label(tw))}</p>`}<p>${esc(tw.d)}</p>`+reliefHTML(esc,tw.id);
 if(tw.home)return h+`<p><button class="btn red" data-act="enter">Enter Qingshui</button></p>`;
 // v1.01 (Alvin: buy Song cities outright, at a price): shown first, for every Song town but the capital
 if(tw.own){const own=S.towns.includes(idx),g=(tw.pro||[]).find(x=>GN[x]),gn=g?(tw.tier=='hamlet'?2:tw.tier=='village'?3:6)+' '+GN[g].toLowerCase():'';
  h+='<div class="ownbox"><h3>'+(own?'Your town':'Own this town')+'</h3>'+(own?`<p class="ok">${esc(tw.n)} answers to you. Each month it pays ${tw.inc} cash and adds ${tw.def} to your defence.</p>`+SUP.ownHTML(tw,1,esc):
  `<p>Buy out its leading families and ${esc(tw.n)} is yours: ${tw.inc} cash a month and +${tw.def} defence. Owning towns is a road to the throne.</p>`+SUP.ownHTML(tw,0,esc)+(()=>{const ht=heroTown(),here=ht&&ht.id==tw.id||S.visiting==tw.id;return Object.keys(MODE).map(m=>{const pr=priceOf(tw.c,m);return`<button class="btn ${m=='cash'?'red':''}" data-act="win" data-t="${idx}" data-m="${m}" ${have(m)>=pr&&here?'':'disabled'}>${MODE[m].v} it: ${fmt(pr)} ${MODE[m].u}</button>`}).join(' ')+(here?'':`<p class="hint">Travel to ${esc(tw.n)} to strike the deal.</p>`)})())+'</div>'}
 if(tw.id=='kaifeng'&&!tw.jin){h+=`<div class="card2"><h3>The palace examination</h3>`+(EX.open()?`<p>The examination hall is open this spring. Ten questions on the Song and the classics: six right passes, ten makes you zhuangyuan.</p><button class="btn red" data-act="exam" ${(dbgBooks()<EX.BOOKS)?'disabled':''}>Sit the examination${dbgBooks()<EX.BOOKS?` (needs ${EX.BOOKS} books in your stores)`:''}</button>`:`<p>Held every three years. The next is in the spring (2nd to 4th month) of ${EX.next()}. Keep ${EX.BOOKS} books in your stores to sit it.</p>`)+(S.exam?`<p class="hint">Your best: ${S.exam.best} of 10${S.zhuangyuan?', zhuangyuan':S.exam.passed?', jinshi':''}.</p>`:'')+'</div>'}
 if(CITIES[tw.id]&&!S.visiting)h+=`<p><button class="btn red" data-act="city">Walk into ${esc(tw.n)}</button></p>`;if(tw.act.includes('border'))h+=FR.borderHTML(tw,esc,row);
 h+=WAR.campTownHTML(tw,esc,row);h+=GA.townHTML(tw,esc,row);
 if(tw.jin){return h+'<p class="bad">Jin banners fly over the walls.</p>'+(tw.act.includes('recapture')?`<p><button class="btn red" data-act="deed" data-a="recapture">Storm the walls (strength ${S.path=='wu'?700:1000})</button></p>`:'')}
 const pk=PA.has(tw.id);const Q=ui.qty||5;h+=VE.ventureHTML(tw,esc)+AU2.html(tw,esc)+'<h3>Market</h3>'+PA.html(tw,esc)+(pk?`<div class="qty">Quantity ${[1,5,10,20,'Max'].map(v=>`<button class="mini ${v==Q?'on':''}" data-act="qty" data-v="${v}">${v}</button>`).join('')}</div>`:'')+'<table><tr><th>Good</th><th>Price</th><th>Stock</th><th>Carried</th><th></th></tr>'+GOODS.filter(g=>!['water','clay','mulb','leaves','cocoon','cart','barge'].includes(g)&&(TS.stock(tw,g)>0||(S.cargo[g]||0)>0||tw.dem&&tw.dem.includes(g))).sort((a,c)=>pk?(PA.allows(tw.id,c)-PA.allows(tw.id,a)):0).map(g=>`<tr><td>${gName(g,GN[g])}${tw.pro&&tw.pro.includes(g)?' <small class="ok">cheap</small>':tw.dem&&tw.dem.includes(g)?' <small class="bad">wanted</small>':''}${R.tipAt(tw.id,g)?' <small class="bad">dear this season</small>':''}${VE.reserved(tw,g)?` <small class="ok">your order: ${VE.reserved(tw,g)} still owed</small>`:''}${RV.slumpAt(tw.id,g)?' <small class="ok">glutted</small>':''}</td><td>${priceAt(tw,g)}</td><td>${TS.stock(tw,g)||'<small class="hint">none</small>'}</td><td>${S.cargo[g]||0}</td><td>${pk&&!PA.allows(tw.id,g)?'<small class="hint">not in contract</small>':pk?`<button class="mini" data-act="buy" data-g="${g}">Buy</button><button class="mini" data-act="sell" data-g="${g}" ${(S.cargo[g]||0)>=1?'':'disabled'}>Sell</button>`:''}</td></tr>`).join('')+'</table>'+row('Cargo',cargoSum())+LD.townHTML(tw,esc);
 h+=rumourBox(tw);h+=powersFold(tw.id);
 {const hq=qHere(tw),bq=boardFor(tw);if(hq.length||bq){h+='<h3>Notice board</h3>';for(const q of hq)h+=`<p>${esc(q.ask)}<br><button class="btn red" data-act="qfin" data-q="${q.id}">${q.kind=='letter'||q.kind=='parcel'?'Deliver it':'Report and hand over'}</button></p>`;
  if(bq)h+=`<p>${esc(bq.text)}<br><small>${esc(bq.ask)} Reward: ${bq.rw.coin} cash, ${STATS[bq.rw.stat].n} +${bq.rw.xp}.</small><br><button class="btn" data-act="qboard">Take the task</button></p>`}}
 const acts={court:'Present gifts at court (100)',lecture:'Lecture at the academy',escort:'Hire 10 biaoju escorts (120)',merc:'Hire 10 mercenaries (250, 12 a month)'};h+='<h3>Here you can</h3>'+tw.act.filter(a=>acts[a]).map(a=>{const ck=a=='lecture'?'lec_'+tw.id:a=='court'?'court':null;const left=ck&&cdLeft(ck);return left?`<button class="btn" disabled>${acts[a]}</button><small> again ${whenAt(left)}</small>`:`<button class="btn" data-act="deed" data-a="${a}">${acts[a]}</button>`}).join(' ');

 // The court moves south when Kaifeng is held by the Jin.
 if(!S.emperor&&(tw.cap||tw.id==='linan'&&S.linan&&TOWNS.find(t=>t.id==='kaifeng')?.jin)){const can=S.rank>=3&&S.towns.length>=3;h+='<h3>The Dragon Throne</h3><p>'+(can?'The throne is within reach.':'Reach the fourth rank of your path and hold three towns.')+'</p>'+Object.keys(THRONE).map(m=>{const pr=Math.ceil(THRONE[m][0]*(S.path==MODE[m].p?.6:1));return`<div style="margin:4px 0"><button class="btn ${can?'red':''}" data-act="throne" data-m="${m}" ${can&&have(m)>=pr?'':'disabled'}>${THRONE[m][1]}: ${fmt(pr)} ${MODE[m].u}</button></div>`}).join('')}
 return h}
const GIC={};function gIcon(g){if(GIC[g])return GIC[g];const live=window.game&&game.textures.exists('i_'+g),c=itemImg(g);const u=c?c.toDataURL():'';if(live)GIC[g]=u;return u}
function storesP(){const t=totals();let h='<h2>Stores and treasury</h2><table><tr><th>Good</th><th>In store</th><th>Price</th><th>Export</th></tr>'+GOODS.filter(g=>g!='cart').map(g=>`<tr><td><span class="gi"><img src="${gIcon(g)}" alt="">${GN[g]}</span></td><td>${t[g]}</td><td>${S.price[g].toFixed(0)}</td><td>${EXPORTS.includes(g)?`<input type="checkbox" data-exp="${g}" ${S.exp[g]?'checked':''} aria-label="Export ${GN[g]}">`:''}</td></tr>`).join('')+'</table>';
 h+=row('Carrying',cargoSum())+(CT.cargoOf()&&!S.visiting?`<p>${CT.cargoOf()} loads still on your carts. <button class="mini" data-act="unloadc">Unload into stores</button></p>`:'')+row('Keep in reserve',`<select id="keep">${[0,5,10,20,40].map(v=>`<option ${v==S.keep?'selected':''}>${v}</option>`).join('')}</select>`)+'<p class="hint">Porters carry ticked goods above the reserve to your wharf or trade office. A boat buys them each month.</p>';
 h+=`<h3>Tax rate: <span id="taxv">${Math.round(S.tax*100)}</span>%</h3><input type="range" id="tax" min="0" max="30" value="${Math.round(S.tax*100)}">`;
 h+=row('Import aromatics',`<input type="checkbox" id="imp" ${S.imp?'checked':''} ${count('port')?'':'disabled'}>`);
 h+='<h3>Jiaozi paper money 交子</h3>'+row('Notes issued',fmt(S.notes))+(S.notes?row('Cash reserve behind them',Math.round(reserve()*100)+'%',reserve()<.33?'bad':'ok'):'')+row('Inflation',Math.round(S.infl*100)+'%')+'<p class="hint">Notes give you cash now and make merchants pay 8% more. Keep at least a third of the notes in cash, or prices climb every month.</p>'+(count('exchange')?`<button class="btn red" data-act="print">Issue 300</button> <button class="btn" data-act="redeem" ${S.notes>=300&&S.coin>=315?'':'disabled'}>Redeem 300 (315)</button>`:'<p>Build an exchange to issue notes.</p>');return h}
function jkBox(){const m=JK.monthsLeft(),seen=JK.EVENTS.filter(e=>S.jk&&S.jk[e.id]);let h='<h3>The Jingkang clock</h3>';
 h+=m>0?row('Until the fall of Kaifeng',Math.floor(m/12)+' yr '+(m%12)+' mo',m<24?'bad':''):row('Kaifeng',S.restored?'saved by your army':'fallen to the Jin',S.restored?'ok':'bad');
 h+=row('Your readiness',JK.readiness()+' / 100',JK.readiness()<50?'bad':'ok');if(seen.length)h+='<p class="hint">'+seen.map(e=>esc(e.t)).join('<br>')+'</p>';
 return h+(m>0?'<p class="hint">Readiness rises with defence against the Jin army, walls, influence, cash reserves, towns you hold and allies.</p>':'')}
function powersFold(id){const o=ui.powersOpen;return`<button class="fold" data-act="fold" data-f="powers">${o?'&#9662;':'&#9656;'} Local powers: guilds, clans and gangs</button>`+(o?FA.html(id,esc,bar).replace(/<h3>Local powers<\/h3>/,''):'')}
function realmP(){const pv=RL.summary();let h='<h2>The realm, '+S.y+'</h2>'+(ui.mode==='realm'?'<button class="btn" data-act="songAtlas">Imperial atlas</button>'+borderHTML(esc):'')+reliefHTML(esc)+repairsHTML(esc)+drills()+`<p><button class="btn red" data-ec="open">Economy, stock and trade teams</button></p>`+(pv.length?'<h3>Your patron villages</h3>'+pv.map(p=>row(esc(p.n),GN[p.g]+' monthly'+((S.rpl[p.id]||{}).threat?' <b class="bad">bandits!</b>':''))).join(''):'<p class="hint">Hamlets, nomad camps and landmarks dot the map. Become a hamlet\'s patron and it sends food or materials home every month.</p>')+ARM.listHTML(esc)+GA.listHTML(esc)+JHU.listHTML(esc)+OP.legendHTML()+jkBox()+row('Jin threat',Math.round(S.jin)+'%',S.jin>75?'bad':'')+row('Next Jin army',jinPower())+row('Your defence',defense(),defense()<jinPower()?'bad':'ok');h+=`<button class="fold" data-act="fold" data-f="envoys">${ui.envoysOpen?'&#9662;':'&#9656;'} Envoy missions abroad${EN.missions().length?' ('+EN.missions().length+' under way)':''}</button>`+(ui.envoysOpen?EN.html(esc):'');
 const P=S.party;h+='<h3>Your party</h3>'+row('Hero',S.path=='wu'?25:10)+(S.hero.bonus?row('Companions',S.hero.bonus):'')+row('Yamen soldiers (x1)',P.yamen)+row('Biaoju escorts (x2)',P.biaoju)+row('Mercenaries (x3)',P.merc)+row('Army (x2)',P.army)+row('<b>Strength</b>','<b>'+strength()+'</b>');
 h+=SUP.realmHTML(esc,row)+'<h3>Towns</h3><p class="hint">Every Song town but Kaifeng can be bought outright: open it on the map.</p>'+TOWNS.filter(t=>!t.home).map(t=>{const own=S.towns.includes(TOWNS.indexOf(t));return`<div class="row"><span>${esc(t.n)} ${own?'<small class="ok">yours</small>':t.own&&!t.jin?'<small>'+fmt(priceOf(t.c,'cash'))+' to buy</small>':t.jin?'<small class="bad">Jin</small>':''}</span><span><button class="mini" data-act="goto" data-x="${t.x}" data-y="${t.y+1}">Travel</button></span></div>`}).join('');
 h+=marketNews();h+='<h3>Your caravans</h3>'+CV.convoys().map(c=>c.sup?row('Porters from '+esc((TOWNS.find(t=>t.id==c.from)||{n:'?'}).n),esc(c.lbl||'')+', '+CV.daysLeft(c)+' days'):row(esc(TOWNS.find(t=>t.id==c.to).n),(c.st=='out'?'going, ':'coming home, ')+CV.daysLeft(c)+' days')).join('')+TMS.teams().map(t=>row(esc(t.n),esc(TMS.status(t)))).join('')+`<p><button class="btn" data-act="cvform" ${S.visiting?'disabled':''}>Send a caravan from Qingshui</button> <button class="btn" data-ec="tab:teams">Trade teams</button></p>`;h+='<h3>Rumours you follow</h3>'+leadsList();{const M=TR.maps();h+='<h3>Treasure maps</h3>'+(M.length?M.map(id=>{const r=TR.RUINS.find(x=>x.id==id);return`<div class="row"><span>${esc(r.n)}</span><span><button class="mini" data-act="goto" data-x="${r.x}" data-y="${r.y}">Go</button></span></div>`}).join(''):'<p class="hint">Clear lairs and wild hills to find maps to old tombs and forts.</p>')}h+='<h3>Lairs</h3>'+LAIRS.map(L=>row(esc(L.n),S.lairs[L.id]?'<span class="ok">cleared</span>':'strength '+L.str)).join('');return h}
function ledger(){const pa=PATHS[S.path];let h=`<h2>Ledger</h2><h3>${pa.n}: ${pa.p}</h3><p>${pa.bonus}</p>`+pa.ranks.map(([t,,c],i)=>`<div class="goal ${i<=S.rank?'done':''}">${i<=S.rank?'&#10003;':'&#9675;'} ${t}${c&&i>S.rank?' <small>('+c+')</small>':''}</div>`).join('');
 const r=S.rep_last;if(r){const net=r.tax+r.com+r.trade+(r.towns||0)+(r.den||0)+(r.shops||0)-r.up-(r.trib||0)-r.imp;h+=foodHTML()+'<h3>Last month</h3>'+(r.leftTxt?'<p class="bad">'+esc(r.leftTxt)+'</p>':'')+(S.foodWhy&&!r.leftTxt?'<p class="bad">Some families went hungry. '+esc(S.foodWhy)+'</p>':'')+row('House tax','+'+fmt(r.tax-(r.stip||0)-(r.teaRent||0)))+(r.stip?row('Prefect\'s stipend','+'+fmt(r.stip)):'')+(r.teaRent?row('Teahouse rent','+'+fmt(r.teaRent)):'')+(r.mkBase?row('Market stall rents','+'+fmt(r.mkBase)):'')+row('Market sales','+'+fmt(r.com-(r.mkBase||0)))+(r.den?row('Gambling dens','+'+fmt(r.den)):'')+(r.shops?row('Your shops','+'+fmt(r.shops)):'')+row('Boats and ships bought','+'+fmt(r.trade))+(r.towns?row('Your towns','+'+fmt(r.towns)):'')+row('Upkeep and wages','-'+fmt(r.up))+(r.trib?row('Tribute','-'+fmt(r.trib),'bad'):'')+row('<b>Net</b>','<b>'+(net>=0?'+':'')+fmt(net)+'</b>',net<0?'bad':'ok')}
 h+='<h3>How the world sees you</h3>'+[['The people','people','#4f9a52'],['The court','court','#3b5590'],['Merchants','merch','#e0a63a'],['Outlaws','outlaw','#5a3a3a']].map(([n,k,c])=>row(n,bar(S.rep[k],c)+' '+Math.round(S.rep[k]))).join('');
 h+='<h3>Goals</h3>'+GOALS.map(([t,,rw],i)=>`<div class="goal ${S.goals[i]?'done':''}">${S.goals[i]?'&#10003;':'&#9675;'} ${t}${rw?' (+'+rw+')':''}</div>`).join('');

 return h+'<h3>Chronicle</h3><div class="log">'+S.log.map(s=>`<div>${esc(s)}</div>`).join('')+'</div><p><button class="btn" data-act="reset">Start a new game</button></p>'}

// ---------- events ----------
function ctxLine(en){const c=battleCtx(en);const t=[c.rough?'<b>Broken ground</b> (hills, forest or mountain)':'<b>Open ground</b>'];if(c.foeHorse)t.push('<b>enemy horsemen</b>');if(c.cav)t.push(`your cavalry: ${c.cav}${c.cavHeavy?' (cavalry-heavy)':''}`);if(c.vets)t.push(`veterans with you: ${c.vets}`);if(c.due)t.push(`<b>deadline:</b> ${esc(c.due.what)} in ${c.due.days} days`);return`<p class="hint">Circumstances: ${t.join(' · ')}</p>`}
const drillCities={kaifeng:'Kaifeng',yanjing:'Yanjing',dongjing:'Dongjing'};
const drills=()=>'<h3>Field exercise</h3><button class="btn" data-act="fieldDrill">Practise here</button><p class="hint">Fight on your current realm terrain with a training army. Your roster stays intact.</p><h3>Siege exercises</h3><p class="hint">Practise command without spending men or changing ownership.</p>'+Object.entries(drillCities).map(([id,n])=>'<button class="btn" data-act="exercise" data-id="'+id+'">'+n+'</button>').join(' ');
const leaveBattle='<button class="btn red" data-close>Continue</button>';
function command(title,stats,resolve,exercise=false){
 ui.modal(BT.html(esc(title)));
 stats.live=true;
 const campaign=stats.city&&!exercise&&!stats.field;
 if(campaign)stats.damage=S.siegeDamage?.[stats.city];
 const play=stats.field?BT.playField:BT.playSiege;
 play(stats,result=>{
  if(result.error)return '<p>Cannot load the battlefield. No battle was resolved.</p>'+leaveBattle;
  if(campaign&&result.damage?.length){
   S.siegeDamage??={};
   S.siegeCensus??={};S.siegeCensus[stats.city]=result.census;
   evacuate(stats.city,result.damage);
   mergeDamage(S.siegeDamage[stats.city]??={},result.damage)
  }
  const html=resolve(result);
  if(campaign&&result.damage?.length)save();
  return campaign&&result.damage?.length?html+civicReport(stats.city)+'<p>Siege damage recorded. See Realm → Reconstruction.</p>':html
 })
}
bus.on('commandField',order=>{
 order.accepted=true;if(ui.modalOpen)return;
 command(order.name,order.stats,d=>{
  const report=order.resolve(d);
  if(order.stats.frontier){ui.refresh();return '<h3>Frontier report</h3><p>'+esc(report)+'</p>'+leaveBattle}
  if(order.stats.aid){ui.refresh();return '<h3>Escort report</h3><p>'+esc(report)+'</p>'+leaveBattle}
  return '<h3>'+esc(d.reason)+'</h3><p>See the Chronicle for the army report.</p>'+leaveBattle
 })
});
function stormCapital(rise){
 const id=rise&&ui.storyId;
 const siege=JK.counterattack(rise);
 if(typeof siege==='string'){ui.toast(siege);return}
 command('The siege of Kaifeng',siege.stats,result=>{
  if(id)ST.answered(id);
  const report=siege.resolve(result);
  save();ui.refresh();
  return '<h3>'+esc(result.reason)+'</h3><p>'+esc(report)+'</p>'+leaveBattle
 })
}
bus.on('retakeCapital',()=>stormCapital(false));
bus.on('commandSiege',order=>{
 order.accepted=true;
 if(ui.modalOpen)return; // try again next tick without overwriting another decision
 command('The siege of '+order.name,order.stats,result=>{
  order.resolve(result);
  return '<h3>'+esc(result.reason)+'</h3><p>See the Chronicle for the army report.</p>'+leaveBattle
 })
});
function battleModal(title,en,onWin,extra='',report=null){const P=S.party;
 const field=en.capture==null&&['bandit','jin','liao','xia'].includes(en.k);
 const live=field||en.capture!=null;
 const plans=Object.entries(PLANS).map(([k,pl])=>{const st=planStats(en,k);const can=S.coin>=st.cost;
  return`<div class="plan"><div><b>${pl.n}</b> <span class="odds ${st.p>=.6?'ok':st.p<.4?'bad':''}">${live?"Live command":Math.round(st.p*100)+"% to win"}</span><br><small>${esc(pl.d)}</small><br><small>Your strength counts as ${st.you} against ${st.es} · ${live?"Losses depend on orders":(S.party.yamen+S.party.biaoju+S.party.merc+S.party.army+(S.party.priv||0))?`likely losses: about ${st.lossEst} men`:'you go alone: a loss costs cash and cargo, not men'} · spoils about ${st.loot}${st.cost?` · costs ${st.cost}`:''}${st.days?` · about ${st.days} days`:''}${k=='scout'&&!st.cost?' · your escorts scout for free':''}</small>${(st.good||[]).map(t=>`<br><small class="ok">+ ${esc(t)}</small>`).join('')}${(st.bad||[]).map(t=>`<br><small class="bad">- ${esc(t)}</small>`).join('')}</div><button class="btn red" data-b="fight:${k}" ${can?'':'disabled'}>Go</button></div>`}).join('');
 const troops=[['Yamen soldiers',P.yamen,'hold the line: fewer losses'],['Biaoju escorts',P.biaoju,'scout and know the roads; strong against bandits'],['Mercenaries',P.merc,'shock troops for a quick strike; take a share of spoils, desert if beaten'],['Army',P.army,'stands up to cavalry']].filter(t=>t[1]>0);
 ui.modal(`<h2>${esc(title)}</h2>`+row('Their strength',en.str+(cavalryEdge(en)>1?' (horsemen: counts as '+Math.round(en.str*cavalryEdge(en))+')':''))+row('Your strength',strength(),strength()<en.str?'bad':'ok')+(troops.length?`<p class="hint">${troops.map(t=>`<b>${t[0]}</b> (${t[1]}): ${t[2]}`).join('<br>')}</p>`:'<p class="hint">You go alone. Recruit yamen soldiers at the yamen, escorts at an escort agency, or mercenaries in the cities.</p>')+`<p>${extra}</p>${ctxLine(en)}<h3>How do you go in?</h3>${plans}<div class="btns">${en.k=='bandit'?`<button class="btn" data-b="pay">Pay them off (${60+en.str})</button>`:''}<button class="btn" data-b="flee">${en.k=='jin'?'Flee (drop half your cargo)':'Back away'}</button></div>`);
 ui.onBattle=(c)=>{if(c.startsWith('fight')){const sn=BT.snap(),plan=c.split(':')[1]||'fast';
  if(en.capture!=null){
   const st=planStats(en,plan);
   if(S.coin<st.cost){ui.toast('Not enough cash');return}
   const men=Object.values(sn).reduce((a,n)=>a+n,0);
   command(title,{city:en.capture,hero:true,roster:[{army:sn.army,yamen:sn.yamen,biaoju:sn.biaoju,merc:sn.merc,priv:sn.priv},{archer:S.troops?.archer||0,xbow:S.troops?.xbow||0,cav:sn.cav,spear:sn.spear}],men:men+1,cavalry:sn.cav,arch:sn.arch,foe:WAR.cityStr(WAR.ec(en.capture)),you:st.you,str:st.es,lossMul:st.lossMul},decision=>{
    if(!decision.elapsed)return '<p>Withdrew before battle.</p>'+leaveBattle;
    const r=fight(en,plan,decision);
    if(r.win&&onWin)onWin();
    if(!r.win&&ui.mode==='realm')bus.emit('sendHome');
    return '<h3>'+(r.win?'Victory':'Defeat')+'</h3><p>'+esc(r.text)+'</p>'+(r.why||'')+(r.win?'<button class="btn red" data-wx="ecap:'+esc(en.capture)+'">Into the city</button>':leaveBattle)
   });return
  }
  if(field){
   const st=planStats(en,plan);
   if(S.coin<st.cost){ui.toast('Not enough cash');return}
   const loc=en.band||en.place||{};
   const roster=[{army:sn.army,yamen:sn.yamen,biaoju:sn.biaoju,merc:sn.merc,priv:sn.priv},
    {archer:S.troops?.archer||0,xbow:S.troops?.xbow||0,cav:sn.cav,spear:sn.spear}];
   command(title,{field:true,k:en.k,hero:true,roster,x:loc.x,y:loc.y,you:st.you,str:st.es,foe:en.men,lossMul:st.lossMul},d=>{
    if(!d.elapsed)return '<p>Withdrew before battle.</p>'+leaveBattle;
    return settle(d)
   });return
  }
  settle(null);
  function settle(decision){
  const r=fight(en,plan,decision);if(r.noop){ui.toast(r.text);return}if(r.win&&onWin)onWin();const rep=report?report(r):'';const nx=S.path=='wu'&&!report&&!en.capture?nextTarget():null;
   const cn=r.win&&en.k=='bandit'&&S.path=='wu'?Math.max(2,Math.round(en.str/5*(.3+Math.random()*.3))):0;S._consc=cn;
   {const res=`<h3 class="${r.win?'ok':'bad'}">${r.win?'Victory':'Defeat'}</h3><p>${esc(r.text)}</p>${cn?`<div class="ownbox"><b>${cn} beaten bandits kneel in the dust.</b> As an officer you may press them into your ranks. <p><button class="btn red" data-consc="1">Conscript ${cn} into your army</button> <button class="btn" data-consc="0">Let them go</button></p></div>`:''}${rep?`<p class="ok"><b>${esc(rep)}</b></p>`:''}${r.win&&en.after?`<p class="ok"><b>What changes:</b> ${esc(en.after)}</p>`:''}${r.why||''}${nx?`<p class="hint"><b>Next:</b> ${esc(nx.t)}. ${esc(nx.d)}</p>`:''}${r.win&&en.capture?`<button class="btn red" data-wx="ecap:${en.capture}">Into the city</button>`:'<button class="btn red" data-close>Continue</button>'}`;if(!r.win&&ui.mode=='realm'&&!report)bus.emit('sendHome');if(decision)return res;ui.modal(BT.html(esc(title)));$('#modal .card').classList.add('wide');BT.play(en,sn,r,res)}}}
  else if(c=='pay'){const p=60+en.str;if(S.coin<p){ui.toast('Not enough cash');return}S.coin-=p;S.rep.outlaw+=4;onWin&&en.band&&removeBand(en.band);ui.close()}else{if(en.k=='jin')for(const g in S.cargo)S.cargo[g]=Math.floor(S.cargo[g]/2);ui.close()}}}
bus.on('battle',o=>battleModal(o.title,o.en,o.onWin,o.extra||''));bus.on('lead',l=>R.resolve(l));bus.on('ruin',id=>TR.arrive(TR.RUINS.find(r=>r.id==id)));bus.on('leads',()=>ui.refresh&&ui.refresh());
bus.on('modal',h=>ui.modal(h));bus.on('promoNews',h=>{if(ui.modalOpen||!S.town){ui.queue=ui.queue||[];ui.queue.push(h)}else ui.modal(h)});bus.on('traderClick',()=>{if(!ui.modalOpen&&!ui.tool)ui.modal(PA.offerHTML())});bus.on('cartClick',()=>{if(!ui.modalOpen&&!ui.tool)ui.modal(CT.cartHTML())});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-cu]');if(!c)return;const v=c.dataset.cu;
 if(v=='all'){S.unloadG=null;S.unloadNow=1;ui.close();ui.toast('The carts roll to your nearest store.');return}
 const[k,g]=v.split(':');if(k=='g'){S.unloadG=g;S.unloadNow=1;ui.close();ui.toast('The carts roll to your nearest store with the '+GN[g].toLowerCase()+'.');return}
 if(k=='k'){S.tradeLoad=S.tradeLoad||{};if(Math.min(S.tradeLoad[g]||0,S.cargo[g]||0)>0)delete S.tradeLoad[g];else S.tradeLoad[g]=S.cargo[g]||0;ui.modal(CT.cartHTML())}});bus.on('storyNew',()=>{HN.onStory();tabs();if(ui.tab=='story')pane()});bus.on('toast',s=>ui.toast(s));
bus.on('encounter',b=>ENC.peaceful(b)||b.k=='jinp'||b.k=='xiap'?(ENC.peaceful(b)?ui.modal(ENC.html(ENC.patrolMet(b))):battleModal((b.k=='jinp'?'Jin riders':'Western Xia riders')+' block your way',{k:b.k=='jinp'?'jin':'xia',str:b.str+40,band:b},()=>removeBand(b))):battleModal(ENEMY[b.k]+' block your way',{k:b.k,str:b.str,band:b},()=>removeBand(b)));
bus.on('raid',en=>{if(ui.mode=='town'&&!S.visiting&&!ui.modalOpen){bus.emit('raidTown',en);return}battleModal(en.n,en,()=>{},'If you do not fight, they will loot your stores.')});
bus.on('lairByBanner',L=>{TR.gainMap('at the '+L.n);ranks()});// v1.46: a banner army cleared it
bus.on('lair',L=>{if(S.lairs[L.id])return;ui.show({type:'lair',L});battleModal(L.n,{place:L,k:L.k,str:L.str,loot:L.loot,after:`The highlands around the ${L.n.toLowerCase()} are safe to cross. Caravans and envoys on nearby roads are no longer robbed, and the treasure maps of the area open up.`},()=>{S.lairs[L.id]=1;S.cleared++;S.rep.people+=4;log('You cleared the '+L.n+'. The highlands around it are safe to cross.');TR.gainMap('at the '+L.n);ranks();bus.emit('lairCleared')})});
bus.on('rpl',id=>{ui.modal(RL.html(id,esc))});
bus.on('site',id=>{ui.show({type:'site',id});const st=OP.get(id);if(st&&st.occ){const K=OP.KINDS[st.k];ui.toast(K.n+': '+(st.occ.k=='jin'?'Jin riders hold it':st.occ.k=='bandit'?'bandits hold it':'a beast prowls here'))}});bus.on('fort',()=>{ui.show({type:'fort'});ui.toast('You reach the reed marshes')});
bus.on('ecity',id=>{ui.show({type:'ecity',id});ui.toast('Before the walls of '+WAR.ec(id).n)});bus.on('arrive',tw=>{if(tw.home){bus.emit('enterTown');return}ui.show({type:'town',tw});ui.toast('You arrive at '+tw.n)});
bus.on('inside',b=>{ui.show(b?{type:'inside',id:b.id}:null)});
bus.on('scene',m=>{const was=ui.mode;ui.mode=m;if(window.autoPanel&&m!=was){if(m=='realm')window.autoPanel(true);else window.autoPanel(window.panelPref())}if(m=='realm'){ui.plan=false;ui.tool=null}if(m=='town'&&was=='realm'&&ui.ctx&&(ui.ctx.type=='town'||ui.ctx.type=='lair'||ui.ctx.type=='ecity'||ui.ctx.type=='site'))ui.ctx=null;tools();ui.refresh()});
bus.on('month',()=>{tools();ui.refresh()});

// ---------- DOM wiring ----------
export function initUI(start){
 bus.on('frontierStop',id=>{selectPost(id);if(ui.tab==='realm')ui.refresh()});
 bus.on('findCrossing',p=>{
  if(ui.mode!=='realm')return;
  const sc=window.game.scene.getScene('realm');sc.watchFlight=null;ui.setZoom(2.5);
  sc.cameras.main.stopFollow();sc.cameras.main.centerOn((p.x+.5)*32,(p.y+.5)*32)
 });
 bus.on('inspectCrossing',id=>{selectPost(id);ui.tab='realm';ui.refresh();window.autoPanel(false);const pane=document.querySelector('#pane');if(pane)pane.scrollTop=0});
 $('aside').addEventListener('click',e=>{const b=e.target.closest('[data-g],[data-t],#railBtn');if(!b||!b.closest('.tabs,#subt'))return;if(b.id=='railBtn'){window.togglePanel&&window.togglePanel();return}
  if(b.dataset.g){const g=b.dataset.g;ui.tab=(ui.last&&ui.last[g])||TABG[g][0][0];if(document.body.classList.contains('nopanel'))window.togglePanel&&window.togglePanel()}else ui.tab=b.dataset.t;ui.refresh()});
 $('#chips').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;ui.tab=g.dataset.go;if(document.body.classList.contains('nopanel'))window.autoPanel&&window.autoPanel(false);ui.refresh()});
 $('#opp').addEventListener('click',e=>{const ob=e.target.closest('[data-obj]');if(ob){if(ob.dataset.obj=='open')ui.objOpen=1;else if(ob.dataset.obj=='close'){ui.objOpen=0;ui.objMore=0}else if(ob.dataset.obj=='more')ui.objMore=!ui.objMore;else{S.track=ob.dataset.k;ui.objMore=0}opp();return}const b=e.target.closest('[data-opp]');if(!b)return;if(b.dataset.opp=='off'){ui.oppOff=1;opp();return}routeTo(b.dataset.opp)});
 $('#hints').addEventListener('click',e=>{const b=e.target.closest('[data-hint]');if(!b)return;HN.act(b.dataset.hint);HN.render($('#hints'))});
 document.querySelectorAll('#spd button').forEach(b=>b.onclick=()=>{ui.speed=+b.dataset.s;ui.refresh()});
 $('#menuBtn').onclick=()=>ui.gameMenu();if($('#guideBtn'))$('#guideBtn').onclick=()=>ui.guide(null);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&['court','venue'].includes(ui.mode)){e.stopImmediatePropagation();if(ui.modalOpen)ui.close();else window.game.scene.getScene(ui.mode).leave();return}if(e.key!='Escape'||!S.town||$('#modal').classList.contains('full'))return;if(ui.tool||ui.plan){if(ui.tool)ui.setTool(null);else{ui.plan=false;tools()}ui.refresh();e.stopImmediatePropagation();return}if($('#modal').style.display=='flex'){ui.close();return}if(ui.mode=='realm'&&ui.asel&&ui.asel.length){ui.asel=[];return}ui.gameMenu()});
 $('#planBtn').onclick=()=>{ui.plan=!ui.plan;if(!ui.plan)ui.tool=null;tools();ui.refresh()};
 $('#modeBtn').onclick=()=>{if(['court','venue'].includes(ui.mode))return window.game.scene.getScene(ui.mode).leave();if(ui.mode=='town')bus.emit('leaveTown');else goHomeTown()};
 $('#zin').onclick=()=>ui.setZoom(ui.zoom*1.25);$('#zout').onclick=()=>ui.setZoom(ui.zoom*.8);
 // v1.22: any [data-army] button opens that banner army's orders; [data-army-find] shows it on the realm map
 // v1.29 garrison cities: win the commander over, borrow or buy his men
 document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-ga],[data-goto]');if(!g)return;e.stopPropagation();if(g.dataset.goto){routeTo(g.dataset.goto);return}const v=g.dataset.ga,t=GA.act(v);if(t)ui.toast(t);if(v.startsWith('home:')){const id=v.slice(5);if((S.armies||[]).some(a=>a.id==id))ui.modal(ARM.html(id,esc,row));else ui.close()}ui.refresh()});
 document.addEventListener('click',e=>{const j=e.target.closest('[data-jh-find]');if(j){if(ui.mode!='realm'){ui.findHost=j.dataset.jhFind;bus.emit('leaveTown')}else bus.emit('findHost',j.dataset.jhFind);return}const b=e.target.closest('[data-army],[data-army-find]');if(!b)return;const id=b.dataset.army||b.dataset.armyFind;if(b.dataset.army){armyModal(id);return}bus.emit('findArmy',id)});
 $('#tools').addEventListener('click',e=>{const g=e.target.closest('.tg');if(g){ui.group=g.dataset.g;tools();return}const b=e.target.closest('.tool');if(b)ui.setTool(b.dataset.k==ui.tool?null:b.dataset.k)});
 addEventListener('keydown',e=>{if(e.key=='Escape'){if(ui.tool)ui.setTool(null);else if(ui.modalOpen&&$('#modal [data-close]'))ui.close()}if(e.key==' '&&!ui.modalOpen&&e.target.tagName!='INPUT'){e.preventDefault();ui.speed=ui.speed?0:1;ui.refresh()}if(e.key=='b'||e.key=='B'){if(ui.mode=='town'){ui.plan=!ui.plan;if(!ui.plan)ui.tool=null;tools();ui.refresh()}}});
 const P=$('#pane');
 P.addEventListener('change',e=>{const t=e.target;if(t.dataset.act=='wpol')MA.setPolicy(t.value);if(t.dataset.act=='gguard'&&t.value!==''){ui.toast(MA.deploy(t.dataset.g,'guard',+t.value))}if(t.dataset.exp)S.exp[t.dataset.exp]=t.checked;if(t.id=='keep')S.keep=+t.value;if(t.id=='imp')S.imp=t.checked;if(t.id=='tax')S.tax=t.value/100;ui.refresh()});
 P.addEventListener('input',e=>{if(e.target.id=='tax'){S.tax=e.target.value/100;$('#taxv').textContent=e.target.value}});
 P.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,tw=heroTown();let msg='';
  if(a==='frontier'){
   const message=frontierOrder(b.dataset);if(message)ui.toast(message);
   if(!ui.modalOpen){save();ui.refresh()}return
  }
  if(a==='songAtlas'){songAtlas(ui);return}
  if(a==='aidGuard'||a==='aidSend'){
   const {id,n,g,l}=b.dataset;
   const result=a==='aidGuard'?deployEscort(id,+n):sendAid(id,+n,+g,+l);
   save();ui.toast(result);ui.refresh();return
  }
  if(a==='trackFlight'){
   const party=reliefRoads().find(p=>String(p.id)===b.dataset.id);
   if(!party)return;
   if(ui.mode!=='realm'){ui.toast('Open the realm map to follow this group.');return}
   const [x,z]=flightPosition(party);
   const sc=window.game.scene.getScene('realm');
   ui.setZoom(party.camp?3.5:party.cart?2.75:2);sc.cameras.main.stopFollow();sc.cameras.main.centerOn(x*32+16,z*32+16);
   sc.watchFlight=party.id;return
  }
  if(a==='repair'){msg=dispatch(b.dataset.city,b.dataset.site)}
  else if(a==='findRepair'){bus.emit('findRepair',b.dataset.site);return}
  else if(a=='pet'){msg=resolve(PETITIONS,S.petition,+b.dataset.o);S.petition=null}
  else if(a=='tale'){msg=resolve(TALES,+b.dataset.i,+b.dataset.o);S.tale=tnow()}
  else if(a=='gift2'){msg=ADM.giveGift(+b.dataset.i)}
  else if(a=='trib2'){msg=ADM.tribute(b.dataset.id)}
  else if(a=='spy'){msg=ADM.spy(+b.dataset.i)}
  else if(a==='fieldDrill'){
   command('Field exercise',{field:true,roster:[{army:192,archer:64,cav:56}],enemy:{spear:216,archer:64,cav:32},you:660,str:660},d=>'<h3>'+esc(d.reason)+'</h3><p>'+d.breaks+' formation breaks · '+d.volleys+' arrows fired. No campaign losses.</p>'+leaveBattle);return
  }
  else if(a=='exercise'&&drillCities[b.dataset.id]){
   const city=b.dataset.id;
   command(drillCities[city]+' · Exercise',{city,men:204,cavalry:8,arch:36,foe:152,you:495,str:480},d=>'<h3>'+esc(d.reason)+'</h3><p>Exercise complete. No campaign losses.</p>'+leaveBattle,true);return
  }
  else if(a=='war'){const w=b.dataset.w,cid=b.dataset.c;
   if(w=='visit'){bus.emit('enterCity',cid);return}
   if(w=='banner'){msg=ARM.form(b.dataset.n)}else
   if(w=='drill')msg=WAR.drill();else if(w=='priv')msg=WAR.hirePriv();else if(w=='inspect'){ui.modal(WAR.inspectHTML(esc,strengthParts));return}
   else if(w=='cjoin')msg=WAR.join(cid);else if(w=='cquit')msg=WAR.quit();else if(w=='csupply')msg=WAR.supply(cid);else if(w=='ccomm')msg=WAR.commission(cid);
   else if(w=='cfight'){const c=WAR.CAMPS.find(x=>x.id==S.camp.id),en=WAR.stageEnemy(c,S.camp.stage);battleModal(c.n+': '+en.n,{...en,after:'The marshal sends your column on to the next battle.'},null,'The imperial army fights beside you: this is the enemy facing your column.',r=>WAR.afterBattle(r.win,r));return}
   else if(w=='ebuy')msg=WAR.buyCity(cid)||'The city is yours.';
   else if(w=='hbuy')msg=WAR.buyHorses(cid,()=>Math.max(0,cargoCap()-cargoUsed()));
   else if(w=='siege'){const e=WAR.ec(cid);WAR.declare(e);battleModal('The siege of '+e.n,{...WAR.siegeEnemy(e),capture:cid},null,'Walls make the defenders count for more. Scouting first finds a weak gate.');return}
   else if(w=='egar')msg=WAR.addGar(cid,+b.dataset.n)||'Garrison changed.'}
  else if(a=='train'){msg=TRP.train(b.dataset.k)||'Training done.'}
  else if(a=='armour'){msg=TRP.issueArmour()}
  else if(a=='hire'){const k=b.dataset.k;const cap=partyCap();if(k=='yamen'){S.coin-=50;S.party.yamen=Math.min(cap.yamen,S.party.yamen+10)}else{S.coin-=300;S.party.army=Math.min(cap.army,S.party.army+25)}msg='They fall in behind you.'}
  else if(a=='deed'&&b.dataset.a==='recapture'){deed(ui.ctx?.tw||TOWNS.find(t=>t.id===S.visiting)||tw||{},'recapture');return}
  else if(a=='deed')msg=deed(tw||{id:'home'},b.dataset.a);
  else if(a=='qty'){ui.qty=b.dataset.v=='Max'?'Max':+b.dataset.v;ui.refresh();return}
  else if(a=='buy'||a=='sell'){const g=b.dataset.g,pr=priceAt(tw,g);let n=ui.qty||5;if(n=='Max')n=a=='buy'?Math.min(cargoCap()-cargoUsed(),Math.floor(S.coin/Math.max(1,pr)),TS.stock(tw,g)):Math.min(S.cargo[g]||0,TS.room(tw,g));if(a=='sell')n=Math.min(n,S.cargo[g]||0);if(n<=0)msg=a=='buy'?'No room or cash for any more.':'Nothing to sell.';else msg=trade(tw,g,a=='buy',n)}
  else if(a=='pact')msg=PA.sign(tw);
  else if(a=='lead')msg=b.dataset.l=='patron'?LD.patron(tw):LD.army(tw);
  else if(a=='ldc'){const st=bld(b.dataset.b),g=b.dataset.g;if(st){const room=cargoCap()-cargoUsed();let n=b.dataset.n=='all'?(st.st[g]||0):+b.dataset.n;n=Math.min(n,st.st[g]||0,room);if(n<=0)msg=room<=0?'Your carts are full. Build more at a cartwright.':'Nothing to load.';else{st.st[g]-=n;if(B[st.k].perGood)warehouseEvent(st,g,true,n);if(!st.st[g])delete st.st[g];S.cargo[g]=(S.cargo[g]||0)+n;S.tradeLoad=S.tradeLoad||{};S.tradeLoad[g]=(S.tradeLoad[g]||0)+n;msg=`Loaded ${qty(n,g)} onto your carts for trade.`}}}
  else if(a=='shire'){msg=TN.hireStreet(b.dataset.k)||('You hire a '+TN.HIRE[b.dataset.k].n+' off the street.')}
  else if(a=='unhire'){TN.hireStreet(b.dataset.k,-1);msg='You let one go.'}
  else if(a=='siteatk'){const st=OP.get(+b.dataset.s),K=OP.KINDS[st.k];battleModal(K.n,{place:st,k:st.occ.k,str:st.occ.str,loot:st.occ.k=='bandit'||st.occ.k=='jin'?st.occ.str:0,after:`The way is clear: you can set up the ${K.n.toLowerCase()} as your outpost.`},()=>{OP.cleared(st.id);ui.refresh()});return}
  else if(a=='siteclaim')msg=OP.claim(+b.dataset.s)||'The outpost is yours. It yields from next month.';
  else if(a=='siteload')msg=OP.load(+b.dataset.s)||'Loaded onto your carts.';
  else if(a=='sitecart')msg=OP.carters(+b.dataset.s);
  else if(a=='siteg')msg=OP.addGuard(+b.dataset.s,+b.dataset.n);
  else if(a=='sitefort')msg=OP.stockade(+b.dataset.s)||'The stockade goes up.';
  else if(a=='cunload'){const x=bld(+b.dataset.id);msg=x?(TN.cartUnload(x,b.dataset.g)||'Unloaded from your carts.'):''}
  else if(a=='prio'){const mv=TN.togglePrio(+b.dataset.id);const x=bld(+b.dataset.id);msg=x&&x.prio?'Priority set: '+B[x.k].n+' comes first.'+(mv?` ${mv} porter${mv>1?'s':''} turned round to fetch its materials.`:TN.prioNeeds(x)?' Porters will fetch its materials as soon as some are free.':' It has the materials it needs for now.'):'Priority cleared.'}
  else if(a=='shst')msg=SF.stock(+b.dataset.id,b.dataset.g,b.dataset.n);
  else if(a=='shun')msg=SF.unstock(+b.dataset.id,b.dataset.g);
  else if(a=='shpx')msg=SF.setPrice(+b.dataset.id,b.dataset.g,b.dataset.p);
  else if(a=='auc')msg=AU2.consign(tw,b.dataset.t,b.dataset.id,b.dataset.r)||'Consigned. It goes under the hammer next month.';
  else if(a=='pawn')msg=AU2.pawn(tw,b.dataset.t,b.dataset.id);
  else if(a=='redeem')msg=AU2.redeem(+b.dataset.i);
  else if(a=='ldoff'){S.tradeLoad={};msg='Unpacked. Lead the carts to a store to unload.'}
  else if(a=='unloadc'){S.unloadNow=1;msg='The carts roll to your stores.'}
  else if(a=='tmenu')msg=TH.toggle(b.dataset.k);
  else if(a=='rmenu')msg=RS.toggle(b.dataset.k);
  else if(a=='torder')msg=TH.order(b.dataset.k);
  else if(a=='win'){const i=b.dataset.t!=null?+b.dataset.t:TOWNS.indexOf(tw);msg=i>=0?(winTown(i,b.dataset.m)||'It is done.'):''}
  else if(a=='throne')msg=throne(b.dataset.m);
  else if(a=='enter')bus.emit('enterTown');
  else if(a=='city')bus.emit('enterCity',tw.id);
  else if(a=='bm'){msg=FR.trade(tw,b.dataset.k)}
  else if(a=='supload'){const tw=TOWNS.find(t=>t.id==b.dataset.t),ht=heroTown();if(!tw||!((ht&&ht.id==tw.id)||S.visiting==tw.id)){ui.toast('Travel to '+(tw?tw.n:'the town')+' to load its storehouse.');return}const n=SUP.load(tw.id,cargoCap()-cargoUsed());ui.toast(n?`${qty(n,tw.spec)} loaded onto your carts.`:'Your carts are full.');bus.emit('cargo');ui.refresh();return}
  else if(a=='cvform'){ui.cv=ui.cv||{route:'road',escort:'guards',cargo:{}};ui.modal(CV.formHTML(ui.cv));return}
  else if(a=='guest'){ui.modal(GU.meetHTML());return}
  else if(a=='sec'||a=='seco'||a=='debt'||a=='mediate'){const p=S.people[b.dataset.p];if(p)msg=a=='sec'?SE.reveal(p):a=='seco'?SE.act(p,+b.dataset.o):a=='debt'?SE.payDebt(p):SE.mediate(p)}
  else if(a=='yexam')msg=YM.examine(+b.dataset.i);else if(a=='yjudge')msg=YM.judge(+b.dataset.i);else if(a=='ydeep')msg=YM.deep(+b.dataset.i);else if(a=='yconf')msg=YM.confront();else if(a=='ybribe')msg=YM.bribe();else if(a=='yduty')msg=YM.duty(b.dataset.k);
  else if(a=='fac')msg=FA.act(b.dataset.t,+b.dataset.i,b.dataset.w,+b.dataset.j);
  else if(a=='mupg')msg=FAM.upgrade();else if(a=='mgift')msg=FAM.gift();else if(a=='wed')msg=FAM.wed(+b.dataset.i,b.dataset.r);else if(a=='ktrain')msg=FAM.train(b.dataset.k,b.dataset.t);else if(a=='kpost')msg=FAM.appoint(b.dataset.k);else if(a=='kwed')msg=FAM.marryOut(b.dataset.k,b.dataset.to);else if(a=='koff')msg=FAM.office(b.dataset.k);else if(a=='kcmd')msg=FAM.command(b.dataset.k);else if(a=='kbr')msg=FAM.branch(b.dataset.k);else if(a=='kpal')msg=FAM.palace(b.dataset.k);else if(a=='cact')msg=CO.act(b.dataset.k,b.dataset.f);else if(a=='openmanor'){const m=FAM.manor();if(m){ui.ctx={type:'inside',id:m.id};ui.tab='here';ui.refresh()}return}
  else if(a=='dtable'){DT.table().last=null;ui.modal(DT.html(fmt));return}
  else if(a=='cbuy')msg=DN.buy(+b.dataset.i);else if(a=='ccatch')msg=DN.catchOne();else if(a=='crel')msg=DN.release(+b.dataset.i);
  else if(a=='cfight')msg=DN.fightC(+b.dataset.i,+b.dataset.b);else if(a=='dice')msg=DN.dice(b.dataset.big=='1',+b.dataset.b);
  else if(a=='htake'){const p=S.people[b.dataset.p];msg=HH.take(p,b.dataset.r)}else if(a=='hdis')msg=HH.dismiss(+b.dataset.i);
  else if(a=='rival')msg=RV.move(b.dataset.m);
  else if(a=='junk')msg=SH.layJunk();
  else if(a=='wfound')msg=MA.found(b.dataset.s);
  else if(a=='gsel'){ui.show({type:'disc',id:b.dataset.g});return}
  else if(a=='gdep')msg=MA.deploy(b.dataset.g,b.dataset.r);
  else if(a=='wsend')MA.sendOut(b.dataset.k);
  else if(a=='wrecall')MA.recall(b.dataset.k);
  else if(a=='wspons'){if(S.wuguan)S.wuguan.spons=b.checked?1:0}
  else if(a=='wduel'){duelOpen();return}
  else if(a=='envoy')msg=EN.send(b.dataset.k);
  else if(a=='reconcile')msg=HE.reconcile(+b.dataset.i);
  else if(a=='retire'){HE.die('retirement');const en=ST.list()[0];if(en){ui.storyId=en.id;ST.open(en.id);ui.modal(en.html)}return}
  else if(a=='seekm')msg=CR.seek(bld(+b.dataset.b));
  else if(a=='equip')msg=CR.equip(b.dataset.i);
  else if(a=='fort')msg=FT.act(b.dataset.k);
  else if(a=='fortstorm'){battleModal(FT.FORT.n,{place:FT.FORT,k:'bandit',str:Math.round(FT.fort().str),loot:0},()=>{const t=FT.storm();ui.toast(t)},'Your boats must find the channels through the reeds.');return}
  else if(a=='exam'){const e=EX.start();if(e)msg=e;else{ui.modal(EX.html(esc));return}}
  else if(a=='fold'){ui[b.dataset.f+'Open']=!ui[b.dataset.f+'Open'];ui.refresh();return}
  else if(a=='sub'){ui.sub=b.dataset.s;ui.refresh();return}
  else if(a=='story'){const en=ST.open(b.dataset.id);if(en){ui.storyId=en.id;if(en.siege){ui.modal(BT.html('City siege'));BT.playSiege(en.siege,en.html)}else ui.modal(en.html)}ui.refresh();return}
  else if(a=='cgift')msg=CO.gift(b.dataset.f);
  else if(a=='follow')msg=R.follow(TOWNS.find(t=>t.id==b.dataset.t));
  else if(a=='qboard'){const q=boardFor(tw);if(q){takeBoard(tw,q);msg='Task taken: '+q.ask}}
  else if(a=='qfin'){const q=active().find(x=>x.id==+b.dataset.q);if(q)msg=finishHere(q,tw)}
  else if(a=='goto'){const p=realmPath([S.hero.rx,S.hero.ry],[+b.dataset.x,+b.dataset.y]);if(ui.mode!='realm')bus.emit('leaveTown');if(p){hero.path=p;hero.k=0;msg='About '+pathDays(p)+' days on the road.'}else msg='No road there from here yet.'}
  else if(a=='zone'){const z=ZONES.find(z=>z.id==+b.dataset.z);battleModal(z.n,{k:z.k,str:z.str,loot:z.loot},()=>{S.zones[z.id]=1;S.cleared++;for(const c of S.town.t)if(c.wild==z.id)c.wild=0;log('You cleared the '+z.n.toLowerCase()+'. Its stone and timber are yours.');if(Math.random()<.6)TR.gainMap('in the '+z.n.toLowerCase());ranks();bus.emit('ground')});return}
  else if(a=='lair'){const L=LAIRS.find(l=>l.id==b.dataset.l);bus.emit('lair',L);return}
  else if(a=='print'){S.coin+=300;S.notes+=300;S.infl+=.01}else if(a=='redeem'){S.coin-=315;S.notes-=300;S.infl=Math.max(0,S.infl-.01)}
  else if(a=='reset'){ui.modal('<h2>Start over?</h2><p>Your current game will be lost.</p><div class="btns"><button class="btn red" data-new>Start a new game</button><button class="btn" data-close>Cancel</button></div>');return}
  save();ui.toast(msg);ui.refresh()});
 $('#modal').addEventListener('change',e=>{const t=e.target;if(t.dataset.dw){DT.chip(+t.value);ui.modal(DT.html(fmt));return}if(!ui.cv)return;if(t.dataset.cv=='to'){ui.cv.to=t.value;ui.cv.route='road';ui.modal(CV.formHTML(ui.cv))}else if(t.dataset.cv=='boat'){ui.cv.boat=t.value;ui.modal(CV.formHTML(ui.cv))}else if(t.name=='route')ui.cv.route=t.value;else if(t.name=='esc')ui.cv.escort=t.value;else if(t.dataset.g)ui.cv.cargo[t.dataset.g]=Math.max(0,Math.floor(+t.value||0))});
 $('#modal').addEventListener('click',e=>{const og=e.target.closest('[data-opp-go]');if(og)setTimeout(()=>routeTo(og.dataset.oppGo),50);const fx=e.target.closest('[data-fx]');if(fx&&fx.dataset.fx.startsWith('d')&&['dchip','dbet','droll','dclear','dclose'].includes(fx.dataset.fx.split(':')[0])){const[a,v]=fx.dataset.fx.split(':');
  if(a=='dclose'){ui.close();return}if(a=='dchip')DT.chip(+v);if(a=='dclear')DT.clear();if(a=='dbet'){const m=DT.place(v);if(m)ui.toast(m)}
  if(a=='droll'){const cup=$('#dcup');if(cup){cup.className='dcup shake';cup.innerHTML='<span class="cup"></span>'}fx.disabled=true;setTimeout(()=>{DT.roll();ui.modal(DT.html(fmt));ui.refresh()},900);return}
  ui.modal(DT.html(fmt));return}if(fx&&fx.dataset.fx.startsWith('qr:')){const r=QR.choose(fx.dataset.fx.slice(3));ui.close();if(r)ui.modal(`<p>${esc(r)}</p><button class="btn" data-close>Good</button>`);ui.refresh();return}if(fx&&fx.dataset.fx.startsWith('jk_')){
  if(ST.get(ui.storyId)?.done){ui.toast('This decision has already been made.');return}
  if(fx.dataset.fx==='jk_rise'){stormCapital(true);return}
  const before=ST.list()[0];if(ui.storyId)ST.answered(ui.storyId);JK.choose(fx.dataset.fx.slice(3));const nw=ST.list()[0];if(nw&&nw!==before){ui.storyId=nw.id;ST.open(nw.id);ui.modal(nw.html)}else ui.close();ui.refresh();return}if(fx&&fx.dataset.fx=='duelgo'){if(ui.storyId)ST.answered(ui.storyId);duelOpen();return}if(fx&&fx.dataset.fx=='duelno'){if(ui.storyId)ST.answered(ui.storyId);ui.toast(MA.refuse());ui.close();return}if(fx&&fx.dataset.fx=='duelskip'){MA.skip();return}if(fx&&fx.dataset.fx=='duelend'){ui.close();return}if(fx&&/^heir/.test(fx.dataset.fx)){const t=HE.succeed(fx.dataset.fx.slice(4));if(ui.storyId)ST.answered(ui.storyId);ui.modal(`<h2>The house passes on</h2><p>${esc(t)}</p><button class="btn red" data-close>Continue</button>`);ui.refresh();return}if(fx&&/^exam\d$/.test(fx.dataset.fx)){EX.answer(+fx.dataset.fx.slice(4));ranks();ui.modal(EX.html(esc));ui.refresh();return}if(fx&&/^court\d$/.test(fx.dataset.fx)){CO.answer(+fx.dataset.fx.slice(5));ui.modal(CO.envHTML());ui.refresh();return}if(fx&&/^fam\d$/.test(fx.dataset.fx)){FAM.answer(+fx.dataset.fx.slice(3));ui.modal(FAM.evHTML());ui.refresh();return}if(fx&&/^boon\d$/.test(fx.dataset.fx)){const r=CO.boon(+fx.dataset.fx.slice(4));if(ui.storyId)ST.answered(ui.storyId);ui.modal(`<h2>The emperor's favour</h2><p>${esc(r||'')}</p><button class="btn red" data-close>Withdraw, bowing</button>`);ranks();ui.refresh();return}if(fx&&fx.dataset.fx.startsWith('guide:')){ui.guide(fx.dataset.fx.slice(6)||null);return}if(fx&&(fx.dataset.fx=='offerY'||fx.dataset.fx=='offerN')){if(ui.storyId)ST.answered(ui.storyId);if(fx.dataset.fx=='offerY'){const m=PA.accept();ui.toast(m||'Contract signed. See that town\'s market.')}else PA.decline();ui.close();ui.refresh();return}if(fx&&fx.dataset.fx.startsWith('ruin')){TR.explore(fx.dataset.fx=='ruin1');return}if(fx&&fx.dataset.fx.startsWith('guest')){const v=fx.dataset.fx.slice(5);GU.choose(v=='F'?'F':+v);return}if(fx&&fx.dataset.fx.startsWith('host:')){const m=HO.host(fx.dataset.fx.slice(5));if(m)ui.toast(m);ui.modal(GU.meetHTML());ui.refresh();return}if(fx&&fx.dataset.fx=='cvsend'&&ui.cv){document.querySelectorAll('#modal input[data-g]').forEach(i=>ui.cv.cargo[i.dataset.g]=Math.max(0,Math.floor(+i.value||0)));const m=CV.send(ui.cv);ui.toast(m);if(m.startsWith('The caravan')){ui.cv.cargo={};ui.close()}return}});
 // conquest choices in modals: into the city, then hold or sack it
 $('#modal').addEventListener('click',e=>{const x=e.target.closest('[data-wx]');if(!x)return;const[w,id,z]=x.dataset.wx.split(':');
 if(w=='rpl'){const t=RL.choose(id,z);ui.close();if(t)ui.modal(`<p>${esc(t)}</p><button class="btn" data-close>Ride on</button>`);ui.refresh();return}
 if(w=='enc'){const t=ENC.choose(id,z);ui.close();if(t)ui.modal(`<p>${esc(t)}</p><button class="btn" data-close>Ride on</button>`);return}
 // v1.46: the combined army panel (split / merge / even out / move / gather)
 if(/^a(org|split|splitn|merge|bal|mv|gather)$/.test(w)){const v=s=>(document.getElementById(s)||{}).value;let t='';let ids=ui.orgIds||[];
  if(w=='aorg'){const a=(S.armies||[]).find(b=>b.id==id);ids=a?[a.id,...ARM.friends(a.id).map(b=>b.id)]:[]}
  else if(w=='asplit'||w=='asplitn'){const n0=S.armies.length;t=ARM.split(id,w=='asplit'?z:v('asn-'+id));if(S.armies.length>n0)ids=ids.concat(S.armies[S.armies.length-1].id)}
  else if(w=='amerge'){t=ARM.merge(id,z.split(','))}else if(w=='abal'){t=ARM.balance(id.split(','))}else if(w=='amv'){t=ARM.transfer(id,v('amvt-'+id),v('amvn-'+id))}else if(w=='agather'){t=ARM.gather(id,z.split(','))}
  if(t)ui.toast(t);orgModal(ids);ui.refresh();return}
 if(w=='atr'||w=='arein'||w=='arel'){const[to,n]=(z||'').split('_');const t=w=='atr'?ARM.transfer(id,to,n):w=='arein'?ARM.reinforce(id,z):ARM.release(id,z);if(t)ui.toast(t);if((S.armies||[]).some(a=>a.id==id))ui.modal(ARM.html(id,esc,row));else ui.close();ui.refresh();return}if(w=='apol'||w=='ago'||w=='adis'){const t=w=='apol'?ARM.policy(id,z):w=='ago'?ARM.order(id,'go',z):ARM.disband(id);if(t)ui.toast(t);if(w=='apol')ui.modal(ARM.html(id,esc,row));else ui.close();return}if(w=='ecap'){ui.modal(WAR.captured(id));return}const t=w=='ehold'?WAR.hold(id):WAR.sack(id);save();ui.close();ui.toast(t)});
 $('#modal').addEventListener('click',e=>{const tk=e.target.closest('[data-talk]');if(tk&&ui.onTalk){ui.onTalk(tk.dataset.talk);return}if(e.target.closest('[data-close]'))ui.close();const bb=e.target.closest('[data-b]');if(bb&&ui.onBattle)ui.onBattle(bb.dataset.b);if(e.target.closest('[data-new]'))ui.title(null);const pc=e.target.closest('.pc');if(pc){newGame(pc.dataset.path);ui.close();start(true)}if(e.target.closest('[data-continue]')){ui.close();start(false)}const ss=e.target.closest('[data-saveslot]');if(ss){saveSlot(+ss.dataset.saveslot);ui.toast('Saved to slot '+ss.dataset.saveslot);ui.gameMenu()}const ls=e.target.closest('[data-loadslot]');if(ls){if(!loadSlot(+ls.dataset.loadslot))ui.toast('That save could not be read');else{resetRuntime();ui.close();start(false);ui.toast('Game loaded')}}const us=e.target.closest('[data-undoslot]');if(us){ui.toast(undoSlot(+us.dataset.undoslot)?'Slot '+us.dataset.undoslot+' restored to the save it held before':'Nothing to undo');if(S.town)ui.gameMenu();else ui.title(null);return}
  if(e.target.closest('[data-export]')){const blob=new Blob([exportSave()],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=exportName();document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);ui.toast('Save downloaded: '+exportName());return}
  if(e.target.closest('[data-import]')){const f=document.getElementById('importFile');if(f){f.value='';f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;file.text().then(t=>{const err=importSave(t);if(err){ui.toast(err);return}resetRuntime();ui.close();start(false);ui.toast('Save loaded from '+file.name)})};f.click()}return}
  if(e.target.closest('[data-restorebak]')){if(!restoreBackup()){ui.toast('The backup could not be read');return}resetRuntime();ui.close();start(false);ui.toast('Backup restored. The game you left is now the backup.');return}
  if(e.target.closest('[data-quit]')){save();ui.title({path:S.path,y:S.y})}});
 setInterval(()=>{if(!ui.modalOpen){top();if(ui.tab!='stores')pane();const oh=OPN.due();if(oh)ui.modal(oh)}},700)
 // v1.31: a retaken Song city: give it back to the court or keep it
 $('#modal').addEventListener('click',e=>{const fx=e.target.closest('[data-fx]');if(!fx)return;const v=fx.dataset.fx;if(!v.startsWith('rt_'))return;const[k,id]=v.split(':');const t=JHU.decide(id,k=='rt_keep');ui.close();if(t)ui.modal(`<p>${esc(t)}</p><button class="btn" data-close>Good</button>`);ui.refresh()});
 $('#modal').addEventListener('click',e=>{const fx=e.target.closest('[data-fx]');if(!fx)return;const v=fx.dataset.fx;if(!v.startsWith('mo:')&&!v.startsWith('ms:'))return;const r=v.startsWith('mo:')?OPN.choose(v.slice(3)):OPN.shen(v.slice(3));if(r)ui.modal(r);else ui.close();ui.refresh()})}
export function chooseHTML(){return`<h2>Who are you?</h2><p>It is 1120. Emperor Huizong rules from Kaifeng, and beyond the Liao frontier the Jurchen Jin are rising. You are the new prefect of Qingshui, a river town by the sea. Pick the life you begin with. Each leads up its own ladder of ranks, and any of them can end on the Dragon Throne.</p><div class="pick">${Object.entries(PATHS).map(([k,v])=>`<button class="pc" data-path="${k}"><img src="${SP['pc_'+k].toDataURL()}" alt=""><b>${v.n}</b><span>${v.p}</span><small>${v.bonus}</small></button>`).join('')}</div>`}

// v1.07, Alvin: on the soldier path beaten bandits can be conscripted
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-consc]');if(!c)return;const n=S._consc||0;S._consc=0;const box=c.closest('.ownbox');
 if(c.dataset.consc=='1'&&n){S.party.army=(S.party.army||0)+n;S.rep.outlaw=Math.max(0,(S.rep.outlaw||0)-2);log(`You pressed ${n} captured bandits into your army.`);if(box)box.innerHTML=`<b class="ok">${n} former bandits join your army.</b> They fight like the outlaws they were.`;ui.refresh&&ui.refresh()}
 else if(box)box.innerHTML='You let the prisoners go. They scatter into the hills.'});
