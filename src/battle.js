import {paintFight} from './combatView.js';
import {riderKey} from './roadart.js';
// battle.js (v1.07, Alvin: "realm encounters should resolve via a popup screen with actual battle instead of text.
// the 2 sides should fight and be animated"). Every fight that goes through the battle card (road bandits, Jin and
// Xia riders, beasts, lairs, sieges, campaigns, outposts) now plays out on a full-screen battlefield before the result.
// The outcome is still decided by game.fight() (odds, plans, troop roles); this screen stages that outcome: the
// same number of your men fall as the ledger says, the losing side breaks and runs, the winners cheer.
import {S} from './state.js';
import {heroKey} from './chars.js';
import {seasonOf} from './art.js';
import {rat} from './realm.js';
import * as AU from './audio.js';

const W=560,H=260,TOP=66,BOT=252;
const BEAST={wolf:[3,6],tiger:[1,1],boar:[2,3],bear:[1,1]};
const NAME={jin:'Jin riders',xia:'Western Xia',bandit:'Bandits',garrison:'The garrison',wolf:'Wolves',tiger:'Tiger',boar:'Boars',bear:'Bear',liao:'Liao horsemen'};
const img=k=>{const g=window.game,t=g&&g.textures&&g.textures.exists(k)&&g.textures.get(k);return t?t.getSourceImage():null};
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// the men on your side, from the party as it stood before the fight
export function snap(){const P=S.party||{},T=S.troops||{};return{yamen:P.yamen||0,biaoju:P.biaoju||0,merc:P.merc||0,army:P.army||0,priv:P.priv||0,arch:(T.archer||0)+(T.xbow||0),cav:T.cav||0,spear:T.spear||0}}

const CAP=200;// most figures drawn per side; above that each figure stands for several men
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
 const tree=img(wood||!steppe?'pr_pine'+s+'0':'pr_bush'+s+'0');if(tree){for(const[px,py]of[[18,TOP-30],[60,TOP-36],[W-70,TOP-32],[W-36,TOP-26]])x.drawImage(tree,px,py,tree.width*.6,tree.height*.6)}
 const rock=img('pr_rock0');if(rock)x.drawImage(rock,W-150,BOT-10);
 return c}

// lay a side out in formation: foot in front, the hero just behind, archers behind them, horse at the back
function unitsFor(side,sd,hero,sc){const U=[],dir=side==0?-1:1,span=BOT-TOP-22,dx=Math.max(8,14*sc);let x=W/2+dir*Math.max(60,110*sc);
 const mk=(o,px,py)=>U.push({...o,side,x:px,y:py,hp:1,doom:0,hits:0,need:1+(Math.random()*2|0),st:'idle',t:0,cd:rnd(.1,.6),face:-dir,foe:null,ph:Math.random()*1000});
 for(const f of[0,1,2]){for(const g of sd.G.filter(g=>g.f==f)){const R=Math.min(g.o&&g.o.horse?8:10,g.n),C=Math.ceil(g.n/R),dy=Math.min(16,span/R),y0=TOP+18+(span-dy*(R-1))/2;
   for(let i=0;i<g.n;i++){const c=Math.floor(i/R),r=i%R;mk({k:g.k,...(g.o||{})},x+dir*c*dx*(g.o&&g.o.horse?1.4:1)+(r%2)*dir*3,y0+r*dy)}x+=dir*(C*dx*(g.o&&g.o.horse?1.4:1)+dx*.6)}
  if(f==0&&hero){mk(hero,x,TOP+18+span/2);x+=dir*dx}}
 const cand=U.filter(u=>!u.hero).sort(()=>Math.random()-.5);for(let i=0;i<Math.min(sd.doom,cand.length);i++)cand[i].doom=1;return U}

