// signs.js: make every building readable at a glance. Like the shop signs along the Qingming scroll, each trade
// puts up a standing signboard with a little roof and a picture of what it does, and sets its wares or tools out front.
import {mk,itemImg} from './art.js';

const WOOD='#5a3d22',WOODL='#8a5a32',RED='#b8342a',CREAM='#f1e6c8',INK='#2b1b14',GOLD='#e0a63a';
// icons drawn into a 16x16 box at (ox,oy)
const IC={
 cup:({r,p,el},x,y)=>{el(x+8,y+12,6,2,'#8fc0a6');r(x+3,y+6,10,6,'#8fc0a6');r(x+3,y+6,10,1,'#c4e2d2');r(x+13,y+7,2,3,'#8fc0a6');r(x+5,y+1,1,3,'#d8d8d8');r(x+8,y,1,4,'#d8d8d8');r(x+11,y+1,1,3,'#d8d8d8')},
 dice:({r,p},x,y)=>{r(x+1,y+3,9,9,'#fffaf0');r(x+1,y+3,9,1,'#ffffff');p(x+3,y+5,RED);p(x+7,y+9,RED);p(x+5,y+7,RED);r(x+8,y+6,7,7,'#f0e8d8');p(x+10,y+8,INK);p(x+13,y+11,INK)},
 seal:({r,p},x,y)=>{r(x+5,y+1,6,6,'#c8a050');r(x+6,y+2,4,4,GOLD);r(x+3,y+7,10,7,RED);r(x+4,y+8,8,5,'#d8503a');r(x+6,y+9,4,1,CREAM);r(x+6,y+11,4,1,CREAM);r(x+7,y+9,1,4,CREAM)},
 incense:({r,p,el},x,y)=>{el(x+8,y+12,6,3,'#7a6a40');r(x+3,y+9,10,3,'#a08a50');r(x+4,y+14,2,2,'#5a4a30');r(x+10,y+14,2,2,'#5a4a30');r(x+6,y+3,1,6,RED);r(x+8,y+2,1,7,RED);r(x+10,y+3,1,6,RED);p(x+6,y+1,'#c8c8c8');p(x+9,y,'#c8c8c8')},
 book:({r,p},x,y)=>{r(x+1,y+3,7,11,'#3b5590');r(x+8,y+3,7,11,'#3b5590');r(x+2,y+4,5,9,CREAM);r(x+9,y+4,5,9,CREAM);r(x+3,y+6,3,1,INK);r(x+3,y+8,3,1,INK);r(x+10,y+6,3,1,INK);r(x+10,y+8,3,1,INK);r(x+7,y+3,2,11,'#2a3a6a')},
 coin:({r,p,ci},x,y)=>{ci(x+8,y+8,6,'#c8902a');ci(x+8,y+8,5,GOLD);r(x+6,y+6,4,4,'#6a4a10');r(x+7,y+7,2,2,CREAM);p(x+5,y+4,'#fff0a0')},
 scales:({r,p},x,y)=>{r(x+7,y+1,2,13,WOOD);r(x+2,y+3,12,1,WOOD);r(x+1,y+8,5,2,GOLD);r(x+10,y+8,5,2,GOLD);r(x+3,y+4,1,4,INK);r(x+12,y+4,1,4,INK);r(x+4,y+14,8,2,WOOD)},
 crate:({r,p},x,y)=>{r(x+1,y+5,14,10,'#a5703f');r(x+1,y+5,14,1,'#c8904f');r(x+1,y+9,14,1,'#7a5030');r(x+4,y+5,1,10,'#7a5030');r(x+11,y+5,1,10,'#7a5030');r(x+4,y+1,8,4,'#d8c49c')},
 spear:({r,p},x,y)=>{r(x+7,y+3,2,13,WOOD);r(x+6,y,4,3,'#c8ccd0');p(x+7,y-1,'#e8e8f0');r(x+5,y+3,6,1,RED);r(x+6,y+4,4,2,RED);r(x+2,y+8,12,2,'#9aa0a6')},
 flag:({r,p},x,y)=>{r(x+3,y,2,16,WOOD);r(x+5,y+1,10,8,GOLD);r(x+5,y+1,10,1,'#f4d26a');r(x+8,y+3,4,1,RED);r(x+8,y+5,4,1,RED);r(x+9,y+3,1,4,RED);r(x+5,y+9,10,1,RED)},
 boat:({r,p},x,y)=>{r(x+1,y+10,14,3,WOODL);r(x+3,y+13,10,1,WOOD);r(x+7,y+1,1,9,WOOD);r(x+8,y+2,5,7,CREAM);r(x+8,y+2,5,1,'#ffffff');r(x,y+14,16,2,'#4f9ad8')},
 ship:({r,p},x,y)=>{r(x,y+10,16,4,'#7a4a22');r(x+2,y+14,12,1,WOOD);r(x+4,y+1,1,9,WOOD);r(x+10,y+2,1,8,WOOD);r(x+1,y+2,6,6,'#c8a070');r(x+8,y+3,6,5,'#c8a070');for(let i=0;i<3;i++){r(x+1,y+3+i*2,6,1,'#8a6030');r(x+8,y+4+i*2,6,1,'#8a6030')}},
 lantern:({r,p,el},x,y)=>{r(x+7,y,2,3,INK);el(x+8,y+8,6,5,'#c2412d');r(x+3,y+6,10,1,'#e8603a');r(x+3,y+10,10,1,'#8a2420');r(x+6,y+3,4,1,GOLD);r(x+6,y+13,4,1,GOLD);r(x+7,y+14,2,2,GOLD)},
 pick:({r,p},x,y)=>{r(x+7,y+4,2,12,WOODL);r(x+2,y+2,12,3,'#9aa0aa');r(x+1,y+3,2,2,'#9aa0aa');r(x+13,y+3,2,2,'#9aa0aa');r(x+2,y+2,12,1,'#c8ccd0')}};
