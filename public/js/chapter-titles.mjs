import { fitInk, fitOnResize } from './fit-ink.mjs';
import { MEDIA } from './media.mjs';
import { mountContours } from './heading-contours.mjs';

function fitTitles(root,observeFonts) {
  const headings = [...root.querySelectorAll('[data-fit]')];
  const phone = matchMedia(MEDIA.phone);
  const narrow = matchMedia(MEDIA.smallPhone);
  // Individual chapters may need to fit a row of controls below the title.
  const stacked=new Map(headings.filter(h=>h.dataset.fitLines)
    .map(h=>[h,matchMedia(h.dataset.fitLines)]));
  function fitHeading(heading, width) {
    const phrase=heading.querySelector('.chapter-phrase');
    if (phrase) {
      // All three boxes use the same tracking, bearings and face as the opening.
      const lines=[...phrase.children];
      const split=(stacked.get(heading) || phone).matches;
      if(stacked.has(heading)) heading.toggleAttribute('data-one-line',!split);
      const visible=split?lines:[phrase];
      for(const node of split?[phrase]:lines)node.removeAttribute('style');
      const ratio=Number.parseFloat(getComputedStyle(heading).getPropertyValue('--fit-limit')) || 1;
      for(const line of visible)fitInk(line,width,width*ratio);
      return;
    }
    for (const line of heading.querySelectorAll('.fit-line')) {
      if (line.clientWidth > 1) fitInk(line, width);
    }
  }
  fitOnResize(headings,fitHeading,{observeFonts});
  for(const [heading,query] of stacked)
    query.addEventListener('change',()=>fitHeading(heading,heading.clientWidth));
  phone.addEventListener('change', () => {
    for (const heading of headings) fitHeading(heading, heading.clientWidth);
  });
  const groups=root.querySelectorAll('#start .hero-title,#start .explore-words,.mm-ready-label,.legal-page-head');
  function fitGroup(parent,width) {
    const selector=parent.matches('.legal-page-head') ?
      (narrow.matches ? '.legal-phone' : '.legal-wide') : '.hero-line,.explore-line,.mm-ready-line';
    for (const line of parent.querySelectorAll(selector)) fitInk(line,width);
  }
  fitOnResize(groups,fitGroup,{observeFonts});
  const legal=root.querySelector('.legal-page-head');
  if (legal) narrow.addEventListener('change',()=>fitGroup(legal,legal.getBoundingClientRect().width));
}

// This module precedes the app entries. Gallery data, translation modules
// and 3D assets are not dependencies of the first frame of the headings.
async function prepareTitles() {
  const pending=()=>document.documentElement.dataset.mmArrival==='prepare';
  let loaded=false;
  try {
    const font=document.fonts?.load?.('350 128px Inter');
    loaded=!!(await font)?.length;
  } catch { /* Layout can still use the platform face. */ }
  fitTitles(document,!loaded);
  // Only masks already in the viewport take part in the initial reveal.
  // A slow encoder must not replace native text after it has appeared.
  const painted=mountContours(document,pending);
  if (pending() && painted) {
    let timer;
    await Promise.race([painted,new Promise(resolve=>{timer=setTimeout(resolve,150)})]);
    clearTimeout(timer);
  }
}
prepareTitles().catch(error=>console.warn('Memento · titoli',error)).finally(()=>{
  document.dispatchEvent(new Event('memento:type-ready'));
});
