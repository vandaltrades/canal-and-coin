import {frontierPosts,fortState} from './border.js';
import {bus} from './state.js';
import * as T from 'three';
import {RW,RH,P} from './geo.js';
import {rat} from './realm.js';

function pennant(site){
 const mast=new T.Group();
 site.parent.add(mast);
 mast.position.set(site.position.x-.77,.02,site.position.z+.57);
 const pole=new T.Mesh(new T.CylinderGeometry(.016,.023,1.52,7),new T.MeshLambertMaterial({color:0x542919}));
 pole.position.y=.76;mast.add(pole);
 const geo=new T.PlaneGeometry(.56,.38,9,4);
 geo.translate(.28,1.26,0);
 const pos=geo.attributes.position,colors=[],trim=new T.Color('#ffd88b');
 const fabric=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 mast.add(fabric);
 for(let i=0;i<pos.count;i++)colors.push(1,1,1);
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 let last;
 return (state,time,show)=>{
  mast.visible=show;
  if(!show)return;
  if(last!==state){
   const dye=new T.Color(ink[state]);
   for(let i=0;i<pos.count;i++){
    const color=i%10===9||Math.abs(pos.getY(i)-1.26)>.18||Math.abs(pos.getX(i)-.26)+Math.abs(pos.getY(i)-1.26)<.087?trim:dye;
    geo.attributes.color.setXYZ(i,color.r,color.g,color.b)
   }
   geo.attributes.color.needsUpdate=true;last=state
  }
  for(let i=0;i<pos.count;i++){
   const d=pos.getX(i);pos.setZ(i,d*.17*Math.sin(d*12-time*.004+site.position.x))
  }
  pos.needsUpdate=true
 }
}

function waterLabels(){
 const marks=[];
 for(const [name,lon,lat] of [['Yellow River',114.6,35.4],['Yellow River',110.45,37.2],['Yellow River',116.62,38.1],['Yangzi',110.3,31],['Yangzi',117.1,30.65],['Huai',116.45,32.93],['Bian Canal',115.7,34.4],['Jiangnan Canal',120.46,30.88],['Poyang Lake',116.3,29.1],['Lake Tai',120.2,31.2],['Dongting Lake',112.9,29.2],['Bohai',119.6,38.6],['Yellow Sea',121.8,34.9]]){
  const [x,y]=P(lon,lat);
  let best=7,point;
  for(let i=Math.floor(x)-2;i<=x+2;i++)for(let j=Math.floor(y)-2;j<=y+2;j++){
   const d=(i+.5-x)**2+(j+.5-y)**2;
   if(d<best&&rat(i,j)?.t===(name.includes('Canal')?'C':name.includes('Lake')?'L':name==='Bohai'||name==='Yellow Sea'?'S':'R')){
    best=d;point=[i+.5,j+.5]
   }
  }
  if(point)marks.push({name,point})
 }
 return marks
}
import {territory,names,title,ink,wash,trace} from './territory.js';

