// court.js: the great factions of the Song world in 1120 and the powers beyond its borders.
// Each has influence (how much it can do) and regard for you. Every month they plot against rivals, work with
// allies, pay or receive tribute, and follow the real course of events (Cai Jing's retirement and return,
// the Alliance at Sea, Fang La, the Yanjing fiasco, the end of the Liao, the purge of the Six Villains).
// Every few months one of them sends someone to you with an offer or a demand; it lands in the Chronicle.
import {S,bus,log} from './state.js';
import {GN} from './data.js';
import {totals,takeGood,addGood} from './town.js';
import * as ST from './story.js';
import * as FAM from './family.js';

const now=()=>S.y*12+S.m,at=(y,m)=>y*12+m;
export const FACS=[
 {id:'cai',n:"Cai Jing's clique",lead:'Cai Jing, Wang Fu',side:'court',inf:32,d:'The chief councillors. They run the New Policies as a treasury and sell offices to whoever pays.'},
 {id:'eunuch',n:'Tong Guan and the palace eunuchs',lead:'Tong Guan, Liang Shicheng',side:'court',inf:28,d:'A eunuch who commands the western armies, and the palace men who hold the emperor\'s ear. They pushed the alliance with the Jin.'},
 {id:'flower',n:'The Flower and Rock levy',lead:'Zhu Mian of Suzhou',side:'court',inf:18,d:'Strips the south of rare rocks, trees and plants for the emperor\'s Genyue garden. Hated in Jiangnan.'},
 {id:'yuanyou',n:'The Yuanyou scholars',lead:'heirs of Sima Guang and Su Shi; young Li Gang',side:'court',inf:8,d:'Conservatives whose names were cut on the partisan stele and banned from office. They want the villains impeached.'},
 {id:'zhong',n:'The Zhong of the Western Army',lead:'Zhong Shidao',side:'army',inf:14,d:'A frontier family that has held the Shaanxi border against the Xia for three generations. They resent Tong Guan.'},
 {id:'fangla',n:"Fang La's rebels",lead:'Fang La of Muzhou',side:'rebel',inf:0,d:'Lacquer growers and Manichaean believers driven to revolt by the Flower and Rock levy.'},
 {id:'liao',n:'The Liao court',lead:'Emperor Tianzuo',side:'abroad',inf:30,d:'The Khitan empire of the north, now crumbling before the Jurchen. The Song has paid it silver and silk every year since the Shanyuan treaty.'},
 {id:'jin',n:'The Jin',lead:'Aguda, then Wuqimai',side:'abroad',inf:16,d:'Jurchen horsemen out of the northeast forests, tearing the Liao apart. Famous riders and archers.'},
 {id:'xia',n:'The Western Xia',lead:'Emperor Chongzong',side:'abroad',inf:18,d:'The Tangut kingdom on the northwest frontier. Hard riders, salt and horses, and an old enemy of the Zhong.'},
 {id:'goryeo',n:'Goryeo',lead:'King Yejong',side:'abroad',inf:9,d:'The Korean kingdom. Its envoys bring tribute to Kaifeng and buy books, silk and porcelain.'}];
// how the factions feel about each other (-100 enemies .. 100 allies)
const REL0={'cai|eunuch':40,'cai|flower':35,'eunuch|flower':25,'cai|yuanyou':-70,'eunuch|yuanyou':-55,'flower|yuanyou':-50,'eunuch|zhong':-25,'yuanyou|zhong':20,
 'fangla|flower':-95,'eunuch|fangla':-80,'cai|fangla':-60,'jin|liao':-95,'eunuch|jin':10,'liao|xia':30,'xia|zhong':-70,'eunuch|xia':-40,'goryeo|liao':-15,'goryeo|jin':-10,'cai|goryeo':25};
const key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const F=id=>FACS.find(f=>f.id==id);
export function court(){if(!S.court){S.court={f:{},rel:{...REL0},log:[],next:now()+2,beats:{}};for(const f of FACS)S.court.f[f.id]={inf:f.inf,reg:0,on:f.id!='fangla'}}return S.court}
export const st=id=>court().f[id];
export const rel=(a,b)=>court().rel[key(a,b)]||0;
const relAdd=(a,b,n)=>{const c=court(),k=key(a,b);c.rel[k]=Math.max(-100,Math.min(100,(c.rel[k]||0)+n))};
const clamp=v=>Math.max(0,Math.min(100,v));
const inf=(id,n)=>{const s=st(id);if(!s)return;s.inf=clamp(s.inf+n)};
export const reg=(id,n)=>{const s=st(id);if(!s)return;s.reg=Math.max(-100,Math.min(100,s.reg+n))};
export function active(){return FACS.filter(f=>st(f.id).on)}
function news(t){const c=court();c.log.unshift(`${S.y}.${S.m+1}: ${t}`);c.log.length=Math.min(c.log.length,14);log(t)}
export function stance(id){const r=st(id).reg;return r>=40?'Patron':r>=15?'Friendly':r>-15?'Wary':r>-40?'Cold':'Hostile'}

