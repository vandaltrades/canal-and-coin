// city.js: every town on the realm map is a real place you can walk into. Each city is generated once
// from its own profile (land, size, trades), stored in S.xt[id] and swapped in while you visit.
import {S} from './state.js';
import {B,CAP,TOWNS} from './data.js';
import {newTown,at,why,add,blds,W,H} from './town.js';
import {residents} from './villagers.js';
import {ECITIES} from './ecities.js';
import * as CAPX from './capitalart.js';

// size: 1 market town, 2 prefectural city, 3 great city. spec: the trades the city is known for.
export const CITIES={
 linan:{plan:'canal',lake:'west',north:0,tea:1,land:{a:'fertile',b:'river'},size:3,spec:['silk','worm','kiln','teahouse','academy','exchange','wharf']},
 kaifeng:{plan:'grid',gap:6,north:1,bridge:1,land:{a:'fertile',b:'river',inland:1},size:3,spec:['academy','exchange','temple','teahouse','brew','garrison','escort','market'],capital:1},
 suzhou:{plan:'canal',north:0,land:{a:'river',b:'fertile'},size:2,spec:['silk','worm','mulberry','teahouse','wharf']},
 yangzhou:{plan:'canal',north:0,stores:1,land:{a:'river',b:'fertile'},size:2,spec:['saltw','warehouse','garrison','escort','wharf']},
 jiankang:{plan:'hill',north:0,land:{a:'mountain',b:'river'},size:2,spec:['garrison','academy','temple','quarry','mine']},
 mingzhou:{plan:'port',north:0,land:{a:'river',b:'pasture'},size:2,spec:['port','wharf','fishery','saltw','exchange']},
 quanzhou:{plan:'port',north:0,foreign:1,land:{a:'mountain',b:'river'},size:3,spec:['port','wharf','kiln','exchange','teawk','temple']},
 changan:{plan:'grid',gap:7,north:1,ruin:1,land:{a:'pasture',b:'mountain',inland:1},size:2,spec:['garrison','ranch','temple','academy','mine','escort']},
 luoyang:{plan:'grid',gap:5,north:1,garden:1,land:{a:'fertile',b:'mountain',inland:1},size:2,spec:['academy','temple','brew','kiln','teahouse']},
 daming:{plan:'frontier',north:1,land:{a:'pasture',b:'river',inland:1},size:2,spec:['garrison','ranch','escort','saltw','market']},
 jiangling:{plan:'river',north:0,land:{a:'river',b:'fertile',inland:1},size:1,spec:['fishery','wharf','garrison','warehouse']},
 tanzhou:{plan:'river',north:0,tea:1,land:{a:'river',b:'forest',inland:1},size:1,spec:['academy','teawk','fishery','hunter']},
 hongzhou:{plan:'river',north:0,tea:1,land:{a:'river',b:'mountain',inland:1},size:1,spec:['kiln','teawk','temple','wharf']},
 fuzhou:{plan:'port',north:0,tea:1,land:{a:'forest',b:'river'},size:2,spec:['port','teawk','wharf','fishery','temple']},
 jingdezhen:{plan:'lane',north:0,tea:1,land:{a:'mountain',b:'river',inland:1},size:0.6,spec:['kiln','kiln','tilekiln','woodcut']},
 wuzhen:{plan:'lane',north:0,land:{a:'river',b:'fertile'},size:0.6,spec:['silk','worm','mulberry','wharf']},
 longquan:{plan:'lane',north:0,tea:1,land:{a:'mountain',b:'forest',inland:1},size:0.5,spec:['kiln','woodcut']},
 jianyang:{plan:'lane',north:0,tea:1,land:{a:'forest',b:'river',inland:1},size:0.5,spec:['papermill','printer']},
 shexian:{plan:'lane',north:0,tea:1,land:{a:'mountain',b:'forest',inland:1},size:0.5,spec:['teawk','woodcut']},
 reedbank:{plan:'lane',north:1,land:{a:'river',b:'pasture',inland:1},size:0.2,spec:['fishery']},
 pineridge:{plan:'lane',north:0,land:{a:'forest',b:'mountain',inland:1},size:0.2,spec:['woodcut','hunter']},
 saltmarsh:{plan:'lane',north:0,land:{a:'river',b:'pasture'},size:0.2,spec:['saltw']},
 teacliff:{plan:'lane',north:0,tea:1,land:{a:'mountain',b:'forest',inland:1},size:0.2,spec:['teawk']},
 chengdu:{plan:'grid',gap:6,north:0,tea:1,teahouses:3,land:{a:'fertile',b:'river',inland:1},size:3,spec:['silk','worm','exchange','teahouse','academy','saltw','brew']}};
