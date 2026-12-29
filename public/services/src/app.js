import { measureInk, fitOnResize } from '../../js/fit-ink.mjs';
import { mountChapterTitles } from '../../js/chapter-titles.mjs';
import { catalogue } from './content.js';
import { boards, grid, dots } from './render.js';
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

// The two editorial lines share a size, including in English. Fit both to
// the widest line without taking measurements from transformed slides.
function fitSlideTitles() {
  const elements=[...document.querySelectorAll('.slide-title,.slide-description')];
  for (const el of elements) el.style.removeProperty('--fitted-size');
  const sizes=elements.map(el=>{
    const css=getComputedStyle(el), px=parseFloat(css.fontSize);
    const tracking=(parseFloat(css.letterSpacing)||0)/px;
    const lines=el.childElementCount ? [...el.children] : [el];
    const em=Math.max(...lines.map(line=>measureInk(line.textContent,1,css.fontWeight,css.fontFamily,tracking).advance));
    const room=el.parentElement.clientWidth-4;
    return room>0 && em>0 && em*px>room ? room/em : null;
  });
  elements.forEach((el,i)=>{if(sizes[i]) el.style.setProperty('--fitted-size',sizes[i].toFixed(3)+'px');});
}

if (!$('#catalogue-groups').firstElementChild) $('#catalogue-groups').innerHTML = grid('digital').html + grid('physical').html;
fitOnResize([$('#catalogo')], fitSlideTitles);
mountChapterTitles();
$('#start-link').href = catalogue.config.startUrl;
dialogs.route();
