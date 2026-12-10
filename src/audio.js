// audio.js: everything you hear, synthesised in the browser with Web Audio, so no recordings are used.
// Music: original, generated pieces in the Chinese pentatonic modes (gong, shang, jue, zhi, yu) for a plucked
// zither (in the manner of a guzheng, with a little pitch bend and tremolo on held notes), a bamboo flute with
// breath and vibrato, and a soft drone. Each piece builds two motifs and plays them in an A A B A form, then moves
// to a new key. By night it slows and thins to zither alone.
// Sound effects: axes, picks, sickles, coins, hammers, swords, war drums, the season gong and soft UI ticks.
const PREF='cc-audio';
const pref=()=>{try{return JSON.parse(localStorage.getItem(PREF))||{music:1,sfx:1}}catch(e){return{music:1,sfx:1}}};
export const A={ctx:null,on:pref(),started:false,night:false};
let master,mus,sfx,rev,noiseBuf;
const mtof=m=>440*Math.pow(2,(m-69)/12);
function init(){if(A.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=A.ctx=new C();
 master=ctx.createGain();master.gain.value=.8;master.connect(ctx.destination);
 mus=ctx.createGain();mus.gain.value=A.on.music?.32:0;sfx=ctx.createGain();sfx.gain.value=A.on.sfx?.55:0;
 // a soft hall reverb from a generated impulse
 rev=ctx.createConvolver();const len=ctx.sampleRate*2.6,ir=ctx.createBuffer(2,len,ctx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}rev.buffer=ir;
 const wet=ctx.createGain();wet.gain.value=.35;rev.connect(wet);wet.connect(master);mus.connect(master);mus.connect(rev);sfx.connect(master);const sw=ctx.createGain();sw.gain.value=.25;sfx.connect(sw);sw.connect(rev);
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1}
export function setPref(k,v){A.on[k]=v?1:0;localStorage.setItem(PREF,JSON.stringify(A.on));if(!A.ctx)return;const t=A.ctx.currentTime;
 if(k=='music'){mus.gain.setTargetAtTime(v?.32:0,t,.3);if(v)startMusic()}else sfx.gain.setTargetAtTime(v?.55:0,t,.05)}
// call on the first click or key press: browsers only allow sound after a gesture
export function unlock(){init();if(!A.ctx)return;if(A.ctx.state=='suspended')A.ctx.resume();if(A.on.music)startMusic()}

// ---------------- instruments ----------------
function zither(m,t,dur,vel=.5,out=mus){const ctx=A.ctx,f=mtof(m);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*.5,t+.004);g.gain.exponentialRampToValueAtTime(vel*.18,t+.25);g.gain.exponentialRampToValueAtTime(.0008,t+Math.max(1.2,dur*1.6));
 const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(f*9,t);lp.frequency.exponentialRampToValueAtTime(f*2.2,t+.6);lp.Q.value=.7;lp.connect(g);g.connect(out);
 for(const[h,a,ty]of[[1,1,'triangle'],[2,.35,'sine'],[3,.12,'sine'],[4.02,.05,'sine']]){const o=ctx.createOscillator();o.type=ty;o.frequency.setValueAtTime(f*h*1.012,t);o.frequency.exponentialRampToValueAtTime(f*h,t+.06);// the pluck bends into pitch
  if(dur>1.1&&h==1){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=7.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.006,t+.5);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur*1.6+.1)}
  const og=ctx.createGain();og.gain.value=a;o.connect(og);og.connect(lp);o.start(t);o.stop(t+Math.max(1.3,dur*1.7))}
 const n=ctx.createBufferSource();n.buffer=noiseBuf;const nb=ctx.createBiquadFilter();nb.type='bandpass';nb.frequency.value=f*4;nb.Q.value=2;const ng=ctx.createGain();ng.gain.setValueAtTime(vel*.12,t);ng.gain.exponentialRampToValueAtTime(.0005,t+.04);n.connect(nb);nb.connect(ng);ng.connect(out);n.start(t);n.stop(t+.05)}
function flute(m,t,dur,vel=.3){const ctx=A.ctx,f=mtof(m);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*.32,t+.09);g.gain.setValueAtTime(vel*.3,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur+.05);g.connect(mus);
 const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*.985,t);o.frequency.linearRampToValueAtTime(f,t+.07);const o2=ctx.createOscillator();o2.type='triangle';o2.frequency.value=f*2;const g2=ctx.createGain();g2.gain.value=.08;
 const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+Math.min(.6,dur*.6));l.connect(lg);lg.connect(o.frequency);
 o.connect(g);o2.connect(g2);g2.connect(g);const n=ctx.createBufferSource();n.buffer=noiseBuf;n.loop=true;const nb=ctx.createBiquadFilter();nb.type='bandpass';nb.frequency.value=f*2;nb.Q.value=1.5;const ng=ctx.createGain();ng.gain.value=vel*.06;n.connect(nb);nb.connect(ng);ng.connect(g);
 for(const x of[o,o2,l,n]){x.start(t);x.stop(t+dur+.1)}}
