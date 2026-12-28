// Copies public/ to dist/ and gives every script and stylesheet a name that
// carries a hash of its content (site.3f2a91c0de.mjs), so Vercel can cache
// them for a year: a new build changes the name, never the file behind it.
//
// A file's hash covers its own source and the sources of everything it pulls
// in, directly or not, so a change deep in the import graph renames every file
// above it. Vite chunks are renamed too: some were edited after bundling.
import { cp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { posix } from 'node:path';
import { transform } from 'esbuild';

const CODE = /\.(?:m?js|css)$/;
// Quoted strings that could name a script or stylesheet.
const QUOTED = /(["'`])([^"'`\s<>()$]*?\.(?:m?js|css))(\1)/g;

async function listFiles(root, directory = '') {
  const result = [];
  for (const entry of await readdir(new URL(directory || '.', root), {withFileTypes: true})) {
    const path = posix.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await listFiles(root, path + '/'));
    else result.push(path);
  }
  return result;
}

// The file a reference points to, or null. `from` is the directory the
// reference is resolved against ('' is the site root).
function target(raw, from, files, bare) {
  if (/^[a-z]+:|^\/\//i.test(raw)) return null;
  let path;
  if (raw.startsWith('/')) path = raw.slice(1);
  else if (raw.startsWith('./') || raw.startsWith('../') || bare) path = posix.normalize(posix.join(from, raw));
  else return null;
  return files.has(path) ? path : null;
}

function reference(raw, path) {
  // Keep the reference style: absolute stays absolute, relative stays relative.
  if (raw.startsWith('/')) return '/' + path;
  const name = posix.basename(path);
  return raw.slice(0, raw.length - posix.basename(raw).length) + name;
}

export async function fingerprint(publicDir, distDir) {
  await rm(distDir, {recursive: true, force: true});
  await cp(publicDir, distDir, {recursive: true});
  // The unbundled LevelUp modules remain in the project for editing.
  await rm(new URL('levelup/src/',distDir),{recursive:true,force:true});
  // Embed the deterministic tile in the cached, render-blocking stylesheet.
  // No SVG revalidation (or second paint) on document changes. The unbundled
  // public/ stylesheet keeps its working relative asset for local tooling.
  const tileURL=new URL('navigation/glyph-field.svg',distDir);
  const tile=(await readFile(tileURL)).toString('base64');
  await rm(tileURL);
  const all = await listFiles(distDir);
  const code = all.filter(file => CODE.test(file));
  const files = new Set(code);
  const source = new Map();
  for (const file of code) source.set(file, await readFile(new URL(file, distDir), 'utf8'));

  source.set('visuals.css',source.get('visuals.css').replace('/navigation/glyph-field.svg','data:image/svg+xml;base64,'+tile));

  // @custom-media (site.css) is not understood by browsers yet: expand it.
  const customMedia = new Map();
  for (const file of code.filter(name => name.endsWith('.css')))
    for (const [, name, query] of source.get(file).matchAll(/@custom-media\s+(--[\w-]+)\s+([^;]+);/g)) customMedia.set(name, query.trim());
  const expandMedia = text => text
    .replace(/@custom-media\s+--[\w-]+\s+[^;]+;\n?/g, '')
    .replace(/@media([^{]+)\{/g, (whole, prelude) => '@media' + prelude.replace(/\((--[\w-]+)\)/g, (m, name) => {
      if (!customMedia.has(name)) throw Error(`@custom-media ${name} non definito`);
      return customMedia.get(name);
    }) + '{');

  // Hash the expanded CSS actually delivered, including shared breakpoints.
  for(const file of code.filter(name=>name.endsWith('.css'))){
    const sheet=expandMedia(source.get(file));
    const options=file==='levelup/lab.css' ? {minify:true,target:'es2020'} :
      {minifyWhitespace:true,legalComments:'inline',target:'esnext'};
    const result=await transform(sheet,{loader:'css',sourcefile:file,...options});
    if(result.warnings.length)console.warn(file,result.warnings.map(w=>w.text).join(', '));
    source.set(file,result.code);
  }

  // References between code files.
  const edges = new Map();
  const refsIn = (text, from, bare) => {
    const found = [];
    for (const match of text.matchAll(QUOTED)) {
      const path = target(match[2], from, files, bare);
      if (path) found.push(path);
    }
    for (const [, raw] of text.matchAll(/@import\s+(?:url\()?["']?([^"')\s;]+\.css)/g)) {
      const path = target(raw, from, files, true);
      if (path) found.push(path);
    }
    return found;
  };
  for (const file of code) edges.set(file, new Set(refsIn(source.get(file), posix.dirname(file) === '.' ? '' : posix.dirname(file), true)));

  const own = new Map(code.map(file => [file, createHash('sha256').update(source.get(file)).digest('hex')]));
  const renamed = new Map();
  for (const file of code) {
    const closure = new Set();
    const stack = [file];
    while (stack.length) {
      const next = stack.pop();
      if (closure.has(next)) continue;
      closure.add(next);
      stack.push(...edges.get(next));
    }
    const hash = createHash('sha256');
    for (const member of [...closure].sort()) hash.update(member + '\0' + own.get(member) + '\0');
    const ext = posix.extname(file);
    renamed.set(file, file.slice(0, -ext.length) + '.' + hash.digest('hex').slice(0, 10) + ext);
  }

  const rewrite = (text, from, bare) => text
    .replace(QUOTED, (whole, quote, raw) => {
      const path = target(raw, from, files, bare);
      return path && renamed.has(path) ? quote + reference(raw, renamed.get(path)) + quote : whole;
    })
    .replace(/(@import\s+(?:url\()?["']?)([^"')\s;]+\.css)/g, (whole, lead, raw) => {
      const path = target(raw, from, files, true);
      return path && renamed.has(path) ? lead + reference(raw, renamed.get(path)) : whole;
    });

  for (const file of code) {
    const dir = posix.dirname(file) === '.' ? '' : posix.dirname(file);
    let text = rewrite(source.get(file), dir, true);
    const out = renamed.get(file) || file;
    await writeFile(new URL(out, distDir), text);
    if (out !== file) await rm(new URL(file, distDir));
  }
  // Pages: relative addresses follow <base href>, as in the browser.
  for (const file of all.filter(name => name.endsWith('.html'))) {
    const text = await readFile(new URL(file, distDir), 'utf8');
    const base = text.match(/<base href="\/([^"]*)"/)?.[1];
    const dir = base !== undefined ? base.replace(/\/$/, '') : (posix.dirname(file) === '.' ? '' : posix.dirname(file));
    const next = rewrite(text, dir, true);
    if (next !== text) await writeFile(new URL(file, distDir), next);
  }
  return renamed;
}

// Run on its own: node scripts/fingerprint.mjs
if (import.meta.url === new URL(process.argv[1], 'file:').href) {
  const root = new URL('../', import.meta.url);
  const renamed = await fingerprint(new URL('public/', root), new URL('dist/', root));
  console.log(`${renamed.size} script e fogli di stile rinominati con hash in dist/.`);
}
