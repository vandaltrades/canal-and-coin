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

const W=420,H=200,TOP=62,BOT=192;
const BEAST={wolf:[3,6],tiger:[1,1],boar:[2,3],bear:[1,1]};
const NAME={jin:'Jin riders',xia:'Western Xia',bandit:'Bandits',garrison:'The garrison',wolf:'Wolves',tiger:'Tiger',boar:'Boars',bear:'Bear',liao:'Liao horsemen'};
const img=k=>{const g=window.game,t=g&&g.textures&&g.textures.exists(k)&&g.textures.get(k);return t?t.getSourceImage():null};
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// the men on your side, from the party as it stood before the fight
export function snap(){const P=S.party||{},T=S.troops||{};return{yamen:P.yamen||0,biaoju:P.biaoju||0,merc:P.merc||0,army:P.army||0,priv:P.priv||0,arch:(T.archer||0)+(T.xbow||0),cav:T.cav||0,spear:T.spear||0}}

function sideYou(sn,you,lost){const pool=[];const add=(k,n,o={})=>{for(let i=0;i<n;i++)pool.push({k,...o})};
 const tot=Object.values(sn).reduce((a,b)=>a+b,0);const n=clamp(Math.round(you/9),tot?2:0,11);
 const share=[['soldier',sn.yamen+sn.army+sn.spear],['escort',sn.biaoju+sn.merc+sn.priv],['soldier',sn.arch,{bow:1}],['soldier',sn.cav,{horse:1}]].filter(s=>s[1]>0);
 const st=share.reduce((a,s)=>a+s[1],0)||1;for(const[k,c,o]of share)add(k,Math.round(n*c/st),o);while(pool.length>n)pool.pop();while(pool.length<n&&share.length)pool.push({k:share[0][0]});
 const lostN=Object.values(lost||{}).reduce((a,b)=>a+b,0);return{units:[{k:heroKey(S),hero:1,horse:S.path=='wu'&&(S.rank||0)>=2},...pool],lostFrac:tot?clamp(lostN/tot,0,1):0}}

function sideFoe(en){const k=en.k;if(BEAST[k]){const[a,b]=BEAST[k];const n=Math.round(rnd(a,b));return Array.from({length:n},()=>({k,beast:1}))}
 const n=clamp(Math.round(en.str/9),2,12),out=[];
 for(let i=0;i<n;i++){if(k=='jin'||k=='liao')out.push(i==0&&en.str>80?{k:'jinchief',horse:1}:Math.random()<.6?{k:'jinrider',horse:1,bow:Math.random()<.5}:{k:'jinfoot'});
  else if(k=='xia')out.push(Math.random()<.55?{k:'xiarider',horse:1,bow:Math.random()<.5}:{k:'xiafoot',bow:Math.random()<.3});
  else if(k=='bandit')out.push({k:'bandit',bow:Math.random()<.15});
  else out.push({k:'soldier',tint:1})}return out}

// the field: sky, far hills, ground by the land you stand on and the season
function field(){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const t=(S.hero&&rat(Math.round(S.hero.rx),Math.round(S.hero.ry)))||{};const s=seasonOf(S.m||0),steppe=t.t=='N'||t.t=='P',hill=t.t=='H'||t.t=='m',wood=t.t=='F';
 const G=s==3?['#e8ecef','#d4dae0','#bcc6cf']:steppe?['#c8b47a','#b49f64','#9c8a52']:s==2?['#a8a050','#948a40','#7c7434']:['#7fae4c','#6a9a3e','#588632'];
 const sky=x.createLinearGradient(0,0,0,TOP);sky.addColorStop(0,s==3?'#b8c4d0':'#9cc4e4');sky.addColorStop(1,s==3?'#dde4ea':'#e4eef0');x.fillStyle=sky;x.fillRect(0,0,W,TOP);
 x.fillStyle=hill?'#7a8a9a':'#9aaab4';x.beginPath();x.moveTo(0,TOP);for(let i=0;i<=W;i+=20)x.lineTo(i,TOP-12-Math.abs(Math.sin(i*.021+1))*(hill?34:16)-Math.sin(i*.07)*4);x.lineTo(W,TOP);x.fill();
 x.fillStyle=hill?'#5e6e7c':'#7e909a';x.beginPath();x.moveTo(0,TOP);for(let i=0;i<=W;i+=16)x.lineTo(i,TOP-4-Math.abs(Math.sin(i*.035+3))*(hill?20:9));x.lineTo(W,TOP);x.fill();
 x.fillStyle=G[0];x.fillRect(0,TOP,W,H-TOP);
 let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<900;i++){const px=r()*W|0,py=TOP+(r()*(H-TOP))|0;x.fillStyle=G[1+(r()*2|0)];x.fillRect(px,py,r()<.5?2:1,1)}
 for(let i=0;i<110;i++){const px=r()*W|0,py=TOP+4+(r()*(H-TOP-4))|0;x.fillStyle=G[2];x.fillRect(px,py,1,2);x.fillRect(px+2,py+1,1,1)}
 const tree=img(wood||!steppe?'pr_pine'+s+'0':'pr_bush'+s+'0');if(tree){for(const[px,py]of[[18,TOP-30],[60,TOP-36],[350,TOP-32],[384,TOP-26]])x.drawImage(tree,px,py,tree.width*.6,tree.height*.6)}
 const rock=img('pr_rock0');if(rock)x.drawImage(rock,300,BOT-4);
 return c}

