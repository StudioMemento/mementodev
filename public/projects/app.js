import {aliases, domains, projectName} from './catalogue.js';
import {t, isEnglish, translator} from '../js/lang.mjs';
const {localize} = translator(isEnglish ? (await import('./strings-en.js')).dictionary : null);
import {detailMarkup, fitGallery} from './project-layout.js';
import {Slider} from '../js/slider.mjs';
import {catalogueLayout} from './grid.js';
import {coverMedia} from './media.js';
import {fitProjectTitle} from './title-fit.js';
import {ExperiencePlayer} from './experience.js';

import { mountChapterTitles } from '../js/chapter-titles.mjs';

const view = document.querySelector('#project-view'), stack = view.querySelector('.project-stack');
const pageTitle = document.title;
const filters = document.querySelector('#filters'), grid = document.querySelector('#project-grid');
const announce = text => { document.querySelector('#announcement').textContent = text; };
const players = new Map();
const galleryPositions = new Map();
const tiles = new Map([...grid.querySelectorAll('[data-id]')].map(tile => [tile.dataset.id,tile]));
let domain = 'all', active = null, gallery = null, returnFocus = null, returnY = 0, closing = false;
function updateCatalogue(next) {
  domain = Object.hasOwn(domains,next) ? next : 'all';
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed',String(button.dataset.domain === domain));
  }
  filters.style.setProperty('--selected', [...filters.children].findIndex(node => node.dataset.domain === domain));
  const matches = [];
  for (const tile of tiles.values()) {
    tile.hidden = domain !== 'all' && !tile.dataset.domains.split(' ').includes(domain);
    if (!tile.hidden) matches.push(tile);
  }
  const visible=matches.length;
  const layout=catalogueLayout(matches.map(tile=>({
    id:tile.dataset.id,layout:tile.classList.contains('tall')?'tall':tile.classList.contains('wide')?'wide':'square',
    mobileWide:tile.classList.contains('mobile-wide'),pairNext:tile.dataset.pair,
    panorama:tile.hasAttribute('data-panorama') || !!tile.querySelector('source[data-axis="cols"]')
  })));
  matches.forEach((tile,i)=>{
    const spans=layout[i];
    spans.forEach(({cols,rows},j)=>{
      tile.style.setProperty('--s'+(j+2),cols);
      tile.style.setProperty('--r'+(j+2),rows);
    });
    for (const source of tile.querySelectorAll('picture source[data-axis]')) {
      const media=coverMedia(spans,source.dataset.axis);
      if (source.media!==media) source.media=media;
    }
  });
  document.querySelector('#empty-state').hidden = visible !== 0;
  announce(visible + (visible === 1 ? t(' progetto') : t(' progetti')));
  document.dispatchEvent(new Event('memento:view-change'));
}
let headingWidth = 0, headingFrame = 0;
function checkTitle() {
  if (!active || !view.open) return;
  fitProjectTitle(stack.querySelector('#selected-title'),projectName(active));

}
const titleObserver = new ResizeObserver(entries => {
  const width = entries.at(-1).contentRect.width;
  if (width === headingWidth) return;
  headingWidth = width;
  // Fitting the title can change the observed heading's height. Defer that
  // write until layout has finished and coalesce orientation changes.
  if (!headingFrame) headingFrame = requestAnimationFrame(() => {
    headingFrame = 0;
    checkTitle();
  });
});
function clearProject() {
  titleObserver.disconnect();
  cancelAnimationFrame(headingFrame);
  headingFrame = headingWidth = 0;
  gallery?.destroy(); gallery = null;
  for (const player of players.values()) player.dispose();
  players.clear();
}
function openProject(project) {
  if (active?.id === project.id && view.open) return;
  clearProject();
  active = project;
  stack.innerHTML = detailMarkup(project);
  if (!view.open) {
    document.documentElement.setAttribute('data-project-open', '');
    view.showModal();
  }
  view.scrollTop = 0;
  view.querySelector('.project-close').focus({preventScroll:true});
  titleObserver.observe(stack.querySelector('.project-heading'));
  checkTitle();
  const strip = stack.querySelector('.gallery-carousel');
  if (strip) {
    const selected = galleryPositions.get(project.id) || 0;
    const status = stack.querySelector('[data-gallery-status]');
    const photos = strip.querySelectorAll('.gallery-slide');
    function announce(index) {
      status.textContent = photos[index].getAttribute('aria-label');
    }
    gallery = new Slider(strip,{
      active:selected, fit:()=>fitGallery(strip), onSettle:index=>galleryPositions.set(project.id,index),
      onCommit:announce, onOpen:()=>gallery.step(1)
    });
    for (const arrow of strip.parentElement.querySelectorAll('.gallery-arrow')) {
      arrow.addEventListener('click',()=>gallery.step(Number(arrow.dataset.step)));
    }
    announce(selected);
  }
  stack.querySelectorAll('.experience-section').forEach((section,index)=>{
    const player=new ExperiencePlayer();
    players.set(section,player);
    section.dataset.title=project.title;
    player.attach(section,project.players[index]);
    if (project.players[index].type==='pdf') player.start();
  });
  document.title = projectName(project) + ' · Portfolio · Memento Design Studio';
  document.dispatchEvent(new CustomEvent('memento:overlay-change'));
  document.dispatchEvent(new CustomEvent('memento:view-change'));
}
function hideProject() {
  if (!active && !view.open) return;
  const lastId = active?.id;
  down=null; dragged=false;
  clearProject();
  active = null;
  if (view.open) view.close();
  stack.replaceChildren();
  document.documentElement.removeAttribute('data-project-open');
  document.title = pageTitle;
  const tile = returnFocus?.isConnected ? returnFocus : document.getElementById('tile-' + lastId);
  window.scrollTo({top:returnY, behavior:'instant'});
  (tile || document.querySelector('#catalogue-title')).focus({preventScroll:true});
  returnFocus = null;
  document.dispatchEvent(new CustomEvent('memento:overlay-change'));
  document.dispatchEvent(new CustomEvent('memento:view-change'));
}
const detailCache = new Map();
let routeVersion = 0;
async function projectDetail(id) {
  if (!detailCache.has(id)) {
    const pending = fetch('/projects/dati/'+id+'.json').then(async response => {
      if (!response.ok) throw Error('Scheda non disponibile');
      return localize(await response.json());
    }).catch(error => {detailCache.delete(id);throw error;});
    detailCache.set(id,pending);
  }
  return detailCache.get(id);
}
async function route() {
  const version = ++routeVersion;
  closing = false;
  document.querySelector('#project-error').hidden = true;
  const match = /^#(?:slideshow|progetto)\/([^/?#]+)/i.exec(location.hash);
  const id = match && (aliases[match[1]] || match[1]);
  const selected = id && tiles.get(id);
  if (!selected) {
    hideProject();
    const savedDomain = history.state?.mementoCatalogue?.domain;
    if (savedDomain && savedDomain !== domain) updateCatalogue(savedDomain);
    return;
  }
  if (location.hash !== '#progetto/' + id) history.replaceState(history.state, '', '#progetto/' + id);
  if (!active) {
    const saved = history.state?.mementoCatalogue;
    if (saved?.domain && saved.domain !== domain) updateCatalogue(saved.domain);
    const tile = document.getElementById('tile-' + id);
    if (!saved && tile) tile.scrollIntoView({block:'center',behavior:'instant'});
    returnY = saved?.y ?? window.scrollY;
    returnFocus = tile;
  }
  try {
    const project = await projectDetail(id);
    if (version === routeVersion) openProject(project);
  } catch {
    if (version !== routeVersion) return;
    hideProject();
    const note = document.querySelector('#project-error');
    note.hidden = false;
    note.querySelector('a').href = '#progetto/' + id;
    history.replaceState(history.state,'','#catalogo');
  }
}
function dismiss() {
  if (!active || closing) return;
  // An embedded site can add history entries without firing popstate on
  // the parent. Dismiss synchronously and never wait for an iframe to go back.
  closing = true;
  ++routeVersion;
  const state = history.state;
  const nested = !!stack.querySelector('iframe');
  const catalogue = {domain, y:returnY};
  hideProject();
  if (state?.mementoProjectEntry && !nested) {
    history.back();
  } else {
    const {mementoProjectEntry, ...rest} = state || {};
    history.replaceState({...rest, mementoCatalogue:catalogue}, '', '#catalogo');
    closing = false;
  }
}
grid.addEventListener('click', event => {
  const link = event.target.closest('[data-action="open-project"]');
  if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const saved = {domain, y:window.scrollY};
  history.replaceState({...history.state, mementoCatalogue:saved}, '');
  history.pushState({mementoProjectEntry:true, mementoCatalogue:saved}, '', '#progetto/' + link.dataset.id);
  route();
});
filters.addEventListener('keydown', event => {
  const button = event.target.closest('[data-domain]');
  if (!button || event.ctrlKey || event.metaKey || event.altKey) return;
  const cells = [...filters.children], i = cells.indexOf(button), last = cells.length - 1;
  const target = {ArrowLeft:i ? i-1 : last,ArrowRight:i===last ? 0 : i+1, Home:0,End:last}[event.key];
  if (!Number.isInteger(target)) return;
  event.preventDefault();
  cells[target].focus({preventScroll:true});
  cells[target].click();
});
filters.addEventListener('click', event => {
  const button = event.target.closest('[data-domain]');
  if (!button) return;
  updateCatalogue(button.dataset.domain);
  history.replaceState({...history.state, mementoCatalogue:{domain,y:window.scrollY}}, '');
});
document.querySelector('#empty-state button').addEventListener('click', () => filters.querySelector('[data-domain="all"]').click());
view.addEventListener('cancel', event => {
  if (event.target !== view) return;
  event.preventDefault();
  const fullscreen=[...players.values()].find(player=>player.expanded);
  if (fullscreen) fullscreen.collapse(); else dismiss();
});
let down = null, dragged = false;
view.addEventListener('pointerdown', e => {down = [e.clientX,e.clientY]; dragged = false;}, {passive:true});
view.addEventListener('pointermove', e => {if (down && Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 8) dragged = true;}, {passive:true});
view.addEventListener('pointerup', () => {down = null;}, {passive:true});
view.addEventListener('pointercancel', () => {down = null; dragged = true;}, {passive:true});
// The close control is independent of gesture cancellation on the gallery,
// the paper reader and the frame. It is also present in native fullscreen.
view.addEventListener('click', event => {
  if (!event.target.closest('[data-action="close-project"]')) return;
  event.preventDefault();
  dismiss();
}, {capture:true});
view.addEventListener('click', event => {
  if (event.defaultPrevented || (event.detail && dragged)) return;
  const el = event.target;
  if (el.closest('.mm-dock a[aria-current="page"]') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    dismiss();
    return;
  }
  const action = el.closest('[data-action]')?.dataset.action;
  const player=players.get(el.closest('.experience-section'));
  if (action === 'experience-start') {player.start();return;}
  if (action === 'experience-expand') {player.expand();return;}
  if (action === 'experience-collapse') {player.collapse();return;}
  if (el.closest('.project-heading,.project-gallery,.experience-section,.vision-section,.experience-dialog[open],.mm-scrollbar,a')) return;
  dismiss();
});
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', route);
const saved = history.state?.mementoCatalogue;
if (saved?.domain) updateCatalogue(saved.domain);
route();
document.fonts?.ready.then(checkTitle);

mountChapterTitles();