// the real course of events, keyed to the Jingkang timeline where it already exists
const BEATS=[
 {id:'sea',when:()=>(S.jk||{}).sea,go:()=>{inf('eunuch',8);inf('jin',10);relAdd('eunuch','jin',40);relAdd('jin','liao',-5);news('The Alliance at Sea is sworn. Tong Guan\'s men and the Jin will carve up the Liao.')}},
 {id:'cairet',at:at(1120,5),go:()=>{inf('cai',-14);news('Cai Jing is made to retire. Wang Fu now holds the seals and keeps the clique together.')}},
 {id:'fangla',when:()=>(S.jk||{}).fangla,go:()=>{const s=st('fangla');s.on=true;s.inf=24;inf('flower',-6);news('Fang La\'s rebels take Muzhou and Hangzhou\'s hinterland. The Flower and Rock agents flee the south.')}},
 {id:'tongguan',when:()=>(S.jk||{}).tongguan,go:()=>{st('fangla').on=false;st('fangla').inf=0;inf('eunuch',12);inf('flower',4);inf('zhong',4);news('Tong Guan crushes Fang La with the western armies. The eunuch general is at the height of his power.')}},
 {id:'yanjing',when:()=>(S.jk||{}).yanjing,go:()=>{inf('eunuch',-14);inf('jin',14);inf('liao',-10);inf('yuanyou',4);news('Before Yanjing the Song armies are routed. Memorials blame Tong Guan; the Jin laugh at the Song.')}},
 {id:'buyback',when:()=>(S.jk||{}).buyback,go:()=>{inf('jin',8);inf('liao',-12);news('The yearly silver once paid to the Liao now goes to the Jin, with a million strings more for empty Yanjing.')}},
 {id:'caiback',at:at(1124,11),go:()=>{inf('cai',12);news('Old Cai Jing is recalled a fourth time, nearly blind. His son Cai You writes his edicts for him.')}},
 {id:'liao',when:()=>(S.jk||{}).liao,go:()=>{const s=st('liao');s.on=false;s.inf=0;inf('jin',15);news('The Liao court is gone. Its nobles scatter to the west or bow to the Jin.')}},
 {id:'purge',when:()=>(S.jk||{}).abdicate,go:()=>{for(const k of['cai','eunuch','flower']){st(k).inf=Math.round(st(k).inf*.25)}inf('yuanyou',30);
   news('The new emperor purges the Six Villains. Wang Fu and Zhu Mian are killed, Tong Guan beheaded on the road, Cai Jing exiled to die. The Yuanyou names are restored.');
   for(const k of['cai','eunuch','flower'])if(st(k).reg>=40){S.rep.court=Math.max(0,S.rep.court-10);news('Your ties to the fallen '+F(k).n+' are remembered. Court standing -10.')}}},
 {id:'jingkang',when:()=>(S.jk||{}).jingkang,go:()=>{for(const k of['cai','eunuch','flower'])st(k).on=false;inf('jin',20);news('With Kaifeng fallen, the old court factions are scattered or marched north.')}}];

// every month: history, then rivals scheme and allies help each other, then tribute
export function monthly(){const c=court();
 for(const b of BEATS){if(c.beats[b.id])continue;if(b.at!=null?now()>=b.at:b.when()){c.beats[b.id]=1;b.go()}}
 const A=active().filter(f=>f.side!='abroad'||f.id!='goryeo');
 for(let n=0;n<2;n++){const a=A[Math.floor(Math.random()*A.length)],b=A[Math.floor(Math.random()*A.length)];if(!a||!b||a==b)continue;const r=rel(a.id,b.id);const sa=st(a.id),sb=st(b.id);
  if(r<=-20){const win=Math.random()*(sa.inf+10)>Math.random()*(sb.inf+10);const [w,l]=win?[a,b]:[b,a];const k=2+Math.floor(Math.random()*4);inf(w.id,k);inf(l.id,-k);relAdd(a.id,b.id,-3);news(PLOT(w,l))}
  else if(r>=20){inf(a.id,1);inf(b.id,1);relAdd(a.id,b.id,2);news(COOP(a,b))}}
 // tribute and the frontier
 if(S.m==0&&st('liao').on&&!(S.jk||{}).buyback){inf('liao',2);news('The yearly 200,000 taels of silver and 300,000 bolts of silk go north to the Liao, as the Shanyuan treaty demands.')}
 if(S.m==0&&(S.jk||{}).buyback&&st('jin').on){inf('jin',3);news('The yearly tribute rolls north to the Jin, and the Jin ask for more.')}
 if(S.m==5&&st('goryeo').on){inf('goryeo',1);inf('cai',1);news('Goryeo envoys reach Kaifeng with tribute of ginseng, paper and horses, and leave with books and silk.')}
 if(S.m==8&&st('xia').on&&st('zhong').on){const w=Math.random()*(st('zhong').inf+10)>Math.random()*(st('xia').inf+10);inf(w?'zhong':'xia',3);inf(w?'xia':'zhong',-2);news(w?'Zhong riders beat back a Xia raid on the Huanqing frontier.':'Xia horsemen burn forts on the Shaanxi frontier before the Zhong can gather.')}
 // drift toward the starting influence so nobody wins outright without history's help
 for(const f of active()){const s=st(f.id);s.inf=clamp(s.inf+(f.inf-s.inf)*.03);if(s.reg>0)s.reg-=.5}
 patrons();
 // v1.32: an envoy left unanswered for three months is taken as a refusal, so the court never goes quiet
 const pv=pending();if(pv&&now()-(pv.at||now())>=3){pv.done=true;pv.res='You never answered. They take your silence as a refusal.';reg(pv.f,-4);const e=ST.get(pv.sid);if(e){e.done=true;e.read=true;e.html=envHTML()}news(`${(F(pv.f)||{n:(ENVOY[pv.f]()||{}).from||'The palace'}).n} take${F(pv.f)?'':'s'} your silence as a refusal.`)}
 // the higher your influence, the more often the court comes to you
 if(now()>=c.next&&!pending()){c.next=now()+Math.max(1,3-tier())+Math.floor(Math.random()*2);envoy()}
 licMonthly()}
