// foreign.js (v0.97, Alvin: "the other tribes should get their buildings too"): original pixel art for the peoples beyond
// the Song borders. Tangut Xia: rammed-earth houses with flat roofs, white stupas, earthen towers. Khitan Liao: felt
// yurts and grey brick cities with dense-eave pagodas. Jurchen Jin: log palisades, timber halls, black banners.
// Qingtang Tibetans: stone watchtowers and prayer flags. Plus realm-map scenery: nomad camps, hamlets, landmarks.
import {mk,BLD,SP} from './art.js';

const FELT='#ece4d0',FELTD='#cfc4aa',FELTL='#fbf6ea',EARTH='#c9a46a',EARTHD='#a8844e',EARTHL='#dcbc84',LOG='#7a5232',LOGD='#553620';
// a felt yurt: lattice wall, dome roof, crown ring, a painted door, a wisp of smoke
function yurt(d,cx,by,R,o={}){const{r,p,el}=d;const H=Math.round(R*.55);
 el(cx,by+1,R+2,3,'rgba(0,0,0,.22)');r(cx-R,by-H,R*2,H,o.felt||FELT);r(cx-R,by-H,R*2,1,FELTL);r(cx-R,by-3,R*2,3,FELTD);
 for(let x=cx-R+2;x<cx+R-1;x+=4)r(x,by-H+2,1,H-5,FELTD);r(cx-R,by-Math.round(H*.55),R*2,1,o.band||'#b8342a');
 for(let i=0;i<R;i++){const w=Math.round(Math.sqrt(1-(i/R)**2)*R);r(cx-w,by-H-i*.85|0,w*2,1,i<2?FELTD:i>R-3?FELTL:(o.felt||FELT))}
 r(cx-3,by-H-Math.round(R*.85)-1,6,2,LOGD);r(cx-2,by-H-Math.round(R*.85)-2,4,1,'#8a6a40');
 for(let k=0;k<3;k++)p(cx+(k%2),by-H-Math.round(R*.85)-4-k*2,'rgba(230,230,230,.55)');
 const dw=Math.max(4,Math.round(R*.4));r(cx-dw/2|0,by-H+3,dw,H-3,o.door||'#c2412d');r(cx-dw/2|0,by-H+3,dw,1,'#e0a63a');p(cx,by-H+6,'#e0a63a')}
// a Tangut earth house: rammed-earth walls, flat roof with a low parapet and beam ends, small windows
function earth(d,x,by,w,h,o={}){const{r,p}=d;d.sh(x+w/2,by,w/2+2,3);r(x,by-h,w,h,EARTH);r(x,by-h,w,2,EARTHL);r(x,by-4,w,4,EARTHD);
 for(let k=0;k<h-6;k+=6)r(x,by-h+4+k,w,1,'#bf9a60');r(x-1,by-h-3,w+2,3,EARTHD);r(x-1,by-h-3,w+2,1,EARTHL);for(let i=x+1;i<x+w;i+=4)p(i,by-h+1,LOGD);
 for(let i=x+4;i<x+w-6;i+=Math.max(8,w/3|0))r(i,by-h+7,4,4,'#3a2a20');if(o.door!==false)r(x+(w/2|0)-3,by-11,6,11,'#5a3a22');
 if(o.flag){r(x+w-4,by-h-14,1,12,LOGD);for(let k=0;k<4;k++)r(x+w-3,by-h-14+k*3,5,2,['#3b5590','#f1e9d6','#c2412d','#4f8a4a'][k])}}
// white stupa: stepped base, bell body, square harmika, spire of gold rings
function stupa(d,cx,by,s=1){const{r,p,el}=d;const S=v=>Math.round(v*s);el(cx,by+1,S(14),3,'rgba(0,0,0,.2)');
 r(cx-S(14),by-S(5),S(28),S(5),'#e8e2d2');r(cx-S(11),by-S(9),S(22),S(4),'#f4f0e4');r(cx-S(11),by-S(9),S(22),1,'#ffffff');
 el(cx,by-S(16),S(9),S(8),'#f4f0e4');el(cx-S(2),by-S(18),S(4),S(4),'#ffffff');r(cx-S(9),by-S(10),S(18),2,'#d8d0bc');
 r(cx-S(3),by-S(27),S(6),S(4),'#e8e2d2');for(let k=0;k<5;k++)r(cx-S(2)+(k>2?1:0),by-S(30)-k*S(3),S(4)-(k>2?2:0),S(2),k%2?'#a07418':'#e0a63a');p(cx,by-S(30)-S(16),'#f4d26a')}