const BOX={1:[17,9,35,20],2:[14,6,38,22],3:[13,4,39,24]};

// v1.26 (Alvin: "once I own the villages, they stop being randomly generated when entered"): every town is laid out
// from its own seed, so it looks the same on every visit; towns you own are also kept in the save (state.js ser)
function seeded(id){let h=2166136261;for(const c of 'city|'+id)h=Math.imul(h^c.charCodeAt(0),16777619);let a=h>>>0;
 return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function genCity(id){const R=Math.random;Math.random=seeded(id);try{return genCity0(id)}finally{Math.random=R}}
function genCity0(id){const P=CITIES[id];const keep={town:S.town,people:S.people,coin:S.coin,crew:S.crew,got:S.got,made:S.made,zones:S.zones};
 try{S.zones={1:1,2:1};S.people={};S._gen=1;newTown(P.land);delete S._gen;S.coin=1e6;S.town.city0=id;build(P);
  S.town.salt=7777+Object.keys(CITIES).indexOf(id)*1013;S.town.city=id;S.people={};residents(blds().filter(b=>b.k=='house'));
  return{town:S.town,people:S.people,v:CITY_V}}
 finally{delete S._gen;S.town=keep.town;S.people=keep.people;S.coin=keep.coin;S.crew=keep.crew;S.got=keep.got;S.made=keep.made;S.zones=keep.zones}}

// v0.95: frontier towns and the cities of the Xia, Liao and Jin can be walked into
for(const id of['lanzhou','xining','yanan','daizhou','xiongzhou'])CITIES[id]={plan:'frontier',north:1,land:{a:'pasture',b:id=='xining'||id=='lanzhou'?'river':'mountain',inland:1},size:1,spec:['garrison','ranch','market','escort','temple']};
for(const e of ECITIES)CITIES[e.id]={plan:e.str>380?'grid':'frontier',gap:6,north:1,foreign:e.st=='xia'?'xia':'north',land:{a:'pasture',b:e.st=='xia'?'mountain':'river',inland:1},size:e.str>380?2:1,spec:['garrison','ranch','ranch','market','temple',e.salt?'saltw':'escort']};
export const CITY_V=8;
const LANDJOBS={fertile:['mulberry','paddy'],river:['fishery','clay'],forest:['woodcut','hunter','saw'],mountain:['quarry','mine'],pasture:['ranch','ranch']};
function build(P){const id=S.town.city0;const[x0,y0,x1,y1]=P.plan=='river'?[8,10,42,19]:P.plan=='frontier'?[12,5,40,23]:P.plan=='port'?[11,5,39,20]:(BOX[P.size]||BOX[1]);const cx=26,cy=14;
 const h=[...(id||'x')].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;const rr=(n)=>((h>>>(n%24))+n*2654435761>>>0)%1000/1000;
 const road=(a,b,c,d)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){const t=at(x,y);if(!t||t.t=='S'||t.bi>=0)continue;if(t.t=='C'||t.t=='R'){t.stoneBr=1}if(t.t=='F'||t.t=='H'||t.t=='K'){t.t='G'}t.road=1}};
 const dig=(a,b,c,d)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){const t=at(x,y);if(!t||t.bi>=0||t.t=='S')continue;t.road=0;t.t='C';t.wild=0}};
 const lake=(a,b,c,d)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){const t=at(x,y);if(!t||t.bi>=0)continue;const ex=(x-(a+c)/2)/((c-a)/2+.5),ey=(y-(b+d)/2)/((d-b)/2+.5);if(ex*ex+ey*ey<=1){t.t='R';t.road=0}}};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)at(x,y).wild=0;
 // v1.04: 'Needs dry ground' used to slip through, so homes were built over the canals
 const put=(k,x,y)=>{if(CAPX.blocks(k,x,y))return null;const e=why(k,x,y);if(e&&!/^Needs (\d+ people|1 stone)/.test(e))return null;S.coin=1e6;return add(k,x,y,true)};
 const near=(k,px,py,rad=6)=>{for(let r=0;r<=rad;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!=r)continue;const b=put(k,px+dx,py+dy);if(b)return b}return null};
 // ---- the street plan, by the kind of city ----
 const homesAt=[];// rectangles where houses may go, with a density step
 if(P.plan=='grid'){const g=P.gap||6;road(x0,y0,x1,y0);road(x0,y1,x1,y1);road(x0,y0,x0,y1);road(x1,y0,x1,y1);
  for(let y=y0+g;y<y1-2;y+=g)road(x0,y,x1,y);for(let x=x0+g;x<x1-2;x+=g)road(x,y0,x,y1);road(cx,0,cx,H-1);road(8,cy,42,cy);
  if(P.bridge){dig(x0-2,cy+4,x1+2,cy+4)}// the Bian canal runs through Kaifeng under its arched bridges
  homesAt.push([x0,y0,x1,y1,1])}
 else if(P.plan=='canal'){if(P.lake=='west')lake(1,3,10,19);
  const g=5;road(x0,y0,x1,y0);road(x0,y0,x0,y1);road(x1,y0,x1,y1);for(let y=y0+g;y<y1;y+=g)dig(x0+1,y,x1-1,y);for(let y=y0+g;y<y1;y+=g)road(x0,y-1,x1,y-1);
  for(let x=x0+8;x<x1-2;x+=9)road(x,y0,x,y1);road(cx,0,cx,H-1);homesAt.push([x0,y0,x1,y1,1])}
 else if(P.plan=='river'){road(4,cy,46,cy);road(4,cy+1,46,cy+1);for(let x=x0+4;x<x1;x+=5+Math.floor(rr(x)*3)){road(x,cy-4,x,cy-1);road(x,cy+2,x,cy+5)}road(cx,0,cx,H-1);
  homesAt.push([x0,cy-4,x1,cy-1,1],[x0,cy+2,x1,cy+5,1])}
 else if(P.plan=='port'){road(cx,0,cx,H-1);road(cx-1,cy,cx-1,H-1);for(let k=0;k<4;k++){const y=y0+3+k*4;road(x0+k*2,y,x1-k*2,y)}road(x0,y1,x1,y1);
  for(const x of[x0+4,x1-4])road(x,y0,x,y1);homesAt.push([x0,y0,x1,y1-3,1],[x0+2,y1-2,x1-2,y1+1,2])}
 else if(P.plan=='hill'){for(let k=0;k*5+y0<y1;k++){const y=y0+k*5,o=(k%2)*3;road(x0+o,y,x1-3+o,y);road(x0+o+4,y,x0+o+4,Math.min(y1,y+5));road(x1-6+o,y,x1-6+o,Math.min(y1,y+5))}road(cx,0,cx,H-1);homesAt.push([x0,y0,x1,y1,2])}
 else if(P.plan=='lane'){const half=Math.round(4+P.size*14);road(cx-half,cy,cx+half,cy);road(cx,cy-3,cx,H-1);homesAt.push([cx-half,cy-3,cx+half,cy-1,P.size<.3?4:3],[cx-half,cy+1,cx+half,cy+3,P.size<.3?4:3])}
 else if(P.plan=='frontier'){road(x0,y0,x1,y0);road(x0,y1,x1,y1);road(x0,y0,x0,y1);road(x1,y0,x1,y1);road(cx,0,cx,H-1);road(6,cy,44,cy);
  homesAt.push([x0,y0,cx-6,y1,1],[cx+6,y0,x1,y1,1])}// a wide drill ground stays open at the centre
 CAPX.pre(id,{cx,cy,road,near});// v1.34: Kaifeng's palace gate and Imperial Way
 // ---- the heart: each city's own landmarks first ----
 if(P.size>=.5)near('market',cx-3,cy+2);if(P.size>1&&P.plan!='frontier')near('market',cx+3,cy+6);
 if(P.plan=='frontier'){near('garrison',cx-2,cy-3,3);near('garrison',cx+2,cy+3,3);near('escort',cx+7,cy-6);near('yard',cx-8,cy+5)}
 if(P.plan=='port'){for(let i=0;i<3;i++)near(i?'warehouse':'port',cx-8+i*8,y1-2,6);if(P.foreign)near('temple',cx+9,y1-5,4)}
 if(P.stores)for(let i=0;i<2;i++)near('warehouse',cx-9+i*18,cy+3,5);
 if(P.size>=.5)for(let i=0;i<(P.teahouses||1);i++)near('teahouse',cx+8-i*14,cy+2-i*4);if(P.plan!='frontier'&&P.size>=.5)near('temple',cx+3,cy-4);
 const spots=[[cx-10,cy-8],[cx+10,cy-8],[cx-10,cy+7],[cx+10,cy+7],[cx-4,cy-8],[cx+6,cy-9],[cx-13,cy],[cx+13,cy],[cx,cy+8]];
 const sh=Math.floor(rr(3)*spots.length);P.spec.forEach((k,i)=>{const[sx,sy]=spots[(i+sh)%spots.length];near(k,sx,sy,8)});
 // ---- the trades out at the edges come from the land itself ----
 const edge=[...(LANDJOBS[P.land.a]||[]),...(LANDJOBS[P.land.b]||[]).slice(0,1),'well','yard','saw','tilekiln'].slice(0,Math.round(P.size<1?1+P.size*3:4+P.size*2));
 const ring=[[6,9],[8,17],[4,22],[42,9],[40,18],[44,24],[18,25],[34,25],[6,28],[40,29]];edge.forEach((k,i)=>{if(k=='paddy')return;const[x,y]=ring[(i+sh)%ring.length];near(k,x,y,5)});
 // fields: rice paddies in the wet south, none on the northern plain; tea on the hills of tea country; pasture up north
 if(!P.north&&(P.land.a=='fertile'||P.land.a=='river'||P.land.b=='fertile'))for(let x=1;x<46;x+=2)for(const y of[22,23,26,27,28,30]){if(!why('paddy',x,y)&&rr(x*3+y)<(P.size<1?.25+P.size*.4:.8))put('paddy',x,y)}
 if(P.north)for(const[x,y]of[[4,26],[10,28],[36,27],[42,29]])near('ranch',x,y,4);
 if(P.tea||P.land.a=='mountain')for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c.t=='H'&&c.bi<0&&!c.road&&((x*7+y*3+h)%(P.tea?3:9)==0))put('tea',x,y)}
 if(P.garden)for(const[x,y]of[[x0+2,y0+2],[x1-4,y0+2]])near('mulberry',x,y,3);
 // ---- homes fill the wards, each city at its own density ----
 const step=P.size<1?3:P.size==1?2:1;for(const[a,b,c,d,st]of homesAt)for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){if((x+y)%Math.max(step,st))continue;
  if(P.ruin&&x>cx-6&&x<cx+6&&y<cy-2)continue;// Chang'an's old Tang palace wards lie empty
  put('house',x,y)}
 for(const b of blds()){if(b.k!='house')continue;const d=Math.max(Math.abs(b.x-cx)/(x1-x0),Math.abs(b.y-cy)/(y1-y0));const r=(b.x*13+b.y*7+h)%10;
  b.l=P.size==3?(d<.3||r<5?3:2):P.size==2?(d<.22||r<3?3:r<8?2:1):P.size<1?(P.size>=.5&&r<2?2:1):(r<3?2:1);if(P.plan=='port'&&b.y>=y1-2)b.l=Math.max(1,b.l-1);b.p=CAP[b.l];b.fed=true}
 // ---- stores and stalls hold what the city is known for ----
 const tw=TOWNS.find(t=>t.id==id),pro=tw&&tw.pro||[];
 const wl=P.size<.3?.2:P.size<1?.45:P.size==1?.7:P.size==2?1:1.5;
 for(const b of blds()){if(B[b.k].kind=='store'){for(const g of['rice','logs','planks','tiles','stone','fish','tea','salt','silk','wine','porcelain']){if(rr(g.length*7+g.charCodeAt(0))>wl+.2)continue;b.st[g]=Math.min(12,(b.st[g]||0)+Math.max(1,Math.round((P.north&&g=='rice'?3:6)*wl)))}for(const g of pro)b.st[g]=Math.min(40,(b.st[g]||0)+Math.round(20*wl))}
  if(b.k=='market'){b.st={rice:P.north?8:30,fish:P.plan=='port'||P.plan=='river'?30:8,tea:P.tea?30:10,salt:12,wine:12};for(const g in b.st)b.st[g]=Math.round(b.st[g]*wl*(.6+rr(g.charCodeAt(1))*.8));for(const g of pro)b.st[g]=Math.round(40*wl)}}
 CAPX.dress(id,{cx,cy,road,put})}