const nm=f=>f.n.replace(/^The /,'the ');const cap=t=>t[0].toUpperCase()+t.slice(1);
const PLOT=(w,l)=>{const W=nm(w),L=nm(l);if(w.side!=l.side&&(w.side=='abroad'||l.side=='abroad')){const t=w.side=='abroad'?[`Envoys of ${W} humiliate ${L} at court.`,`${W} raid the border, and ${L} take the blame.`]:[`Pressed by ${W}, the court closes the border markets to ${L}.`,`${W} win the emperor's ear against ${L}.`];return cap(t[Math.floor(Math.random()*t.length)])}const t={court:[`A censor close to ${W} impeaches a client of ${L}.`,`A ministry passes from ${L} to ${W}.`,`Slanders against ${L} reach the emperor, to the profit of ${W}.`],army:[`A frontier victory is credited to ${W}, at the expense of ${L}.`],rebel:[`Rebels of ${W} burn estates belonging to ${L}.`],abroad:[`Envoys of ${W} undercut ${L} at the border markets.`]}[w.side]||[`${W} scheme against ${L}.`];return cap(t[Math.floor(Math.random()*t.length)])};
const COOP=(a,b)=>cap(`${nm(a)} and ${nm(b)} trade favours: posts, silver and silence.`);

// patrons look after you; strong enemies make trouble
function patrons(){for(const f of active()){const s=st(f.id);if(s.inf<20)continue;
  if(s.reg>=40){if(f.id=='cai'){S.inf+=1;S.rep.court+=.5}else if(f.id=='eunuch'){S.party.army=(S.party.army||0)+1}else if(f.id=='zhong'){S.party.army=(S.party.army||0)+1}else if(f.id=='flower'){S.rep.court+=.5}else if(f.side=='abroad'){S.coin+=15}else if(f.id=='yuanyou'){S.rep.people+=.5}}
  else if(s.reg<=-40&&Math.random()<.35){if(f.side=='court'){const c=Math.round(S.coin*.04);S.coin-=c;S.rep.court=Math.max(0,S.rep.court-1);news(`${f.n} has a censor audit your accounts. You pay ${c} cash to make it go away.`)}
   else if(f.id=='fangla'){S.coin=Math.max(0,S.coin-60);news('Fang La\'s men rob one of your barges.')}
   else if(f.side=='abroad'){S.jin+=f.id=='jin'?2:0;news(`${f.n} close their markets to your agents.`)}}}}