export function html(title){return `<section class="war-view"><style>
#modal:has(.war-view),#modal .card:has(.war-view){padding:0!important;max-height:none!important;max-width:none!important;width:100%;height:100%;overflow:hidden!important;border:none!important;border-radius:0!important;box-shadow:none!important;background:#27261e!important}
.war-view{position:absolute;inset:0;color:#fff1cd;background:#29271f;display:flex;align-items:center;justify-content:center}
#modal .war-view #btlcv{display:block;width:100%;height:100%;max-width:none;object-fit:fill;image-rendering:auto;touch-action:none;border:none;border-radius:0;margin:0;background:#34291e}
.war-view .war-top,.war-view .war-bar,.war-view .war-unit{position:absolute;display:flex;align-items:center;justify-content:center;gap:16px;padding:9px 15px;background:#211b15e8;border:1px solid #ac8552;box-shadow:0 3px 14px #20170b55;font:15px Georgia,serif}
.war-view .war-top{top:14px;pointer-events:none}.war-view .war-phase{color:#f7c36c}
.war-view .war-bar{bottom:13px;max-width:96%;flex-wrap:wrap;gap:12px}
.war-view .war-unit{bottom:80px;font-size:13px;pointer-events:none}
.war-view .war-unit:empty,.war-view .war-tools:empty,.war-view .war-phase:empty{display:none}
.war-view button{padding:7px 10px;background:#46382a;color:#ffebb9;border:1px solid #af8950;cursor:pointer;font:bold 14px Georgia,serif}
.war-view button:hover,.war-view button.chosen{background:#944327}
.war-view #btlres{position:absolute;max-width:min(540px,86vw);max-height:76vh;overflow:auto;padding:22px;background:#f9ebc8;color:#3c2817;box-shadow:0 10px 55px #19120bbb;border:4px double #895936}
.war-view:has(#btlres[style*="block"]) .war-bar,.war-view:has(#btlres[style*="block"]) .war-unit{display:none}
@media(max-width:760px){.war-view .war-bar{gap:4px;font-size:12px}.war-view .war-unit{display:none}.war-view button{font-size:12px;padding:6px}.war-view .btl-hp{display:none}}
</style><canvas id="btlcv" width="${2*W}" height="${2*H}"></canvas>
<div class="war-top"><b>${title}</b><span class="war-phase"></span></div><div class="war-unit"></div>
<div class="war-bar"><span id="btl-you"></span><span class="war-tools"></span><button id="btl-skip">Skip</button><span id="btl-foe"></span></div><div id="btlres" style="display:none"></div></section>`}

export async function playField(stats,resolve){
 const canvas=document.getElementById('btlcv'),host=canvas.closest('.war-view');
 host.querySelector('#btl-skip').hidden=true;
 host.querySelector('.war-phase').textContent='Surveying the battlefield';
 let settled=false;
 const finish=outcome=>{
  if(settled||!host.isConnected)return;
  settled=true;
  const report=host.querySelector('#btlres');
  report.innerHTML=resolve(outcome);report.style.display='block'
 };
 try{
  const [{fieldView},{survey},{enemyRanks}]=await Promise.all([import('./field3d.js'),import('./fieldLand.js'),import('./fieldOrders.js')]);
  if(!host.isConnected)return;
  stats.enemy??=enemyRanks(stats.k,stats.str,stats.foe);
  const total=[...stats.roster,stats.enemy].reduce((n,g)=>n+Object.values(g).reduce((a,b)=>a+b,0),0);
  const land=survey(stats.x??S.hero.rx,stats.y??S.hero.ry,total,stats.gate);
  fieldView(canvas,host,stats,land,finish)
 }catch(e){console.error('Field deployment',e);finish({error:true})}
}