function unitsFor(list,side,doomN){const n=list.length,cols=Math.ceil(n/4);
 const U=list.map((o,i)=>{const col=Math.floor(i/5),row=i%5;const x0=side==0?100-col*22:W-100+col*22,y0=TOP+22+row*((BOT-TOP-24)/5)+(col%2)*10;
  return{...o,side,x:x0,y:y0,hx:x0,hy:y0,hp:1,doom:0,hits:0,need:1+(Math.random()*2|0),st:'idle',t:0,cd:rnd(.1,.6),face:side==0?1:-1,foe:null,ph:Math.random()*1000}});
 const cand=U.filter(u=>!u.hero).sort(()=>Math.random()-.5);for(let i=0;i<Math.min(doomN,cand.length);i++)cand[i].doom=1;return U}

export function html(title){return`<h2>${title}</h2><canvas id="btlcv" width="${W}" height="${H}"></canvas><div class="btl-bar"><span id="btl-you"></span><button class="mini" id="btl-skip">Skip</button><span id="btl-foe"></span></div><div id="btlres" style="display:none"></div>`}

// stage the fight r (from game.fight) between your snapshot and enemy en, then show resHTML
export function play(en,sn,r,resHTML,onEnd){const cv=document.getElementById('btlcv');if(!cv){onEnd&&onEnd();return}const x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 const bg=field();const ys=sideYou(sn,r.you||0,r.lost);const foeList=sideFoe(en);
 const youDoom=r.win?Math.round((ys.units.length-1)*ys.lostFrac):Math.max(1,Math.round((ys.units.length-1)*.45));
 const foeDoom=r.win?foeList.length:Math.round(foeList.length*.25);
 const U=[...unitsFor(ys.units,0,youDoom),...unitsFor(foeList,1,foeDoom)];
 if(r.win){const f=U.filter(u=>u.side==1);const keep=Math.floor(f.length*.3);f.slice(0,keep).forEach(u=>u.doom=0)}// a few break and run
 const FX=[],ARR=[];let t=0,last=performance.now(),phase='form',done=0,shook=0;
 const youEl=document.getElementById('btl-you'),foeEl=document.getElementById('btl-foe');
 const label=()=>{const a=s=>U.filter(u=>u.side==s&&u.st!='dead'&&u.st!='gone').length,ta=s=>U.filter(u=>u.side==s).length;
  if(youEl)youEl.innerHTML=`<b>Your band</b> ${bar(a(0)/ta(0),'#4f9a52')}`;if(foeEl)foeEl.innerHTML=`${bar(a(1)/Math.max(1,ta(1)),'#c2412d')} <b>${NAME[en.k]||'The enemy'}</b>`};
 const bar=(f,c)=>`<i class="btl-hp"><i style="width:${Math.round(f*100)}%;background:${c}"></i></i>`;
 const finish=()=>{if(done)return;done=1;const sk=document.getElementById('btl-skip');if(sk)sk.style.display='none';const rs=document.getElementById('btlres');if(rs){rs.innerHTML=resHTML;rs.style.display='block'}onEnd&&onEnd()};
 document.getElementById('btl-skip').onclick=()=>{for(const u of U){if(u.doom&&u.st!='dead'){u.st='dead';u.t=1}}phase='end';t=0;finish()};
 const alive=u=>u.st!='dead'&&u.st!='gone'&&u.st!='flee';
 function pickFoe(u){const F=U.filter(v=>v.side!=u.side&&alive(v));if(!F.length)return null;const d=F.filter(v=>v.doom);const L=d.length&&(Math.random()<.5)?d:F;
  let b=null,bd=1e9;for(const v of L){const n=U.filter(w=>w.foe==v&&w!=u).length;const dd=Math.abs(v.x-u.x)+Math.abs(v.y-u.y)*3+n*40;if(dd<bd){bd=dd;b=v}}return b}
 function strike(u,v){AU.SFX&&AU.SFX.clash&&Math.random()<.5&&AU.SFX.clash();
  if(v.doom&&++v.hits>=v.need){v.st='dead';v.t=0;FX.push({k:'dust',x:v.x,y:v.y,t:0});if(!shook){shook=.15}}
  else if(Math.random()<.5&&!v.beast){v.st='block';v.t=0;FX.push({k:'spark',x:(u.x+v.x)/2,y:v.y-26,t:0})}else{v.st='hit';v.t=0;FX.push({k:'spark',x:v.x,y:v.y-22,t:0})}}
 function step(dt){t+=dt;if(shook>0)shook-=dt;
  if(phase=='form'&&t>.9){phase='arrows';t=0;for(const u of U)if(u.bow)for(let i=0;i<2;i++)ARR.push({x:u.x,y:u.y-30,tx:rnd(W*.4,W*.6)+(u.side?-60:60),ty:rnd(TOP+20,BOT),t:-i*.35-Math.random()*.4,d:.9})}
  if(phase=='arrows'&&t>.8){phase='melee';t=0}
  if(phase=='melee'){
   for(const u of U){u.t+=dt;if(u.st=='dead'||u.st=='gone')continue;
    if(u.st=='flee'){u.x+=(u.side?1:-1)*70*dt;u.face=u.side?1:-1;if(u.x<-30||u.x>W+30)u.st='gone';continue}
    if(u.st=='hit'||u.st=='block'){if(u.t>.28){u.st='idle';u.t=0}continue}
    if(u.st=='atk'){if(u.t>.24&&!u.struck){u.struck=1;if(u.foe&&alive(u.foe))strike(u,u.foe)}if(u.t>.5){u.st='idle';u.t=0;u.struck=0;u.cd=rnd(.35,.9)}continue}
    if(!u.foe||!alive(u.foe))u.foe=pickFoe(u);const v=u.foe;if(!v){u.st='idle';continue}
    const reach=u.beast||v.beast?22:18,dx=v.x-u.x,dy=v.y-u.y;u.face=dx>=0?1:-1;
    if(Math.abs(dx)<=reach&&Math.abs(dy)<10){u.cd-=dt;u.st='idle';if(u.cd<=0){u.st='atk';u.t=0}}
    else{const sp=(u.horse?88:u.beast?80:62)*dt,tx=v.x-Math.sign(dx||1)*reach*.9,ty=v.y+(u.side?3:-3);const mx=tx-u.x,my=ty-u.y,m=Math.hypot(mx,my)||1;u.x+=mx/m*Math.min(sp,m);u.y+=my/m*Math.min(sp,m)*.8;u.st='walk'}}
   // spread out a little so they don't stack
   for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const a=U[i],b=U[j];if(!alive(a)||!alive(b))continue;const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<16&&Math.abs(dy)<11){const s=dy>=0?1:-1,q=dx>=0?1:-1;a.y-=s*40*dt;b.y+=s*40*dt;if(a.side==b.side){a.x-=q*14*dt;b.x+=q*14*dt}}}
   for(const u of U)u.y=clamp(u.y,TOP+14,BOT);
   const left=U.some(u=>u.doom&&u.st!='dead');
   if(!left||t>16){for(const u of U)if(u.doom&&u.st!='dead'){u.st='dead';u.t=0}
    const loser=r.win?1:0;for(const u of U)if(u.side==loser&&alive(u)){u.st='flee'}phase='end';t=0}}
  else if(phase=='end'){for(const u of U){u.t+=dt;if(u.st=='flee'){u.x+=(u.side?1:-1)*80*dt;u.face=u.side?1:-1;if(u.x<-30||u.x>W+30)u.st='gone'}else if(u.st!='dead'&&u.st!='gone')u.st='win'}
   if(t>1.6)finish()}
  for(const a of ARR)a.t+=dt;for(let i=FX.length-1;i>=0;i--){FX[i].t+=dt;if(FX[i].t>.5)FX.splice(i,1)}}
 function frameOf(u,now){const n='c_'+u.k+'_';
  if(u.beast){const f=u.st=='atk'?4:u.st=='walk'||u.st=='flee'?Math.floor(now/120+u.ph)%4:5;return img('bz_'+u.k+f)}
  if(u.st=='atk')return img(n+'a'+Math.min(3,Math.floor(u.t/.125)))||img(n+'sidei');
  if(u.st=='hit')return img(n+'h')||img(n+'sidei');if(u.st=='block')return img(n+'k')||img(n+'sidei');
  if(u.st=='walk'||u.st=='flee')return img(n+'side'+(Math.floor(now/110+u.ph)%4));return img(n+'sidei')}
 function draw(now){x.setTransform(1,0,0,1,0,0);const sh=shook>0?(Math.random()-.5)*3:0;x.translate(sh,0);x.drawImage(bg,0,0);
  if(phase=='form'){x.globalAlpha=Math.min(1,t*2);for(const[s,col]of[[0,'#a8352a'],[1,en.k=='jin'?'#2a2a30':en.k=='xia'?'#e4dccb':'#3a3a3a']]){if(BEAST[en.k]&&s==1)continue;const fx=s?W-22:22;x.fillStyle='#5a3a20';x.fillRect(fx,TOP-6,2,40);x.fillStyle=col;x.fillRect(s?fx-14:fx+2,TOP-6,14,18);x.fillStyle='#e0a63a';x.fillRect(s?fx-14:fx+2,TOP+11,14,2)}x.globalAlpha=1}
  const L=[...U].filter(u=>u.st!='gone').sort((a,b)=>(a.st=='dead'?-1:0)-(b.st=='dead'?-1:0)||a.y-b.y);
  for(const u of L){const im=frameOf(u,now);if(!im)continue;const fl=u.face<0;
   x.save();x.translate(Math.round(u.x),Math.round(u.y));
   const up=u.st=='dead'&&u.beast&&u.t>.12;if(up){x.globalAlpha=.85;x.translate(0,im.height*.3);x.scale(1,-1)}
   else if(u.st=='dead'){x.globalAlpha=.85;x.rotate((u.side?1:-1)*Math.PI/2*Math.min(1,u.t*3));}
   else if(u.st=='win'){x.translate(0,-Math.abs(Math.sin(now/180+u.ph))*4)}
   if(fl)x.scale(-1,1);
   x.fillStyle='rgba(0,0,0,.22)';if(u.st!='dead'){x.beginPath();x.ellipse(0,0,u.horse?14:8,2.2,0,0,7);x.fill()}
   let lift=0;if(u.horse&&u.st!='dead'){const h=img('l_horse'+((u.st=='walk'||u.st=='flee')?Math.floor(now/140)%2:0));if(h){x.drawImage(h,-18,-30,36,31);lift=14}}
   if(u.tint)x.filter='hue-rotate(160deg) saturate(.6)';
   x.drawImage(im,-Math.round(im.width/2),up?0:-im.height-lift);x.filter='none';
   if(u.hero&&u.st!='dead'){x.fillStyle='#ffd560';x.beginPath();x.moveTo(-3,-im.height-lift-6);x.lineTo(3,-im.height-lift-6);x.lineTo(0,-im.height-lift-2);x.fill()}
   x.restore()}
  for(const a of ARR){if(a.t<0||a.t>a.d)continue;const k=a.t/a.d,px=a.x+(a.tx-a.x)*k,py=a.y+(a.ty-a.y)*k-Math.sin(k*Math.PI)*40;const k2=Math.min(1,k+.04),qx=a.x+(a.tx-a.x)*k2,qy=a.y+(a.ty-a.y)*k2-Math.sin(k2*Math.PI)*40;
   x.strokeStyle='#3a2a1a';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+(qx-px)*3,py+(qy-py)*3);x.stroke()}
  for(const f of FX){if(f.k=='spark'){x.fillStyle=`rgba(255,240,180,${1-f.t*2})`;const s=2+f.t*14;for(let i=0;i<4;i++){const a=i*Math.PI/2+.6;x.fillRect(f.x+Math.cos(a)*s,f.y+Math.sin(a)*s,2,2)}x.fillStyle='#fff';if(f.t<.12)x.fillRect(f.x-1,f.y-1,3,3)}
   else{x.fillStyle=`rgba(210,190,150,${.6-f.t})`;for(let i=0;i<5;i++)x.fillRect(f.x-10+i*5,f.y-2-f.t*10-(i%2)*3,4,3)}}
  if(phase=='form'){x.fillStyle='rgba(30,18,10,.6)';x.fillRect(W/2-46,8,92,18);x.fillStyle='#ffe8b0';x.font='bold 11px Nunito, sans-serif';x.textAlign='center';x.fillText(BEAST[en.k]?'The beast charges!':'Charge!',W/2,21)}
  if(phase=='end'){x.fillStyle='rgba(30,18,10,.6)';x.fillRect(W/2-50,8,100,18);x.fillStyle=r.win?'#b8f0a0':'#ffb0a0';x.font='bold 11px Nunito, sans-serif';x.textAlign='center';x.fillText(r.win?'Victory':'Defeat',W/2,21)}}
 function loop(now){if(!document.body.contains(cv))return;let dt=Math.min(.25,(now-last)/1000);last=now;while(dt>0){const d=Math.min(.04,dt);step(d);dt-=d}draw(now);label();requestAnimationFrame(loop)}
 label();requestAnimationFrame(loop);window.__btl={U,get phase(){return phase},get t(){return t}};
 return{U,finish}}
