import {profile} from './regalia.js';
// chars.js: chibi people (24x32), big trees, bushes and rocks. Drawn in code, outlined, softly shadowed.
import {figure as wenFig} from './grade.js';
import {mk,rnd} from './art.js';

export const SKIN=['#f2cfa6','#e8b98c','#d6a172'],SKD=['#d8a882','#c99a70','#b88458'];
export const shade=(c,f)=>{const n=parseInt(c.slice(1),16);const ch=k=>Math.max(0,Math.min(255,Math.round(((n>>k)&255)*f)));return'#'+((ch(16)<<16)|(ch(8)<<8)|ch(0)).toString(16).padStart(6,'0')};

// o: {skin, hair, style:'bun'|'short'|'long'|'top', robe, trim, legs, hat:null|'cone'|'futou'|'helm'|'cap'|'band'|'fur', pole, weapon:null|'spear'|'saber'|'staff', fan}
// Chibi people, 32x32, drawn from Song dress references: scholars in long round-collar robes and futou caps with long
// straight wings, soldiers in lamellar over red padded robes with an aventail helmet, merchants in soft-tailed caps,
// working folk in short jackets and trousers, women in knee-length beizi over skirts. Walk cycles have 4 frames + idle.
// o: {skin,hair,style:'bun'|'twin'|'short'|'top', robe, trim, legs, len:'long'|'knee'|'short', hat:'futou'|'soft'|'helm'|'bamboo'|'jin'|'band'|'fur'|null,
//     armor, beizi:color, belt, pole, weapon:'spear'|'saber'|'staff', fan, purse, jade, basket}
// o.q2walk: the walk frames come from the supplied people sheets (src/q2/atlas.js, src/cast.js), so they are left blank here
export function chibi(o){const F={};const sk=SKIN[o.skin||0],skd=SKD[o.skin||0],hr=o.hair||'#2a1a10',hrl=shade(hr,1.7),rb=o.robe,rbd=shade(rb,.7),rbl=shade(rb,1.2),tr=o.trim||shade(rb,.55),lg=o.legs||'#3a2a20',len=o.len||'knee';
 // Slim proportions: about 1.3 tiles tall, head under a third of the height, narrow shoulders, long legs.
 // pose: a fighting frame drawn side-on on a wider sheet (88px, body centred) with the arm and weapon really moving
 const draw=(dir,f,pose)=>squash(draw0(dir,f,pose));const draw0=(dir,f,pose)=>mk(pose?88:32,50,(D)=>{const X=pose?32+(pose.lean||0):4,Y=8;const st=pose?pose.st||0:f=='i'?0:[1,0,-1,0][f],oy=pose?(pose.dip||0):f=='i'||f%2==0?0:-1,side=pose?true:dir=='side',back=pose?false:dir=='up';
  const r=(x,y,w,h,c)=>D.r(x+X,y+oy+Y,w,h,c),p=(x,y,c)=>D.p(x+X,y+oy+Y,c),rl=(x,y,w,h,c)=>D.r(x+X,y+Y,w,h,c),pl=(x,y,c)=>D.p(x+X,y+Y,c);D.el(pose?X+12:16,38+Y,6,2,'rgba(0,0,0,.26)');
  // ---- legs and feet (not bobbing) ----
  const hem=len=='long'?35:len=='knee'?30:26;const shoe=o.boots||'#1d140e',lgd=shade(lg,.75);
  if(side){const a=10+st*2,b=12-st*2;rl(b,hem-1,2,37-hem,lgd);rl(a,hem-1,2,37-hem,lg);rl(a,37,3,1,shoe);rl(b,37,3,1,shoe);rl(a,36,2,1,shoe);rl(b,36,2,1,shoe);if(o.boots){rl(a,34,2,2,shoe);rl(b,34,2,2,shoe)}}
  else{const la=st>0?1:0,ra=st<0?1:0;rl(9,hem-1,2,37-hem-la,lg);rl(13,hem-1,2,37-hem-ra,lg);rl(10,hem-1,1,37-hem-la,lgd);rl(14,hem-1,1,37-hem-ra,lgd);rl(9,37-la,2,1,shoe);rl(13,37-ra,2,1,shoe);rl(9,36-la,2,1,shoe);rl(13,36-ra,2,1,shoe);if(o.boots){rl(9,34-la,2,2,shoe);rl(13,34-ra,2,2,shoe)}}
  // ---- cape (behind) ----
  if(o.cape){const cp=o.cape,cpd=shade(cp,.7);if(back){r(6,14,12,hem-12,cp);r(6,14,12,1,shade(cp,1.2));r(16,14,2,hem-12,cpd)}else if(side){r(7,14,3,hem-13,cpd)}else{r(6,14,2,hem-14,cpd);r(16,14,2,hem-14,cpd);r(6,hem-1,2,1,shade(cp,.5));r(16,hem-1,2,1,shade(cp,.5))}}
  // ---- robe / jacket body ----
  r(8,14,8,hem-14,rb);if(len!='short')r(7,21,10,hem-21,rb);if(len=='long'){r(6,29,12,hem-29,rb);r(6,hem-1,12,1,rbd)}
  r(15,14,1,hem-14,rbd);if(len!='short')r(16,21,1,hem-21,rbd);r(8,15,1,hem-16,rbl);r(7,hem-1,10,1,rbd);r(8,14,8,1,rbl);
  if(len=='long'&&!side&&st){p(st>0?7:16,hem-1,rbl)}
  if(o.beizi&&!back){const bz=o.beizi;r(7,15,2,hem-16,bz);r(15,15,2,hem-16,bz);r(9,15,1,hem-16,shade(bz,.6));r(14,15,1,hem-16,shade(bz,.6))}
  if(o.lapel=='left'&&!back&&!side){for(let i=0;i<5;i++)p(14-i,14+i,tr);r(8,14,1,1,tr)}
  if(o.fur&&!back){r(7,hem-2,10,2,o.fur);r(8,14,8,1,o.fur);if(!side){r(7,14,1,6,o.fur);r(16,14,1,6,o.fur)}}
  if(!back&&!side&&o.lapel!='left'){if(o.round){r(10,14,4,1,tr);p(10,15,tr);p(13,15,tr)}else{p(10,14,tr);p(11,15,tr);p(12,16,tr);p(13,15,tr);p(14,14,tr)}}
  if(o.belt||o.round){r(8,21,8,1,o.beltc||'#2a1a10');if(len!='short')r(7,21,1,1,o.beltc||'#2a1a10');if(o.jade&&!back){p(10,22,'#7fc8a0');p(10,23,'#5aa880')}if(o.purse){r(13,22,2,3,'#8a5a32');p(13,22,'#e0a63a')}}
  if(o.armor){const AC={iron:['#5a6068','#2e3238','#9aa0a8'],gold:['#e0b040','#a07818','#fff0a0'],leather:['#8a5a32','#5a3a22','#b07848'],black:['#4a4a56','#26262e','#e0a63a']}[o.armor]||['#9aa2aa','#6a7078','#c8ccd0'];const s1=AC[0],s2=AC[1],s3=AC[2];for(let yy=14;yy<22;yy+=2)for(let xx=8;xx<16;xx+=2){p(xx+(yy%4?1:0),yy,s1);p(xx+(yy%4?1:0),yy+1,s2)}r(8,14,8,1,s3);
   r(6,14,3,3,s2);r(15,14,3,3,s2);r(6,14,3,1,s3);r(15,14,3,1,s3);r(8,22,8,1,'#5a3a22');r(8,23,8,3,shade(rb,.9));for(let xx=8;xx<16;xx+=2)p(xx,24,s1)}
  if(o.armor&&o.skirt&&!side){const AC={gold:['#e0b040','#a07818'],black:['#4a4a56','#26262e']}[o.armor]||['#9aa2aa','#6a7078'];for(let yy=26;yy<hem-1;yy+=2)for(let xx=7;xx<17;xx+=2){p(xx+(yy%4?1:0),yy,AC[0]);p(xx+(yy%4?1:0),yy+1,AC[1])}r(11,26,2,hem-27,shade(rb,.85))}
  // chest mirror (huxin jing) and beast-head shoulder guards (tunshou), a knotted silk scarf at the throat
  if(o.mirror&&!back&&!side){r(11,16,2,3,o.mirror);r(10,17,4,1,o.mirror);p(11,16,'#ffffff');p(12,18,shade(o.mirror,.6))}
  if(o.scarf&&!back){r(9,13,6,2,o.scarf);if(!side){p(12,15,shade(o.scarf,.7));r(11,16,1,3,o.scarf);r(13,16,1,2,o.scarf)}}
  // ---- arms (swing opposite the legs) ----
  if(side&&pose){}else if(o.hug&&!side){// v1.19: both arms bent to hold a load against the chest (hands are drawn over the load)
   if(back){r(5,15,2,6,rb);r(17,15,2,6,rbd);r(5,20,2,1,rbd);r(17,20,2,1,shade(rb,.55))}else{r(6,15,2,4,rb);r(7,18,2,3,rb);r(16,15,2,4,rbd);r(15,18,2,3,rbd)}}else if(side){const ax=11+st*-2;r(ax,15,3,7,rbd);r(ax,15,1,7,rb);r(ax,22,3,2,sk)}else{const al=-st,ar=st;r(6,15+al,2,7,o.armor&&o.armor!='leather'?(o.armor=='gold'?'#a07818':'#6a7078'):rb);r(16,15+ar,2,7,o.armor&&o.armor!='leather'?(o.armor=='gold'?'#806010':'#5a6068'):rbd);r(6,22+al,2,2,sk);r(16,22+ar,2,2,skd)}
  if(o.pads){const pc=o.pads,pd=shade(pc,.6);if(side){r(10,14,4,3,pc);p(13,15,pd)}else if(!back){r(5,14,3,3,pc);r(16,14,3,3,pc);p(6,15,pd);p(17,15,pd);p(5,16,'#ffffff');p(18,16,'#ffffff')}else{r(5,14,3,3,pc);r(16,14,3,3,pc)}}
  // ---- head ----
  const fs=o.face||'round',bald=o.style=='bald'||o.style=='jurchen'||o.style=='tangut';
  r(10,13,4,1,skd);
  if(fs=='long'){r(8,3,8,10,sk);r(7,5,10,6,sk)}else if(fs=='wide'){r(7,4,10,9,sk);r(6,6,12,5,sk)}else{r(8,4,8,9,sk);r(7,5,10,7,sk)}r(15,5,1,7,skd);r(9,12,6,1,skd);
  if(bald){r(8,2,8,3,sk);r(9,2,3,1,shade(sk,1.08));if(!back){r(7,5,1,3,hr);r(16,5,1,3,hr)}else r(7,6,10,3,hr)}
  else{r(7,2,10,3,hr);r(8,1,8,1,hr);r(9,2,4,1,hrl);if(back){r(7,2,10,10,hr);r(9,3,3,1,hrl)}else if(side){r(7,2,6,9,hr);r(7,7,2,5,hr)}else{r(7,4,1,5,hr);r(16,4,1,5,hr);if(o.fringe=='side'){r(8,4,5,2,hr)}else if(o.fringe=='part'){r(8,4,3,1,hr);r(13,4,3,1,hr)}else r(9,5,3,1,hr)}}
  if(o.style=='jurchen'){// shaved crown; the rest braided: a braid behind each ear and a queue at the back
   if(back){r(11,4,2,12,hr);p(11,15,'#c2412d');p(12,15,'#c2412d')}else if(side){r(9,6,2,9,hr);p(9,14,'#c2412d')}else{r(6,6,1,8,hr);r(17,6,1,8,hr);p(6,13,'#c2412d');p(17,13,'#c2412d')}}
  if(o.style=='tangut'){// Tangut tufa: crown shaved, a fringe left across the brow and down the temples
   if(!back){r(8,4,8,1,hr);r(7,4,1,4,hr);r(16,4,1,4,hr);if(!side)p(12,5,hr)}else r(7,7,10,2,hr)}
  if(o.style=='bun'||o.style=='top'){r(10,-1,4,3,hr);p(11,-1,hrl);if(o.style=='bun'){p(14,0,o.pin||'#e0a63a');p(15,-1,o.pin||'#e0a63a')}}
  if(o.style=='twin'){r(5,2,3,3,hr);r(16,2,3,3,hr);p(6,2,hrl);p(17,2,hrl);p(7,5,o.pin||'#c2412d');p(16,5,o.pin||'#c2412d')}
  if(o.style=='long'&&!side){r(6,5,1,11,hr);r(17,5,1,11,hr);if(back)r(8,10,8,7,hr)}else if(o.style=='long'&&side)r(7,7,3,10,hr);
  if(o.style=='tail'){if(back){r(11,10,2,7,hr)}else if(side){r(5,6,2,7,hr)}else{r(17,6,1,6,hr)}}
  if(o.style=='coil'){r(7,0,10,3,hr);r(9,-1,6,1,hr);p(10,0,hrl);p(14,0,hrl);if(!back)p(17,2,o.pin||'#7fc8a0')}
  // ---- face: eyes, brows, mouth, beard, age ----
  if(!back){const E=o.eyes||'big',ink='#2a1a10';
   const eye=(x)=>{if(E=='dot')p(x,9,ink);else if(E=='narrow')r(x,9,2,1,ink);else if(E=='smile'){p(x,9,ink);p(x+1,8,ink)}else if(E=='sleepy'){r(x,9,2,1,ink)}else if(E=='wide'){r(x,7,1,3,ink);p(x+1,8,'#ffffff')}else{r(x,8,1,2,ink)}};
   const brow=(x,left)=>{const B=o.brow;if(!B)return;const bc=o.browc||hr;if(B=='thin')r(x,6,2,1,bc);else if(B=='thick')r(x,6,2,1,bc),p(left?x-1:x+2,6,bc);else if(B=='angry'){p(left?x:x+1,6,bc);p(left?x+1:x,7,bc)}else if(B=='worried'){p(left?x+1:x,6,bc);p(left?x:x+1,7,bc)}};
   if(side){eye(14);brow(14,0);if(o.blush!==false)p(15,10,'#e89a8a');if(o.mouth=='open')p(15,11,'#7a2a20')}
   else{eye(9);eye(14);brow(9,1);brow(13,0);if(o.blush!==false){p(8,10,'#e89a8a');p(15,10,'#e89a8a')}
    const M=o.mouth||'flat';if(M=='smile'){p(10,10,skd);r(11,11,2,1,'#7a2a20');p(13,10,skd)}else if(M=='open'){r(11,10,2,2,'#7a2a20')}else if(M=='frown'){p(10,11,skd);r(11,10,2,1,'#7a2a20');p(13,11,skd)}else{r(11,11,2,1,skd)}
    if(o.elder){p(8,8,skd);p(15,8,skd);p(9,11,skd);p(14,11,skd)}if(o.mole)p(o.mole>10?14:9,10,'#5a3a2a')}
   const bc=o.beardc||hr;if(o.beard=='mustache'){side?r(14,10,2,1,bc):(r(9,10,2,1,bc),r(13,10,2,1,bc))}else if(o.beard=='goatee'){side?r(14,11,2,3,bc):r(11,12,2,3,bc)}else if(o.beard=='full'){if(side)r(12,9,4,5,bc);else{r(8,9,8,5,bc);r(10,11,4,1,'#7a2a20')}}else if(o.beard=='long'){if(side)r(13,10,2,7,bc);else{r(9,10,2,1,bc);r(13,10,2,1,bc);r(10,12,4,6,bc)}}}
  // ---- headwear ----
  const h=o.hat,K='#161616';
  if(h=='futou'){r(7,0,10,5,K);r(9,-2,6,3,K);p(10,0,'#3a3a3a');if(side){r(1,3,6,1,K)}else{r(-3,3,10,1,K);r(17,3,10,1,K);p(-3,2,K);p(26,2,K)}}
  if(h=='soft'){r(7,0,10,5,'#2a2420');r(9,-2,6,3,'#2a2420');p(10,-1,'#4a4440');if(back||side){r(side?6:9,5,1,8,'#2a2420');if(!side)r(14,5,1,8,'#2a2420')}}
  if(h=='jin'){r(7,0,10,5,'#2f3a4a');r(8,-1,8,1,'#2f3a4a');r(7,4,10,1,'#1f2a3a');if(back)r(11,5,2,5,'#2f3a4a')}
  if(h=='helm'){const s1='#9aa2aa',s2='#6a7078';r(7,-1,10,5,s1);r(8,-2,8,1,'#c8ccd0');r(7,3,10,1,s2);r(11,-5,2,3,'#c2412d');p(10,-4,'#c2412d');
   for(let yy=4;yy<12;yy+=2){if(back){r(7,yy,10,1,s2);r(7,yy+1,10,1,s1)}else{r(6,yy,2,1,s2);r(16,yy,2,1,s2);r(6,yy+1,2,1,s1);r(16,yy+1,2,1,s1)}}}
  if(h=='doumou'){const HC={gold:['#e0b040','#a07818','#fff0a0'],black:['#3a3a44','#1d1d24','#e0a63a']}[o.helmc]||['#9aa2aa','#6a7078','#d0d4d8'];const[a1,a2,a3]=HC;
   r(8,-2,8,1,a1);r(7,-1,10,4,a1);r(8,-1,3,1,a3);r(6,3,12,1,a2);r(11,-5,2,3,'#c2412d');p(10,-4,'#c2412d');p(13,-3,'#a8301f');p(11,-6,a3);if(o.helmc)r(7,2,10,1,a3);
   const fl=o.flapc||a2;if(back)r(7,4,10,9,fl);else if(side)r(7,4,4,9,fl);else{r(6,4,2,9,fl);r(16,4,2,9,fl)}for(let yy=6;yy<13;yy+=2){if(back)r(7,yy,10,1,shade(fl,.75));else if(!side){p(6,yy,shade(fl,.75));p(17,yy,shade(fl,.75))}}}
  if(h=='helmg'||h=='helmw'){const s1='#e0b040',s2='#a07818';r(7,-1,10,5,s1);r(8,-2,8,1,'#fff0a0');r(7,3,10,1,s2);r(11,-7,2,6,'#c2412d');p(10,-6,'#e0563a');p(13,-5,'#a8301f');p(11,-8,'#e0563a');if(h=='helmw'&&!back){r(3,-1,4,1,s1);r(2,-2,3,1,s1);p(1,-3,'#fff0a0');r(17,-1,4,1,s1);r(19,-2,3,1,s1);p(22,-3,'#fff0a0')}
   for(let yy=4;yy<12;yy+=2){if(back){r(7,yy,10,1,s2);r(7,yy+1,10,1,s1)}else{r(6,yy,2,1,s2);r(16,yy,2,1,s2);r(6,yy+1,2,1,s1);r(16,yy+1,2,1,s1)}}}
  if(h=='bamboo'){r(2,3,20,2,'#d8c38a');r(4,2,16,1,'#e8d49a');r(7,0,10,2,'#e8d49a');r(10,-1,4,1,'#f0e0b0');r(2,4,20,1,'#a89060');for(let x=4;x<21;x+=3)p(x,2,'#c0a870')}
  if(h=='band'){r(7,4,10,1,'#c2412d');if(back)r(11,5,1,4,'#c2412d');else p(6,5,'#c2412d')}
  if(h=='jinhelm'){r(7,-1,10,5,'#5a5a64');r(8,-1,8,1,'#8a8a94');r(9,0,2,1,'#a8a8b0');r(11,-5,2,4,'#3a3a44');p(11,-6,'#c2412d');p(12,-6,'#c2412d');p(12,-7,'#e0563a');if(!back){r(6,3,2,7,'#4a4a56');r(16,3,2,7,'#4a4a56');for(let y=4;y<10;y+=2){p(6,y,'#7a7a84');p(17,y,'#7a7a84')}}else r(7,3,10,7,'#4a4a56')}
  if(h=='felt'){r(9,-4,6,2,'#ece4d0');r(8,-2,8,3,'#ece4d0');r(9,-4,2,1,'#ffffff');r(6,1,12,2,'#d8ccb0');r(6,2,12,1,'#b8aa90');r(8,0,8,1,'#a8352a')}
  if(h=='turban'){r(6,-2,12,6,'#f0ece0');r(7,-1,10,1,'#d8d0c0');r(6,1,12,1,'#d8d0c0');r(6,3,12,1,'#c8c0b0');r(11,-3,2,2,'#c8a040')}
  if(h=='fur'){r(6,-1,12,5,'#8a6a48');r(7,-1,10,1,'#a88a68');for(let x=7;x<17;x+=2)p(x,3,'#6a4a30');r(5,3,2,6,'#8a6a48');r(17,3,2,6,'#8a6a48');if(back)r(11,4,2,10,'#2a1a10')}
  // ---- carried things ----
  if(pose){
   if(o.songRank){
    D.X.clearRect(X-1,Y-7,26,36);
    D.X.drawImage(profile(o.songRank),X-3,Y-6+oy,29,42);
    for(const dx of [10+st*2,12-st*2]){rl(dx-1,30,4,7,'#49302b');rl(dx-1,36,5,2,'#2d2020')}
   }
   drawPose(r,p,pose,o,{rb,rbd,sk,skd});if(pose.ouch&&!o.beard){p(15,11,'#7a2a20')}return}
  if(o.pole){r(-2,14,28,1,'#8a5a32');r(-2,15,5,5,'#a5703f');r(21,15,5,5,'#a5703f');r(-2,15,5,1,'#c8a070');r(21,15,5,1,'#c8a070');r(0,13,1,2,'#6b4430');r(23,13,1,2,'#6b4430')}
  if(o.basket&&!back){r(2,20,4,4,'#c9a860');r(2,20,4,1,'#e2c682');p(3,19,'#8a6a40')}
  if(o.weapon=='spear'){r(20,-1,1,38,'#6b4430');r(19,-4,3,3,'#c8ccd0');p(20,-5,'#e8ecf0');r(19,-1,3,2,'#c2412d')}
  if(o.tool=='hammer'){r(19,15+(st>0?-2:0),1,9,'#8a5a32');r(18,14+(st>0?-2:0),3,2,'#6a7078')}
  if(o.weapon=='saber'){r(19,15,1,12,'#c8ccd0');r(18,25,3,1,'#6b4430')}if(o.weapon=='staff')r(20,2,1,35,'#8a5a32');if(o.sheath&&!back){r(side?7:5,21,1,9,'#2a1a10');p(side?7:5,20,'#e0a63a');r(side?6:4,22,3,1,'#c8a050')}if(o.baton&&!back){r(side?15:17,17,1,6,'#e0a63a');p(side?15:17,16,'#fff0a0');p(side?15:17,23,'#c2412d')}if(o.sash&&!back&&!side){p(9,15,o.sash);p(10,16,o.sash);p(11,17,o.sash);p(12,18,o.sash);p(13,19,o.sash);p(14,20,o.sash)}
  if(o.fan&&!back){r(17,19+(-st>0?1:0),4,3,'#f4ecd0');p(18,20,'#3b5590');p(20,21,'#8a5a32')}
  if(o.abacus&&!back){r(1,18,5,4,'#6b4430');r(2,19,3,2,'#3a2a1c');p(2,19,'#e0a63a');p(4,20,'#e0a63a')}},1);
 for(const dir of['down','up','side']){for(let f=0;f<4;f++)F[dir+f]=o.q2walk?mk(32,50,()=>{}):draw(dir,f);F[dir+'i']=o.q2walk?mk(32,50,()=>{}):draw(dir,'i')}
 if(!o.nofight){Object.defineProperty(F,'outfit',{value:o});const w=weaponOf(o),P=POSES[w];for(let i=0;i<4;i++)F['a'+i]=draw('side',0,{...P[i],w});F.h=draw('side',0,{...POSES.hit,w,ouch:1});F.k=draw('side',0,{...POSES.block,w})}return F}

