
// Endpoints in tile coordinates, ordered like the saved pedestrian routes.
export const lanes={
 kaifeng:[[17,12,20,12],[32,12,35,12],[17,16,19,16],[32,16,35,16],[25,16,25,21],[21,13,23,13],[29,13,31,13]],
 yanjing:[[22,6,29,6],[16,13,19,13],[24,17,24,12]],
 dongjing:[[23,10,23,16],[16,10,19,10]]
};
// [sprite, left tile, bottom tile, width, depth, name, room, stock,
//  optional door column, optional approach row]. Footprints use the town grid.
export const streets={
 kaifeng:[
 ['%kaifeng_palace_wing',19,7,5,3,'Western watchtower',3,'paper'],
 ['%kaifeng_palace_gate',24,7,5,3,'Imperial Court',-1,''],
 ['%kaifeng_palace_wing',29,7,5,3,'Eastern watchtower',3,'books'],
 ['@bd1',16,11,5,2,'Willow Tea House',1,'tea'],
 ['%kaifeng_silk_shop',16,15,5,2,'Brocade Hall',0,'silk'],
 ['%kaifeng_silk_shop',32,11,5,2,'East Balcony Inn',1,'wine'],
 ['@bd10',32,15,5,2,'Steamer Kitchen',1,'buns'],
 ['@bd10',21,11,2,1,'Porcelain House',2,'porcelain',22],
 ['@bd1',22,15,2,1,'West Awning',0,'cocoon',23],
 ['@bd1',30,11,2,1,'Stationer',3,'paper',30],
 ['@bd10',29,15,2,1,'Tea Merchant',1,'tea',30]],
 yanjing:[
 ['%liao_brick_gate',24,4,5,2,'Northern Gate',3,'rice'],
 ['Lh2',16,5,2,1,'Western guard post',3,'rice',17,6],
 ['Lh2',33,5,2,1,'Eastern guard post',3,'logs',34,6],
 ['%liao_tile_hall',18,8,5,2,'Temple Library',0,'books'],
 ['Lh2',15,8,2,1,'Upper monastery',0,'paper'],
 ['%liao_pagoda',16,12,3,2,'Pagoda',0,'tea'],
 ['%liao_tile_hall',15,17,5,2,'West cloister',0,'herbs'],
 ['Lh2',21,15,2,1,'Incense Hall',0,'arom'],
 ['lo_court',23,10,6,3,'Liao Court',-1,'',26],
 ['%liao_yurt',32,9,4,2,'Northern tent',1,'silk'],
 ['Lh1',29,8,2,1,'West tent',1,'wine'],
 ['Lh1',36,9,2,1,'East tent',1,'stock'],
 ['Lh2',30,13,2,1,'Saddle maker',2,'hide',30],
 ['%liao_yurt',33,13,4,2,'Carpet market',2,'silk'],
 ['lo_loom',35,18,2,1,'Weaver',2,'mulb'],
 ['%liao_yurt',33,16,4,2,'South tent',1,'tea']],
 dongjing:[
 ['%jin_great_hall',23,7,5,2,'Great Court',-1,''],
 ['%jin_smithy',15,8,5,2,'Forge',0,'iron'],
 ['Jh2',20,7,2,1,'Wood store',1,'logs'],
 ['JH3',29,8,3,2,'Fur merchant',1,'hide',31],
 ['Jh2',36,11,2,1,'River trader',1,'tea'],
 ['Jh2',31,14,2,1,'Drying shed',1,'game'],
 ['%jin_pit_house',14,13,4,2,'West dwelling',2,'rice'],
 ['%jin_pit_house',18,16,4,2,'South dwelling',2,'wine'],
 ['%jin_palisade_gate',24,19,4,1,'Palisade guardhouse',3,'logs',25,18]]
};
// Additional city lots use the same door and venue records as the original streets.
// The rear court is reached through the two side passages beside the front halls.
const blocks={
 kaifeng:[
  [17,3,5,2,'Hanlin Academy',3,'books'],[23,3,7,2,'Hall of State',3,'paper'],[31,3,5,2,'Imperial Secretariat',3,'silk'],
  [17,6,1,2,'West Drum Tower',3,'paper'],[35,6,1,2,'East Bell Tower',3,'paper'],
  [17,20,3,2,'Bian Tea Exchange',1,'tea'],[20,20,3,2,'Brocade Exchange',0,'silk'],
  [30,20,3,2,'Barge Office',3,'paper'],[33,20,3,2,'River Inn',1,'wine']
 ],
 yanjing:[
  [18,2,4,2,'Sutra Repository',0,'books'],[22,2,3,2,'Temple Scriptorium',0,'paper',22],
  [29,2,4,2,'Horse Office',3,'hide'],[33,2,4,2,'North Granary',3,'rice'],
  [18,5,4,1,'Pilgrim Hostel',1,'tea',18,6],[30,5,3,1,'Caravanserai',1,'wine',31,6],
  [19,12,2,2,'Reliquary',0,'arom'],[29,11,3,2,'Weavers Guild',2,'silk',29,12],
  [20,17,3,2,'Brocade Market',2,'silk'],[30,17,3,2,'Hide Exchange',2,'hide']
 ],
 dongjing:[
  [15,4,4,2,'Western Arsenal',3,'iron'],[19,4,4,2,'Pine Lodge',1,'wine'],
  [24,4,4,2,'Chancellery',3,'paper'],[28,4,4,2,'Eastern Guard Hall',3,'logs'],
  [35,4,3,2,'River Watch',3,'rice'],[36,8,2,2,'Fish Exchange',1,'fish'],
  [18,13,3,2,'Leather Hall',1,'hide'],[15,16,3,2,'Timber Office',3,'logs'],
  [29,17,3,2,'Hunters Inn',1,'game'],[36,16,2,2,'Boatmen’s Lodge',1,'fish'],
  [15,11,2,2,'Foundry Office',3,'iron'],[30,12,2,2,'Fur Exchange',1,'hide']
 ]
};
for(const [city,lots] of Object.entries(blocks))for(const lot of lots)
 streets[city].push(['@bd1',...lot]);
