// After both languages are built: sitemap with hreflang pairs, robots.txt and the
// check of every file the pages reference.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { checkAssets } from './check-assets.mjs';
import { fingerprint } from './fingerprint.mjs';
import { toLang } from '../public/js/lang.mjs';

const root = new URL('../', import.meta.url);
const readJSON = async file => JSON.parse(await readFile(new URL(file, root), 'utf8'));
const site = await readJSON('templates/site.json');
const ORIGIN = site.origin;
const it = await readJSON('.build/routes-it.json');
const en = await readJSON('.build/routes-en.json');

// Indexable pages: those with a canonical address and without noindex.
async function canonicalOf(file) {
  const html = await readFile(new URL('public/' + file, root), 'utf8');
  if (/<meta name="robots" content="noindex">/.test(html)) return null;
  return html.match(/<link rel="canonical" href="([^"]+)">/)?.[1] || null;
}
const pages = [];
for (const file of it.routes) {
  const url = await canonicalOf(file);
  if (url) pages.push(url.slice(ORIGIN.length));
}
const lastmod = new Date().toISOString().slice(0, 10);
const entry = (path, alt) => `<url><loc>${ORIGIN + path}</loc><lastmod>${lastmod}</lastmod>`
  + `<xhtml:link rel="alternate" hreflang="it" href="${ORIGIN + alt.it}"/>`
  + `<xhtml:link rel="alternate" hreflang="en" href="${ORIGIN + alt.en}"/>`
  + `<xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN + alt.it}"/></url>`;
const urls = pages.flatMap(path => {
  const alt = {it: path, en: toLang(path, 'en')};
  return [entry(alt.it, alt), entry(alt.en, alt)];
});
await writeFile(new URL('public/sitemap.xml', root), '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
  + urls.join('\n') + '\n</urlset>\n');
await writeFile(new URL('public/robots.txt', root), 'User-agent: *\nAllow: /\nSitemap: ' + ORIGIN + '/sitemap.xml\n');

const projectDir = 'public/projects/dati/';
const portfolio = await Promise.all((await readdir(new URL(projectDir, root))).filter(name => name.endsWith('.json')).map(name => readJSON(projectDir + name)));
const routes = new Set(['robots.txt', 'sitemap.xml', ...it.routes, ...en.routes]);
// What Vercel publishes: a copy of public/ with hashed script and style names.
const renamed = await fingerprint(new URL('public/', root), new URL('dist/', root));
// Reserve space for every interactive section before any other file loads.
// Use the CSS after expanding the project's custom media conditions.
{
  const {transform}=await import('esbuild');
  const {shellStyles}=await import('./levelup-shell.mjs');
  const name=renamed.get('levelup/lab.css');
  const sheet=new URL('dist/'+name,root);
  const css=(await transform(await readFile(sheet,'utf8'),{loader:'css',minify:true,target:'es2020'})).code;
  const {shell,controls}=shellStyles(css);
  if(!shell.includes('#benefits') || !shell.includes('.lu-stage') || shell.length>38000) throw Error('LevelUp shell budget');
  for (const text of [shell,controls]) {
    const {warnings}=await transform(text,{loader:'css',logLevel:'silent'});
    if(warnings.length)throw Error('Invalid LevelUp CSS: '+warnings[0].text);
  }
  await writeFile(sheet,controls);
  const stages=['shorts','modello','campagna','montaggio','packaging','merch','layout','menu-food'];
  for(const locale of ['','en/']){
    const file=new URL('dist/'+locale+'levelup/index.html',root);
    const html=await readFile(file,'utf8');
    const link='<link rel="stylesheet" href="/'+name+'">';
    if(!html.includes(link)||!css.includes('.lu-stage'))throw Error('Missing LevelUp stylesheet');
    const headings=[...html.matchAll(/<h2 [^>]*class="[^"]*chapter-title[^"]*"[^>]*>([\s\S]+?)<\/h2>/g)];
    if(headings.length!==10||headings.some(([,title])=>!/[?!]$/.test(title.replace(/<[^>]+>/g,'').trim())))
      throw Error('LevelUp titles must end in ? or ! in '+file);
    if(!html.includes('Ready to start?')||!html.includes('class="mm-blur mm-blur-top"')||!html.includes('class="mm-blur mm-blur-bottom"'))
      throw Error('Incomplete LevelUp navigation in '+file);
    const labs=[...html.matchAll(/<div class="lu-stage" data-lab="([^"]+)"><\/div>/g)].map(m=>m[1]);
    if(labs.join()!==stages.join()||html.includes('/levelup/assets/stills/'))
      throw Error('LevelUp requires eight correctly ordered live stages in '+file);
    await writeFile(file,html.replace(link,()=>'<style id="lu-studio">'+shell+'</style>'));
  }

}
const fileCount = await checkAssets(new URL('dist/', root), routes, ORIGIN, portfolio, renamed);
// Every inline script must be allowed by the script-src in vercel.json, or the
// browser refuses it on the live site.
{
  const vercel = await readJSON('vercel.json');
  const policy = vercel.headers.flatMap(rule => rule.headers).filter(h => h.key === 'Content-Security-Policy').map(h => h.value).join(' ');
  const pages = [...routes].filter(file => file.endsWith('.html'));
  const unknown = new Set();
  for (const file of pages) {
    const html = await readFile(new URL('dist/' + file, root), 'utf8');
    for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\ssrc=|ld\+json/.test(attrs)) continue;
      const hash = `'sha256-${createHash('sha256').update(body).digest('base64')}'`;
      if (!policy.includes(hash)) unknown.add(hash);
    }
  }
  if (unknown.size) throw Error('Script inline non ammessi dalla Content-Security-Policy. Aggiungi a script-src in vercel.json:\n' + [...unknown].join('\n'));
}
const revision = (await readJSON('package.json')).version.split('.')[0];
console.log(`Memento DEF62 + Seta XX · R${revision} · ${pages.length} pagine indicizzabili per lingua (IT + EN) · ${fileCount} file pubblici verificati · ${renamed.size} script e CSS con hash in dist/.`);
const missing = [...new Set([...en.missing])];
if (missing.length) console.log(`Testi senza traduzione nelle pagine inglesi (${missing.length}). Aggiungili a i18n/en/pages.json:\n` + missing.slice(0, 40).map(s => '  · ' + s).join('\n') + (missing.length > 40 ? '\n  …' : ''));
