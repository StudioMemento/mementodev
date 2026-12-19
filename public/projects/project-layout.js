import { domains } from './catalogue.js';
import { t, isEnglish, localPath } from '../js/lang.mjs';
import {escapeHTML, photo} from './media.js';
import {icon, chevronMark} from '../js/interface-icons.mjs';

const labels = {
  web: [t('Avvia l’esperienza'),'play'], video: [t('Guarda il film'),'play'],
  model: [t('Esplora il modello'),'cube'], sketchfab: [t('Esplora il modello'),'cube'], pdf: [t('Sfoglia il documento'),'book']
};

export function playerMarkup(project, index = 0) {
  const media = project.players[index];
  if (!media) return '';
  const [start,mark] = labels[media.type];
  const poster = media.poster || project.gallery[media.posterIndex ?? 0];
  const name = escapeHTML(project.title + ' · ' + media.label);
  const tabs = project.players.length > 1 ? `<div class="media-picker" role="group" aria-label="${t('Contenuti del progetto')}">${project.players.map((m,i) =>
    `<button type="button" data-player-index="${i}" aria-pressed="${i === index}">${escapeHTML(m.label)}</button>`).join('')}</div>` : '';
  return `<div class="experience-tools">${tabs}
    <a class="experience-tool" href="${escapeHTML(localPath(media.url))}" target="_blank" rel="noopener noreferrer" aria-label="${isEnglish ? `Open ${name} in a new tab` : `Apri ${name} in una nuova scheda`}" title="${t('Apri in una nuova scheda')}">${icon('link')}</a>
    <button class="experience-tool" type="button" data-action="experience-expand" aria-label="${t('Espandi')} ${name}" title="${t('Espandi')}">${icon('expand')}</button>
  </div>
  <dialog class="experience-dialog" role="group" aria-label="${name}">
    <div class="experience-board cut-frame mm-tab" data-type="${media.type}" aria-label="${name}" role="group">
      <div class="experience-poster"${media.focusX != null ? ` style="--poster-x:${Number(media.focusX)}%"` : ''}>${photo(poster,{eager:true,className:poster.alpha?'art-alpha':''})}</div>
      <div class="experience-stage"></div>
      <button class="experience-start" type="button" data-action="experience-start"><span class="experience-play">${icon(mark)}</span><span class="experience-start-label">${escapeHTML(media.actionLabel || start)}</span></button>
      <p class="experience-status" role="status" hidden></p>
      <button class="experience-exit" type="button" data-action="experience-collapse" data-expanded-control hidden aria-label="${t('Riduci player')}">${icon('collapse')}</button>
      <button class="project-close expanded-project-close" type="button" data-action="close-project" data-expanded-control hidden aria-label="${t('Chiudi progetto')}">${icon('close')}</button>
    </div>
  </dialog>`;
}

function galleryMarkup({gallery, title}) {
  const ratios = gallery.map(art => art.width / art.height);
  const square = ratios.filter(ratio => Math.abs(ratio - 1) <= .035).length > ratios.length / 2;
  const aspect = square ? 1 : ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length;
  const count = gallery.length;
  const slides = gallery.map((item,index) => {
    const relative = ratios[index] / aspect;
    const fill = Math.abs(relative - 1) > .001 ? `<span class="gallery-fill" aria-hidden="true">${photo(item,{gallery:true,className:'gallery-fill-img'})}</span>` : '';
    return `<button type="button" class="gallery-slide mm-tab" aria-label="${isEnglish ? `Image ${index+1} of ${count}` : `Immagine ${index+1} di ${count}`}" data-photo="${index}" style="--art-width:${(Math.min(1,relative)*100).toFixed(3)}%;--art-height:${(Math.min(1,1/relative)*100).toFixed(3)}%"><span class="mm-slide-face cut-frame">${fill}${photo(item,{alt:item.alt,gallery:true,className:item.alpha?'gallery-photo art-alpha':'gallery-photo'})}</span></button>`;
  }).join('');
  return `<section class="project-gallery" style="--gallery-aspect:${aspect.toFixed(5)}" aria-label="${t('Immagini di')} ${escapeHTML(title)}"><div class="gallery-carousel" role="region" aria-roledescription="${t('carosello')}" aria-label="${t('Immagini del progetto')}"><div class="carousel-stage">${slides}</div></div>${count>1?[[-1,'left',t('Immagine precedente')],[1,'right',t('Immagine successiva')]].map(([step,side,label])=>`<button class="gallery-arrow" type="button" data-step="${step}" data-no-swipe aria-label="${label}">${chevronMark(side,'gallery-chevron')}</button>`).join(''):''}<span class="mm-sr" data-gallery-status aria-live="polite" aria-atomic="true"></span></section>`;
}

export function detailMarkup(project) {
  const name = escapeHTML(project.title);
  const vision = project.vision;
  const visionImage = (vision.useWideCover && project.cover?.wide) || project.gallery[vision.index];
  return `<header class="project-heading content-width">
    <h2 id="selected-title" class="mm-type" aria-label="${name}">${name}</h2>
    <p class="project-domains">${project.domains.map(key=>escapeHTML(domains[key])).join(' · ')}</p></header>
    ${project.players.length ? `<section class="experience-section content-width" aria-label="${t('Player di')} ${name}">${playerMarkup(project)}</section>` : ''}
    ${galleryMarkup(project)}
    <section class="vision-section content-width cut-frame mm-tab" aria-labelledby="vision-heading">
      ${photo(visionImage,{className:visionImage.alpha?'vision-image art-alpha':'vision-image'})}
      <div class="vision-body"><h3 id="vision-heading" class="mm-type">VISION</h3><p>${escapeHTML(vision.copy).replaceAll('\n','<br>')}</p></div>
    </section>`;
}
