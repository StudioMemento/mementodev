import { measureInk, fitOnResize } from '../../js/fit-ink.mjs';
import { catalogue } from './content.js';
import { getItem, cover, categories, grid, dots, includes } from './render.js';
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
    $('#bundle-includes').innerHTML = includes(bundles[index].covers);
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

// The file contains the authored line breaks. Fit them using Inter at its
// actual reading size: its optical spacing changes between captions and titles.
function fitCaptions(scope) {
  const small = matchMedia('(max-width:767px)').matches;
  const labels = Array.from(scope.querySelectorAll('.slide-title,.slide-description,.answer-lines,.answer-list,#service-detail .mm-ready-copy'));
  for (const label of labels) {
    label.style.removeProperty('--fitted-size');
    label.style.removeProperty('--copy-scale');
    label.removeAttribute('data-condensed-copy');
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  for (const label of labels) {
    const title = label.matches('.slide-title');
    if (!title && !small) continue;
    const parent = label.parentElement, bounds = getComputedStyle(parent);
    const available = parent.clientWidth - parseFloat(bounds.paddingLeft) - parseFloat(bounds.paddingRight) - 2;
    if (available < 2) continue;
    const css = getComputedStyle(label), nominal = parseFloat(css.fontSize);
    const tracking = (parseFloat(css.letterSpacing) || 0) / nominal;
    const lines = Array.from(label.children.length ? label.children : [label],line=>line.textContent);
    const indent = label.matches('.answer-list') ? .83 : 0;
    const widthAt = size => Math.max(...lines.map(line =>
      measureInk(line,size,css.fontWeight,css.fontFamily,tracking*size,'geometricPrecision')?.advance || 0)) + indent*size;
    if (widthAt(nominal) <= available) continue;
    let low = Math.min(nominal,(title ? 1 : .7)*rem), high = nominal;
    for (let i=0;i<7;i++) {
      const mid = (low+high)/2;
      if (widthAt(mid)>available) high=mid; else low=mid;
    }
    label.style.setProperty('--fitted-size',low.toFixed(3)+'px');
    const scale = available/widthAt(low);
    // On small phones, keep the reading size for the longest authored lines.
    // At larger accessibility text sizes leave native wrapping in control.
    if (!title && scale<1 && scale>=.82 && rem<=17) {
      label.setAttribute('data-condensed-copy','');
      label.style.setProperty('--copy-scale',scale.toFixed(5));
    }
  }
}
document.addEventListener('memento:view-change',()=> {
  const dialog=document.querySelector('#service-detail[open]');
  if(dialog) fitCaptions(dialog);
});

const desktopGrid=matchMedia('(min-width:1024px)');
function sizeLabels() {
  if(!desktopGrid.matches) return;
  for(const label of document.querySelectorAll('.service-title')) {
    const css=getComputedStyle(label);
    const available=label.parentElement.getBoundingClientRect().width-1;
    const tile=label.closest('.service-card').getBoundingClientRect().width;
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
fitOnResize([$('.catalogue-heading')],()=>{fitCaptions(document);sizeLabels();});
desktopGrid.addEventListener('change',sizeLabels);
fitOnResize(document.querySelectorAll('.category-heading'),header=>{
  const parts=header.querySelector('.spread-title').children;
  for(const [child,first] of [[parts[0],true],[parts[parts.length-1],false]]) {
    const css=getComputedStyle(child);
    const m=measureInk(child.textContent,parseFloat(css.fontSize),css.fontWeight,css.fontFamily);
    if(m)child.style[first?'marginInlineStart':'marginInlineEnd']=((first?m.left:m.right-m.advance)+.5).toFixed(2)+'px';
  }
});
let medium = 'digital';
function renderCatalogue(initial = false) {
  const { html, announcement } = grid(medium);
  if (!initial || !$('#catalogue-groups').firstElementChild) $('#catalogue-groups').innerHTML = html;
  $('.catalogue-filters').dataset.selected = medium;
  document
    .querySelectorAll('[data-medium]')
    .forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.medium === medium)),
    );
  sizeLabels();
  announce(announcement);
}
$('.catalogue-filters').addEventListener('click', (event) => {
  const value = event.target.closest('[data-medium]')?.dataset.medium;
  if (value && value !== medium) {
    medium = value;
    renderCatalogue();
  }
});
renderCatalogue(true);
$('#start-link').href = catalogue.config.startUrl;
dialogs.route();
