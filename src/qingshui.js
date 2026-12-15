// qingshui.js: original starter textures from the Qingshui animation handoff (lantern, stall, four water-reflection
// frames) and the water-lights helper, kept as supplied; tests in tests/handoff-check.mjs
// Original, dependency-free Canvas2D texture factories for Phaser.
// Register once from the boot scene. All coordinates are native pixels.
export function paint(ctx, kind, frame=0) {
  ctx.imageSmoothingEnabled=false
  const rect=(color,x,y,w,h)=>{ ctx.fillStyle=color; ctx.fillRect(x,y,w,h) }
  const ink='#442c27', red='#b83828', gold='#ffc467', cream='#ffe7ad'
  if(kind==='lantern'){
    rect(ink,7,0,2,4); rect(ink,4,3,8,15); rect(ink,2,5,12,11)
    rect(red,3,6,10,9); rect(red,5,4,6,13)
    rect('#ef6732',5,5,6,10); rect(gold,6,6,4,8); rect(cream,6,7,2,4)
    rect('#903728',4,11,8,1); rect(ink,5,17,6,2); rect(gold,7,19,2,2)
    rect(red,6,21,4,3)
  } else if(kind==='reflection'){
    // Single-tile transparent water accent. Use only on fully open water.
    for(let j=0;j<9;j++){
      const phase=(frame+j)%4
      const w=2+((j*5+phase)%9)
      const x=16+[0,2,0,-2][phase]-Math.floor(w/2)
      rect(['#ffd08aee','#ff8a48dd','#e8583488'][Math.floor(j/3)],x,2+3*j,w,j%3===0?2:1)
    }
  } else if(kind==='stall'){
    for(const x of [5,40]){rect(ink,x,9,3,29);rect('#ad6940',x,14,1,23)}
    rect(ink,4,1,40,13);rect(ink,0,9,48,7)
    for(let j=0;j<6;j++){
      const x=j*8
      rect(j%2?cream:red,x+4-j,2,7,8)
      rect(j%2?cream:red,x,10,8,3)
      rect(j%2?'#c68e51':'#81292a',x+1,13,6,4)
      rect(ink,x+1,17,6,1)
    }
    rect(ink,2,28,44,12);rect('#995132',4,30,40,8)
    for(let x=5;x<44;x+=6)rect('#6a3929',x,30,1,8)
    for(let i=0;i<3;i++){
      const x=5+i*13
      rect(ink,x,23,12,6);rect(['#7ca469','#d86835','#f6c454'][i],x+1,24,10,4)
      rect(cream,x+2,24,4,1);rect('#d89c56',x,28,12,2)
    }
  } else throw Error('Unknown texture '+kind)
}
export function registerQingshui(scene, make=()=>document.createElement('canvas')){
  const tm=scene.textures
  for(const [kind,w,h,count] of [['lantern',16,24,1],['stall',48,40,1],['reflection',32,32,4]]){
    for(let i=0;i<count;i++){
      const key='cc_qs_'+kind+i
      if(tm.exists(key)) continue
      const canvas=make()
      canvas.width=w; canvas.height=h
      paint(canvas.getContext('2d'),kind,i)
      tm.addCanvas(key,canvas)
    }
  }
}
// Call once per town scene. Supply stable IDs and validated world-pixel centres.
// sync() only on layout change. depth must sit above water and below boats/bridges.
export function waterLights(scene,depth){
  const sprites=new Map()
  let clock=0, last=-1
  function sync(anchors){
    const keep=new Set()
    for(const {id,x,y} of anchors){
      keep.add(id)
      let s=sprites.get(id)
      if(!s){
        s=scene.add.image(x,y,'cc_qs_reflection0').setDepth(depth).setAlpha(0)
        sprites.set(id,s)
      }
      s.setPosition(Math.round(x),Math.round(y))
    }
    for(const [id,s] of sprites) if(!keep.has(id)){s.destroy();sprites.delete(id)}
    last=-1
  }
  function update(deltaMs,night01){
    clock+=deltaMs
    const frame=Math.floor(clock/200)%4
    const alpha=Math.min(1,Math.max(0,night01))*.85
    for(const s of sprites.values()){
      s.setAlpha(alpha)
      if(alpha>0 && last!==frame)s.setTexture('cc_qs_reflection'+frame)
    }
    last=alpha>0?frame:-1
  }
  function destroy(){for(const s of sprites.values())s.destroy();sprites.clear()}
  scene.events.once('shutdown',destroy)
  return {sync,update,destroy}
}
