// Field art follows the crop calendar and the live harvest job.
const CROPS=['paddy','wheat','soy','greens','lotus','pepper','tea','mulberry'];
const COLORS={paddy:['#5c8d39','#8fba49','#e6c66d'],wheat:['#8a9c43','#b9ad55','#e8c66b'],soy:['#4c8040','#75a653','#b6b66a'],greens:['#4b8e4c','#70ab58','#7bb26a'],lotus:['#4c8d67','#6eaa77','#e9aab0'],pepper:['#4b7e3e','#78a04c','#ce7848'],tea:['#4c763c','#6b9a47','#94ba63'],mulberry:['#52823f','#6fa448','#8eb967']};
// Months are 0-11 as in the production simulation. Perennial beds remain green.
const SEASON={paddy:[0,0,1,1,2,2,2,3,3,3,4,0],wheat:[1,1,1,2,2,3,3,4,0,0,1,1],soy:[0,0,0,1,1,2,2,2,3,3,4,0],greens:[1,2,3,1,2,3,1,2,3,1,2,3],lotus:[0,0,1,1,2,2,3,3,3,4,0,0],pepper:[0,0,1,1,2,2,2,3,3,4,0,0],tea:[0,1,2,3,3,2,2,2,1,1,0,0],mulberry:[0,1,2,2,3,3,3,2,2,1,0,0]};
export function cropStage(b,month){if(b.work>0)return 4;return SEASON[b.k]?.[month]??0}
export function cropTexture(b,month){return 'q3-crop-'+b.k+'-'+cropStage(b,month)}
export function registerCrops(scene){for(const k of CROPS)for(const st of[0,1,2,3,4]){
 const c=document.createElement('canvas');c.width=80;c.height=82;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 if(st===3){const t=scene.textures.get('q3-buildings_d'),f=t.get(k);if(f)x.drawImage(t.getSourceImage(),f.cutX,f.cutY,f.cutWidth,f.cutHeight,0,0,80,82);scene.textures.addCanvas('q3-crop-'+k+'-'+st,c);continue}
 const rect=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 // Irrigation, furrows, seedlings and cut sheaves are drawn at the same scale as the building atlas.
 rect(3,38,74,37,k==='paddy'||k==='lotus'?'#638a84':'#746348');rect(7,40,66,29,k==='paddy'||k==='lotus'?'#477f85':'#8a704b');
 for(let row=0;row<3;row++){
  const y=43+row*10;rect(8,y+7,64,2,k==='paddy'||k==='lotus'?'#98b8a0':'#574b35');
  for(let col=0;col<6;col++){
   const px=12+col*10+(row%2)*4,base=y+7,j=((col*7+row*5)%3)-1;
   if(st===0){rect(px,base-2,3,2,'#b49a62');continue}
   if(st===4){rect(px,base-5,2,5,'#9b8b55');if(col%3===0)rect(px+3,base-4,5,3,'#d1b675');continue}
   const h=st===1?7:15;rect(px,base-h+j,2,h-j,COLORS[k][0]);
   rect(px-3,base-h+2+j,4,3,COLORS[k][1]);rect(px+1,base-h+4+j,5,3,COLORS[k][1]);
   if(st===2){rect(px-2,base-h+j,5,3,COLORS[k][2]);if(k==='lotus')rect(px+3,base-h-2,3,3,'#e9b7bc')}
  }
 }
 rect(4,73,72,3,'#5c4733');rect(4,38,3,37,'#66543d');rect(74,38,3,37,'#66543d');
 scene.textures.addCanvas('q3-crop-'+k+'-'+st,c);
}}
