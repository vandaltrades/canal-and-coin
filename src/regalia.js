// Native sprite drawings. Coordinates use a 32 by 40 design grid.
const ink='#321e20',gold='#ffc861',black='#261e24';
function brush(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d');g.scale(w/32,h/40);g.lineJoin='round';g.lineCap='round';
 function paint(c,b){g.fillStyle=c;g.fill();if(b){g.lineWidth=b;g.strokeStyle=ink;g.stroke()}}
 const oval=(x,y,a,b,c,t=0)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);paint(c,t)};
 const box=(x,y,a,b,c,r=0,t=0)=>{g.beginPath();g.roundRect(x,y,a,b,r);paint(c,t)};
 const path=(s,c,t=0)=>{const p=new Path2D(s);g.fillStyle=c;g.fill(p);if(t){g.lineWidth=t;g.strokeStyle=ink;g.stroke(p)}};
 function band(y,c){box(6,y,20,2,c,1,.6);for(let x=8;x<=24;x+=4)oval(x,y+1,.65,.6,gold)}
 function wings(){
  box(.3,9,31.4,1.5,black,.6);box(9,3,14,8,black,2,1);box(8,7,16,4,'#39323a',1.5,.7);
  box(10,4,10,1,'#514756',.5);box(10,8,11,.6,'#706066');
 }
 return {canvas,g,oval,box,path,band,wings}
}
export const offices=[
 ['civil','Civil affairs','Reviews appointments and presents memorials to the emperor.'],
 ['military','Military affairs','Reports on the frontier and the readiness of the garrisons.'],
 ['finance','Finance','Accounts for the treasury, tax receipts and grain reserves.']
];
// The ruler sits with both knees forward and his hands resting on his thighs.
export function portrait(kind){
 const {canvas,oval,box,path,band,wings}=brush(128,160);
 const seated=['kaifeng','liao','jin'].includes(kind),song=kind==='kaifeng',civil=kind==='civil',war=kind==='military';
 const [cloth,light,dark]=({court_song_green:['#4e8058','#8bae72','#2d4333'],court_song_purple:['#71446c','#a37997','#4b284a'],court_song_scarlet:['#b43e34','#e37653','#73231e'],kaifeng:['#efac28','#ffdc66','#b35816'],liao:['#354d93','#6e91cf','#212953'],jin:['#902d23','#c05239','#521a1b'],civil:['#733c76','#b273a1','#452543'],military:['#50346b','#906399','#301e40'],finance:['#824163','#be7489','#552542']})[kind];
 oval(16,38,13,1.8,'#36181455');
 if(!seated){
  // Rear ceremonial robes, both ranks facing the throne.
  box(9,34,5,5,black,1);box(18,34,5,5,black,1);
  path('M9 16H23L26 36Q16 38 6 36Z',cloth,1);
  for(const x of [5,21]){
   box(x,17,6,11,cloth,2,1);box(x+1,20,1,6,light);box(x,26,6,2,dark)
  }
  path('M11 27L9 35H13ZM20 27L19 35H23Z',dark);
  oval(16,12,8,7,black,.8);wings();
  box(10,11,12,1,'#4b4043');box(15,11,2,7,'#443848');
  band(24,dark);
  if(civil||war||kind==='finance'){
   box(7,33,18,1,gold);box(14,17,4,16,war?'#be3931':civil?'#f7e7b2':'#368980',1,.5);
   oval(16,24,2,2,gold,.5);box(10,6,12,1,gold)
  }
  return canvas
 }
 for(const x of [9,18])box(x,34,5,5,black,1.7,.8);
 path('M10 17 Q16 15 22 17 L26 27 L27 36 Q16 38 5 36 L6 27Z',cloth,1);
 path('M11 19 L16 24 L21 19 L16 22Z','#ffe5bb');
 band(25,dark);
 {
  for(const x of [10,22]){
   oval(x,29,5.4,3.3,light,.7);box(x-4,30,8,5,cloth,1);
   box(x-3,31,1,4,light);box(x+2,31,1,4,dark);
  }
  path('M13 27 H19 L21 36 H11Z',dark,.6);box(14,28,4,7,cloth,1);oval(16,31,1.5,1.6,gold);
 }
 for(const s of [-1,1]){
  const x=16+s*9;
  oval(x,23,4,5.8,cloth,1);oval(x-1,22,1.6,3,light);
  box(x-3,25,6,2,dark,1);box(x-3,25,6,.8,gold);
  oval(x-s*2,27,2,1.5,'#ffcca0',.6);
 }
 oval(16,13,8.7,7.8,black,.8);box(8.8,9,14.4,11,'#e69764',4,.8);box(9.5,10,13,9,'#ffcf98',4);
 const beard=ink;
 for(const x of [13,19]){
  oval(x,14,1,1.55,ink);box(x-1.5,11.2,3,.75,beard,.3);
  oval(x,17.6,1.8,.75,beard);
 }
 path('M12 18Q16 20 20 18L16 23Z',beard,.35);
 if(song){wings();box(15,7,2,4,gold,.6);oval(16,9,1,1,'#c2341c')}
 else{oval(16,7,8,5,dark,.8);oval(16,2,1.5,1.5,gold);box(6,7,20,4,'#efd8ad',2,1);oval(16,9,1.7,2,gold,.5)}
 return canvas
}

