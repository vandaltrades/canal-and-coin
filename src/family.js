// family.js: your own residence and the family that grows inside it. In the Song a man of standing had one
// principal wife (qi), married with betrothal gifts through a matchmaker, and could take concubines (qie) as his
// house and purse allowed. Each match ties you to the bride's family: merchants, officials, soldiers, gentry, scholars.
// Children are born, toddle about the house, train in their youth and come of age at sixteen.
import {S,bus,log} from './state.js';
import {blds,addGood} from './town.js';
import {genPerson} from './villagers.js';
import {TOWNS} from './data.js';
import * as HH from './household.js';

export const FAMS={
 merchant:{n:'merchant house',link:'Trade links: +90 cash a month from shared ventures',price:1.0},
 official:{n:'official family',link:'Court ties: +1.5 influence a month',price:1.4,req:()=>S.rank>=1,reqT:'second rank or higher'},
 military:{n:'military family',link:'Martial kin: +15 strength',price:1.1},
 gentry:{n:'landed gentry',link:'Estates: 4 rice to your stores each month',price:0.9},
 scholar:{n:'scholar family',link:'Learned kin: +1 renown a month, children study faster',price:1.2,req:()=>(S.qfame||0)>=20,reqT:'renown 20'},
 shen:{n:'Shen clan of Mingzhou',link:'Allied with your old rival: +120 cash a month',price:0}};
const SURN=['Chen','Lin','Zhao','Wang','Zhou','Wu','Xu','Sun','Zhu','Gao','He','Guo','Luo','Song','Xie','Han','Tang','Lu','Jiang','Cai','Ye','Pan','Du','Su'];
const GIVEN_F=['Lan','Mei','Ying','Hua','Xiu','Yu','Qiao','Yan','Fang','Lian','Ping','Rong','Shu','Ting','Wan','Yun','Zhen','Ning','Jing','Xian'];
const GIVEN_M=['Bao','Shun','Heng','Jian','Kang','Ming','Rui','Tai','Wen','Xiang','Yi','Cheng','De','Hai','Song','Tao','Yong','Zhong','Hao','Jun'];
// rooms for concubines by residence grade; the principal wife needs only the house itself
export const ROOMS=[0,0,2,5];
export const UPG={2:{need:{planks:12,tiles:10,stone:6},c:400},3:{need:{planks:20,tiles:18,stone:12,porcelain:4,silk:4},c:1500}};
export const GRADE=['','Thatched house','Courtyard house','Mansion'];

export const fam=()=>(S.fam=S.fam||{wives:[],kids:[],cands:[],harm:70,sur:SURN[(S.seed||7)%SURN.length]});
export const manor=()=>blds().find(b=>b.k=='manor'&&!b.site);
export const grade=()=>{const m=manor();return m?Math.min(3,m.l||1):0};
const wife=()=>fam().wives.find(w=>w.rank=='wife');
const concs=()=>fam().wives.filter(w=>w.rank=='conc');
export const monthsOld=k=>(S.y*12+S.m)-(k.by*12+k.bm);
export const ageOf=k=>Math.floor(monthsOld(k)/12);
export const stageOf=k=>{const a=ageOf(k);return a<3?'baby':a<12?'child':a<16?'youth':'adult'};
// sprite scale grows with age
export const scaleOf=p=>{if(!p.by&&p.by!==0)return 1;const a=monthsOld(p)/12;return a<3?.5:a<16?Math.min(.95,.55+(a-3)*.032):1};

