// villagers.js: every townsperson is generated from a seed: face, hair, build, clothes, name, trade and temper.
// Song naming: men often went by birth order (Dalang, Erlang, Sanlang...), women by Erniang, Sanniang and so on,
// alongside proper given names. Clothes use the period's affordable dyes: indigo, ochre, madder, tea-brown, grey, undyed.
import {ECITIES} from './ecities.js';
import {chibi} from './chars.js';
import * as CAST from './cast.js';
import {S} from './state.js';

const R=seed=>{let s=(seed*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const pick=(g,a)=>a[Math.floor(g()*a.length)];
const SURN=['Wang','Li','Zhang','Liu','Chen','Yang','Zhao','Huang','Zhou','Wu','Xu','Sun','Hu','Zhu','Gao','Lin','He','Guo','Ma','Luo','Song','Zheng','Xie','Han','Tang','Feng','Yu','Dong','Xiao','Cheng','Cao','Yuan','Deng','Fu','Shen','Lu','Jiang','Cai','Jia','Ding','Wei','Xue','Ye','Yan','Pan','Du','Dai','Xia','Zhong','Tian'];
const MALE=['Dalang','Erlang','Sanlang','Silang','Wulang','Liulang','Qilang','Bao','Shun','Fu','Gui','Heng','Jian','Kang','Ming','Qiang','Rui','Tai','Wen','Xiang','Yi','Zhen','Cheng','De','Hai','Lin','Song','Tao','Yong','Zhong'];
const FEMALE=['Daniang','Erniang','Sanniang','Siniang','Wuniang','Liuniang','Qiniang','Lan','Mei','Ying','Hua','Xiu','Yu','Zhu','Qiao','Yan','Fang','Jin','Lian','Ping','Rong','Shu','Ting','Wan','Xia','Yun','Zhen','Hong','Li','Ning'];
const SKIN=[0,0,1,1,1,2];
const HAIR=['#1d140e','#241812','#2a1a10','#33221a','#3a2418','#4a2a18'];
const GREY=['#8a8a88','#a8a8a4','#c8c8c2','#6a6a68'];
const DYE=['#3b5590','#2f4a7a','#5a7a9a','#c9a46a','#b8863a','#a8463a','#8a3a2a','#7a5a3a','#6b4430','#8a8a7a','#6a6a62','#d8ccb0','#e8dcc4','#4f7a52','#5f7f6a','#7a6a8a','#a87a5a','#5f7f8a'];
const TROUS=['#3a2a20','#2a2a2a','#4a3a2a','#3a3a44','#5a4a3a'];
export const JOBS=['farmer','porter','woodcutter','potter','weaver','fisher','carpenter','tea picker','peddler','cook','scribe','boatman','herbalist','smith','washerwoman','monk','nun','student','widow','idler'];
const TEMPER=['cheerful','grumpy','shy','proud','pious','greedy','kind','nervous','gossipy','brave'];

// each realm city dresses and works a little differently
export const FOLK={
 linan:{jobs:['weaver','weaver','boatman','cook','scribe','potter','peddler','student'],dye:['#3b5590','#d8ccb0','#7fa8a0','#c9a46a','#e8dcc4'],hat:['soft','jin',null]},
 kaifeng:{jobs:['scribe','student','cook','peddler','porter','carpenter','monk','smith'],dye:['#7a5a3a','#3b5590','#a8463a','#5a4a6a','#d8ccb0'],hat:['jin','soft','jin',null]},
 suzhou:{jobs:['weaver','weaver','boatman','fisher','peddler','cook'],dye:['#5f7f8a','#3b5590','#e8dcc4','#a87a5a'],hat:['bamboo',null,'band']},
 yangzhou:{jobs:['porter','boatman','cook','peddler','smith','washerwoman'],dye:['#e8dcc4','#8a8a7a','#6a6a62','#b8863a'],hat:['band','bamboo',null]},
 jiankang:{jobs:['smith','carpenter','student','monk','porter'],dye:['#6a6a62','#4a4a44','#a8463a','#3b5590'],hat:['band','jin',null]},
 mingzhou:{jobs:['fisher','fisher','boatman','porter','peddler'],dye:['#2f4a7a','#5f7f8a','#d8ccb0','#8a8a7a'],hat:['bamboo','bamboo','band']},
 quanzhou:{jobs:['boatman','porter','peddler','cook','potter','monk'],dye:['#d8ccb0','#e8dcc4','#5f7f6a','#b8863a','#7a3a5a'],hat:['turban','turban','bamboo',null],foreign:.3},
 changan:{jobs:['smith','porter','idler','monk','farmer'],dye:['#6b4430','#8a3a2a','#4a3a2a','#7a6a5a'],hat:['fur','band',null]},
 luoyang:{jobs:['potter','scribe','student','monk','herbalist','farmer'],dye:['#a87a5a','#7a6a8a','#c9a46a','#d8ccb0'],hat:['jin','soft',null]},
 daming:{jobs:['smith','porter','farmer','idler','carpenter'],dye:['#4a4a44','#6b4430','#8a8a7a'],hat:['fur','band','band']},
 jiangling:{jobs:['fisher','fisher','farmer','boatman','washerwoman'],dye:['#4f7a52','#5f7f8a','#d8ccb0'],hat:['bamboo','bamboo',null]},
 tanzhou:{jobs:['tea picker','tea picker','student','farmer','hunter'],dye:['#4f7a52','#5f7f6a','#3b5590'],hat:['bamboo',null,'jin']},
 hongzhou:{jobs:['potter','potter','tea picker','monk','boatman'],dye:['#5f7f8a','#d8ccb0','#3b5590'],hat:['bamboo','band',null]},
 fuzhou:{jobs:['tea picker','boatman','fisher','monk','peddler'],dye:['#4f7a52','#d8ccb0','#a8463a'],hat:['bamboo','bamboo',null]},
 chengdu:{jobs:['weaver','weaver','cook','herbalist','scribe','peddler'],dye:['#a8463a','#c2412d','#e0a63a','#7a3a5a','#3b5590'],hat:['jin','soft',null]}};
// v0.95 frontier towns and foreign cities
{const XIA={jobs:['herder','herder','drover','monk','soldier','peddler','salt boiler'],dye:['#e4dccb','#8a6a48','#a8352a','#c9a46a'],hat:['felt',null],mstyle:'tangut',mhat:'felt',fur:'#a88a68'};
 const NOR={jobs:['herder','drover','soldier','hunter','monk','peddler','smith'],dye:['#4a4a44','#6a5a48','#8a7a5a','#3a4a5a'],hat:['fur',null],mstyle:'jurchen',mhat:'fur',fur:'#a88a68'};
 const FRO={jobs:['soldier','drover','herder','peddler','smith','cook'],dye:['#7a5a3a','#5a4a3a','#3b5590','#d8ccb0'],hat:['bamboo','jin',null]};
 for(const e of ECITIES)FOLK[e.id]=e.st=='xia'?XIA:NOR;for(const id of['lanzhou','xining','yanan','daizhou','xiongzhou'])FOLK[id]=FRO}
export function genPerson(seed,city){const F=FOLK[city];const g=R(seed+11);const female=g()<.48,age=g()<.12?'elder':g()<.1?'youth':'adult',elder=age=='elder';
 const sur=pick(g,SURN),given=pick(g,female?FEMALE:MALE);const hair=elder?pick(g,GREY):pick(g,HAIR);
 const robe=F&&g()<.7?pick(g,F.dye):pick(g,DYE);let beizi=null;if(female&&g()<.6){beizi=pick(g,DYE);if(beizi==robe)beizi=null}
 const style=female?pick(g,['bun','bun','twin','coil','long','tail']):pick(g,['top','top','top','short','bald','tail']);
 let hat=female?(g()<.15?'band':null):F&&g()<.7?pick(g,F.hat):pick(g,[null,null,'bamboo','band','soft','jin',null]);if(hat=='turban'&&!(F.foreign&&g()<F.foreign*3))hat='bamboo';
 const look={skin:pick(g,SKIN),hair,style:style=='short'?'top':style,fringe:pick(g,['mid','side','part']),robe,beizi,trim:g()<.5?pick(g,DYE):null,legs:pick(g,TROUS),
  len:female?(g()<.7?'long':'knee'):pick(g,['short','short','knee','long']),hat:style=='bald'&&!hat?null:hat,belt:!female||g()<.4,beltc:pick(g,['#2a1a10','#6b4430','#8a2420']),
  face:pick(g,['round','round','long','wide']),eyes:pick(g,['big','big','dot','narrow','smile','sleepy','wide']),brow:pick(g,[null,'thin','thick','angry','worried','thin']),
  mouth:pick(g,['flat','smile','smile','open','frown']),beard:!female&&(elder||g()<.35)?pick(g,['mustache','goatee','full','long']):null,elder,
  pin:pick(g,['#e0a63a','#c2412d','#7fc8a0','#ffffff']),mole:g()<.12?pick(g,[7,16]):0,blush:female||g()<.4,basket:g()<.15};
 if(style=='bald')look.style='bald';
 // foreign cities (v0.95): Tangut men crop the crown and wear felt hats, Khitan and Jurchen men shave and braid, coats close on the left
 if(F&&F.mstyle){if(!female&&g()<.8){look.style=F.mstyle;if(F.mhat&&g()<.6)look.hat=F.mhat}look.lapel='left';if(g()<.5)look.fur=F.fur}
 const job=elder?pick(g,['widow','monk','herbalist','scribe','idler','farmer']):F&&g()<.65?pick(g,F.jobs):pick(g,JOBS);
 const P={seed,name:sur+' '+given,female,age,job,temper:pick(g,TEMPER),look};
 // v1.45: Song townsfolk are drawn from the supplied cast by trade, sex and age; foreign dress keeps the drawn figure
 look.cast=CAST.castFor(P,look.hat==='turban');
 if(F?.mstyle&&!female&&!elder&&age!=='youth'){
  const liao=city==='yanjing'||city==='shangjing',xia=F.mstyle==='tangut';
  look.cast=job==='monk'?'seniorMonk':job==='soldier'?(xia?'tangut':liao?'liaoguard':'jinguard'):
   job==='peddler'?(liao?'liaonoble':'trader'):job==='herder'||job==='drover'?'herder':'worker'
 }
 return P}

// textures are built lazily the first time a person is seen
const made=new Set();
export function ensureTex(scene,key,look){if(made.has(key)&&scene.textures.exists('c_'+key+'_downi'))return;const F=look.cast&&CAST.ready()?CAST.frames(look.cast):chibi(Object.assign({nofight:1},look));for(const f in F){const k='c_'+key+'_'+f;if(!scene.textures.exists(k))scene.textures.addCanvas(k,F[f])}made.add(key)}
// drop the sprite frames of people from towns you have left, so visiting many cities does not pile up textures
export function pruneTex(scene,people){const keep=new Set();for(const P of people)for(const id in P||{})keep.add('v'+(P[id].id??id));
 for(const key of [...made]){if(key[0]!='v'||keep.has(key))continue;for(const f of['down','up','side'])for(const s of['0','1','2','3','i']){const k='c_'+key+'_'+f+s;if(scene.textures.exists(k))scene.textures.remove(k)}made.delete(key)}}
// v1.43 (lag): visitors, travellers and passers-by each got 15 sprite frames that stayed for as long as you stayed in
// town (about 1,500 new textures a game year). Once a month, frames of people who are not on screen any more and do
// not live here are dropped; they are rebuilt from the same look if that person shows up again.
export function sweepTex(scene,people){const keep=new Set();for(const P of people)for(const id in P||{})keep.add('v'+(P[id].id??id));
 const used=new Set();const walk=L=>{for(const o of L){if(o.texture&&o.texture.key)used.add(o.texture.key);if(o.list)walk(o.list)}};
 for(const sc of scene.scene.manager.getScenes(false))if(sc.children)walk(sc.children.list);
 let n=0;for(const key of [...made]){if(keep.has(key)||key.startsWith('cast_'))continue;const ks=[];let busy=0;for(const f of['down','up','side'])for(const s of['0','1','2','3','i']){const k='c_'+key+'_'+f+s;if(used.has(k))busy=1;ks.push(k)}
  if(busy)continue;for(const k of ks)if(scene.textures.exists(k))scene.textures.remove(k);made.delete(key);n++}return n}
export function portrait(look){return look.cast&&CAST.portraitURL(look.cast)||chibi(look).downi.toDataURL()}

// the people of your town: one record per visible resident, kept in the save
export function residents(houses){S.people=S.people||{};const out=[];for(const h of houses){if(!h.p)continue;const n=Math.min(4,Math.ceil(h.p/7));for(let i=0;i<n;i++){const id=(S.town.salt?S.town.salt*1000:0)+h.id*10+i;if(!S.people[id]){const city=S.town.city;const p=genPerson(id*7919+(S.seed||1)+(S.town.salt||0),city);S.people[id]={id,city,home:h.id,name:p.name,job:p.job,temper:p.temper,mood:55+Math.floor(Math.random()*20),met:0,gift:0,seed:p.seed}}out.push(S.people[id])}}return out}
export function lookOf(p){const L=genPerson(p.seed,p.city).look;if(!p.traveller)return L;const r=p.seed%4;return Object.assign({},L,{hat:r<2?'bamboo':L.hat,pole:r==0||p.job=='peddler'?1:0,basket:r==1||p.job=='pilgrim'?1:0,purse:p.job=='merchant'?1:L.purse,len:p.job=='scholar'?'long':L.len})}
// visitors wander through even an empty town: peddlers, pilgrims, farmhands from nearby hamlets
export function visitor(i){const seed=900000+i*7717+(S.seed||1);const p=genPerson(seed);return{id:'x'+i,home:null,name:p.name,job:i%3==0?'peddler':i%3==1?'pilgrim':'farmhand',temper:p.temper,mood:60,met:0,seed}}
// travellers from other towns (Alvin): they come in by the road at the edge of town, visit the eateries, shops, inn,
// teahouse and courtesan house, and go home again. They dress for the road: rain hats, carrying poles, back baskets.
export function traveller(i,trip,from){const seed=700000+i*7717+trip*131+(S.seed||1);const p=genPerson(seed);return{id:'y'+i+'t'+trip,home:null,name:p.name,job:['merchant','pilgrim','scholar','peddler','drover'][(i+trip)%5],temper:p.temper,mood:60,met:0,seed,from,traveller:1,slot:i}}

// ---- what people say: shaped by their temper, their trade and the state of the town ----
const OPEN={cheerful:['A fine day, prefect!','Ha! Good to see you about.'],grumpy:['What now?','Hmph. Another official.'],shy:['Oh! Prefect... good day.','...Yes?'],proud:['You may address me.','I am busy, but speak.'],
 pious:['May the Buddha keep you.','Peace upon your house, prefect.'],greedy:['Have you come with silver?','Prices are terrible, you know.'],kind:['Have you eaten yet, prefect?','You look tired. Rest a little.'],
 nervous:['Is something wrong?','I paid my tax, I swear it!'],gossipy:['Have you heard?','Come close, I know something.'],brave:['Need a strong arm, prefect?','I fear no bandit.']};
const LOCAL={linan:['The West Lake is never the same twice. Have you rowed out at dusk?','Hangzhou silk goes to every court from here to Korea.'],
 kaifeng:['A million souls inside these walls, and every one of them hungry at noon.','Walk the Rainbow Bridge at the festival and you will see the whole empire.'],
 suzhou:['Here we go everywhere by boat. Roads are for strangers.','Suzhou embroidery: a thousand stitches to a single petal.'],
 yangzhou:['Salt built every garden in Yangzhou.','The canal barges never stop, day or night.'],
 jiankang:['These walls have seen six dynasties fall.','The garrison drills every dawn. You can hear the drums from the river.'],
 mingzhou:['Ships for Korea and Japan leave on the winter wind.','The fish market opens before the cock crows.'],
 quanzhou:['Men from the Western Ocean pray in their own hall by the harbour.','Frankincense, pepper, rhinoceros horn: it all comes through Quanzhou.'],
 changan:['This was the capital of the Tang. Now look at it: weeds in the palace.','Horses come in from the west, if the Xia let them.'],
 luoyang:['Come back in spring when the peonies bloom.','Every scholar wants a garden in Luoyang to retire to.'],
 daming:['The Yellow River and the border are both too close for comfort.','We are the gate of the north. If Daming falls, Kaifeng shakes.'],
 jiangling:['Rice from the lake country feeds half the Yangzi.','The river floods, the river gives. We live by it.'],
 tanzhou:['The Yuelu Academy trains the best minds in the south.','Hunan tea, strong enough to wake the dead.'],
 hongzhou:['Our kilns burn day and night.','Pilgrims come for the temples in the western hills.'],
 fuzhou:['Banyan trees everywhere, so no one needs a parasol.','Fujian tea cakes are pressed with dragons and phoenixes for the palace.'],
 chengdu:['Shu brocade, the colour of sunset clouds.','In Chengdu even the merchants pay with paper. We printed it first.']};
const JOBLINE={hunter:'Deer and boar in the hills, if you walk quiet.',farmer:'The paddies want water and hands.',porter:'My shoulders ache, but the pole pays.',woodcutter:'The good timber is up in the hills, where the tiger walks.',potter:'Give me clay and a hot kiln and I will give you roof tiles.',
 weaver:'Silk from Qingshui could sell in Lin\'an, if we had the worms.',fisher:'The river is generous this season.',carpenter:'I could raise a house in a month, with planks and a crew.',
 'tea picker':'The best leaves come before the Qingming rains.',peddler:'Needles, combs, almanacs! Buy something, prefect?',cook:'Rice is dear. People notice.',scribe:'I write letters for those who cannot.',
 boatman:'The Grand Canal carries everything, if the tolls allow.',herbalist:'Summer fevers are coming. Keep wells clean.',smith:'Iron is scarce since the north fell.',washerwoman:'Everyone\'s secrets come out in the wash.',
 monk:'The temple bell would steady this town.',nun:'Alms for the temple, prefect?',student:'I am studying for the prefectural exam.',widow:'My son went north with the army.',idler:'Nothing to do but watch the boats.',pilgrim:'I walk to the temple at Lin\'an.',farmhand:'I come in from the hamlets to sell greens.'};
export function talkLine(p,ctx){const L=[];const op=OPEN[p.temper]||OPEN.cheerful;L.push(op[(p.met+p.id.toString().length)%op.length]);
 if(ctx.famine)L.push('There is not enough rice. Children go hungry.');else if(ctx.jin>60)L.push('They say the Jin are rising beyond the Liao. Will you protect us?');
 else if(!ctx.tiger)L.push('Nobody dares go into the tiger hills for stone or timber.');else if(p.mood<40)L.push('Life is hard here. Something must change.');else if(p.city&&LOCAL[p.city]&&(p.met+p.seed)%2)L.push(LOCAL[p.city][(p.seed>>3)%LOCAL[p.city].length]);else L.push(JOBLINE[p.job]||JOBLINE.idler);
 return L}
export function newsLine(p,ctx){const N=[];if(!ctx.tiger)N.push('A tiger took a goat by the western hills. The woodcutters stay away.');if(!ctx.bandit)N.push('Bandits camp in the southern woods. Travellers pay them or bleed.');
 if(ctx.jin>40)N.push('Refugees from the north say the Jin cavalry ride without rest.');N.push('In Kaifeng they say the court wants an alliance with the Jin against the Liao. Is that wise?','They say the emperor\'s Flower and Rock convoys take any stone they like, even from a farmer\'s field.','Fang La has raised rebels in the Jiangnan hills, angry at the Flower and Rock levies.','A merchant from Quanzhou paid double for porcelain last month.','The teahouse keeper hears everything first.');
 return N[(p.met*3+p.seed)%N.length]}
