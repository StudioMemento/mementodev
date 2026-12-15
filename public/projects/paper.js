import { t, isEnglish } from '../js/lang.mjs';
import {bindScrollCue} from '../js/scroll-cue.js';
import {icon} from '../js/interface-icons.mjs';

export function documentReader(media) {
  const reader = document.createElement('div');
  reader.className = 'paper-reader';
  reader.setAttribute('role','group');
  reader.setAttribute('aria-label', media.label);
  reader.innerHTML = `<div class="paper-stage"><div class="paper-viewport" id="project-pdf-page" tabindex="0" aria-label="${t('Pagina del documento')}"><div class="paper-sheet"><img alt="" decoding="async" draggable="false"></div></div>
    <div class="mm-scrollbar paper-scrollbar" data-paper-cue role="scrollbar" aria-label="${t('Scorri la pagina del documento')}" aria-controls="project-pdf-page" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0" hidden><span class="mm-scrollbar-thumb" aria-hidden="true"></span></div></div>
    <div class="paper-controls" role="group" aria-label="${t('Pagine del documento')}">
      <button type="button" data-prev aria-label="${t('Pagina precedente')}">${icon('left')}</button>
      <label><span class="sr-only">${t('Pagina')}</span><select aria-label="${t('Pagina')}"></select><span class="paper-total"></span></label>
      <button type="button" data-next aria-label="${t('Pagina successiva')}">${icon('right')}</button>
      <button type="button" data-zoom aria-label="${t('Ingrandisci la pagina')}" aria-pressed="false">＋</button>
    </div>`;
  const viewport = reader.querySelector('.paper-viewport');
  const controller = new AbortController();
  const measure = bindScrollCue(reader.querySelector('[data-paper-cue]'),{viewport,content:viewport.firstElementChild,signal:controller.signal});
  reader.dispose = () => controller.abort();
  const img = reader.querySelector('img');
  const select = reader.querySelector('select');
  const previous = reader.querySelector('[data-prev]'), next = reader.querySelector('[data-next]');
  const zoom = reader.querySelector('[data-zoom]');
  const count = media.pages.length;
  for (let i=0; i<count; i++) select.add(new Option(String(i+1), String(i)));
  reader.querySelector('.paper-total').textContent = ' / ' + count;
  let index = 0;
  function show(value) {
    index = Math.max(0, Math.min(count-1, value));
    img.alt = isEnglish ? `${media.label} · Page ${index+1} of ${count}` : `${media.label} · Pagina ${index+1} di ${count}`;
    const page = media.pages[index];
    img.width = page.width;
    img.height = page.height;
    const enlarged = reader.classList.contains('zoomed');
    img.srcset = !enlarged && page.small ? page.small + ' ' + page.smallWidth + 'w, ' + page.src + ' ' + page.width + 'w' : '';
    img.sizes = '(max-width:767px) 80vw, 65vw';
    img.src = page.src;
    select.value = String(index);
    previous.disabled = !index;
    next.disabled = index === count-1;
    viewport.scrollTo(0,0);
    measure();
  }
  previous.onclick = () => show(index-1);
  next.onclick = () => show(index+1);
  select.onchange = () => show(Number(select.value));
  zoom.onclick = () => {
    const enlarged = reader.classList.toggle('zoomed');
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.setAttribute('aria-label', enlarged ? t('Adatta la pagina') : t('Ingrandisci la pagina'));
    zoom.textContent = enlarged ? '−' : '＋';
    show(index);
  };
  reader.addEventListener('keydown', event => {
    if (event.target === select || reader.classList.contains('zoomed')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  img.onload = () => {measure();reader.dispatchEvent(new Event('load'));};
  img.onerror = () => reader.dispatchEvent(new Event('error'));
  show(0);
  return reader;
}