// ---------- fighting poses (Alvin: the fights must read properly) ----------
// Each weapon gets four attack frames: wind-up, strike, follow-through, recover; plus a flinch (h) and a block (k).
// lean shifts the body, st sets the stance (1 = front foot forward), H is the hand, a the weapon angle in degrees.
// v1.22 (Alvin's reference pictures): chibi proportions. The figure is drawn as before, then every other row of the
// lower robe and legs is dropped so the head becomes nearly half the height; the feet stay on the same baseline.
export const CHIBI={on:1,drop:[31,33,35,37,39,41,43]};
function squash(c){if(!CHIBI.on)return c;const w=c.width,h=c.height,x=c.getContext('2d'),src=x.getImageData(0,0,w,h),out=x.createImageData(w,h);const D=new Set(CHIBI.drop);
 let ty=h-1;for(let y=h-1;y>=0;y--){if(D.has(y))continue;out.data.set(src.data.subarray(y*w*4,(y+1)*w*4),ty*w*4);ty--}x.putImageData(out,0,0);return c}
export const weaponOf=o=>o.weapon||(o.sheath||o.baton?'saber':'fist');
const POSES={
 spear:[{lean:-2,st:-1,H:[7,20],a:-4},{lean:2,st:1,dip:1,H:[18,19],a:0},{lean:4,st:1,dip:1,H:[22,19],a:2},{lean:1,st:0,H:[13,20],a:0}],
 saber:[{lean:-1,st:-1,H:[8,8],a:-125},{lean:1,st:1,H:[16,11],a:-35},{lean:3,st:1,dip:1,H:[20,20],a:40},{lean:1,st:0,H:[15,22],a:80}],
 staff:[{lean:-1,st:-1,H:[8,16],a:-25},{lean:2,st:1,H:[18,17],a:5},{lean:3,st:1,dip:1,H:[20,19],a:25},{lean:1,st:0,H:[14,19],a:-5}],
 fist:[{lean:-1,st:0,H:[9,18],a:0},{lean:2,st:1,H:[20,16],a:0},{lean:3,st:1,H:[22,16],a:0},{lean:1,st:0,H:[14,19],a:0}],
 hit:{lean:-3,st:-1,H:[14,13],a:-80},block:{lean:-1,st:-1,H:[17,15],a:-88}};
