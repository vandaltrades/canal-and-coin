// Shared atlas poses for named characters and procedurally assigned villagers.
import {rear,profile} from './regalia.js';
import q2map from './q2/frames.json';
import q3frames from './q3/frames.json';
import boxes from './q2/regions.json';

let SC=null;// the Boot scene, once its sheets are loaded
export const ready=()=>!!(SC&&SC.textures.exists('q2-people')&&SC.textures.exists('q3-people_a')&&SC.textures.exists('q2-SongCivil'));
export function init(scene){SC=scene}

// figure specs: [sheet, frame, height in px]. q2 frames 8-15: official, elder with cane, lady in pink, farmer
// in cone hat, soldier, girl, lady in purple, cook. The q2 official wears a square chest badge, a Ming custom,
// so he is not used (HISTORY.md).
const C=(i,h=38)=>['civ',i,h],M=(i,h=38)=>['army',i,h],A=(n,h=37)=>['q3a',n,h],B=(n,h=37)=>['q3b',n,h],Q=(i,h=37)=>['q2',i,h];
export const FIG={farmer:A('farmer'),boatman:A('boatman'),weaver:A('weaver'),server:A('server'),monk:A('monk'),courier:A('courier'),
 clerk:A('clerk'),physician:A('physician'),porter:A('porter'),vendor:A('vendor'),child:A('child',29),merchant:A('merchant'),
 refugee:A('refugee'),wounded:A('wounded'),liaonoble:A('liaonoble'),jinguard:A('jinguard'),
 girl:B('girl',30),boy:B('boy',30),apprentice:B('apprentice',33),toddler:B('toddler',24),wife:B('wife'),merchantwife:B('merchantwife'),
 officialwife:B('officialwife'),elderwife:B('elderwife',35),courtesan:B('courtesan'),musician:B('musician'),dancer:B('dancer'),madam:B('madam'),
 civ0:C(0),civ1:C(1),civ2:C(2),civ3:C(3),civ4:C(4),civ5:C(5),civ6:C(6),civ7:C(7),civ8:C(8),
 army1:M(1),army2:M(2),army6:M(6),army7:M(7),army8:M(8),
 elder:Q(9,35),lady:Q(10,35),hatfarmer:Q(11),lass:Q(13,30),noblelady:Q(14),cook:Q(15)};

// Use the same street canvas and foot anchor for the remaining roles.
const roles=['pupil','teacher','guard','stablehand','trader','delegate','scribe','seniorMonk','khitanlord','liaoguard','iron','tangut','worker','chieftain','diplomat','herder'];
roles.forEach((name,i)=>{FIG[name]=['citizens',i,37]});
// named cast members that the game already draws by key (PEOPLE in chars.js)
export const CAST={hero_wu:['army1'],soldier:['army2'],soldier_nw:['army2'],q3_songcavalry:['army2'],folk0:['hatfarmer'],folk1:['wife'],folk2:['courier'],folk3:['lady'],folk4:['apprentice'],folk5:['cook'],folk6:['physician'],
 vendor:['vendor'],child:['child'],farmhand:['farmer'],butcher:['cook'],woodcutter:['courier'],hunter:['courier'],
 disciple:['pupil'],disciple2:['pupil'],master:['teacher'],escort:['guard'],escort_nw:['guard'],horseboy:['stablehand'],horsemerch:['trader'],envoy:['delegate'],
 court_song_scribe:['scribe'],court_liao_monk:['seniorMonk'],court_liao_noble:['liaonoble'],court_liao_guard:['liaoguard'],court_jin_guard:['jinguard'],court_jin_chief:['chieftain'],court_jin_envoy:['diplomat'],
 q3_jinworker:['worker'],q3_khitan:['herder'],q3_liaocavalry:['liaoguard'],q3_jincavalry:['iron'],
 jinchief:['chieftain'],jinfoot:['jinguard'],jinfoot_nw:['jinguard'],jinrider:['iron'],jinrider_nw:['iron'],liaofoot:['liaoguard'],liaorider:['liaoguard'],xiafoot:['tangut'],xiafoot_nw:['tangut'],xiarider:['tangut'],xiarider_nw:['tangut'],
 singer:['musician'],singer2:['courtesan'],singer3:['dancer'],
 // the Governor by personal grade: SongCivil figures 0-8 are grades 9 to 1, green, scarlet, purple (grade.js)
 hero_wen0:['civ0'],hero_wen1:['civ1'],hero_wen2:['civ2'],hero_wen3:['civ3'],hero_wen4:['civ4'],hero_wen5:['civ5'],hero_wen6:['civ6'],hero_wen7:['civ7'],hero_wen8:['civ8'],
 hero_wu0:['army1'],hero_wu1:['army2'],hero_wu2:['army6'],hero_wu3:['army7'],hero_wu4:['army8'],
 court_song_green:['civ1'],court_song_scarlet:['civ4'],court_song_purple:['civ7'],
 q3_girl:['girl'],q3_boy:['boy'],q3_apprentice:['apprentice'],q3_toddler:['toddler'],q3_wife:['wife'],q3_merchantwife:['merchantwife'],
 q3_officialwife:['officialwife'],q3_elderwife:['elderwife'],q3_courtesan:['courtesan'],q3_musician:['musician'],q3_dancer:['dancer'],
 q3_madam:['madam'],q3_refugee:['refugee'],q3_wounded:['wounded']};

