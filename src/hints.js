// hints.js: a small guide card for the first minutes of a new game. Each step clears itself when you do it,
// or with "Got it". "Hide tips" turns them off for this save.
import {S} from './state.js';
import {blds} from './town.js';
export const seen={};
const has=ks=>blds().some(b=>ks.includes(b.k));
export const HINTS=[
 ['Welcome to Qingshui, 1120','Walk with WASD or the arrow keys, or click the ground. Click a villager to talk: many have errands for you. Space pauses.',null],
 ['Get timber flowing','Press Build (or B), choose Woodcutter and place it. Woodcutters walk to the nearest tree in town and fell it.',()=>has(['woodcut'])],
 ['Feed your people','Place a Rice paddy or a Wheat field. Crops take time to grow, and porters carry each harvest to your stores.',()=>has(['paddy','wheat','soy','greens'])],
 ['Watch your stores','Open the Stores tab to see what has come in. Builders need logs, planks and tiles before they can raise a building.',()=>seen.stores],
 ['Trade needs a contract','Use Travel the realm and walk into a nearby town. Sign a contract with its guild there; only then can you buy and sell. Goods come home in carts.',()=>Object.keys(S.pacts||{}).length>0],
 ['Read the Chronicle','Great events, court news and envoys from the factions land in the Chronicle tab. A red badge means something is waiting for you.',()=>seen.story],
 ['The Jin are coming','The red bar in the top bar is the Jin threat. When it fills they invade. Their riders are fast: walls, garrisons and horses of your own will help.',null]];
function st(){if(!S.hints)S.hints=S.y==1120&&S.m<=4?{i:0}:{off:1};return S.hints}
let last='';
export function render(el){if(!el)return;const h=st();
 while(!h.off&&h.i<HINTS.length&&HINTS[h.i][2]&&HINTS[h.i][2]())h.i++;
 if(h.off||h.i>=HINTS.length||!S.town){if(last){el.innerHTML='';el.style.display='none';last=''}return}
 const[t,p]=HINTS[h.i];const html=`<div class="hn-top"><b>${t}</b><small>Tip ${h.i+1} of ${HINTS.length}</small></div><p>${p}</p><div class="hn-btns"><button data-hint="next">${HINTS[h.i][2]?'Skip':'Got it'}</button><button data-hint="off">Hide tips</button></div>`;
 if(html!=last){el.innerHTML=html;el.style.display='block';last=html}}
export function act(a){const h=st();if(a=='next')h.i++;if(a=='off')h.off=1}