function line(p,x0,y0,x1,y1,c,t=1){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++){const x=Math.round(x0+(x1-x0)*i/n),y=Math.round(y0+(y1-y0)*i/n);p(x,y,c);if(t>1)p(x,y+1,c)}}
function drawPose(r,p,P,o,C){const[hx,hy]=P.H,a=(P.a||0)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a),w=P.w,arm=o.armor&&o.armor!='leather'?(o.armor=='gold'?'#a07818':'#6a7078'):C.rbd;
 // weapon behind the hand first, then the arms over it
 if(w=='spear'){line(p,hx-ux*14,hy-uy*14,hx+ux*26,hy+uy*26,'#6b4430');line(p,hx-ux*14,hy-uy*14+1,hx+ux*26,hy+uy*26+1,'#4a2e1a');
  for(let k=26;k<32;k++){const x=Math.round(hx+ux*k),y=Math.round(hy+uy*k);p(x,y,k>29?'#f4f6f8':'#c8ccd4');if(k<30)p(x,y-1,'#d8dce4');if(k<29)p(x,y+1,'#8a8e96')}
  for(let k=22;k<25;k++){p(Math.round(hx+ux*k),Math.round(hy+uy*k)+2,'#c2412d');p(Math.round(hx+ux*k),Math.round(hy+uy*k)+3,'#a8352a')}}
 else if(w=='saber'){p(Math.round(hx-ux),Math.round(hy-uy),'#4a2a1a');p(Math.round(hx+uy),Math.round(hy-ux),'#c8a040');p(Math.round(hx-uy),Math.round(hy+ux),'#c8a040');
  for(let k=1;k<13;k++){const bend=k>8?(k-8)*.35:0;const x=hx+ux*k-uy*bend,y=hy+uy*k+ux*bend;p(Math.round(x),Math.round(y),k>10?'#ffffff':'#d8dce4');if(k<11)p(Math.round(x+uy),Math.round(y-ux),'#8a8e96')}}
 else if(w=='staff'){line(p,hx-ux*16,hy-uy*16,hx+ux*18,hy+uy*18,'#8a5a32');line(p,hx-ux*16,hy-uy*16+1,hx+ux*18,hy+uy*18+1,'#6b4430')}
 // the far arm reaches for the shaft on two-handed weapons; the near arm runs from the shoulder to the hand
 if(w=='spear'||w=='staff'){const bx=hx-ux*7,by=hy-uy*7;line(p,10,16,bx,by,shade(arm,.8),2);r(Math.round(bx)-1,Math.round(by),2,2,C.skd)}
 line(p,12,15,hx,hy,arm,2);line(p,12,16,hx,hy+1,arm);r(hx-1,hy-1,3,3,C.sk);p(hx+1,hy-1,C.skd);
 if(o.pads)r(10,14,4,3,o.pads)}

