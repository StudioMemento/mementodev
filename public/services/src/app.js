import { measureInk, fitOnResize } from '../../js/fit-ink.mjs';
import { catalogue } from './content.js';
import { getItem, cover, categories, grid, dots } from './render.js';
import { Slider, bindDots } from '/js/slider.mjs';
import { createDialogs } from './dialogs.js';

const $ = (selector) => document.querySelector(selector);
const announce = (text) => {
  $('#catalog-status').textContent = text;
};
const bundles = catalogue.bundles;
if (!$('#bundle-boards').firstElementChild) $('#bundle-boards').innerHTML = `<div class="carousel-stage">${bundles.map(cover).join('')}</div>`;
if (!$('#bundle-controls').firstElementChild) $('#bundle-controls').innerHTML = dots(bundles.map((item) => item.title));
$('#bundle-controls').setAttribute('role', 'group');
$('#bundle-controls').setAttribute('aria-label', 'Scegli un bundle');
const bundleCarousel = new Slider($('#bundle-boards'), {
  onOpen: (index) => dialogs.open(bundles[index]),
  onSettle: (index) => {
    updateBundle(index);
    announce(bundles[index].title);
  },
});
const updateBundle = bindDots($('#bundle-controls'), bundleCarousel);
const dialogs = createDialogs(bundleCarousel);

if (!$('#category-sections').firstElementChild) $('#category-sections').innerHTML = categories();
function mountCategory(section) {
  const items = section.featured.map(getItem);
  const carousel = new Slider($(`#carousel-${section.id}`), {
    onOpen: (index) => dialogs.open(items[index]),
    onSettle: (index) => {
      update(index);
      announce(items[index].title);
    },
  });
  const update = bindDots($(`#controls-${section.id}`), carousel);
}
const categoryList = $('#category-sections');
const pendingCategories = new Map(catalogue.categories.map(section => [section.id, section]));
function activateCategory(element) {
  const section = element && pendingCategories.get(element.id);
  if (!section) return;
  pendingCategories.delete(section.id);
  nearCategory?.unobserve(element);
  mountCategory(section);
}
const nearCategory = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) activateCategory(entry.target);
}, {rootMargin:'360px 0px'}) : null;
for (const section of categoryList.querySelectorAll('.category-section')) {
  if (nearCategory) nearCategory.observe(section);
  else activateCategory(section);
}
// Focus or a direct gesture takes precedence over the next observer delivery.
for (const type of ['focusin','pointerdown','click','keydown']) {
  categoryList.addEventListener(type, event => activateCategory(event.target.closest('.category-section')), {capture:true, passive:true});
}

// Keep each product name on one line. Descriptions wrap at their normal reading size.
function fitSlideTitles() {
  for (const title of document.querySelectorAll('.slide-title')) {
    title.style.removeProperty('--fitted-size');
    const available = title.parentElement.clientWidth - 2;
    if (available < 2) continue;
    const style = getComputedStyle(title);
    const nominal = parseFloat(style.fontSize);
    const tracking = (parseFloat(style.letterSpacing) || 0) / nominal;
    const widthAt = size => measureInk(title.textContent, size, style.fontWeight, style.fontFamily, tracking * size, 'geometricPrecision')?.advance || 0;
    if (widthAt(nominal) <= available) continue;
    let low = Math.min(nominal, parseFloat(getComputedStyle(document.documentElement).fontSize)), high = nominal;
    for (let i = 0; i < 7; i++) {
      const middle = (low + high) / 2;
      if (widthAt(middle) > available) high = middle; else low = middle;
    }
    title.style.setProperty('--fitted-size', low.toFixed(3) + 'px');
  }
}

const desktopGrid=matchMedia('(min-width:1024px)');
function sizeLabels() {
  if(!desktopGrid.matches) return;
  for(const label of document.querySelectorAll('.service-title')) {
    const css=getComputedStyle(label);
    const available=label.parentElement.getBoundingClientRect().width-1;
    const tile=label.closest('.service-grid').querySelector('.service-card').getBoundingClientRect().width;
    if(available<=0)continue;
    let tracking=-.015;
    const widthAt=size=>measureInk(label.textContent,size,css.fontWeight,css.fontFamily,size*tracking)?.advance || 1;
    let high=Math.min(23,tile*.08),low=13;
    const excess=widthAt(low)-available;
    if(excess>0)tracking=Math.max(-.037,tracking-(excess+.25)/(low*label.textContent.length));
    label.style.setProperty('--name-tracking',tracking.toFixed(5)+'em');
    if(widthAt(high)>available) {
      for(let i=0;i<7;i++) {
        const mid=(low+high)/2;
        if(widthAt(mid)<=available)low=mid;else high=mid;
      }
      high=low;
    }
    label.style.setProperty('--name-size',high.toFixed(3)+'px');
    // On the narrowest ultrawide rail, keep a long name legible at 13 px.
    const scale=Math.min(1,available/widthAt(high));
    label.toggleAttribute('data-compact-name',scale<.998 && scale>=.87);
    label.style.setProperty('--name-scale',scale.toFixed(4));
  }
}
if (!$('#catalogue-groups').firstElementChild) $('#catalogue-groups').innerHTML = grid('digital').html + grid('physical').html;
fitOnResize([$('#catalogo')], () => {
  fitSlideTitles();
  sizeLabels();
});
desktopGrid.addEventListener('change',sizeLabels);
fitOnResize(document.querySelectorAll('.category-heading'),header=>{
  const parts=header.querySelector('.spread-title').children;
  for(const [child,first] of [[parts[0],true],[parts[parts.length-1],false]]) {
    const css=getComputedStyle(child);
    const m=measureInk(child.textContent,parseFloat(css.fontSize),css.fontWeight,css.fontFamily);
    if(m)child.style[first?'marginInlineStart':'marginInlineEnd']=((first?m.left:m.right-m.advance)+.5).toFixed(2)+'px';
  }
});
$('#start-link').href = catalogue.config.startUrl;
dialogs.route();
