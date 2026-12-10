// landmark.js (v1.03, Alvin picked "landmark projects"): the Great Pagoda, a town-wide project raised in three stages.
// Each stage is its own building site with its own materials; the whole town's builders and porters work on it,
// and when the spire is set the town holds a three-month festival (fireworks, a mood boost and renown).
import {S,bus,log} from './state.js';
import {mk,BLD} from './art.js';
import * as ST from './story.js';

const RED='#b8342a',REDD='#8a2420',TILE='#47515b',TILED='#2a3036',TILEL='#66737f',STONE='#b0aa9c',STONED='#8a8478',GOLD='#e0a63a',WALL='#efe3c8';
function storey(d,cx,by,w,h){const{r,p}=d;r(cx-w/2,by-h,w,h,WALL);r(cx-w/2,by-h,w,1,'#fff6e0');for(let x=cx-w/2;x<=cx+w/2-2;x+=Math.max(6,w/4|0))r(x,by-h,2,h,RED);
 r(cx-4,by-h+4,8,h-6,REDD);r(cx-3,by-h+5,6,1,GOLD);for(const o of[-w/2+5,w/2-9])r(cx+o,by-h+5,4,5,'#3a2a20')}
function eave(d,cx,y,w){const{r,p}=d;r(cx-w/2,y,w,5,TILE);r(cx-w/2,y,w,1,TILEL);r(cx-w/2+2,y+5,w-4,2,TILED);for(let x=cx-w/2+1;x<cx+w/2-1;x+=3)p(x,y+2,TILED);
 r(cx-w/2-3,y-2,4,2,TILE);r(cx+w/2-1,y-2,4,2,TILE);p(cx-w/2-3,y-3,TILEL);p(cx+w/2+2,y-3,TILEL);p(cx-w/2-2,y+7,GOLD);p(cx+w/2+1,y+7,GOLD)}// up-turned corners with bells
function pagoda(stage){const H=[0,96,170,236][stage];return mk(96,H+8,d=>{const{r,p,el}=d;const by=H+4;el(48,by+1,46,4,'rgba(0,0,0,.22)');
 r(4,by-14,88,14,STONE);r(4,by-14,88,2,'#c8c2b4');r(4,by-2,88,2,STONED);for(let x=8;x<90;x+=10)r(x,by-14,1,12,STONED);r(40,by-6,16,6,STONED);// stone terrace and steps
 let y=by-14;const N=stage==1?1:stage==2?3:5;for(let i=0;i<N;i++){const w=60-i*8,h=i==0?30:22-i;storey(d,48,y,w,h);y-=h;eave(d,48,y-5,w+18);y-=7}
 if(stage<3){// scaffolding on the open top
  for(const x of[22,74]){r(x,y-26,2,34,'#8a6a40')}r(20,y-22,58,2,'#a8885a');r(20,y-8,58,2,'#a8885a');for(let x=24;x<74;x+=9)r(x,y-22,1,16,'#7a5a30')}
 else{r(46,y-30,4,30,'#a07418');for(let k=0;k<5;k++)r(44+(k>2?1:0),y-26+k*5,8-(k>2?2:0),2,GOLD);el(48,y-32,3,3,'#f4d26a')}},1)}
BLD.pagoda1=pagoda(1);BLD.pagoda2=pagoda(2);BLD.pagoda3=pagoda(3);BLD.pagoda=BLD.pagoda3;
export const STAGES=[{n:'Stone terrace and first storey',mat:{stone:30,logs:15}},{n:'Second and third storeys',mat:{planks:20,tiles:15,stone:10}},{n:'Top storeys and the gilded spire',mat:{planks:15,tiles:15,copper:4}}];
// called when a stage's site is finished: start the next, or celebrate
export function stageDone(b){const i=(b.stage||0)+1;if(i<STAGES.length){b.stage=i;b.site={need:{...STAGES[i].mat},have:{},prog:0};log(`The Great Pagoda: ${STAGES[i-1].n.toLowerCase()} done. Next: ${STAGES[i].n.toLowerCase()}.`);bus.emit('toast','Pagoda stage '+i+' of 3 complete');return true}
 b.stage=3;S.landmk=(S.landmk||0)+1;S.fest=S.y*12+S.m+3;S.rep.people=Math.min(100,(S.rep.people||50)+10);S.qfame=(S.qfame||0)+15;
 ST.post('The Great Pagoda stands','<p>The gilded spire is set on the Great Pagoda. Monks chant, drums roll and the whole town turns out for three months of festival: lanterns, fireworks and opera on the terrace. Travellers from every prefecture will speak of the town now.</p>');
 bus.emit('toast','The Great Pagoda is finished! The town celebrates.');bus.emit('festival');return false}
export const festive=()=>(S.fest||0)>S.y*12+S.m;
BLD.fwdot=mk(4,4,({r})=>{r(1,0,2,4,'#fff');r(0,1,4,2,'#fff')});