// ---------- envoys: offers and demands ----------
const have=(g,n)=>!S.visiting&&(totals()[g]||0)>=n;
const give=(g,n)=>!S.visiting&&takeGood(g,n,false,'Court requests');
// each: title, text, options [label, test()->bool, effect()->result text]
const ENVOY={
 cai:()=>({t:'A post, for a price',p:'A secretary of the Council of State calls, polite and in no hurry. "The Councillor admires men of ability. An appointment could be arranged. The usual gratitude is 300 strings."',o:[
  ['Pay 300 cash',()=>S.coin>=300,()=>{S.coin-=300;reg('cai',18);S.rep.court+=6;S.inf+=8;return'The appointment comes through. Court standing +6, influence +8.'}],
  ['Decline politely',()=>1,()=>{reg('cai',-8);return'The secretary smiles and leaves. The clique will remember.'}],
  ['Tell the Yuanyou scholars',()=>st('yuanyou').on,()=>{reg('cai',-25);reg('yuanyou',15);inf('cai',-3);inf('yuanyou',3);relAdd('cai','yuanyou',-5);return'A censor reads your account aloud at court. The clique loses face, and you have made a dangerous enemy.'}]]}),
 eunuch:()=>({t:'Horses for the northern army',p:'A palace eunuch in purple arrives with an escort. "Commissioner Tong is gathering horse for the campaign against the Liao. Ten horses from you would be noticed."',o:[
  ['Send 10 horses',()=>have('horse',10),()=>{give('horse',10);reg('eunuch',20);S.party.army=(S.party.army||0)+10;S.rep.court+=5;return'Tong Guan sends ten veterans of the western armies to serve you. Court standing +5.'}],
  ['Send 250 cash instead',()=>S.coin>=250,()=>{S.coin-=250;reg('eunuch',10);return'The eunuch weighs the silver and nods. Not horses, but it will do.'}],
  ['Refuse',()=>1,()=>{reg('eunuch',-12);return'"The Commissioner will hear of this." The escort rides off.'}],
  ['Warn the Zhong family',()=>st('zhong').on,()=>{reg('eunuch',-20);reg('zhong',15);inf('eunuch',-2);relAdd('eunuch','zhong',-6);return'Zhong Shidao writes to the throne that Tong Guan strips the frontier of mounts. You have chosen a side.'}]]}),
 flower:()=>({t:'Rocks for the Genyue garden',p:'Zhu Mian\'s agents nail a yellow paper to your gate: anything marked belongs to the emperor. "Three pieces of jade, or ten of fine stone, and we will forget your garden wall."',o:[
  ['Hand over 3 jade',()=>have('jade',3),()=>{give('jade',3);reg('flower',20);S.rep.court+=6;return'The jade goes north on the barges. Zhu Mian sends a note of thanks. Court standing +6.'}],
  ['Hand over 10 stone',()=>have('stone',10),()=>{give('stone',10);reg('flower',10);S.rep.people=Math.max(0,S.rep.people-3);return'They take the stone, and half your garden wall with it. The people grumble.'}],
  ['Tear down the paper',()=>1,()=>{reg('flower',-20);S.rep.people+=5;return'The street cheers. The agents promise you will regret it. People +5.'}]]}),
 yuanyou:()=>({t:'A memorial against the villains',p:'Two young scholars in plain robes bring a long memorial naming Cai Jing, Tong Guan and Zhu Mian as the Six Villains who are ruining the realm. "Add your name. One honest name more."',o:[
  ['Sign it',()=>1,()=>{reg('yuanyou',22);reg('cai',-15);reg('eunuch',-15);reg('flower',-10);inf('yuanyou',3);S.rep.people+=6;return'Your name stands with theirs. The people respect it; the great men of the court do not.'}],
  ['Give them 120 cash for printing',()=>S.coin>=120,()=>{S.coin-=120;reg('yuanyou',12);inf('yuanyou',2);return'Copies of the memorial spread through the teahouses, unsigned.'}],
  ['Send them away',()=>1,()=>{reg('yuanyou',-6);return'"So you are one of them," says the younger. They leave.'}],
  ['Hand the memorial to Cai Jing\'s men',()=>st('cai').on,()=>{reg('yuanyou',-40);reg('cai',20);inf('yuanyou',-4);S.inf+=5;return'Two scholars are exiled to Lingnan. The Councillor\'s people remember your service. Influence +5.'}]]}),
 zhong:()=>({t:'Grain for the Western Army',p:'A scarred officer of the Zhong family shows you a letter. "The court feeds the eunuch\'s armies first. Our men on the Xia frontier are eating bark. Twenty loads of rice?"',o:[
  ['Send 20 rice',()=>have('rice',20),()=>{give('rice',20);reg('zhong',22);inf('zhong',2);S.party.army=(S.party.army||0)+6;return'Six Western Army riders stay on to serve you, the best horsemen in the Song.'}],
  ['Send 150 cash',()=>S.coin>=150,()=>{S.coin-=150;reg('zhong',10);return'"Silver does not fill bellies, but it buys grain," he says.'}],
  ['Refuse',()=>1,()=>{reg('zhong',-8);return'He folds the letter away without a word.'}]]}),
 fangla:()=>({t:'A man from Muzhou',p:'At night a man with lacquer-stained hands comes to your gate. "The Flower and Rock men took my orchard. We are rising. Iron for spearheads, and we will never touch your barges."',o:[
  ['Sell him 10 iron',()=>have('iron',10),()=>{give('iron',10);S.coin+=200;reg('fangla',25);S.rep.outlaw+=6;reg('eunuch',-6);return'He pays 200 in silver. If the court ever learns of it, it will go hard with you.'}],
  ['Give him food and send him on',()=>1,()=>{reg('fangla',8);S.rep.people+=2;return'He eats, bows, and is gone before dawn.'}],
  ['Hand him to the yamen',()=>1,()=>{reg('fangla',-40);reg('eunuch',12);reg('flower',8);S.rep.court+=4;return'He is caged and sent to Hangzhou. Court standing +4. The rebels will not forget.'}]]}),
 liao:()=>({t:'A Khitan noble in flight',p:'A Liao lord in a fox-fur hat, with a dozen riders and their horses, asks for shelter. "The Jurchen have taken Shangjing. I can pay in gold."',o:[
  ['Shelter him',()=>1,()=>{S.coin+=250;if(!S.visiting)addGood('horse',6);reg('liao',25);reg('jin',-15);S.jin+=2;return'He pays 250 in gold and leaves you six steppe horses. The Jin will hear of it.'}],
  ['Turn him away',()=>1,()=>{reg('liao',-10);return'He rides south toward the coast.'}],
  ['Sell him to the Jin',()=>st('jin').on,()=>{reg('liao',-50);reg('jin',20);S.coin+=150;S.rep.people=Math.max(0,S.rep.people-4);return'Jurchen riders take him away in a cart. They pay 150. Some call it shameful.'}]]}),
 jin:()=>({t:'Jurchen horse traders',p:'Three Jurchen with shaved crowns and long queues lead a string of shaggy horses. "Tea and silk. We pay in horses. Good horses, war horses."',o:[
  ['Trade 10 tea for 5 horses',()=>have('tea',10),()=>{give('tea',10);addGood('horse',5);reg('jin',12);S.rep.court=Math.max(0,S.rep.court-2);return'Five sturdy Jurchen horses join your stables. Some at court call it trading with wolves.'}],
  ['Trade 8 silk for 5 horses',()=>have('silk',8),()=>{give('silk',8);addGood('horse',5);reg('jin',12);return'Five horses for eight bolts of silk.'}],
  ['Refuse',()=>1,()=>{reg('jin',-6);return'They shrug and ride on north.'}],
  ['Report them as spies',()=>st('eunuch').on,()=>{reg('jin',-20);reg('eunuch',8);S.rep.court+=3;return'They are arrested at the ford. The court thanks you; the Jin note your name.'}]]}),
 xia:()=>({t:'A Tangut salt caravan',p:'Tangut drovers in felt hats bring blue salt from the lakes of Xia, forbidden by Song law. "Cheap, very cheap. Silk is what we want."',o:[
  ['Trade 6 silk for 20 salt',()=>have('silk',6),()=>{give('silk',6);addGood('salt',20);reg('xia',14);reg('zhong',-8);return'Twenty loads of fine Xia salt. The Zhong family would call it feeding the enemy.'}],
  ['Refuse',()=>1,()=>{reg('xia',-6);return'They turn back west.'}],
  ['Tip off the Western Army',()=>st('zhong').on,()=>{reg('xia',-20);reg('zhong',14);return'Zhong riders seize the caravan at the pass. The Zhong are grateful.'}]]}),
 goryeo:()=>({t:'Goryeo envoys buying',p:'Goryeo envoys on their way home from Kaifeng want porcelain and silk for their king, and will pay in silver.',o:[
  ['Sell 6 porcelain',()=>have('porcelain',6),()=>{give('porcelain',6);S.coin+=320;reg('goryeo',15);return'They pay 320 in silver and promise to ask for you by name next year.'}],
  ['Sell 6 silk',()=>have('silk',6),()=>{give('silk',6);S.coin+=260;reg('goryeo',12);return'They pay 260 in silver.'}],
  ['Nothing to sell',()=>1,()=>{return'They bow and move on.'}]]})};