export function playSiege(stats,result,onEnd){
 const cv=document.getElementById('btlcv'),host=cv.closest('.war-view');
 let done=false;
 const finish=outcome=>{
  if(done||!host.isConnected)return;
  done=true;
  const report=host.querySelector('#btlres');report.innerHTML=typeof result==='function'?result(outcome):result;report.style.display='block';onEnd?.()
 };
 host.querySelector('.war-phase').textContent='Assembling armies';
 const skip=host.querySelector('#btl-skip');
 skip.hidden=!!stats.live;
 if(!stats.live)skip.onclick=()=>finish();
 Promise.all([import('./siege3d.js'),import('./siegeSite.js'),import('./siegeGround.js')]).then(([{siege},{surveyCity},{fronts}])=>{
  if(done||!cv.isConnected)return;
  const site=surveyCity(stats.city||'yanjing');
  if(stats.damage)site.damage=stats.damage;
  const gates=fronts(site);
  const select=document.createElement('div');
  select.className='gate-choice';
  select.style.cssText='position:absolute;display:flex;gap:12px;flex-wrap:wrap;justify-content:center;padding:20px;background:#281f16;border:1px solid #ac8552';
  const deploy=i=>{
   select.remove();
   host.querySelector('.war-top b').textContent+=' · '+gates[i].name;
   try{siege(cv,host,{...stats,site,gate:i},finish)}catch(error){console.error(error);finish(stats.live?{error:true}:undefined)}
  };
  if(!stats.live||gates.length===1)return deploy(gates[stats.gate]?stats.gate:0);
  host.querySelector('.war-phase').textContent='Choose your approach';
  gates.forEach((g,i)=>{
   const b=document.createElement('button');b.textContent=g.name;b.onclick=()=>{stats.gate=i;deploy(i)};select.append(b)
  });
  const quit=document.createElement('button');quit.textContent='Withdraw';
  quit.onclick=()=>{select.remove();finish({win:false,loss:0,reason:'Withdrew before battle'})};select.append(quit);host.append(select)
 }).catch(error=>{console.error('Siege rendering',error);finish(stats.live?{error:true}:undefined)});
 return {finish}
}

