import { t, prefix, isEnglish } from '../../js/lang.mjs';
import { detailPanels } from '../../js/detail-panels.mjs';
import { catalogue } from './content.js';
import { media, serviceThumbnail } from './media.js';
import { chevronMark,sharpChevron } from '../../js/interface-icons.mjs';

const items = new Map([...catalogue.services, ...catalogue.bundles].map((item) => [item.id, item]));
export const getItem = (id) => items.get(id);
export const escape = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
const cardChevron = chevronMark('diagonal', 'open-chevron');
const sizes = {
  grid: '(max-width:767px) 39vw, (max-width:1023px) 35vw, (max-width:1279px) 17vw, (min-width:1600px) and (min-aspect-ratio:21/10) 10vw, 15vw',
  wide: '(max-width:767px) 80vw, (max-width:1023px) 70vw, (max-width:1279px) 35vw, (min-width:1600px) and (min-aspect-ratio:21/10) 20vw, 30vw',
  slide:
    '(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw',
  detail:
    '(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw',
  thumbnail: '(max-width: 500px) 40px, 80px',
};
function image(photo, profile, { deferred = true, eager = false, className = '' } = {}) {
  const prefix = deferred ? 'data-' : '';
  return `<img class="${className}" ${profile === 'slide' ? `data-slider-art data-preview="${photo.preview}" ` : ''}${prefix}src="${photo.src}" ${prefix}srcset="${photo.srcset}" sizes="${sizes[profile]}" width="${photo.width}" height="${photo.height}" alt="" draggable="false" decoding="async" ${eager ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'}>`;
}
const copyLines = (lines, className) =>
  `<p class="${className}">${lines.map(line => `<span>${escape(line)}</span>`).join(' ')}</p>`;
