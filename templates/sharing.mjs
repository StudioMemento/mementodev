// Sharing previews (Open Graph and X/Twitter) with the 1200×630 JPEGs made by scripts/og-images.py.
import { readFileSync } from 'node:fs';
import { ORIGIN } from './structured-data.mjs';

const images = JSON.parse(readFileSync(new URL('./og-images.json', import.meta.url), 'utf8'));
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

export function sharingImage(key) {
  const path = images[key];
  if (!path) throw Error('Immagine di condivisione mancante: ' + key + ' (node scripts/og-sources.mjs > .build/og-sources.json && python3 scripts/og-images.py)');
  return ORIGIN + path;
}

// Title and description repeat og:title/og:description for the clients that read only twitter:*.
export function sharingMeta(key, {title, description, alt}) {
  const image = sharingImage(key);
  return `<meta property="og:image" content="${escape(image)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(alt)}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(image)}"><meta name="twitter:image:alt" content="${escape(alt)}">`;
}
