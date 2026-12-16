// grade.js (v1.45): historical character progression, kept apart from the five career milestones.
// HISTORY.md: "Separate the year, personal grade, appointment, branch of service, unit, weather and wealth."
// S.rank stays the game's five appointments (Acting governor ... Grand councillor). A Governor also holds a
// personal grade, 9 (lowest) to 1, the simplified nine grades without 正/從 subdivisions. Under the Yuanfeng
// reform of 1078 (Song shi 153, 輿服五) public-service dress follows the grade: 9-7 green with a wooden tablet,
// 6-5 scarlet with an ivory tablet and a silver-trimmed fish pouch, 4-1 purple with an ivory tablet and a
// gold-trimmed fish pouch. A grant of scarlet or purple (賜緋, 賜紫) to a man below the band is a separate
// entitlement, recorded in S.dressGrant. Appointment and grade are not tied one to one: each appointment only
// sets the lowest grade it is given at (floor) and the highest a yearly merit review can raise you to (cap).
import {S,bus,log} from './state.js';

const FLOOR=[9,8,6,4,2],CAP=[8,7,5,3,1];
export const ZH=['','一品','二品','三品','四品','五品','六品','七品','八品','九品'];
export const BAND={green:{n:'green',robe:'#4f7a52',tablet:'wooden tablet',pouch:null},
 scarlet:{n:'scarlet',robe:'#a8352a',tablet:'ivory tablet',pouch:'fish pouch with silver trim'},
 purple:{n:'purple',robe:'#5a3a7a',tablet:'ivory tablet',pouch:'fish pouch with gold trim'}};
export const bandOf=g=>g<=4?'purple':g<=6?'scarlet':'green';
const RANKB={green:0,scarlet:1,purple:2};
// the colour he may wear: his grade's band, or a higher colour granted to him
export function dress(){if(S.path!='wen')return null;const g=bandOf(grade()),gr=S.dressGrant;return gr&&RANKB[gr]>RANKB[g]?gr:g}
// which of the nine supplied SongCivil figures he wears (0 = grade 9 ... 8 = grade 1), a granted colour included
export function figure(){const g=grade();if(g==null)return 0;const i=9-g,d=dress();return d=='purple'?Math.max(i,5):d=='scarlet'?Math.max(i,3):i}
export function grade(){if(S.path!='wen')return null;sync();return S.grade}
// saves from before v1.45 (and new games) get the lowest grade their appointment is given at
export function sync(){if(S.path!='wen'||!S.town)return;const r=Math.max(0,Math.min(4,S.rank||0));
 if(S.grade==null||S.grade>FLOOR[r])S.grade=FLOOR[r];if(S.grade<1)S.grade=1}
// the yearly merit review (考課): a good year raises the grade by one, up to what the appointment allows
function review(){if(S.path!='wen'||!S.town)return;sync();const r=S.rank||0,y=S.meritY||{};
 const judged=(S.judged||0)-(y.judged||0),works=(S.works||0)-(y.works||0);
 S.meritY={judged:S.judged||0,works:S.works||0};
 const good=judged>=2&&(S.happy||0)>=50&&(S.rep&&S.rep.court||0)>=45;
 if(good&&S.grade>CAP[r]){const was=bandOf(S.grade);S.grade--;const now=bandOf(S.grade);
  log(`The yearly merit review rates your service highly: you rise to grade ${S.grade} (${ZH[S.grade]}).${now!=was?` You now wear ${now} with ${BAND[now].tablet}.`:''}`);
  bus.emit('toast',`Merit review: grade ${S.grade}`);bus.emit('heroLook')}
 else if(good)log(`The merit review is good, but grade ${S.grade} is as high as your appointment allows.`);
 // a court in your favour may grant a higher colour before your grade earns it
 const band=bandOf(S.grade),cf=S.rep&&S.rep.court||0;
 if(band=='green'&&cf>=70&&!S.dressGrant){S.dressGrant='scarlet';log('By special grace you are granted the scarlet robe (賜緋) and a silver fish pouch, though your grade is still green.');bus.emit('heroLook')}
 else if(band!='purple'&&cf>=85&&S.dressGrant!='purple'){S.dressGrant='purple';log('By special grace you are granted the purple robe (賜紫) and a gold fish pouch.');bus.emit('heroLook')}}
bus.on('month',()=>{if(S.m===0)review();sync()});
// raise the grade to the floor of a new appointment straight away
export function promoted(){const g=S.grade;sync();if(S.path=='wen'&&g!=null&&S.grade!=g)bus.emit('heroLook')}

// the hero panel: year, appointment and grade are separate lines
export function html(esc,title){if(S.path!='wen')return'';const g=grade(),b=bandOf(g),d=dress(),B=BAND[d];
 const r=S.rank||0,cap=CAP[r];
 return `<div class="grade"><b>Personal grade ${g}</b> <span class="tk-meta">${ZH[g]}</span><br>`+
  `Dress: <b style="color:${B.robe}">${B.n}</b> robe, ${BAND[b].tablet}${B.pouch?', '+B.pouch:''}${d!=b?` <span class="tk-meta">(granted; your grade is ${b})</span>`:''}<br>`+
  `<span class="tk-meta">Appointment: ${esc(title)}. Yearly merit review can raise you to grade ${cap} in this post${S.grade<=cap?' (reached)':''}.</span></div>`}
