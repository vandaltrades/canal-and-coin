// Load Three alongside the world renderer, outside the simulation import graph.
let paint;
export function prepareCombat(){
 import('./fight3d.js').then(m=>{paint=m.paintFight}).catch(e=>console.warn('Using sprite combat',e))
}
export const paintFight=(...args)=>paint?.(...args)??false;
