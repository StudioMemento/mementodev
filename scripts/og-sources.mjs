// Lists the source picture of every sharing image (1200×630 JPEG, see og-images.py).
// Run: node scripts/og-sources.mjs > .build/og-sources.json && python3 scripts/og-images.py
import { readFile, readdir } from 'node:fs/promises';
import { catalogue } from '../public/services/src/content.js';
import { media } from '../public/services/src/media.js';

const root = new URL('../', import.meta.url);
const current=JSON.parse(await readFile(new URL('templates/og-images.json', root),'utf8'));
const pages = {
  home: current.home,
  studio: '/start/assets/ingresso/vetrina-1535.webp',
  services: current.services,
  portfolio: current.portfolio,
  levelup: current.levelup,
  start: current.start,
  legal: '/levelup/assets/desktop/step-preventivo.webp',
};
const list = Object.entries(pages).map(([key, src]) => ({key, src}));
for (const item of [...catalogue.services, ...catalogue.bundles]) list.push({key: (item.kind === 'bundle' ? 'bundle:' : 'service:') + item.id, src: '/services/' + media(item.cover).src});
const dir = new URL('public/projects/dati/', root);
for (const name of (await readdir(dir)).filter(n => n.endsWith('.json')).sort()) {
  const project = JSON.parse(await readFile(new URL(name, dir), 'utf8'));
  // The largest landscape image of the gallery crops best to 1200×630.
  const best = [...project.gallery].sort((a, b) => (b.width / b.height >= 1.2) - (a.width / a.height >= 1.2) || b.width * b.height - a.width * a.height)[0];
  list.push({key: 'project:' + project.id, src: (project.shareArt ? project.vision.image || project.cover : project.gallery[project.sharingIndex] ?? best).src});
}
console.log(JSON.stringify(list, null, 1));