// a villager's figure, from trade, sex and age. Foreign towns keep their own dress (null).
const JOB_M={farmer:['farmer','hatfarmer'],'tea picker':['hatfarmer'],boatman:['boatman'],fisher:['boatman','hatfarmer'],monk:['monk'],porter:['porter','courier'],
 cook:['cook'],scribe:['apprentice'],student:['apprentice'],herbalist:['physician'],peddler:['courier','vendor'],merchant:['merchant'],
 smith:['cook','courier'],carpenter:['courier'],potter:['cook','farmer'],idler:['courier','farmer'],hunter:['courier'],widow:['physician'],scholar:['apprentice']};
const JOB_F={weaver:['weaver'],cook:['server'],'tea picker':['weaver','vendor'],washerwoman:['wife'],peddler:['vendor'],monk:['wife'],
 herbalist:['wife'],merchant:['merchantwife']};
export function castFor(p,foreign){if(foreign)return null;const r=(p.seed*2654435761>>>0)%997,pick=a=>a[r%a.length];
 if(p.female){if(p.age=='elder')return'elderwife';if(p.age=='youth')return pick(['girl','lass']);return pick(JOB_F[p.job]||['wife','merchantwife','lady','weaver','server'])}
 if(p.age=='elder')return pick(['elder','physician']);if(p.age=='youth')return'boy';return pick(JOB_M[p.job]||['courier','farmer','hatfarmer','cook'])}

const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const fcache={};
// the figure alone, scaled to its height, feet on the bottom row
function figure(name){const id=name;if(fcache[id])return fcache[id];const[s,f,H]=FIG[name];let img,x,y,w,h;
 if(s=='q2'||s=='civ'||s=='army'){const t=s=='q2'?'people':s=='civ'?'SongCivil':'SongArmy';img=SC.textures.get('q2-'+t).getSourceImage();[x,y,w,h]=s=='q2'?q2map.people[f]:boxes[t][f];w-=x;h-=y}
 else{if(s==='citizens'){
  img=SC.textures.get('citizens').getSourceImage();x=Math.round(f%4*img.width/4);y=Math.round(Math.floor(f/4)*img.height/4);w=Math.floor(img.width/4);h=Math.floor(img.height/4)
 }else{img=SC.textures.get(s=='q3a'?'q3-people_a':'q3-people_b').getSourceImage();[x,y,w,h]=q3frames[s=='q3a'?'people_a':'people_b'][f]}
  // Exclude fragments from the neighbouring figures before fitting the height.
  if(name==='vendor'||name==='liaonoble'){const edge=Math.round(w*.09);x+=edge;w-=edge*(name==='liaonoble'?2:1)}
  // trim to the figure's own box so that every sheet scales by the figure's real height
  const t=cv(w,h),g=t.getContext('2d');g.drawImage(img,x,y,w,h,0,0,w,h);const d=g.getImageData(0,0,w,h).data;let t0=h,b0=0,l0=w,r0=0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>20){t0=Math.min(t0,j);b0=Math.max(b0,j);l0=Math.min(l0,i);r0=Math.max(r0,i)}
  x+=l0;y+=t0;w=r0-l0+1;h=b0-t0+1}
 const k=H/h,W=Math.min(32,Math.max(1,Math.round(w*k))),c=cv(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,x,y,w,h,0,0,W,H);
 return fcache[id]=c}
