// Builds the Italian site, then its English twin under /en/, then checks both.
import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { writeDictionaries } from './i18n.mjs';

const root = new URL('../', import.meta.url);
const run = (script, lang) => execFileSync(process.execPath, [script], {cwd: root, stdio: 'inherit', env: {...process.env, MEMENTO_LANG: lang}});
// The DEF61 patch can be extracted over the original project. Retire only
// the old map plates and sketches that are no longer used on Start.
const retired = [
  'faq/sketch-materiale-512.webp', 'faq/sketch-materiale-1080.webp',
  'atlante/credits.txt','atlante/piazza-45.webp','atlante/terra-43.webp','atlante/via-lattea-43.webp',
  ...['maniago','pordenone','friuli','italia','europa'].map(id=>'atlante/'+id+'-42.webp')
];
for (const path of retired) await rm(new URL('public/start/assets/'+path,root), {force:true});
await import('./check-home.mjs');
await import('./check-start.mjs');
await import('./check-levelup.mjs');
await import('./measure-products.mjs');
await import('./check-studio.mjs');
await import('./check-portfolio.mjs');
await import('./dock-glass.mjs');
await writeDictionaries();
await import('./levelup-lab.mjs');
await rm(new URL('public/en/', root), {recursive: true, force: true});
run('scripts/build-site.mjs', 'it');
run('scripts/build-site.mjs', 'en');
run('scripts/finish.mjs', 'it');
for (const language of ['it','en']) run('scripts/check-funnel.mjs',language);