export function pending(){return(court().env&&!court().env.done)?court().env:null}
function envoy(){const A=active().filter(f=>ENVOY[f.id]);let tot=A.reduce((a,f)=>a+st(f.id).inf+5,0),r=Math.random()*tot;let pick=A[0];for(const f of A){r-=st(f.id).inf+5;if(r<=0){pick=f;break}}
 const c=court();if(tier()>=2&&Math.random()<.2+tier()*.1){const k=HIGH[Math.min(tier(),4)][Math.floor(Math.random()*HIGH[Math.min(tier(),4)].length)];if(ENVOY[k]&&now()-((c.seen||{})[k]??-99)>=12){(c.seen=c.seen||{})[k]=now();pick={id:k,n:ENVOY[k]().from||'The palace'}}}const e=ENVOY[pick.id]();c.env={f:pick.id,t:e.t,done:false,at:now()};const ent=ST.post(e.t,envHTML(),{kind:'court'});c.env.sid=ent.id;news(`${pick.n} ${/ and |scholars|eunuchs|^The Zhong/.test(pick.n)?'send':'sends'} someone to you: ${e.t.toLowerCase()}.`)}
export function envHTML(){const c=court(),v=c.env;if(!v)return'';const e=ENVOY[v.f]();const f=F(v.f)||{n:e.from||'The palace',lead:e.lead||'the inner court'};
 if(v.done)return`<h2>${e.t}</h2><p class="tk-meta">${f.n}</p><p>${v.res}</p><button class="btn red" data-close>Close</button>`;
 return`<h2>${e.t}</h2><p class="tk-meta">From ${f.n} (${f.lead}).${F(v.f)?` They are ${stance(f.id).toLowerCase()} toward you.`:''}</p><p>${e.p}</p>${S.visiting?'<p class="hint">You are away from home: goods can only be handed over from your own stores.</p>':''}<div class="btns" style="flex-direction:column;align-items:stretch">`+
  e.o.map((o,i)=>`<button class="btn ${i==0?'red':''}" data-fx="court${i}" ${o[1]()?'':'disabled'}>${o[0]}</button>`).join('')+'</div>'}
export function answer(i){const c=court(),v=c.env;if(!v||v.done)return null;const e=ENVOY[v.f]();const o=e.o[i];if(!o||!o[1]())return null;v.res=o[2]();v.done=true;news(`${(F(v.f)||{n:e.from||'The palace'}).n}: ${v.res}`);
 const ent=ST.get(v.sid);if(ent){ent.done=true;ent.read=true;ent.html=envHTML()}return v.res}

// a gift to any faction to buy regard; costs more the stronger they are
export const giftCost=id=>Math.round(80+st(id).inf*4);
export function gift(id){const c=giftCost(id);if(S.coin<c)return'Not enough cash.';S.coin-=c;reg(id,10);for(const f of active())if(f.id!=id&&rel(id,f.id)<=-40)reg(f.id,-3);return`${F(id).n} accept your gifts. Their rivals notice.`}

