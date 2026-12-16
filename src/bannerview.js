// bannerview.js (v1.22, Alvin: "the banner soldiers are to be clickable entities, I don't see them").
// One banner army drawn as a squad: a few soldiers in ranks, a tall flag in the army's own colour and a name
// plate with the head count. Used on the realm map and, while the army is in camp at home, inside Qingshui.
// The squad is clickable: hit() tells the scene whether a world point lands on it.
import {face} from './chars.js';
import {size,colOf} from './armies.js';
import {stars} from './veterans.js';

// a tall war flag on a pole in the army's colour, with a gold border and a gold character-like mark
function flagTex(scene,col){const k='abn_'+col.replace('#','');if(scene.textures.exists(k))return k;
 const c=scene.textures.createCanvas(k,16,40),x=c.getContext();const r=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 r(0,0,2,40,'#5a3a20');r(0,0,2,1,'#d8b060');// pole with a gilt finial
 r(2,2,13,16,'#d8a830');r(3,3,11,14,col);// gold border, field
 r(3,17,4,4,col);r(10,17,4,4,col);r(3,21,4,1,'#d8a830');r(10,21,4,1,'#d8a830');// swallow tails
 const ink=col=='#e8e2d0'||col=='#d8a830'?'#2a1a10':'#f4d27a';r(6,6,5,1,ink);r(8,6,1,8,ink);r(6,10,5,1,ink);r(6,13,5,1,ink);
 c.refresh();return k}

export class Squad{
 constructor(scene,a,depthTop=9e5,opt={}){this.sc=scene;this.id=a.id;this.kinds=opt.kinds||['soldier'];this.fixedKinds=!!opt.kinds;const n=opt.n||Math.max(3,Math.min(8,Math.ceil(size(a)/8)));
  this.men=[];for(let i=0;i<n;i++)this.men.push(scene.add.image(0,0,'c_'+this.kinds[i%this.kinds.length]+'_down0').setOrigin(.5,1));
  this.mounts=this.men.map(()=>scene.add.image(0,0,'q3-animals','bayhorse').setOrigin(.5,1).setDisplaySize(39,29).setVisible(false));
  this.flag=scene.add.image(0,0,flagTex(scene,opt.col||colOf(a))).setOrigin(0,1);
  this.ring=scene.add.ellipse(0,0,10,10,0xffd040,.18).setStrokeStyle(1,0xffd040,.8).setVisible(false);
  this.txt=scene.add.text(0,0,'',{fontFamily:'Nunito',fontSize:'10px',fontStyle:'bold',color:'#fff4d8',backgroundColor:opt.bg||'rgba(122,40,24,.92)',padding:{x:3,y:1}}).setOrigin(.5,1).setResolution(3);
  this.top=depthTop;this.box={x:0,y:0,w:0,h:0};this.hover=0}
 // px,py: the feet of the front rank (world pixels); dx,dy: marching direction; mv: walking or standing
 place(a,px,py,dx,dy,mv,time,label){const n=this.men.length,cols=Math.min(4,n),rows=Math.ceil(n/cols);let minx=1e9,maxx=-1e9;
  const m=a.men||{},cav=(m.cav||0)+(m.lcav||0),ranged=(m.archer||0)+(m.xbow||0)+(m.larcher||0)+(m.lxbow||0),total=Math.max(1,size(a));
  const nc=this.fixedKinds?0:Math.min(2,cav?Math.max(1,Math.round(n*cav/total)):0),nr=this.fixedKinds?0:Math.min(3,ranged?Math.max(1,Math.round(n*ranged/total)):0),nf=n-nc-nr;
  for(let i=0;i<n;i++){const role=i<nf?'front':i<nf+nr?'ranged':'cavalry',j=role=='front'?i:role=='ranged'?i-nf:i-nf-nr;
   const x=Math.round(this.fixedKinds?px+((i%cols)-(cols-1)/2)*11+(Math.floor(i/cols)%2?5:0):role=='cavalry'?px+(j%2?-31:31):role=='ranged'?px+(j-(nr-1)/2)*12:px+((j%4)-1.5)*11+(Math.floor(j/4)%2?5:0));
   const y=Math.round(this.fixedKinds?py-Math.floor(i/cols)*7:role=='ranged'?py-18:role=='cavalry'?py-4:py-Math.floor(j/4)*10);
   const kind=this.fixedKinds?this.kinds[i%this.kinds.length]:role=='cavalry'?'q3_songcavalry':role=='ranged'?'soldier':(m.disc||0)>total*.4?'disciple':'soldier';
   const fr=face(kind,dx,dy||(mv?0:1),mv,time+i*90),mount=this.mounts[i];this.men[i].setTexture(fr.k).setFlipX(fr.flip).setPosition(x,y-(role=='cavalry'?10:0)).setDepth(y+1);
   mount.setVisible(role=='cavalry').setPosition(x,y+2).setFlipX(dx<0).setDepth(y);minx=Math.min(minx,x);maxx=Math.max(maxx,x)}
  const fx=maxx+6,fy=py-rows*7+4;this.flag.setPosition(fx,fy+Math.round(Math.sin(time/400)*1)).setDepth(py+1);
  this.txt.setText((label||`${a.n.replace(' Banner','')} ×${size(a)}`)+(stars(a.xp)?' '+stars(a.xp):'')).setPosition(Math.round(px),Math.round(fy-44)).setDepth(this.top);
  this.box={x:minx-10,y:fy-58,w:maxx-minx+30,h:py-fy+62};
  this.ring.setPosition(Math.round(px+3),Math.round(py+1)).setSize(maxx-minx+26,12).setDisplaySize(maxx-minx+26,12).setDepth(py-2).setVisible(!!(this.hover||this.sel));this.ring.setStrokeStyle(this.sel?2:1,this.sel?0x7cff9a:0xffd040,.9).setFillStyle(this.sel?0x7cff9a:0xffd040,this.sel?.22:.18)}
 hit(wx,wy){const b=this.box;return wx>=b.x&&wx<=b.x+b.w&&wy>=b.y&&wy<=b.y+b.h}
 setVisible(v){for(const o of[...this.men,this.flag,this.txt])o.setVisible(v);for(const h of this.mounts)h.setVisible(v&&h.visible);if(!v)this.ring.setVisible(false);this.vis=v}
 destroy(){for(const o of[...this.men,...this.mounts,this.flag,this.txt,this.ring])o.destroy()}}
