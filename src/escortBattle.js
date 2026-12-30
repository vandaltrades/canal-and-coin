// Noncombatants are targets, never members of the player's military roster.
export function column(spec,land,used){
 const {cart,count,dx,dz}=spec;
 const exit=land.snap(dx*24,dz*24),units=[];
 for(let i=0;i<(cart?1:count);i++){
  const a=i%3-1,b=Math.floor(i/3);
  const [px,pz]=land.snap(-dz*a-dx*b,dx*a-dz*b,used);
  units.push({side:0,protected:true,px,pz,vx:0,vz:0,yaw:Math.atan2(dx,dz),stride:0,hp:cart?count*.8:1,delay:i*.09,fall:Infinity})
 }
 const left=()=>cart?Math.ceil((units[0].safe?units[0].saved:units[0].hp)/.8-1e-7):units.filter(u=>u.hp>0||u.safe).length;
 let target=null;
 const c={units,cart,exit,count,left,order:'Holding',
  move(point){
   target=point?land.snap(...point):null;
   c.order=!point?'Holding':point===exit?'Escaping':'Moving'
  },
  tick(dt){
   for(const u of units){
    u.vx=u.vz=0;
    if(!u.hp||!target)continue;
    if(u.delay>0){u.delay-=dt;continue}
    const [x,z]=target,d=Math.hypot(x-u.px,z-u.pz);
    if(Math.hypot(u.px-exit[0],u.pz-exit[1])<2.75){u.safe=true;u.saved=u.hp;u.hp=0;continue}
    if(d<.35)continue;
    let ax=x-u.px,az=z-u.pz;
    if(!land.open(u.px+ax/d,u.pz+az/d)||u.detouring){
     const [a,b]=land.detour(u.px,u.pz,x,z);
     ax=a-u.px;az=b-u.pz;u.detouring=d>2
    }
    const speed=(cart?3.25:2.85)*(land.tile(u.px,u.pz)===2?.63:1),scale=speed/Math.max(.01,Math.hypot(ax,az));
    u.vx=ax*scale;u.vz=az*scale;
    const a=u.px+u.vx*dt,b=u.pz+u.vz*dt;
    if(land.open(a,b)){u.px=a;u.pz=b;u.stride+=dt*speed*4;u.yaw=Math.atan2(ax,az)}
    else u.detouring=true
   }
  }
 };
 return c
}