// Use the actual walking costume during combat. Keep the original hand
// positions and weapon arcs relative to the shoulder on the wider canvas.
export function actionFrame(scene,id,f,frames){
 const o=frames.outfit;
 if(!o||!(/^(a[0-3]|h|k)$/.test(f)))return null;
 const weapon=weaponOf(o),pose=f==='h'?POSES.hit:f==='k'?POSES.block:POSES[weapon][+f[1]];
 const key='c_'+id+'_side'+(pose.st>0?'1':pose.st<0?'3':'i');
 if(!scene.textures.exists(key))return null;
 const body=scene.textures.get(key).getSourceImage();
 const c=document.createElement('canvas');c.width=96;c.height=54;
 const ctx=c.getContext('2d'),lean=pose.lean||0;
 ctx.imageSmoothingEnabled=false;
 ctx.save();ctx.translate(48,50);ctx.transform(1,0,-lean/32,1,0,0);
 ctx.drawImage(body,-body.width/2,4-body.height+(pose.dip||0));ctx.restore();
 const x0=36+Math.round(lean*.55),y0=13+(pose.dip||0);
 const r=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x0+x,y0+y,w,h)};
 const p=(x,y,col)=>r(x,y,1,1,col);
 drawPose(r,p,{...pose,w:weapon},o,{rbd:shade(o.robe||'#805432',.75),sk:SKIN[o.skin||0],skd:SKD[o.skin||0]});
 return c
}
// a cast of townsfolk and the named sprites the game uses
export const PEOPLE={};
const FOLK=[{robe:'#d8ccb0',legs:'#5a4a3a',len:'short',hat:'bamboo',belt:1},{robe:'#c9a46a',beizi:'#4f7a52',len:'long',style:'bun',hair:'#2a1a10'},{robe:'#7a8a96',len:'short',legs:'#3a3a3a',style:'top',belt:1},
 {robe:'#e8dcc4',beizi:'#b8463a',len:'long',style:'twin',hair:'#3a2418',skin:1},{robe:'#8a6a4a',len:'knee',hat:'soft',belt:1},{robe:'#a89a7a',len:'short',hat:'band',skin:2,legs:'#4a3a2a',belt:1},{robe:'#5f7f8a',len:'knee',hat:'jin',round:1}];
