// city.js: every town on the realm map is a real place you can walk into. Each city is generated once
// from its own profile (land, size, trades), stored in S.xt[id] and swapped in while you visit.
import {S} from './state.js';
import {B,CAP} from './data.js';
import {newTown,at,why,add,blds,W,H} from './town.js';
import {residents} from './villagers.js';

// size: 1 market town, 2 prefectural city, 3 great city. spec: the trades the city is known for.
export const CITIES={
 linan:{land:{a:'fertile',b:'river'},size:3,spec:['silk','worm','kiln','teahouse','academy','exchange','wharf']},
 kaifeng:{land:{a:'fertile',b:'river',inland:1},size:3,spec:['academy','exchange','temple','teahouse','brew','garrison','escort','market'],capital:1},
 suzhou:{land:{a:'river',b:'fertile'},size:2,spec:['silk','worm','mulberry','teahouse','wharf']},
 yangzhou:{land:{a:'river',b:'fertile'},size:2,spec:['saltw','warehouse','garrison','escort','wharf']},
 jiankang:{land:{a:'mountain',b:'river'},size:2,spec:['garrison','academy','temple','quarry','mine']},
 mingzhou:{land:{a:'river',b:'pasture'},size:2,spec:['port','wharf','fishery','saltw','exchange']},
 quanzhou:{land:{a:'mountain',b:'river'},size:3,spec:['port','wharf','kiln','exchange','teawk','temple']},
 changan:{land:{a:'pasture',b:'mountain',inland:1},size:2,spec:['garrison','ranch','temple','academy','mine','escort']},
 luoyang:{land:{a:'fertile',b:'mountain',inland:1},size:2,spec:['academy','temple','brew','kiln','teahouse']},
 daming:{land:{a:'pasture',b:'river',inland:1},size:2,spec:['garrison','ranch','escort','saltw','market']},
 jiangling:{land:{a:'river',b:'fertile',inland:1},size:1,spec:['fishery','wharf','garrison','warehouse']},
 tanzhou:{land:{a:'river',b:'forest',inland:1},size:1,spec:['academy','teawk','fishery','hunter']},
 hongzhou:{land:{a:'river',b:'mountain',inland:1},size:1,spec:['kiln','teawk','temple','wharf']},
 fuzhou:{land:{a:'forest',b:'river'},size:2,spec:['port','teawk','wharf','fishery','temple']},
 chengdu:{land:{a:'fertile',b:'river',inland:1},size:3,spec:['silk','worm','exchange','teahouse','academy','saltw','brew']}};
const BOX={1:[17,9,35,20],2:[14,6,38,22],3:[13,4,39,24]};

export function genCity(id){const P=CITIES[id];const keep={town:S.town,people:S.people,coin:S.coin,crew:S.crew,got:S.got,made:S.made,zones:S.zones};
 try{S.zones={1:1,2:1};S.people={};newTown(P.land);S.coin=1e6;build(P);
  S.town.salt=7777+Object.keys(CITIES).indexOf(id)*1013;S.town.city=id;S.people={};residents(blds().filter(b=>b.k=='house'));
  return{town:S.town,people:S.people}}
 finally{S.town=keep.town;S.people=keep.people;S.coin=keep.coin;S.crew=keep.crew;S.got=keep.got;S.made=keep.made;S.zones=keep.zones}}

function build(P){const[x0,y0,x1,y1]=BOX[P.size],cx=26,cy=14;
 const road=(a,b,c,d)=>{for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){const t=at(x,y);if(!t||t.t=='S'||t.bi>=0)continue;if(t.t=='F'||t.t=='H'||t.t=='K'){t.t='G'}t.road=1}};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)at(x,y).wild=0;
 // street grid: ring roads round the box plus cross streets every 5 tiles
 road(x0,y0,x1,y0);road(x0,y1,x1,y1);road(x0,y0,x0,y1);road(x1,y0,x1,y1);for(let y=y0+7;y<y1-2;y+=7)road(x0,y,x1,y);for(let x=x0+7;x<x1-2;x+=7)road(x,y0,x,y1);road(cx,0,cx,H-1);road(8,cy,42,cy);
 const put=(k,x,y)=>{const e=why(k,x,y);if(e&&!e.startsWith('Needs'))return null;S.coin=1e6;return add(k,x,y,true)};
 const near=(k,px,py,rad=6)=>{for(let r=0;r<=rad;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!=r)continue;const b=put(k,px+dx,py+dy);if(b)return b}return null};
 // the heart: markets and the city's signature trades close to the crossroads
 near('market',cx-3,cy+2);if(P.size>1)near('market',cx+3,cy+6);near('temple',cx+3,cy-4);near('teahouse',cx+8,cy+2);
 const spots=[[cx-10,cy-8],[cx+10,cy-8],[cx-10,cy+7],[cx+10,cy+7],[cx-4,cy-8],[cx+6,cy-9],[cx-13,cy],[cx+13,cy],[cx,cy+8]];
 P.spec.forEach((k,i)=>{const[sx,sy]=spots[i%spots.length];near(k,sx,sy,8)});
 // the usual trades of any town, out at the edges
 for(const[k,x,y]of[['saw',8,9],['tilekiln',9,16],['woodcut',4,20],['quarry',3,8],['clay',14,24],['well',24,21],['well',30,12],['yard',17,21],['brew',22,21],['fishery',19,25],['hunter',4,30],['ranch',30,30],['mulberry',38,12]].slice(0,6+P.size*3))near(k,x,y,4);
 for(let x=1;x<40;x+=2)for(const y of[21,22,26,27,28]){if(!why('paddy',x,y))put('paddy',x,y)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c.t=='H'&&c.bi<0&&!c.road&&((x*7+y*3)%4==0))put('tea',x,y)}
 // homes fill the streets: denser and grander the bigger the city
 const step=P.size==1?2:1;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if((x+y)%step)continue;put('house',x,y)}
 for(const b of blds()){if(b.k!='house')continue;const d=Math.max(Math.abs(b.x-cx)/(x1-x0),Math.abs(b.y-cy)/(y1-y0));const r=(b.x*13+b.y*7)%10;
  b.l=P.size==3?(d<.3||r<5?3:2):P.size==2?(d<.22||r<3?3:r<8?2:1):(r<3?2:1);b.p=CAP[b.l];b.fed=true}
 for(const b of blds()){if(B[b.k].kind=='store'){for(const g of['rice','logs','planks','tiles','stone','fish','tea','salt','silk','wine','porcelain'])b.st[g]=Math.min(12,(b.st[g]||0)+10)}if(b.k=='market')b.st={rice:30,fish:20,tea:15,salt:15,silk:12,wine:12}}}
