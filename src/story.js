// story.js: the Chronicle. Story events no longer pop up and stop the game: they are written into S.story,
// a toast and a badge on the Chronicle tab tell you something happened, and you open an entry when you choose.
// Entries with buttons (a choice) stay marked "Needs an answer" until you pick one.
import {S,bus} from './state.js';

const MON=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];
let seq=0;
export function list(){S.story=S.story||[];return S.story}
export function unread(){return list().filter(e=>!e.read||e.ask&&!e.done).length}
// post an entry; html is the same markup a modal would show (h2 + p + buttons with data-fx)
export function post(title,html,o={}){const L=list();const ask=/data-fx=/.test(html)&&!o.noAsk;
 const e={id:Date.now().toString(36)+(seq++),title,html,when:`${MON[S.m]||''} month, ${S.y}`,read:false,ask,done:false,kind:o.kind||'story'};
 L.unshift(e);while(L.length>60){const i=L.map(x=>x.ask&&!x.done).lastIndexOf(false);L.splice(i>=0?i:L.length-1,1)}
 bus.emit('toast',(o.kind=='court'?'Court: ':'Chronicle: ')+title.replace(/<[^>]+>/g,''));bus.emit('storyNew',e);return e}
export function get(id){return list().find(e=>e.id==id)}
export function open(id){const e=get(id);if(!e)return null;e.read=true;return e}
export function answered(id){const e=get(id);if(e){e.done=true;e.read=true}}
// a story modal written as '<h2>title</h2>rest' becomes an entry
bus.on('story',h=>{const m=/^<h2>(.*?)<\/h2>/.exec(h);post(m?m[1]:'News',h)});
