// family.js: your own residence and the family that grows inside it. In the Song a man of standing had one
// principal wife (qi), married with betrothal gifts through a matchmaker, and could take concubines (qie) as his
// house and purse allowed. Each match ties you to the bride's family: merchants, officials, soldiers, gentry, scholars.
// Children are born, toddle about the house, train in their youth and come of age at sixteen.
//
// v1.32 (Alvin: "i should see kids after getting married, their abilities randomised. my family influence should be
// beyond the small bonuses given by my wives... all the older mechanics dont kick in properly"):
//  - every new game starts with a thatched residence standing, so the matchmaker is there from the first season
//  - a bride is with child soon after the wedding (first birth about 3 months later), then every year or so
//  - children grow on a family clock, GROW child-months per calendar month, so they come of age within a reign
//  - each child has four abilities (learning, martial, charm, acumen) rolled at birth, a talent, and grows them
//    by training; grown children can be recommended for office, given a command, sent to run a branch house,
//    married into a great family or court faction, or given a household post
//  - clan standing sums wives, in-laws, children's posts, honours and the residence, and pays influence and
//    court favour every month; in-law families send requests and offers to the Chronicle
import {S,bus,log} from './state.js';
import {blds,addGood,takeGood,totals} from './town.js';
import {genPerson} from './villagers.js';
import {TOWNS} from './data.js';
import * as HH from './household.js';
import * as CO from './court.js';
import * as ST from './story.js';

export const FAMS={
 merchant:{n:'merchant house',link:'Trade links: +90 cash a month, and joint ventures',price:1.0},
 official:{n:'official family',link:'Court ties: +1.5 influence a month, warnings of censors',price:1.4,req:()=>S.rank>=1||standing()>=30,reqT:'second rank or clan standing 30'},
 military:{n:'military family',link:'Martial kin: +15 strength, riders in time of need',price:1.1},
 gentry:{n:'landed gentry',link:'Estates: 4 rice to your stores each month',price:0.9},
 scholar:{n:'scholar family',link:'Learned kin: +1 renown a month, children study faster',price:1.2,req:()=>(S.qfame||0)>=20||standing()>=25,reqT:'renown 20 or clan standing 25'},
 shen:{n:'Shen clan of Mingzhou',link:'Allied with your old rival: +120 cash a month',price:0}};
const SURN=['Chen','Lin','Zhao','Wang','Zhou','Wu','Xu','Sun','Zhu','Gao','He','Guo','Luo','Song','Xie','Han','Tang','Lu','Jiang','Cai','Ye','Pan','Du','Su'];
const GIVEN_F=['Lan','Mei','Ying','Hua','Xiu','Yu','Qiao','Yan','Fang','Lian','Ping','Rong','Shu','Ting','Wan','Yun','Zhen','Ning','Jing','Xian'];
const GIVEN_M=['Bao','Shun','Heng','Jian','Kang','Ming','Rui','Tai','Wen','Xiang','Yi','Cheng','De','Hai','Song','Tao','Yong','Zhong','Hao','Jun'];
// rooms for concubines by residence grade; the principal wife needs only the house itself
export const ROOMS=[0,0,2,5];
export const UPG={2:{need:{planks:12,tiles:10,stone:6},c:400},3:{need:{planks:20,tiles:18,stone:12,porcelain:4,silk:4},c:1500}};
export const GRADE=['','Thatched house','Courtyard house','Mansion'];
// children grow this many months for every month of the calendar (16 years in about 32 months of play)
export const GROW=6;
export const ABIL={wit:'Learning',arms:'Martial',charm:'Charm',acumen:'Acumen'};
const AB_COL={wit:'#3b5590',arms:'#8a2420',charm:'#a0508a',acumen:'#c08a3a'};
export const TALENTS={
 prodigy:{n:'Child prodigy',ab:'wit',d:'Learning grows twice as fast'},
 ox:{n:'Strong as an ox',ab:'arms',d:'Martial grows twice as fast'},
 honey:{n:'Honeyed tongue',ab:'charm',d:'Charm grows twice as fast'},
 abacus:{n:'Born with an abacus',ab:'acumen',d:'Acumen grows twice as fast'},
 filial:{n:'Filial',d:'Never feuds over the inheritance; keeps the household calm'},
 lucky:{n:'Lucky star',d:'Better odds in every post'},
 sickly:{n:'Sickly',d:'Grows abilities more slowly'},
 wild:{n:'Wild',d:'Strong-willed: more martial, less patience for books'}};
const MOTHER_AB={scholar:'wit',military:'arms',merchant:'acumen',official:'charm',shen:'acumen'};

const now=()=>S.y*12+S.m;
export const fam=()=>{const F=(S.fam=S.fam||{wives:[],kids:[],cands:[],harm:70,sur:SURN[(S.seed||7)%SURN.length]});
 // older saves: give children a growth clock and abilities the first time they are seen
 for(const k of F.kids){if(k.gm==null)k.gm=Math.max(0,now()-(k.by*12+k.bm));if(!k.ab)rollAbilities(k,F.wives.find(w=>w.id==k.mother))}
 return F};
