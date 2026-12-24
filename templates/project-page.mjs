// One indexable page for every Portfolio project: the popup on /portfolio/ stays the
// interactive view, this page answers a direct visit, a shared link or a crawler.
import { projectLink } from '../public/js/enquiry.mjs';
import { catalogue } from '../public/services/src/content.js';
import { domains as DOMAIN_LABELS } from '../public/projects/catalogue.js';
import { isEnglish } from '../public/js/lang.mjs';
import { ORIGIN, ORG_ID, organization, breadcrumbs, webPage, jsonLd } from './structured-data.mjs';
import { servicePath } from './service-page.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const projectPath = project => '/portfolio/' + project.id + '/';

// Optional texts a project JSON can carry; the page shows the sections that exist.
const STORY = [['need','Obiettivo'], ['work','Il nostro lavoro'], ['delivered','Risultato']];

function description(project) {
  const domains = project.domains.map(d => DOMAIN_LABELS[d]).join(', ');
  const base = project.need || project.vision?.copy || '';
  let text = isEnglish
    ? `${project.title}: ${project.format.toLowerCase()} (${domains}) by Memento Design Studio, Maniago, Italy.`
    : `${project.title}: ${project.format.toLowerCase()} (${domains}) di Memento Design Studio, Maniago.`;
  if (base) text = base.replace(/\s+/g, ' ').trim() + ' ' + text;
  return text.length > 165 ? text.slice(0, 162).replace(/\s+\S*$/, '') + '…' : text;
}

export function projectPage(project, {navigation, footer, head, og}) {
  const url = ORIGIN + projectPath(project);
  const title = project.title + ' · Portfolio · Memento Design Studio';
  const summary = description(project);
  const domains = project.domains.map(d => DOMAIN_LABELS[d]);
  const kicker = [project.format, ...domains].join(' · ');
  const gallery = project.gallery.map((image, index) => {
    const srcset = image.small ? ` srcset="${escape(image.small)} ${image.smallWidth}w, ${escape(image.src)} ${image.width}w" sizes="(max-width:767px) 100vw, 50vw"` : '';
    return `<figure class="project-page-shot${image.width > image.height * 1.2 ? ' wide' : ''}"><img src="${escape(image.src)}"${srcset} width="${image.width}" height="${image.height}" alt="${escape(image.alt || project.title)}" ${index ? 'loading="lazy" ' : 'fetchpriority="high" '}decoding="async"></figure>`;
  }).join('');
  const links = project.players.filter(player => player.url).map(player => {
    const external = /^https?:/.test(player.url) && !player.url.startsWith(ORIGIN);
    return `<li><a class="service-page-link mm-tab" href="${escape(player.url)}"${external ? ' target="_blank" rel="noopener"' : ''}><span class="service-page-link-title">${escape(player.label)}</span><span class="service-page-link-note">${escape(player.type === 'pdf' ? 'PDF' : external ? new URL(player.url).host : 'Memento')}</span></a></li>`;
  }).join('');
  // Prefer the actual deliverables on a case study. Other projects use their domains.
  const related = [...new Set(project.services || project.domains.flatMap(domain => (catalogue.categories.find(c => c.id === domain)?.services || []).slice(0, 2)))]
    .map(id => catalogue.services.find(s => s.id === id)).filter(Boolean).slice(0, 6);
  const story = STORY.filter(([key]) => project[key]).map(([key, label]) =>
    `<section class="project-page-story"><h2 class="service-page-subtitle mm-type">${label}</h2><p>${escape(project[key])}</p></section>`).join('');

  const trail = [['Portfolio', '/portfolio/'], [project.title, projectPath(project)]];
  const work = {
    '@type': 'CreativeWork', '@id': url + '#progetto', name: project.title, url,
    description: [project.need, project.vision?.copy, project.work].filter(Boolean).join(' ') || summary,
    genre: domains, inLanguage: isEnglish ? 'en' : 'it', image: og ? og.url : ORIGIN + project.cover.src,
    creator: {'@id': ORG_ID}, publisher: {'@id': ORG_ID},
    ...(project.players.some(p => /^https?:/.test(p.url || '')) ? {sameAs: project.players.filter(p => /^https?:/.test(p.url || '')).map(p => p.url)} : {}),
  };
  const structured = jsonLd(webPage({url, name: project.title, description: summary}), organization(), work, breadcrumbs(trail));

  return `<!doctype html><html lang="it" data-memento-native="portfolio" data-service-page><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#090909">
  <title>${escape(title)}</title><meta name="description" content="${escape(summary)}">
  <link rel="canonical" href="${url}"><meta property="og:type" content="article"><meta property="og:site_name" content="Memento Design Studio"><meta property="og:locale" content="it_IT">
  <meta property="og:title" content="${escape(project.title + ' · Memento')}"><meta property="og:description" content="${escape(summary)}"><meta property="og:url" content="${url}">
  ${head}
  <link rel="stylesheet" href="/services/styles.css"><link rel="stylesheet" href="/services/service-page.css"><link rel="stylesheet" href="/projects/project-page.css">
  ${structured}</head><body>${navigation}
  <main id="progetto" class="mm-service-page project-page">
    <nav class="service-page-crumbs" aria-label="Percorso"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/portfolio/">Portfolio</a><span aria-hidden="true">/</span><span aria-current="page">${escape(project.title)}</span></nav>
    <header class="service-page-head">
      <h1 class="service-page-title mm-type">${escape(project.title)}</h1>
      <p class="mm-eyebrow">${escape(kicker)}</p>
      ${project.vision?.copy ? `<p class="service-page-lead">${escape(project.vision.copy).replaceAll('\n','<br>')}</p>` : ''}
      <p class="project-page-actions"><a class="mm-button" href="/portfolio/#progetto/${escape(project.id)}">Esplora il progetto interattivo</a></p>
    </header>
    ${story}
    <section class="project-page-gallery" aria-label="Immagini del progetto">${gallery}</section>
    ${links ? `<section class="service-page-related"><h2 class="service-page-subtitle mm-type">Il progetto online</h2><ul class="service-page-list">${links}</ul></section>` : ''}
    ${related.length ? `<section class="service-page-related"><h2 class="service-page-subtitle mm-type">Servizi collegati</h2><ul class="service-page-list">${related.map(s => `<li><a class="service-page-link mm-tab" href="${servicePath(s)}"><span class="service-page-link-title">${escape(s.title)}</span></a></li>`).join('')}</ul></section>` : ''}
    <section class="service-page-related project-page-contact"><h2 class="service-page-subtitle mm-type">Hai un progetto simile?</h2><p><a class="mm-button" href="${projectLink(project.id,isEnglish)}">Scrivici per un preventivo</a></p></section>
    <p class="service-page-back"><a href="/portfolio/">Vedi tutto il Portfolio</a></p>
  </main>
  ${footer}
</body></html>`;
}
