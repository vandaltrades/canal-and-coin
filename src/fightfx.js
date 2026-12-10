// fightfx.js: makes every blow readable. An attacker steps in and swings (a sabre arc, or a spear thrust),
// the one struck flashes, is knocked back a step and staggers, and the fallen drop with a puff of dust.
// Units keep their logical x,y; these helpers return a small visual offset and tilt to add when drawing.
const SPEARS=new Set(['soldier','jinfoot','xiafoot']);
export function fightTextures(add){
 const b=document.createElement('canvas');b.width=16;b.height=5;let x=b.getContext('2d');const r=(a,c,w,h,col)=>{x.fillStyle=col;x.fillRect(a,c,w,h)};
 r(0,2,4,1,'#4a2a1a');r(4,1,1,3,'#c8a040');r(5,1,9,2,'#b8bcc4');r(5,3,8,1,'#80848c');r(6,1,7,1,'#e8ecf0');r(14,1,2,1,'#b8bcc4');add('fx_blade',b);
 const s=document.createElement('canvas');s.width=30;s.height=5;x=s.getContext('2d');r(0,2,24,1,'#7a5230');r(24,1,5,3,'#d8dce4');r(25,2,5,1,'#ffffff');r(22,1,2,3,'#c2412d');add('fx_spear',s);
 const d=document.createElement('canvas');d.width=6;d.height=6;x=d.getContext('2d');x.fillStyle='rgba(230,220,200,.9)';x.beginPath();x.arc(3,3,3,0,7);x.fill();add('fx_dust',d)}
// attacker: lunge toward the target and swing the weapon
export function swing(sc,u,tgt,kind){const now=sc.time.now;const dx=tgt.x-u.x,dy=tgt.y-u.y,L=Math.hypot(dx,dy)||1;u.atk={t0:now,nx:dx/L,ny:dy/L};
 if(kind==='beast')return;const face=dx<0?-1:1;const hx=u.x+face*6,hy=u.y-20;
 if(SPEARS.has(kind)){const sp=sc.add.image(hx-face*8,hy+2,'fx_spear').setOrigin(0,.5).setFlipX(face<0).setDepth(u.y+2);if(face<0)sp.setOrigin(1,.5);
  sc.tweens.add({targets:sp,x:hx+face*10,duration:90,yoyo:true,onComplete:()=>sp.destroy()})}
 else{const bl=sc.add.image(hx,hy,'fx_blade').setOrigin(0,.5).setDepth(u.y+2);bl.setAngle(face>0?-110:-70).setFlipY(face<0);
  sc.tweens.add({targets:bl,angle:face>0?40:-220,duration:150,ease:'Cubic.easeIn',onComplete:()=>sc.tweens.add({targets:bl,alpha:0,duration:80,onComplete:()=>bl.destroy()})});
  const arc=sc.add.image(hx+face*8,hy+4,'fx_slash').setDepth(u.y+3).setFlipX(face<0).setAlpha(0);sc.tweens.add({targets:arc,alpha:{from:.9,to:0},scale:{from:.8,to:1.3},delay:90,duration:200,onComplete:()=>arc.destroy()})}}
// the one struck: knocked back and staggering
export function recoil(sc,v,from){const dx=v.x-from.x,dy=v.y-from.y,L=Math.hypot(dx,dy)||1;v.rec={t0:sc.time.now,nx:dx/L,ny:dy/L}}
// visual offset for a unit right now: [ox, oy, angle]
export function offset(u,now){let ox=0,oy=0,a=0;
 if(u.atk){const t=now-u.atk.t0;if(t<240){const k=t<90?t/90:1-(t-90)/150;ox+=u.atk.nx*7*k;oy+=u.atk.ny*4*k-(t<90?2*k:0);a+=(u.atk.nx>0?1:-1)*10*k}else u.atk=null}
 if(u.rec){const t=now-u.rec.t0;if(t<260){const k=t<60?t/60:1-(t-60)/200;ox+=u.rec.nx*6*k;oy+=u.rec.ny*3*k;a-=(u.rec.nx>0?-1:1)*14*k}else u.rec=null}
 return[ox,oy,a]}
export function dust(sc,x,y,n=5){for(let i=0;i<n;i++){const d=sc.add.image(x+(Math.random()-.5)*10,y-2,'fx_dust').setDepth(y+1).setScale(.6+Math.random()*.6);sc.tweens.add({targets:d,x:d.x+(Math.random()-.5)*18,y:d.y-4-Math.random()*6,alpha:0,scale:d.scale*1.8,duration:450+Math.random()*250,onComplete:()=>d.destroy()})}}