export const manor=()=>blds().find(b=>b.k=='manor'&&!b.site);
export const grade=()=>{const m=manor();return m?Math.min(3,m.l||1):0};
const wife=()=>fam().wives.find(w=>w.rank=='wife');
const concs=()=>fam().wives.filter(w=>w.rank=='conc');
export const monthsOld=k=>k.gm!=null?k.gm:(S.y*12+S.m)-(k.by*12+k.bm);
export const ageOf=k=>Math.floor(monthsOld(k)/12);
export const stageOf=k=>{const a=ageOf(k);return a<3?'baby':a<12?'child':a<16?'youth':'adult'};
// sprite scale grows with age
export const scaleOf=p=>{if(!p.by&&p.by!==0)return 1;const a=monthsOld(p)/12;return a<3?.5:a<16?Math.min(.95,.55+(a-3)*.032):1};

function rnd(seed){let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function lookFor(seed,female){let p,i=0;do{p=genPerson(seed+i*31);i++}while(p.female!=female&&i<40);const L={...p.look,elder:false,beard:null};if(p.age=='elder')L.hair=['#1d140e','#2a1a10','#33221a'][seed%3];if(female){L.len='long';if(L.style=='bald')L.style='bun';L.hat=null}return L}

// ---------- abilities ----------
// 2..7 at birth, +2 for the mother's family line, +3 for the talent; trained and grown up to 20
export function rollAbilities(k,mother){const g=rnd((k.seed||1)+17);k.ab={};for(const a in ABIL)k.ab[a]=2+Math.floor(g()*6);
 const ma=mother&&MOTHER_AB[mother.fam];if(ma)k.ab[ma]+=2;
 const tk=Object.keys(TALENTS);if(!k.talent)k.talent=tk[Math.floor(g()*tk.length)];const T=TALENTS[k.talent];if(T.ab)k.ab[T.ab]+=3;if(k.talent=='wild'){k.ab.arms+=2;k.ab.wit=Math.max(1,k.ab.wit-1)}
 for(const a in k.ab)k.ab[a]=Math.min(20,k.ab[a]);return k.ab}
export const best=k=>Object.keys(ABIL).sort((a,b)=>k.ab[b]-k.ab[a])[0];
const TRAIN_AB={study:'wit',arms:'arms',trade:'acumen',rites:'charm'};
function grow(k,a,n){const T=TALENTS[k.talent]||{};let m=n*(T.ab==a?2:1)*(k.talent=='sickly'?.6:1);if(k.talent=='wild'&&a=='wit')m*=.6;k.ab[a]=Math.min(20,k.ab[a]+m)}
export const abTxt=k=>Object.keys(ABIL).map(a=>ABIL[a]+' '+Math.floor(k.ab[a])).join(', ');

// ---------- the matchmaker ----------
// three proposals each season; a great clan draws daughters of the court factions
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
 // a bride is with child soon after the wedding (daughters-in-law bear grandchildren into their own branch, not counted here)
 if(c.rank!='dil')w.due=now()+3;
 if(c.rank=='conc')F.harm=Math.max(0,F.harm-12);if(c.fam=='official')S.rep.court=Math.min(100,S.rep.court+5);if(c.fam=='merchant')S.rep.merch=Math.min(100,(S.rep.merch||50)+5);
 S.qfame=(S.qfame||0)+(c.rank=='wife'?10:3);log(c.rank=='wife'?`You marry ${w.n} of a ${FAMS[w.fam].n} from ${w.from}. Red sedan chairs, firecrackers and a feast.`:c.rank=='dil'?`${w.n} of a ${FAMS[w.fam].n} marries into your house.`:`${w.n} of a ${FAMS[w.fam].n} joins your house as a concubine.`);
 bus.emit('toast',c.rank=='wife'?'Married '+w.n:w.n+' joins the household');bus.emit('family');return c.rank=='wife'?`${w.n} is carried to your gate in a red sedan chair. You are married.`:`${w.n} moves into the side rooms.`}
// marrying into the rival clan (rival.js) brings a Shen daughter in through the same door
export function shenBride(name){const rank=wife()?'conc':'wife';join({n:name||'Shen Wan',fam:'shen',from:'Mingzhou',rank,trait:'shrewd',seed:4242})}
export function gift(){const F=fam();if(!F.wives.length)return'No one to give gifts to.';if(addGood('silk',-1)){}else if(S.coin>=120)S.coin-=120;else return'You need a bolt of silk or 120 cash.';F.harm=Math.min(100,F.harm+12);F.wives.forEach(w=>w.fav=Math.min(100,w.fav+8));return'Gifts of silk for every wife. The household is calmer.'}

export function upgrade(){const m=manor();if(!m)return'Build your residence first';const to=grade()+1,U=UPG[to];if(!U)return'Your residence is already a mansion';if(m.upg)return'Already rebuilding';if(S.coin<U.c)return'Rebuilding costs '+U.c;
 S.coin-=U.c;m.upg={to,need:{...U.need},have:{},prog:0};return`Builders will enlarge your home into a ${GRADE[to].toLowerCase()} once porters bring the materials.`}

