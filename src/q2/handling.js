// Screen-space mechanics. Coordinates refer to the bottom centre of the parcel.
export function bundles(n){
 return Array.from({length:10},(_,i)=>Math.max(0,Math.min(10,n-i*10)))
}
export function newLift(rack,dock,take,scale,units=10){
 const a=take?rack:dock,b=take?dock:rack;
 return {a,b,s:scale,t:0,lag:0,x:a.x,y:a.y,vx:0,vy:0,wx:a.wx,wy:a.wy,
  grip:false,done:false,angle:0,weight:.75+units*.025,face:Math.sign(a.x-a.wx)||1}
}
export function liftStep(p,dt){
 const h=1/120,{a,b,s}=p;
 p.lag+=dt;
 const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 const mix=(x,y,u)=>x+(y-x)*u;
 while(!p.done&&p.lag>=h){
  p.t+=h;p.lag-=h;
  const t=p.t,travel=ease((t-.5)/1.34),reach=ease((t-1.79)/.45);
  const lateral=a.aisle!=null?ease(travel/.34):b.aisle!=null?ease((travel-.66)/.34):travel;
  p.wx=a.aisle!=null?mix(mix(a.wx,a.aisle,lateral),b.wx,travel):b.aisle!=null?mix(mix(a.wx,b.aisle,travel),b.wx,lateral):mix(a.wx,b.wx,travel);p.wy=mix(a.wy,b.wy,a.aisle!=null?ease((travel-.25)/.75):b.aisle!=null?ease(travel/.75):travel);
  p.walk=travel>0&&travel<1;
  p.face=Math.sign(t<.46?a.x-a.wx:t>1.76?b.x-b.wx:b.wx-a.wx)||1;
  p.bend=(1-ease((t-.25)/.35))*ease(t/.22)+reach*(1-ease((t-2.33)/.4));
  if(t<.24)continue;
  if(t<2.34){
   p.grip=true;
   const up=ease((t-.24)/.38),step=Math.sin(travel*31.416);
   const tx=mix(mix(a.x,p.wx+s*12*Math.sign((a.aisle!=null?a:b).x-(a.aisle!=null?a:b).wx),up),b.x,reach);
   const ty=mix(mix(a.y,p.wy-s*(19+2*step),up),b.y-s*7,reach);
   for(const [k,target,v] of [['x',tx,'vx'],['y',ty,'vy']]){
    p[v]+=h*(850*(target-p[k])-50*p[v])/p.weight;
    p[k]+=p[v]*h
   }
   p.angle=Math.max(-.17,Math.min(.17,-p.vx*.0011/s));
  }else{
   p.grip=false;
   p.vy+=720*s*h;p.y+=p.vy*h;p.x+=p.vx*h;
   p.angle*=.91;
   if(p.y>=b.y&&p.vy>0){
    p.y=b.y;p.vx*=.20;p.vy*=-.23;
    p.impacts=(p.impacts||0)+1;
    if(Math.abs(p.vy)<7*s){
     p.vx=p.vy=p.angle=0;p.x=b.x;p.done=true
    }
   }
  }
 }
 return p
}
export const cargoKeys=['rice','tea','silk','fish','porcelain','wine','paper','greens'];
// Measurements of original sprite sheet, in 620-wide preview coordinates.
export const cargoBoxes=[
 [0,71,0,69,133,194,253,312,370,431,491,554,620],
 [74,136,1,68,132,194,254,314,374,436,495,556,619],
 [138,199,0,66,129,191,251,311,373,435,494,556,620],
 [201,253,0,64,126,187,247,308,370,432,492,555,620],
 [254,319,0,65,127,188,249,310,371,432,494,556,620],
 [320,383,0,64,127,188,249,310,371,432,494,556,620],
 [384,433,0,64,127,188,249,310,371,432,494,556,620],
 [434,496,0,64,127,188,249,310,371,432,494,556,620]
].flatMap(([y,end,...edges])=>edges.slice(0,10).map((x,i)=>[x,y,edges[i+1],end].map(n=>Math.round(n*1402/620))));
