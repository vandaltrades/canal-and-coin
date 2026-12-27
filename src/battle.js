import {paintFight} from './combatView.js';
import {riderKey} from './roadart.js';
// battle.js (v1.07, Alvin: "realm encounters should resolve via a popup screen with actual battle instead of text.
// the 2 sides should fight and be animated"). Every fight that goes through the battle card (road bandits, Jin and
// Xia riders, beasts, lairs, sieges, campaigns, outposts) now plays out on a small battlefield before the result.
// The outcome is still decided by game.fight() (odds, plans, troop roles); this screen stages that outcome: the
// same number of your men fall as the ledger says, the losing side breaks and runs, the winners cheer.
import {S} from './state.js';
import {heroKey} from './chars.js';
import {seasonOf} from './art.js';
import {rat} from './realm.js';
import * as AU from './audio.js';

// The field is larger than the picture: a camera keeps the fighting in frame (v2.00). CW x CH is the picture.
const W=900,H=400,TOP=92,BOT=384,CW=1200,CH=540;
const BEAST={wolf:[3,6],tiger:[1,1],boar:[2,3],bear:[1,1]};
const NAME={jin:'Jin riders',xia:'Western Xia',bandit:'Bandits',garrison:'The garrison',wolf:'Wolves',tiger:'Tiger',boar:'Boars',bear:'Bear',liao:'Liao horsemen'};
const img=k=>{const g=window.game,t=g&&g.textures&&g.textures.exists(k)&&g.textures.get(k);return t?t.getSourceImage():null};
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// the men on your side, from the party as it stood before the fight
export function snap(){const P=S.party||{},T=S.troops||{};return{yamen:P.yamen||0,biaoju:P.biaoju||0,merc:P.merc||0,army:P.army||0,priv:P.priv||0,arch:(T.archer||0)+(T.xbow||0),cav:T.cav||0,spear:T.spear||0}}

const CAP=80;// most figures drawn per side; above that each figure stands for several men
const sumL=l=>Object.values(l||{}).reduce((a,b)=>a+b,0);
function sideYou(sn,lost){const disc=((S.wuguan&&S.wuguan.grads)||[]).filter(g=>g.role=='follow'||g.role=='army').length;
 const G=[{k:'soldier',n:sn.yamen+sn.army+sn.spear,f:0},{k:'escort',n:sn.biaoju+sn.merc+sn.priv+disc,f:0},{k:'soldier',n:sn.arch,o:{bow:1},f:1},{k:'q3_songcavalry',n:sn.cav,o:{horse:1},f:2}].filter(g=>g.n>0);
 const M=G.reduce((a,g)=>a+g.n,0),ratio=Math.max(1,Math.ceil(M/CAP));for(const g of G)g.n=Math.max(1,Math.round(g.n/ratio));
 const L=sumL(lost);let doom=Math.round(L/ratio);if(L>0&&!doom)doom=1;return{G,ratio,men:M,doom}}
