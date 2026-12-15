import { mountBrief } from './brief.js';
import { mountJourney } from './journey.js';

import { escape, benefitMarkup, benefitArrows } from './benefit-markup.js';
import { benefits, experiences } from './content.js';
import { mountComparisons } from './comparison.js';
import { visionMarkup } from './vision-markup.js';
import { Slider, bindDots } from '../../js/slider.mjs';
import { mountSectionTitles } from '../../js/section-title.mjs';
import { mountExperiencePlayer } from './player.js';


const $ = selector => document.querySelector(selector);
const initialBenefits = $('#benefits .carousel-stage');
if (!initialBenefits.firstElementChild) initialBenefits.innerHTML = benefitMarkup();
const visionGrid = $('#vision-grid');
if (!visionGrid.firstElementChild) visionGrid.innerHTML = visionMarkup();
const init=(name,fn)=>{try{return fn()}catch(error){console.warn('LevelUp',name,error)}};
const brief = init('brief',()=>mountBrief());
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
const player = init('experiences',()=>mountExperiencePlayer($('.experience-player'), experiences, item => {
  brief?.preview(item);
  $('#announcement').textContent = item.title + (document.documentElement.lang === 'en' ? '. Experience selected.' : '. Esperienza selezionata.');
}));
init('comparisons',()=>mountComparisons(visionGrid));

mountSectionTitles();
init('journey',()=>mountJourney(brief,player));
