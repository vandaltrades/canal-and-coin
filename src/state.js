// state.js: the one saved game object, plus save and load
export const S={};
export const KEY='canalcoin-v2';
export function reset(obj){for(const k of Object.keys(S))delete S[k];Object.assign(S,obj)}
export const SHOW={on:false};// the showcase town saves to its own slot so it never overwrites your game
export function save(){try{localStorage.setItem(SHOW.on||S.showcase?KEY+'-show':KEY,JSON.stringify(S))}catch(e){}}
export function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.town&&s.v==4){reset(s);SHOW.on=false;return true}}catch(e){}return false}
export function log(s){const M=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];S.log.unshift(M[S.m]+' '+S.y+': '+s);S.log.length=Math.min(S.log.length,60)}
export const bus={};// simple events: bus.on(name,fn), bus.emit(name,...)
const H={};bus.on=(n,f)=>{(H[n]=H[n]||[]).push(f);return()=>{H[n]=H[n].filter(g=>g!==f)}};bus.emit=(n,...a)=>(H[n]||[]).slice().forEach(f=>f(...a));