// ---------- clan standing ----------
// everything that makes your family a power: who you married, who your children married, the posts they hold
export function standingParts(){const F=fam(),P=[];const add=(n,v)=>{if(v)P.push([n,Math.round(v)])};
 add('Principal wife',F.wives.filter(w=>w.rank=='wife').reduce((a,w)=>a+(w.fam=='official'||w.fam=='shen'?14:10),0));
 add('Concubines',concs().length*4);add('Daughters-in-law',F.wives.filter(w=>w.rank=='dil').length*5);
 add('In-law families',(F.links||[]).reduce((a,l)=>a+(l.fac?14:l.branch?4:7),0));
 const K=F.kids.filter(k=>!k.dead);add('Children',K.length*2);
 add('Sons in office',K.filter(k=>k.done=='office').reduce((a,k)=>a+6+(k.post?k.post.lvl:1)*6,0));
 add('Children in command',K.filter(k=>k.done=='command').length*8);add('Branch houses',K.filter(k=>k.done=='branch').length*6);
 add('Daughter in the palace',K.filter(k=>k.done=='palace').length*30);add('Household posts',K.filter(k=>k.done=='household').length*3);
 add('Residence',grade()*5);add('Generations',((S.hero&&S.hero.gen)||1)*5-5);add('Court honours',F.honour||0);
 add('Clan temple',blds().some(b=>b.k=='clanhall'&&!b.site)?10:0);return P}
export const standing=()=>standingParts().reduce((a,p)=>a+p[1],0);
export const CLAN=[[0,'A humble family'],[20,'A respectable family'],[50,'A notable clan'],[90,'A great clan'],[140,'One of the great houses of the realm']];
export const clanTier=()=>{const s=standing();let t=0;CLAN.forEach((c,i)=>{if(s>=c[0])t=i});return t};

const strong=()=>fam().harm>=30;
export const famStr=()=>fam().wives.filter(w=>w.fam=='military').length*15*(strong()?1:.5)+fam().kids.filter(k=>k.done=='command').reduce((a,k)=>a+Math.round(k.ab.arms*2),0);
export function monthly(){const F=fam();if(!F.candAt||(S.y*12+S.m)-F.candAt>=3)refresh();const k=strong()?1:.5;
 for(const w of F.wives){if(w.fam=='merchant')S.coin+=Math.round(90*k);if(w.fam=='shen')S.coin+=Math.round(120*k);if(w.fam=='official')S.inf+=1.5*k;if(w.fam=='gentry')addGood('rice',k>=1?4:2);if(w.fam=='scholar')S.qfame=(S.qfame||0)+k}
 F.harm=Math.min(100,F.harm+2-concs().length*.6+(F.kids.some(c=>c.talent=='filial'&&!c.dead)?1:0));if(F.harm<30&&Math.random()<.3)log('Quarrels in the inner quarters: the wives will not share a table. Gifts would help.');
 // births: a due date set at the wedding, then a new pregnancy every year or so while the house is at peace
 for(const w of F.wives){if(w.rank=='dil')continue;if(w.due!=null){if(now()>=w.due){w.due=null;w.next=now()+5;if(F.kids.length<14)born(w)}continue}
  if(F.kids.length>=14||now()<(w.next||0))continue;if(Math.random()<(w.rank=='wife'?.25:.18)*(strong()?1:.5)){w.due=now()+3;log(`${w.n} is with child.`);bus.emit('toast',w.n+' is with child')}}
 // growing up on the family clock
 for(const c of F.kids){if(c.dead)continue;const before=ageOf(c);c.gm+=GROW;const a=ageOf(c);const st=stageOf(c);
  if(st=='child')grow(c,Object.keys(ABIL)[Math.floor(Math.random()*4)],.4);
  if(st=='youth'){const t=c.train||'study';const ab=TRAIN_AB[t]||'wit';const sch=t=='study'&&F.wives.some(w=>w.fam=='scholar')?1.5:1;grow(c,ab,1.1*sch);c.skill=(c.skill||0)+sch*GROW/3}
  if(a>before){if(before<3&&a>=3)log(`${c.n} is walking and talking now. ${c.boy?'He':'She'} shows a gift: ${TALENTS[c.talent].n.toLowerCase()}.`);
   if(before<12&&a>=12){log(`${c.n} is twelve. Choose what ${c.boy?'he':'she'} studies.`);bus.emit('toast',c.n+' is ready to study')}
   if(before<16&&a>=16){log(`${c.n} has come of age. ${abTxt(c)}.`);bus.emit('toast',c.n+' came of age');ST.post(c.n+' comes of age',comeOfAgeHTML(c),{noAsk:1})}}
  c.lastAge=a}
 postsMonthly();
 // standing pays: the great families of the realm listen to you
 const s=standing();S.inf=(S.inf||0)+s/40;if(s>=50)S.rep.court=Math.min(100,S.rep.court+.3);
 const t=clanTier();if(t>(F.tierSeen||0)){F.tierSeen=t;log(`Your family is now ${CLAN[t][1].toLowerCase()}.`);bus.emit('toast','Clan: '+CLAN[t][1])}
 inlawMonthly()}