function sideFoe(en,win){const k=en.k;if(BEAST[k]){const[a,b]=BEAST[k];const n=Math.round(rnd(a,b));return{G:[{k,n,o:{beast:1},f:0}],ratio:1,men:n,doom:win?n:0}}
 const per={bandit:1.5,jin:3,liao:3,xia:2.5}[k]||1.6,men=Math.max(3,Math.round(en.str/per)),ratio=Math.max(1,Math.ceil(men/CAP)),n=Math.max(2,Math.round(men/ratio));let G;
 if(k=='jin'||k=='liao'){const h=Math.round(n*.6),foot=k=='liao'?'liaofoot':'jinfoot',rider=k=='liao'?'liaorider':'jinrider';G=[{k:foot,n:n-h,f:0},{k:rider,n:Math.ceil(h/2),o:{horse:1,bow:1},f:1},{k:rider,n:Math.floor(h/2),o:{horse:1},f:2}];if(en.str>80)G.push({k:k=='liao'?'q3_liaocavalry':'jinchief',n:1,o:{horse:1},f:2})}
 else if(k=='xia'){const h=Math.round(n*.55);G=[{k:'xiafoot',n:n-h,f:0},{k:'xiarider',n:Math.ceil(h/2),o:{horse:1,bow:1},f:1},{k:'xiarider',n:Math.floor(h/2),o:{horse:1},f:2}]}
 else if(k=='bandit'){const b=Math.round(n*.15);G=[{k:'q3_banditred',n:Math.ceil((n-b)/2),f:0},{k:'q3_banditgrey',n:Math.floor((n-b)/2),f:0},{k:'bandit',n:b,o:{bow:1},f:1}]}
 else G=[{k:'soldier',n:Math.round(n*.8),o:{tint:1},f:0},{k:'soldier',n:n-Math.round(n*.8),o:{tint:1,bow:1},f:1}];
 G=G.filter(g=>g.n>0);const F=G.reduce((a,g)=>a+g.n,0);return{G,ratio,men,doom:Math.round(F*(win?.7:.2))}}
// the field: sky, far hills, ground by the land you stand on and the season
const landHere=()=>(S.hero&&S.hero.mode=='realm'&&S.hero.rx!=null&&rat(Math.round(S.hero.rx),Math.round(S.hero.ry)))||{};
function field(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const t=landHere();const s=seasonOf(S.m||0),steppe=t.t=='N'||t.t=='P',hill=t.t=='H'||t.t=='m',wood=t.t=='F';
 const G=s==3?['#e8ecef','#d4dae0','#bcc6cf']:steppe?['#c8b47a','#b49f64','#9c8a52']:s==2?['#a8a050','#948a40','#7c7434']:['#7fae4c','#6a9a3e','#588632'];
 const sky=x.createLinearGradient(0,0,0,TOP);sky.addColorStop(0,s==3?'#b8c4d0':'#9cc4e4');sky.addColorStop(1,s==3?'#dde4ea':'#e4eef0');x.fillStyle=sky;x.fillRect(0,0,W,TOP);
 x.fillStyle=hill?'#7a8a9a':'#9aaab4';x.beginPath();x.moveTo(0,TOP);for(let i=0;i<=W;i+=20)x.lineTo(i,TOP-12-Math.abs(Math.sin(i*.021+1))*(hill?34:16)-Math.sin(i*.07)*4);x.lineTo(W,TOP);x.fill();
 x.fillStyle=hill?'#5e6e7c':'#7e909a';x.beginPath();x.moveTo(0,TOP);for(let i=0;i<=W;i+=16)x.lineTo(i,TOP-4-Math.abs(Math.sin(i*.035+3))*(hill?20:9));x.lineTo(W,TOP);x.fill();
 x.fillStyle=G[0];x.fillRect(0,TOP,W,H-TOP);
 let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<900;i++){const px=r()*W|0,py=TOP+(r()*(H-TOP))|0;x.fillStyle=G[1+(r()*2|0)];x.fillRect(px,py,r()<.5?2:1,1)}
 for(let i=0;i<110;i++){const px=r()*W|0,py=TOP+4+(r()*(H-TOP-4))|0;x.fillStyle=G[2];x.fillRect(px,py,1,2);x.fillRect(px+2,py+1,1,1)}
 const tree=img(wood||!steppe?'pr_pine'+s+'0':'pr_bush'+s+'0');if(tree){for(const[px,py]of[[18,TOP-30],[60,TOP-36],[W-70,TOP-32],[W-36,TOP-26]])x.drawImage(tree,px,py,tree.width*.6,tree.height*.6)}
 const rock=img('pr_rock0');if(rock)x.drawImage(rock,W-150,BOT-10);
 return c}

