import kaifengWard from './capart/kaifeng-ward.webp';
import yanjingWard from './capart/yanjing-ward.webp';
import dongjingWard from './capart/dongjing-ward.webp';
import realmWard from './capart/realm-ward.webp';
import song from './capart/kaifeng-shops.webp';
import liao from './capart/yanjing-shops.webp';
import jin from './capart/dongjing-shops.webp';
import details from './capart/capital-details.webp';

// Each frame is an isolated, transparent architectural sprite. The bounds
// include the eaves but stop at the sill. No ground is stored in the atlas.
const sheets={kaifengWard,yanjingWard,dongjingWard,realmWard,kaifeng:song,yanjing:liao,dongjing:jin,details};
const frames={
 kaifengWard:[[28,142,406,399],[444,80,810,399],[814,94,1235,399],[27,463,391,782],[433,462,811,786],[839,480,1221,779],[26,863,401,1180],[432,859,805,1185],[838,862,1224,1181]],
 yanjingWard:[[10,87,408,394],[439,38,806,390],[815,43,1246,392],[28,478,397,779],[420,438,821,783],[830,491,1234,779],[19,880,403,1208],[434,871,815,1210],[825,874,1227,1208]],
 dongjingWard:[[23,78,398,374],[426,81,804,374],[819,36,1246,396],[5,439,421,792],[424,433,810,794],[841,467,1233,780],[22,852,409,1210],[438,865,810,1210],[830,863,1245,1209]],
 realmWard:[[20,64,390,354],[410,70,809,359],[828,58,1236,382],[15,477,397,793],[403,479,807,803],[811,436,1254,799],[18,836,406,1217],[410,852,816,1217],[830,900,1220,1179]],
 kaifeng:[[1,36,474,413],[487,20,774,414],[806,46,1253,414],
 [20,483,414,789],[425,451,834,804],[852,482,1237,789],
 [8,857,410,1206],[425,876,821,1207],[837,889,1246,1204]],
 yanjing:[[16,54,411,413],[419,62,838,401],[897,3,1196,417],
 [0,471,424,811],[436,466,819,813],[830,465,1253,808],
 [15,889,415,1184],[427,874,817,1176],[835,888,1248,1177]],
 dongjing:[[5,47,428,398],[435,67,822,382],[830,76,1232,374],
 [15,460,409,770],[424,459,825,772],[830,456,1243,776],
 [5,900,410,1161],[412,873,829,1162],[831,867,1238,1161]],
 details:[[30,94,284,262],[374,8,573,298],[690,22,872,291],[942,39,1245,280],
 [15,313,299,614],[410,307,537,616],[644,350,922,599],[948,355,1241,590],
 [49,624,267,937],[315,620,623,935],[719,624,848,937],[943,689,1249,858],
 [7,1010,305,1216],[339,941,601,1241],[627,1012,925,1206],[976,943,1221,1211]]
};
export function preloadArchitecture(sc){
 for(const [key,url] of Object.entries(sheets))sc.load.image('architecture-'+key,url)
}
export function dress(im,id,n,width,height){
 const key='architecture-'+id,tex=im.scene.textures.get(key),frame='piece'+n;
 const [x,y,r,b]=frames[id][n];
 if(!tex.has(frame))tex.add(frame,0,x,y,r-x,b-y);
 im.setTexture(key,frame).setDisplaySize(width,height||Math.round(width*(b-y)/(r-x)));
 return im
}
// [frame, visual width, height, optional shift from footprint centre].
// Dimensions are world pixels; collisions and doors stay on the town grid.
const buildings={
 'Western watchtower':[1,121,153,-16],'Eastern watchtower':[1,121,153,16],
 'Imperial Court':[0,225,180],'Willow Tea House':[2,168,139],
 'East Balcony Inn':[4,159,138],'Brocade Hall':[3,158,118],
 'Steamer Kitchen':[5,157,119],'Porcelain House':[6,75,65],
 'West Awning':[3,76,57],'Stationer':[7,77,65],'Tea Merchant':[8,78,61],
 'Northern Gate':[1,169,124,10],'Western guard post':[1,74,65],'Eastern guard post':[1,74,65],
 'Temple Library':[3,155,119],'Upper monastery':[4,82,74],
 'Pagoda':[2,118,182],'West cloister':[3,171,126],'Incense Hall':[4,85,80],
 'Liao Court':[0,212,165,14],'Northern tent':[5,132,103],'West tent':[5,72,63],
 'East tent':[5,69,59],'Saddle maker':[7,72,61],'Carpet market':[6,138,107],
 'Weaver':[8,84,63],'South tent':[5,125,98],
 'Great Court':[0,236,183],'Forge':[1,157,123],'Wood store':[2,80,64],
 'Fur merchant':[3,119,98],'River trader':[4,90,72],'Drying shed':[5,80,68],
 'West dwelling':[6,147,98],'South dwelling':[7,147,101],'Palisade guardhouse':[8,152,111]
};
export function facade(im,id,name,plot){
 const [n,w,h,shift=0]=buildings[name]??[id==='kaifeng'?2:3,plot.w*32,plot.h*32+47];
 dress(im,id,n,w,h).setX((plot.x+plot.w/2)*32+shift);
}
// Architectural details replacing older drawings in saved towns.
const trim={
 kf_rail:[0,34,21],kf_banner:[5,29,73],'@fl9':[1,37,61],
 '@fl0':[4,87,94],'@fl1':[4,79,90],'@fl7':[3,48,36],
 '%kaifeng_silk':[6,37,33],'%kaifeng_porcelain':[7,38,29],
 'sp_stupaL':[8,46,78],'@fl3':[9,85,93],lo_banner:[10,27,73],
 '@fl5':[13,74,87],'%jin_firewood':[14,41,28],pr_pine30:[13,73,96],pr_pine31:[13,85,103]
};
export function ornament(im,k){
 if(trim[k])dress(im,'details',...trim[k])
}

