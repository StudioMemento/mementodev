import { filtersMarkup, tileMarkup } from './catalogue-markup.js';
import { aliases, domains, projectName, filterProjects, validateProjects } from './catalogue.js';
import { detailMarkup } from './project-layout.js';
import { setManifest, addManifest, hydrate } from './media.js';
import { Slider } from '/js/slider.mjs';
import { fitProjectTitle } from './title-fit.js';
import { ExperiencePlayer } from './experience.js';

const view = document.querySelector('#project-view'), stack = view.querySelector('.project-stack');
const siteChrome = document.querySelector('.mm-site-chrome');
const chromeAnchor = document.createComment('Navigazione del sito');
siteChrome.before(chromeAnchor);
const filters = document.querySelector('#filters'), grid = document.querySelector('#project-grid');
const announce = text => { document.querySelector('#announcement').textContent = text; };
const player = new ExperiencePlayer({announce});
const galleryPositions = new Map();
let projects = [], domain = 'all', active = null, gallery = null, returnFocus = null, returnY = 0, closing = false;
const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) { hydrate(entry.target); observer.unobserve(entry.target); }
}, {rootMargin:navigator.connection?.saveData ? '120px' : '550px'}) : null;

function images(scope, remove = false) {
  for (const img of scope.querySelectorAll('img[data-src]')) {
    if (remove) observer?.unobserve(img);
    else if (!img.closest('.gallery-carousel')) observer ? observer.observe(img) : hydrate(img);
  }
}
function updateCatalogue(next) {
  domain = domains[next] ? next : 'all';
  filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.domain === domain)));
  if (!projects.length) {
    grid.setAttribute('aria-busy', 'true');
    return;
  }
  grid.removeAttribute('aria-busy');
  const shown = filterProjects(projects, domain);
  images(grid, true);
  grid.innerHTML = shown.map((p, i) => tileMarkup(p, i < 4)).join('');
  images(grid);
  document.querySelector('#empty-state').hidden = !!shown.length;
  announce(shown.length + (shown.length === 1 ? ' progetto' : ' progetti'));
}
let headingWidth = 0;
function checkTitle() {
  if (active && view.open) fitProjectTitle(stack.querySelector('#selected-title'), projectName(active));
}
const titleObserver = new ResizeObserver(entries => {
  const width = entries.at(-1).contentRect.width;
  if (width !== headingWidth) {headingWidth = width; checkTitle();}
});
function clearProject() {
  titleObserver.disconnect(); headingWidth = 0;
  gallery?.destroy(); gallery = null;
  player.detach();
  images(stack, true);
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
  const strip = stack.querySelector('.gallery-carousel'), dots = stack.querySelector('.gallery-dots');
  if (strip) {
    const selected = galleryPositions.get(project.id) || 0;
    const count = strip.querySelectorAll('.gallery-slide').length;
    const controls = dots ? [...dots.children] : [];
    function sync(index) {
      galleryPositions.set(project.id,index);
      const first = Math.max(0, Math.min(index - Math.floor(controls.length / 2), count - controls.length));
      const hadFocus = dots?.contains(document.activeElement);
      for (const [slot,button] of controls.entries()) {
        const target = first + slot;
        button.dataset.dot = target;
        button.tabIndex = target === index ? 0 : -1;
        button.setAttribute('aria-pressed',String(target === index));
        button.setAttribute('aria-label',`Immagine ${target+1} di ${count}`);
        button.toggleAttribute('data-more',(slot===0 && first>0) || (slot===controls.length-1 && target<count-1));
        if (hadFocus && target === index) button.focus({preventScroll:true});
      }
    }
    gallery = new Slider(strip,{active:selected,onSettle:sync,onOpen:()=>gallery.step(1)});
    dots?.addEventListener('click',event => {
      const button = event.target.closest('[data-dot]');
      if (button) gallery.select(Number(button.dataset.dot));
    });
    dots?.addEventListener('keydown',event => {
      const index = galleryPositions.get(project.id) ?? 0;
      const to = {Home:0,End:count-1,ArrowRight:(index+1)%count,ArrowLeft:(index-1+count)%count}[event.key];
      if (to !== undefined) {event.preventDefault();gallery.select(to);}
    });
    sync(selected);
  }
  player.attach(stack.querySelector('.experience-section'), project);
  images(stack);
  document.title = projectName(project) + ' — Portfolio Memento';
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
  document.title = 'Portfolio — Memento';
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
    const pending = fetch('/portfolio/dati/'+id+'.json').then(async response => {
      if (!response.ok) throw Error('Scheda non disponibile');
      const {project,manifest} = await response.json();
      validateProjects([project]);addManifest(manifest);return project;
    }).catch(error => {detailCache.delete(id);throw error;});
    detailCache.set(id,pending);
  }
  return detailCache.get(id);
}
async function route() {
  const version = ++routeVersion;
  if (!projects.length) return;
  closing = false;
  const match = /^#(?:slideshow|progetto)\/([^/?#]+)/i.exec(location.hash);
  const id = match && (aliases[match[1]] || match[1]);
  const selected = id && projects.find(p => p.id === id);
  if (!selected) {hideProject();return;}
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
    announce('La scheda non si è caricata. Apri di nuovo il progetto per riprovare.');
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
  if (!link || !projects.length || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const saved = {domain, y:window.scrollY};
  history.replaceState({...history.state, mementoCatalogue:saved}, '');
  history.pushState({mementoProjectEntry:true, mementoCatalogue:saved}, '', link.hash);
  route();
});
const rail = filters.parentElement;
const prev = rail.querySelector('.rail-prev'), next = rail.querySelector('.rail-next');
function syncRail() {
  const end = filters.scrollWidth - filters.clientWidth;
  prev.hidden = filters.scrollLeft < 2;
  next.hidden = filters.scrollLeft >= end - 2;
  rail.toggleAttribute('data-prev',!prev.hidden);
  rail.toggleAttribute('data-next',!next.hidden);
}
for (const [button,sign] of [[prev,-1],[next,1]]) {
  button.addEventListener('click',()=>filters.scrollBy({left:sign*filters.clientWidth*.68,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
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
grid.addEventListener('click', e => {if (e.target.closest('[data-action="reload"]')) location.reload();});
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
  if (el.closest('.project-gallery,.project-film,.experience-stage,.experience-status,.experience-dialog[open],.mm-scrollbar,a')) return;
  dismiss();
});
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', route);
async function init() {
  try {
    const response = await fetch('/portfolio/dati/catalogo.json');
    if (!response.ok) throw Error('Portfolio non disponibile');
    const data = await response.json();
    setManifest(data.manifest);
    projects = data.projects;
    if (!filters.firstElementChild) filters.innerHTML = filtersMarkup();
    const saved = history.state?.mementoCatalogue;
    if (saved?.domain || !grid.hasAttribute('data-initial-catalogue')) updateCatalogue(saved?.domain);
    else images(grid);
    route();
    document.fonts?.ready.then(checkTitle);
  } catch (error) {
    grid.removeAttribute('aria-busy');
    grid.innerHTML = '<div class="empty-state">Portfolio non disponibile. <button type="button" data-action="reload">Riprova</button></div>';
    console.error(error);
  }
}
init();