// lay a side out in formation: foot in front, the hero just behind, archers behind them, horse at the back
const files=(g,sc)=>{const span=BOT-TOP-60,horse=g.o&&g.o.horse,gap=(g.o&&g.o.beast?56:horse?36:29)*sc,R=Math.min(Math.floor(span/gap),g.n,Math.max(3,Math.round(Math.sqrt(g.n*(horse?.8:1.15)))));return{R,C:Math.ceil(g.n/R),dy:gap}};
const depth=(sd,sc)=>Math.max(...sd.G.map(g=>{const f=files(g,sc);return f.dy*(f.R-1)}));
// mid: the line across the field both sides form up on, close under the trees
function unitsFor(side,sd,hero,sc,mid){const U=[],dir=side==0?-1:1,dx=Math.max(12,28*sc);let x=W/2+dir*Math.max(80,120*sc);
 const mk=(o,px,py)=>U.push({...o,side,x:px,y:py,hp:1,doom:0,hits:0,need:1+(Math.random()*2|0),st:'idle',t:0,cd:rnd(.1,.6),face:-dir,foe:null,ph:Math.random()*1000});
 for(const f of[0,1,2]){for(const g of sd.G.filter(g=>g.f==f)){const{R,C,dy}=files(g,sc),y0=mid-dy*(R-1)/2;
   for(let i=0;i<g.n;i++){const c=Math.floor(i/R),r=i%R;mk({k:g.k,...(g.o||{})},x+dir*c*dx*(g.o&&g.o.horse?1.6:1)+(r%2)*dir*3,y0+r*dy)}x+=dir*(C*dx*(g.o&&g.o.horse?1.6:1)+dx*.6)}
  if(f==0&&hero){mk(hero,x,mid);x+=dir*dx}}
 const cand=U.filter(u=>!u.hero).sort(()=>Math.random()-.5);for(let i=0;i<Math.min(sd.doom,cand.length);i++)cand[i].doom=1;return U}

export function html(title){return`<h2>${title}</h2><canvas id="btlcv" width="${CW}" height="${CH}"></canvas><div class="btl-bar"><span id="btl-you"></span><button class="mini" id="btl-skip">Skip</button><span id="btl-foe"></span></div><div id="btlres" style="display:none"></div>`}

