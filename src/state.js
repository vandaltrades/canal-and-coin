// state.js: the one saved game object, plus save and load
export const S={};
export const KEY='canalcoin-v2';
export function reset(obj){for(const k of Object.keys(S))delete S[k];Object.assign(S,obj)}
// visited cities are regenerated from their profiles, so their maps are not written to the save (keeps it small)
export const ser=()=>JSON.stringify(S,(k,v)=>k==='xt'?{}:v);
export function save(){try{localStorage.setItem(KEY,ser())}catch(e){console.warn('save failed',e)}}
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.town&&s.v==4){reset(s);return true}}catch(e){}return false}
// three named save slots beside the autosave; each keeps a small summary for the menus
export const SLOTS=3;
const SEAS=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
export function slotMeta(i){try{const m=JSON.parse(localStorage.getItem(KEY+'-slot'+i+'-meta'));return m||null}catch(e){return null}}
export function saveSlot(i,info){try{localStorage.setItem(KEY+'-slot'+i,ser());localStorage.setItem(KEY+'-slot'+i+'-meta',JSON.stringify({path:S.path,y:S.y,when:SEAS[S.m]+' '+S.y,coin:Math.floor(S.coin),saved:Date.now(),...info}));save();return true}catch(e){return false}}
// loading copies the slot over the autosave and reloads the page, so every system starts clean from it
export function loadSlot(i){try{const raw=localStorage.getItem(KEY+'-slot'+i);if(!raw)return false;const s=JSON.parse(raw);if(!s||!s.town||s.v!=4)return false;localStorage.setItem(KEY,raw);return load()}catch(e){return false}}
export function deleteSlot(i){localStorage.removeItem(KEY+'-slot'+i);localStorage.removeItem(KEY+'-slot'+i+'-meta')}
export function log(s){const M=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];S.log.unshift(M[S.m]+' '+S.y+': '+s);S.log.length=Math.min(S.log.length,60)}
export const bus={};// simple events: bus.on(name,fn), bus.emit(name,...)
const H={};bus.on=(n,f)=>{(H[n]=H[n]||[]).push(f);return()=>{H[n]=H[n].filter(g=>g!==f)}};bus.emit=(n,...a)=>(H[n]||[]).slice().forEach(f=>f(...a));
