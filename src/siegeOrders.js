// Fixed-step command simulation, independent of the camera and render rate.
const clamp=n=>Math.min(1,Math.max(0,n));
export function commandState(stats){
 if(!Number.isFinite(stats.you)||!Number.isFinite(stats.str))throw Error('Invalid army strength');
 const strength=Math.max(.03,Math.min(3,stats.you/Math.max(1,stats.str)));
 const wings=['Left','Ram','Right'].map((name,i)=>({name,order:'Hold',advance:0,progress:0,damage:0,weight:i===1?.36:.32}));
 const state={ramHits:0,stroke:.58,velocity:0,wings,elapsed:0,inside:0,started:false,loss:0,gate:0,pressure:0,result:null};
 function finish(win,reason){
  if(!state.result)state.result={win,reason,loss:Math.min(.9,state.loss),elapsed:state.elapsed}
 }
 state.finish=finish;
 state.issue=(i,order)=>{
  if(state.result)return;
  if(order==='Withdraw'){finish(false,'Withdrew from the field');return}
  state.started=true;
  for(const [j,w] of wings.entries())if(i===3||j===i)w.order=order
 };
 state.step=dt=>{
  if(!state.started||state.result)return;
  state.elapsed+=dt;
  if(state.gate>=1||state.breached){
   state.street.step(dt);
   if(state.elapsed>360)finish(false,'Relief reached the city');
   return
  }
  const ram=wings[1];
  const suppress=Math.min(.74,wings.filter(w=>w.order==='Volley').length*(.23+Math.min(.2,(stats.arch||0)/stats.men)));
  const secured=wings.filter((w,i)=>i!==1&&w.progress>=1).length;
  const pressure=(1-suppress)*Math.pow(.69,secured);
  const power=Math.pow(strength,.76)*(1-state.loss*.8);
  for(const [i,w] of wings.entries()){
   const assault=w.order==='Assault',moving=assault||w.order==='Advance';
   const target=w.order==='Regroup'?0:w.order==='Advance'?Math.max(.72,w.advance):assault?1:w.advance;
   w.advance+=Math.sign(target-w.advance)*Math.min(Math.abs(target-w.advance),dt/(i===1?7:5));
   const cover=w.order==='Hold'?.26:w.order==='Regroup'?.43:w.order==='Volley'?.65:1;
   const risk=(.0016+.015*w.advance)*cover*(w.progress>=1?.24:1);
   w.damage+=dt*risk*pressure/Math.max(.27,Math.sqrt(strength))*(stats.lossMul||1);
   if(assault&&w.advance>=.999){
    const rate=i===1?.086*(1+secured*.62):.112*(1+suppress);
    if(i!==1)w.progress=clamp(w.progress+dt*rate*power);
    else{
     // The suspended ram swings forward under gravity and recoils on
     // contact. The crew haul it back before the next stroke.
     for(let left=dt;left>0;left-=1/120){
      const d=Math.min(left,1/120);
      if(state.recovering){
       state.velocity+=d*3.8;
       state.stroke+=d*state.velocity;
       if(state.stroke>=.58){state.stroke=.58;state.velocity=0;state.recovering=false}
      }else{
       state.velocity-=d*(6+6*state.stroke);
       state.stroke+=d*state.velocity;
       if(state.stroke<=-.34){
        state.stroke=-.34;state.ramHits++;
        w.progress=clamp(w.progress+rate*power*state.velocity**2/10.6);
        state.velocity*=-.21;state.recovering=true
       }
      }
     }
    }
   }
  }
  state.loss=wings.reduce((n,w)=>n+w.damage*w.weight,0);
  // Burning pitch weakens timber between blows, including during Hold.
  if(state.heat>0)ram.progress=clamp(ram.progress+dt*.024*state.heat);
  state.gate=ram.progress;
  state.pressure=1-pressure;
  if(state.loss>=.62)finish(false,'The assault broke under fire');
  else if(state.elapsed>=110)finish(false,'The defenders held until relief arrived')
 };
 return state
}

// Allocate whole casualties once across the real contingents in the fight.
export function apportion(groups,frac){
 let count=0,total=0;
 return groups.map(group=>{
  const losses={};
  for(const [k,n] of Object.entries(group)){
   count+=n;
   const removed=Math.round(count*frac)-total;
   total+=removed;
   if(removed)losses[k]=removed
  }
  return losses
 })
}

// Bind every deployed model to the contingent and troop class it came from.
// The player travels with the party but is never deducted as a regular.
export function bindRoster(ranks,groups){
 if(!groups)return null;
 const foot=[],horse=[];
 for(const u of ranks)if(!u.side&&!u.hero)(u.mounted?horse:foot).push(u);
 for(const [index,group] of groups.entries()){
  for(const [kind,n] of Object.entries(group)){
   const pool=kind==='cav'||kind==='lcav'?horse:foot;
   for(let j=0;j<n;j++){
    const u=pool.pop();
    if(!u)throw Error('Invalid siege roster for '+kind);
    u.contingent=index;u.kind=kind
   }
  }
 }
 if(foot.length||horse.length)throw Error('Incomplete siege roster');
 return ()=>{
  const casualties=groups.map(()=>({}));
  for(const u of ranks)if(!u.side&&!u.hero&&u.kind&&Number.isFinite(u.fall)){
   const row=casualties[u.contingent];row[u.kind]=(row[u.kind]||0)+1
  }
  return casualties
 }
}