// Right-facing uniform shared by drill, combat and horizontal travel.
const uniforms=new Map();
export function profile(rank=2,room=false){
 const key=rank+(room?'-room':'');
 if(uniforms.has(key))return uniforms.get(key);
 const {canvas,box,path,oval,band}=room?brush(80,114):brush(32,40),trim=rank>=7?gold:'#b98b68';
 if(rank>=7)path('M13 16Q4 19 1 34L11 32L20 19Z','#ae3529',1);
 path('M10 16H22L25 34H6Z','#a84332',1);
 for(let j=0;j<5;j++)for(let i=0;i<4;i++)box(9+3*i,18+3*j,3,3,rank===8&&j%2?'#bf8643':'#67565a',.6,.6);
 band(25,'#57332a');
 box(9,10,15,9,'#ffcc9a',4,1);oval(21,14,1.1,1.6,ink);
 if(rank>=6)path('M18 17Q21 19 24 17L23 22L19 21Z',ink,.7);
 if(rank===1){
  oval(14,4,4,3,'#463230',1);path('M8 12Q4 3 16 4Q24 4 25 11Q14 9 8 15L3 18L2 14Z','#735452',1);
 }else{
  path('M7 11Q8 3 16 3Q24 3 25 11L15 12L13 19L4 18Z','#57494c',1);
  box(7,10,19,1.6,trim,.7,.5);box(14,4,2,6,'#8d7370');
  for(let y=12;y<18;y+=2)box(7,y,6,1,'#342529');
  if(rank!==6){path('M16 4Q12 -3 6 4L10 3L13 5Z','#c1462e',.8);oval(15,4,1.6,1.2,gold)}
 }
 box(7,18,9,5,'#645258',2,1);box(7,21,9,1,trim);
 if(room){
  for(const x of [9,18]){
   box(x,34,5,5,'#512e26',1,.9);box(x,34,5,1.4,trim);
   box(x,37,7,2.5,'#322329',1,.8)
  }
  box(9,22,6,7,'#a84332',1,.9);box(10,27,5,1.5,'#67565a',.3,.7);
  oval(13,30,2.3,2,'#ffcc99',.8)
 }
 uniforms.set(key,canvas);return canvas
}

