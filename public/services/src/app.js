import { measureInk, fitOnResize } from '../../js/fit-ink.mjs';
import { mountSectionTitles } from '../../js/section-title.mjs';
import { catalogue } from './content.js';
import { getItem, boards, categories, grid, dots } from './render.js';
import { Slider, bindDots } from '../../js/slider.mjs';
import { createDialogs } from './dialogs.js';
import { MEDIA } from '../../js/media.mjs';

const $ = (selector) => document.querySelector(selector);
const announce = (text) => {
  $('#catalog-status').textContent = text;
};
function mountSlider(element, controls, items) {
  if (!element.firstElementChild) element.innerHTML = boards(items, element.id);
  if (!controls.firstElementChild) controls.innerHTML = dots(items.map(item => item.title));
  const carousel = new Slider(element, {
    threeVisible: true,
    onOpen: (index) => dialogs.open(items[index]),
    onSettle: (index) => {
      update(index);
      announce(items[index].title);
    },
  });
  const update = bindDots(controls, carousel);
  for (const button of element.querySelectorAll('button[data-step]')) {
    button.hidden = items.length < 2;
    button.addEventListener('click', () => carousel.step(Number(button.dataset.step)));
  }
  return carousel;
}

const bundleCarousel = mountSlider($('#bundle-boards'), $('#bundle-controls'), catalogue.bundles);
const dialogs = createDialogs(bundleCarousel);
if (!$('#category-sections').firstElementChild) $('#category-sections').innerHTML = categories();
const categoryList = $('#category-sections');
const pendingCategories = new Map(catalogue.categories.map(section => [section.id, section]));
function activateCategory(element) {
  const section = element && pendingCategories.get(element.id);
  if (!section) return;
  pendingCategories.delete(section.id);
  nearCategory?.unobserve(element);
  mountSlider($(`#carousel-${section.id}`), $(`#controls-${section.id}`), section.featured.map(getItem));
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
    const available = title.parentElement.clientWidth - 4;
    if (available < 2) continue;
    const style = getComputedStyle(title);
    const nominal = parseFloat(style.fontSize);
    const tracking = (parseFloat(style.letterSpacing) || 0) / nominal;
    const widthAt = size => measureInk(title.textContent, size, style.fontWeight, style.fontFamily, tracking * size)?.advance || 0;
    if (widthAt(nominal) <= available) continue;
    let low = Math.min(nominal, parseFloat(getComputedStyle(document.documentElement).fontSize)), high = nominal;
    for (let i = 0; i < 7; i++) {
      const middle = (low + high) / 2;
      if (widthAt(middle) > available) high = middle; else low = middle;
    }
    title.style.setProperty('--fitted-size', low.toFixed(3) + 'px');
  }
}

const desktopGrid=matchMedia(MEDIA.desktop);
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
mountSectionTitles();
$('#start-link').href = catalogue.config.startUrl;
dialogs.route();
