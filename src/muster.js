import {S} from './state.js';
import {TOWNS} from './data.js';
import {ec,cityStr} from './war.js';
import {size} from './armies.js';

export const sentry=it=>/^%(kaifeng_guard|jin_warrior|liao_guard|liao_archer)$/.test(it.k);
export function muster(sc){
 const id=S.visiting,e=ec(id),t=TOWNS.find(t=>t.id===id);
 const [x,y]=t?.gate||[e?.x??t?.x,e?.y??t?.y];
 const cx=(id==='dongjing'?25.5:26.5)*32,top=id==='yanjing'?365:317;
 const guard=S.town.capd.filter(sentry).length;
 const label=sc.add.text(cx,top+97,'',{fontFamily:'Georgia',fontSize:'12px',color:'#ffedb0',backgroundColor:'#312416',padding:{x:6,y:3}}).setOrigin(.5,0).setDepth(1590);
 sc.capImgs.push(label);
 const units=sc.add.group();
 label.once('destroy',()=>{if(units.scene)units.destroy(true)});
 sc.musterUnits=units;
 let last='';
 function refresh(){
  const city=S.ecity?.[id],held=city?.held;
  const n=held?city.gar||0:guard;
  const camp=(S.armies||[]).filter(a=>!a.path?.length&&Math.abs(x-a.x)<=1&&Math.abs(y-a.y)<=1).reduce((v,a)=>v+size(a),0);
  const title=(held?'Garrison ':'Palace guard ')+n+(camp?'  ·  Camp '+camp:'')+(e&&!held?'  ·  Defence '+cityStr(e):'');
  if(last===title)return;
  last=title;label.setText(title);units.clear(true,true);
  const total=n+camp,cols=Math.max(2,Math.ceil(Math.sqrt(total*.4))),rows=Math.ceil(total/(2*cols));
  const step=Math.min(30,74/cols,95/rows);
  for(let i=0;i<total;i++){
   const side=i%2?1:-1,j=Math.floor(i/2),row=Math.floor(j/cols);
   const kind=held||i>=n||id==='kaifeng'?'soldier':id==='yanjing'?'court_liao_guard':'court_jin_guard';
   const px=cx+side*(49+(j%cols+.5)*step),py=top+(row+.5)*step;
   const im=sc.add.image(px,py,'c_'+kind+'_upi').setOrigin(.5,1).setDepth(py-1);
   im.setScale(Math.min(.95,step*1.42/im.height,step*1.18/im.width));
   units.add(im)
  }
 }
 refresh();sc.capTw.push(sc.time.addEvent({delay:1000,loop:true,callback:refresh}))
}
