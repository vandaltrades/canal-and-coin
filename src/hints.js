// hints.js (v1.20): contextual tips. A tip appears when the player does the thing it explains (opens the build
// tray, steps onto the road, reaches another town, gets news) and only where it applies: Qingshui tips never show
// on the road or in another city. Each clears itself when done, or with "Got it". "Hide tips" turns them off.
import {S,save} from './state.js';
import {blds} from './town.js';
// tabs you have opened are kept in the save (v1.16)
export const seen=new Proxy({},{get:(o,k)=>((S.hints||{}).seen||{})[k],set:(o,k,v)=>{const h=st();if(!(h.seen||{})[k]){(h.seen=h.seen||{})[k]=v}return true}});
const has=ks=>{try{return blds().some(b=>ks.includes(b.k))}catch(e){return false}};
// w: where the tip may show: home (your own town), realm (the road), visit (another town), any
export const TIPS={
 walk:{w:'home',t:'Welcome to Qingshui, 1120',c:'WASD or click to walk · click people to talk · Space pauses',p:'Walk with WASD or the arrow keys, or click the ground. Click a villager to talk: many have errands for you. Space pauses.'},
 build:{w:'home',t:'Get timber flowing',p:'Choose Woodcutter under Gather and place it with one side on a road. Woodcutters walk to the nearest tree in town and fell it.',done:()=>has(['woodcut'])},
 food:{w:'home',t:'Feed your people',p:'Under Food, place a Wheat field, or a Rice paddy touching a river. Porters carry each harvest to your stores.',done:()=>has(['paddy','wheat','soy','greens'])},
 stores:{w:'home',t:'Watch your stores',p:'Goods are coming in. The Stores page (under Settlement) shows what you hold. Builders need logs, planks and tiles before they can raise a building.',done:()=>seen.stores},
 realm:{w:'realm',t:'On the road',p:'Click a town or a place on the map to travel there. Days pass only while you walk. Your carts and cargo travel with you; red flags mark lairs.'},
 visit:{w:'visit',t:'Another town',p:'You can trade only where you hold a guild contract: sign one here, then buy and sell in the market. Walk off the edge of a city map to return to the road.'},
 story:{w:'any',t:'News has come',p:'Great events, court news and envoys land in the Chronicle (under Records). A red badge means something is waiting for you.',done:()=>seen.story},
 jin:{w:'any',t:'The Jin are stirring',p:'The red bar under Authority is the Jin threat. When it fills they invade. Walls, garrisons and horses of your own will help.'}};
const OLD=['walk','build','food','stores','visit','story','jin'];
function st(){if(!S.hints)S.hints=S.y==1120&&S.m<=4?{q:[],done:{}}:{off:1,q:[],done:{}};const h=S.hints;
 // saves from before v1.20 kept a single step number
 if(h.q==null){h.q=[];h.done=h.done||{};for(let i=0;i<Math.min(h.i||0,OLD.length);i++)h.done[OLD[i]]=1;delete h.i}return h}
export function where(){if(S.visiting)return'visit';if(S.hero&&S.hero.mode=='realm')return'realm';return'home'}
export function trigger(k){const h=st();if(h.off||h.done[k]||h.q.includes(k)||!TIPS[k])return;h.q.push(k)}
// the tip to show now, if any
export function current(){const h=st();if(h.off)return null;const w=where();
 for(const k of[...h.q]){const T=TIPS[k];if(T.done&&T.done()){h.done[k]=1;h.q=h.q.filter(x=>x!=k);continue}if(T.w=='any'||T.w==w)return k}return null}
function auto(){const h=st();if(h.off||!S.town)return;const w=where();
 if(w=='home')trigger('walk');if(w=='realm')trigger('realm');if(w=='visit')trigger('visit');
 if(h.done.build&&(Object.values(S.got||{}).some(n=>n>0)))trigger('stores');
 if(S.jin>=35)trigger('jin')}
export function onStory(){if(st().done.walk||where()!='home')trigger('story')}
let last='';
export function render(el){if(!el)return;if(!S.town){hide(el);return}auto();const k=current();if(!k){hide(el);return}const T=TIPS[k];
 // v1.33 (art brief): the first tip is one compact line so the street stays in view
 if(T.c){const html=`<div class="hn-c"><b>${T.t}</b><span>${T.c}</span><button data-hint="next" title="Got it">OK</button><button data-hint="off" class="hn-x" title="Hide tips">&times;</button></div>`;if(html!=last){el.innerHTML=html;el.style.display='block';last=html}el.classList.add('compact');return}el.classList.remove('compact');
 const html=`<div class="hn-top"><b>${T.t}</b><small>Tip</small></div><p>${T.p}</p><div class="hn-btns"><button data-hint="next">Got it</button><button data-hint="off">Hide tips</button></div>`;
 if(html!=last){el.innerHTML=html;el.style.display='block';last=html}}
function hide(el){if(last||el.style.display!='none'){el.innerHTML='';el.style.display='none';last=''}}
// the build tray opens on the group the current tip talks about
export function group(){const k=current();return k=='build'?'Gather':k=='food'?'Food':null}
export function onBuildOpen(){trigger('build');trigger('food')}
export function act(a){const h=st();if(a=='next'){const k=current();if(k){h.done[k]=1;h.q=h.q.filter(x=>x!=k)}}if(a=='off')h.off=1;save()}