export function html(esc,row,bar){const c=court();let o=powerHTML(esc)+'<h3>Factions of the realm</h3><p class="hint">Who holds power in the Song world, and what they think of you. They scheme against rivals, help allies and send envoys your way.</p>';
 for(const side of[['court','At court in Kaifeng'],['army','The armies'],['rebel','In revolt'],['abroad','Beyond the borders']]){const L=FACS.filter(f=>f.side==side[0]&&st(f.id).on);if(!L.length)continue;o+=`<h4>${side[1]}</h4>`;
  for(const f of L){const s=st(f.id),sd=stance(f.id);const foes=active().filter(g=>g!=f&&rel(f.id,g.id)<=-40).map(nm),pals=active().filter(g=>g!=f&&rel(f.id,g.id)>=30).map(nm);
   o+=`<div class="fac"><div class="row"><span><b>${esc(f.n)}</b><br><small>${esc(f.lead)}</small></span><span class="${s.reg>=15?'ok':s.reg<=-15?'bad':''}">${sd}</span></div>`+
   `<div class="row"><span>Influence</span><span>${bar(s.inf,'#c08a3a')}</span></div><p class="hint">${esc(f.d)}${pals.length?' Allies: '+esc(pals.join(', '))+'.':''}${foes.length?' Rivals: '+esc(foes.join(', '))+'.':''}</p>`+
   `<div class="row"><span><small>Send gifts to raise their regard</small></span><span><button class="mini" data-act="cgift" data-f="${f.id}" ${S.coin<giftCost(f.id)?'disabled':''}>Gifts (${giftCost(f.id)})</button></span></div></div>`}}
 if(c.log.length)o+='<h4>Court news</h4><p class="hint">'+c.log.slice(0,8).map(esc).join('<br>')+'</p>';return o}

// ---------- v1.32: your own standing at court grows with your influence ----------
// Alvin: "more interaction with court also, as my influence grows". Influence opens five tiers. Each tier opens
// petitions you can make yourself (paid in influence, each with its own wait), brings envoys more often, and from
// the third tier the council, the palace and finally the emperor himself send for you.
export const TIERS=[[0,'Outsider','The court does not know your name.'],[10,'Known at court','Clerks in the ministries know your name. You may petition.'],[30,'Well connected','Ministers receive you. Licences and the yin privilege for your sons are open.'],[60,'A power at court','The council asks your opinion. You can impeach a minister or present a daughter at the palace.'],[100,'Grandee of the realm','The emperor receives you in person.']];
export const tier=()=>{const v=S.inf||0;let t=0;TIERS.forEach((x,i)=>{if(v>=x[0])t=i});return t};
const cd=()=>(court().cd=court().cd||{});
export const ACTS={
 relief:{b:'Send the petition',t:1,n:'Petition for tax relief for your town',inf:8,wait:6,d:'Mood +8 and 300 cash of remitted levies.',do:()=>{S.happy=Math.min(100,S.happy+8);S.coin+=300;return'The prefecture remits a season of levies. The town cheers. Mood +8, 300 cash.'}},
 audience:{t:1,n:'Call on a faction',inf:6,wait:2,pick:1,d:'Regard +12 with the faction you choose. Their rivals notice.',do:f=>{reg(f,12);for(const g of active())if(g.id!=f&&rel(f,g.id)<=-40)reg(g.id,-3);return`${F(f).lead} receives you over tea. Regard +12.`}},
 licence:{b:'Seek the licence',t:2,n:'Seek an imperial licence for salt and tea',inf:15,wait:12,d:'A year of licensed trade: 140 cash a month.',do:()=>{court().lic={until:now()+12,pay:140};return'The Salt and Tea Bureau grants your house a licence for a year. 140 cash a month.'}},
 title:{b:'Ask for the title',t:2,n:'Ask for an honorary title',inf:20,wait:12,d:'Renown +15, court favour +5, clan standing +6.',do:()=>{S.qfame=(S.qfame||0)+15;S.rep.court=Math.min(100,S.rep.court+5);const Fm=FAM.fam();Fm.honour=(Fm.honour||0)+6;return'You are made Gentleman for Court Service, a title for your tablet and your gate. Renown +15, clan standing +6.'}},
 impeach:{t:3,n:'Impeach a minister',inf:30,wait:8,pick:'court',d:'Their influence -10. One time in four it rebounds on you.',do:f=>{if(Math.random()<.25){S.rep.court=Math.max(0,S.rep.court-10);reg(f,-30);return`The impeachment fails. ${F(f).n} have long memories. Court favour -10.`}inf(f,-10);reg(f,-30);for(const g of active())if(rel(f,g.id)<=-40)reg(g.id,15);S.rep.court=Math.min(100,S.rep.court+5);return`Your memorial is read aloud. A minister of ${F(f).n} is sent to a post in Lingnan. Their rivals are delighted.`}},
 emperor:{b:'Request an audience',t:4,n:'Seek an audience with the emperor',inf:50,wait:12,d:'Ask Huizong for one boon.',do:()=>{const e=ST.post('An audience with the emperor',boonHTML(),{kind:'court'});court().boon=e.id;bus.emit('imperialAudience');return'You are summoned to the Hall of Literary Virtue. Approach the emperor or return to the Chronicle.'}}};
