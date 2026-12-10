import {defineConfig} from 'vite';
import {execSync} from 'child_process';
// the game version is the number of commits on main, so every deploy bumps it (Alvin)
let n='dev';try{n=execSync('git rev-list --count HEAD').toString().trim()}catch(e){}
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:2000},define:{__VERSION__:JSON.stringify('v0.'+n)}});
