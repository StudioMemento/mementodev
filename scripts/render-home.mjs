// The deployment serves pre-rendered artwork. This optional export needs Inkscape and ImageMagick 7.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const fromRoot = path => fileURLToPath(new URL('../' + path, import.meta.url));
const masters = fromRoot('sources/home');
const output = fromRoot('public/assets/home-r55');
const scratch = mkdtempSync(join(tmpdir(), 'memento-art-'));
const run = (binary, args) => execFileSync(binary, args, {stdio:['ignore','ignore','pipe']});
mkdirSync(output, {recursive:true});

function render(svg, slug, size, light) {
  if (light) svg = svg.replace('</defs>', '</defs><style>#inquadratura,#scultura,#affioramento{display:none} #soggetto{mix-blend-mode:normal!important}</style>');
  const temp = join(scratch,'art.svg'), png = join(scratch,'art.png');
  writeFileSync(temp,svg);
  run('inkscape',[temp,'--export-area-page','--export-width='+size,'--export-filename='+png]);
  run('magick',[png,'-strip','-quality',light?'91':'92','-define','webp:method=6','-define','webp:use-sharp-yuv=true',join(output,slug+'.webp')]);
  if (!light && size===1760) {
    run('magick',[png,'-resize','768x384','-strip','-quality','90','-define','webp:method=6',join(output,slug+'-768.webp')]);
  }
}
try {
  copyFileSync(join(masters,'ossidiana.jpg'),join(scratch,'ossidiana.jpg'));
  for (const name of readdirSync(masters).filter(f=>f.endsWith('.svg')).sort()) {
    const slug = name.slice(0,-4), wide = readFileSync(join(masters,name),'utf8');
    const portrait = wide.replace('width="1760" height="880" viewBox="0 0 600 300"','width="768" height="960" viewBox="0 0 240 300"')
      .replace(/<g\b[^>]*\bdata-portrait-transform="([^"]+)"[^>]*>/g, (tag, transform) => tag.replace(/\btransform="[^"]*"/, 'transform="'+transform+'"'));
    render(wide,slug,1760,false);
    render(portrait,slug+'-portrait',768,false);
    render(wide,slug+'-light',880,true);
    render(portrait,slug+'-portrait-light',480,true);
  }
} finally {
  rmSync(scratch,{recursive:true,force:true});
}
