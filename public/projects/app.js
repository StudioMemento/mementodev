import {aliases, domains, projectName} from './catalogue.js';
import {t, isEnglish, translator} from '../js/lang.mjs';
const {localize} = translator(isEnglish ? (await import('./strings-en.js')).dictionary : null);
import {detailMarkup, playerMarkup} from './project-layout.js';
import {Slider} from '../js/slider.mjs';
import {fitProjectTitle} from './title-fit.js';
import {ExperiencePlayer} from './experience.js';
import { MEDIA } from '../js/media.mjs';
import { fitInk, fitOnResize } from '../js/fit-ink.mjs';

const view = document.querySelector('#project-view'), stack = view.querySelector('.project-stack');
const siteChrome = document.querySelector('.mm-site-chrome');
const pageTitle = document.title;
const chromeAnchor = document.createComment('Navigazione del sito');
siteChrome.before(chromeAnchor);
const filters = document.querySelector('#filters'), grid = document.querySelector('#project-grid');
const announce = text => { document.querySelector('#announcement').textContent = text; };
const player = new ExperiencePlayer();
const galleryPositions = new Map();
const tiles = new Map([...grid.querySelectorAll('[data-id]')].map(tile => [tile.dataset.id,tile]));
let domain = 'all', active = null, gallery = null, returnFocus = null, returnY = 0, closing = false;
function updateCatalogue(next) {
  domain = Object.hasOwn(domains,next) ? next : 'all';
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed',String(button.dataset.domain === domain));
  }
  let visible = 0;
  for (const tile of tiles.values()) {
    tile.hidden = domain !== 'all' && !tile.dataset.domains.split(' ').includes(domain);
    if (!tile.hidden) visible++;
  }
  document.querySelector('#empty-state').hidden = visible !== 0;
  announce(visible + (visible === 1 ? t(' progetto') : t(' progetti')));
  document.dispatchEvent(new Event('memento:view-change'));
}
let headingWidth = 0, headingFrame = 0;
function checkTitle() {
  if (active && view.open) fitProjectTitle(stack.querySelector('#selected-title'), projectName(active));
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
  player.detach();
}
function openProject(project) {
  if (active?.id === project.id && view.open) return;
  clearProject();
  active = project;
  stack.innerHTML = detailMarkup(project);
  if (!view.open) {
    document.documentElement.setAttribute('data-project-open', '');
    // Native dialogs make everything outside their top layer inert.
    view.prepend(siteChrome);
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
      active:selected, onSettle:index=>galleryPositions.set(project.id,index),
      onCommit:announce, onOpen:()=>gallery.step(1)
    });
    for (const arrow of strip.parentElement.querySelectorAll('.gallery-arrow')) {
      arrow.addEventListener('click',()=>gallery.step(Number(arrow.dataset.step)));
    }
    announce(selected);
  }
  const section = stack.querySelector('.experience-section');
  if (section) {
    section.dataset.title = project.title;
    player.attach(section,project.players[0]);
    section.addEventListener('click', event => {
      const button = event.target.closest('[data-player-index]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      event.stopPropagation();
      const index = Number(button.dataset.playerIndex);
      player.detach();
      section.innerHTML = playerMarkup(project,index);
      player.attach(section,project.players[index]);
      section.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
  }
  document.title = projectName(project) + ' · Portfolio · Memento Design Studio';
  document.dispatchEvent(new CustomEvent('memento:overlay-change'));
  document.dispatchEvent(new CustomEvent('memento:view-change'));
}
function hideProject() {
  if (!active && !view.open) return;
  const lastId = active?.id;
  clearProject();
  active = null;
  if (view.open) view.close();
  chromeAnchor.after(siteChrome);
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
  if (history.state?.mementoProjectEntry) {
    closing = true;
    history.back();
  } else {
    history.replaceState({...history.state, mementoCatalogue:{domain, y:returnY}}, '', '#catalogo');
    hideProject();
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
const rail = filters.parentElement;
const prev = rail.querySelector('.rail-prev'), next = rail.querySelector('.rail-next');
function syncRail() {
  const end = filters.scrollWidth - filters.clientWidth;
  prev.hidden = end <= 2 || filters.scrollLeft < 2;
  next.hidden = end <= 2 || filters.scrollLeft >= end - 2;
  rail.toggleAttribute('data-prev',!prev.hidden);
  rail.toggleAttribute('data-next',!next.hidden);
}
for (const [button,sign] of [[prev,-1],[next,1]]) {
  button.addEventListener('click',()=>filters.scrollBy({left:sign*filters.clientWidth*.68,behavior:matchMedia(MEDIA.reducedMotion).matches?'instant':'smooth'}));
}
filters.addEventListener('scroll',syncRail,{passive:true});
new ResizeObserver(syncRail).observe(filters);
document.fonts.ready.then(syncRail);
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
  if (player.expanded) player.collapse(); else dismiss();
});
let down = null, dragged = false;
view.addEventListener('pointerdown', e => {down = [e.clientX,e.clientY]; dragged = false;}, {passive:true});
view.addEventListener('pointermove', e => {if (down && Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 8) dragged = true;}, {passive:true});
view.addEventListener('pointerup', () => {down = null;}, {passive:true});
view.addEventListener('pointercancel', () => {down = null; dragged = true;}, {passive:true});
view.addEventListener('click', event => {
  if (event.defaultPrevented || (event.detail && dragged)) return;
  const el = event.target;
  if (el.closest('.mm-dock a[aria-current="page"]') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    dismiss();
    return;
  }
  if (el.closest('.mm-site-chrome')) return;
  const action = el.closest('[data-action]')?.dataset.action;
  if (action === 'close-project') {if (player.expanded) player.collapse();dismiss();return;}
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

// PORTFOLIO runs edge to edge across the content padding, at every width.
const catalogueTitle = document.querySelector('#catalogue-title'), catalogueHeading = catalogueTitle?.parentElement;
if (catalogueTitle) document.fonts.ready.then(() => fitOnResize([catalogueHeading], (_, width) => fitInk(catalogueTitle, width)));