// stage the fight r (from game.fight) between your snapshot and enemy en, then show resHTML
export function play(en,sn,r,resHTML,onEnd){const cv=document.getElementById('btlcv');if(!cv){onEnd&&onEnd();return}const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 const bg=field();const ys=sideYou(sn,r.lost),fs=sideFoe(en,r.win);
 const nF=ys.G.reduce((a,g)=>a+g.n,0)+fs.G.reduce((a,g)=>a+g.n,0)+1,SC=nF>150?.5:nF>80?.6:nF>36?.75:nF>16?.88:1;
 const mid=TOP+48+Math.max(depth(ys,SC),depth(fs,SC))/2;
 const U=[...unitsFor(0,ys,{k:heroKey(S),hero:1,horse:S.path=='wu'&&(S.rank||0)>=2},SC,mid),...unitsFor(1,fs,null,SC,mid)];
 if(!r.win&&!U.some(u=>u.side==0&&u.doom)){const c=U.find(u=>u.side==0&&!u.hero);if(c)c.doom=1}
 // hold the lines to a front no deeper than they formed up in, so the fight stays readable
 const ys0=U.map(u=>u.y),MID=(Math.min(...ys0)+Math.max(...ys0))/2,front=Math.max(48,(Math.max(...ys0)-Math.min(...ys0))/2+30);
 const FX=[],ARR=[];let t=0,last=performance.now(),phase='form',done=0,shook=0;
 const youEl=document.getElementById('btl-you'),foeEl=document.getElementById('btl-foe');
 const label=()=>{const a=s=>U.filter(u=>u.side==s&&u.st!='dead'&&u.st!='gone').length,ta=s=>U.filter(u=>u.side==s).length;
  const m0=Math.round((ys.men+1)*a(0)/ta(0)),m1=Math.round(fs.men*a(1)/Math.max(1,ta(1)));const key=m0+':'+m1;if(key==lastL)return;lastL=key;
  const rn=q=>q>1?` <small>(1 figure = ${q} men)</small>`:'';if(youEl)youEl.innerHTML=`<b>Your band</b> ${m0} ${bar(a(0)/ta(0),'#4f9a52')}${rn(ys.ratio)}`;if(foeEl)foeEl.innerHTML=`${bar(a(1)/Math.max(1,ta(1)),'#c2412d')} ${m1} <b>${NAME[en.k]||'The enemy'}</b>${rn(fs.ratio)}`};let lastL='';
 const bar=(f,c)=>`<i class="btl-hp"><i style="width:${Math.round(f*100)}%;background:${c}"></i></i>`;
 const finish=()=>{if(done)return;done=1;const sk=document.getElementById('btl-skip');if(sk)sk.style.display='none';const rs=document.getElementById('btlres');if(rs){rs.innerHTML=resHTML;rs.style.display='block';cv.classList.add('done')}onEnd&&onEnd()};
 document.getElementById('btl-skip').onclick=()=>{for(const u of U){if(u.doom&&u.st!='dead'){u.st='dead';u.t=1}}phase='end';t=0;finish()};
 const alive=u=>u.st!='dead'&&u.st!='gone'&&u.st!='flee';
 function pickFoe(u){const wantD=Math.random()<.5,band=44*SC;let b=null,bd=1e9;for(const v of U){if(v.side==u.side||!alive(v))continue;const ay=Math.abs(v.y-u.y);const dd=Math.abs(v.x-u.x)+ay*(ay>band?12:2)+(v.att||0)*30*SC-(wantD&&v.doom?30*SC:0);if(dd<bd){bd=dd;b=v}}
  if(u.foe)u.foe.att=Math.max(0,(u.foe.att||0)-1);if(b)b.att=(b.att||0)+1;return b}
 function strike(u,v){AU.SFX&&AU.SFX.clash&&Math.random()<.5&&AU.SFX.clash();
  if(v.doom&&++v.hits>=v.need){v.st='dead';v.t=0;FX.push({k:'dust',x:v.x,y:v.y,t:0});if(!shook){shook=.15}}
  else if(Math.random()<.5&&!v.beast){v.st='block';v.t=0;FX.push({k:'spark',x:(u.x+v.x)/2,y:v.y-26*SC,t:0})}else{v.st='hit';v.t=0;FX.push({k:'spark',x:v.x,y:v.y-22*SC,t:0})}}
 function step(dt){t+=dt;if(shook>0)shook-=dt;
  if(phase=='form'&&t>1.4){phase='arrows';t=0;for(const u of U.filter(u=>u.bow).sort(()=>Math.random()-.5).slice(0,60))for(let i=0;i<2;i++)ARR.push({x:u.x,y:u.y-30*SC,tx:W/2+(u.side?-1:1)*rnd(60,190),ty:u.y+rnd(-50,50),t:-i*.35-Math.random()*.4,d:.9})}
  if(phase=='arrows'&&t>1.1){phase='melee';t=0}
  if(phase=='melee'){
   const GR=new Map(),cw=34*SC;for(const u of U)if(alive(u)){const k=Math.floor(u.x/cw)*1000+Math.floor(u.y/cw);let c=GR.get(k);if(!c)GR.set(k,c=[]);c.push(u)}
   const ahead=(u,dir)=>{const gx=Math.floor(u.x/cw),gy=Math.floor(u.y/cw);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const c=GR.get((gx+ox)*1000+gy+oy);if(c)for(const b of c){if(b===u||b.side!=u.side)continue;const fx=(b.x-u.x)*dir;if(fx>0&&fx<29*SC&&Math.abs(b.y-u.y)<16*SC)return true}}return false};
   for(const u of U){u.t+=dt;if(u.st=='dead'||u.st=='gone')continue;
    if(u.st=='flee'){u.x+=(u.side?1:-1)*100*dt;u.face=u.side?1:-1;if(u.x<-30||u.x>W+30)u.st='gone';continue}
    if(u.st=='hit'||u.st=='block'){if(u.t>.28){u.st='idle';u.t=0}continue}
    if(u.st=='atk'){if(u.t>.24&&!u.struck){u.struck=1;if(u.foe&&alive(u.foe))strike(u,u.foe)}if(u.t>.5){u.st='idle';u.t=0;u.struck=0;u.cd=rnd(.35,.9)}continue}
    if(!u.foe||!alive(u.foe))u.foe=pickFoe(u);const v=u.foe;if(!v){u.st='idle';continue}
    const reach=(u.beast||v.beast?48:u.horse||v.horse?46:36)*SC,dx=v.x-u.x,dy=v.y-u.y;u.face=dx>=0?1:-1;
    if(Math.abs(dx)<=reach&&Math.abs(dy)<16*SC){u.cd-=dt;u.st='idle';if(u.cd<=0){u.st='atk';u.t=0}}
    else{const sp=(u.horse?125:u.beast?110:82)*dt,dir=Math.sign(dx||1),tx=v.x-dir*reach*.9,mx=tx-u.x,my=v.y-u.y;if((v.att||0)>2&&Math.abs(dx)<95*SC&&!u.beast){u.st='idle';if(Math.random()<dt*.8)u.foe=pickFoe(u)}else if(ahead(u,dir)){u.y+=(u.ph%2<1?1:-1)*14*SC*dt;u.st=Math.abs(mx)>40?'walk':'idle'}else{u.x+=Math.sign(mx)*Math.min(sp,Math.abs(mx));u.st='walk'}if(u.st!='idle')u.y+=clamp(my,-1,1)*Math.min(Math.abs(my),(Math.abs(dx)<90*SC?38:14)*SC*dt)}}
   // nobody stands in anybody: push overlapping figures apart, friend or foe, so every blow can be seen
   const bx=28*SC,by=28*SC;for(const a of U){if(!alive(a))continue;const gx=Math.floor(a.x/cw),gy=Math.floor(a.y/cw);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const c=GR.get((gx+ox)*1000+gy+oy);if(c)for(const b of c){if(b===a||b.ph<a.ph||!alive(b))continue;
    const big=(a.horse||b.horse||a.beast||b.beast)?1.3:a.side!=b.side?1.12:1,dx=(b.x-a.x)/(bx*big)||.01,dy=(b.y-a.y)/(by*big)||(a.ph%2<1?.02:-.02),d=Math.hypot(dx,dy);if(d>=1)continue;const f=(1-d)/d*Math.min(.5,dt*7);a.x-=dx*bx*f;b.x+=dx*bx*f;a.y-=dy*by*f;b.y+=dy*by*f}}}
   for(const u of U)u.y=clamp(u.y,MID-front,MID+front);
   const left=U.some(u=>u.doom&&u.st!='dead');
   if(!left||t>22){for(const u of U)if(u.doom&&u.st!='dead'){u.st='dead';u.t=0}
    const loser=r.win?1:0;for(const u of U)if(u.side==loser&&alive(u)){u.st='flee'}phase='end';t=0}}
  else if(phase=='end'){for(const u of U){u.t+=dt;if(u.st=='flee'){u.x+=(u.side?1:-1)*110*dt;u.face=u.side?1:-1;if(u.x<-30||u.x>W+30)u.st='gone'}else if(u.st!='dead'&&u.st!='gone')u.st='win'}
   if(t>1.6)finish()}
  for(const a of ARR)a.t+=dt;for(let i=FX.length-1;i>=0;i--){FX[i].t+=dt;if(FX[i].t>.5)FX.splice(i,1)}}
 function frameOf(u,now){const n='c_'+u.k+'_';
  if(u.beast){const f=u.st=='atk'?4:u.st=='walk'||u.st=='flee'?Math.floor(now/120+u.ph)%4:5;return img('bz_'+u.k+f)}
  if(u.st=='atk')return img(n+'a'+Math.min(3,Math.floor(u.t/.125)))||img(n+'sidei');
  if(u.st=='hit')return img(n+'h')||img(n+'sidei');if(u.st=='block')return img(n+'k')||img(n+'sidei');
  if(u.st=='walk'||u.st=='flee')return img(n+'side'+(Math.floor(now/110+u.ph)%4));return img(n+'sidei')}
 // The camera holds everyone still in the fight, close enough to read each blow, and never leaves the field.
 const spot=()=>{const L=U.filter(alive),A=L.length?L:U.filter(u=>u.st!='gone');let x0=W,x1=0,y0=H,y1=0;for(const u of A){x0=Math.min(x0,u.x);x1=Math.max(x1,u.x);y0=Math.min(y0,u.y);y1=Math.max(y1,u.y)}
  const w=clamp(Math.max(x1-x0+110,(y1-y0+88)*CW/CH),nF>80?480:360,H*CW/CH),h=w*CH/CW;
  return{w,x:clamp((x0+x1)/2-w/2,0,W-w),y:clamp((y0+y1)/2-h/2-24,0,H-h)}};
 const VIEW=spot();let camT=performance.now();
 const field3={w:W,h:H,top:TOP,season:seasonOf(S.m||0),land:landHere().t};
 function draw(now){const sh=shook>0?(Math.random()-.5)*3:0,to=spot(),ease=1-Math.exp(-Math.min(.2,(now-camT)/1000)*1.9);camT=now;for(const k in VIEW)VIEW[k]+=(to[k]-VIEW[k])*ease;
  const zoom=CW/VIEW.w;x.setTransform(zoom,0,0,zoom,(sh-VIEW.x)*zoom,-VIEW.y*zoom);
  if(!paintFight(x,U,now,SC,false,field3,VIEW)){x.drawImage(bg,0,0);
  if(phase=='form'){x.globalAlpha=Math.min(1,t*2);for(const[s,col]of[[0,'#a8352a'],[1,en.k=='jin'?'#2a2a30':en.k=='xia'?'#e4dccb':'#3a3a3a']]){if(BEAST[en.k]&&s==1)continue;const fx=s?W-22:22;x.fillStyle='#5a3a20';x.fillRect(fx,TOP-6,2,40);x.fillStyle=col;x.fillRect(s?fx-14:fx+2,TOP-6,14,18);x.fillStyle='#e0a63a';x.fillRect(s?fx-14:fx+2,TOP+11,14,2)}x.globalAlpha=1}
  const L=[...U].filter(u=>u.st!='gone').sort((a,b)=>(a.st=='dead'?-1:0)-(b.st=='dead'?-1:0)||a.y-b.y);
  for(const u of L){
   const dx=u.x-(u.prevX??u.x),dy=u.y-(u.prevY??u.y);u.prevX=u.x;u.prevY=u.y;
   const moving=u.st==='walk'||u.st==='flee';
   if(dx||dy)u.heading=Math.abs(dy)>Math.abs(dx)?dy<0?'up':'down':'side';
   const dir=moving?u.heading||'side':'side';
   const mount=u.horse&&!u.hero&&u.st!=='dead'&&img(riderKey(u.k,dir));
   const im=mount||frameOf(u,now);if(!im)continue;const fl=u.face<0&&(!mount||dir==='side');
   x.save();x.translate(Math.round(u.x),Math.round(u.y));
   const up=u.st=='dead'&&u.beast&&u.t>.12;if(up){x.globalAlpha=.85;x.translate(0,im.height*.3);x.scale(1,-1)}
   else if(u.st=='dead'){x.globalAlpha=.85;x.rotate((u.side?1:-1)*Math.PI/2*Math.min(1,u.t*3));}
   else if(u.st=='win'){x.translate(0,-Math.abs(Math.sin(now/180+u.ph))*4)}
   if(SC!=1)x.scale(SC,SC);if(fl)x.scale(-1,1);
   x.fillStyle='rgba(0,0,0,.22)';if(u.st!='dead'){x.beginPath();x.ellipse(0,0,u.horse?14:8,2.2,0,0,7);x.fill()}
   let lift=mount&&moving?Math.round(Math.sin(now/78+u.ph)*1.5):0;if(!mount&&u.horse&&u.st!='dead'){const h=img('l_horse'+((u.st=='walk'||u.st=='flee')?Math.floor(now/140)%2:0));if(h){x.drawImage(h,-18,-30,36,31);lift=14}}
   if(mount&&u.st==='atk'){const f=Math.sin(Math.min(1,u.t/.5)*Math.PI);x.translate(6*f,0);x.rotate(.09*f)}
   if(mount&&u.st==='hit')x.translate(-3,0);
   if(u.tint)x.filter='hue-rotate(160deg) saturate(.6)';
   x.drawImage(im,-Math.round(im.width/2),up?0:-im.height-lift);x.filter='none';
   if(u.hero&&u.st!='dead'){x.fillStyle='#ffd560';x.beginPath();x.moveTo(-3,-im.height-lift-6);x.lineTo(3,-im.height-lift-6);x.lineTo(0,-im.height-lift-2);x.fill()}
   x.restore()}}
  for(const a of ARR){if(a.t<0||a.t>a.d)continue;const k=a.t/a.d,px=a.x+(a.tx-a.x)*k,py=a.y+(a.ty-a.y)*k-Math.sin(k*Math.PI)*40;const k2=Math.min(1,k+.04),qx=a.x+(a.tx-a.x)*k2,qy=a.y+(a.ty-a.y)*k2-Math.sin(k2*Math.PI)*40;
   x.strokeStyle='#3a2a1a';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+(qx-px)*3,py+(qy-py)*3);x.stroke()}
  for(const f of FX){if(f.k=='spark'){x.fillStyle=`rgba(255,240,180,${1-f.t*2})`;const s=2+f.t*14;for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;x.fillRect(f.x+Math.cos(a)*s,f.y+Math.sin(a)*s,2,2)}x.fillStyle='#fff';if(f.t<.12)x.fillRect(f.x-1,f.y-1,3,3)}
   else{x.fillStyle=`rgba(210,190,150,${.6-f.t})`;for(let i=0;i<5;i++)x.fillRect(f.x-10+i*5,f.y-2-f.t*10-(i%2)*3,4,3)}}
  x.setTransform(CW/560,0,0,CW/560,0,0);const M=280;
  if(phase=='form'){x.fillStyle='rgba(30,18,10,.6)';x.fillRect(M-46,8,92,18);x.fillStyle='#ffe8b0';x.font='bold 11px Nunito, sans-serif';x.textAlign='center';x.fillText(BEAST[en.k]?'The beast charges!':'Charge!',M,21)}
  if(phase=='end'){x.fillStyle='rgba(30,18,10,.6)';x.fillRect(M-50,8,100,18);x.fillStyle=r.win?'#b8f0a0':'#ffb0a0';x.font='bold 11px Nunito, sans-serif';x.textAlign='center';x.fillText(r.win?'Victory':'Defeat',M,21)}}
 function loop(now){if(!document.body.contains(cv))return;let dt=Math.min(.25,(now-last)/1000);last=now;const t0=performance.now();while(dt>0){const d=Math.min(.04,dt);step(d);dt-=d}draw(now);label();PERF.n++;PERF.ms+=performance.now()-t0;requestAnimationFrame(loop)}
 label();requestAnimationFrame(loop);const PERF={n:0,ms:0};window.__btl={U,PERF,get phase(){return phase},get t(){return t}};
 return{U,finish}}