// kind -> [plaque colour, icon]: an icon name above, or a good whose item picture is shown
export const SIGNS={archive:['#d8e0c8','book'],spyhall:[INK,'lantern'],bowyer:[RED,'g:bows'],spearsmith:[RED,'g:spears'],armourer:[INK,'g:armour'],stable:[CREAM,'g:horse'],silkshop:['#d8a0b0','g:silk'],chinashop:[CREAM,'g:porcelain'],teashop:[CREAM,'g:tea'],wineshop:[RED,'g:wine'],pharmacy:[GOLD,'g:herbs'],moneychg:[RED,'coin'],inn:[RED,'g:rice'],teahouse:[CREAM,'cup'],jiulou:[RED,'g:wine'],qinglou:['#d8a0b0','g:silk'],den:['#2a1a10','dice'],yamen:[RED,'seal'],temple:[GOLD,'incense'],academy:['#d8e0c8','book'],exchange:[RED,'coin'],market:[CREAM,'scales'],nightmkt:['#2a1a10','lantern'],
 warehouse:[CREAM,'crate'],garrison:['#c8ccd0','spear'],escort:[RED,'flag'],wharf:['#d8e8f0','boat'],port:['#d8e8f0','ship'],mine:['#c8c0b0','pick'],
 woodcut:[CREAM,'g:logs'],quarry:[CREAM,'g:stone'],clay:[CREAM,'g:clay'],fishery:['#d8e8f0','g:fish'],hunter:[CREAM,'g:game'],ranch:[CREAM,'g:stock'],saw:[CREAM,'g:planks'],boatyard:['#d8e8f0','g:barge'],papermill:[CREAM,'g:paper'],smithy:[CREAM,'g:arms'],printer:[CREAM,'g:books'],cartwright:[CREAM,'g:cart'],tilekiln:[CREAM,'g:tiles'],
 worm:[CREAM,'g:cocoon'],silk:[CREAM,'g:silk'],teawk:[CREAM,'g:tea'],kiln:[CREAM,'g:porcelain'],saltw:['#d8e8f0','g:salt'],brew:[CREAM,'g:wine']};

// a standing signboard: pole, little tiled cap, framed plaque with the picture
function board(bg,icon){return mk(24,50,d=>{const{r,p,X}=d;r(11,22,2,28,WOOD);r(10,48,4,2,'#3a2a1a');
  r(1,3,22,21,WOOD);r(2,4,20,19,bg);r(2,4,20,1,'rgba(255,255,255,.35)');r(0,1,24,3,'#47515b');r(2,0,20,1,'#66737f');p(0,4,'#47515b');p(23,4,'#47515b');
  if(icon.startsWith('g:')){const c=itemImg(icon.slice(2));if(c){X.imageSmoothingEnabled=false;X.drawImage(c,0,0,c.width,c.height,6,7,12,12)}}else IC[icon](d,4,5)},1)}