export function canAct(k){const A=ACTS[k];if(!A)return'';if(k==='emperor'&&court().boon)return'Your audience is waiting in the Chronicle';if(k==='emperor'&&(S.fallen||[]).includes('kaifeng'))return'The court has dispersed';if(tier()<A.t)return`Needs ${TIERS[A.t][0]} influence (${TIERS[A.t][1].toLowerCase()})`;if((S.inf||0)<A.inf)return`Costs ${A.inf} influence`;const w=cd()[k];if(w&&now()<w)return`Again in ${w-now()} month${w-now()>1?'s':''}`;if(S.visiting&&k=='relief')return'Only from your own town';return''}
export function act(k,f){const A=ACTS[k];const e=canAct(k);if(e)return e;if(A.pick&&!f)return'Choose a faction';S.inf-=A.inf;cd()[k]=now()+A.wait;const r=A.do(f);news(r);bus.emit('rival');return r}
// What happens at the foot of the throne when you come without an audience.
const BOW=12;
export function bow(){
 const c=court();if(c.bow!=null&&now()-c.bow<BOW)return'The court has already seen you bow this year';
 c.bow=now();S.inf=(S.inf||0)+3;S.rep.court=Math.min(100,(S.rep.court||0)+2);
 log('You bow before the throne in Kaifeng. The clerks write down your name.');
 return'The clerks write down your name. Influence +3, court favour +2'
}
export function throneHTML(key){
 const back='<button class="btn" data-close>Step back</button>';
 if(key!=='kaifeng')return`<h2>Before the throne</h2><p>${key==='liao'?'The Liao emperor looks past you. An interpreter leans in: "The Great Khitan hears envoys, not travellers."':'The Jin lord keeps carving his meat. A chief grunts: "Song man. Come back with an army or a treaty."'}</p><div class="btns">${back}</div>`;
 const have=Math.round(S.inf||0),need=TIERS[ACTS.emperor.t][0],stop=canAct('emperor'),c=court(),bowed=c.bow!=null&&now()-c.bow<BOW;
 const say=!stop?'"His Majesty will hear you, if you ask."':have<need?'"Bow if you wish, but do not speak. The Son of Heaven hears only the grandees of the realm."':'"Not today. His Majesty has heard enough petitions."';
 const left=have<need?`<p>An audience needs <b>${need} influence</b> and spends ${ACTS.emperor.inf} of it. You have <b>${have}</b>. Influence comes from your town, your offices, your wives' families and your children's posts. In an audience you may ask the emperor for silver, guardsmen, a noble title or his calligraphy.</p>`:stop?`<p>${stop}.</p>`:`<p>An audience spends ${ACTS.emperor.inf} influence. You have ${have}. You may ask for one boon.</p>`;
 return`<h2>Before the Dragon Throne</h2><p>Emperor ${(S.jk||{}).abdicate?'Qinzong':'Huizong'} sits above you in yellow silk. A chamberlain raises his fly whisk. ${say}</p>${left}<div class="btns">${stop?'':'<button class="btn red" data-throne="ask">Request an audience</button>'}${bowed?'':`<button class="btn ${stop?'red':''}" data-throne="bow">Bow to the emperor</button>`}${back}</div>`
}
function licMonthly(){const l=court().lic;if(!l)return;if(now()>=l.until){court().lic=null;log('Your salt and tea licence has run out.');return}S.coin+=l.pay}
const BOONS=[['Silver from the privy purse: 2,000 cash',()=>{S.coin+=2000;return'Eunuchs carry in chests of silver. 2,000 cash.'}],
 ['A command: 60 men of the Imperial Guard',()=>{S.party.army=(S.party.army||0)+60;S.merit=(S.merit||0)+10;return'Sixty guardsmen in red coats march to your town. Merit +10.'}],
 ['A noble title for your house',()=>{const Fm=FAM.fam();Fm.honour=(Fm.honour||0)+25;S.qfame=(S.qfame||0)+30;S.rep.court=Math.min(100,S.rep.court+10);return'Your house is ennobled. Clan standing +25, renown +30, court favour +10.'}],
 ['The emperor\'s calligraphy for your gate',()=>{S.happy=Math.min(100,S.happy+15);S.rep.people=Math.min(100,(S.rep.people||50)+10);return'Four characters in the slender gold script hang over your gate. The whole town comes to look. Mood +15.'}]];
function boonHTML(){return`<h2>An audience with the emperor</h2><p>Huizong looks up from a painting of cranes. "We have heard of your house. Ask."</p><div class="btns" style="flex-direction:column;align-items:stretch">`+BOONS.map((b,i)=>`<button class="btn ${i==0?'red':''}" data-fx="boon${i}">${b[0]}</button>`).join('')+'</div>'}
export function boon(i){const c=court();if(!c.boon)return'';const b=BOONS[i];if(!b)return'';const e=ST.get(c.boon);c.boon=null;const r=b[1]();news('The emperor grants your request. '+r);if(e){e.done=true;e.read=true;e.html=`<h2>An audience with the emperor</h2><p>${r}</p><button class="btn red" data-close>Close</button>`}return r}
// envoys that only come to people of standing
const HIGH={2:['council'],3:['council','garden'],4:['council','garden','summon']};
ENVOY.council=()=>({from:'The Council of State',lead:'the chief councillors',t:'The council asks your view',p:'A councillor\'s secretary sets out the question in a long letter: should the court honour the Alliance at Sea with the Jin, or keep faith with the old Liao treaty? Your answer will be read aloud.',o:[
 ['Back the alliance with the Jin',()=>1,()=>{reg('eunuch',15);reg('cai',8);reg('yuanyou',-10);reg('zhong',-6);S.inf+=4;return'Tong Guan\'s people are delighted. The old frontier men call you reckless. Influence +4.'}],
 ['Keep faith with the Liao treaty',()=>1,()=>{reg('yuanyou',12);reg('zhong',10);reg('eunuch',-12);S.inf+=4;return'The conservatives quote you approvingly. The eunuchs strike your name from a list. Influence +4.'}],
 ['Urge the court to strengthen the frontier first',()=>1,()=>{reg('zhong',18);S.rep.court=Math.min(100,S.rep.court+3);return'Zhong Shidao writes to thank you. Court favour +3.'}]]});
