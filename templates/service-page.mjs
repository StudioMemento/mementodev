// One indexable page for every service and bundle of the catalogue.
// The catalogue still opens the same content in its dialog; these pages answer
// a direct visit, a shared link or a crawler with complete HTML.
import { catalogue } from '../public/services/src/content.js';
import { detail, getItem } from '../public/services/src/render.js';
import { media } from '../public/services/src/media.js';
import { t, prefix } from '../public/js/lang.mjs';
import { sharingMeta, sharingImage } from './sharing.mjs';
import { ORIGIN, ORG_ID, organization, breadcrumbs, webPage, jsonLd } from './structured-data.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const CATEGORY_NAMES = {web:'Web design', '3d':'3D design', video:'Video', visual:'Fotografia', design:'Grafica', branding:'Branding'};

export const servicePath = item => '/services/' + (item.kind === 'bundle' ? 'bundle/' : 'servizio/') + item.id + '/';
const categoryOf = item => catalogue.categories.find(section => section.services.includes(item.id));
const bundlesWith = item => catalogue.bundles.filter(bundle => bundle.slides[1].components.some(c => c.id === item.id));
const sentence = text => {
  const clean = String(text).trim();
  return /[.!?…]$/.test(clean) ? clean : clean + '.';
};

export function serviceSummary(item) {
  const [result, outputs] = item.slides;
  const lead = result.copy.join(' ');
  const detailText = outputs.list ? t('Cosa ottieni: ') + outputs.list.join(', ').toLowerCase() : [...(outputs.copy || []), outputs.scope].filter(Boolean).join(' ');
  return {lead, detailText};
}

function metaDescription(item) {
  const {lead, detailText} = serviceSummary(item);
  let text = sentence(lead) + ' ' + sentence(detailText);
  const suffix = ' ' + t('Memento Design Studio, Maniago.');
  if ((text + suffix).length <= 165) text += suffix;
  if (text.length > 165) text = text.slice(0, 162).replace(/\s+\S*$/, '') + '…';
  return text;
}

const absoluteAssets = html => html.replace(/(["\s,])assets\//g, '$1/services/assets/');

function linkList(items, describe) {
  return '<ul class="service-page-list">' + items.map(other => `<li><a class="service-page-link mm-tab" href="${servicePath(other)}"><span class="service-page-link-title">${escape(other.title)}</span>${describe ? `<span class="service-page-link-note">${escape(describe(other))}</span>` : ''}</a></li>`).join('') + '</ul>';
}

export function servicePage(item, {navigation, footer}) {
  const bundle = item.kind === 'bundle';
  const url = ORIGIN + servicePath(item);
  const category = categoryOf(item);
  const categoryName = bundle ? 'Bundle' : (CATEGORY_NAMES[category?.id] || 'Servizio');
  const title = item.title + (bundle ? ' · Bundle' : '') + ' · Memento Design Studio';
  const description = metaDescription(item);
  const cover = media(item.cover);
  const image = sharingImage((bundle ? 'bundle:' : 'service:') + item.id);
  const {lead} = serviceSummary(item);
  const kicker = bundle ? 'Bundle · ' + item.includes : 'Servizio · ' + categoryName;

  // The dialog's close button becomes a link back to the catalogue.
  const panels = absoluteAssets(detail(item)).replace(
    /<button class="detail-close"[^>]*>([\s\S]*?)<\/button>/,
    `<a class="detail-close" href="/services/${bundle ? '#percorso-' + item.id : '#catalogo'}" aria-label="Torna al catalogo dei servizi">$1</a>`);

  const sections = [];
  if (bundle) {
    const components = item.slides[1].components;
    sections.push(`<section class="service-page-related" aria-labelledby="inclusi"><h2 id="inclusi" class="service-page-subtitle mm-type">I servizi inclusi</h2>${
      linkList(components.map(c => getItem(c.id)), other => components.find(c => c.id === other.id).role)}</section>`);
  } else {
    const inBundles = bundlesWith(item);
    if (inBundles.length) sections.push(`<section class="service-page-related" aria-labelledby="bundle"><h2 id="bundle" class="service-page-subtitle mm-type">Anche nei bundle</h2>${linkList(inBundles, other => other.includes)}</section>`);
    const siblings = (category?.services || []).filter(id => id !== item.id).map(getItem).filter(Boolean);
    if (siblings.length) sections.push(`<section class="service-page-related" aria-labelledby="correlati"><h2 id="correlati" class="service-page-subtitle mm-type">Altri servizi · ${escape(categoryName)}</h2>${linkList(siblings)}</section>`);
  }

  const trail = [['Servizi','/services/'], [item.title, servicePath(item)]];
  const service = {
    '@type': 'Service',
    '@id': url + '#servizio',
    name: item.title,
    description: [lead, serviceSummary(item).detailText].join(' '),
    serviceType: bundle ? item.includes : categoryName,
    url,
    image,
    provider: {'@id': ORG_ID},
    areaServed: [{'@type':'City', name:'Maniago'}, {'@type':'AdministrativeArea', name:'Friuli Venezia Giulia'}, {'@type':'Country', name:'Italia'}],
    ...(bundle ? {hasPart: item.slides[1].components.map(c => ({'@type':'Service', name:getItem(c.id).title, url:ORIGIN + servicePath(getItem(c.id))}))} : {}),
  };
  const structured = jsonLd(webPage({url, name:item.title, description}), organization(), service, breadcrumbs(trail));

  const head = `<!doctype html><html lang="it" data-memento-native="services" data-service-page><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#090909">
  <title>${escape(title)}</title><meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Memento Design Studio"><meta property="og:locale" content="it_IT">
  <meta property="og:title" content="${escape(item.title + ' · Memento')}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${url}">
  ${sharingMeta((bundle ? 'bundle:' : 'service:') + item.id, {title: item.title + ' · Memento', description, alt: item.title + ' · Memento Design Studio'})}
  <link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/InterVariable-61fb6b13d8.woff2">
  <link rel="stylesheet" href="/services/styles.css"><link rel="stylesheet" href="/detail-dialog.css"><link rel="stylesheet" href="/services/service-page.css">
  <script src="/js/document-input.js" defer></script><link rel="stylesheet" href="/site.css"><link rel="stylesheet" href="/visuals.css"><script type="module" src="/js/site.mjs"></script>
  ${structured}</head>`;

  const body = `<body>${navigation}
  <main id="servizio" class="mm-service-page">
    <nav class="service-page-crumbs" aria-label="Percorso"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/services/">Servizi</a><span aria-hidden="true">/</span><span aria-current="page">${escape(item.title)}</span></nav>
    <header class="service-page-head">
      <p class="mm-eyebrow">${escape(kicker)}</p>
      <h1 class="service-page-title mm-type">${escape(item.title)}</h1>
    </header>
    <div class="mm-detail-dialog service-page-detail"><div class="detail-stack">${panels}</div></div>
    ${sections.join('\n    ')}
    <p class="service-page-back"><a href="/services/#catalogo">Vedi tutti i servizi Memento</a></p>
  </main>
  ${footer}
</body></html>`;
  return head + body;
}
