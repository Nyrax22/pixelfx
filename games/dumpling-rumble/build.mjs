// Bundles src/ (with three.js, tree-shaken) into public/game.js
import { build } from 'esbuild';
const watch = process.argv.includes('--dev');
await build({
  entryPoints: ['src/main.js'], bundle: true, format: 'esm', target: 'es2020',
  minify: !watch, sourcemap: false, outfile: 'public/game.js', legalComments: 'none', logLevel: 'info',
});