// props set out in front: wares, tools and furniture
const PR={
 table:d=>{const{r,p,el}=d;r(4,14,24,4,WOODL);r(4,14,24,1,'#a5703f');r(6,18,2,6,WOOD);r(24,18,2,6,WOOD);el(16,12,4,2,'#8fc0a6');r(13,8,6,4,'#8fc0a6');r(19,9,3,1,'#8fc0a6');r(9,12,3,2,'#e8e0cc');r(21,12,3,2,'#e8e0cc');r(0,20,4,4,WOODL);r(28,20,4,4,WOODL)},
 lanterns:d=>{const{r,el}=d;for(const x of[6,22]){r(x-1,0,2,6,WOOD);el(x,11,5,5,'#c2412d');r(x-4,9,8,1,'#e8603a');r(x-2,16,4,1,GOLD);r(x-1,17,2,3,GOLD)}r(5,0,18,2,WOOD)},
 dicebanner:d=>{const{r,p}=d;r(2,0,2,32,WOOD);r(4,2,14,22,RED);r(4,2,14,1,'#e0563a');r(6,5,10,10,'#fffaf0');p(8,7,RED);p(11,10,RED);p(14,13,RED);r(6,17,10,1,GOLD);r(6,19,10,1,GOLD)},
 drum:d=>{const{r,el}=d;r(4,18,2,10,WOOD);r(22,18,2,10,WOOD);el(14,14,9,9,'#8a2420');el(14,14,8,8,'#c2412d');el(14,14,5,5,'#e8d8b0');r(5,8,18,1,GOLD);r(5,20,18,1,GOLD)},
 crates:d=>{const{r}=d;for(const[x,y,w]of[[2,12,12],[14,14,12],[6,4,10]]){r(x,y,w,10,'#a5703f');r(x,y,w,1,'#c8904f');r(x,y+5,w,1,'#7a5030');r(x+2,y,1,10,'#7a5030');r(x+w-3,y,1,10,'#7a5030')}r(26,16,6,8,'#d8c49c');r(26,16,6,1,'#efe0b8')},
 stall:d=>{const{r,p}=d;r(1,2,30,6,'#c2412d');for(let x=1;x<31;x+=6)r(x,2,3,6,'#efe3c0');r(3,8,1,16,WOOD);r(28,8,1,16,WOOD);r(3,16,26,4,WOODL);for(let x=5;x<27;x+=4){r(x,13,3,3,x%8?'#e0a63a':'#5a8a3a')}},
 incense:d=>{const{r,el,p}=d;el(14,20,10,3,'#5a4a30');r(6,12,16,8,'#8a7a50');r(6,12,16,2,'#b0a070');el(14,12,8,2,'#6a5a3a');r(10,4,1,8,RED);r(14,3,1,9,RED);r(18,4,1,8,RED);p(10,2,'#d0d0d0');p(14,1,'#e0e0e0');p(18,2,'#d0d0d0')},
 stele:d=>{const{r,p}=d;r(6,26,18,4,'#8a8070');r(9,4,12,22,'#a8a094');r(9,4,12,2,'#c8c0b0');r(10,2,10,2,'#a8a094');for(let y=8;y<24;y+=3){r(11,y,3,1,'#6a6458');r(16,y,3,1,'#6a6458')}},
 rack:d=>{const{r,p}=d;r(2,10,28,2,WOOD);r(2,20,28,2,WOOD);r(3,10,2,16,WOOD);r(27,10,2,16,WOOD);for(let x=7;x<26;x+=5){r(x,2,1,24,WOODL);r(x-1,0,3,3,'#c8ccd0');r(x-1,3,3,1,RED)}},
 banner:d=>{const{r}=d;r(2,0,2,34,WOOD);r(4,2,12,16,GOLD);r(4,2,12,1,'#f4d26a');r(7,5,6,1,RED);r(7,8,6,1,RED);r(9,5,1,7,RED);r(4,18,12,2,RED)},
 coins:d=>{const{r,ci,p}=d;r(2,14,28,4,WOODL);r(2,14,28,1,'#a5703f');r(4,18,2,6,WOOD);r(26,18,2,6,WOOD);for(const x of[7,13,19,25]){for(let y=4;y<14;y+=2){ci(x,y,1,GOLD)}r(x,2,1,2,RED)}},
 pots:d=>{const{r,el}=d;for(const[x,y,s]of[[7,18,5],[18,18,5],[12,9,4],[26,20,3]]){el(x,y,s,s+1,'#8fc0a6');el(x-1,y-2,Math.max(1,s-3),1,'#c4e2d2');r(x-2,y-s-2,4,2,'#6a9a80')}},
 logs:d=>{const{r,ci}=d;for(const[x,y]of[[6,18],[14,18],[22,18],[10,11],[18,11]]){ci(x,y,4,'#8a5a32');ci(x,y,3,'#c09050');ci(x,y,1,'#8a5a32')}},
 tilestack:d=>{const{r}=d;for(let i=0;i<5;i++){r(3,20-i*3,12,3,'#5d6873');r(3,20-i*3,12,1,'#8592a0')}for(let i=0;i<4;i++){r(17,20-i*3,12,3,'#b8603a');r(17,20-i*3,12,1,'#d8805a')}},
 jars:d=>{const{r,el}=d;for(const[x,y]of[[7,16],[18,16],[12,8]]){el(x,y,6,6,'#6b4430');el(x,y-2,4,2,'#8a5a32');r(x-3,y-8,6,2,'#c2412d');r(x-4,y-1,8,4,'#efe3c0');r(x-2,y,4,1,INK)}},
 silkrack:d=>{const{r}=d;r(2,4,2,22,WOOD);r(28,4,2,22,WOOD);r(2,4,28,2,WOOD);r(5,6,7,16,'#c8324a');r(13,6,7,14,'#e0a63a');r(21,6,6,17,'#3b5590');r(5,6,7,1,'#e8607a')},
 baskets:d=>{const{r,el}=d;for(const[x,y]of[[8,16],[22,16],[15,9]]){el(x,y,6,5,'#a8823a');r(x-6,y-2,12,1,'#c8a050');el(x,y-3,5,2,'#3f8a46')}},
 salt:d=>{const{el}=d;for(const[x,y,s]of[[8,18,6],[20,18,7],[14,12,5]]){el(x,y,s,s-1,'#e8e8e0');el(x-1,y-2,s-3,s-4,'#ffffff')}},
 net:d=>{const{r,p}=d;r(2,2,2,24,WOOD);r(28,2,2,24,WOOD);r(2,2,28,2,WOOD);for(let y=5;y<24;y+=3)for(let x=5;x<28;x+=3)p(x,y,'#6a7a6a');for(let x=5;x<28;x+=3)r(x,4,1,18,'rgba(90,110,90,.6)');r(10,16,5,3,'#8aa0b0');r(18,12,5,3,'#8aa0b0')},
 cart:d=>{const{r,ci}=d;r(4,10,22,8,WOODL);r(4,10,22,1,'#a5703f');r(6,6,6,4,'#5a5e66');r(13,5,6,5,'#8e8676');r(19,7,5,3,'#c8743a');ci(9,20,4,WOOD);ci(9,20,2,'#a5703f');ci(22,20,4,WOOD);ci(22,20,2,'#a5703f');r(26,12,6,2,WOOD)},
 hides:d=>{const{r}=d;r(2,2,28,2,WOOD);r(2,2,2,24,WOOD);r(28,2,2,24,WOOD);r(6,4,9,14,'#a8703a');r(7,5,7,12,'#c89058');r(18,4,8,12,'#8a5a32');r(19,5,6,10,'#a8703a')},
 trough:d=>{const{r}=d;r(2,14,28,6,WOODL);r(3,15,26,3,'#4f9ad8');r(4,20,2,4,WOOD);r(26,20,2,4,WOOD);r(4,8,8,6,'#d8b860');r(4,8,8,1,'#efd890')}};
export const PROPS={teahouse:['table'],jiulou:['jars'],den:['dicebanner'],yamen:['drum'],temple:['incense'],academy:['stele'],exchange:['coins'],market:['stall'],
 garrison:['rack'],escort:['rack'],wharf:['crates'],port:['crates'],kiln:['pots'],saw:['logs'],woodcut:['logs'],tilekiln:['tilestack'],brew:['jars'],silk:['silkrack'],worm:['silkrack'],
 teawk:['baskets'],saltw:['salt'],fishery:['net'],mine:['cart'],hunter:['hides'],ranch:['trough']};
export function signTextures(add){for(const k in SIGNS)add('sg_'+k,board(...SIGNS[k]));for(const k in PR)add('pp_'+k,mk(32,30,PR[k],1))}
