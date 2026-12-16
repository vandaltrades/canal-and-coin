import {S} from './state.js';
import {TOWNS} from './data.js';
import {ec} from './war.js';
import {at,W,H} from './town.js';
import {size} from './armies.js';

export const sentry=it=>/^%(kaifeng_guard|jin_warrior|liao_guard|liao_archer)$/.test(it.k);
export function muster(sc){
 const id=S.visiting,e=ec(id),t=TOWNS.find(t=>t.id===id);
 const [x,y]=t?.gate||[e?.x??t?.x,e?.y??t?.y];
 const cx=(id==='dongjing'?25.5:26.5)*32,top=id==='yanjing'?368:320;
 const guard=S.town.capd.filter(sentry).length;
 const units=sc.add.group();
 sc.capImgs.push({destroy(){if(units.scene)units.destroy(true)}});
 sc.musterUnits=units;
 let last='';
 function refresh(){
  const city=S.ecity?.[id],held=city?.held;
  const n=held?city.gar||0:guard;
  const camp=(S.armies||[]).filter(a=>!a.path?.length&&Math.abs(x-a.x)<=1&&Math.abs(y-a.y)<=1).reduce((v,a)=>v+size(a),0);
  const key=[!!held,n,camp].join('/');
  if(last===key)return;
  last=key;units.clear(true,true);
  const total=n+camp;
  // Keep the palace approach open. Form two files of ranks, then use
  // further stretches of open ground for reinforcements at native scale.
  let i=0;
  function place(px,py){
   const c=at(Math.floor(px/32),Math.floor((py-4)/32));
   if(!c||c.capb||c.bi>=0||c.deco&&!c.capw||!c.road&&['C','R','S','H','K'].includes(c.t))return;
   const kind=held||i>=n||id==='kaifeng'?'soldier':id==='yanjing'?'court_liao_guard':'court_jin_guard';
   const im=sc.add.image(px,py,'c_'+kind+'_upi').setOrigin(.5,1).setDepth(py-1);
   units.add(im);i++
  }
  const cols=id==='yanjing'?4:3,dy=id==='yanjing'?15:18;
  const rows=Math.ceil((H*32-top)/dy);
  for(let start=0;i<total&&start<rows;start+=9){
   for(let block=0;i<total&&block<Math.ceil(W*32/(24*cols));block++){
    for(let r=start;i<total&&r<Math.min(rows,start+9);r++){
    const py=top+r*dy;
    for(let col=0;i<total&&col<cols;col++){
     const offset=57+(block*cols+col)*24;
     for(const side of [-1,1])if(i<total)place(cx+side*offset,py)
     }
    }
   }
  }
 }
 refresh();sc.capTw.push(sc.time.addEvent({delay:1000,loop:true,callback:refresh}))
}
