// trade.js: the overland trade of a Song town. Horse merchants come down the roads with their strings of
// horses: they buy whatever you export and, through the Tea and Horse Agency, swap horses for tea bricks.
// Also: the day and night clock, the night market, and jiaozi paper money backed by your cash reserve.
import {S,log,bus} from './state.js';
import {BASE,EXPORTS,GN} from './data.js';
import {total,takeGood,addGood,count,blds,done,at,door,roadPath,W,H,pop,spareFood} from './town.js';
import {PEOPLE,LIFE,chibi,face} from './chars.js';
import {T} from './art.js';

// ---------- day and night ----------
export const DAY_S=240;// seconds of play for a full day
export function nightF(){const p=((S.dayT||DAY_S*.3)%DAY_S)/DAY_S;// 0 dawn .. .55 dusk .. 1
 if(p<.08)return 1-p/.08;if(p<.55)return 0;if(p<.65)return(p-.55)/.1;return 1}
export const isNight=()=>nightF()>.6;
export function tickDay(dt){S.dayT=((S.dayT||DAY_S*.3)+dt)%DAY_S;S.dayAbs=(S.dayAbs||0)+dt}

// ---------- jiaozi paper money ----------
// notes in circulation need a cash reserve behind them; below a third, prices climb and people grumble
export const reserve=()=>S.notes?S.coin/S.notes:1;
export function notesMonthly(){if(!S.notes){S.infl=Math.max(0,S.infl-.004);return}const r=reserve();
 if(r<.33){S.infl=Math.min(.6,S.infl+.025);S.happy=Math.max(0,S.happy-1);if(Math.random()<.4)log('Jiaozi notes trade below face value. The reserve is too thin.')}else S.infl=Math.max(0,S.infl-(r>.6?.01:.004))}
export const noteBonus=()=>S.notes>0&&count('exchange')?1.08:1;

// ---------- horse merchants ----------
export function merchantPeople(){{PEOPLE.horsemerch=chibi({robe:'#3f6e7a',beizi:'#8a5a32',len:'knee',hat:'fur',belt:1,beltc:'#a8823a',legs:'#3a2a20',skin:2,beard:'full'});
  PEOPLE.horseboy=chibi({robe:'#7a5a3a',len:'short',hat:'band',legs:'#4a3a2a',skin:1})}}
const qh=f=>{const c=document.createElement('canvas');c.width=26;c.height=22;const x=c.getContext('2d');const r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},p=(a,b,col)=>r(a,b,1,1,col);
 x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(13,21,10,1.6,0,0,7);x.fill();const body='#8a5a3a',dark='#5a3a22',light='#a87a52';
 [[5,0],[8,1],[17,0],[20,1]].forEach(([lx,i])=>r(lx+(f&&i?1:0)-(f&&!i?1:0),14,2,7,dark));r(4,7,17,8,body);r(5,7,15,1,light);r(4,14,17,1,dark);
 r(19,3,3,7,body);r(20,1,5,4,body);p(23,2,'#1a1a1a');r(18,1,2,8,'#2a1a10');r(2,8,2,6,'#2a1a10');// mane and tail
 r(9,6,7,3,'#a8352a');r(9,6,7,1,'#c85a40');r(11,9,3,4,'#e0a63a');// saddle cloth and a bale of goods
 return c};
LIFE.horse0=qh(0);LIFE.horse1=qh(1);merchantPeople();

// once a month a caravan arrives if the town has a market or a warehouse and a road to the edge
export function caravanMonthly(rep){if(pop()<20||!(count('market')||count('warehouse')||count('yard')))return null;
 const deal={horses:0,tea:0,sold:{},cash:0};const fu=S.path=='fu'?1.15:1,nb=noteBonus();
 // the Tea and Horse Agency rate: horses are scarce in Song (Alvin), so four tea bricks buy one, at most one a month.
 // The big herds are in Jin and Xia country: border markets, frontier pastures and captured cities.
 const tea=total('tea');const nh=Math.min(1,Math.floor(Math.max(0,tea-(S.keep||0))/4));if(nh>0&&takeGood('tea',nh*4)){addGood('horse',nh);deal.horses=nh;deal.tea=nh*4}
 for(const g of EXPORTS){if(!S.exp[g]||g=='horse')continue;const n=Math.min(6,total(g)-(S.keep||0),spareFood(g));if(n<=0)continue;if(!takeGood(g,n,false,'Sold by caravan'))continue;const pr=Math.round(S.price[g]*.9*fu*nb*(1+(S.rep.merch-50)/250)*n);deal.sold[g]=n;deal.cash+=pr;S.price[g]=Math.max(BASE[g]*.5,S.price[g]-BASE[g]*n*.008)}
 if(rep)rep.trade+=deal.cash;S.traded=(S.traded||0)+deal.cash;
 const parts=[];if(deal.horses)parts.push(`swapped ${deal.tea} tea bricks for ${deal.horses} horses`);const sold=Object.entries(deal.sold);if(sold.length)parts.push('bought '+sold.map(([g,n])=>n+' '+GN[g].toLowerCase()).join(', ')+' for '+deal.cash+' cash');
 log('Horse merchants from the north-west came down the road'+(parts.length?' and '+parts.join(', ')+'.':', but found nothing to buy.'));if(!S.visiting)bus.emit('caravan',deal);return deal}
