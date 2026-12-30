import { domains } from './catalogue.js';
import { t, isEnglish, localPath } from '../js/lang.mjs';
import {escapeHTML, photo} from './media.js';
import {icon, chevronMark, playerMark} from '../js/interface-icons.mjs';

const labels = {
  web: [t('Avvia l’esperienza'),'web'], video: [t('Guarda il film'),'video'], reel: [t('Guarda il film'),'video'],
  model: [t('Esplora il modello'),'3d'], sketchfab: [t('Esplora il modello'),'3d'], pdf: [t('Sfoglia il documento'),'book']
};

export function playerMarkup(project, index = 0) {
  const media = project.players[index];
  if (!media) return '';
  const [start,mark] = labels[media.type];
  const poster = media.poster || project.gallery[media.posterIndex ?? 0];
  const name = escapeHTML(project.title + ' · ' + media.label);
  const paper = media.pages?.[0];
  // The reader places page one on its correct half before revealing it.
  const preview = paper ? '' : media.previews
    ? '<img class="mm-true-colour" alt="" draggable="false" decoding="async">'
    : photo(poster,{eager:!index,className:'mm-true-colour'+(poster.alpha?' art-alpha':'')});
  return `<div class="experience-tools">
    <a class="experience-tool" href="${escapeHTML(localPath(media.url))}" target="_blank" rel="noopener noreferrer" aria-label="${isEnglish ? `Open ${name} in a new tab` : `Apri ${name} in una nuova scheda`}" title="${t('Apri in una nuova scheda')}">${icon('link')}</a>
    <button class="experience-tool" type="button" data-action="experience-expand" aria-label="${t('Espandi')} ${name}" title="${t('Espandi')}">${icon('expand')}</button>
  </div>
  <dialog class="experience-dialog" role="group" aria-label="${name}">
    <div class="experience-board cut-frame mm-tab" data-type="${media.type}" ${paper ? `data-document="${media.single||paper.width/paper.height>1.3?'single':'spread'}"` : ''} aria-label="${name}" role="group">
      ${preview ? `<div class="experience-poster mm-preview" aria-hidden="true"><span class="mm-preview-photo">${preview}</span><span class="mm-preview-focus"></span></div>` : ''}
      <div class="experience-stage"></div>
      <button class="experience-start" type="button" data-action="experience-start" aria-label="${escapeHTML(start)} · ${name}"><span class="experience-play">${playerMark(mark)}</span></button>
      <p class="experience-status" role="status" hidden></p>
      <button class="experience-exit" type="button" data-action="experience-collapse" data-expanded-control hidden aria-label="${t('Riduci player')}">${icon('collapse')}</button>
      <button class="project-close expanded-project-close" type="button" data-action="close-project" data-expanded-control hidden aria-label="${t('Chiudi progetto')}">${icon('close')}</button>
    </div>
  </dialog>`;
}

// Compare with the real stage (including its viewport height cap).
// Cropping is symmetric. Keep the complete photo for larger differences.
export function coverFits(photoAspect, frameAspect) {
  return Math.min(photoAspect/frameAspect, frameAspect/photoAspect) >= .9 - 1e-6;
}
export function fitGallery(strip) {
  const stage = strip.querySelector('.carousel-stage');
  const aspect = stage.clientWidth / stage.clientHeight;
  if (!Number.isFinite(aspect) || !aspect) return;
  for (const slide of stage.children) {
    slide.toggleAttribute('data-fit-cover', coverFits(+slide.dataset.aspect, aspect));
  }
}

function galleryMarkup({gallery, title}) {
  const ratios = gallery.map(art => art.width / art.height);
  const square = ratios.filter(ratio => Math.abs(ratio - 1) <= .035).length > ratios.length / 2;
  const aspect = square ? 1 : ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length;
  const count = gallery.length;
  const slides = gallery.map((item,index) => {
    const fill = `<span class="gallery-fill" aria-hidden="true">${photo(item,{gallery:true,className:'gallery-fill-img mm-true-colour'})}</span>`;
    return `<button type="button" class="gallery-slide mm-tab" aria-label="${isEnglish ? `Image ${index+1} of ${count}` : `Immagine ${index+1} di ${count}`}" data-photo="${index}" data-aspect="${ratios[index]}"><span class="mm-slide-face cut-frame">${fill}${photo(item,{alt:item.alt,gallery:true,className:'gallery-photo mm-true-colour'+(item.alpha?' art-alpha':'')})}</span></button>`;
  }).join('');
  return `<section class="project-gallery" style="--gallery-aspect:${aspect.toFixed(5)}" aria-label="${t('Immagini di')} ${escapeHTML(title)}"><div class="gallery-carousel" role="region" aria-roledescription="${t('carosello')}" aria-label="${t('Immagini del progetto')}"><div class="carousel-stage">${slides}</div></div>${count>1?[[-1,'left',t('Immagine precedente')],[1,'right',t('Immagine successiva')]].map(([step,side,label])=>`<button class="gallery-arrow" type="button" data-step="${step}" data-no-swipe aria-label="${label}">${chevronMark(side,'gallery-chevron')}</button>`).join(''):''}<span class="mm-sr" data-gallery-status aria-live="polite" aria-atomic="true"></span></section>`;
}

export function detailMarkup(project) {
  const name = escapeHTML(project.title);
  const vision = project.vision;
  const visionImage = vision.image || (vision.useWideCover && project.cover?.wide) || project.gallery[vision.index];
  const art = vision.look
    ? `<div class="vision-look" aria-hidden="true">${[2,0,3].map(i=>photo(project.gallery[i],{className:'mm-true-colour'})).join('')}</div>`
    : photo(visionImage,{className:'vision-image mm-true-colour'});
  return `<header class="project-heading content-width">
    <h2 id="selected-title" class="mm-type" aria-label="${name}">${name}</h2>
    <p class="project-domains">${project.domains.map(key=>escapeHTML(domains[key])).join(' · ')}</p></header>
    ${project.players.map((media,i)=>`<section class="experience-section content-width" ${media.type==='reel'?'data-reel':''} aria-label="${t('Player di')} ${name} · ${escapeHTML(media.label)}">${playerMarkup(project,i)}</section>`).join('')}
    ${project.gallery.length>1 ? galleryMarkup(project) : ''}
    <section class="vision-section content-width cut-frame mm-tab" aria-labelledby="vision-heading">
      ${art}
      <div class="vision-mist" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="vision-body"><h3 id="vision-heading">VISION</h3><p>${vision.copy.split('\n').map(line=>`<span>${escapeHTML(line)}</span>`).join(' ')}</p></div>
    </section>`;
}
