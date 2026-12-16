// supplyview.js (v1.26, Alvin: "i want to see the porters really moving on the map"). Goods moving between your
// towns are carried on foot: a file of porters, each hugging a load of the good, walks the realm road behind a
// guard, with a cart at the back for big loads. The file stretches back along the road it came by.
import {face} from './chars.js';
import {ITEM,T} from './art.js';
import {ensureCargo} from './porterart.js';
import * as CV from './convoy.js';
import {porters} from './supply.js';
import {cartKey} from './canalart.js';

// a point i tiles back along the convoy's road from where its head is now
function back(c,k){let i=Math.max(0,c.i-k);const j=Math.floor(i),t=i-j,a=c.path[j],b=c.path[Math.min(c.path.length-1,j+1)];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,b[0]-a[0],b[1]-a[1]]}
export function draw(sc,time,moving){sc.supSpr=sc.supSpr||new Map();const live=new Set();
 for(const c of CV.convoys()){if(!c.sup||c.water)continue;live.add(c.id);const g=Object.keys(c.cargo)[0]||'rice',n=Object.values(c.cargo).reduce((a,b)=>a+b,0);
  let s=sc.supSpr.get(c.id);const want=porters(n);
  if(!s||s.n!=want||s.g!=g){if(s)kill(s);const cg=ensureCargo(sc,g,ITEM);
   s={n:want,g,guard:sc.add.image(0,0,'c_soldier_down0').setOrigin(.5,1),ppl:[],cart:n>15?sc.add.image(0,0,sc.textures.exists(cartKey({[g]:n}))?cartKey({[g]:n}):'l_cart').setOrigin(.5,1):null,
    f:sc.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'9px',color:'#fff',backgroundColor:c.sup==2?'rgba(40,96,70,.9)':'rgba(122,40,24,.85)',padding:{x:2,y:1}}).setOrigin(.5,1).setResolution(3)};
   for(let i=0;i<want;i++)s.ppl.push({w:sc.add.image(0,0,'c_porterh0_down0').setOrigin(.5,1),it:sc.add.image(0,0,cg).setOrigin(.5,1),robe:(c.id*3+i)%7});
   if(s.cart){s.ox=sc.add.image(0,0,'c_porter0_down0').setOrigin(.5,1)}
   sc.supSpr.set(c.id,s)}
  // the road the file walks: the guard in front, porters half a tile apart behind him
  const place=(img,k,key,off)=>{const[x,y,dx,dy]=back(c,k),px=Math.round(x*T+16),py=Math.round(y*T+28);const fr=face(key,dx,dy,moving,time+off);img.setTexture(fr.k).setFlipX(fr.flip).setPosition(px,py).setDepth(py+1);return[px,py,dx,dy,fr]};
  place(s.guard,0,'soldier',0);
  s.ppl.forEach((p,i)=>{const[px,py,dx,dy,fr]=place(p.w,.55*(i+1),'porterh'+p.robe,(i+1)*90);const bob=/[13]$/.test(fr.k)&&moving?-1:0;
   const up=dy<0&&Math.abs(dy)>=Math.abs(dx)*1.1,side=Math.abs(dx)>Math.abs(dy)*1.1;
   p.it.setPosition(px+(side?(dx<0?-5:5):0),py+(up?-27:side?-13:-12)+bob).setFlipX(dx<0).setDepth(py+2)});
  if(s.cart){const k=.55*(want+1)+.2;const[x,y,dx]=back(c,k),px=Math.round(x*T+16),py=Math.round(y*T+28);s.cart.setPosition(px,py).setFlipX(dx<0).setDepth(py);place(s.ox,k+.35,'porter'+(c.id%7),40)}
  const[hx,hy]=back(c,0);s.f.setText((c.lbl||'')+' · '+CV.daysLeft(c)+'d').setPosition(Math.round(hx*T+16),Math.round(hy*T+28)-34).setDepth(9e5)}
 for(const[id,s]of sc.supSpr)if(!live.has(id)){kill(s);sc.supSpr.delete(id)}}
function kill(s){s.guard.destroy();s.f.destroy();s.ppl.forEach(p=>{p.w.destroy();p.it.destroy()});if(s.cart)s.cart.destroy();if(s.ox)s.ox.destroy()}
// the train's head on the map, for tests and for "find" buttons
export const heads=sc=>[...(sc.supSpr||new Map()).entries()].map(([id,s])=>({id,x:s.guard.x,y:s.guard.y,n:s.ppl.length,cart:!!s.cart}));