function born(w){const F=fam(),g=rnd(S.y*31+S.m*7+F.kids.length+(w.seed||0));const boy=g()<.5;const seed=Math.floor(g()*1e6);const L=lookFor(seed,!boy);L.hair=w.look.hair;L.skin=w.look.skin;L.style=boy?'top':'twin';L.len=boy?'knee':'long';L.hat=null;
 const used=new Set(F.kids.map(k=>k.n));let nm;for(let i=0;i<40;i++){nm=F.sur+' '+(boy?GIVEN_M:GIVEN_F)[Math.floor(g()*20)];if(!used.has(nm))break}
 const c={id:'k'+(F.nid=(F.nid||0)+1),n:nm,boy,mother:w.id,by:S.y,bm:S.m,gm:0,seed,look:L,lastAge:0};rollAbilities(c,w);F.kids.push(c);
 S.qfame=(S.qfame||0)+2;log(`${w.n} gives birth to a ${boy?'son':'daughter'}, ${c.n}. Red eggs are sent round the neighbours.`);bus.emit('toast',`A ${boy?'son':'daughter'} is born: ${c.n}`);bus.emit('family');return c}
function comeOfAgeHTML(c){return`<h2>${c.n} comes of age</h2><p>${c.boy?'He takes the cap':'She takes the hairpin'} before the ancestors. ${c.boy?'His':'Her'} gifts: <b>${abTxt(c)}</b>, and ${TALENTS[c.talent].n.toLowerCase()}.</p><p>Open your residence to choose ${c.boy?'his':'her'} future: an office through your influence at court, a command, a branch of the family business, or a marriage that ties you to a great house.</p><button class="btn red" data-close>Continue</button>`}

export function train(id,t){const c=fam().kids.find(k=>k.id==id);if(!c||stageOf(c)!='youth')return'';c.train=t;return`${c.n} will ${t=='study'?'study the classics':t=='arms'?'train in arms':t=='rites'?'learn music, poetry and the rites':'learn the trade'}.`}

// ---------- what grown children do ----------
const kid=id=>fam().kids.find(k=>k.id==id);
const free=c=>c&&stageOf(c)=='adult'&&!c.done&&!c.dead;
const ROLE={study:'official',arms:'captain',trade:'manager',rites:'manager'};
export function appoint(id){const c=kid(id);if(!free(c))return'';if(HH.house().length>=HH.MAX+2)return'Your household is full.';const role=ROLE[c.train||'trade'];HH.house().push({id:c.id,n:c.n,role,xp:Math.min(12*9-1,(c.skill||0)*2+c.ab[TRAIN_AB[c.train||'trade']]*3),since:S.y,kin:1});c.done='household';return`${c.n} takes up a post in your household as ${role=='official'?'a student official':role=='captain'?'a squad leader':'a clerk'}.`}
// the yin privilege: an official's sons may be given a post without the exams, if the father has standing at court
export const officeNeed=()=>({inf:15});
export function canOffice(c){if(!free(c))return'Not of age or already settled';if(!c.boy)return'Only sons can hold office';if(c.ab.wit<8)return'Needs learning 8';if((S.inf||0)<15)return'Needs 15 influence to recommend him';return''}
export function office(id){const c=kid(id);const e=canOffice(c);if(e)return e;S.inf-=15;const ok=TOWNS.filter(t=>!t.home&&!t.jin&&t.tier!='hamlet');const tw=ok[Math.floor(Math.random()*ok.length)]||TOWNS[0];
 c.done='office';c.post={town:tw.n,lvl:1,xp:0};S.rep.court=Math.min(100,S.rep.court+3);log(`${c.n} is given a post in ${tw.n} on your recommendation.`);return`On your word the court appoints ${c.n} assistant prefect of ${tw.n}. He will send you news, influence and favours, and rise if he is able.`}
export function canCommand(c){if(!free(c))return'Not of age or already settled';if(c.ab.arms<8)return'Needs martial 8';return''}
export function command(id){const c=kid(id);const e=canCommand(c);if(e)return e;const men=10+Math.round(c.ab.arms);S.party.army=(S.party.army||0)+men;c.done='command';c.post={men};S.merit=(S.merit||0)+2;
 return`${c.n} takes command of ${men} men under your banner. ${c.boy?'His':'Her'} martial skill adds to your strength.`}
export function canBranch(c){if(!free(c))return'Not of age or already settled';if(c.ab.acumen<6)return'Needs acumen 6';if(S.coin<300)return'Needs 300 cash to open the branch';return''}
export function branch(id){const c=kid(id);const e=canBranch(c);if(e)return e;S.coin-=300;const ok=TOWNS.filter(t=>!t.home&&!t.jin);const tw=ok[Math.floor(Math.random()*ok.length)]||TOWNS[0];c.done='branch';c.post={town:tw.n,cash:0};S.rep.merch=Math.min(100,(S.rep.merch||50)+4);
 return`${c.n} opens a branch of the family house in ${tw.n}. Profits come home every month.`}
// marriages: ordinary families, or once you have influence, a family of one of the court factions
export const MATCH_FAC=['cai','yuanyou','zhong','eunuch','flower'];
export function matchOptions(){const L=Object.keys(FAMS).filter(k=>k!='shen').map(k=>({k,n:FAMS[k].n,cost:400}));
 if((S.inf||0)>=25)for(const f of MATCH_FAC){const F0=CO.FACS.find(x=>x.id==f);if(F0&&CO.st(f).on)L.push({k:'fac:'+f,n:'a family of '+F0.n.replace(/^The /,'the '),cost:900,fac:f})}return L}