// one walk frame: f is 'i' (standing) or 0-3. Steps 1 and 3 lift the left or right foot and raise the body a pixel.
export function stepFrame(src,w,h,f,shadow=true){const c=cv(w,h),g=c.getContext('2d'),fw=src.width,fh=src.height,x0=Math.round(w/2-fw/2),foot=h-4;
 if(shadow){g.fillStyle='#392a2544';g.beginPath();g.ellipse(w/2,foot,Math.min(11,fw/2.4),3,0,0,Math.PI*2);g.fill()}
 const step=f==1||f==3,bob=step?1:0,leg=Math.max(3,Math.round(fh*.15)),top=fh-leg,half=Math.round(fw/2);
 g.drawImage(src,0,0,fw,top+bob,x0,foot-fh-bob,fw,top+bob);
 for(const j of[0,1]){const lift=step&&((f==1)==(j==0))?2:0,sx=j?half:0,sw=j?fw-half:half;
  g.drawImage(src,sx,top,sw,leg,x0+sx,foot-leg-lift,sw,leg)}
 return c}
const backs=new Map();
function view(name,dir){
 const src=figure(name);
 if(dir==='side'&&name.startsWith('army')){
  const rank=Number(name.slice(-1)),key=name+'-side';
  if(!backs.has(key)){
   const side=cv(30,38),g=side.getContext('2d');
   g.drawImage(profile(rank),0,0,30,38);
   g.fillStyle='#382523';g.fillRect(9,32,5,6);g.fillRect(17,32,5,6);
   g.fillStyle='#95362b';g.fillRect(9,22,6,6);g.fillStyle='#ffcc99';g.fillRect(11,28,4,3);
   backs.set(key,side)
  }
  return backs.get(key)
 }
 if(dir==='side'){
  const key=name+'-side';
  if(!backs.has(key))backs.set(key,rear(name,src,true));
  return backs.get(key)
 }
 if(dir!=='up')return src;
 if(!backs.has(name))backs.set(name,rear(name,src));
 return backs.get(name)
}
// every walk frame of a cast member, as chars.js names them
export function frames(name,w=32,h=50){const F={};
 for(const d of['down','up','side']){const src=view(name,d);for(let f=0;f<4;f++)F[d+f]=stepFrame(src,w,h,f);F[d+'i']=stepFrame(src,w,h,'i')}return F}
export function frameFor(key,w,h){const m=/^c_(.+)_(side|up|down)(i|[0-3])$/.exec(key);if(!m||!CAST[m[1]]||!ready())return null;
 return stepFrame(view(CAST[m[1]][0],m[2]),w,h,m[3]=='i'?'i':+m[3])}
// a head-and-shoulders portrait for the People panel and talks
export function portraitURL(name){if(!ready()||!FIG[name])return null;const src=figure(name),c=cv(32,40),g=c.getContext('2d');
 g.drawImage(src,Math.round(16-src.width/2),40-src.height);return c.toDataURL()}
