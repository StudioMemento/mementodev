import { acceptsLight, boxDistance } from './surface-targets.mjs';
import { MEDIA } from '../media.mjs';

const MAX_REACH = 180;
const touchMarks = matchMedia(MEDIA.touchAny);
const still = matchMedia(MEDIA.still);
const smooth = t => t*t*(3-2*t);

export function phoneLightBand() {
  const view = window === window.top ? window.visualViewport : null;
  const height = view?.height || innerHeight;
  const point = view ? {x:view.offsetLeft + view.width/2,y:view.offsetTop + height/2} : {x:innerWidth/2,y:height/2};
  return {point,half:Math.max(66,Math.min(innerWidth*.46,height*.19))};
}

// Store word fragments relative to the title. Scrolling moves just the origin.
// Ranges also handle the individual spans in spaced headings and mobile line wraps.
function measure(title, box) {
  const sample = title.querySelector('.hero-line,.explore-line,.fit-line') || title;
  const em = parseFloat(getComputedStyle(sample).fontSize) || 16;
  const block=title.matches('[data-mm-ink-block],.mm-ink-mark');
  const walker = block ? null : document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const range = document.createRange(), words = [];
  while (walker?.nextNode()) {
    const node = walker.currentNode;
    for (const match of node.data.matchAll(/\S+/gu)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      for (const r of range.getClientRects()) if (r.width && r.height) {
        words.push({left:r.left-box.left,right:r.right-box.left,top:r.top-box.top,bottom:r.bottom-box.top});
      }
    }
  }
  // Include the symbol and the space between it and the words in the same lit region.
  if (block) words.push({left:0,top:0,right:box.width,bottom:box.height});
  const reach = title.closest('.home-card') ? Math.min(42, Math.max(19, em * .36)) : Math.min(MAX_REACH,64+em*.85);
  return {words,em,reach,width:box.width,height:box.height,text:title.textContent};
}

export function typeLight(titles, eligible = acceptsLight) {
  let metrics = new WeakMap();
  const lit = new Map();
  let frame = 0;
  function remove(title) {
    lit.delete(title);
    title.removeAttribute('data-lit');
    for (const prop of ['--mm-warm','--ink-x','--ink-y','--ink-tile']) title.style.removeProperty(prop);
  }
  // Keep the entire layered fill until the neutral ink is opaque. A new
  // pointer sample picks up the last painted value, even during release.
  function paint(title,state,value) {
    state.value=value;
    title.style.setProperty('--mm-warm',value.toFixed(4));
  }
  function sample(s,now) {
    const t=still.matches ? 1 : Math.max(0,Math.min(1,(now-s.start)/s.duration));
    if (t===1) return s.to;
    const mix=s.to>s.from ? 1-(1-t)**3 : 1-(1-t)**2;
    return s.from+(s.to-s.from)*mix;
  }
  function animate(now) {
    frame=0;
    for (const [title,s] of lit) {
      if (!title.isConnected) {remove(title);continue;}
      if (s.value===s.to) continue;
      const value=sample(s,now);
      if (value===0 && !s.to) remove(title);
      else paint(title,s,value);
      if (value!==s.to && !frame) frame=requestAnimationFrame(animate);
    }
  }
  function intensity(title,level) {
    const s=lit.get(title);
    if (!title.isConnected || still.matches || touchMarks.matches || !title.matches('.mm-type')) {
      if (level && title.isConnected) {s.to=level;paint(title,s,level);}
      else remove(title);
      return;
    }
    if (level===s.to) return;
    const now=performance.now();
    // Pointer moves may run before this frame's paint callback.
    if (s.value!==s.to) paint(title,s,sample(s,now));
    if (!level && !s.value) {remove(title);return;}
    s.from=s.value;
    s.to=level;
    s.start=now;
    s.duration=level>s.value ? 110 : 560;
    if (!frame) frame=requestAnimationFrame(animate);
  }
  function warm(title, level, x, y, em) {
    if (!lit.has(title)) {
      lit.set(title,{value:0,to:0});
      title.style.setProperty('--mm-warm','0');
      title.setAttribute('data-lit','');
    }
    title.style.setProperty('--ink-x',x.toFixed(1)+'px');
    title.style.setProperty('--ink-y',y.toFixed(1)+'px');
    title.style.setProperty('--ink-tile',Math.max(18,em*.60).toFixed(1)+'px');
    intensity(title,level);
  }
  function target(point, {focus=null,scope=null,band=0,contact=null} = {}) {
    const next = new Set();
    for (const title of focus ? [focus] : point ? titles : []) {
      // The Home deck has its own continuous light curve. A second, screen-space
      // highlight would blink as a moving title enters or leaves the centre.
      if ((band && title.classList.contains('home-type')) ||
          (touchMarks.matches && title.classList.contains('mm-ink-mark'))) continue;
      if (!eligible(title) || (scope && !scope.contains(title))) continue;
      // A chevron samples the light across its link or disclosure, scaled to the small mark.
      const owner = title.matches('.mm-ink-mark') && title.closest('a,summary,button,.comparison');
      const box = (owner || title).getBoundingClientRect();
      if (!box.width || !box.height || box.right<=0 || box.left>=innerWidth) continue;
      if (band) {
        if (Math.max(box.top-point.y,point.y-box.bottom,0)>band && (!contact || boxDistance(box,contact)>MAX_REACH)) continue;
      } else if (point && boxDistance(box,point)>MAX_REACH) continue;
      let m = metrics.get(title);
      if (!m || m.width !== box.width || m.height !== box.height || m.text !== title.textContent) {
        m = measure(title,box); metrics.set(title,m);
      }
      const local = point ? {x:point.x-box.left,y:point.y-box.top} : {x:box.width*.45,y:box.height*.66};
      let level=focus ? 1 : 0, best=null;
      for(const word of m.words) {
        if(focus)break;
        const gap=band ? Math.max(word.top-local.y,local.y-word.bottom,0) : boxDistance(word,local);
        const amount=smooth(Math.max(0,1-gap/(band || m.reach)));
        if(amount>level){level=amount;best=word;}
      }
      if(band && best) {
        local.x=Math.min(best.right,Math.max(best.left,local.x));
        local.y=Math.min(best.bottom,Math.max(best.top,local.y));
      }
      if(contact) {
        const at={x:contact.x-box.left,y:contact.y-box.top};
        let nearest=Infinity;
        for(const word of m.words)nearest=Math.min(nearest,boxDistance(word,at));
        const direct=smooth(Math.max(0,1-nearest/m.reach));
        if(direct>=level){level=direct;local.x=at.x;local.y=at.y;}
      }
      if(level<.008)continue;
      next.add(title);
      if (owner) {
        const mark = title.getBoundingClientRect();
        local.x = local.x / box.width * mark.width;
        local.y = local.y / box.height * mark.height;
      }
      warm(title,level,local.x,local.y,m.em);
    }
    for (const title of lit.keys()) if (!next.has(title)) intensity(title,0);
  }
  function clear() {
    for (const title of lit.keys()) {
      if (document.hidden) remove(title);
      else intensity(title,0);
    }
  }
  function invalidate() {metrics = new WeakMap();}
  return {target,clear,invalidate};
}

