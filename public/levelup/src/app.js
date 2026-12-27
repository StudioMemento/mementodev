import { mountBrief } from './brief.js';

import { mountChapterTitles } from '../../js/chapter-titles.mjs';
import { escape, benefitMarkup, benefitArrows } from './benefit-markup.js';
import { benefits, experiences } from './content.js';


import { Slider, bindDots } from '../../js/slider.mjs';
import { mountPhoneFocus } from './focus.js';
import { mountExperiencePlayer } from './player.js';

const $ = selector => document.querySelector(selector);
const initialBenefits = $('#benefits .carousel-stage');
if (!initialBenefits.firstElementChild) initialBenefits.innerHTML = benefitMarkup();


const init=(name,fn)=>{try{return fn()}catch(error){console.warn('LevelUp',name,error)}};
const setExample = init('brief',()=>mountBrief($('#memento-percorso'))) || (()=>{});

init('carousel',()=>{

const benefitsRail = $('#benefits');
// Preserve the server-rendered low-resolution art until the browser has a
// decoded photo. Leave it intact if a request fails or the viewport changes.
for(const img of benefitsRail.querySelectorAll('.card-art')){
  const revealed=()=>img.toggleAttribute('data-decoded',!!img.naturalWidth);
  img.addEventListener('error',()=>{img.removeAttribute('data-decoded');img.setAttribute('data-waiting','')});
  const reveal=()=>{
    if(!img.naturalWidth)return;
    img.removeAttribute('data-waiting');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)revealed();
    else img.addEventListener('transitionend',revealed,{once:true});
  };
  if(img.complete&&img.naturalWidth)revealed();
  else img.setAttribute('data-waiting','');
  img.addEventListener('load',()=>{
    if(img.decode)img.decode().then(reveal,reveal);
    else reveal();
  });
}
const benefitDots = $('#benefit-dots');
const benefitLabel = item => `${item.domain}. ${item.title.join(' ')}`;
benefitDots.innerHTML = benefits.map((item, index) =>
  `<button type="button" data-index="${index}" aria-current="${index === 0}" aria-label="${escape(benefitLabel(item))}"><span></span></button>`
).join('');
const benefitsCarousel = new Slider(benefitsRail,{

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


init("touch focus",mountPhoneFocus);
mountChapterTitles();