// Liao dense-eave brick pagoda: tall grey shaft, many close eaves, a bronze finial
function pagoda(d,cx,by,h){const{r,p}=d;r(cx-6,by-8,12,8,'#8a8a84');r(cx-5,by-h,10,h-8,'#9a9890');r(cx-5,by-h,1,h-8,'#b0aea6');
 for(let y=by-h+2;y<by-10;y+=4){r(cx-8,y,16,2,'#3b434b');r(cx-7,y,14,1,'#5d6873')}r(cx-2,by-h-8,4,8,'#a07418');p(cx,by-h-10,'#e0a63a');r(cx-2,by-14,4,5,'#3a2a20')}
// Jurchen log palisade with sharpened tops
function palisade(d,x,by,w,h=14){const{r,p}=d;for(let i=x;i<x+w;i+=3){r(i,by-h,2,h,i%6?LOG:LOGD);p(i,by-h-1,LOGD);p(i+1,by-h,'#9a7048')}r(x,by-h+4,w,1,LOGD);r(x,by-4,w,1,LOGD)}
// timber hall with a dark hip roof and a black banner
function hall(d,x,by,w,h,o={}){const{r,p}=d;d.sh(x+w/2,by,w/2+2,3);r(x,by-h,w,h,'#8a6040');for(let i=x;i<x+w;i+=5)r(i,by-h,1,h,LOGD);
 r(x+(w/2|0)-4,by-12,8,12,'#3a2a20');const R={b:'#47515b',d:'#2a3036',l:'#66737f'};d.roof(x-4,by-h-9,w+8,10,R);
 if(o.banner){r(x+w+3,by-h-22,1,22,'#3a2a20');r(x+w+4,by-h-22,7,6,'#1d1d1d');r(x+w+5,by-h-20,5,1,'#e8e0cc')}}
// stone watchtower (Qingtang / beacon)
function tower(d,cx,by,h){const{r,p}=d;d.sh(cx,by,9,3);r(cx-7,by-h,14,h,'#9a9488');r(cx-7,by-h,14,2,'#b8b2a4');for(let y=by-h+4;y<by;y+=4)for(let x=cx-7+((y>>2)%2)*3;x<cx+7;x+=6)r(x,y,5,1,'#847e72');
 for(let x=cx-8;x<cx+8;x+=4)r(x,by-h-3,2,3,'#9a9488');r(cx-2,by-h+6,4,5,'#2a2420');r(cx-3,by-9,6,9,'#3a2a20')}
function flags(d,x0,y0,x1,y1){const{p,r}=d;const n=Math.max(2,Math.abs(x1-x0)/3|0);for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n+Math.sin(i/n*Math.PI)*3);r(x,y,2,3,['#3b5590','#f1e9d6','#c2412d','#4f8a4a','#e0a63a'][i%5])}}

// ---- houses inside foreign cities (same sizes as the Song houses: 104 wide) ----
BLD.XH1=mk(104,100,d=>{earth(d,22,92,58,30,{flag:1});earth(d,6,92,20,18,{door:false});const{r,p}=d;
 for(let k=0;k<4;k++)r(70+k*3,62-k*7,1,30,LOG);r(82,70,12,22,'#d8c8a0');r(82,70,12,1,'#a8845a');p(88,80,'#7a5a3a');// a ladder and a drying hide
 for(let x=4;x<100;x+=3)r(x,94,1,4,'#a8845a');r(4,95,96,1,'#8a6a48')},1);
BLD.XH2=mk(104,108,d=>{const{r}=d;r(2,92,100,12,EARTHD);r(2,92,100,2,EARTHL);earth(d,12,92,48,34,{flag:1});earth(d,62,92,30,24);stupa(d,84,64,.6);r(44,98,16,6,'#5a3a22')},1);
BLD.XH3=mk(104,128,d=>{earth(d,10,120,84,34);earth(d,22,86,60,26,{door:false,flag:1});const{r}=d;r(14,104,76,4,'#8a2420');for(let x=16;x<88;x+=6)r(x,104,3,10,'#e8d8b0');stupa(d,52,58,.7)},1);
BLD.YH1=mk(104,100,d=>{yurt(d,40,90,24);yurt(d,82,92,14,{felt:'#e4dcc4',door:'#3b5590'});const{r,p}=d;for(let x=4;x<100;x+=4)r(x,92,1,6,'#8a6a40');r(4,94,96,1,'#7a5a30');r(8,74,10,8,'#6b4430');r(8,74,10,1,'#8a6040');p(12,70,'#a8885a')},1);
BLD.YH2=mk(104,108,d=>{yurt(d,30,98,22);yurt(d,72,96,20,{band:'#3b5590',door:'#e0a63a'});const{r}=d;r(50,74,2,26,LOG);r(46,72,10,2,LOGD);r(8,100,24,4,'#6b4430');r(10,98,4,8,'#3a2a20');r(26,98,4,8,'#3a2a20')},1);// a cart beside
BLD.YH3=mk(104,128,d=>{palisade(d,2,124,100,16);hall(d,16,108,72,30,{banner:1});yurt(d,92,108,10)},1);