function rnd(seed){let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function lookFor(seed,female){let p,i=0;do{p=genPerson(seed+i*31);i++}while(p.female!=female&&i<40);const L={...p.look,elder:false,beard:null};if(p.age=='elder')L.hair=['#1d140e','#2a1a10','#33221a'][seed%3];if(female){L.len='long';if(L.style=='bald')L.style='bun';L.hat=null}return L}

// the matchmaker brings three proposals each season
export function refresh(){const F=fam();const g=rnd(S.y*97+S.m*13+(S.seed||1)+F.wives.length*7919);const ks=Object.keys(FAMS).filter(k=>k!='shen');F.cands=[];
 for(let i=0;i<3;i++){const k=ks[Math.floor(g()*ks.length)],seed=Math.floor(g()*1e6),tw=TOWNS[Math.floor(g()*TOWNS.length)];
  F.cands.push({seed,n:SURN[Math.floor(g()*SURN.length)]+' '+GIVEN_F[Math.floor(g()*GIVEN_F.length)],fam:k,from:tw.n,age:16+Math.floor(g()*6),trait:['gentle','clever','spirited','pious','frugal','musical'][Math.floor(g()*6)]})}
 F.candAt=S.y*12+S.m}
export const priceOf=(c,rank)=>Math.round((rank=='wife'?1200:400)*FAMS[c.fam].price*(1+grade()*.25)/50)*50;
export function canWed(c,rank){const F=fam();if(!manor())return'Build your residence first';
 if(rank=='wife'&&wife())return'You already have a principal wife';if(rank=='conc'){if(!wife())return'Marry a principal wife first';if(concs().length>=ROOMS[grade()])return grade()<3?'Enlarge your residence to make room':'No more rooms'}
 const R=FAMS[c.fam];if(R.req&&!R.req())return'Their family asks for '+R.reqT;if(S.coin<priceOf(c,rank))return'Betrothal gifts cost '+priceOf(c,rank);return''}
export function wed(i,rank){const F=fam(),c=F.cands[i];if(!c)return'';const e=canWed(c,rank);if(e)return e;S.coin-=priceOf(c,rank);F.cands.splice(i,1);return join({...c,rank})}
function join(c){const F=fam();const w={id:'w'+(F.nid=(F.nid||0)+1),n:c.n,fam:c.fam,from:c.from,rank:c.rank,trait:c.trait,seed:c.seed,look:c.look||lookFor(c.seed,true),since:S.y,fav:70};F.wives.push(w);
 if(c.rank=='conc')F.harm=Math.max(0,F.harm-12);if(c.fam=='official')S.rep.court=Math.min(100,S.rep.court+5);if(c.fam=='merchant')S.rep.merch=Math.min(100,(S.rep.merch||50)+5);
 S.qfame=(S.qfame||0)+(c.rank=='wife'?10:3);log(c.rank=='wife'?`You marry ${w.n} of a ${FAMS[w.fam].n} from ${w.from}. Red sedan chairs, firecrackers and a feast.`:`${w.n} of a ${FAMS[w.fam].n} joins your house as a concubine.`);
 bus.emit('toast',c.rank=='wife'?'Married '+w.n:w.n+' joins the household');bus.emit('family');return c.rank=='wife'?`${w.n} is carried to your gate in a red sedan chair. You are married.`:`${w.n} moves into the side rooms.`}
// marrying into the rival clan (rival.js) brings a Shen daughter in through the same door
export function shenBride(name){const rank=wife()?'conc':'wife';join({n:name||'Shen Wan',fam:'shen',from:'Mingzhou',rank,trait:'shrewd',seed:4242})}
export function gift(){const F=fam();if(!F.wives.length)return'No one to give gifts to.';if(addGood('silk',-1)){}else if(S.coin>=120)S.coin-=120;else return'You need a bolt of silk or 120 cash.';F.harm=Math.min(100,F.harm+12);F.wives.forEach(w=>w.fav=Math.min(100,w.fav+8));return'Gifts of silk for every wife. The household is calmer.'}

export function upgrade(){const m=manor();if(!m)return'Build your residence first';const to=grade()+1,U=UPG[to];if(!U)return'Your residence is already a mansion';if(m.upg)return'Already rebuilding';if(S.coin<U.c)return'Rebuilding costs '+U.c;
 S.coin-=U.c;m.upg={to,need:{...U.need},have:{},prog:0};return`Builders will enlarge your home into a ${GRADE[to].toLowerCase()} once porters bring the materials.`}

const strong=()=>fam().harm>=30;
export const famStr=()=>fam().wives.filter(w=>w.fam=='military').length*15*(strong()?1:.5);
export function monthly(){const F=fam();if(!F.candAt||(S.y*12+S.m)-F.candAt>=3)refresh();const k=strong()?1:.5;
 for(const w of F.wives){if(w.fam=='merchant')S.coin+=Math.round(90*k);if(w.fam=='shen')S.coin+=Math.round(120*k);if(w.fam=='official')S.inf+=1.5*k;if(w.fam=='gentry')addGood('rice',k>=1?4:2);if(w.fam=='scholar')S.qfame=(S.qfame||0)+k}
 F.harm=Math.min(100,F.harm+2-concs().length*.6);if(F.harm<30&&Math.random()<.3)log('Quarrels in the inner quarters: the wives will not share a table. Gifts would help.');
 // births
 if(manor())for(const w of F.wives){if(F.kids.length>=12)break;const young=F.kids.filter(c=>c.mother==w.id&&monthsOld(c)<15).length;if(young)continue;if(Math.random()<(w.rank=='wife'?.06:.045)*(strong()?1:.5)){born(w)}}
 // growing up
 for(const c of F.kids){const a=ageOf(c);if(c.lastAge!=null&&a>c.lastAge){if(a==3)log(`${c.n} is walking and talking now.`);if(a==12)log(`${c.n} is twelve. Choose what ${c.boy?'he':'she'} studies.`);if(a==16){log(`${c.n} has come of age.`);bus.emit('toast',c.n+' came of age')}}c.lastAge=a;
  if(stageOf(c)=='youth'&&c.train){c.skill=(c.skill||0)+(c.train=='study'&&F.wives.some(w=>w.fam=='scholar')?2:1)}}}
function born(w){const F=fam(),g=rnd(S.y*31+S.m*7+F.kids.length);const boy=g()<.5;const seed=Math.floor(g()*1e6);const L=lookFor(seed,!boy);L.hair=w.look.hair;L.skin=w.look.skin;L.style=boy?'top':'twin';L.len=boy?'knee':'long';L.hat=null;
 const c={id:'k'+(F.nid=(F.nid||0)+1),n:F.sur+' '+(boy?GIVEN_M:GIVEN_F)[Math.floor(g()*20)],boy,mother:w.id,by:S.y,bm:S.m,seed,look:L,lastAge:0};F.kids.push(c);
 log(`${w.n} gives birth to a ${boy?'son':'daughter'}, ${c.n}.`);bus.emit('toast',`A ${boy?'son':'daughter'} is born`);bus.emit('family')}
export function train(id,t){const c=fam().kids.find(k=>k.id==id);if(!c||stageOf(c)!='youth')return'';c.train=t;return`${c.n} will ${t=='study'?'study the classics':t=='arms'?'train in arms':'learn the trade'}.`}
const ROLE={study:'official',arms:'captain',trade:'manager'};
export function appoint(id){const c=fam().kids.find(k=>k.id==id);if(!c||stageOf(c)!='adult'||c.done)return'';const role=ROLE[c.train||'trade'];HH.house().push({id:c.id,n:c.n,role,xp:Math.min(12*9-1,(c.skill||0)*2),since:S.y,kin:1});c.done='household';return`${c.n} takes up a post in your household as ${role=='official'?'a student official':role=='captain'?'a squad leader':'a clerk'}.`}
export function marryOut(id){const F=fam(),c=F.kids.find(k=>k.id==id);if(!c||stageOf(c)!='adult'||c.done)return'';const cost=c.boy?600:400;if(S.coin<cost)return(c.boy?'Betrothal gifts':'A dowry')+' costs '+cost;S.coin-=cost;
 const k=Object.keys(FAMS).filter(x=>x!='shen')[Math.floor(Math.random()*5)];c.done='married';c.inlaw=k;
 if(c.boy){join({n:SURN[Math.floor(Math.random()*SURN.length)]+' '+GIVEN_F[Math.floor(Math.random()*20)],fam:k,from:'a nearby county',rank:'dil',trait:'dutiful',seed:Math.floor(Math.random()*1e6)});}
 else{const w={n:'in-laws of '+c.n,fam:k};F.links=(F.links||[]).concat([{n:c.n,fam:k}])}
 return c.boy?`${c.n} marries into a ${FAMS[k].n}. The new daughter-in-law moves into your house and brings her family's ties.`:`${c.n} marries into a ${FAMS[k].n}. Your families are now linked.`}
// married-out daughters still bring their in-laws' favour
export function linkMonthly(){for(const l of fam().links||[]){if(l.fam=='merchant')S.coin+=45;if(l.fam=='official')S.inf+=.7;if(l.fam=='gentry')addGood('rice',2);if(l.fam=='scholar')S.qfame=(S.qfame||0)+.5}}
export const famMil=()=>(fam().links||[]).filter(l=>l.fam=='military').length*8;
// everyone who lives in the residence and should be seen there
export function members(){const F=fam();return[...F.wives.map(w=>({...w,key:'fm'+w.id})),...F.kids.filter(c=>c.done!='married'||c.boy).map(c=>({...c,key:'fm'+c.id}))]}

export function manorHTML(esc,row,bar){const F=fam(),m=manor(),G=grade();let h=`<h2>${GRADE[G]||'Your residence'}</h2>`;
 if(!m)return h+'<p>Still being built.</p>';
 h+=row('Grade',G+' of 3')+row('Rooms for concubines',concs().length+' / '+ROOMS[G])+row('Household harmony',Math.round(F.harm),F.harm<30?'bad':'ok');
 if(m.upg)h+=row('Rebuilding',Math.round(m.upg.prog*100)+'%')+'<p class="hint">Porters are carrying materials from your stores to the site.</p>';
 else if(UPG[G+1]){const U=UPG[G+1];h+=`<p><button class="btn" data-act="mupg">Enlarge into a ${GRADE[G+1].toLowerCase()} (${U.c})</button><br><small>Materials: ${Object.entries(U.need).map(([g,n])=>n+' '+g).join(', ')}</small></p>`}
 h+='<h3>Wives</h3>';const W=F.wives.filter(w=>w.rank!='dil');
 h+=W.length?W.map(w=>`<p><b>${esc(w.n)}</b> <small>${w.rank=='wife'?'principal wife':'concubine'}, ${esc(w.trait)}, of a ${esc(FAMS[w.fam].n)} from ${esc(w.from)}</small><br><small class="ok">${esc(FAMS[w.fam].link)}</small></p>`).join(''):'<p class="hint">No wife yet. The matchmaker has proposals below.</p>';
 if(W.length)h+=`<p><button class="mini" data-act="mgift">Give silk gifts (1 silk or 120)</button></p>`;
 const D=F.wives.filter(w=>w.rank=='dil');if(D.length)h+='<p><small>Daughters-in-law: '+D.map(w=>esc(w.n)+' ('+esc(FAMS[w.fam].n)+')').join(', ')+'</small></p>';
 h+='<h3>Children</h3>';
 h+=F.kids.length?F.kids.map(c=>{const st=stageOf(c),a=ageOf(c);let o=`<p><b>${esc(c.n)}</b> <small>${c.boy?'son':'daughter'}, ${a<1?'newborn':a+' years'}${c.done?', '+c.done:''}</small>`;
  if(st=='youth')o+='<br>'+['study','arms','trade'].map(t=>`<button class="mini ${c.train==t?'on':''}" data-act="ktrain" data-k="${c.id}" data-t="${t}">${t=='study'?'Classics':t=='arms'?'Arms':'Trade'}</button>`).join(' ');
  if(st=='adult'&&!c.done)o+=`<br><button class="mini" data-act="kpost" data-k="${c.id}">Give a household post</button> <button class="mini" data-act="kwed" data-k="${c.id}">Arrange a marriage (${c.boy?600:400})</button>`;return o+'</p>'}).join(''):'<p class="hint">Children are born to your wives over the years. They grow up here and come of age at sixteen.</p>';
 h+='<h3>The matchmaker</h3><p class="hint">New proposals each season. Each family brings its own ties.</p>';
 h+=(F.cands||[]).map((c,i)=>{const ew=canWed(c,'wife'),ec=canWed(c,'conc');return`<p><b>${esc(c.n)}</b>, ${c.age}, ${esc(c.trait)} <small>of a ${esc(FAMS[c.fam].n)} from ${esc(c.from)}</small><br><small>${esc(FAMS[c.fam].link)}</small><br>`+
  `<button class="mini" data-act="wed" data-i="${i}" data-r="wife" ${ew?'disabled title="'+esc(ew)+'"':''}>As principal wife (${priceOf(c,'wife')})</button> <button class="mini" data-act="wed" data-i="${i}" data-r="conc" ${ec?'disabled title="'+esc(ec)+'"':''}>As concubine (${priceOf(c,'conc')})</button>`+(ew&&ec?`<br><small class="bad">${esc(wife()?ec:ew)}</small>`:'')+'</p>'}).join('');
 return h}
export function summary(esc){const F=fam();if(!F.wives.length&&!F.kids.length)return'';return`<h3>Family</h3><p>${F.wives.filter(w=>w.rank!='dil').map(w=>esc(w.n)+(w.rank=='wife'?' (wife)':' (concubine)')).join(', ')}${F.kids.length?'<br>Children: '+F.kids.map(c=>esc(c.n.split(' ')[1])+' '+ageOf(c)).join(', '):''}</p>`}
