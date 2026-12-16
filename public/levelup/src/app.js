import { mountBrief } from './brief.js';

import { fitInk, fitOnResize } from '../../js/fit-ink.mjs';
import { escape, benefitMarkup, benefitArrows } from './benefit-markup.js';
import { benefits, experiences } from './content.js';


import { Slider, bindDots } from '../../js/slider.mjs';
import { mountSectionTitles } from '../../js/section-title.mjs';
import { mountExperiencePlayer } from './player.js';
import { MEDIA } from '../../js/media.mjs';

const $ = selector => document.querySelector(selector);
const initialBenefits = $('#benefits .carousel-stage');
if (!initialBenefits.firstElementChild) initialBenefits.innerHTML = benefitMarkup();


const init=(name,fn)=>{try{return fn()}catch(error){console.warn('LevelUp',name,error)}};
const setExample = init('brief',()=>mountBrief($('#memento-percorso'))) || (()=>{});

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


// One passive pointer stream. Only read the current chapter, batch layout
// reads ahead of writes and never schedule a continuous animation.
init('proximity',()=>{
 const field=matchMedia('(hover:hover) and (pointer:fine)')
 const targets='.showcase-card,.lu-tools button,.lu-scents button,.pack-tools button,.cut-tools button,.sample,.workbar button,.controlset button,.lu-upload button,.experience-app,.lead-card,.lead-options button,.lead-links a,.lead-reset,.dish-choice'
 let point,frame=0,last=new Set()
 const clear=n=>{n.removeAttribute('data-near');for(const p of ['--near','--px','--py'])n.style.removeProperty(p)}
 function reset(){cancelAnimationFrame(frame);frame=0;last.forEach(clear);last.clear()}
 function update(){
   frame=0
   const {clientX:x,clientY:y,target}=point
   const zone=target.closest('section')
   if(!zone)return reset()
   const now=new Set(),set=[]
   for(const node of zone.querySelectorAll(targets)){
    const b=node.getBoundingClientRect()
    if(!b.width||!b.height)continue
    const d=Math.hypot(Math.max(0,b.left-x,x-b.right),Math.max(0,b.top-y,y-b.bottom))
    if(d>=44)continue
    now.add(node);set.push([node,(1-d/44).toFixed(2),((x-b.left)/b.width*100).toFixed(1),((y-b.top)/b.height*100).toFixed(1)])
   }
   for(const n of last)if(!now.has(n))clear(n)
   for(const [n,k,x,y] of set){n.setAttribute('data-near','');n.style.setProperty('--near',k);n.style.setProperty('--px',x+'%');n.style.setProperty('--py',y+'%')}
   last=now
 }
 document.addEventListener('pointermove',e=>{if(field.matches&&e.pointerType!=='touch'&&!e.buttons){point=e;if(!frame)frame=requestAnimationFrame(update)}},{passive:true})
 document.documentElement.addEventListener('pointerleave',reset)
 window.addEventListener('blur',reset);window.addEventListener('scroll',reset,{passive:true})
})