function drone(m,t,dur){const ctx=A.ctx;const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+1.5);g.gain.setValueAtTime(.05,t+dur-1.5);g.gain.linearRampToValueAtTime(0,t+dur);g.connect(mus);
 for(const d of[0,7]){const o=ctx.createOscillator();o.type='sine';o.frequency.value=mtof(m+d);o.detune.value=d?3:-3;o.connect(g);o.start(t);o.stop(t+dur+.05)}}
function block(t,hi,vel=.12,out=mus){const ctx=A.ctx;const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(hi?1250:820,t);o.frequency.exponentialRampToValueAtTime(hi?900:600,t+.05);const g=ctx.createGain();g.gain.setValueAtTime(vel,t);g.gain.exponentialRampToValueAtTime(.0005,t+.09);o.connect(g);g.connect(out);o.start(t);o.stop(t+.1)}

// ---------------- the composer ----------------
const MODES=[[0,2,4,7,9],[0,2,5,7,10],[0,3,5,8,10],[0,2,5,7,9],[0,3,5,7,10]];// gong, shang, jue, zhi, yu
const KEYS=[62,67,60,65,64,69];// D, G, C, F, E, A
let rng=Math.random;
const pick=a=>a[Math.floor(rng()*a.length)];
function scaleNotes(root,mode){const out=[];for(let o=-1;o<3;o++)for(const s of MODES[mode])out.push(root+o*12+s);return out}
// a motif: 8 beats of steps on the scale, mostly by step, phrase ending on a strong degree
function motif(len=8){const r=[];let i=0,b=0;const durs=[[1],[1],[.5,.5],[1.5,.5],[2],[.5,.5]];while(b<len){let d=pick(durs);if(b+d.reduce((a,c)=>a+c,0)>len)d=[len-b];for(const x of d){r.push({s:i,d:x});b+=x;i+=pick([-2,-1,-1,1,1,1,2,0,3,-3])}}r[r.length-1].s=pick([0,0,2,-1]);r[r.length-1].d=Math.max(r[r.length-1].d,1.5);return r}
let next=0,piece=null,timer=null;
function newPiece(){const night=A.night;const key=pick(KEYS),mode=pick(night?[4,2,0]:[0,0,3,1,4]);const sc=scaleNotes(key,mode);const center=sc.indexOf(key+12);
 const a=motif(),b=motif(),c=motif();piece={key,mode,sc,center,form:night?[a,b,a,c]:[a,a,b,a,c,a],bar:0,bpm:night?54:66+Math.floor(rng()*10),lead:night?'zither':pick(['flute','zither','flute']),night}}
function schedule(){if(!A.ctx||!A.on.music)return;const ctx=A.ctx;while(next<ctx.currentTime+.6){if(!piece||piece.bar>=piece.form.length){if(piece)next+=1.5;newPiece();drone(piece.key-24,next,piece.form.length*8*60/piece.bpm)}
  const P=piece,beat=60/P.bpm,m=P.form[P.bar],t0=next;let b=0;
  for(const n of m){const idx=Math.max(0,Math.min(P.sc.length-1,P.center+n.s)),note=P.sc[idx],t=t0+b*beat;
   if(P.lead=='flute'&&!(P.bar%2&&P.form.length>4&&P.bar==P.form.length-2))flute(note+(note<64?12:0),t,n.d*beat*.95,.34);else zither(note+12*(note<62?1:0),t,n.d*beat,.42);b+=n.d}
  // the zither accompanies with a broken chord on the root and fifth, sparser by night
  const root=P.sc[Math.max(0,P.center-5)];for(let k=0;k<8;k+=P.night?4:2){const step=[0,2,4,2][(k/2)%4];const nn=P.sc[Math.max(0,P.center-5+step)]||root;zither(nn,t0+k*beat,beat*1.5,.22)}
  if(!P.night&&P.bar%2==1){block(t0+6*beat,1,.05);block(t0+7*beat,0,.04)}
  next=t0+8*beat;P.bar++}}
export function startMusic(){if(!A.ctx||timer)return;next=A.ctx.currentTime+.3;piece=null;timer=setInterval(schedule,120);schedule()}
export function setNight(n){if(n==A.night)return;A.night=n;if(piece)piece.form.length=Math.min(piece.form.length,piece.bar+1)}// finish this phrase, then change mood

