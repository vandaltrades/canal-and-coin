// glguard.js: when the graphics card resets, the browser drops every WebGL picture and the screen stays black or frozen.
// Watch each canvas the game draws on: save, say what happened, and reload into the save (v1.28; 3D canvases since v2.00).
let lost=false;
export function watch(canvas){
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();if(lost)return;lost=true;
  try{localStorage.setItem('cc-glloss',JSON.stringify({n:(JSON.parse(localStorage.getItem('cc-glloss')||'{}').n||0)+1,at:new Date().toISOString(),v:__VERSION__}))}catch(_){}
  try{window.autoSave()}catch(_){}
  const d=document.createElement('div');d.id='gllost';d.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#2b1b14;color:#f4e4c4;font:16px Nunito,sans-serif;z-index:99999;text-align:center;padding:20px';
  d.textContent='The graphics card reset and the picture was lost. Your game is saved; reloading where you were...';
  document.body.appendChild(d);setTimeout(()=>location.reload(),2500)
 },false)
}
