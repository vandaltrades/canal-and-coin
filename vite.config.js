import {defineConfig} from 'vite';
import {readFileSync} from 'fs';
// the game version is one explicit number in the VERSION file, bumped by hand on every release (Alvin), so the
// artifact and GitHub Pages always show the same number however the repository was cloned
const n=readFileSync(new URL('./VERSION',import.meta.url),'utf8').trim();
export default defineConfig({base:'./',build:{chunkSizeWarningLimit:2000},define:{__VERSION__:JSON.stringify('v'+n)}});
