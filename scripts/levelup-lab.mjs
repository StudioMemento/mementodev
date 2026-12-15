// Bundle the interactive islands independently from the existing static pages.
import { build } from 'esbuild';
import { rm, readFile, writeFile } from 'node:fs/promises';
const out = 'public/levelup/lab';
await rm(out,{recursive:true,force:true});
await build({
  entryPoints:['levelup-lab/index.jsx'], outdir:out, format:'esm',
  bundle:true, splitting:true, chunkNames:'[name]-[hash]', jsx:'automatic',
  loader:{'.svg':'text'}, target:['es2020'], minify:true, legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"'}
});
const styles = await Promise.all(['collection','lab','studio'].map(name=>readFile('levelup-lab/'+name+'.css','utf8')));
await writeFile('public/levelup/lab.css',styles.join('\n'));
const notices=await Promise.all(['react','react-dom','scheduler','three'].map(async name=>name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')));
await writeFile(out+'/credits.txt',(await readFile('levelup-lab/credits.txt','utf8'))+'\n'+notices.join('\n'));
