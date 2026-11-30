import { readyCard } from '../../js/ready-card.mjs';
import { catalogue } from './content.js';
import { media } from './media.js';

const items = new Map([...catalogue.services, ...catalogue.bundles].map((item) => [item.id, item]));
export const getItem = (id) => items.get(id);
export const escape = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
export const icon = (name = 'caret-right') =>
  `<img class="chevron" src="assets/icons/${name}.svg" alt="" aria-hidden="true">`;
const sizes = {
  grid: '(max-width: 767px) 39vw, (max-width: 1023px) 23vw, (max-width: 1279px) 17vw, (min-width:1600px) and (min-aspect-ratio:21/10) 10vw, 15vw',
  slide:
    '(max-width: 500px) 320px, (max-width: 1023px) calc(100vw - 180px), (min-width: 1900px) 1342px, calc((100vw - 180px) * .78)',
  detail:
    '(max-width:767px) 80vw, (max-width:1279px) 70vw, (min-width:1600px) and (min-aspect-ratio:21/10) 40vw, 60vw',
  thumbnail: '(max-width: 500px) 40px, 80px',
};
function image(name, profile, { deferred = true, eager = false, className = '' } = {}) {
  const photo = media(name);
  const prefix = deferred ? 'data-' : '';
  return `<img class="${className}" ${prefix}src="${photo.src}" ${prefix}srcset="${photo.srcset}" sizes="${sizes[profile]}" width="${photo.width}" height="${photo.height}" alt="" draggable="false" decoding="async" ${eager ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'}>`;
}
const copyLines = (lines, className) =>
  `<p class="${className}">${lines.map(line => `<span>${escape(line)}</span>`).join(' ')}</p>`;
export const includes = (ids) =>
  `<ul class="bundle-services">${ids.map((id) => `<li>${escape(getItem(id).title)}</li>`).join('')}</ul>`;
export function dots(labels, attribute = 'data-dot') {
  return `<div class="carousel-dots">${labels.map((label, i) => `<button class="carousel-dot" ${attribute}="${i}" aria-label="${escape(label)}" aria-pressed="${i === 0}"><span></span></button>`).join('')}</div>`;
}
export function cover(item, index) {
  const bundle = item.kind === 'bundle';
  const photo = image(item.cover, 'slide', {
    deferred: !bundle || index !== 0,
    eager: bundle && index === 0,
    className: bundle ? 'bundle-visual' : 'slide-visual',
  });
  const titleTag = bundle ? 'h2' : 'span';
  const bundleInfo = bundle
    ? `<div class="bundle-meta"><span class="bundle-kicker">Bundle di servizi</span>${includes(item.covers)}</div>` : '';
  const content = `<div class="slide-caption">${bundleInfo}${copyLines(item.slides[0].copy,'slide-description')}
    <${titleTag} class="slide-title mm-type">${escape(item.title)}</${titleTag}></div>`;
  return `<a ${bundle ? `id="percorso-${item.id}"` : ''} href="#${bundle ? 'bundle' : 'servizio'}/${item.id}" draggable="false" class="carousel-card showcase-card mm-tab${bundle ? ' bundle-board' : ''}" data-slide="${index}" data-item="${item.id}" aria-label="Scopri ${bundle ? 'il bundle ' : ''}${escape(item.title)}${bundle ? ': ' + escape(item.includes) : ''}" tabindex="${index === 0 ? 0 : -1}"><div class="mm-slide-face">${photo}<span class="photo-caption-shade" aria-hidden="true"></span>${content}</div></a>`;
}
export function categories() {
  return catalogue.categories
    .map(
      (section) =>
        `<section id="${section.id}" class="category-section" style="--title-units:${section.titleUnits}" aria-labelledby="heading-${section.id}"><div class="category-heading"><h2 id="heading-${section.id}" class="spread-title mm-type" aria-label="${section.label}">${[...section.label].map((letter) => `<span aria-hidden="true">${letter === ' ' ? '&nbsp;' : escape(letter)}</span>`).join('')}</h2></div><div class="carousel service-carousel" id="carousel-${section.id}" role="region" aria-roledescription="carosello" aria-label="Servizi ${section.label}"><div class="carousel-stage">${section.featured.map((id, i) => cover(getItem(id), i)).join('')}</div></div><div class="carousel-controls" id="controls-${section.id}" role="group" aria-label="Servizi ${section.label}">${dots(section.featured.map((id) => getItem(id).title))}</div></section>`,
    )
    .join('');
}
export function grid(medium) {
  const matching = catalogue.categories
    .flatMap((s) => s.services)
    .map(getItem)
    .filter((item) => item.medium === medium);
  const label = medium === 'digital' ? 'Digitale' : 'Fisico';
  const html = `<section class="catalogue-group" aria-labelledby="group-${medium}"><h3 id="group-${medium}" class="sr-only">${label}</h3><div class="catalogue-page"><div class="service-grid">${matching.map((item) => `<a href="#servizio/${item.id}" class="service-card mm-tab" data-service="${item.id}" aria-label="Scopri ${escape(item.title)}">${image(item.cover, 'grid', { deferred: false, className: 'service-visual' })}<span class="service-copy"><span class="service-title mm-type">${escape(item.title)}</span></span><span class="service-action" aria-hidden="true"></span></a>`).join('')}</div></div></section>`;
  return { html, announcement: `${label}: ${matching.length} servizi` };
}
function components(slide) {
  return `<div class="bundle-components-content"><p class="sr-only">${escape(slide.intro)}</p><ul class="bundle-components">${slide.components
    .map(({ id, role }) => {
      const item = getItem(id);
      return `<li><a href="#servizio/${id}" class="component-row" data-component="${id}"><span class="component-thumbnail">${image(item.cover, 'thumbnail', {deferred:false})}</span><span class="component-copy"><strong class="mm-type">${escape(item.title)}</strong><span>${escape(role)}</span></span><span class="component-arrow" aria-hidden="true">${icon()}</span></a></li>`;
    })
    .join('')}</ul><p class="bundle-scope">${escape(slide.scope)}</p></div>`;
}
function answerCard(question, art, content, first=false) {
  return `<section class="answer-frame mm-tab"><div class="answer-face">
    ${image(art, 'detail', {deferred:false,eager:first,className:'answer-photo'})}
    <h2 class="detail-question mm-type">${question}</h2>
    <div class="answer-copy">${content}</div>
  </div></section>`;
}

export function detail(item) {
  const [result,outputs,start]=item.slides;
  const first=copyLines(result.copy,'answer-lines')+(result.includes ? includes(result.includes) : '');
  const second=outputs.components ? components(outputs) :
    `<ul class="answer-list">${outputs.list.map(line=>`<li>${escape(line)}</li>`).join('')}</ul>`;
  return answerCard('Cosa facciamo?', result.image || item.cover,first,true)+
    answerCard('Cosa ottieni?', outputs.image || item.cover,second)+
    readyCard({href:catalogue.config.startUrl,copy:start.copy,inDialog:true});
}
