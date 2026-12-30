import { fitInk, fitOnResize } from './fit-ink.mjs';
import { MEDIA } from './media.mjs';

export function mountChapterTitles(root=document) {
  const headings = [...root.querySelectorAll('[data-fit]')];
  const phone = matchMedia(MEDIA.phone);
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
  // The first paint already has its final line breaks and approximate ink widths.
  // Refine the lettering after Inter is ready, including subsequent layout changes.
  document.fonts.ready.then(() => {
    fitOnResize(headings, fitHeading);
    if (document.documentElement.matches('[data-memento-native=start],[data-memento-native=levelup]')) {
      import('./heading-contours.mjs').then(({mountContours})=>mountContours(root)).catch(()=>{});
    }
    for(const [heading,query] of stacked)
      query.addEventListener('change',()=>fitHeading(heading,heading.clientWidth));
    phone.addEventListener('change', () => {
      for (const heading of headings) fitHeading(heading, heading.clientWidth);
    });
  });
}
