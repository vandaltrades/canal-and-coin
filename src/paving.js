// Worn paths branch from the road network to the courtyard doors. Each
// segment follows passable cells; the worker and immediate renderer agree.
const lanes={
 yanjing:[[17,6,34,6],[17,6,17,9],[16,9,23,9],[23,9,23,12],[17,13,24,13],[20,12,20,18],[17,18,24,18],[20,16,24,16],[29,10,37,10],[29,9,29,12],[30,10,30,14],[30,14,36,14],[32,14,32,19],[32,17,36,17],[32,19,36,19],[24,17,32,17]],
 dongjing:[[16,9,22,9],[21,8,21,14],[16,14,22,14],[19,17,25,17],[31,9,31,12],[31,12,31,15],[29,15,32,15],[29,13,29,15],[36,12,37,12]]
};
function pathTile(g,id,x,y,c){
 const segments=lanes[id];
 if(!segments||c.capb)return;
 const jin=id==='dongjing';
 for(const [x0,y0,x1,y1] of segments){
  if(x<x0||x>x1||y<y0||y>y1)continue;
  g.save();g.translate(x*32,y*32);
  g.beginPath();g.rect(0,0,32,32);g.clip();
  const horizontal=y0===y1;
  if(!horizontal)g.transform(0,1,1,0,0,0);
  const origin=horizontal?x*32:y*32;
  for(let i=0;i<32;i++){
   const a=i+origin,mid=16+Math.round(2*Math.sin(a*.065));
   const width=11+Math.round(2*Math.cos(a*.17)+Math.sin(a*5));
   g.fillStyle=jin?'#99643967':'#d59c5970';g.fillRect(i,mid-width-2,1,width*2+4);
   g.fillStyle=jin?'#c89368':'#e7bd82';g.fillRect(i,mid-width,1,width*2);
   for(let n=0;n<4;n++){
    g.fillStyle=n%2?'#6c422433':'#fff1bd6b';g.fillRect(i,mid+Math.floor(10*Math.sin(a*23+n*77)),1,1)
   }
  }
  g.restore()
 }
}
// Draw directly into the terrain chunk after grass and before bridges.
// The seed is local to each tile so chunk ordering never changes a road.
export function streetTile(g,id,x,y,c,at){
 if((!c.capw&&!c.wardRoad)||c.bi>=0||c.t==='R'||c.t==='C'||c.t==='S')return;
 if(!c.road)return pathTile(g,id,x,y,c);
 const song=id==='kaifeng',jin=id==='dongjing';
 if(!song&&!jin&&id!=='yanjing')return;
 let seed=(x*2719+y*7367)>>>0;
 const pick=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
 g.save();g.translate(x*32,y*32);
 const rect=(a,b,w,h,col)=>{g.fillStyle=col;g.fillRect(a,b,w,h)};
 if(song){
  const avenue=x>=25&&x<=27;
  const slabs=avenue?['#edd8c2','#ead6c4','#e5cdb8','#ecd5c3']:['#d4beab','#dec7b1','#d9c1ad','#e0c9b9'];
  const h=avenue?16:8;
  for(let j=0;j<32;j+=h){
   const seam=j/h%2?16:0;
   rect(0,j,32,h,slabs[pick(4)]);rect(0,j,32,1,'#ad9081');rect(0,j+1,32,1,'#ffedd56b');
   rect(seam,j,1,h,'#b29c89');rect(seam+1,j+1,1,h-1,'#fff5df6b');
   for(let n=0;n<7;n++)rect(pick(31),j+2+pick(h-2),2,1,'#93685322')
  }
  if(x===25||x===27){
   const u=x===25?0:27;
   rect(u,0,5,32,'#947769');rect(u+1,0,3,32,'#f5e4ce');
   for(let i=3;i<32;i+=8)rect(u+2,i,1,3,'#b49069')
  }
 }else{
  // Blend the verges into the existing grass, earth or snow. Keep the cart
  // tracks continuous across tile edges along the main approach.
  const left=!at(x-1,y)?.road,right=!at(x+1,y)?.road;
  for(let j=0;j<32;j+=2){
   const a=left?pick(6):0,b=right?pick(6):0;
   rect(a,j,32-a-b,2,jin?'#bd8962af':'#ebc78dbd');
   for(const u of [left?a:null,right?30-b:null])if(u!==null){
    rect(u,j,2,2,jin?'#f3eeee':'#bd8c41');rect(u+1,j,1,1,'#fff5c3')
   }
  }
  for(let i=0;i<76;i++){
   const u=pick(29),v=pick(32);
   rect(u,v,1+pick(3),1,pick(2)?'#854e353d':'#fff0cb75')
  }
  if(x===25||x===26)rect(x===25?17:13,0,2,32,'#7f432319')
 }
 g.restore()
}

