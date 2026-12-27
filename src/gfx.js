// gfx.js: how much work the graphics card is asked to do. "full" draws shadows, reflections and smoothed edges;
// "fast" turns those off and draws at screen size, for laptops without a separate graphics card.
// The first choice is made for the player: if 3D stays slow for several seconds, the game switches to fast once and
// says so. A choice made in the menu is kept and never overridden.
const KEY='cc-gfx';
let mode='full',chosen=false;
try{const v=localStorage.getItem(KEY);if(v==='full'||v==='fast'){mode=v;chosen=true}}catch(e){}
export const fast=()=>mode==='fast';
export function choose(v){mode=v==='fast'?'fast':'full';chosen=true;try{localStorage.setItem(KEY,mode)}catch(e){}}
export const ratio=w=>fast()?Math.min(1,1600/w):Math.min(Math.max(1.18,devicePixelRatio),1.65,2880/w);

// Mean frame time over a few seconds of undisturbed play. Long gaps (a hidden tab, loading a city) are not counted.
let sum=0,n=0,slow=0;
export function sample(dt){
 if(chosen||fast()||dt>400||document.hidden)return false;
 sum+=dt;n++;
 if(sum<2500)return false;
 slow=sum/n>42?slow+1:0;sum=n=0;
 if(slow<3)return false;
 mode='fast';return true
}
export const html=()=>`<h3>Graphics</h3><p class="btns"><button class="btn ${fast()?'':'red'}" data-gfx="full">Full</button><button class="btn ${fast()?'red':''}" data-gfx="fast">Fast</button></p><p class="hint">Fast turns off shadows and reflections. Choose it if the game feels slow.</p>`;