// Draw once per change of control. Both relief meshes and the floodplain
// sample this in world coordinates, leaving the depth buffer and picking alone.
export function frontier(scene){
 const canvas=document.createElement('canvas'),scale=20;
 canvas.width=RW*scale;canvas.height=RH*scale;
 const c=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
 texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;
 const visible={value:1},mapUniform={value:texture};
 let last;
 const vector=new T.Vector3(),tags=new Map(),waters=waterLabels();
 const labels=new Map();
 const api={
  shade(shader){
   shader.uniforms.realmChart=mapUniform;shader.uniforms.bordersOn=visible;
   shader.fragmentShader='uniform sampler2D realmChart; uniform float bordersOn;\n'+shader.fragmentShader.replace('float patina=',`
    vec4 politics=texture2D(realmChart,pointWorld.xz/vec2(${RW}.0,${RH}.0));
    diffuseColor.rgb=mix(diffuseColor.rgb,politics.rgb,politics.a*bordersOn);
    float patina=`)
  },
  update(){
   const map=territory();
   if(last===map)return;
   last=map;
   c.clearRect(0,0,canvas.width,canvas.height);
   c.globalAlpha=.18;
   for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){
    const r=map.at(i,j);if(r==='sea')continue;
    c.fillStyle=wash[r];c.fillRect(i*scale,j*scale,scale,scale)
   }
   c.globalAlpha=1;c.lineCap='round';trace(c,map,scale);
   for(const [w,color] of [[6,'#55281955'],[3.1,'#492317'],[1.35,'#ffd67b']]){
    c.setLineDash(w<2?[5,5]:[]);c.lineWidth=w;c.strokeStyle=color;c.stroke()
   }
   texture.needsUpdate=true
  },
  flags(tiles,time){
   for(const tile of tiles.values())for(const o of tile.children)if(o.userData.seat){
    o.userData.wave??=pennant(o);
    o.userData.wave(last.owners.get(o.userData.seat),time,!!visible.value)
   }
  },
  toggle(){
   visible.value=1-visible.value;
   return !!visible.value
  },
  labels(overlay,cam){
   const used=[],w=overlay.clientWidth,h=overlay.clientHeight;
   for(const t of last.sites){
    let tag=tags.get(t.id);
    vector.set(t.x+1,1.92,t.y+1).project(cam);
    const x=(1+vector.x)*w/2,y=(1-vector.y)*h/2;
    if(!visible.value||x<34||x>w-34||y<35||y>h-65||used.some(([a,b])=>Math.abs(x-a)<122&&Math.abs(y-b)<35)){
     if(tag)tag.hidden=true;
     continue
    }
    used.push([x,y]);
    if(!tag){
     tag=document.createElement('span');tags.set(t.id,tag);
     tag.style.cssText='position:absolute;transform:translate(-50%,-100%);cursor:pointer;white-space:nowrap;padding:4px 9px;border:1px solid #efc77c;border-radius:3px;color:#fff0c6;box-shadow:0 2px 5px #24150966;font:600 13px Georgia';
     tag.dataset.seat=t.id;overlay.append(tag)
    }
    tag.hidden=false;
    const r=last.owners.get(t.id),label=title(t)+' · '+names[r];
    if(tag.textContent!==label){
     tag.textContent=label;tag.style.background=ink[r];tag.dataset.realm=r
    }
    tag.style.left=x+'px';tag.style.top=y+'px'
   }
   const seen=new Set();
   for(const p of frontierPosts().posts){
    vector.set(p.x+.5,1.64,p.y+.5).project(cam);
    const x=(1+vector.x)*w/2;
    let y=(1-vector.y)*h/2;
    if(!visible.value||x<35||x>w-35||y<26||y>h-60)continue;
    const origin=y;
    while(used.some(([a,b])=>Math.abs(x-a)<95&&Math.abs(y-b)<30))y-=31;
    if(y<26||origin-y>94)continue;
    used.push([x,y]);seen.add(p.id);
    let tag=labels.get(p.id);
    if(!tag){
     tag=document.createElement('button');labels.set(p.id,tag);overlay.append(tag);
     tag.dataset.gate=p.id;tag.title=p.name;
     tag.style.cssText='position:absolute;transform:translate(-50%,-100%);cursor:pointer;white-space:nowrap;color:#ffe2a1;border:1px solid #ddaf63;padding:2px 6px;border-radius:3px;font:600 12px Georgia';
     tag.onclick=()=>bus.emit('inspectCrossing',p.id)
    }
    const held=fortState(p)?.taken;
    tag.style.background=held?'#286348':'#352114e8';
    const text=(held?'Open · ':'')+p.kind;
    if(tag.textContent!==text)tag.textContent=text;
    tag.style.left=x+'px';tag.style.top=y+'px'
   }
   for(const [key,tag] of labels)if(!seen.has(key)){tag.remove();labels.delete(key)}
   for(const m of waters){
    vector.set(m.point[0],0,m.point[1]).project(cam);
    const x=(1+vector.x)*w/2,y=(1-vector.y)*h/2;
    if(!visible.value||x<64||x>w-64||y<40||y>h-78||used.some(([a,b])=>Math.abs(x-a)<126&&Math.abs(y-b)<50)){
     if(m.tag)m.tag.hidden=true;
     continue
    }
    if(!m.tag){
     m.tag=document.createElement('span');m.tag.textContent=m.name;
     m.tag.style.cssText='position:absolute;transform:translate(-50%,-50%);font:italic 600 14px Georgia;letter-spacing:1px;color:#d5f3e8;text-shadow:0 1px 3px #062c32,0 0 4px #062c32;pointer-events:none;white-space:nowrap';
     overlay.append(m.tag)
    }
    used.push([x,y]);m.tag.hidden=false;m.tag.style.left=x+'px';m.tag.style.top=y+'px'
   }
  },
  dispose(){texture.dispose();tags.clear()}
 };
 scene.userData.frontier=api;api.update()
}
