import { benefits, serviceUrl } from './content.js';
export const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export const lines = items => items.map(text => `<span>${escape(text)}</span>`).join(' ');
// A phone of three device pixels per CSS pixel gets its photographs at about two: the slot is declared at two
// thirds of its width there (the heroes came at 1536 px, about 200 KB each, on every phone)
export const PHONE = '(max-width:767px) and (min-resolution:2.5dppx) ';
export const domainSizes = '(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw';
export function domainSources(asset) {
  const stem = asset.slice(0, -5);
  return `${stem}-640.webp 640w, ${stem}-1280.webp 1280w, ${asset} 1680w`;
}
export function image(item, eager = false) {
  const domain = !!item.domain;
  const src = item.asset;
  const srcset = domain ? domainSources(item.asset) : `${item.asset.replace('.webp','-640.webp')} 640w, ${item.asset} 1536w`;
  const sizes = domain ? domainSizes : '(max-width:767px) min(48vw, 198px), (max-width:1279px) max(184px, 22.4vw), (min-width:1600px) and (min-aspect-ratio:21/10) 12.8vw, 19.2vw';
  const prefix = eager ? '' : 'data-';
  const preview = item.asset.replace('.webp', '-640.webp');
  return `<img class="card-art" data-slider-art data-preview="${preview}" ${prefix}src="${src}" ${prefix}srcset="${srcset}" sizes="${sizes}" alt="${escape(item.alt || '')}" width="${domain ? 1680 : 1536}" height="${domain ? 720 : 1024}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" ${eager ? 'fetchpriority="high"' : ''} draggable="false">`;
}

export const benefitMarkup = () => benefits.map((item,i) => `
  <article class="showcase-card cut-frame mm-tab" data-slide="${i}" role="group" aria-roledescription="slide" aria-label="${i+1} di ${benefits.length}: ${escape(item.title.join(' '))}">
    <div class="mm-slide-face">${image(item,i===0)}<span class="mm-slide-blur" aria-hidden="true"></span><span class="benefit-domain mm-type">${escape(item.domain)}</span><div class="benefit-copy"><h2 class="gradient-text mm-type">${lines(item.title)}</h2><p>${escape(item.copy)}</p></div>
    <a class="domain-link" data-domain-link data-slide-control href="${serviceUrl(item)}" target="_top" aria-label="Esplora i servizi ${item.domain}"><svg viewBox="0 0 15 26" aria-hidden="true"><path d="m1.5 1.5 11.5 11.5L1.5 24.5"/></svg></a></div>
  </article>`).join('');
