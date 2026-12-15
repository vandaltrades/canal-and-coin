import {S} from './state.js';
import {pop,count,addGood,takeGood,totals} from './town.js';
import {RW,RH,P as GP} from './geo.js';
const at=(lon,lat)=>{const[x,y]=GP(lon,lat);return{x:Math.round(x-1),y:Math.round(y-1)}};
// data.js: goods, buildings, paths, towns, encounters
export const UPG={2:{planks:2,tiles:4},3:{planks:3,tiles:6,stone:2}};
export const GOODS=['logs','stone','clay','water','rice','leaves','mulb','cocoon','planks','tiles','tea','silk','porcelain','salt','wine','arom','fish','game','stock','copper','iron','gold','horse','jade','silver','herbs','cart','barge','paper','books','arms','wheat','soy','greens','lotus','pepper','hide','flour','buns','bows','spears','armour'];
export const GN={bows:'Bows',spears:'Spears',armour:'Armour',flour:'Wheat flour',buns:'Steamed buns',hide:'Hides and furs',wheat:'Wheat',soy:'Soybeans',greens:'Greens',lotus:'Lotus root',pepper:'Sichuan pepper',cart:'Carts',barge:'Barges',paper:'Paper',books:'Books',arms:'Weapons',logs:'Logs',stone:'Stone',clay:'Clay',water:'Water',rice:'Rice',leaves:'Tea leaves',mulb:'Mulberry leaves',cocoon:'Cocoons',planks:'Planks',tiles:'Roof tiles',tea:'Tea bricks',silk:'Silk',porcelain:'Porcelain',salt:'Salt',wine:'Rice wine',arom:'Aromatics',fish:'Fish',game:'Game meat',stock:'Livestock',copper:'Copper ore',iron:'Iron ore',gold:'Gold',horse:'Horses',jade:'Raw jade',silver:'Silver ore',herbs:'Mountain herbs'};
// v1.16 (Alvin: "1 logs"): a count with the good's name, singular for one
const ONE={logs:'log',planks:'plank',tiles:'roof tile',bows:'bow',spears:'spear',buns:'steamed bun',hide:'hide',soy:'soybean',cart:'cart',barge:'barge',books:'book',cocoon:'cocoon',tea:'tea brick',horse:'horse',arms:'weapon',herbs:'mountain herb',arom:'load of aromatics',greens:'bunch of greens'};
export const qty=(n,g,cap)=>{let w=(n==1&&ONE[g]?ONE[g]:(GN[g]||g)).toLowerCase();if(cap)w=w[0].toUpperCase()+w.slice(1);return n+' '+w};
export const BASE={bows:18,spears:16,armour:40,flour:9,buns:14,hide:14,wheat:5,soy:5,greens:3,lotus:7,pepper:12,cart:140,barge:260,paper:6,books:30,arms:24,logs:3,stone:4,clay:3,water:1,rice:6,leaves:5,mulb:3,cocoon:10,planks:7,tiles:6,tea:22,silk:45,porcelain:55,salt:16,wine:26,arom:60,fish:4,game:7,stock:20,copper:14,iron:10,gold:90,horse:110,jade:130,silver:70,herbs:55};
export const EXPORTS=['fish','game','hide','stock','copper','iron','gold','rice','tea','silk','porcelain','salt','wine','planks'];
export const MARKETG=['buns','fish','game','rice','tea','salt','silk','wine'];
// kind: road, house, gather (walks out), farm (works on site), make (refines), store, service
export const B={
 mpath:{n:'Mountain path',c:8,mat:{stone:1},d:'Cut steps and a trail through hills or rocky ground so people can cross. Hills and rock cannot be walked until a path is cleared.'},
 road:{n:'Road',c:1,d:'A dirt road: free in your first year, then 1 cash a tile. Across a river or canal it becomes a bridge (15 logs).'},
 bridge:{n:'Bridge',c:0,sz:[1,1],d:'A timber bridge over a river or canal for walkers, porters and carts. Takes 15 logs from your stores per tile.'},
 canal:{n:'Canal',c:12,d:'Dig a waterway. Paddies, clay pits and wharves need water beside them.'},
 house:{n:'House',c:15,mat:{logs:3},sz:[3,3],kind:'house',d:'Home for 8, 16 or 28 people. Needs rice from a market or store within 8 tiles. Grows with tea or salt, then silk, wine and a temple.'},
 woodcut:{sz:[2,2],n:'Woodcutter',c:25,mat:{logs:2},w:2,kind:'gather',out:'logs',rate:5,d:'Woodcutters walk anywhere in town to the nearest tree and fell it. Stumps slowly grow back as saplings, then trees, over about a year.'},
 quarry:{sz:[2,2],n:'Quarry',c:30,mat:{logs:2},w:3,kind:'gather',find:'rock',out:'stone',rate:4,d:'Quarrymen walk to the nearest rocky ground or boulder in town and cut stone there. Must touch a hill or rocky ground.'},
 clay:{sz:[2,2],n:'Clay pit',c:20,mat:{logs:1},w:2,kind:'farm',out:'clay',rate:4,d:'Digs clay. Must touch a river or canal.'},
 well:{n:'Well',c:20,mat:{stone:2},w:1,kind:'farm',out:'water',rate:6,d:'Draws water for the brewery.'},
 paddy:{n:'Rice paddy',c:20,w:2,kind:'farm',out:'rice',rate:3,seas:'rice',d:'Grows rice, ripest in autumn. Must touch a river or canal.'},
 wheat:{n:'Wheat field',c:15,w:1,kind:'farm',out:'wheat',rate:3,seas:'wheat',d:'Winter wheat, cut in early summer. Flour for noodles, dumplings and steamed cakes.'},
 soy:{n:'Soybean field',c:15,w:1,kind:'farm',out:'soy',rate:3,seas:'soy',d:'Soybeans for tofu and sauce. Harvested in autumn.'},
 greens:{n:'Vegetable plot',c:10,w:1,kind:'farm',out:'greens',rate:4,d:'Cabbage, mustard greens and scallions, picked all year.'},
 lotus:{n:'Lotus pond',c:25,w:1,kind:'farm',out:'lotus',rate:2,seas:'lotus',d:'Lotus root dug in late summer and autumn. Must touch a river or canal.'},
 pepper:{n:'Sichuan pepper grove',c:30,w:1,kind:'farm',out:'pepper',rate:2,seas:'pepper',d:'Prickly ash bushes whose husks numb the tongue. Picked in autumn. Grows best on hills.'},
 tea:{n:'Tea terrace',c:25,w:2,kind:'farm',out:'leaves',rate:3,seas:'tea',d:'Tea leaves are picked in spring. Only on hills.'},
 mulberry:{n:'Mulberry grove',c:25,w:1,kind:'farm',out:'mulb',rate:4,d:'Leaves to feed silkworms.'},
 fishery:{sz:[2,2],n:'Fishery',c:20,mat:{logs:2},w:2,kind:'farm',out:'fish',rate:4,d:'Nets and cormorant boats. Must touch a river, canal or the sea. Fish feeds houses when rice runs short.'},
 hunter:{sz:[2,2],n:"Hunter's lodge",c:25,mat:{logs:2},w:1,kind:'gather',find:'woods',out:'game',rate:3,d:'Can stand anywhere. The hunter ventures out to the woods anywhere in town, stalks deer and boar and brings back the kill. Venison feeds houses too.'},
 boatyard:{sz:[2,2],n:'Boatyard',c:90,mat:{logs:4,planks:4},w:3,kind:'make',in:{planks:6,logs:3},out:'barge',rate:.6,d:'Shipwrights build flat canal barges from planks and logs, and can be paid to lay down a seagoing junk. Must touch a river, canal or the sea. Barges and junks carry caravans by water.'},
 smithy:{sz:[2,2],n:'Smithy',c:70,mat:{logs:3,stone:4},w:2,kind:'make',in:{iron:2,logs:1},out:'arms',rate:4,d:'Smiths forge sabres, spearheads and arrowheads from iron. Arms sell well near the frontier. A master smith of great skill may, once in a long while, forge a blade worth a name.'},
 papermill:{sz:[2,2],n:'Paper mill',c:50,mat:{logs:3,planks:2},w:2,kind:'make',in:{logs:2,water:2},out:'paper',rate:3,d:'Bark and bamboo are pulped in vats and pressed into sheets. Paper feeds the printing house.'},
 printer:{sz:[2,2],n:'Printing house',c:80,mat:{planks:4,tiles:2},w:2,kind:'make',in:{paper:4,planks:1},out:'books',rate:1.5,d:'Carvers cut pages into pear-wood blocks and printers brush them onto paper. Books let scholars study: the scholar path needs them to rise, and the palace examination needs five.'},
 cartwright:{sz:[2,2],n:'Cartwright',c:60,mat:{logs:3,planks:2},w:2,kind:'make',in:{planks:3,horse:1},out:'cart',rate:1,d:'Builds two-wheeled horse carts from planks and a horse. Each cart lets you haul 20 more loads on the road.'},
 ranch:{n:'Pasture',c:30,mat:{logs:3},sz:[2,2],w:2,kind:'farm',out:'stock',rate:2,d:'Oxen and sheep. Best on open meadow (flowered grass). Livestock sells well to horse traders.'},
 mine:{sz:[2,2],n:'Mine',c:60,mat:{logs:3,stone:2},w:3,kind:'farm',out:'copper',rate:2,d:'Placed like a quarry. Digs the ore vein it touches (copper, iron, or rarely gold); with no vein beside it, it cuts stone. Look for glinting rock.'},
 nightmkt:{n:'Night market',c:90,mat:{planks:4,tiles:2},sz:[2,2],w:2,kind:'service',need:120,d:'Lantern-lit stalls that open at dusk, as in Kaifeng. Adds commerce every month and lifts the mood. Horse merchants trade here.'},
 mill:{sz:[2,2],n:'Flour mill',c:45,mat:{logs:3,stone:3},w:1,kind:'make',in:{wheat:2},out:'flour',rate:4,d:'Grinds 2 wheat into a sack of flour between stone millstones.'},
 bunshop:{sz:[2,2],n:'Bun shop',c:50,mat:{planks:3,tiles:2},w:2,kind:'make',in:{flour:1,logs:1},out:'buns',n_out:2,rate:4,d:'Steams 1 sack of flour into 2 baskets of mantou and baozi over a log fire. Buns feed houses and cheer them.'},
 saw:{sz:[2,2],n:'Sawmill',c:50,mat:{logs:3,stone:2},w:2,kind:'make',in:{logs:1},out:'planks',n_out:2,rate:4,d:'Saws 1 log into 2 planks.'},
 tilekiln:{sz:[2,2],n:'Tile kiln',c:40,mat:{logs:2,stone:2},w:2,kind:'make',in:{clay:1,logs:1},out:'tiles',rate:4,n_out:2,d:'Fires clay into grey roof tiles. Tile roofs let houses grow past thatch.'},
 worm:{sz:[2,2],n:'Silkworm house',c:50,mat:{planks:3,tiles:2},w:2,kind:'make',in:{mulb:2},out:'cocoon',rate:3,d:'Silkworms eat 2 mulberry baskets and spin a cocoon.'},
 silk:{sz:[2,2],n:'Silk workshop',c:70,mat:{planks:3,tiles:2,stone:1},w:3,kind:'make',in:{cocoon:2},out:'silk',rate:2,d:'Reels and weaves 2 cocoons into a bolt of silk.'},
 teawk:{sz:[2,2],n:'Tea workshop',c:60,mat:{planks:2,tiles:2,stone:2},w:2,kind:'make',in:{leaves:2,logs:1},out:'tea',rate:3,d:'Roasts and presses 2 baskets of leaves into a tea brick, burning a log.'},
 kiln:{sz:[2,2],n:'Dragon kiln',c:90,mat:{stone:5,clay:2},w:3,kind:'make',in:{clay:2,logs:2},out:'porcelain',rate:2,d:'Fires 2 clay with 2 logs into celadon porcelain.'},
 saltw:{sz:[2,2],n:'Salt works',c:50,mat:{stone:2,logs:2},w:2,kind:'make',in:{logs:1},out:'salt',rate:3,d:'Boils sea brine over a log fire. Must touch the sea. Salt is a state monopoly.'},
 brew:{sz:[2,2],n:'Brewery',c:60,mat:{planks:3,tiles:2,stone:2},w:2,kind:'make',in:{rice:2,water:2},out:'wine',rate:3,d:'Brews 2 rice and 2 water into a jar of rice wine.'},
 market:{sz:[2,2],n:'Market',c:80,mat:{planks:4,tiles:3},w:2,kind:'service',r:8,d:'Porters stock it with rice, tea, salt, silk and wine. Houses within 8 tiles buy here and pay commerce tax.'},
 archive:{n:'Records office',c:90,mat:{planks:4,tiles:3,paper:4},sz:[2,2],w:2,kind:'service',path:'wen',d:'Scholar only. Land registers, tax rolls and case files kept in order: +2 influence a month and upkeep 10% lower. Send gifts and tribute from here.'},
 spyhall:{n:'Hall of informants',c:120,mat:{planks:4,tiles:3},sz:[2,2],w:1,kind:'service',path:'wen',need:30,d:'Scholar only. A quiet teahouse back room where your informants report. One espionage mission a month.'},
 bowyer:{n:'Bowyer',c:70,mat:{planks:3,stone:2},sz:[2,2],w:2,kind:'make',in:{logs:2,hide:1},out:'bows',rate:4,path:'wu',d:'Soldier only. Bends mulberry and horn into bows for archers and crossbowmen.'},
 spearsmith:{n:'Spear-maker',c:70,mat:{planks:3,stone:2},sz:[2,2],w:2,kind:'make',in:{logs:1,iron:1},out:'spears',rate:4,path:'wu',d:'Soldier only. Ash shafts and iron heads for spearmen and cavalry.'},
 armourer:{n:'Armourer',c:110,mat:{planks:3,stone:4},sz:[2,2],w:2,kind:'make',in:{iron:2,hide:2},out:'armour',rate:3,path:'wu',need:30,d:'Soldier only. Lamellar armour of iron plates laced on hide. Issued armour cuts your losses in battle.'},
 stable:{n:'Stable',c:100,mat:{planks:5,logs:4},sz:[2,2],w:1,kind:'service',path:'wu',d:'Soldier only. Stalls and a riding ground: needed to train cavalry.'},
 silkshop:{n:'Silk shop',c:90,mat:{planks:4,tiles:3},sz:[2,2],w:1,kind:'service',path:'fu',d:'Merchant only. Sells silk from your stores to the well-off at a good markup.'},
 chinashop:{n:'Porcelain shop',c:90,mat:{planks:4,tiles:3},sz:[2,2],w:1,kind:'service',path:'fu',d:'Merchant only. Bowls, vases and cups from the kilns, sold dear.'},
 teashop:{n:'Tea shop',c:60,mat:{planks:3,tiles:2},sz:[2,2],w:1,kind:'service',path:'fu',d:'Merchant only. Leaf tea by the catty for every household.'},
 wineshop:{n:'Wine shop',c:60,mat:{planks:3,tiles:2},sz:[2,2],w:1,kind:'service',path:'fu',d:'Merchant only. Rice wine by the jar.'},
 pharmacy:{n:'Pharmacy',c:110,mat:{planks:4,tiles:3},sz:[2,2],w:1,kind:'service',path:'fu',need:40,d:'Merchant only. Herbs and remedies: dear, and a stocked pharmacy cheers the town.'},
 moneychg:{n:'Money-changer',c:150,mat:{planks:4,tiles:4,stone:2},sz:[2,2],w:1,kind:'service',path:'fu',need:60,d:'Merchant only. Changes strings of cash, silver and paper notes. Earns from your trade and the town\'s size.'},
 inn:{n:'Inn',c:140,mat:{planks:8,tiles:5},sz:[2,2],w:2,kind:'service',path:'fu',need:40,d:'Merchant only. Rooms and meals for travellers: lodging income every month, and it serves your rice.'},
 shopf:{n:'Your shop',c:70,mat:{planks:4,tiles:2},sz:[2,2],w:1,kind:'service',d:'Your own shopfront with its own shelves, apart from the village stores. Sell food and finished goods to villagers at prices you set.'},
 yard:{n:'Storage yard',c:30,mat:{logs:2},sz:[2,2],kind:'store',cap:40,d:'An open yard. Watch goods pile up here as porters bring them in.'},
 warehouse:{n:'Warehouse',c:60,mat:{planks:4,tiles:3,stone:4},sz:[4,4],kind:'store',cap:80,enter:1,d:'Stores 80 goods. Walk inside to see the stock.'},
 wuguan:{sz:[4,4],n:'Martial hall',c:120,mat:{planks:5,stone:4},w:1,kind:'service',r:5,enter:0,d:'Found a martial arts school here. Its disciples guard your caravans and its champion answers rival schools in duels.'},
 clanhall:{sz:[2,2],n:'Clan temple',c:150,mat:{planks:6,tiles:4,stone:4},w:1,kind:'service',r:6,d:'Holds the ancestral tablets of your house. Steadies the family, lengthens life a little, and is where feuding branches can be reconciled.'},
 pagoda:{sz:[3,3],n:'Great Pagoda',c:300,mat:{stone:30,logs:15},kind:'service',r:14,stages:3,once:1,d:'A landmark the whole town builds in three stages (stone and logs; planks, tiles and stone; planks, tiles and copper). When the spire is set the town holds a three-month festival. Lifts the mood of the whole town for good.'},
 temple:{sz:[2,2],n:'Temple',c:120,mat:{planks:4,tiles:3,stone:6},w:2,kind:'service',r:9,d:'Lifts the mood nearby. Houses need one to reach the third level.'},
 garrison:{sz:[4,4],n:'Garrison',c:90,mat:{stone:6,planks:2,tiles:2},w:3,kind:'service',d:'Barracks for yamen soldiers (+15 cap) and later an army.'},
 escort:{n:'Escort agency',c:120,mat:{planks:6,tiles:5,stone:4},sz:[4,4],kind:'service',enter:1,d:'A biaoju agency. Hire escorts here for journeys.'},
 manor:{n:'Your residence',c:150,mat:{planks:6,tiles:4,stone:2},sz:[5,4],kind:'home',enter:1,d:'Your own family home. Upgrade it into a courtyard house and then a mansion, marry, and raise children who grow up inside it.'},
 jiulou:{n:'Wine restaurant',c:160,mat:{planks:8,tiles:6,stone:2},sz:[4,4],kind:'service',enter:1,need:60,d:'A jiulou with private rooms upstairs. Sells banquets each month if the stores hold rice, fish, meat and wine. Guests feasted here grant greater favours.'},
 qinglou:{n:'Courtesan house',c:260,mat:{planks:8,tiles:8,silk:2},sz:[4,4],kind:'service',enter:1,need:120,d:'A qinglou of singing girls, music and verse. Needs wine, tea, silk and delicacies. The highest favours come from guests entertained here, and some disapproval from the gentry.'},
 den:{n:'Gambling den',c:90,mat:{planks:5,tiles:4},sz:[4,4],kind:'service',enter:1,need:50,d:'Cricket fights and dice. A little income every month, a little trouble with the court and with residents who bet too much.'},
 teahouse:{n:'Teahouse',c:100,mat:{planks:6,tiles:5,stone:2},sz:[4,4],kind:'service',enter:1,d:'Gossip, travellers, offers and trouble. Visit each month.'},
 wharf:{sz:[2,2],n:'Canal wharf',c:100,mat:{planks:6,tiles:5},w:3,kind:'service',d:'Porters bring export goods here. A boat calls each month and buys them. Must touch a river or canal.'},
 port:{sz:[2,2],n:'Trade office',c:300,mat:{planks:8,tiles:6,stone:6},w:4,kind:'service',need:150,d:'Maritime trade office. Ships tea, silk and porcelain overseas at high prices. Must touch the sea.'},
 exchange:{sz:[2,2],n:'Exchange',c:200,mat:{planks:4,tiles:3,stone:4},w:2,kind:'service',need:250,d:'Lets you issue jiaozi paper money.'},
 academy:{sz:[2,2],n:'Academy',c:200,mat:{planks:6,tiles:5,stone:6},w:2,kind:'service',r:10,need:300,d:'Scholars bring influence at court and count as a temple.'},
 yamen:{n:'Yamen',sz:[5,4],kind:'store',cap:60,enter:1,d:'Your office and the first storehouse. Walk inside to hear petitions and hire yamen soldiers.'},
 bull:{n:'Clear',c:2,d:'Remove a building, road, dug canal, or fell a forest by hand.'}
};
// New builds only. Never expand a saved footprint over a neighbour.
if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('q2')!=='0'){
 // v1.39 Warehouse pack: 100 of each good per warehouse is a big economy change, so it is opt-in with ?wh=100 for now
 if(new URLSearchParams(location.search).get('wh')==='100'){B.warehouse.perGood=100; B.warehouse.cap=100*GOODS.length; B.warehouse.d='Stores 100 of each good. Each shelf bundle holds ten.';}
 for(const [key,sz] of Object.entries({garrison:[7,5],wuguan:[6,4],warehouse:[5,4],manor:[7,4],shopf:[3,3]})){
   B[key].sz=sz; B[key].enter=1;
 }
}
export const TOOLS=['bridge','pagoda','archive','spyhall','bowyer','spearsmith','armourer','stable','silkshop','chinashop','teashop','wineshop','pharmacy','moneychg','inn','mill','bunshop','shopf','road','mpath','canal','house','manor','woodcut','quarry','clay','well','fishery','hunter','mine','ranch','tilekiln','paddy','wheat','soy','greens','lotus','pepper','tea','mulberry','saw','cartwright','boatyard','smithy','papermill','printer','worm','silk','teawk','kiln','saltw','brew','market','yard','warehouse','nightmkt','temple','clanhall','wuguan','garrison','escort','teahouse','jiulou','qinglou','den','wharf','port','exchange','academy','bull'];
export const RATE=[0,.5,.9,1.4],// Alvin: early income was too punishing (was .15/.3/.5)
CAP=[0,10,22,40];
export const SEAS={wheat:[0,0,.2,.6,1.4,2.4,1.2,.2,0,0,0,0],soy:[0,0,0,0,.3,.6,.9,1.4,2,1.6,.4,0],lotus:[0,0,0,0,.2,.6,1.4,2,2,1.2,.2,0],pepper:[0,0,0,0,0,.3,.8,1.4,2.2,1.6,.4,0],rice:[0,0,.3,.6,.9,1.1,1.3,1.6,2.2,2,.6,0],tea:[0,.4,1.6,2,1.6,1,.8,.6,.4,.2,0,0]};
export const SEASON=['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
export const MONTH_S=160; // seconds per month at 1x (Alvin: slower again, Dec 10)
export const PROD_S=80; // workshops, farms and gatherers keep their old pace per second, so a longer month makes more

export const PATHS={
 wen:{n:'Governor',p:'Zhi zhou, the civil official path: you govern Qingshui',bonus:'House tax +20%, mood +5, double influence, academy at 150 people.',ranks:[
  ['Acting governor',()=>true,''],['Governor',()=>pop()>=80&&S.happy>=50&&(S.judged||0)>=3&&(S.works||0)>=1,'80 people, mood 50, 3 cases judged rightly, a public work finished'],['Circuit intendant',()=>pop()>=200&&count('temple')>0&&S.rep.court>=55&&totals().books>=15,'200 people, a temple, court favour 55, 15 books'],
  ['Vice minister',()=>pop()>=400&&count('academy')>0&&S.rep.court>=65&&totals().books>=30,'400 people, an academy, court favour 65, 30 books'],['Grand councillor',()=>pop()>=700&&S.happy>=65&&S.rep.court>=80&&totals().books>=50,'700 people, mood 65, court favour 80, 50 books']]},
 wu:{n:'Soldier',p:'Wu guan, the military official path',bonus:'Hero fights like 25 men, garrisons cost half, the army unlocks a rank earlier.',ranks:[
  ['Militia captain',()=>true,''],['Commandant',()=>count('garrison')>=1&&S.wins>=1,'a garrison and 1 battle won'],['Garrison commander',()=>S.wins>=4&&S.cleared>=1||(S.merit||0)>=15,'4 battles won and a lair cleared, or 15 campaign merit'],
  ['Military governor',()=>S.wins>=8&&S.cleared>=3&&pop()>=300||(S.merit||0)>=45&&pop()>=150,'8 wins, 3 lairs cleared and 300 people, or 45 merit and 150 people'],['Grand marshal',()=>S.wins>=14&&S.jinBeaten>=1||(S.merit||0)>=100,'14 wins and a Jin army beaten, or 100 merit']]},
 fu:{n:'Merchant',p:'Shang ren, the merchant path. Rise to fu shang, the great merchant',bonus:'Start with more cash, carry more cargo, trade income +15%.',ranks:[
  ['Peddler (shang ren)',()=>true,''],['Shopkeeper',()=>S.traded>=800,'800 cash earned in trade'],['Guild head',()=>S.traded>=4000&&S.rep.merch>=55,'4,000 in trade, merchant favour 55'],
  ['Fu shang, the great merchant',()=>S.traded>=12000&&count('port')>0,'12,000 in trade and a trade office'],['Lord of the sea roads',()=>S.traded>=30000,'30,000 in trade']]}};

// the realm in 1120: towns sit at their real longitudes and latitudes (see geo.js)
export {RW,RH};
export const TOWNS=[
 {id:'yangzhou',n:'Yangzhou',...at(119.42,32.39),own:1,c:3000,inc:50,def:40,spr:'c_town',pro:['salt'],dem:['silk','tea'],act:['escort','merc'],d:'Salt city where the Grand Canal meets the Yangzi. On the front line against the Jin.'},
 {id:'jiankang',n:'Jiankang',...at(118.78,32.05),own:1,c:4000,inc:60,def:60,spr:'c_town',pro:['rice'],dem:['porcelain','salt'],act:['merc','lecture'],d:'Walled old capital guarding the Yangzi crossings.'},
 {id:'suzhou',n:'Suzhou',...at(120.62,31.3),own:1,c:5000,inc:90,def:20,spr:'c_town',pro:['silk'],dem:['rice','salt','wine'],act:['escort','lecture'],d:'Silk city of canals and gardens.'},
 {id:'mingzhou',n:'Mingzhou',...at(121.55,29.87),own:1,c:6500,inc:110,def:20,spr:'c_port',pro:['arom','salt'],dem:['silk','porcelain'],act:['merc'],d:'Seaport for ships to Korea and Japan.'},
 {id:'quanzhou',n:'Quanzhou',...at(118.59,24.9),own:1,c:9000,inc:160,def:20,spr:'c_port',pro:['arom'],dem:['silk','porcelain','tea'],act:['escort','merc'],d:'Great southern port full of foreign merchants. Over the mountains, or the long coast road.'},
 {id:'linan',n:"Hangzhou",...at(120.16,30.27),own:1,c:16000,inc:240,def:30,spr:'c_linan',pro:['porcelain','silk'],dem:['rice','tea','salt','wine','arom'],act:['lecture','escort'],d:'The great city of the south, beside West Lake. Fang La\'s rebels are rising in the hills nearby.'},
 {id:'kaifeng',n:'Kaifeng',...at(114.35,34.8),cap:1,spr:'c_kaifeng',pro:['arom'],dem:['rice','tea','salt','silk','wine','porcelain'],act:['court','lecture','escort','throne'],d:'Bianjing, the Eastern Capital, a million people behind its walls. Emperor Huizong paints and builds gardens while the Jin rise in the north.'},
 {id:'home',n:'Qingshui',...at(121.2,28.6),home:1,spr:'c_home',act:['enter'],d:'Your town.'},
 {id:'changan',n:"Chang'an",...at(108.94,34.27),own:1,c:5500,inc:80,def:70,spr:'c_town',pro:['stock','iron'],dem:['tea','silk','salt'],act:['merc','lecture'],d:'The old Tang capital, now a frontier city facing the Western Xia. Horses and soldiers pass through.'},
 {id:'luoyang',n:'Luoyang',...at(112.45,34.62),own:1,c:5000,inc:70,def:40,spr:'c_town',pro:['wine','porcelain'],dem:['rice','silk'],act:['lecture','escort'],d:'The Western Capital, city of peonies, gardens and retired ministers.'},
 {id:'daming',n:'Daming',...at(115.48,36.28),own:1,c:4500,inc:60,def:80,spr:'c_town',pro:['stock','salt'],dem:['rice','tea','iron'],act:['merc','escort'],d:'The Northern Capital across the Yellow River, first wall against any rider from the north.'},
 {id:'jiangling',n:'Jiangling',...at(112.2,30.35),own:1,c:4000,inc:55,def:40,spr:'c_town',pro:['rice','fish'],dem:['salt','silk'],act:['escort','merc'],d:'River city of Jingzhou where the Yangzi leaves the gorges.'},
 {id:'tanzhou',n:'Tanzhou',...at(112.98,28.2),own:1,c:3500,inc:45,def:30,spr:'c_town',pro:['tea','rice'],dem:['salt','porcelain'],act:['lecture'],d:'Tea and rice on the Xiang river, home of the Yuelu academy.'},
 {id:'hongzhou',n:'Hongzhou',...at(115.9,28.68),own:1,c:3500,inc:50,def:30,spr:'c_town',pro:['porcelain','tea'],dem:['salt','silk'],act:['lecture','escort'],d:'Gateway to the Gan valley, with the Jingdezhen kilns upriver.'},
 {id:'fuzhou',n:'Fuzhou',...at(119.3,26.08),own:1,c:5000,inc:85,def:20,spr:'c_port',pro:['tea','arom'],dem:['silk','rice'],act:['merc'],d:'City of banyan trees at the mouth of the Min, rich in tea and sea trade.'},
 {id:'chengdu',n:'Chengdu',...at(104.07,30.67),own:1,c:7000,inc:120,def:40,spr:'c_town',pro:['silk','tea','salt'],dem:['porcelain','horse'],act:['lecture','merc'],d:'Brocade city of Shu, where the first paper money was printed. Far, rich and hard to reach.'},
 {id:'jingdezhen',n:'Jingdezhen',...at(117.2,29.3),own:1,c:1400,inc:18,def:8,tier:'village',spr:'c_village',pro:['porcelain','clay'],dem:['rice','logs'],act:['escort'],d:'Kiln village in the Changnan hills. Smoke from a hundred kilns, and porcelain cheaper than anywhere.'},
 {id:'wuzhen',n:'Wuzhen',...at(120.49,30.74),own:1,c:1200,inc:16,def:5,tier:'village',spr:'c_village',pro:['silk','rice'],dem:['salt','tea'],act:[],d:'A water village of stone bridges and silk looms between Hangzhou and Suzhou.'},
 {id:'longquan',n:'Longquan',...at(119.13,28.08),own:1,c:1000,inc:12,def:5,tier:'village',spr:'c_village',pro:['porcelain','logs'],dem:['salt','rice'],act:[],d:'Mountain kilns firing green celadon. A long climb from anywhere.'},
 {id:'jianyang',n:'Jianyang',...at(118.12,27.33),own:1,c:1100,inc:14,def:5,tier:'village',spr:'c_village',pro:['books','paper'],dem:['salt','silk'],act:['lecture'],d:'Print shops cut cheap editions of the classics here for every student in the south.'},
 {id:'shexian',n:'Shexian',...at(118.43,29.87),own:1,c:900,inc:10,def:5,tier:'village',spr:'c_village',pro:['tea','logs'],dem:['rice','salt'],act:[],d:'A Huizhou valley village of tea terraces, pine and ink makers.'},
 {id:'reedbank',n:'Reed Bank',...at(117.6,33.0),own:1,c:400,inc:4,def:2,tier:'hamlet',spr:'c_hamlet',pro:['fish'],dem:['rice','salt','logs'],act:[],d:'A few reed huts on the Huai. Fishermen with little to sell and less to spend.'},
 {id:'pineridge',n:'Pine Ridge',...at(115.2,31.0),own:1,c:350,inc:3,def:2,tier:'hamlet',spr:'c_hamlet',pro:['logs','game','hide'],dem:['salt','rice'],act:[],d:'Charcoal burners and hunters in the Dabie hills.'},
 {id:'saltmarsh',n:'Salt Marsh',...at(120.6,33.4),own:1,c:450,inc:5,def:2,tier:'hamlet',spr:'c_hamlet',pro:['salt'],dem:['rice','logs'],act:[],d:'Salt boilers on the grey Huainan shore, poor as the mud they work.'},
 {id:'teacliff',n:'Tea Cliff',...at(117.9,27.8),own:1,c:380,inc:4,def:2,tier:'hamlet',spr:'c_hamlet',pro:['tea'],dem:['salt','rice'],act:[],d:'A cluster of farms on the Wuyi rock terraces, picking fine tea for others to sell.'},
 // v0.95 frontier: Song towns facing the Xia, the Tibetan tribes and the Liao. 'border' means a tea-for-horses market (que chang)
 {id:'lanzhou',n:'Lanzhou',...at(103.83,36.06),own:1,c:2500,inc:40,def:70,spr:'c_town',pro:['stock','hide'],dem:['tea','silk','salt'],act:['border','merc'],frontier:'tubo',d:'Song fortress on the Yellow River, won from the Xia in 1081. Tibetan and Uyghur traders bring horses to its tea market.'},
 {id:'xining',n:'Xining',...at(101.78,36.62),own:1,c:1800,inc:30,def:50,spr:'c_tubo',pro:['horse','hide'],dem:['tea','silk'],act:['border'],frontier:'tubo',d:'Shanzhou, the Qingtang city of the Tsongkha, taken by the Song in 1104. The tea-for-horses market of the west.'},
 {id:'yanan',n:"Yan'an",...at(109.49,36.6),own:1,c:3000,inc:45,def:90,spr:'c_town',pro:['stock','iron'],dem:['rice','tea','salt'],act:['merc','escort'],d:'Fan Zhongyan\'s old command, the bastion facing the Xia across the loess hills.'},
 {id:'daizhou',n:'Daizhou',...at(112.86,39.07),own:1,c:2000,inc:30,def:80,spr:'c_town',pro:['stock'],dem:['tea','silk','salt'],act:['border','merc'],frontier:'liao',d:'Garrison town below Yanmen pass, the old gate between the Song and the Liao.'},
 {id:'xiongzhou',n:'Xiongzhou',...at(116.1,38.99),own:1,c:2600,inc:45,def:60,spr:'c_town',pro:['horse','hide'],dem:['tea','silk','porcelain'],act:['border','escort'],frontier:'liao',d:'The great border market on the Baigou river, where Song tea and silk cross for Khitan horses and furs.'}];
export const LAIRS=[
 {id:'tiger1',n:'Tiger den of the Tianmu hills',...at(119.0,30.55),k:'tiger',str:40,loot:150,reg:1},
 {id:'band1',n:'Bandit fort at Black Pine Pass',...at(118.2,27.7),k:'bandit',str:70,loot:400,reg:2},
 {id:'wolf1',n:'Wolf valley of the Qinling',...at(108.6,33.75),k:'wolf',str:30,loot:100,reg:3},
 {id:'band2',n:'Red Turban stronghold in the Dabie hills',...at(115.5,31.15),k:'bandit',str:120,loot:700,reg:4},
 {id:'liangshan',n:'Outlaws of the Liangshan marsh',...at(116.0,35.55),k:'bandit',str:160,loot:1000,reg:5},
 {id:'fangla',n:"Fang La's rebel camp at Qingxi",...at(118.6,29.75),k:'bandit',str:220,loot:1400,reg:6},
 {id:'tiger2',n:'Tiger ridge of the Wuyi',...at(117.3,27.2),k:'tiger',str:55,loot:220,reg:7},
 {id:'wolf2',n:'Wolf passes of the Taihang',...at(113.75,36.6),k:'wolf',str:45,loot:180,reg:8}];

// teahouse encounters and yamen petitions: choices change reputation
export const TALES=[
 {t:'A salt smuggler',q:'A lean man slides onto your bench. "Salt, cheap, no stamp from the monopoly office. Twenty sacks for 120."',o:[
  ['Buy it',s=>{if(S.coin<120)return'You do not have 120.';S.coin-=120;addGood('salt',20);S.rep.court-=8;S.rep.outlaw+=10;return'Twenty sacks arrive by night. The outlaws hear you can be dealt with.'}],
  ['Report him',s=>{S.rep.court+=6;S.rep.outlaw-=12;S.coin+=40;return'The salt intendant pays a 40 reward. The outlaw bands will remember your name.'}],
  ['Ignore him',s=>'He shrugs and finds another bench.']]},
 {t:'Refugees from the north',q:'A family that fled the Jin asks for shelter. Behind them, a hundred more wait at the gate.',o:[
  ['Take them in',s=>{S.refugees=(S.refugees||0)+40;S.rep.people+=10;S.rep.court+=3;addGood('rice',-15);return'They settle into empty homes. 40 newcomers will fill your houses. They eat some of your rice.'}],
  ['Send them on to Lin\'an',s=>{S.rep.people-=6;return'They trudge south. Some in town call you hard-hearted.'}]]},
 {t:'A wandering swordsman',q:'A scarred swordsman finishes your wine. "I have no master. Feed me and I will fight for you."',o:[
  ['Hire him (60)',s=>{if(S.coin<60)return'You do not have 60.';S.coin-=60;S.hero.bonus=(S.hero.bonus||0)+12;return'He walks behind you now. Your party is stronger (+12).'}],
  ['Decline',s=>'He bows and leaves without paying.']]},
 {t:'Merchant guild',q:'The cloth and tea merchants ask you to cut market fees for a year. "Trade will flow like the canal."',o:[
  ['Agree',s=>{S.rep.merch+=12;S.feeCut=12;return'The guild toasts you. Commerce tax is halved for a year, but goods move faster and prices are better for you.'}],
  ['Refuse',s=>{S.rep.merch-=6;return'The guild masters leave muttering.'}]]},
 {t:'Rumour of a Jin spy',q:'The storyteller whispers that a northerner has been sketching the city walls.',o:[
  ['Send soldiers',s=>{if(S.party.yamen<5)return'You need at least 5 yamen soldiers.';S.jin=Math.max(0,S.jin-12);S.rep.court+=5;return'Your men catch him with maps of the river forts. The Jin plans are set back.'}],
  ['Let it be',s=>{S.jin+=6;return'Weeks later the Jin seem to know your defences well.'}]]},
 {t:'Bandit messenger',q:'A boy hands you a note: "The Black Pine brothers will spare your caravans for 150 a season."',o:[
  ['Pay them',s=>{if(S.coin<150)return'You do not have 150.';S.coin-=150;S.rep.outlaw+=15;S.truce=4;return'For four months the bandits leave you alone. The court would not approve.'}],
  ['Refuse and prepare',s=>{S.rep.outlaw-=8;S.rep.people+=4;return'The people like your courage. Expect the bandits to test it.'}]]},
 {t:'Monks of the hill temple',q:'Two monks ask for alms to repair their bell tower.',o:[
  ['Give 80',s=>{if(S.coin<80)return'You do not have 80.';S.coin-=80;S.rep.people+=6;S.happy+=4;return'The bell rings again at dawn. People feel blessed.'}],
  ['Decline politely',s=>'They bow and move on.']]}];
export const PETITIONS=[
 {t:'A dispute over a water wheel',q:'Two farming clans quarrel over who may use the canal water first.',o:[
  ['Favour the elder clan',s=>{S.rep.people+=2;S.rep.court+=3;return'Order is kept. The younger clan grumbles.'}],
  ['Split the hours fairly',s=>{S.rep.people+=6;return'Both clans grudgingly accept. Your name for fairness spreads.'}],
  ['Take a gift to decide',s=>{S.coin+=60;S.rep.people-=8;return'You pocket 60. Word gets around.'}]]},
 {t:'The tax collectors',q:'Your clerks propose an extra levy for the city walls.',o:[
  ['Levy it',s=>{S.coin+=Math.round(pop()*1.5);S.rep.people-=8;S.wallBonus=(S.wallBonus||0)+30;return'The walls rise higher (defence +30). The people pay grudgingly.'}],
  ['Use the treasury',s=>{if(S.coin<200)return'The treasury has less than 200.';S.coin-=200;S.wallBonus=(S.wallBonus||0)+30;S.rep.people+=3;return'The walls rise higher (defence +30).'}],
  ['Not now',s=>'The clerks roll up their plans.']]},
 {t:'A letter from the court',q:'A minister asks for a gift of silk for the Empress Dowager\'s birthday.',o:[
  ['Send 5 silk',s=>{if(!takeGood('silk',5))return'Your stores hold fewer than 5 silk.';S.rep.court+=10;S.inf+=10;return'The court is pleased. Influence +10.'}],
  ['Send 300 cash instead',s=>{if(S.coin<300)return'You do not have 300.';S.coin-=300;S.rep.court+=6;return'Accepted, though silk was hoped for.'}],
  ['Plead poverty',s=>{S.rep.court-=8;return'The minister is not amused.'}]]},
 {t:'Porters\' complaint',q:'The porters say their loads are too heavy and ask for a raise.',o:[
  ['Raise pay',s=>{S.porterPay=1;S.rep.people+=5;return'Upkeep rises a little, porters move faster.'}],
  ['Refuse',s=>{S.rep.people-=4;return'They return to work, slower and sullen.'}]]}];