// v1.19: porters carry loads by hand (no shoulder pole). porterN walks empty-handed, porterhN holds a load to the chest
// (front and back views); side-on lifting and carrying frames are drawn per pose in porterart.js from PORTER_LOOK.
export const PORTER_LOOK=FOLK.map((o,i)=>({...o,len:'short',beizi:null,hat:i%2?'bamboo':'band',style:'top',belt:1}));
FOLK.forEach((o,i)=>{PEOPLE['folk'+i]=chibi({...o,q2walk:1});PEOPLE['porter'+i]=chibi({...PORTER_LOOK[i],q2walk:1});PEOPLE['porterh'+i]=chibi({...PORTER_LOOK[i],q2walk:1,nofight:1})});
// v1.45: the Governor wears the colour of his personal grade (grade.js). Walking frames come from the supplied
// SongCivil figure for his grade (cast.js); these chibi looks only draw the fighting poses.
for(let i=0;i<9;i++)PEOPLE['hero_wen'+i]=chibi({q2walk:1,robe:i<3?'#4f7a52':i<5?'#a8352a':'#5a3a7a',round:1,len:'long',hat:'futou',jade:1,beltc:'#2a1a10'});
PEOPLE.hero_wu=chibi({robe:'#a8352a',len:'knee',hat:'jin',sheath:1,armor:'leather',skin:1,legs:'#4a2a20',boots:'#2a1a10'});
// the soldier hero's dress follows his rank: from militia captain in a leather jerkin to grand marshal in gilt armour and a phoenix-winged helm
export const WU_LOOKS=[
 {robe:'#b8342a',round:1,len:'long',hat:'soft',sheath:1,belt:1,beltc:'#2a1a10',skin:1,legs:'#3a2418',boots:'#1d140e'},// militia captain: crimson round-collar robe, black soft futou, dao at the hip
 {robe:'#b8342a',len:'knee',hat:'doumou',sheath:1,armor:1,pads:'#7a8088',scarf:'#3b5590',skin:1,legs:'#3a2418',boots:'#1d140e'},// commandant: iron lamellar, doumou helmet with earflaps
 {robe:'#b8342a',len:'long',hat:'doumou',sheath:1,armor:1,skirt:1,mirror:'#d0d4d8',pads:'#c8a040',scarf:'#c2412d',skin:1,legs:'#3a2418',boots:'#1d140e',beard:'goatee'},// garrison commander: long lamellar coat, chest mirror, beast-head shoulders, red scarf
 {robe:'#5a3a7a',len:'long',hat:'doumou',helmc:'black',sheath:1,armor:'black',skirt:1,mirror:'#e0b040',pads:'#e0b040',scarf:'#c2412d',skin:1,legs:'#2a1a20',boots:'#1d140e',beard:'goatee'},// military governor: black-lacquered armour trimmed in gold over a purple robe
 {robe:'#5a3a7a',len:'long',hat:'doumou',helmc:'gold',flapc:'#a07818',sheath:1,armor:'gold',skirt:1,mirror:'#fff0a0',pads:'#e0b040',scarf:'#5a3a7a',skin:1,legs:'#2a1a20',boots:'#1d140e',beard:'long'}];// grand marshal: gilt lamellar, gilt doumou, purple robe and scarf, long beard
