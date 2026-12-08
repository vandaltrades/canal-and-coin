// showcase.js: a prosperous Qingshui, some years in, to show what a thriving Song river town can become.
import {S} from './state.js';
import {B,CAP,GOODS} from './data.js';
import {newGame} from './game.js';
import {at,why,add,blds,isW,W,H} from './town.js';
import {residents} from './villagers.js';

export function showcase(){newGame('fu',{a:'fertile',b:'river'},true);
 S.coin=1e6;S.y=1123;S.m=7;S.rank=3;S.happy=82;S.rep.people=78;S.rep.merch=70;S.rep.court=62;S.traded=14000;S.party.yamen=40;S.party.biaoju=20;S.party.bjT=12;
 const road=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=at(x,y);if(!c||c.t=='S'||c.bi>=0)continue;if(c.t=='F'||c.t=='H'||c.t=='K'){c.t='G';c.wild=0}c.road=1}};
 // clear the wilds: tigers and bandits long gone
 S.zones[1]=S.zones[2]=1;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);c.wild=0}
 // a street grid around the old crossroads
 road(13,9,38,9);road(13,19,38,19);road(20,5,20,24);road(32,5,32,24);road(13,5,13,23);road(26,0,26,35);road(14,23,38,23);road(10,14,40,14);
 const put=(k,x,y)=>{const e=why(k,x,y);if(e&&!e.startsWith('Needs'))return null;S.coin=1e6;const b=add(k,x,y,true);return b};
 const near=(k,cx,cy,rad=6)=>{for(let r=0;r<=rad;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!=r)continue;const b=put(k,cx+dx,cy+dy);if(b)return b}return null};
 // the heart: market square, temple, academy, exchange
 near('market',23,16);near('market',29,20);near('temple',29,10);near('academy',16,6,4);near('exchange',22,7);near('teahouse',34,16);near('warehouse',34,10);near('escort',35,20);near('garrison',16,20);
 // workshops and producers on the edges
 for(const[k,x,y]of[['saw',8,9],['tilekiln',9,16],['kiln',4,13],['silk',36,6],['worm',38,7],['teawk',7,4],['brew',22,21],['woodcut',4,20],['quarry',3,8],['clay',14,24],['well',24,21],['well',30,12],['yard',17,21],['yard',36,24],['fishery',19,25],['ranch',30,30],['hunter',4,30],['mulberry',38,12],['mulberry',38,4],['saltw',40,17],['wharf',27,24],['port',39,27],['woodcut',36,33]])near(k,x,y,4);
 // paddies along the river and the canal, tea on the hills
 for(let x=1;x<40;x+=2)for(const y of[21,22,26,27,28]){if(why('paddy',x,y))continue;put('paddy',x,y)}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=at(x,y);if(c.t=='H'&&c.bi<0&&!c.road&&((x*7+y*3)%4==0))put('tea',x,y)}
 // houses everywhere else along the streets
 for(let y=4;y<24;y++)for(let x=14;x<40;x++){if((x+y)%2)continue;const b=put('house',x,y);if(b)b._new=1}
 for(const b of blds()){if(b.k!='house')continue;const cx=b.x,cy=b.y;const central=Math.abs(cx-26)<9&&Math.abs(cy-14)<7;b.l=central?3:(cx+cy)%3?2:3;b.p=CAP[b.l];b.fed=true}
 // well-stocked stores and markets
 for(const b of blds()){if(B[b.k].kind=='store'){for(const g of['rice','logs','planks','tiles','stone','fish','tea','salt','silk','wine','porcelain'])b.st[g]=Math.min(12,(b.st[g]||0)+10)}if(b.k=='market')b.st={rice:30,fish:20,tea:15,salt:15,silk:12,wine:12}}
 for(const b of blds())if(B[b.k].out&&B[b.k].kind!='store')b.out=2;
 S.got={logs:300,stone:150,clay:120,tiles:90,fish:80,game:20,stock:20,rice:400};S.made={};for(const g of GOODS)S.made[g]=1;
 S.crew=4;S.people={};residents(blds().filter(b=>b.k=='house'));
 S.coin=24000;S.log=['A prosperous Qingshui, three years on. Explore freely; this is a showcase, so feel free to build.'];S.showcase=1;S.hero.x=26;S.hero.y=15;S.hero.mode='town'}