ENVOY.garden=()=>({from:'The palace',lead:'the emperor\'s household',t:'A party in the Genyue garden',p:'You are invited to the emperor\'s rock garden for an evening of poems, lanterns and rare stones. Guests are expected to bring a gift worthy of the eye of the Son of Heaven.',o:[
 ['Present 3 jade',()=>have('jade',3),()=>{give('jade',3);S.rep.court=Math.min(100,S.rep.court+8);S.inf+=10;reg('flower',12);return'The emperor turns your jade in the lamplight and smiles. Influence +10, court favour +8.'}],
 ['Present 6 porcelain',()=>have('porcelain',6),()=>{give('porcelain',6);S.rep.court=Math.min(100,S.rep.court+6);S.inf+=8;return'The celadon is admired by the whole party. Influence +8.'}],
 ['Present 600 cash in a lacquer box',()=>S.coin>=600,()=>{S.coin-=600;S.inf+=6;reg('cai',8);return'The chamberlain accepts it for the privy purse. Influence +6.'}],
 ['Send regrets',()=>1,()=>{S.rep.court=Math.max(0,S.rep.court-4);return'Your absence is noted. Court favour -4.'}]]});
ENVOY.summon=()=>({from:'The emperor',lead:'Huizong',t:'Summoned by the emperor',p:'A eunuch in purple brings a yellow scroll: the emperor wishes to hear of conditions in the south from your own lips.',o:[
 ['Speak plainly about the Flower and Rock levy',()=>1,()=>{reg('flower',-25);reg('yuanyou',15);S.rep.people=Math.min(100,(S.rep.people||50)+8);S.inf+=8;return'The emperor is silent a long while. Zhu Mian\'s men will not forgive you, but the south will. Influence +8.'}],
 ['Praise the peace and prosperity of the realm',()=>1,()=>{reg('cai',12);reg('flower',8);S.inf+=12;return'The emperor is pleased. Influence +12.'}],
 ['Warn of the Jin',()=>1,()=>{reg('zhong',15);reg('eunuch',-10);S.inf+=6;S.rep.court=Math.min(100,S.rep.court+4);return'Few at court want to hear it. The frontier families do. Influence +6.'}]]});
export function powerHTML(esc){const t=tier(),v=Math.round(S.inf||0);let o=`<h3>Your standing at court: ${TIERS[t][1]}</h3><p class="tk-meta">Influence ${v}${TIERS[t+1]?` · ${TIERS[t+1][1].toLowerCase()} at ${TIERS[t+1][0]}`:''}</p><p class="hint">${TIERS[t][2]} Influence comes from your town, your offices, your wives' families and your children's posts (clan standing ${FAM.standing()}).</p>`;
 const lic=court().lic;if(lic)o+=`<p class="ok">Imperial licence: ${lic.pay} cash a month for ${lic.until-now()} more months.</p>`;
 for(const [k,A] of Object.entries(ACTS)){const e=canAct(k);const locked=tier()<A.t;o+=`<div class="fac"><p style="margin:2px 0"><b>${esc(A.n)}</b><br><small>${esc(A.d)} Costs ${A.inf} influence.</small></p>`;
  if(locked)o+=`<p class="hint">${esc(e)}</p>`;
  else if(A.pick){const L=active().filter(f=>A.pick=='court'?f.side=='court':f.side!='abroad'||f.id=='goryeo');o+='<p>'+L.map(f=>`<button class="mini" data-act="cact" data-k="${k}" data-f="${f.id}" ${e?'disabled title="'+esc(e)+'"':''}>${esc(f.n.replace(/^The /,''))}</button>`).join(' ')+'</p>'+(e?`<p class="hint">${esc(e)}</p>`:'')}
  else o+=`<p><button class="mini" data-act="cact" data-k="${k}" ${e?'disabled title="'+esc(e)+'"':''}>${esc(A.b||A.n)}</button>${e?` <small class="hint">${esc(e)}</small>`:''}</p>`;
  o+='</div>'}
 const sons=FAM.fam().kids.filter(k=>k.boy&&!k.done&&!k.dead&&FAM.stageOf(k)=='adult');if(sons.length)o+='<p class="hint">Sons of age can be recommended for office from your residence: '+sons.map(s=>esc(s.n)).join(', ')+'.</p>';
 return o}
