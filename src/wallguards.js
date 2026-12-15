// v1.44 (Alvin): soldiers from the town's garrison man the walls. With a finished garrison, two guards stand at every
// gate (front gates and side gates) whatever the wall. Only once the town has a grey brick (stone) city wall do sentries
// also walk the top of the wall and stand on the gate towers. Each finished garrison sends up to 8 men onto the wall.
import {T} from './art.js';
import {count} from './town.js';
export const PER_GARRISON=8;
// where the guards go for a wall plan; pure, so tests can check it without drawing
export function posts(plan,garrisons){const out={gate:[],top:[]};if(!plan||!plan.t||!garrisons)return out;const t=plan.t;
 // gate guards on the ground in front of each gate, flanking the opening
 const off=[0,14,17,19][t];
 for(const it of plan.items)if(it.k=='gate'){const cx=it.x*T+16,fy=(it.y+1)*T+10;for(const s of[-1,1])out.gate.push({x:cx+s*off,y:fy,face:s})}
 for(const g of plan.sides||[]){const cx=g.x*T+16+(g.w?18:-18);for(const fy of[g.y*T+12,(g.y+1)*T+6])out.gate.push({x:cx,y:fy,face:g.w?-1:1,side:1})}
 if(t<3)return out;
 // stone walls: sentries on the wall walk, every fourth stretch of wall, and two on each gatehouse roof terrace
 const H=new Set(),V=new Set();for(const it of plan.items){if(it.k=='h')H.add(it.x+','+it.y);if(it.k=='v')V.add(it.x+','+it.y)}
 const run=(set,x,y,dx,dy)=>{let a=0,b=0;while(a<2&&set.has((x-(a+1)*dx)+','+(y-(a+1)*dy)))a++;while(b<2&&set.has((x+(b+1)*dx)+','+(y+(b+1)*dy)))b++;return[a,b]};
 const cand=[];
 for(const it of plan.items){
  if(it.k=='gate'){const cx=it.x*T+16,b=(it.y+1)*T+2;for(const s of[-1,1])cand.push({x:cx+s*50,y:b-52,d:b-1,k:'post',face:s})}
  else if(it.k=='h'&&(it.x+it.y)%4==0){const[a,b]=run(H,it.x,it.y,1,0);const bot=(it.y+1)*T;cand.push({x:it.x*T+16,y:bot-36,d:bot-1,k:'h',lo:it.x*T+16-a*T,hi:it.x*T+16+b*T})}
  else if(it.k=='v'&&(it.x+it.y)%4==2){const[a,b]=run(V,it.x,it.y,0,1);const bot=(it.y+1)*T;cand.push({x:it.x*T+16,y:bot-8,d:bot,k:'v',lo:bot-8-a*T,hi:bot-8+b*T})}}
 // spread the men the garrisons can spare evenly round the circuit, gate terraces first
 const cap=garrisons*PER_GARRISON;cand.sort((p,q)=>(p.k=='post'?0:1)-(q.k=='post'?0:1));
 const fixed=cand.filter(c=>c.k=='post').slice(0,cap),walk=cand.filter(c=>c.k!='post'),left=cap-fixed.length;
 const pick=left<=0?[]:left>=walk.length?walk:Array.from({length:left},(_,k)=>walk[Math.floor(k*walk.length/left)]);
 out.top=[...fixed,...pick];return out}

export function sync(sc,plan){const g=count('garrison'),key=(plan.key||'none')+':g'+g;if(sc.guardKey==key)return;sc.guardKey=key;
 (sc.wallGuards||[]).forEach(o=>o.img.destroy());sc.wallGuards=[];const P=posts(plan,g);
 for(const p of P.gate){const im=sc.add.image(p.x,p.y,p.side?'c_soldier_sidei':'c_soldier_downi').setOrigin(.5,1).setDepth(p.y);if(p.side)im.setFlipX(p.face<0);sc.wallGuards.push({img:im,k:'gate',p,t:Math.random()*8})}
 for(const p of P.top){const im=sc.add.image(p.x,p.y,'c_soldier_downi').setOrigin(.5,1).setDepth(p.d);sc.wallGuards.push({img:im,k:p.k,p,t:Math.random()*6,dir:Math.random()<.5?-1:1,pause:Math.random()*3})}}

// gate guards glance up and down the road now and then; sentries pace their stretch of wall and stop to look out
export function update(sc,dt,time){const L=sc.wallGuards;if(!L||!L.length)return;
 for(const o of L){const im=o.img,p=o.p;o.t+=dt;
  if(o.k=='gate'){if(p.side)continue;const ph=o.t%9;const look=ph>7?(ph<8?-1:1):0;if(look){im.setTexture('c_soldier_sidei').setFlipX(look<0)}else im.setTexture('c_soldier_downi').setFlipX(false);continue}
  if(o.k=='post'){const ph=o.t%10;im.setTexture(ph>8?'c_soldier_sidei':'c_soldier_downi').setFlipX(ph>8&&p.face<0);continue}
  if(p.hi-p.lo<4)continue;if(o.pause>0){o.pause-=dt;if(o.pause<=0)o.dir=-o.dir;continue}
  const sp=14*dt,f=Math.floor(time/150)%4;
  if(o.k=='h'){im.x+=o.dir*sp;if(im.x<=p.lo||im.x>=p.hi){im.x=Math.max(p.lo,Math.min(p.hi,im.x));o.pause=2+Math.random()*3;im.setTexture('c_soldier_downi').setFlipX(false);continue}im.setTexture('c_soldier_side'+f).setFlipX(o.dir<0)}
  else{im.y+=o.dir*sp;if(im.y<=p.lo||im.y>=p.hi){im.y=Math.max(p.lo,Math.min(p.hi,im.y));o.pause=2+Math.random()*3;im.setTexture('c_soldier_sidei').setFlipX(p.x<sc.cameras.main.midPoint.x);continue}im.setTexture('c_soldier_'+(o.dir<0?'up':'down')+f).setFlipX(false);im.setDepth(im.y+8)}}}