// Rear silhouettes have their own clothing, headgear and hair. Use the front
// costume's dominant midtone so a turn preserves the dye of each outfit.
function dye(src){
 const d=src.getContext('2d').getImageData(0,0,src.width,src.height).data,bins=new Map();
 for(let y=Math.floor(src.height*.49);y<src.height*.89;y++)for(let x=0;x<src.width;x++){
  const i=4*(x+y*src.width),r=d[i],g=d[i+1],b=d[i+2];
  if(d[i+3]<180||r+g+b<160||r>218&&g>147&&b<164)continue;
  const key=[r>>5,g>>5,b>>5].join(),v=bins.get(key)||[0,0,0,0];
  v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;bins.set(key,v)
 }
 const [r,g,b,n]=[...bins.values()].sort((a,b)=>b[3]-a[3])[0]||[116,85,72,1];
 return 'rgb('+[r,g,b].map(v=>Math.round(v/n)).join(',')+')'
}
export function rear(name,src,side=false){
 const {canvas,oval,box,path,band,wings}=brush(Math.round(src.height*.8),src.height);
 const army=name.startsWith('army'),grade=Number(name.slice(-1)),civ=name.startsWith('civ');
 const plate=army||['jinguard','liaoguard','tangut','iron','chieftain'].includes(name),cape=army&&grade>=7;
 const robe=army?'#a44334':({liaoguard:'#3e5679',jinguard:'#4a4343',tangut:'#e1bf8a',iron:'#8b5545',chieftain:'#8e3f33',guard:'#8c5141',pupil:'#304864',trader:'#945032',madam:'#c56d40',wife:'#738493',officialwife:'#b597a5',girl:'#bd5355',liaonoble:'#97682d',merchantwife:'#c27360',worker:'#996849',herder:'#55739c',seniorMonk:'#ce8333',courtesan:'#c9bfa5',cook:'#ddc8ac',merchant:'#b66534',server:'#e9d9bb',porter:'#936842',musician:'#bf7782',physician:'#b0b29c',elder:'#b7997b',dancer:'#a6bd9b',vendor:'#bda46f',boatman:'#4b627e',child:'#c84e3d'})[name]||dye(src),hair=/elder/.test(name)?'#877a71':'#362727';
 const trim=army&&grade>=7?gold:'#ae8767';
 for(const x of [10,17]){box(x,30,5,9,'#523934',1,1);box(x,37,5,2,ink,1)}
 for(const x of [5,21]){
  box(x+1,23,4,6,'#efb485',2,1);box(x,17,6,10,robe,3,1);box(x,24,6,2,'#efe1ba',.3,.6)
 }
 path('M9 16H23L26 34Q16 36 6 34Z',robe,1);
 path('M11 24L9 34H13ZM21 24L19 34H23Z','#24141640');
 if(plate){
  const metal=army?'#615459':robe;
  for(let y=17;y<33;y+=3)for(let x=8;x<23;x+=4)box(x,y,4,3,metal,.4,.65);
  for(const x of [5,21])box(x,18,6,4,metal,1,1);
 }
 band(24,'#55312b');
 if(cape){path('M9 15H23L28 33Q17 38 4 33Z','#a53328',1);path('M12 18L9 33L15 34ZM21 18L24 32L19 34Z','#7a251e');box(7,32,18,1,trim)}
 oval(16,11,8.7,8.4,hair,1);oval(14,9,6,5,'#ffffff16');
 if(army&&grade!==1){
  path('M8 10Q8 3 16 3Q24 3 24 10L26 18Q16 21 6 18Z','#554950',1);
  for(const y of [11,14,17])box(7,y,18,1,ink);
  box(7,10,18,1,trim);box(15,4,2,6,trim);
  if(grade!==6){path('M15 4Q16 -3 24 3L21 4L18 3L17 5Z','#c44c32',.7);oval(16,4,1.6,1.3,gold)}
 }else if(civ||name==='delegate'||name==='clerk'||name==='merchant')wings();
 else if(plate){
  const shade=name==='liaoguard'?'#485674':name==='tangut'?'#d6b377':name==='jinguard'?'#464552':'#795245';
  path('M6 12Q7 4 16 2Q25 4 26 12L25 18H7Z',shade,1);
  box(6,10,20,2,trim,.5,.6);box(15,3,2,7,trim);
  for(const y of [14,17])box(7,y,18,1,ink);
  if(name==='jinguard'||name==='chieftain')path('M15 4Q12 -2 7 4L14 6Z','#aa3027',.7)
 }
 else if(['liaonoble','worker','herder','khitanlord'].includes(name)){oval(16,7,9,6,'#633938',1);box(6,8,20,4,'#dbba8e',2,1)}
 else if(/^(vendor|pupil|trader|wounded|refugee|guard)$/.test(name)){const cap={vendor:'#b95330',pupil:'#394a70',trader:'#332935',wounded:'#d0be9f',refugee:'#9c8470',guard:'#a66550'}[name];oval(16,7,9,6,cap,1);box(6,8,20,3,cap,1,1)}
 else if(name==='cook'){oval(16,6,9,5,'#ebe0c8',1);box(7,8,18,3,'#fff6df',1,.7)}
 else if(name==='monk'||name==='seniorMonk')oval(16,11,8.7,8.4,'#d79a72',1);
 else if(/hatfarmer|farmer/.test(name))path('M2 12L16 1L30 12Q16 18 2 12Z','#c29354',1);
 else if(name==='teacher'||name==='elder'||name==='physician'){oval(16,11,9,8,'#c3b3a3',1);oval(16,4,4,3,'#ebe0cc',1)}
 else if(/girl|child|toddler|lass/.test(name)){
  for(const x of [9,23]){oval(x,5,3.5,3.5,hair,1);box(x-2,7,4,1.5,'#cf5749')}
 }else if(/wife|lady|musician|dancer|courtesan|madam|weaver|server/i.test(name)){
  oval(16,5,6,4,hair,1);box(7,5,18,1,gold);oval(23,5,2,2,robe);
  path('M12 13H20L18 24L16 28L13 23Z',hair,.6)
 }else{
  oval(16,3,4,2.5,hair,.8);box(7,6,18,5,'#67504a',2,.8);
  path('M12 9L4 13L7 15L10 13L9 19L13 17Z','#72524a',.7)
 }
 if(side){
  // The same cap and dye as the back view, with the face looking east.
  const monk=/^(seniorMonk|monk)$/.test(name),old=/teacher|elder|physician/.test(name);
  const beard=/teacher|elder$|physician|trader|merchant|liaonoble|chieftain/.test(name);
  const skirt=/wife|lady|musician|dancer|courtesan|madam|weaver|server|girl|lass|civ|delegate|monk|scribe/i.test(name);
  const g=canvas.getContext('2d');
  g.clearRect(0,17,32,23);
  for(const x of [10,17]){
   box(x,30,4,8,'#59413a',1,.9);box(x,37,6,2.5,'#352429',1,.8)
  }
  path('M11 16H22L25 33Q17 35 7 33Z',robe,1);
  path('M11 19L8 33H13L15 21Z','#30151e40');
  if(skirt){path('M14 18L23 18L26 36H6L10 23Z',robe,1);path('M11 24L8 35H13Z','#39222d50')}
  if(plate)for(let y=19;y<32;y+=3)for(let x=10;x<23;x+=4)box(x,y,4,3,robe,.5,.7);
  path('M14 17L20 24L23 18Z','#ffedc7',.6);box(9,24,15,2,'#623a2a',.5,.7);
  box(19,24,3,2,gold);
  if(/porter|refugee|courier|apprentice/.test(name)){
   box(2,17,9,13,'#b78050',2,1);box(3,20,7,2,'#6e4634');box(6,17,1.5,13,'#f4cf8c')
  }
  oval(18,29,2.4,2.4,'#ffbe8e',.8);
  path('M11 20Q15 17 17 22L20 27L13 30L10 25Z',robe,.95);
  path('M12 28L19 25L20 27L13 30Z',plate?trim:'#f0d6b4',.6);
  if(plate)box(9,18,9,4,robe,1,.9);
  if(!monk&&!plate)oval(12,14,5,4,old?'#ada29a':hair,.7);
  const brow=plate||/farmer/i.test(name)?12:10;
  path('M15 '+brow+'H25L25 14L27 15L25 16Q25 20 19 19Q15 19 14 15Z','#ffca98',.9);
  oval(15,15,2,2.3,'#eea475',.6);oval(22,14,1,1.5,ink);box(20.5,11.6,3,.7,ink);box(19,16,2,1,'#ee9373');
  if(beard)path('M18 17Q22 19 25 17L24 23L20 21Z',old?'#eae0d0':hair,.7);
  if(/jinguard|liaoguard|tangut|iron|elder$|boatman/.test(name)){
   box(27,9,1.6,29,'#89543a',.5,.6);if(plate)path('M28 2L30 10H26Z','#d6d2c2',.8);
   box(24,22,5,3,'#ffca98',1,.8)
  }
  if(/vendor|server|cook/.test(name)){box(20,23,11,2,'#775032',1,.8);oval(25,22,4,2,'#ffdc98',.7)}
  return canvas
 }
 if(/porter|refugee|courier/.test(name)){box(8,18,16,12,'#ac7445',2,1);box(9,21,14,2,'#583827');box(15,18,2,12,'#e9c58a')}
 return canvas
}