// stage the fight r (from game.fight) between your snapshot and enemy en, then show resHTML
export function play(en,sn,r,resHTML,onEnd){const cv=document.getElementById('btlcv');if(!cv){onEnd&&onEnd();return}const ys=sideYou(sn,r.lost),fs=sideFoe(en,r.win);
 if(en.capture!=null||en.k==='garrison'){
  return playSiege({city:en.capture||en.city,men:ys.men+1,lost:Math.min(ys.men,sumL(r.lost)),cavalry:sn.cav||0,foe:fs.men,str:en.str,win:r.win},resHTML,onEnd)
 }
 cv.height=Math.round(2*clamp(W*innerHeight/innerWidth,H,570));
 const x=cv.getContext('2d');x.imageSmoothingEnabled=true;
 const bg=field();
 const nF=ys.G.reduce((a,g)=>a+g.n,0)+fs.G.reduce((a,g)=>a+g.n,0)+1,SC=nF>150?.5:nF>80?.6:nF>36?.75:nF>16?.88:1;
 const U=[...unitsFor(0,ys,{k:heroKey(S),hero:1,horse:S.path=='wu'&&(S.rank||0)>=2},SC),...unitsFor(1,fs,null,SC)];
 if(!r.win&&!U.some(u=>u.side==0&&u.doom)){const c=U.find(u=>u.side==0&&!u.hero);if(c)c.doom=1}
 const FX=[],ARR=[];let t=0,last=performance.now(),phase='form',done=0,shook=0;
 const youEl=document.getElementById('btl-you'),foeEl=document.getElementById('btl-foe');
 const label=()=>{const a=s=>U.filter(u=>u.side==s&&u.st!='dead'&&u.st!='gone').length,ta=s=>U.filter(u=>u.side==s).length;
  const m0=Math.round((ys.men+1)*a(0)/ta(0)),m1=Math.round(fs.men*a(1)/Math.max(1,ta(1)));const key=m0+':'+m1;if(key==lastL)return;lastL=key;
  const rn=q=>q>1?` <small>(1 figure = ${q} men)</small>`:'';if(youEl)youEl.innerHTML=`<b>Your band</b> ${m0} ${bar(a(0)/ta(0),'#4f9a52')}${rn(ys.ratio)}`;if(foeEl)foeEl.innerHTML=`${bar(a(1)/Math.max(1,ta(1)),'#c2412d')} ${m1} <b>${NAME[en.k]||'The enemy'}</b>${rn(fs.ratio)}`};let lastL='';
 const bar=(f,c)=>`<i class="btl-hp"><i style="width:${Math.round(f*100)}%;background:${c}"></i></i>`;
 const finish=()=>{if(done)return;done=1;const sk=document.getElementById('btl-skip');if(sk)sk.style.display='none';const rs=document.getElementById('btlres');if(rs){rs.innerHTML=resHTML;rs.style.display='block'}onEnd&&onEnd()};
 document.getElementById('btl-skip').onclick=()=>{for(const u of U){if(u.doom&&u.st!='dead'){u.st='dead';u.t=1}}phase='end';t=0;finish()};
 const alive=u=>u.st!='dead'&&u.st!='gone'&&u.st!='flee';
 function pickFoe(u){const wantD=Math.random()<.5,band=30*SC;let b=null,bd=1e9;for(const v of U){if(v.side==u.side||!alive(v))continue;const ay=Math.abs(v.y-u.y);const dd=Math.abs(v.x-u.x)+ay*(ay>band?12:2)+(v.att||0)*30*SC-(wantD&&v.doom?30*SC:0);if(dd<bd){bd=dd;b=v}}
  if(u.foe)u.foe.att=Math.max(0,(u.foe.att||0)-1);if(b)b.att=(b.att||0)+1;return b}
 function strike(u,v){AU.SFX&&AU.SFX.clash&&Math.random()<.5&&AU.SFX.clash();
  if(v.doom&&++v.hits>=v.need){v.st='dead';v.t=0;FX.push({k:'dust',x:v.x,y:v.y,t:0});if(!shook){shook=.15}}
  else if(Math.random()<.5&&!v.beast){v.st='block';v.t=0;FX.push({k:'spark',x:(u.x+v.x)/2,y:v.y-26*SC,t:0})}else{v.st='hit';v.t=0;FX.push({k:'spark',x:v.x,y:v.y-22*SC,t:0})}}
 function step(dt){t+=dt;if(shook>0)shook-=dt;
  if(phase=='form'&&t>1.4){phase='arrows';t=0;for(const u of U.filter(u=>u.bow).sort(()=>Math.random()-.5).slice(0,60))for(let i=0;i<2;i++)ARR.push({x:u.x,y:u.y-30*SC,tx:rnd(W*.4,W*.6)+(u.side?-60:60),ty:rnd(TOP+20,BOT),t:-i*.35-Math.random()*.4,d:.9})}
  if(phase=='arrows'&&t>1.1){phase='melee';t=0}
  if(phase=='melee'){
   const GR=new Map(),cw=16*SC;for(const u of U)if(alive(u)){const k=Math.floor(u.x/cw)*1000+Math.floor(u.y/cw);let c=GR.get(k);if(!c)GR.set(k,c=[]);c.push(u)}
   const ahead=(u,dir)=>{const gx=Math.floor(u.x/cw),gy=Math.floor(u.y/cw);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const c=GR.get((gx+ox)*1000+gy+oy);if(c)for(const b of c){if(b===u||b.side!=u.side)continue;const fx=(b.x-u.x)*dir;if(fx>0&&fx<11*SC&&Math.abs(b.y-u.y)<7*SC)return true}}return false};
   for(const u of U){u.t+=dt;if(u.st=='dead'||u.st=='gone')continue;
    if(u.st=='flee'){u.x+=(u.side?1:-1)*70*dt;u.face=u.side?1:-1;if(u.x<-30||u.x>W+30)u.st='gone';continue}
    if(u.st=='hit'||u.st=='block'){if(u.t>.28){u.st='idle';u.t=0}continue}
    if(u.st=='atk'){if(u.t>.24&&!u.struck){u.struck=1;if(u.foe&&alive(u.foe))strike(u,u.foe)}if(u.t>.5){u.st='idle';u.t=0;u.struck=0;u.cd=rnd(.35,.9)}continue}
    if(!u.foe||!alive(u.foe))u.foe=pickFoe(u);const v=u.foe;if(!v){u.st='idle';continue}
    const reach=(u.beast||v.beast?22:18)*SC,dx=v.x-u.x,dy=v.y-u.y;u.face=dx>=0?1:-1;
    if(Math.abs(dx)<=reach&&Math.abs(dy)<10*SC){u.cd-=dt;u.st='idle';if(u.cd<=0){u.st='atk';u.t=0}}
    else{const sp=(u.horse?90:u.beast?80:58)*dt,dir=Math.sign(dx||1),tx=v.x-dir*reach*.9,mx=tx-u.x,my=v.y-u.y;if(ahead(u,dir)){u.y+=(u.ph%2<1?1:-1)*14*SC*dt;u.st=Math.abs(mx)>40?'walk':'idle'}else{u.x+=Math.sign(mx)*Math.min(sp,Math.abs(mx));u.st='walk'}u.y+=clamp(my,-1,1)*Math.min(Math.abs(my),(Math.abs(dx)<60*SC?26:8)*SC*dt)}}
   // spread out a little so they don't stack
   for(const a of U){if(!alive(a))continue;const gx=Math.floor(a.x/cw),gy=Math.floor(a.y/cw);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const c=GR.get((gx+ox)*1000+gy+oy);if(c)for(const b of c){if(b===a||b.ph<a.ph)continue;const dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)<cw&&Math.abs(dy)<11*SC){const s=dy>=0?1:-1,q=dx>=0?1:-1;a.y-=s*40*dt;b.y+=s*40*dt;if(a.side==b.side){a.x-=q*14*dt;b.x+=q*14*dt}}}}}
   for(const u of U)u.y=clamp(u.y,TOP+10,BOT);
   const left=U.some(u=>u.doom&&u.st!='dead');
   if(!left||t>22){for(const u of U)if(u.doom&&u.st!='dead'){u.st='dead';u.t=0}
    const loser=r.win?1:0;for(const u of U)if(u.side==loser&&alive(u)){u.st='flee'}phase='end';t=0}}
  else if(phase=='end'){for(const u of U){u.t+=dt;if(u.st=='flee'){u.x+=(u.side?1:-1)*80*dt;u.face=u.side?1:-1;if(u.x<-30||u.x>W+30)u.st='gone'}else if(u.st!='dead'&&u.st!='gone')u.st='win'}
   if(t>1.6)finish()}
  for(const a of ARR)a.t+=dt;for(let i=FX.length-1;i>=0;i--){FX[i].t+=dt;if(FX[i].t>.5)FX.splice(i,1)}}
 function frameOf(u,now){const n='c_'+u.k+'_';
  if(u.beast){const f=u.st=='atk'?4:u.st=='walk'||u.st=='flee'?Math.floor(now/120+u.ph)%4:5;return img('bz_'+u.k+f)}
  if(u.st=='atk')return img(n+'a'+Math.min(3,Math.floor(u.t/.125)))||img(n+'sidei');
  if(u.st=='hit')return img(n+'h')||img(n+'sidei');if(u.st=='block')return img(n+'k')||img(n+'sidei');
  if(u.st=='walk'||u.st=='flee')return img(n+'side'+(Math.floor(now/110+u.ph)%4));return img(n+'sidei')}
 function draw(now){x.setTransform(2,0,0,2,0,cv.height/2-H);const sh=shook>0?(Math.random()-.5)*3:0;x.translate(sh,0);if(!paintFight(x,U,now,SC)){x.drawImage(bg,0,0);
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
  const status=cv.parentElement.querySelector('.war-phase');
  const stage=phase==='end'?(r.win?'Victory':'Defeat'):phase==='form'?'Form ranks':phase==='arrows'&&ARR.length?'Volley':BEAST[en.k]?'Hunt':'Charge';
  if(status&&status.textContent!==stage)status.textContent=stage
 }
 function loop(now){if(!document.body.contains(cv))return;let dt=Math.min(.25,(now-last)/1000);last=now;const t0=performance.now();while(dt>0){const d=Math.min(.04,dt);step(d);dt-=d}draw(now);label();PERF.n++;PERF.ms+=performance.now()-t0;requestAnimationFrame(loop)}
 label();requestAnimationFrame(loop);const PERF={n:0,ms:0};window.__btl={U,PERF,get phase(){return phase},get t(){return t}};
 return{U,finish}}
