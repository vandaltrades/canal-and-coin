// Avoid importing the isolated gallery or its demo economy into the game.
import civ from './SongCivil.png';
import merch from './Merchants.png';
import army from './SongArmy.png';
import boxes from './regions.json';
import {figure as wenFig} from '../grade.js';
const career={
 wen:['SongCivil',civ,[0,2,4,6,8]],
 fu:['Merchants',merch,[0,2,4,6,8]],
 wu:['SongArmy',army,[1,2,6,7,8]]
};
export function portrait(state){
 if(!career[state.path])return '';
 const [id,url,steps]=career[state.path],idx=state.path=='wen'?wenFig():steps[state.rank];// v1.45: the Governor's figure follows his personal grade
 if(idx==null)return '';
 const [x,y,r,b]=boxes[id][idx];
 return `<div style="margin:8px auto;text-align:center"><svg role="img" aria-label="Career costume" width="92" height="108" viewBox="${x} ${y} ${r-x} ${b-y}" style="overflow:hidden"><image href="${url}" width="1254" height="1254"/></svg></div>`
}