WU_LOOKS.forEach((o,i)=>{PEOPLE['hero_wu'+i]=chibi({...o,songRank:[1,2,6,7,8][i],q2walk:1})});// v1.45: walking frames from the supplied SongArmy figures (cast.js)
export const heroKey=S=>S.path=='wu'?'hero_wu'+Math.max(0,Math.min(4,S.rank||0)):S.path=='wen'?'hero_wen'+wenFig():'hero_'+S.path;
// v1.24 (kit sheet merchant): rich brown-red robe with gold trim and belt, black cap, goatee, purse and abacus
PEOPLE.hero_fu=chibi({q2walk:1,robe:'#8a4430',beizi:'#c8962c',len:'long',hat:'soft',purse:1,abacus:1,belt:1,beltc:'#e0a63a',jade:1,beard:'goatee',beardc:'#2a1a10',brow:'thick',legs:'#3a2a20'});// merchant: soft-tailed cap, purse, abacus
PEOPLE.soldier=chibi({songRank:2,robe:'#a8352a',len:'knee',hat:'helm',weapon:'spear',armor:1,legs:'#4a2a20'});
PEOPLE.soldier_nw=chibi(Object.assign({songRank:2,robe:'#a8352a',len:'knee',hat:'helm',weapon:'spear',armor:1,legs:'#4a2a20'},{weapon:null}));// hands free: the weapon is drawn separately while striking
PEOPLE.escort=chibi({robe:'#c8a040',len:'short',hat:'band',weapon:'saber',skin:1,belt:1,legs:'#3a2a20'});
PEOPLE.escort_nw=chibi(Object.assign({robe:'#c8a040',len:'short',hat:'band',weapon:'saber',skin:1,belt:1,legs:'#3a2a20'},{weapon:null}));// hands free: the weapon is drawn separately while striking
PEOPLE.bandit=chibi({robe:'#3a3a3a',len:'short',hat:'band',weapon:'saber',skin:2,legs:'#2a2020',belt:1});
PEOPLE.bandit_nw=chibi(Object.assign({robe:'#3a3a3a',len:'short',hat:'band',weapon:'saber',skin:2,legs:'#2a2020',belt:1},{weapon:null}));// hands free: the weapon is drawn separately while striking
// the Jin (Jurchen): shaved crowns and braids, left-lapelled robes trimmed with fur; the heavy horse in iron lamellar
PEOPLE.jinrider=chibi({robe:'#3a3a44',len:'knee',style:'jurchen',hat:'jinhelm',weapon:'saber',armor:'iron',lapel:'left',skin:1,belt:1,legs:'#2a2420',boots:'#1d140e',beard:'mustache'});
PEOPLE.jinrider_nw=chibi(Object.assign({robe:'#3a3a44',len:'knee',style:'jurchen',hat:'jinhelm',weapon:'saber',armor:'iron',lapel:'left',skin:1,belt:1,legs:'#2a2420',boots:'#1d140e',beard:'mustache'},{weapon:null}));// hands free: the weapon is drawn separately while striking
PEOPLE.jinchief=chibi({robe:'#6a2a2a',len:'long',style:'jurchen',hat:'fur',armor:'gold',lapel:'left',fur:'#c8b088',skin:1,belt:1,legs:'#2a2420',boots:'#1d140e',beard:'full'});
// the Western Xia (Tangut): tufa hair with a fringe, white felt hats, light horsemen and crossbowmen
PEOPLE.xiarider=chibi({robe:'#e4dccb',trim:'#a8352a',len:'knee',style:'tangut',hat:'felt',weapon:'saber',armor:'leather',lapel:'left',skin:1,belt:1,beltc:'#a8352a',legs:'#5a3a22',boots:'#3a2418'});
PEOPLE.xiarider_nw=chibi(Object.assign({robe:'#e4dccb',trim:'#a8352a',len:'knee',style:'tangut',hat:'felt',weapon:'saber',armor:'leather',lapel:'left',skin:1,belt:1,beltc:'#a8352a',legs:'#5a3a22',boots:'#3a2418'},{weapon:null}));// hands free: the weapon is drawn separately while striking
PEOPLE.xiafoot=chibi({robe:'#8a6a48',trim:'#e4dccb',len:'short',style:'tangut',weapon:'spear',lapel:'left',skin:2,belt:1,legs:'#4a3020',boots:'#3a2418'});
PEOPLE.xiafoot_nw=chibi(Object.assign({robe:'#8a6a48',trim:'#e4dccb',len:'short',style:'tangut',weapon:'spear',lapel:'left',skin:2,belt:1,legs:'#4a3020',boots:'#3a2418'},{weapon:null}));// hands free: the weapon is drawn separately while striking
PEOPLE.jinfoot=chibi({robe:'#4a4a44',len:'knee',style:'jurchen',weapon:'spear',lapel:'left',fur:'#a88a68',skin:1,belt:1,boots:'#1d140e'});
PEOPLE.jinfoot_nw=chibi(Object.assign({robe:'#4a4a44',len:'knee',style:'jurchen',weapon:'spear',lapel:'left',fur:'#a88a68',skin:1,belt:1,boots:'#1d140e'},{weapon:null}));// hands free: the weapon is drawn separately while striking
// martial hall: disciples in plain jackets with staves, a master in a long robe
PEOPLE.disciple=chibi({robe:'#e8dcc4',len:'short',hat:'band',weapon:'staff',belt:1,beltc:'#2a1a10',legs:'#3a2a20',skin:1});PEOPLE.disciple2=chibi({robe:'#3a3a44',len:'short',hat:'band',weapon:'staff',belt:1,beltc:'#c2412d',legs:'#2a2020',skin:2});
PEOPLE.master=chibi({robe:'#6a2a2a',len:'long',hat:'band',belt:1,beltc:'#e0a63a',beard:'full',legs:'#2a1a10'});
PEOPLE.woodcutter=chibi({q2walk:1,robe:'#6b4430',len:'short',hat:'band',skin:1,belt:1,legs:'#3a2a20'});
PEOPLE.builder0=chibi({robe:'#8a6a4a',len:'short',hat:'band',tool:'hammer',belt:1,legs:'#3a2a20',beard:'mustache'});PEOPLE.builder1=chibi({robe:'#6a7a8a',len:'short',hat:'bamboo',tool:'hammer',belt:1,skin:1,legs:'#3a3a3a'});
PEOPLE.farmhand=chibi({q2walk:1,robe:'#7a8a5a',len:'short',hat:'bamboo',skin:1,belt:1,legs:'#3a2a20'});PEOPLE.butcher=chibi({q2walk:1,robe:'#e4dccb',len:'short',hat:'band',skin:1,belt:1,legs:'#4a3020',beard:'mustache'});PEOPLE.hunter=chibi({q2walk:1,robe:'#5a6a3a',len:'short',hat:'band',skin:1,belt:1,legs:'#3a2a20'});
PEOPLE.singer=chibi({q2walk:1,robe:'#e8c0c8',beizi:'#a8354a',len:'long',style:'coil',hair:'#1a1010',skin:0,pin:'#e0a63a',blush:1});
// singing girls in Song dress: long beizi jackets over skirts, hair in high coils with pins
PEOPLE.singer2=chibi({q2walk:1,robe:'#c8d8e8',beizi:'#3b5590',len:'long',style:'coil',hair:'#1a1010',skin:0,pin:'#c8ccd0',blush:1});PEOPLE.singer3=chibi({q2walk:1,robe:'#f0e4c0',beizi:'#5a8a6a',len:'long',style:'coil',hair:'#1a1010',skin:1,pin:'#e0a63a',blush:1});
PEOPLE.vendor=chibi({q2walk:1,robe:'#c9b48a',len:'short',hat:'bamboo',pole:1,belt:1});
PEOPLE.child=chibi({q2walk:1,robe:'#c2412d',len:'short',style:'twin',legs:'#3a2a20'});
// New street and household cast, each with idle, four walk frames in three
// directions and the shared reaction poses. The portrait sheet is in q3/.
PEOPLE.q3_girl=chibi({q2walk:1,robe:'#a84943',len:'short',style:'twin',pin:'#e4b881',legs:'#503128',nofight:1});
PEOPLE.q3_boy=chibi({q2walk:1,robe:'#506a85',len:'short',style:'top',legs:'#3e3a38',nofight:1});
PEOPLE.q3_apprentice=chibi({q2walk:1,robe:'#8b7d67',len:'short',hat:'soft',fan:1,belt:1,legs:'#4d3a2b',nofight:1});
PEOPLE.q3_toddler=chibi({q2walk:1,robe:'#c7aa83',len:'short',style:'top',legs:'#5a4636',nofight:1});
PEOPLE.q3_wife=chibi({q2walk:1,robe:'#c7b29c',beizi:'#627b91',len:'long',style:'coil',pin:'#bcb3a4',nofight:1});
PEOPLE.q3_merchantwife=chibi({q2walk:1,robe:'#e1c4a0',beizi:'#aa5e65',len:'long',style:'coil',pin:'#e3be66',nofight:1});
PEOPLE.q3_officialwife=chibi({q2walk:1,robe:'#dbc8b2',beizi:'#806e9a',len:'long',style:'coil',pin:'#c8ad6b',nofight:1});
PEOPLE.q3_elderwife=chibi({q2walk:1,robe:'#a88c74',beizi:'#705c52',len:'long',style:'coil',hair:'#77706a',elder:1,nofight:1});
PEOPLE.q3_courtesan=chibi({q2walk:1,robe:'#e2d4c2',beizi:'#6687ac',len:'long',style:'coil',pin:'#e8bfa4',nofight:1});
PEOPLE.q3_musician=chibi({q2walk:1,robe:'#e5b8b3',beizi:'#a26479',len:'long',style:'coil',pin:'#e2bb63',fan:1,nofight:1});
PEOPLE.q3_dancer=chibi({q2walk:1,robe:'#d7ddc1',beizi:'#6e9d83',len:'long',style:'coil',pin:'#e8d19a',nofight:1});
PEOPLE.q3_madam=chibi({q2walk:1,robe:'#9c4e4d',beizi:'#792f38',len:'long',style:'coil',pin:'#e0ad4a',nofight:1});
PEOPLE.q3_refugee=chibi({q2walk:1,robe:'#8e8275',len:'short',hat:'band',basket:1,skin:1,legs:'#584639',nofight:1});
PEOPLE.q3_wounded=chibi({q2walk:1,robe:'#77636a',len:'knee',hat:'band',skin:1,legs:'#39323a',nofight:1});
PEOPLE.q3_khitan=chibi({robe:'#46658a',len:'knee',hat:'fur',fur:'#e1cda6',skin:1,belt:1,legs:'#3f342e',nofight:1});
PEOPLE.q3_jinworker=chibi({robe:'#745b44',len:'knee',style:'jurchen',hat:'fur',fur:'#c7b18b',skin:1,belt:1,legs:'#3e332c',nofight:1});
PEOPLE.q3_banditred=chibi({robe:'#6b3431',len:'short',hat:'band',weapon:'saber',skin:1,belt:1,legs:'#332727'});
PEOPLE.q3_banditgrey=chibi({robe:'#565750',len:'short',hat:'band',weapon:'spear',skin:2,belt:1,legs:'#272827'});
PEOPLE.q3_songcavalry=chibi({songRank:2,robe:'#aa3732',len:'knee',hat:'helm',weapon:'spear',armor:'iron',skin:1,belt:1,legs:'#352c2a'});
PEOPLE.q3_liaocavalry=chibi({robe:'#3d5c85',len:'knee',hat:'fur',weapon:'saber',armor:'leather',skin:1,belt:1,legs:'#343131'});
PEOPLE.q3_jincavalry=chibi({robe:'#393b46',len:'knee',style:'jurchen',hat:'jinhelm',weapon:'spear',armor:'iron',skin:1,belt:1,legs:'#27282a'});
PEOPLE.liaofoot=chibi({robe:'#526b8a',len:'knee',hat:'fur',fur:'#d2bb92',weapon:'spear',armor:'leather',skin:1,belt:1,legs:'#353331'});
PEOPLE.liaorider=chibi({robe:'#3c5c83',len:'knee',hat:'fur',fur:'#e0d1b1',weapon:'saber',armor:'leather',skin:1,belt:1,legs:'#303037'});
// Court-floor figures are small animated sprites. The full grade costume sheets
// in q2/ remain the detailed references and are not replaced by these figures.
PEOPLE.court_song_ruler=chibi({robe:'#dfad32',trim:'#8a3620',round:1,len:'long',style:'top',pin:'#f7df7a',belt:1,beltc:'#a36e20',legs:'#4a2020',skin:0});
PEOPLE.court_song_green=chibi({q2walk:1,robe:'#42845d',round:1,len:'long',hat:'futou',belt:1,beltc:'#272322',legs:'#26201d'});
PEOPLE.court_song_scarlet=chibi({q2walk:1,robe:'#b63f35',round:1,len:'long',hat:'futou',belt:1,beltc:'#272322',legs:'#26201d'});
PEOPLE.court_song_purple=chibi({q2walk:1,robe:'#684b83',round:1,len:'long',hat:'futou',belt:1,beltc:'#272322',legs:'#26201d'});
PEOPLE.court_song_scribe=chibi({robe:'#617488',len:'long',hat:'soft',fan:1,belt:1,legs:'#2a2420'});
PEOPLE.court_liao_ruler=chibi({robe:'#324c86',trim:'#e8be59',len:'long',hat:'fur',fur:'#e6d7b8',belt:1,beltc:'#d1a43f',skin:1,beard:'mustache'});
PEOPLE.court_liao_noble=chibi({robe:'#315d91',trim:'#dcc371',len:'long',hat:'fur',fur:'#e2d3b0',belt:1,skin:1,beard:'goatee'});
PEOPLE.court_liao_guard=chibi({robe:'#4c6190',len:'knee',hat:'fur',weapon:'spear',armor:'leather',belt:1,skin:1});
PEOPLE.court_liao_monk=chibi({robe:'#b17d35',len:'long',style:'bald',skin:1,legs:'#4b3525'});
PEOPLE.court_jin_ruler=chibi({robe:'#73342b',trim:'#e0b65b',len:'long',style:'jurchen',hat:'fur',fur:'#f1e1bc',belt:1,beard:'full',skin:1});
PEOPLE.court_jin_chief=chibi({robe:'#4b4c55',len:'knee',style:'jurchen',hat:'fur',fur:'#d8c6a0',armor:'iron',belt:1,skin:1,beard:'mustache'});
PEOPLE.court_jin_guard=chibi({robe:'#3a4654',len:'knee',style:'jurchen',hat:'jinhelm',weapon:'spear',fur:'#bca782',armor:'iron',belt:1,skin:1});
PEOPLE.court_jin_envoy=chibi({robe:'#83623c',len:'long',style:'jurchen',hat:'fur',fur:'#e3d0a8',belt:1,skin:1});