export function marryOut(id,to){const F=fam(),c=kid(id);if(!free(c))return'';const opts=matchOptions();const o=to?opts.find(x=>x.k==to):opts[Math.floor(Math.random()*5)];if(!o)return'That match is not open to you.';const cost=o.cost+(c.boy?200:0);if(S.coin<cost)return(c.boy?'Betrothal gifts':'A dowry')+' costs '+cost;S.coin-=cost;
 const charm=c.ab.charm;c.done='married';c.inlaw=o.k;
 if(o.fac){CO.reg(o.fac,20+Math.round(charm));F.links=(F.links||[]).concat([{n:c.n,fam:'official',fac:o.fac,charm}]);S.inf+=5;S.rep.court=Math.min(100,S.rep.court+4);
  if(c.boy)join({n:SURN[Math.floor(Math.random()*SURN.length)]+' '+GIVEN_F[Math.floor(Math.random()*20)],fam:'official',from:'Kaifeng',rank:'dil',trait:'proud',seed:Math.floor(Math.random()*1e6)});
  return`${c.n} marries into ${o.n}. They will speak for your house at court (regard +${20+Math.round(charm)}).`}
 if(c.boy){join({n:SURN[Math.floor(Math.random()*SURN.length)]+' '+GIVEN_F[Math.floor(Math.random()*20)],fam:o.k,from:'a nearby county',rank:'dil',trait:'dutiful',seed:Math.floor(Math.random()*1e6)});}
 F.links=(F.links||[]).concat([{n:c.n,fam:o.k,charm}]);
 return c.boy?`${c.n} marries into a ${FAMS[o.k].n}. The new daughter-in-law moves into your house and brings her family's ties.`:`${c.n} marries into a ${FAMS[o.k].n}. Your families are now linked.`}
// a daughter of great charm can be presented at the palace; a consort's family stands near the throne
export function canPalace(c){if(!free(c))return'Not of age or already settled';if(c.boy)return'';if(c.ab.charm<12)return'Needs charm 12';if((S.inf||0)<40)return'Needs 40 influence to present her';return''}
export function palace(id){const c=kid(id);const e=canPalace(c);if(e)return e;S.inf-=40;c.done='palace';S.rep.court=Math.min(100,S.rep.court+10);S.qfame=(S.qfame||0)+25;
 ST.post(c.n+' enters the palace',`<h2>${c.n} enters the palace</h2><p>A yellow sedan chair carries ${c.n} through the East Flowery Gate. She is made a lady of the inner court. Your family now has a voice beside the throne.</p><button class="btn red" data-close>Bow to the north</button>`,{noAsk:1});return`${c.n} is presented at the palace and chosen for the inner court.`}
// posts held by grown children, every month
function postsMonthly(){for(const c of fam().kids){if(c.dead||!c.post)continue;const luck=c.talent=='lucky'?1.3:1;
 if(c.done=='office'){S.inf+=(.6+c.ab.wit*.08)*c.post.lvl;S.rep.court=Math.min(100,S.rep.court+.15*c.post.lvl);c.post.xp+=(c.ab.wit/10)*luck;grow(c,'wit',.15);
  if(c.post.lvl<4&&c.post.xp>=8*c.post.lvl){c.post.xp=0;c.post.lvl++;const T=['','assistant prefect','prefect','circuit intendant','vice minister'][c.post.lvl];log(`${c.n} is promoted ${T}.`);bus.emit('toast',`${c.n} promoted ${T}`)}}
 else if(c.done=='command'){S.merit=(S.merit||0)+.1*luck;grow(c,'arms',.15)}
 else if(c.done=='branch'){const g=Math.round((c.ab.acumen*12+40)*luck);S.coin+=g;c.post.cash=(c.post.cash||0)+g;grow(c,'acumen',.15)}
 else if(c.done=='palace'){S.inf+=3;S.rep.court=Math.min(100,S.rep.court+.4)}}}
export const officeTitle=c=>c.post&&['','Assistant prefect','Prefect','Circuit intendant','Vice minister'][c.post.lvl||1];
// married-out children still bring their in-laws' favour
export function linkMonthly(){for(const l of fam().links||[]){const ch=1+(l.charm||5)/20;if(l.fac){S.inf+=.8*ch;CO.reg(l.fac,.6);continue}if(l.fam=='merchant')S.coin+=Math.round(45*ch);if(l.fam=='official')S.inf+=.7*ch;if(l.fam=='gentry')addGood('rice',2);if(l.fam=='scholar')S.qfame=(S.qfame||0)+.5*ch}}
export const famMil=()=>(fam().links||[]).filter(l=>l.fam=='military').length*8;

