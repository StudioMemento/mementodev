import { projectName, modulesFor } from './catalogue.js';
import { escapeHTML, photo, imageData } from './media.js';

import { icon } from '../js/interface-icons.mjs';

export { escapeHTML, icon };
const unique = items => {
  const seen = new Set();
  return items.filter(item => item?.type === 'image' && item.src && !seen.has(item.src) && seen.add(item.src));
};

/**
 * Gallery of a case study: `gallery` when the project declares it; otherwise the images of its modules (renders,
 * sketches, prints…), and the overview when the modules hold fewer than five. The cover already opens the page in
 * the selector, so it is not repeated first.
 */
export function galleryFor(project) {
  if (Array.isArray(project.gallery)) return unique(project.gallery);
  const modules = unique(modulesFor(project).flatMap(module => module.items));
  return modules.length >= 5 ? modules : unique([...modules, ...(project.overview || []), { type: 'image', src: project.galleryCover || project.cover, alt: project.title }]);
}

const KIND = { web: 'Sito web', model: 'Modello 3D', pdf: 'PDF' };
const START = { web: 'Avvia l’esperienza', model: 'Esplora il modello', pdf: 'Sfoglia il PDF' };

export function experienceFor(project) {
  const x = project.experience;
  if (!x || !KIND[x.type] || !(x.url || x.embed || x.src)) return null;
  const poster = x.poster || project.cover;
  const link = x.url || x.embed || x.src;
  const ratio = x.ratio ? Number(String(x.ratio).split('/').reduce((a, b) => a / b)) : null;
  return { ...x, poster, link, ratio: Number.isFinite(ratio) && ratio > 0 ? ratio : null, kind: KIND[x.type], start: START[x.type], name: x.title || projectName(project) };
}

function galleryMarkup(project, items) {
  if (!items.length) return '';
  const name = escapeHTML(projectName(project));
  const slides = items.map((item, index) => {
    const data = imageData(item.src);
    const preview = data?.variants?.[0]?.src || item.src;
    const full = photo(item.src, {alt:item.alt || projectName(project), role:'gallery', className:'gallery-photo', lazy:true, preview});
    const ratio = data ? data.width / data.height : 16/9;
    const narrow = ratio < 16/9;
    const echoes = Math.abs(ratio - 16/9) < .005 ? '' : ['first','last'].map(side =>
      `<img class="gallery-echo echo-${side}" data-src="${escapeHTML(preview)}" alt="" aria-hidden="true" loading="lazy">`).join('');
    const w = Math.min(1,ratio/(16/9))*100, h = Math.min(1,(16/9)/ratio)*100;
    return `<button type="button" class="gallery-slide mm-tab" aria-label="Immagine ${index+1} di ${items.length}" data-photo="${index}">
      <span class="mm-slide-face cut-frame"><span class="gallery-fit" data-reflect="${narrow?'x':'y'}" style="width:${w}%;height:${h}%">${echoes}${full}</span></span></button>`;
  }).join('');
  const dots = items.length > 1 ? '<div class="gallery-dots" role="group" aria-label="Scegli un’immagine">' +
    Array.from({length:Math.min(7,items.length)}, (_, i) => `<button type="button" data-dot="${i}" aria-pressed="${i===0}" aria-label="Immagine ${i+1} di ${items.length}"></button>`).join('') + '</div>' : '';
  return `<section id="project-gallery" class="project-gallery" aria-label="Immagini di ${name}">
    <div class="gallery-carousel" role="region" aria-roledescription="carosello" aria-label="Immagini del progetto">
      <div class="carousel-stage">${slides}</div></div>${dots}</section>`;
}

function experienceMarkup(project) {
  const x = experienceFor(project);
  if (!x) return '';
  const ratio = x.ratio ? ` style="--exp-ratio:${x.ratio.toFixed(4)}"` : '';
  return `<section class="experience-section content-width" id="project-experience" aria-label="Player di ${escapeHTML(x.name)}">
    <div class="experience-tools">
      <button class="experience-tool" type="button" data-action="experience-expand" aria-label="Espandi ${escapeHTML(x.name)}" title="Espandi">${icon('expand')}</button>
      <a class="experience-tool" href="${escapeHTML(x.link)}" target="_blank" rel="noopener noreferrer" aria-label="Apri ${escapeHTML(x.name)} in una nuova scheda" title="Apri in una nuova scheda">${icon('link')}</a>
    </div>
    <dialog class="experience-dialog" role="group" aria-label="${escapeHTML(x.name)}"><div class="board experience-board cut-frame mm-tab" data-type="${x.type}"${ratio} aria-label="${escapeHTML(x.name)} — ${escapeHTML(x.kind)}" role="group">
      <div class="experience-poster">${photo(x.poster, { role:'poster', eager:true })}</div>
      <div class="experience-stage"></div>
      <button class="experience-start" type="button" data-action="experience-start"><span class="experience-play">${icon(({pdf:'book', model:'cube'})[x.type] || 'play')}</span><span class="experience-start-label">${escapeHTML(x.start)}</span></button>
      <p class="experience-status" role="status" hidden></p>
      <button class="experience-exit" type="button" data-action="experience-collapse" data-expanded-control hidden aria-label="Riduci esperienza">${icon('expand')}</button>
      <button class="project-close expanded-project-close" type="button" data-action="close-project" data-expanded-control hidden aria-label="Chiudi progetto">${icon('close')}</button>
    </div></dialog>
  </section>`;
}

function filmMarkup(project) {
  if (!project.filmLink) return '';
  const label = /(^|\.)youtu(?:be\.com|\.be)$/.test(new URL(project.filmLink).hostname) ? 'Guarda il film su YouTube' : 'Guarda il film';
  return `<a class="film-link content-width mm-tab" href="${escapeHTML(project.filmLink)}" target="_blank" rel="noopener noreferrer">${photo(project.hero || project.cover,{role:'poster',lazy:true})}<span>${label} ↗</span></a>`;
}

function visionMarkup(project, items) {
  if (!project.vision?.copy) return '';
  const image = project.vision.image || items.at(-1)?.src || project.cover;
  return `<section class="vision-section content-width cut-frame mm-tab" id="project-vision" aria-labelledby="vision-heading">
    ${photo(image, {role:'poster', className:'vision-image', lazy:true})}
    <div class="vision-body"><h3 id="vision-heading" class="gradient-text mm-type">VISION</h3>
    <p>${escapeHTML(project.vision.copy)}</p></div></section>`;
}

export function detailMarkup(project) {
  const items = galleryFor(project), name = escapeHTML(projectName(project));
  const heading = `<header class="project-heading content-width">
    <h2 id="selected-title" class="gradient-text mm-type" aria-label="${name}">${name}</h2></header>`;
  return heading + experienceMarkup(project) + filmMarkup(project) + galleryMarkup(project, items) + visionMarkup(project, items);
}
