// market.js: prices that move. Every town's market remembers what you dumped or bought up there,
// and news (droughts, floods, Jin trouble, bumper harvests, pirates) pushes prices across whole regions.
import {S,bus,log} from './state.js';
import {TOWNS,GN} from './data.js';

const mi=()=>S.y*12+S.m;
const ALL=()=>TOWNS.map(t=>t.id);
const NORTH=['kaifeng','daming','luoyang','changan'],JN=['suzhou','linan','jiankang','yangzhou','mingzhou','home'],SOUTH=['quanzhou','fuzhou'],MID=['jiangling','tanzhou','hongzhou'],WEST=['chengdu','changan'];
export const NEWS=[
 {id:'drought',n:'Drought in the Central Plain',d:'No rain since spring. Grain is dear in the north.',towns:NORTH,g:{rice:1.8,wine:1.3},len:3},
 {id:'drought2',n:'Drought along the Yangzi',d:'Paddies crack in the sun from Jiangling to Jiankang.',towns:[...MID,'jiankang','yangzhou'],g:{rice:1.7},len:3},
 {id:'flood',n:'The Yellow River bursts its dykes',d:'Villages north of Kaifeng are under water. Timber and grain are wanted for relief.',towns:NORTH,g:{rice:1.5,planks:1.6,logs:1.5},len:2},
 {id:'border',n:'Trouble on the northern border',d:'The Jin have crushed another Liao army. Northern garrisons buy horses and iron at any price.',towns:NORTH,g:{horse:1.8,iron:1.6,copper:1.3},len:3,cond:()=>S.jin>15},
 {id:'silk',n:'A bumper silk year in Jiangnan',d:'Every loom in Suzhou and Hangzhou is busy. Silk is cheap there.',towns:JN,g:{silk:.6},len:2},
 {id:'tea',n:'Fine spring tea in Fujian and Hunan',d:'The hills are green and the tea is plentiful.',towns:[...SOUTH,...MID],g:{tea:.6},len:2},
 {id:'pirates',n:'Pirates off the Fujian coast',d:'Few ships reach port. Aromatics from the south seas are scarce inland.',towns:[...NORTH,...JN,...MID,...WEST],g:{arom:1.6},len:3},
 {id:'garden',n:'The emperor builds a new garden',d:'Huizong wants rare rocks and fine timber hauled to Kaifeng for his Genyue garden.',towns:['kaifeng'],g:{stone:2,planks:1.6,porcelain:1.5},len:4},
 {id:'salt',n:'The salt monopoly tightens',d:'New salt vouchers and fewer licences. Salt costs more everywhere.',get towns(){return ALL()},g:{salt:1.4},len:2},
 {id:'kilns',n:'Kilns overproduce',d:'Hongzhou and Jingdezhen kilns flood the markets with bowls.',towns:[...MID,...JN],g:{porcelain:.7},len:2},
 {id:'shu',n:'Brocade from Shu is scarce',d:'The gorges are flooded and Chengdu silk cannot come downriver.',towns:[...MID,...JN,...NORTH],g:{silk:1.4},len:2},
 {id:'horses',n:'Tea-horse fair in Chengdu',d:'Tibetan herders bring horses to trade for tea.',towns:WEST,g:{horse:.6,tea:1.5},len:2}];
export const news=()=>(S.news=S.news||[]);
const mk=id=>{S.mkt=S.mkt||{};return S.mkt[id]=S.mkt[id]||{}};

// the price multiplier from your own trading and from the news
export function mult(twid,g){let m=mk(twid)[g]||1;for(const n of news()){const e=NEWS.find(x=>x.id==n.id);if(e&&n.end>=mi()&&e.towns.includes(twid)&&e.g[g])m*=e.g[g]}return m}
// every load you sell pushes the price down, every load you buy pushes it up
export function impact(twid,g,n){const o=mk(twid);o[g]=Math.max(.4,Math.min(2.5,(o[g]||1)*(1+.012*n)))}

export function monthly(){for(const id in (S.mkt||{})){const o=S.mkt[id];for(const g in o){o[g]+=(1-o[g])*.25;if(Math.abs(o[g]-1)<.01)delete o[g]}}
 S.news=news().filter(n=>n.end>=mi());
 if(news().length<3&&Math.random()<.35){const pool=NEWS.filter(e=>!news().some(n=>n.id==e.id)&&(!e.cond||e.cond()));if(pool.length){const e=pool[Math.floor(Math.random()*pool.length)];news().push({id:e.id,end:mi()+e.len});log('Market news: '+e.n+'. '+e.d);bus.emit('toast','Market news: '+e.n)}}}
export const activeNews=()=>news().filter(n=>n.end>=mi()).map(n=>({...NEWS.find(e=>e.id==n.id),left:n.end-mi()+1}));
