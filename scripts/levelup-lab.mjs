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
const styles = await Promise.all(['collection','lab','studio','levelup24','levelup25','levelup26','levelup27','levelup28','levelup30','levelup31','levelup32','levelup33','levelup34','levelup35','levelup40','levelup46'].map(name=>readFile('levelup-lab/'+name+'.css','utf8')));
await writeFile('public/levelup/lab.css','/* DEF62 · layout and controls */\n'+styles.join('\n'));
// One entry point per independent layer. Page navigation and the form do not
// depend on React, the model viewer, or any of the external players.
await build({entryPoints:['public/levelup/src/app.js'], outfile:'public/levelup/experience.mjs',
  bundle:true, format:'esm',target:'es2022',minify:true,legalComments:'inline'});
const notices=await Promise.all(['react','react-dom','scheduler','three','mp4-muxer','webm-muxer'].map(async name=>name+'\n'+await readFile('node_modules/'+name+'/LICENSE','utf8')));
await writeFile(out+'/credits.txt',(await readFile('levelup-lab/credits.txt','utf8'))+'\n'+notices.join('\n'));
