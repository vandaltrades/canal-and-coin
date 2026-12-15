// state.js: the one saved game object, plus save and load
export const S={};
export const KEY='canalcoin-v2';
export function reset(obj){for(const k of Object.keys(S))delete S[k];Object.assign(S,obj);if(S.xt)for(const id in S.xt){const x=S.xt[id];if(x&&x.town&&x.town.tp){x.town.t=unpackT(x.town.tp);delete x.town.tp}}}
// visited cities are regenerated from their profiles, so their maps are not written to the save (keeps it small)
// v1.26: but the towns you own are kept, with whatever you built there
export const OWNED_IDS={fn:()=>[]};
// a town's tiles are packed column by column, run-length encoded (about a tenth of the size), so many owned towns fit
export function packT(t){const keys=new Set();for(const c of t)for(const k in c)keys.add(k);const cols={};
 for(const k of keys){const r=[];let pv,n=0;for(const c of t){const v=k in c?c[k]:null;if(n&&v===pv)n++;else{if(n)r.push(pv,n);pv=v;n=1}}if(n)r.push(pv,n);cols[k]=r}return{n:t.length,cols}}
export function unpackT(p){const t=Array.from({length:p.n},()=>({}));for(const k in p.cols){const r=p.cols[k];let i=0;for(let j=0;j<r.length;j+=2){const v=r[j],n=r[j+1];if(v!==null)for(let m=0;m<n;m++)t[i+m][k]=v;i+=n}}return t}
export const ser=()=>{const keep=new Set(OWNED_IDS.fn());return JSON.stringify(S,(k,v)=>{if(k!=='xt'||!v||typeof v!='object')return v;const o={};
 for(const id in v)if(keep.has(id)&&v[id]&&v[id].town){const x=v[id],tw={...x.town};if(Array.isArray(tw.t)){tw.tp=packT(tw.t);delete tw.t}o[id]={...x,town:tw}}return o})};
// v1.07 (Alvin's playtest): every save is stamped; the autosave keeps a rolling backup (at most every two minutes),
// slots keep the save they replaced, and a whole game can be downloaded as a file and loaded back.
let lastBak=0;
export function save(){try{S.savedAt=Date.now();const s=ser();const now=Date.now();if(now-lastBak>120000){const old=localStorage.getItem(KEY);if(old){try{localStorage.setItem(KEY+'-prev',old)}catch(e){}}lastBak=now}localStorage.setItem(KEY,s);bus.emit&&bus.emit('saved')}catch(e){console.warn('save failed',e)}}
const valid=s=>s&&s.town&&s.v==4;
export function backupMeta(k=KEY+'-prev'){try{const s=JSON.parse(localStorage.getItem(k));return valid(s)?{path:s.path,y:s.y,m:s.m,saved:s.savedAt||null,coin:Math.floor(s.coin||0)}:null}catch(e){return null}}
export function restoreBackup(k=KEY+'-prev'){const raw=localStorage.getItem(k);if(!raw)return false;try{if(!valid(JSON.parse(raw)))return false}catch(e){return false}const cur=localStorage.getItem(KEY);if(cur)try{localStorage.setItem(KEY+'-prev',cur)}catch(e){}localStorage.setItem(KEY,raw);return load()}
export function exportSave(){save();const data={game:'canal-and-coin',format:1,exported:Date.now(),path:S.path,y:S.y,m:S.m,save:JSON.parse(ser())};return JSON.stringify(data)}
export function exportName(){const P={wen:'governor',wu:'soldier',fu:'merchant'}[S.path]||'game';return`canal-and-coin-${P}-${S.y}-${String(S.m+1).padStart(2,'0')}.json`}
// a file from exportSave (or a bare save object); the current game is kept as the backup first
export function importSave(text){let o;try{o=JSON.parse(text)}catch(e){return'That file is not a Canal and Coin save.'}const s=o&&o.save?o.save:o;if(!valid(s))return o&&o.game=='canal-and-coin'?'That save is from a version this game cannot read.':'That file is not a Canal and Coin save.';
 const cur=localStorage.getItem(KEY);if(cur)try{localStorage.setItem(KEY+'-prev',cur)}catch(e){}try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){return'Your browser storage is full.'}return load()?'':'That save could not be read.'}
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.town&&s.v==4){reset(s);return true}}catch(e){}return false}
// three named save slots beside the autosave; each keeps a small summary for the menus
export const SLOTS=3;
const SEAS=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
export function slotMeta(i){try{const m=JSON.parse(localStorage.getItem(KEY+'-slot'+i+'-meta'));return m||null}catch(e){return null}}
export function saveSlot(i,info){try{const old=localStorage.getItem(KEY+'-slot'+i);if(old){try{localStorage.setItem(KEY+'-slot'+i+'-prev',old);localStorage.setItem(KEY+'-slot'+i+'-prev-meta',localStorage.getItem(KEY+'-slot'+i+'-meta')||'{}')}catch(e){}}localStorage.setItem(KEY+'-slot'+i,ser());localStorage.setItem(KEY+'-slot'+i+'-meta',JSON.stringify({path:S.path,y:S.y,when:SEAS[S.m]+' '+S.y,coin:Math.floor(S.coin),saved:Date.now(),...info}));save();return true}catch(e){return false}}
// loading copies the slot over the autosave and reloads the page, so every system starts clean from it
export function loadSlot(i){try{const raw=localStorage.getItem(KEY+'-slot'+i);if(!raw)return false;const s=JSON.parse(raw);if(!s||!s.town||s.v!=4)return false;localStorage.setItem(KEY,raw);return load()}catch(e){return false}}
export function slotPrevMeta(i){try{return localStorage.getItem(KEY+'-slot'+i+'-prev')?JSON.parse(localStorage.getItem(KEY+'-slot'+i+'-prev-meta')||'{}'):null}catch(e){return null}}
export function undoSlot(i){const p=localStorage.getItem(KEY+'-slot'+i+'-prev');if(!p)return false;const pm=localStorage.getItem(KEY+'-slot'+i+'-prev-meta');const c=localStorage.getItem(KEY+'-slot'+i),cm=localStorage.getItem(KEY+'-slot'+i+'-meta');localStorage.setItem(KEY+'-slot'+i,p);if(pm)localStorage.setItem(KEY+'-slot'+i+'-meta',pm);if(c){localStorage.setItem(KEY+'-slot'+i+'-prev',c);if(cm)localStorage.setItem(KEY+'-slot'+i+'-prev-meta',cm)}return true}
export function deleteSlot(i){localStorage.removeItem(KEY+'-slot'+i);localStorage.removeItem(KEY+'-slot'+i+'-meta')}
export function log(s){const M=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];S.log.unshift(M[S.m]+' '+S.y+': '+s);S.log.length=Math.min(S.log.length,60)}
export const bus={};// simple events: bus.on(name,fn), bus.emit(name,...)
const H={};bus.on=(n,f)=>{(H[n]=H[n]||[]).push(f);return()=>{H[n]=H[n].filter(g=>g!==f)}};bus.emit=(n,...a)=>(H[n]||[]).slice().forEach(f=>f(...a));