// ---- realm-map cities (64 wide like the Song city icons) ----
SP.c_xia=mk(64,80,d=>{const{r,p}=d;d.sh(32,76,31,4);r(2,30,60,44,EARTH);r(6,34,52,36,'#d8bc8a');for(let x=2;x<62;x+=5)r(x,27,3,3,EARTH);r(2,30,60,2,EARTHL);r(2,70,60,4,EARTHD);
 for(const[x,y,w,h]of[[9,48,13,9],[26,46,12,10],[42,50,13,8],[12,62,12,7],[40,62,14,7]]){r(x,y,w,h,EARTH);r(x-1,y-2,w+2,2,EARTHD);r(x+3,y+3,3,3,'#3a2a20')}
 stupa(d,32,44,.75);for(const x of[0,54]){r(x,18,10,14,EARTH);r(x,18,10,2,EARTHL);for(let i=x;i<x+10;i+=3)r(i,15,2,3,EARTH)}r(28,62,8,12,'#5a3a22')},1);
SP.c_liao=mk(64,80,d=>{const{r}=d;d.sh(32,76,31,4);const wc='#8f8c84';r(4,32,56,42,wc);r(8,36,48,34,'#c0b496');for(let x=4;x<60;x+=4)r(x,30,2,2,wc);r(4,72,56,2,'#6f6c64');
 for(const[x,y]of[[10,48],[38,50],[12,62]]){d.wall(x,y+4,12,6,'#e8e0cc');d.roof(x,y,12,4,{b:'#47515b',d:'#2a3036',l:'#66737f'})}pagoda(d,32,66,44);
 yurt(d,6,78,6);yurt(d,58,78,6);r(28,64,8,10,'#3a2a20')},1);
SP.c_jin=mk(64,80,d=>{const{r}=d;d.sh(32,76,31,4);palisade(d,2,74,60,22);hall(d,14,62,36,16,{banner:1});yurt(d,10,74,6);yurt(d,52,74,7,{band:'#1d1d1d'});
 for(const x of[4,56]){r(x,30,6,24,LOG);r(x-1,28,8,3,LOGD);r(x+1,24,1,4,'#3a2a20');r(x+2,24,5,3,'#1d1d1d')}r(28,62,8,12,'#3a2a20')},1);
SP.c_tubo=mk(64,80,d=>{d.sh(32,76,31,4);tower(d,16,74,34);tower(d,46,74,26);const{r}=d;r(8,60,48,14,'#9a9488');r(8,60,48,2,'#b8b2a4');r(28,64,8,10,'#3a2a20');flags(d,16,40,46,48)},1);
// the Bridge tool's icon (v1.02)
if(SP.bridgeH)BLD.bridge=SP.bridgeH;
// ---- realm scenery ----
SP.nomad=mk(48,40,d=>{yurt(d,13,34,9);yurt(d,32,36,11,{band:'#3b5590'});const{r,p}=d;for(let x=1;x<47;x+=3)r(x,37,1,3,'#8a6a40');r(40,24,1,12,LOGD);r(41,24,5,4,'#1d1d1d');p(4,30,'#6b4430');p(5,30,'#6b4430')},1);
SP.xiafarm=mk(40,36,d=>{earth(d,4,32,16,11);earth(d,22,32,12,8,{door:false});const{r}=d;for(let y=2;y<12;y+=2)r(4,y,30,1,y%4?'#9ab050':'#7a9a3a')},1);
SP.stupaL=mk(36,52,d=>{stupa(d,18,50,1.1);flags(d,2,20,34,22)},1);
SP.beacon=mk(24,52,d=>{tower(d,12,50,32);const{r}=d;r(8,14,8,3,'#c2412d');r(10,11,4,3,'#e0a63a')},1);
SP.watch=mk(28,48,d=>{tower(d,14,46,26);flags(d,2,16,26,18)},1);
SP.shrine=mk(32,40,d=>{const{r}=d;d.sh(16,37,13,3);r(6,24,20,12,'#d8c8a0');r(6,24,20,1,'#f1e9d6');d.roof(3,16,26,9,{b:'#3e7d64',d:'#285444',l:'#62a388'});r(13,28,6,8,'#8a2420');r(2,30,2,8,'#b8342a');r(28,30,2,8,'#b8342a')},1);
SP.hamlet=mk(40,36,d=>{const{r}=d;d.sh(20,33,18,3);for(const[x,y,w]of[[4,16,12],[20,12,14]]){d.wall(x,y+5,w,7);d.roof(x-1,y,w+2,6,{b:'#c9973f',d:'#9a7028',l:'#e2b65e'})}for(let y=26;y<34;y+=2)r(4,y,32,1,y%4?'#7aa04a':'#5f8a3a')},1);

// which look a city has: by who holds it now
export function styleOf(realm){return realm=='xia'?'X':realm=='liao'||realm=='jin'?'Y':''}
