import { measureInk, fitOnResize } from '../../js/fit-ink.mjs';
import { mountChapterTitles } from '../../js/chapter-titles.mjs';
import { catalogue } from './content.js';
import { getItem, boards, categories, grid, dots } from './render.js';
import { Slider, bindDots } from '../../js/slider.mjs';
import { createDialogs } from './dialogs.js';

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

if (!$('#catalogue-groups').firstElementChild) $('#catalogue-groups').innerHTML = grid('digital').html + grid('physical').html;
fitOnResize([$('#catalogo')], fitSlideTitles);
mountChapterTitles();
$('#start-link').href = catalogue.config.startUrl;
dialogs.route();