// ---------------- sound effects ----------------
const last={};
function ok(k,gap=.08){if(!A.ctx||!A.on.sfx||A.ctx.state!='running')return false;const t=A.ctx.currentTime;if(last[k]&&t-last[k]<gap)return false;last[k]=t;return true}
function noise(t,dur,type,f,q,vol,f2){const ctx=A.ctx;const n=ctx.createBufferSource();n.buffer=noiseBuf;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);n.connect(fl);fl.connect(g);g.connect(sfx);n.start(t,Math.random()*.5);n.stop(t+dur+.02)}
function tone(t,f,dur,vol,type='sine',f2){const ctx=A.ctx;const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(sfx);o.start(t);o.stop(t+dur+.02)}
export const SFX={
 clap(){if(!ok('clap',.4))return;const t=A.ctx.currentTime;for(const d of[0,.16]){tone(t+d,1400,.05,.22,'square',900);noise(t+d,.04,'bandpass',1800,3,.3)}},
 chop(){if(!ok('chop',.15))return;const t=A.ctx.currentTime;noise(t,.09,'bandpass',1100,1.2,.5);tone(t,140,.12,.35,'sine',70)},
 pick(){if(!ok('pick',.15))return;const t=A.ctx.currentTime;tone(t,2600,.08,.18,'square',2300);tone(t,3900,.05,.08,'sine');noise(t,.06,'highpass',3000,1,.25)},
 swish(){if(!ok('swish',.12))return;const t=A.ctx.currentTime;noise(t,.18,'bandpass',800,2,.35,4000)},
 dig(){if(!ok('dig',.15))return;const t=A.ctx.currentTime;noise(t,.14,'lowpass',600,1,.45);tone(t,90,.1,.25,'sine',60)},
 thud(){if(!ok('thud',.2))return;const t=A.ctx.currentTime;tone(t,110,.25,.4,'sine',45);noise(t,.1,'lowpass',400,1,.3)},
 bow(){if(!ok('bow',.2))return;const t=A.ctx.currentTime;tone(t,220,.25,.15,'triangle',180);noise(t+.02,.25,'bandpass',2500,4,.15,600)},
 splash(){if(!ok('splash',.2))return;const t=A.ctx.currentTime;noise(t,.35,'bandpass',1500,.8,.3,500)},
 coin(){if(!ok('coin',.06))return;const t=A.ctx.currentTime;tone(t,1760,.18,.12,'sine');tone(t+.07,2350,.25,.1,'sine');tone(t+.07,4700,.1,.03,'sine')},
 hammer(){if(!ok('hammer',.2))return;const t=A.ctx.currentTime;for(let i=0;i<3;i++){tone(t+i*.22,320,.07,.3,'square',200);noise(t+i*.22,.05,'bandpass',2000,2,.25)}},
 clash(){if(!ok('clash',.07))return;const t=A.ctx.currentTime;for(const f of[2100,2870,3630,5200])tone(t,f*(1+Math.random()*.02),.22,.05,'square');noise(t,.08,'highpass',4000,1,.3)},
 drum(n=3){if(!ok('drum',.5))return;const t=A.ctx.currentTime;for(let i=0;i<n;i++){tone(t+i*.42,95,.45,.55,'sine',48);noise(t+i*.42,.08,'lowpass',300,1,.35)}},
 gong(){if(!ok('gong',2))return;const t=A.ctx.currentTime;for(const[f,a]of[[110,.25],[173,.14],[232,.1],[296,.06],[411,.04]]){const ctx=A.ctx,o=ctx.createOscillator();o.frequency.setValueAtTime(f*1.02,t);o.frequency.exponentialRampToValueAtTime(f,t+.4);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+4);o.connect(g);g.connect(sfx);o.start(t);o.stop(t+4.1)}},
 click(){if(!ok('click',.04))return;block(A.ctx.currentTime,1,.06,sfx)},
 open(){if(!ok('open',.2))return;const t=A.ctx.currentTime;zither(74,t,.4,.25,sfx);zither(81,t+.08,.5,.22,sfx)},
 bird(){if(!ok('bird',2)||A.night)return;const t=A.ctx.currentTime;for(let i=0;i<3;i++)tone(t+i*.12,3200+Math.random()*900,.08,.025,'sine',4200+Math.random()*600)}};
export function harvestSfx(g){({logs:SFX.chop,stone:SFX.pick,copper:SFX.pick,iron:SFX.pick,gold:SFX.pick,rice:SFX.swish,leaves:SFX.swish,mulb:SFX.swish,stock:SFX.thud,game:SFX.bow,fish:SFX.splash,clay:SFX.dig,water:SFX.splash}[g]||SFX.dig)()}
