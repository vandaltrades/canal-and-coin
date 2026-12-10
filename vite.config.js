import {defineConfig} from 'vite';
import {execSync} from 'child_process';
// the game version is the number of commits on main, so every deploy bumps it (Alvin). +38: commits from the
// history before the repo was re-imported, so numbering carries on from v0.88
let n='dev';try{n=execSync('git rev-list --count HEAD').toString().trim()}catch(e){}
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:2000},define:{__VERSION__:JSON.stringify('v0.'+(isNaN(+n)?n:(+n+38)))}});
