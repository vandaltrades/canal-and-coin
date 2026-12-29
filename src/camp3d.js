import {begin,finish,box,tube,quad} from './qmodels.js';

export function pitch(group,people,supplies,timber){
 begin(572);
 const pole=0x593b28,rope=0xae834e;
 const sites=[[-.59,-.43],[.55,-.52],[-.88,.38],[.92,.31]];
 for(let i=0;i<Math.min(4,1+Math.floor(people/4));i++){
  const [x,z]=sites[i],cloth=[0xe4c696,0x9aada7,0xdfb57c,0xb98664][i];
  box(x,.04,z,.86,.08,.68,pole);
  for(const side of [-1,1]){
   const a=x+.48*side;
   const roof=(u,v)=>[x+side*.48*u,.71-.66*u-.065*Math.sin(Math.PI*u),z+v];
   for(let j=0;j<4;j++){
    const h=j/4,k=h+.25;
    quad(roof(h,-.42*side),roof(h,.42*side),roof(k,.42*side),roof(k,-.42*side),cloth);
    tube(roof(h,.42),roof(k,.42),.014,rope)
   }
   for(const v of [-.4,.4]){
    tube([a,.06,z+v],[a+side*.12,.02,z+v*1.13],.012,rope);
    tube([a+side*.12,0,z+v*1.13],[a+side*.12,.12,z+v*1.13],.018,pole)
   }
   quad([x,.69,z+.38],[a,.06,z+.38],[x+.17*side,.06,z+.39],[x,.49,z+.38],cloth)
  }
  tube([x,.71,z-.49],[x,.71,z+.49],.024,pole);
  tube([x,.02,z-.36],[x,.71,z-.36],.027,pole)
 }
 // Rice sacks, timber stack and a kettle over the hearth.
 for(let i=0;i<Math.min(8,supplies);i++){
  const x=.58+i%3*.18,z=.73+(Math.floor(i/3)%2)*.18;
  tube([x,.02+Math.floor(i/6)*.19,z],[x,.21+Math.floor(i/6)*.19,z],.105,0xc99e63,9,.065)
 }
 for(let i=0;i<Math.min(6,timber);i++){
  const y=.1+Math.floor(i/3)*.14,z=.9+.13*(i%3);
  tube([-.97,y,z],[-.38,y,z],.072,pole)
 }
 for(let i=0;i<9;i++)box(.17*Math.sin(i*.7),.07,.46+.17*Math.cos(i*.7),.11,.09,.1,0x665848);
 tube([0,.05,.46],[0,.23,.46],.12,0xfb8426,8,.02);
 tube([0,.2,.46],[0,.32,.46],.1,0x393532,12,.16);
 tube([1.13,0,-.4],[1.13,1.25,-.4],.025,pole);
 box(1.3,1.01,-.4,.34,.43,.02,0xa83f27);
 box(1.3,1.01,-.4,.14,.14,.034,0xfadca2);
 finish(group)
}