// ---------- pines (48x96), bushes, rocks, stumps. v1.40: the broadleaf trees (64x96 blanks here) come from the supplied flora sheet ----------
const LEAVES=[['#2f6e36','#4c9442','#74b956','#a6dc7a'],['#255e30','#3d803a','#5ea34a','#8cc466'],['#8e3e1a','#c0662a','#e8963a','#f8c860'],['#5a6a5a','#7a8a7a','#a8b4a8','#ffffff']];
function clump(d,cx,cy,rad,P,g){const{el,p}=d;el(cx,cy+1,rad,rad-1,P[0]);el(cx-1,cy-1,rad-1,rad-2,P[1]);el(cx-2,cy-2,Math.max(1,rad-3),Math.max(1,rad-4),P[2]);
 for(let i=0;i<rad*2;i++){const a=g()*6.28,rr=rad*(.4+g()*.5);p(Math.round(cx-2+Math.cos(a)*rr*.6),Math.round(cy-2+Math.sin(a)*rr*.5),P[3])}
 for(let i=0;i<rad*3;i++){const a=g()*6.28;p(Math.round(cx+Math.cos(a)*rad),Math.round(cy+Math.sin(a)*(rad-1)),P[i%2?0:1])}}
export function pineTree(season,v){const g=rnd(v*131+season*7+3);return mk(48,96,d=>{const{r,p,el}=d;el(24,90,16,4,'rgba(0,0,0,.25)');r(21,70,6,20,'#5a3d22');r(24,70,3,20,'#3e2a18');
 const P=season==3?['#1f4a30','#2c6040','#3f7a52','#ffffff']:['#1f4a2c','#2c6438','#3f8048','#64a462'];
 for(let i=0;i<6;i++){const y=74-i*11,w=20-i*2.6;for(let row=0;row<14;row++){const ww=Math.max(1,Math.round(w*(row/14)));const yy=y-14+row;r(24-ww,yy,ww*2,1,row>10?P[0]:P[1]);if(row%3==2){p(24-ww-1,yy,P[0]);p(24+ww,yy,P[0])}if(row>4&&g()<.6)p(24-ww+1+Math.floor(g()*ww),yy,P[2])}
  for(let k=0;k<5;k++)p(24-Math.round(w*.8)+Math.floor(g()*w),y-3,P[0]);if(season==3){r(24-Math.round(w*.6),y-10,Math.round(w*.7),1,'#ffffff');p(24-Math.round(w*.3),y-11,'#ffffff')}}
 r(23,6,2,4,P[1])},1)}
