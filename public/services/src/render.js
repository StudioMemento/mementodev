import { t, prefix, isEnglish } from '../../js/lang.mjs';
import { detailPanels } from '../../js/detail-panels.mjs';
import { catalogue } from './content.js';
import { media, serviceThumbnail } from './media.js';
import { chevronMark } from '../../js/interface-icons.mjs';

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
function cover(item, index) {
  const photo = image(media(item.cover), 'slide', {
    deferred: index !== 0, eager: index === 0, className: 'bundle-visual',
  });
  const content = `<div class="slide-caption"><h3 class="slide-title mm-type">${escape(item.title)}</h3>
    ${copyLines(item.caption,'slide-description')}</div>${cardChevron}`;
  const base = `/services/assets/bundles/${item.id}/slider`;
  return `<a id="percorso-${item.id}" href="${prefix}/services/bundle/${item.id}/" draggable="false" class="carousel-card showcase-card mm-tab bundle-board" data-slide="${index}" data-item="${item.id}" aria-label="${t('Scopri il bundle')} ${escape(item.title)}" aria-haspopup="dialog" aria-controls="service-detail" tabindex="${index === 0 ? 0 : -1}"><div class="mm-slide-face" style="--wide-light:url('${base}-wide.webp');--square-light:url('${base}-square.webp')">
    ${photo}<span class="caption-diffusion" aria-hidden="true"></span>${content}</div></a>`;
}
export function boards(items, id) {
  const type = 'Bundle';
  const arrow = (step, side, label) => `<button class="rail-arrow" type="button" data-step="${step}" data-no-swipe aria-controls="${id}" aria-label="${type} ${label}" hidden>${chevronMark(side, 'rail-chevron')}</button>`;
  return `<div class="carousel-stage">${items.map(cover).join('')}</div>` +
    arrow(-1, 'left', t('precedente')) + arrow(1, 'right', t('successivo'));
}
function chapter(id, lines) {
  const title=lines.map(line=>`<span>${escape(line)}</span>`).join(' ');
  return `<div class="category-heading"><h2 id="${id}" class="mm-chapter mm-type" data-fit><span class="chapter-phrase">${title}</span></h2></div>`;
}
// Keep the six public LevelUP fragments and older links valid on the
// existing tiles. This also lets native fragment navigation work before JS.
const domainStarts = new Map(catalogue.categories.map(({id, services}) => [services[0],id]));
function serviceTile(item, wide = false) {
  const domain = domainStarts.get(item.id);
  const photo = wide ? media(item.cover) : serviceThumbnail(item.thumbnail || item.id);
  return `<a${domain ? ' id="'+domain+'"' : ''} href="${prefix}/services/servizio/${item.id}/" class="service-card mm-tab${wide ? ' service-card-wide' : ''}" data-service="${item.id}" aria-label="${t('Scopri')} ${escape(item.title)}" aria-haspopup="dialog" aria-controls="service-detail">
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
  const second=outputs.components ?
    `<ul class="answer-list bundle-includes" aria-label="${t('Servizi compresi')}">${outputs.components.map(({id})=>`<li>${escape(getItem(id).title)}</li>`).join('')}</ul>`
      + (outputs.scope ? `<p class="bundle-scope">${escape(outputs.scope)}</p>` : '') :
    `<ul class="answer-list">${outputs.list.map(line=>`<li>${escape(line)}</li>`).join('')}</ul>`;
  const href = escape(catalogue.config.startUrl + '?servizio=' + encodeURIComponent(item.title));
  return detailPanels([
    {question:t('Cosa facciamo?'), media:detailArt(result.image || item.cover,true), content:first},
    {question:t('Cosa ottieni?'), media:detailArt(outputs.image || item.cover), content:second},
    {question:'Ready to start?', media:detailArt(start.image || item.cover), content:copyLines(start.copy,'answer-lines')},
  ],href);
}
