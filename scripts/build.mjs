// Builds the Italian site, then its English twin under /en/, then checks both.
import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { writeDictionaries } from './i18n.mjs';

const root = new URL('../', import.meta.url);
const run = (script, lang) => execFileSync(process.execPath, [script], {cwd: root, stdio: 'inherit', env: {...process.env, MEMENTO_LANG: lang}});
// Retire only the superseded Start assets when upgrading an existing tree.
const retired = [
  ...['colloquio','idea','tempi'].flatMap(id=>[512,1080].map(width=>`faq/sketch-${id}-${width}.webp`)),
  'faq/sketch-materiale-512.webp', 'faq/sketch-materiale-1080.webp',
  'atlante/credits.txt','atlante/piazza-45.webp','atlante/terra-43.webp','atlante/via-lattea-43.webp',
  ...['maniago','pordenone','friuli','italia','europa'].map(id=>'atlante/'+id+'-42.webp')
];
for (const path of retired) await rm(new URL('public/start/assets/'+path,root), {force:true});
// Remove only retired DEF67 derivatives when applying the incremental archive.
const superseded = [
  'public/assets/og/project-memento-fashion-09046afbee.jpg',
  'public/projects/assets/memento-fashion/vision-50.webp',
  'public/projects/assets/memento-fashion/vision-50-small.webp',
  'public/assets/og/project-studio-velo-4951600252.jpg',
  'public/projects/assets/studio-velo/vision-50.webp',
  'public/projects/assets/studio-velo/vision-50-small.webp',
  'public/assets/og/project-hyperwatch-755346def5.jpg',
  'public/projects/assets/hyperwatch/vision-50.webp',
  'public/projects/assets/hyperwatch/vision-50-small.webp',
  'public/assets/og/project-hyperknife-concept-250c92853d.jpg',
  'public/projects/assets/hyperknife-concept/vision-50.webp',
  'public/projects/assets/hyperknife-concept/vision-50-small.webp',
  'public/assets/og/project-memento-brochure-180f519d6f.jpg',
  'public/projects/assets/memento-brochure/vision-50.webp',
  'public/projects/assets/memento-brochure/vision-50-small.webp',
  'public/assets/og/project-cardoheaven-c05b48046e.jpg',
];
for (const path of superseded) await rm(new URL(path,root), {force:true});
// DEF72 incremental upgrade. Only the six removed service decks used these
// light maps. Keep the bundle maps and the artwork in the two catalogues.
const retiredDecks = ["app-dedicata", "branding", "brochure", "catalogo", "configuratore", "ecommerce", "esperienza-digitale", "espositori", "foto-emozionali", "foto-food", "foto-prodotti", "foto-spazi", "grafica-spazi", "grafiche-pubblicitarie", "guida-brand", "insegne", "landing", "logo-animato", "menu-digitale", "menu-listini", "merchandising", "modello-3d", "motion", "presentazione", "realta-aumentata", "render-animazione", "scatole", "showroom", "sito", "teaser", "template-social", "trailer", "vetrina", "video-aziendali", "video-esplicativi", "video-lancio", "video-social"];
for (const id of retiredDecks) for (const aspect of ['square','wide'])
  await rm(new URL(`public/services/assets/details/${id}/slider-${aspect}.webp`, root), {force:true});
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
