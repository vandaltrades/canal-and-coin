// weather.js (v1.03, Alvin picked "weather you can see"): each day of play has its weather, drawn by the season.
// Spring: showers and drifting plum and peach petals. Summer: heavy rain. Autumn: mostly clear. Winter: snow.
// Clear mornings bring mist over rivers and canals. Kept cheap: a few dozen particles, screen-fixed.
import {S,bus} from './state.js';
import {SP,mk,seasonOf} from './art.js';
import {DAY_S} from './trade.js';

SP.wx_rain=mk(2,9,({r})=>{r(0,0,1,9,'rgba(200,220,240,.75)');r(1,3,1,5,'rgba(255,255,255,.4)')});
SP.wx_snow=mk(4,4,({r})=>{r(1,0,2,4,'#ffffff');r(0,1,4,2,'#ffffff')});
SP.wx_petal=mk(4,3,({r,p})=>{r(0,1,4,1,'#f7b8c8');r(1,0,2,3,'#f7b8c8');p(1,1,'#fde4ea')});
SP.wx_mist=(()=>{const c=document.createElement('canvas');c.width=180;c.height=48;const x=c.getContext('2d');const g=x.createRadialGradient(90,24,4,90,24,88);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.save();x.scale(1,48/180);x.beginPath();x.arc(90,90,88,0,Math.PI*2);x.fill();x.restore();return c})();
// an oil-paper umbrella for townsfolk in the rain
SP.umb=mk(22,12,({r,p})=>{for(let i=0;i<6;i++)r(5-i+(i>3?i-3:0),5-i,12+2*i-(i>3?2*(i-3):0),1,i%2?'#c2412d':'#d8574a');r(1,5,20,2,'#a8342a');for(let x=2;x<21;x+=4)p(x,7,'#5a2a1a');r(10,7,2,5,'#6b4430');p(11,0,'#e0a63a')},1);

const W=()=>S.wx||(S.wx={k:'clear',day:-1});
// a new day may bring new weather
export function tick(){
 const w=W(),day=Math.floor((S.dayAbs||0)/DAY_S);
 if(w.day===day)return w.k;
 const afterRain=w.k==='rain'&&w.day===day-1;
 w.day=day;
 const s=seasonOf(S.m),r=Math.random();
 // Keep the original blossom and snow frequencies. A missed shower becomes fair weather.
 const shower=!afterRain&&r<[.10,.15,.05,0][s];
 const k=shower?'rain':s===0&&r>=.30&&r<.75?'petals':s===3&&r<.45?'snow':'clear';
 if(k!=w.k){w.k=k;bus.emit('weather',k)}return k}
export const now=()=>W().k;
export const raining=()=>W().k=='rain';
// morning mist on clear or showery days: strongest at dawn, gone by mid-morning
export function mist(){const p=((S.dayT||0)%DAY_S)/DAY_S;const k=W().k;if(k=='snow')return 0;return p<.04?p/.04*.9:p<.16?.9*(1-(p-.04)/.12):0}
export const label=()=>({rain:'Rain',snow:'Snow',petals:'Blossom on the wind',clear:'Fair'})[W().k];