export const horseStrength=()=>Math.min(total('horse'),(S.party.yamen||0)+(S.party.army||0)+(S.party.biaoju||0))*2;
export const horseCargo=()=>Math.min(20,total('horse'))*4;

// ---------- the caravan you see ----------
export class Caravan{
 constructor(sc){this.sc=sc;this.t=0;
  // they come in from the west, along whichever road reaches furthest that way
  let rs=null;for(let x=0;x<W&&!rs;x++)for(let y=0;y<H;y++){const c=at(x,y);if(c&&c.road&&c.t!='R'&&c.t!='C'){rs=[x,y];break}}
  const mk=blds().find(b=>done(b)&&b.k=='nightmkt')||blds().find(b=>done(b)&&b.k=='market')||blds().find(b=>done(b)&&(b.k=='warehouse'||b.k=='yard'||b.k=='yamen'));const goal=mk&&door(mk);
  if(!rs||!goal){this.done=1;return}const line=(a,b)=>{const out=[];const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let i=0;i<=n;i++)out.push([Math.round(a[0]+(b[0]-a[0])*i/Math.max(1,n)),Math.round(a[1]+(b[1]-a[1])*i/Math.max(1,n))]);return out};
  const lead=line([-1,rs[1]],rs);const rp=roadPath(rs,goal)||line(rs,goal);this.path=lead.concat(rp.slice(1));
  this.back=this.path.slice().reverse();this.k=0;this.st='in';this.wait=0;this.mem=[];const kinds=['horsemerch','horse','horseboy','horse','horse'];
  for(let i=0;i<kinds.length;i++){const k=kinds[i];const img=sc.add.image(0,0,k=='horse'?'l_horse0':'c_'+k+'_downi').setOrigin(.5,1);this.mem.push({k,img,lag:i*.55,x:0,y:0})}
  this.trail=[];this.pos=[this.path[0][0]*T+16,this.path[0][1]*T+24]}
 update(dt,time){if(this.done)return;const P=this.st=='out'?this.back:this.path;
  if(this.st=='wait'){this.wait-=dt;if(this.wait<=0){this.st='out';this.k=0}}
  else{const tgt=P[Math.min(this.k,P.length-1)];const gx=tgt[0]*T+16,gy=tgt[1]*T+24;const dx=gx-this.pos[0],dy=gy-this.pos[1],d=Math.hypot(dx,dy);const v=40*dt;
   if(d<=v){this.pos=[gx,gy];this.k++;if(this.k>=P.length){if(this.st=='in'){this.st='wait';this.wait=14;this.sc.life&&this.sc.life.say&&0}else{this.finish();return}}}else{this.pos[0]+=dx/d*v;this.pos[1]+=dy/d*v}}
  this.trail.unshift([this.pos[0],this.pos[1]]);if(this.trail.length>400)this.trail.length=400;
  this.mem.forEach((m,i)=>{const idx=Math.min(this.trail.length-1,Math.round(i*14));const[x,y]=this.trail[idx];const mx=x-m.x,my=y-m.y;const mv=Math.hypot(mx,my)>.3&&this.st!='wait';m.x=x;m.y=y;
   if(m.k=='horse')m.img.setTexture('l_horse'+(mv?Math.floor(time/180+i)%2:0)).setFlipX(mx<0);else{const fr=face(m.k,mx,my,mv,time+i*90);m.img.setTexture(fr.k).setFlipX(fr.flip)}m.img.setPosition(Math.round(x+(i%2?6:-6)*(this.st=='wait'?1:0)),Math.round(y)).setDepth(y)})}
 finish(){this.done=1;for(const m of this.mem)m.img.destroy()}
 destroy(){if(!this.done)this.finish()}}