// ---------- in-laws come calling ----------
// every few months one of the families you married into asks something of you or offers something
const INLAW={
 merchant:w=>({t:'A joint venture with your in-laws',p:`${w.n}'s father has a boat of lacquerware bound for Quanzhou and a share going spare. "Put in 300, family should profit together."`,o:[
  ['Put in 300 cash',()=>S.coin>=300,()=>{S.coin-=300;fam().venture={pay:620,at:now()+3};return'The share is yours. The boat should be back in three months.'}],
  ['Decline politely',()=>1,()=>{w.fav=Math.max(0,w.fav-5);return'"Another time, then." Your wife looks disappointed.'}]]}),
 official:w=>({t:'A word from the ministry',p:`${w.n}'s uncle, a secretary in the Ministry of Personnel, writes: a censor has been asking about your accounts. For 150 cash in the right sleeves, the matter goes away and your name goes up.`,o:[
  ['Send 150 cash',()=>S.coin>=150,()=>{S.coin-=150;S.inf+=6;S.rep.court=Math.min(100,S.rep.court+3);fam().shield=1;return'The censor turns his eye elsewhere. Influence +6, court favour +3, and the next slander against you will fail.'}],
  ['Ask him only to keep you informed',()=>1,()=>{fam().shield=1;return'He will warn you. The next slander against you will fail.'}]]}),
 military:w=>({t:'Your in-laws send riders',p:`${w.n}'s brothers ride in from the frontier with their retainers. "Bandits are bold this year. Let us stay a season and earn our keep."`,o:[
  ['Take them on (60 cash)',()=>S.coin>=60,()=>{S.coin-=60;S.party.army=(S.party.army||0)+8;return'Eight hard riders join your men.'}],
  ['Feast them and send them home',()=>S.coin>=40,()=>{S.coin-=40;w.fav=Math.min(100,w.fav+6);return'A night of wine and boasting. Your wife is pleased.'}]]}),
 gentry:w=>({t:'A hard year on the estates',p:`Hail flattened ${w.n}'s family's wheat. Her mother asks, a little stiffly, for 10 loads of rice to see the tenants through.`,o:[
  ['Send 10 rice',()=>(totals().rice||0)>=10,()=>{takeGood('rice',10,false,'Rice for the in-laws');w.fav=Math.min(100,w.fav+12);fam().honour=(fam().honour||0)+2;fam().harm=Math.min(100,fam().harm+6);return'The tenants eat. Your wife\'s family speaks well of you across the county. Clan standing +2.'}],
  ['Send 120 cash',()=>S.coin>=120,()=>{S.coin-=120;w.fav=Math.min(100,w.fav+6);return'Silver will buy them grain.'}],
  ['Refuse',()=>1,()=>{w.fav=Math.max(0,w.fav-15);fam().harm=Math.max(0,fam().harm-8);return'Your wife does not speak to you for a week.'}]]}),
 scholar:w=>({t:'The family school',p:`${w.n}'s father keeps a famous family school. He offers to take your children for a season.`,o:[
  ['Send the children (100 cash)',()=>S.coin>=100&&fam().kids.some(k=>!k.dead&&stageOf(k)!='baby'&&stageOf(k)!='adult'),()=>{S.coin-=100;for(const k of fam().kids)if(!k.dead&&(stageOf(k)=='child'||stageOf(k)=='youth'))k.ab.wit=Math.min(20,k.ab.wit+2);return'They come back reciting the Analects. Learning +2 for every child.'}],
  ['Not this year',()=>1,()=>'He nods. The offer stands.']]}),
 shen:w=>({t:'The Shen share their ledgers',p:'Your Shen in-laws offer to put your goods in their Mingzhou warehouses at cost this season.',o:[
  ['Accept',()=>1,()=>{S.coin+=200;return'Their agents sell your goods with theirs. 200 cash comes home.'}]]}),
 fac:l=>({t:'News from the '+(CO.FACS.find(f=>f.id==l.fac)||{n:'court'}).n.replace(/^The /,''),p:`${l.n} writes from the household you married into. "They ask whether our house stands with them in the coming fight at court."`,o:[
  ['Pledge your support',()=>1,()=>{CO.reg(l.fac,15);S.inf+=4;for(const f of CO.FACS)if(f.id!=l.fac&&CO.rel(l.fac,f.id)<=-40&&CO.st(f.id).on)CO.reg(f.id,-6);return'Your house stands with them. Influence +4; their rivals note it.'}],
  ['Stay out of it',()=>1,()=>{CO.reg(l.fac,-4);return'"A careful house," they say, not kindly.'}]]})};
function inlawMonthly(){const F=fam();
 if(F.venture&&now()>=F.venture.at){S.coin+=F.venture.pay;log(`The in-laws' boat is home from Quanzhou. Your share pays ${F.venture.pay} cash.`);bus.emit('toast','Joint venture paid '+F.venture.pay);F.venture=null}
 if(F.ev&&!F.ev.done&&now()-F.ev.at>=3){F.ev.done=1;const e=ST.get(F.ev.sid);if(e){e.done=true;e.read=true}}
 if(F.ev&&!F.ev.done)return;if(now()<(F.evNext||0))return;
 const who=[...F.wives.filter(w=>w.rank!='dil').map(w=>({w,k:w.fam})),...(F.links||[]).filter(l=>l.fac).map(l=>({w:l,k:'fac'}))];if(!who.length)return;
 if(F.evNext==null){F.evNext=now()+2;return}
 const p=who[Math.floor(Math.random()*who.length)];const e=INLAW[p.k];if(!e)return;F.evNext=now()+3+Math.floor(Math.random()*2);
 F.ev={k:p.k,wid:p.w.id||null,ln:p.w.n,at:now(),done:0};const ent=ST.post(e(p.w).t,evHTML(),{kind:'family'});F.ev.sid=ent.id}
