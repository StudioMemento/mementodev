import { mountBrief } from './brief.js';
import { mountScrollStack } from './scroll-stack.js';
import { fitInk, fitOnResize } from '../../js/fit-ink.mjs';
import { escape, benefitMarkup, benefitArrows } from './benefit-markup.js';
import { benefits, experiences } from './content.js';
import { mountComparisons } from './comparison.js';
import { visionMarkup } from './vision-markup.js';
import { Slider, bindDots } from '../../js/slider.mjs';
import { mountSectionTitles } from '../../js/section-title.mjs';
import { mountExperiencePlayer } from './player.js';
import { MEDIA } from '../../js/media.mjs';

const $ = selector => document.querySelector(selector);
const initialBenefits = $('#benefits .carousel-stage');
if (!initialBenefits.firstElementChild) initialBenefits.innerHTML = benefitMarkup();
const visionGrid = $('#vision-grid');
if (!visionGrid.firstElementChild) visionGrid.innerHTML = visionMarkup();
const init=(name,fn)=>{try{return fn()}catch(error){console.warn('LevelUp',name,error)}};
const setExample = init('brief',()=>mountBrief($('#memento-percorso'))) || (()=>{});
init('steps',()=>mountScrollStack($('#memento-percorso')));
init('carousel',()=>{

const benefitsRail = $('#benefits');
const benefitDots = $('#benefit-dots');
const benefitLabel = item => `${item.domain}. ${item.title.join(' ')}`;
benefitDots.innerHTML = benefits.map((item, index) =>
  `<button type="button" data-index="${index}" aria-current="${index === 0}" aria-label="${escape(benefitLabel(item))}"><span></span></button>`
).join('');
const benefitsCarousel = new Slider(benefitsRail,{
  threeVisible: true,
  onSettle:index => {
    markBenefit(index);
    $('#announcement').textContent=benefitLabel(benefits[index]);
  }
});
const markBenefit = bindDots(benefitDots, benefitsCarousel, {attribute:'index',state:'aria-current'});
benefitsRail.insertAdjacentHTML('beforeend', benefitArrows());
for (const arrow of benefitsRail.querySelectorAll('[data-step]')) {
  arrow.addEventListener('click', () => benefitsCarousel.step(Number(arrow.dataset.step)));
}
});
init('experiences',()=>mountExperiencePlayer($('.experience-player'), experiences, item => {
  setExample(item);
  $('#announcement').textContent = item.title + (document.documentElement.lang === 'en' ? '. Experience selected.' : '. Esperienza selezionata.');
}));
init('comparisons',()=>mountComparisons(visionGrid));

mountSectionTitles();
const headings = [...document.querySelectorAll('[data-fit]')];
const phone = matchMedia(MEDIA.phone);
function fitHeading(heading, width) {
  for (const line of heading.querySelectorAll('.fit-line')) {
    if (line.clientWidth > 1) fitInk(line, width);
  }
}
// The first paint already has its final line breaks and approximate ink widths.
// Refine the lettering after Inter is ready, including subsequent layout changes.
document.fonts.ready.then(() => {
  fitOnResize(headings, fitHeading);
  phone.addEventListener('change', () => {
    for (const heading of headings) fitHeading(heading, heading.clientWidth);
  });
});