export function bush(season,v){const g=rnd(v*53+season);const P=LEAVES[season];return mk(40,32,d=>{d.el(20,28,16,3,'rgba(0,0,0,.25)');for(const[x,y,rr]of[[13,20,8],[27,20,8],[20,15,9]])clump(d,x,y,rr,P,g);if(v%2&&season<2)for(let i=0;i<6;i++)d.p(8+Math.floor(g()*24),10+Math.floor(g()*12),v%4==1?'#f7a8c0':'#ffffff')},1)}
// boulders: lit top facets, shaded flanks, a crack, a cap of moss and grass at the foot
export function rockProp(v){return mk(36,28,({r,p,el})=>{el(18,25,15,3,'rgba(0,0,0,.26)');
 if(v==0){el(16,17,12,9,'#5f594f');el(15,15,11,8,'#7f786a');el(14,13,9,6,'#9a9282');el(12,10,6,4,'#b4ac9c');r(9,8,5,1,'#d0c8b8');p(14,9,'#d8d0c0');
  r(18,10,1,4,'#4f4a42');p(19,14,'#4f4a42');p(19,15,'#4f4a42');r(20,16,1,3,'#4f4a42');el(27,20,6,5,'#6a6458');el(26,18,5,4,'#8a8274');p(24,16,'#b0a898');
  el(10,9,4,2,'#5a8a4a');p(8,9,'#7aa860');p(12,8,'#7aa860');r(4,23,3,1,'#5a9a48');p(5,22,'#7ac05a');r(29,24,3,1,'#5a9a48');p(30,23,'#7ac05a')}
 else{el(14,19,10,7,'#625c52');el(13,17,9,6,'#857e70');el(12,15,7,4,'#a29a8a');r(9,13,4,1,'#c8c0b0');el(25,21,7,5,'#5f594f');el(24,19,6,4,'#7f786a');el(23,17,4,2,'#9a9282');p(21,16,'#c8c0b0');
  r(15,15,1,3,'#4f4a42');p(16,18,'#4f4a42');for(const[x,y]of[[5,24],[31,23],[9,25]])p(x,y,'#8a8274');r(19,24,3,1,'#5a9a48');p(20,23,'#7ac05a')}},1)}
export function stump(){return mk(32,24,({r,p,el})=>{el(16,20,9,3,'rgba(0,0,0,.25)');r(10,10,12,9,'#6b4430');r(18,10,4,9,'#4a2f22');el(16,10,6,2,'#c8a070');el(16,10,3,1,'#a07848');p(15,10,'#8a6040');r(7,17,4,2,'#6b4430');r(21,17,5,2,'#4a2f22')},1)}
export const PROPS={};for(let s=0;s<4;s++){for(let v=0;v<3;v++){PROPS['tree'+s+v]=mk(64,96,()=>{});PROPS['bush'+s+v]=bush(s,v)}for(let v=0;v<2;v++)PROPS['pine'+s+v]=pineTree(s,v)}
for(let v=0;v<2;v++)PROPS['rock'+v]=rockProp(v);PROPS.stump=stump();
// pick the texture key for a person walking in direction (dx,dy)
export function face(name,dx,dy,moving,t){const side=Math.abs(dx)>Math.abs(dy)*1.1;const dir=side?'side':dy<0?'up':'down';const f=moving?Math.floor(t/110)%4:'i';return{k:'c_'+name+'_'+dir+f,flip:side&&dx<0}}

// ---------- ambient life: animals, birds, smoke, boats, speech bubbles ----------
export const LIFE={};
for(let f=0;f<2;f++){
 LIFE['hen'+f]=mk(12,12,({r,p,el})=>{el(6,11,4,1,'rgba(0,0,0,.25)');r(3,5,6,4,'#f4f0e4');r(2,6,2,2,'#e8e0cc');r(8,3,3,3,'#f4f0e4');p(9,2,'#c2412d');p(10,2,'#c2412d');p(11,4,'#e0a63a');p(9,4,'#1d1d1d');r(4,9,1,2-f,'#e0a63a');r(7,9,1,1+f,'#e0a63a');p(4,6,'#d8d0bc')},1);
 LIFE['hen'+f+'p']=mk(12,12,({r,p,el})=>{el(6,11,4,1,'rgba(0,0,0,.25)');r(3,5,6,4,'#f4f0e4');r(2,4,2,2,'#e8e0cc');r(8,7,3,3,'#f4f0e4');p(10,6,'#c2412d');p(11,9,'#e0a63a');p(9,8,'#1d1d1d');r(4,9,1,2,'#e0a63a');r(7,9,1,2,'#e0a63a')},1);// pecking
 LIFE['dog'+f]=mk(20,14,({r,p,el})=>{el(10,13,7,1,'rgba(0,0,0,.25)');r(4,5,10,4,'#c08a4a');r(4,5,10,1,'#d8a868');r(13,2,5,5,'#c08a4a');r(16,4,3,2,'#a8743a');p(17,4,'#1d1d1d');p(15,3,'#1d1d1d');r(13,1,2,2,'#8a5a2a');r(1,4,4,2-f,'#c08a4a');
  r(5,9,2,3+(f?-1:0),'#a8743a');r(12,9,2,3+(f?0:-1),'#a8743a');r(7,9,2,3+(f?0:-1),'#a8743a');r(10,9,2,3+(f?-1:0),'#a8743a')},1);
 LIFE['bird'+f]=mk(10,6,({r,p})=>{if(f){r(0,1,4,1,'#2a2420');r(6,1,4,1,'#2a2420');r(4,2,2,2,'#2a2420')}else{p(0,4,'#2a2420');r(1,3,3,1,'#2a2420');r(6,3,3,1,'#2a2420');p(9,4,'#2a2420');r(4,2,2,2,'#2a2420')}},0);
 LIFE['sampan'+f]=mk(40,20,({r,p,el})=>{el(20,16,18,3,'rgba(0,30,60,.35)');r(4,11,32,4,'#7a5230');r(6,15,28,1,'#5a3d22');r(2,10,4,2,'#7a5230');r(34,10,4,2,'#7a5230');r(4,11,32,1,'#9a7048');
  r(14,4,12,7,'#c9a860');r(13,3,14,2,'#a08040');for(let x=15;x<26;x+=2)p(x,6,'#a08040');// reed cabin
  r(30,4,2,6,'#e8dcc4');r(29,2,4,2,'#d8c38a');r(31,10,1,1,'#3a2a20');r(36,6-f,1,8,'#6b4430');p(37,13-f,'#6b4430')},1);// boatman with a pole
}
LIFE.smoke=mk(8,8,({el})=>{el(4,4,3,3,'rgba(220,220,220,.75)');el(3,3,2,2,'rgba(250,250,250,.8)')},0);
const bub=(fn)=>mk(14,13,({r,p})=>{r(1,0,12,9,'#2a1a10');r(0,1,14,7,'#2a1a10');r(2,1,10,7,'#fffaf0');r(1,2,12,5,'#fffaf0');r(4,9,3,2,'#2a1a10');p(5,9,'#fffaf0');p(4,11,'#2a1a10');fn(r,p)},0);
LIFE.b_dots=bub((r,p)=>{p(4,4,'#2a1a10');p(7,4,'#2a1a10');p(10,4,'#2a1a10')});
LIFE.b_bang=bub((r,p)=>{r(6,2,2,3,'#c2412d');p(6,6,'#c2412d');p(7,6,'#c2412d')});
LIFE.b_heart=bub((r,p)=>{r(4,3,2,2,'#e0506a');r(8,3,2,2,'#e0506a');r(5,4,4,2,'#e0506a');p(6,6,'#e0506a');p(7,6,'#e0506a')});
LIFE.b_coin=bub((r,p)=>{r(5,2,4,5,'#e0a63a');r(4,3,6,3,'#e0a63a');r(6,4,2,1,'#8a5a1a')});
LIFE.b_note=bub((r,p)=>{r(8,2,1,4,'#3b5590');r(8,2,3,1,'#3b5590');r(6,5,3,2,'#3b5590')});
LIFE.b_tea=bub((r,p)=>{r(4,3,6,3,'#8fc0a6');r(4,3,6,1,'#cde8d8');r(10,4,1,1,'#8fc0a6');p(6,2,'#cccccc');p(8,1,'#cccccc')});