const evWho=()=>{const F=fam(),v=F.ev;if(!v)return null;return v.k=='fac'?(F.links||[]).find(l=>l.n==v.ln&&l.fac):F.wives.find(w=>w.id==v.wid)};
export function evHTML(){const F=fam(),v=F.ev;if(!v)return'';const w=evWho();if(!w)return'';const e=INLAW[v.k](w);
 if(v.done)return`<h2>${e.t}</h2><p>${v.res||'The moment passed.'}</p><button class="btn red" data-close>Close</button>`;
 return`<h2>${e.t}</h2><p class="tk-meta">Family</p><p>${e.p}</p><div class="btns" style="flex-direction:column;align-items:stretch">`+e.o.map((o,i)=>`<button class="btn ${i==0?'red':''}" data-fx="fam${i}" ${o[1]()?'':'disabled'}>${o[0]}</button>`).join('')+'</div>'}
export function answer(i){const F=fam(),v=F.ev;if(!v||v.done)return null;const w=evWho();if(!w)return null;const o=INLAW[v.k](w).o[i];if(!o||!o[1]())return null;v.res=o[2]();v.done=1;log(v.res);const ent=ST.get(v.sid);if(ent){ent.done=true;ent.read=true;ent.html=evHTML()}return v.res}

// everyone who lives in the residence and should be seen there
// v1.45: wives and children are drawn from the supplied cast (cast.js); a child's figure changes when grown
const WIFE=['wife','merchantwife','officialwife','lady','noblelady'];
const castOf=(p,kid)=>{if(!kid)return p.look.cast||WIFE[(p.seed||0)%WIFE.length];const ad=stageOf(p)=='adult';return p.boy?(ad?'apprentice':'boy'):(ad?'wife':'girl')};
export function members(){const F=fam();return[...F.wives.map(w=>({...w,look:{...w.look,cast:castOf(w)},key:'fm'+w.id})),...F.kids.filter(c=>!c.dead&&(c.done!='married'||c.boy)&&!['office','branch','palace','command'].includes(c.done)).map(c=>{const cast=castOf(c,1);return{...c,look:{...c.look,cast},key:'fm'+c.id+(stageOf(c)=='adult'?'a':'')}})]}

// ---------- panels ----------
const abBars=(c,bar)=>'<div class="kab">'+Object.keys(ABIL).map(a=>`<div class="row"><span><small>${ABIL[a]} ${Math.floor(c.ab[a])}</small></span><span>${bar(Math.round(c.ab[a]/20*100),AB_COL[a])}</span></div>`).join('')+'</div>';
const doneTxt=c=>c.done=='office'?`${officeTitle(c)} in ${c.post.town}`:c.done=='command'?`commands ${c.post.men} men`:c.done=='branch'?`runs the branch in ${c.post.town}${c.post.cash?' ('+c.post.cash+' cash sent home)':''}`:c.done=='palace'?'lady of the inner court':c.done=='married'?'married into '+(c.inlaw&&c.inlaw.startsWith('fac:')?'a court family':'a '+(FAMS[c.inlaw]||{n:'family'}).n):c.done;
export function kidHTML(c,esc,bar){const st=stageOf(c),a=ageOf(c);let o=`<div class="kid"><p><b>${esc(c.n)}</b> <small>${c.boy?'son':'daughter'}, ${a<1?'newborn':a+' years'}${c.done?', '+esc(doneTxt(c)):''}</small><br><small class="ok">${esc(TALENTS[c.talent].n)}: ${esc(TALENTS[c.talent].d)}</small></p>`+abBars(c,bar);
 if(st=='youth')o+='<p><small>Studies:</small> '+[['study','Classics'],['arms','Arms'],['trade','Trade'],['rites','Rites and poetry']].map(([t,n])=>`<button class="mini ${c.train==t||!c.train&&t=='study'?'on':''}" data-act="ktrain" data-k="${c.id}" data-t="${t}">${n}</button>`).join(' ')+'</p>';
 if(st=='adult'&&!c.done&&!c.dead){const btn=(act,lab,err)=>`<button class="mini" data-act="${act}" data-k="${c.id}" ${err?'disabled title="'+esc(err)+'"':''}>${lab}</button>`;
  o+='<p>'+(c.boy?btn('koff','Recommend for office (15 influence)',canOffice(c))+' ':'')+btn('kcmd','Give a command',canCommand(c))+' '+btn('kbr','Open a branch house (300)',canBranch(c))+' '+btn('kpost','Household post','')+(c.boy?'':' '+btn('kpal','Present at the palace (40 influence)',canPalace(c)))+'</p>';
  o+='<p><small>Arrange a marriage into:</small><br>'+matchOptions().map(m=>`<button class="mini" data-act="kwed" data-k="${c.id}" data-to="${m.k}">${esc(m.n)} (${m.cost+(c.boy?200:0)})</button>`).join(' ')+'</p>';
  const why=[canOffice(c),canCommand(c),canBranch(c)].filter(x=>x&&!/Only sons/.test(x));if(why.length==3)o+=`<p class="hint">${esc(why.join('. '))}.</p>`}
 return o+'</div>'}
