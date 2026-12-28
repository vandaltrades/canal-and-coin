import * as T from 'three';

// World-space grain keeps the same scale when army depth changes.
export function siegeSurface(make,paved=false){
 let seed=9347;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tex=make(1024,1024,c=>{
  c.fillStyle=paved?'#a79b87':'#eee8dc';c.fillRect(0,0,1024,1024);
  if(paved){
   for(let row=0;row<32;row++)for(let col=-1;col<16;col++){
    const x=col*64+(row%2)*32,y=row*32,v=188+rand()*46;
    c.fillStyle='rgb('+v+','+(v-4)+','+(v-11)+')';
    c.beginPath();c.roundRect(x+1,y+1,62,30,2+rand()*4);c.fill();
    c.fillStyle='#fff7dd88';c.fillRect(x+4,y+1,56,1.5);
    c.fillStyle='#53443440';c.fillRect(x+4,y+30,56,1)
   }
  }
  // Wrap washes and fine stones across the four tile boundaries.
  for(let i=0;i<12500;i++){
   const x=rand()*1024,y=rand()*1024,r=i<340?8+rand()*64:.28+rand()**4*3.8;
   c.fillStyle=i<340?(rand()<.5?'#8064450c':'#fffef018'):(rand()<.5?'#634f383d':'#fffce39c');
   for(const a of [x,x+(x>512?-1024:1024)])for(const b of [y,y+(y>512?-1024:1024)]){
    if(a+r<0||a-r>1024||b+r<0||b-r>1024)continue;
    c.beginPath();c.ellipse(a,b,r,r*.62,0,0,Math.PI*2);c.fill()
   }
  }
  const buf=c.getImageData(0,0,1024,1024);
  for(let i=0;i<buf.data.length;i+=4){
   const grain=(rand()-.5)*(paved?26:49);
   for(let k=0;k<3;k++)buf.data[i+k]+=grain
  }
  c.putImageData(buf,0,0)
 });
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=8;
 return tex
}

export function surfaceUV(geometry,meters){
 const p=geometry.attributes.position,uv=new Float32Array(2*p.count);
 for(let i=0;i<p.count;i++){
  uv[i*2]=p.getX(i)/meters;uv[i*2+1]=p.getZ(i)/meters
 }
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
}