export function dots(labels, attribute = 'data-dot') {
  return `<div class="carousel-dots">${labels.map((label, i) => `<button class="carousel-dot" ${attribute}="${i}" aria-label="${escape(label)}" aria-pressed="${i === 0}"><span></span></button>`).join('')}</div>`;
}
export function cover(item, index) {
  const bundle = item.kind === 'bundle';
  const photo = image(media(item.cover), 'slide', {
    deferred: !bundle || index !== 0,
    eager: bundle && index === 0,
    className: bundle ? 'bundle-visual' : 'slide-visual',
  });
  const titleTag = bundle ? 'h3' : 'span';
  const content = `<div class="slide-caption"><${titleTag} class="slide-title mm-type">${escape(item.title)}</${titleTag}>
    ${copyLines(item.caption,'slide-description')}</div>${cardChevron}`;
  const base = `/services/assets/${bundle ? 'bundles' : 'details'}/${item.id}/slider`;
  return `<a ${bundle ? `id="percorso-${item.id}"` : ''} href="${prefix}/services/${bundle ? 'bundle' : 'servizio'}/${item.id}/" draggable="false" class="carousel-card showcase-card mm-tab${bundle ? ' bundle-board' : ''}" data-slide="${index}" data-item="${item.id}" aria-label="${bundle ? t('Scopri il bundle') : t('Scopri')} ${escape(item.title)}" aria-haspopup="dialog" aria-controls="service-detail" tabindex="${index === 0 ? 0 : -1}"><div class="mm-slide-face" style="--wide-light:url('${base}-wide.webp');--square-light:url('${base}-square.webp')">
    ${photo}<span class="caption-diffusion" aria-hidden="true"></span>${content}</div></a>`;
}
export function boards(items, id) {
  const type = items[0]?.kind === 'bundle' ? 'Bundle' : t('Servizio');
  const arrow = (step, side, label) => `<button class="rail-arrow" type="button" data-step="${step}" data-no-swipe aria-controls="${id}" aria-label="${type} ${label}" hidden>${chevronMark(side, 'rail-chevron')}</button>`;
  return `<div class="carousel-stage">${items.map(cover).join('')}</div>` +
    arrow(-1, 'left', t('precedente')) + arrow(1, 'right', t('successivo'));
}
function chapter(id, lines) {
  const title=lines.map(line=>`<span>${escape(line)}</span>`).join(' ');
  return `<div class="category-heading"><h2 id="${id}" class="mm-chapter mm-type" data-fit><span class="chapter-phrase">${title}</span></h2></div>`;
}
const domainNames={ web:'Web design', '3d':'3D design', video:'Video', visual:'Visual', design:'Design', branding:'Branding' };
export function categories() {
  return catalogue.categories
    .map(
      (section) => {
        const id = 'carousel-' + section.id;
        const items = section.featured.map(getItem);
        return `<section id="${section.id}" class="category-section" aria-labelledby="heading-${section.id}">${chapter('heading-' + section.id, [domainNames[section.id] || section.label])}<div class="carousel service-carousel" id="${id}" role="region" aria-roledescription="${t('carosello')}" aria-label="${t('Servizi')} ${section.label}">${boards(items, id)}</div><div class="carousel-controls" id="controls-${section.id}" role="group" aria-label="${t('Servizi')} ${section.label}">${dots(items.map(item => item.title))}</div></section>`;
      },
    )
    .join('');
}
function serviceTile(item, wide = false) {
  const photo = wide ? media(item.cover) : serviceThumbnail(item.thumbnail || item.id);
  return `<a href="${prefix}/services/servizio/${item.id}/" class="service-card mm-tab${wide ? ' service-card-wide' : ''}" data-service="${item.id}" aria-label="${t('Scopri')} ${escape(item.title)}" aria-haspopup="dialog" aria-controls="service-detail">
    ${image(photo, wide ? 'wide' : 'grid', { deferred: false, className: 'service-visual' })}
    <span class="service-copy"><span class="service-title mm-type">${escape(item.title)}</span></span>
    ${cardChevron}</a>`;
}
export function grid(medium) {
  const matching = catalogue.categories
    .flatMap((s) => s.services)
    .map(getItem)
    .filter((item) => item.medium === medium);
  const label = medium === 'digital' ? t('Servizi digitali') : t('Servizi fisici');
  const tiles = matching.map(item => serviceTile(item)).join('') + serviceTile(getItem('custom-' + medium), true);
  const lines = isEnglish ? [medium === 'digital' ? 'Digital' : 'Physical', 'services']
    : ['Servizi', medium === 'digital' ? 'digitali' : 'fisici'];
  const html = `<section class="catalogue-group" aria-labelledby="group-${medium}">${chapter('group-' + medium, lines)}<div class="catalogue-page"><div class="service-grid">${tiles}</div></div></section>`;
  return { html, announcement: `${label}: ${matching.length + 1} ${t('servizi')}` };
}
function detailArt(art, first=false) {
  const photo = media(art);
  const wide = `/services/assets/${art}-wide`;
  const landscape = '(min-aspect-ratio:4/3)';
  const source = `<source media="${landscape}" srcset="${wide}-768.webp 768w, ${wide}-1536.webp 1536w" sizes="${sizes.detail}" width="1536" height="512">`;
  return `<picture class="answer-media">${source}${image(photo, 'detail', {deferred:false, eager:first, className:'answer-photo'})}</picture>`
    + `<picture class="answer-media" aria-hidden="true"><source media="${landscape}" srcset="${wide}-diffuse.webp" width="432" height="144"><img class="answer-diffusion" src="/services/assets/${art}-diffuse.webp" width="${photo.width}" height="${photo.height}" alt="" decoding="async" draggable="false"></picture>`;
}
export function detail(item) {
  const [result,outputs,start]=item.slides;
  const first=copyLines(result.copy,'answer-lines');
  const example=item.id==='b-online';
  const proof=example ? `<a class="bundle-case" href="${prefix}/portfolio/#progetto/via-roma"><span>${t('Scopri Via Roma')}</span>${sharpChevron('diagonal')}</a>` : '';
  const second=outputs.components ?
    `<ul class="answer-list bundle-includes" aria-label="${t('Servizi compresi')}">${outputs.components.map(({id})=>`<li>${escape(getItem(id).title)}</li>`).join('')}</ul>`
      + (proof || (outputs.scope ? `<p class="bundle-scope">${escape(outputs.scope)}</p>` : '')) :
    `<ul class="answer-list">${outputs.list.map(line=>`<li>${escape(line)}</li>`).join('')}</ul>`;
  const href = escape(catalogue.config.startUrl + '?servizio=' + encodeURIComponent(item.title) + '&ref=' + encodeURIComponent(item.id) + '#contatti');
  return detailPanels([
    {question:t('Cosa facciamo?'), media:detailArt(result.image || item.cover,true), content:first},
    {question:t('Cosa ottieni?'), media:example ? '<picture class="answer-media"><img class="answer-photo" src="/projects/assets/via-roma/intro.webp" srcset="/projects/assets/via-roma/intro-small.webp 680w, /projects/assets/via-roma/intro.webp 1600w" sizes="(max-width:767px) 80vw, 60vw" width="1600" height="900" alt="" decoding="async" draggable="false"></picture>' : detailArt(outputs.image || item.cover), content:second},
    {question:'Ready to start?', media:detailArt(example?'details/sito/ready-to-start':(start.image || item.cover)), content:copyLines(start.copy,'answer-lines')},
  ],href);
}
