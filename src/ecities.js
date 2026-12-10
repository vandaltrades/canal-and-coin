// ecities.js: cities of the Western Xia, the Liao and the Jin (1120), placed by longitude and latitude.
// Kept apart from war.js so the realm generator can lay roads to them without an import cycle.
import * as GEO from './geo.js';
// jinAt: the month (year*12+month) the Jin take a Liao city. Liao cities fall 1122-23, Liaodong and the Supreme Capital are Jin already.
const J=(y,m)=>y*12+m;
export const ECITIES=[
 {id:'xingqing',n:'Xingqing',st:'xia',lon:106.27,lat:38.47,str:520,wall:1.5,loot:6000,inc:220,horses:4,d:'Capital of the Western Xia under the Helan mountains. Palaces, pagodas and the Tangut court.'},
 {id:'lingzhou',n:'Lingzhou',st:'xia',lon:106.35,lat:37.7,str:300,wall:1.3,loot:2800,inc:120,horses:3,d:'Old Tang frontier city on the Yellow River loop, granary of the Xia.'},
 {id:'xiazhou',n:'Xiazhou',st:'xia',lon:108.85,lat:37.99,str:220,wall:1.45,loot:2000,inc:90,horses:3,d:'Tongwan, the white city of rammed earth so hard an awl cannot pierce it. Cradle of the Tangut clans.'},
 {id:'yanzhou',n:'Yanzhou',st:'xia',lon:107.4,lat:37.4,str:150,wall:1.2,loot:1300,inc:70,horses:2,salt:4,d:'Salt-lake town on the steppe edge. Blue salt and herds of horses.'},
 {id:'liangzhou',n:'Liangzhou',st:'xia',lon:102.64,lat:37.93,str:260,wall:1.3,loot:2400,inc:110,horses:4,d:'Xiliang, the Xia Western Capital at the head of the Hexi corridor. Caravans from the west unload here.'},
 {id:'ganzhou',n:'Ganzhou',st:'xia',lon:100.45,lat:38.93,str:200,wall:1.25,loot:1900,inc:90,horses:4,d:'Uyghur city of the corridor, taken by the Xia. Its great sleeping Buddha is newly built.'},
 {id:'jiuquan',n:'Suzhou of Jiuquan',st:'xia',lon:98.5,lat:39.73,str:170,wall:1.2,loot:1500,inc:80,horses:3,d:'The last city before the Jade Gate and the desert road to Dunhuang.'},
 {id:'heishui',n:'Heishui',st:'xia',lon:101.05,lat:41.75,str:120,wall:1.15,loot:1100,inc:50,horses:3,d:'Black Water city on the Ejin river, a desert garrison guarding the road north to the steppe.'},
 {id:'yanjing',n:'Yanjing',st:'north',jinAt:J(1123,0),lon:116.4,lat:39.9,str:480,wall:1.5,loot:7000,inc:260,horses:3,d:'The Southern Capital, chief of the Sixteen Prefectures lost to the north two hundred years ago.'},
 {id:'yizhou',n:'Yizhou',st:'north',jinAt:J(1123,0),lon:115.5,lat:39.35,str:160,wall:1.25,loot:1400,inc:70,horses:2,d:'A border prefecture under the Taihang foothills.'},
 {id:'yingzhou',n:'Yingzhou',st:'north',jinAt:J(1122,3),lon:113.2,lat:39.56,str:180,wall:1.3,loot:1500,inc:70,horses:3,d:'Its wooden pagoda is the tallest in the north. Horse country.'},
 {id:'shuozhou',n:'Shuozhou',st:'north',jinAt:J(1122,3),lon:112.43,lat:39.33,str:200,wall:1.3,loot:1700,inc:80,horses:4,d:'Frontier fortress in the Sanggan valley where the steppe herds come down to graze.'},
 {id:'xijing',n:'Datong',st:'north',jinAt:J(1122,2),lon:113.3,lat:40.08,str:380,wall:1.45,loot:4200,inc:170,horses:4,d:'Xijing, the Liao Western Capital, with the Huayan monastery and the cave temples of Yungang nearby.'},
 {id:'pingzhou',n:'Pingzhou',st:'north',jinAt:J(1123,4),lon:118.9,lat:39.95,str:170,wall:1.25,loot:1400,inc:70,horses:2,d:'Coastal prefecture under the Yan mountains, held by a Liao general who changes sides as the wind blows.'},
 {id:'zhongjing',n:'Dading',st:'north',jinAt:J(1122,0),lon:119.2,lat:41.6,str:420,wall:1.4,loot:4800,inc:180,horses:5,d:'Zhongjing, the Liao Central Capital, where Song envoys were received in a hall of felt and gold.'},
 {id:'jinzhou',n:'Jinzhou',st:'north',jinAt:J(1122,1),lon:121.12,lat:41.1,str:180,wall:1.2,loot:1500,inc:70,horses:4,d:'Liao town on the Liaoxi corridor, the road the Jin will ride south.'},
 {id:'shangjing',n:'Linhuang',st:'north',jinAt:J(1120,4),lon:119.38,lat:43.95,str:360,wall:1.35,loot:4000,inc:150,horses:6,d:'Shangjing, the Liao Supreme Capital. Aguda took it this year and his Jurchen now hold its walls.'},
 {id:'dongjing',n:'Liaoyang',st:'north',jinAt:J(1116,4),lon:122.8,lat:41.27,str:400,wall:1.35,loot:3800,inc:160,horses:6,d:'Dongjing, the Eastern Capital, the first great city to fall to the Jin. Jurchen and Bohai garrisons drill here.'},
 {id:'xianzhou',n:'Xianzhou',st:'north',jinAt:J(1121,0),lon:121.75,lat:42.0,str:150,wall:1.15,loot:1100,inc:60,horses:5,d:'A Liao horse-breeding town on the Yiwulu hills, the Jin outriders already camp nearby.'}];
for(const e of ECITIES){const[x,y]=GEO.P(e.lon,e.lat);e.x=Math.max(0,Math.min(GEO.RW-2,Math.floor(x)));e.y=Math.max(0,Math.min(GEO.RH-2,Math.floor(y)))}