export function clanHTML(esc,row){const F=fam(),P=standingParts(),s=standing(),t=clanTier();let h=`<h3>Clan standing: ${s}</h3><p class="tk-meta">${CLAN[t][1]}${CLAN[t+1]?' · '+CLAN[t+1][1].toLowerCase()+' at '+CLAN[t+1][0]:''}</p>`;
 h+=`<p class="hint">Your family pays <b>${(s/40).toFixed(1)} influence a month</b>${s>=50?' and slowly raises court favour':''}. Daughters of court families answer the matchmaker at 25 influence; sons can be recommended for office at 15.</p>`;
 if(P.length)h+=P.map(p=>row(p[0],'+'+p[1])).join('');return h}
export function manorHTML(esc,row,bar){const F=fam(),m=manor(),G=grade();let h=`<h2>${GRADE[G]||'Your residence'}</h2>`;
 if(!m)return h+'<p>Still being built.</p>';
 h+=row('Grade',G+' of 3')+row('Rooms for concubines',concs().length+' / '+ROOMS[G])+row('Household harmony',Math.round(F.harm),F.harm<30?'bad':'ok');
 if(m.upg)h+=row('Rebuilding',Math.round(m.upg.prog*100)+'%')+'<p class="hint">Porters are carrying materials from your stores to the site.</p>';
 else if(UPG[G+1]){const U=UPG[G+1];h+=`<p><button class="btn" data-act="mupg">Enlarge into a ${GRADE[G+1].toLowerCase()} (${U.c})</button><br><small>Materials: ${Object.entries(U.need).map(([g,n])=>n+' '+g).join(', ')}</small></p>`}
 h+=clanHTML(esc,row);
 h+='<h3>Wives</h3>';const W=F.wives.filter(w=>w.rank!='dil');
 h+=W.length?W.map(w=>`<p><b>${esc(w.n)}</b> <small>${w.rank=='wife'?'principal wife':'concubine'}, ${esc(w.trait)}, of a ${esc(FAMS[w.fam].n)} from ${esc(w.from)}${w.due!=null?', <b>with child</b>':''}</small><br><small class="ok">${esc(FAMS[w.fam].link)}</small></p>`).join(''):'<p class="hint">No wife yet. The matchmaker has proposals below. A bride is usually with child within a few months.</p>';
 if(W.length)h+=`<p><button class="mini" data-act="mgift">Give silk gifts (1 silk or 120)</button></p>`;
 const D=F.wives.filter(w=>w.rank=='dil');if(D.length)h+='<p><small>Daughters-in-law: '+D.map(w=>esc(w.n)+' ('+esc(FAMS[w.fam].n)+')').join(', ')+'</small></p>';
 h+='<h3>Children</h3><p class="hint">Children grow up quickly here (six years for every year of the calendar). Each is born with different gifts; what they study as youths (12 to 15) raises that gift.</p>';
 h+=F.kids.filter(c=>!c.dead).length?F.kids.filter(c=>!c.dead).map(c=>kidHTML(c,esc,bar)).join(''):'<p class="hint">No children yet.</p>';
 h+='<h3>The matchmaker</h3><p class="hint">New proposals each season. Each family brings its own ties.</p>';
 h+=(F.cands||[]).map((c,i)=>{const ew=canWed(c,'wife'),ec=canWed(c,'conc');return`<p><b>${esc(c.n)}</b>, ${c.age}, ${esc(c.trait)} <small>of a ${esc(FAMS[c.fam].n)} from ${esc(c.from)}</small><br><small>${esc(FAMS[c.fam].link)}</small><br>`+
  `<button class="mini" data-act="wed" data-i="${i}" data-r="wife" ${ew?'disabled title="'+esc(ew)+'"':''}>As principal wife (${priceOf(c,'wife')})</button> <button class="mini" data-act="wed" data-i="${i}" data-r="conc" ${ec?'disabled title="'+esc(ec)+'"':''}>As concubine (${priceOf(c,'conc')})</button>`+(ew&&ec?`<br><small class="bad">${esc(wife()?ec:ew)}</small>`:'')+'</p>'}).join('');
 return h}
// the Hero tab: family at a glance, and the way in when there is no wife yet
export function summary(esc){const F=fam();const s=standing(),t=clanTier();let h=`<h3>Family</h3><p class="tk-meta">${CLAN[t][1]} · clan standing ${s}</p>`;
 const W=F.wives.filter(w=>w.rank!='dil'),K=F.kids.filter(c=>!c.dead);
 if(!W.length&&!K.length)return h+`<p class="hint">${manor()?'Unmarried. The matchmaker has '+(F.cands||[]).length+' proposals waiting.':'Build your residence to marry.'} </p>${manor()?'<p><button class="mini" data-act="openmanor">Open your residence</button></p>':''}`;
 h+=`<p>${W.map(w=>esc(w.n)+(w.rank=='wife'?' (wife)':' (concubine)')+(w.due!=null?' with child':'')).join(', ')}${K.length?'<br>Children: '+K.map(c=>esc(c.n.split(' ')[1])+' '+ageOf(c)+(c.done&&c.done!='household'?' ('+esc(doneTxt(c).split(' in ')[0])+')':'')).join(', '):''}</p>`;
 return h+(manor()?'<p><button class="mini" data-act="openmanor">Open your residence</button></p>':'')}
