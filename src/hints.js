// hints.js: a small guide card for the first minutes of a new game. Each step clears itself when you do it,
// or with "Got it". "Hide tips" turns them off for this save.
import {S,save} from './state.js';
import {blds} from './town.js';
// v1.16: tabs you have opened are kept in the save, so a reload no longer sends the tips back to Tip 1
export const seen=new Proxy({},{get:(o,k)=>((S.hints||{}).seen||{})[k],set:(o,k,v)=>{const h=st();if(!(h.seen||{})[k]){(h.seen=h.seen||{})[k]=v}return true}});
const has=ks=>blds().some(b=>ks.includes(b.k));
export const HINTS=[
 ['Welcome to Qingshui, 1120','Walk with WASD or the arrow keys, or click the ground. Click a villager to talk: many have errands for you. Space pauses.',null],
 ['Get timber flowing','Press Build (or B) and choose Woodcutter under Gather. Place it with one side on a road. Woodcutters walk to the nearest tree in town and fell it.',()=>has(['woodcut'])],
 ['Feed your people','Under Food, place a Wheat field, or a Rice paddy touching a river. Keep one side on a road. Crops take time to grow, and porters carry each harvest to your stores.',()=>has(['paddy','wheat','soy','greens'])],
 ['Watch your stores','Open the Stores tab to see what has come in. Builders need logs, planks and tiles before they can raise a building.',()=>seen.stores],
 ['Trade needs a contract','Use Travel the realm and walk into a nearby town. Sign a contract with its guild there; only then can you buy and sell. Goods come home in carts.',()=>Object.keys(S.pacts||{}).length>0],
 ['Read the Chronicle','Great events, court news and envoys from the factions land in the Chronicle tab. A red badge means something is waiting for you.',()=>seen.story],
 ['The Jin are coming','The red bar in the top bar is the Jin threat. When it fills they invade. Their riders are fast: walls, garrisons and horses of your own will help.',null]];
function st(){if(!S.hints)S.hints=S.y==1120&&S.m<=4?{i:0}:{off:1};return S.hints}
let last='';
export function render(el){if(!el)return;if(!S.town){if(last){el.innerHTML='';el.style.display='none';last=''}return}const h=st();
 const i0=h.i;while(!h.off&&h.i<HINTS.length&&HINTS[h.i][2]&&HINTS[h.i][2]())h.i++;if(h.i!=i0)save();
 if(h.off||h.i>=HINTS.length||!S.town){if(last){el.innerHTML='';el.style.display='none';last=''}return}
 const[t,p]=HINTS[h.i];const html=`<div class="hn-top"><b>${t}</b><small>Tip ${h.i+1} of ${HINTS.length}</small></div><p>${p}</p><div class="hn-btns"><button data-hint="next">${HINTS[h.i][2]?'Skip':'Got it'}</button><button data-hint="off">Hide tips</button></div>`;
 if(html!=last){el.innerHTML=html;el.style.display='block';last=html}}
// v1.18: the build tray opens on the group the current tip talks about
export function group(){const h=st();if(h.off)return null;return h.i==1?'Gather':h.i==2?'Food':null}
export function act(a){const h=st();if(a=='next')h.i++;if(a=='off')h.off=1;save()}
