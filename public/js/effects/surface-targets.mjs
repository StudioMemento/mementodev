// Keep a stable coordinate system while each photograph folds around its hinge.
// deckFrames is updated by the slider itself, so no frame needs a layout read during a swipe.
// The slider can be bundled separately from site.mjs. Store its last frame on
// its element so the edge, tint and glyph passes all read the same geometry.
const frameKey = Symbol.for('memento.slider.frame');
export function setDeckFrame(deck,width,height,slides,visible) {
  deck[frameKey]={width,height,slides,visible};
}
const SLIDE = '.home-card,.gallery-slide,.showcase-card[data-slide],.short-frame[data-slide]';
export const slideOf = element => element?.closest(SLIDE);

export function setDeckMoving(deck, moving) {
  if (deck.classList.contains('is-moving') === moving) return;
  deck.classList.toggle('is-moving', moving);
  deck.dispatchEvent(new CustomEvent('memento:deck-motion', {bubbles:true, detail:{moving}}));
}

export function available(element) {
  return element?.isConnected && !element.closest('[hidden],[inert],dialog:not([open]):not([role=group])');
}

export function acceptsLight(element) {
  if (!available(element)) return false;
  const slide = slideOf(element);
  return !slide || slide.dataset.active === 'true' || slide.hasAttribute('data-slide-visible');
}

// Observe one face per deck. The SVG is shared as a design, never as a fixed
// overlay. Each adjacent slide has its own copy in its own local coordinates.
export function* surfaceGroups(cards,scope,primary=null,proximity=false) {
  const decks = new Set();
  for(const candidate of cards) {
    if(!acceptsLight(candidate) || (scope && !scope.contains(candidate))) continue;
    const deck=slideOf(candidate)?.closest('[data-mm-slider]');
    const frame=deck && deck[frameKey];
    if(frame) {
      if(decks.has(deck) || !frame.slides.length) continue;
      decks.add(deck);
      const {width,height}=frame;
      let slides=frame.slides;
      if (proximity && frame.visible.size>slides.length && !deck.classList.contains('is-moving')) {
        slides=slides.concat([...frame.visible].map(item=>item.card).filter(card=>!slides.includes(card)));
      }
      const rect=deck.getBoundingClientRect();
      if(!rect.width || !rect.height) continue;
      const left=rect.left+(rect.width-width)/2, top=rect.top+(rect.height-height)/2;
      const box={left,top,width,height,right:left+width,bottom:top+height};
      const card=slides.includes(primary) ? primary : slides[0];
      yield {card,box,slides,owner:deck};
    } else if(!slideOf(candidate) && !candidate.matches('.mm-ready-section .mm-ready')) {
      const box=faceOf(candidate).getBoundingClientRect();
      if(box.width && box.height) yield {card:candidate,box,slides:[candidate],owner:candidate};
    }
  }
}

const faceSelector = ':scope > :is(.mm-slide-face,.flow-face,.tile-frame,.answer-face,.mm-ready-face,.faq-paper,.flight-outline,.experience-stage,#frame-mount)';
export const faceOf = card => card.querySelector(faceSelector) || card;

// Resolve the polygons already used by the stylesheets, in the face's own CSS pixels.
// Their coordinates are lengths, percentages or sums of the two.
function coordinate(expression, extent) {
  const terms = expression.match(/[+-]?\s*(?:\d*\.)?\d+(?:%|px)?/g) || [];
  return terms.reduce((sum, term) => sum + parseFloat(term.replace(/\s/g, '')) * (term.endsWith('%') ? extent / 100 : 1), 0);
}
export function outlinePoints(clip, width, height) {
  if (clip?.startsWith('polygon(')) {
    const points = clip.slice(8, -1).split(',').map(vertex => {
      const pair = vertex.trim().match(/calc\([^)]*\)|[^\s]+/g);
      return pair?.length === 2 ? {x:coordinate(pair[0],width), y:coordinate(pair[1],height)} : null;
    });
    if (points.length > 2 && points.every(Boolean)) return points;
  }
  return [{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
}

// Surface glyphs are mapped only while their card is at rest and facing the viewer.
export function outlineOf(card) {
  const face = faceOf(card), box = face.getBoundingClientRect();
  return outlinePoints(getComputedStyle(face).clipPath, box.width, box.height)
    .map(p => ({x:box.left + p.x, y:box.top + p.y}));
}

export function boxDistance(box, point) {
  return Math.hypot(Math.max(box.left-point.x, 0, point.x-box.right), Math.max(box.top-point.y, 0, point.y-box.bottom));
}

// Cards and titles have the same visibility index, including content inserted by
// a dialog or by the portfolio. Painting an effect never registers another target.
export function surfaceIndex(onChange) {
  const cards = new Set(), titles = new Set();
  const group = el => el.matches('.mm-tab') ? cards : titles;
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    let changed = false;
    for (const {target,isIntersecting} of entries) {
      const set = group(target), show = isIntersecting && target.isConnected;
      if (set.has(target) === show) continue;
      if (show) set.add(target); else set.delete(target);
      changed = true;
    }
    if (changed) onChange();
  }, {rootMargin:'210px'}) : null;
  function visit(node, add) {
    if (node.nodeType !== 1 || node.matches('.mm-edge,.mm-static-edge')) return false;
    const selector = '.mm-tab,.mm-type,.mm-ink-mark';
    const targets = [...node.querySelectorAll(selector)];
    if (node.matches(selector)) targets.push(node);
    for (const el of targets) {
      if (add) {
        if (observer) observer.observe(el); else group(el).add(el);
      } else {
        observer?.unobserve(el);
        group(el).delete(el);
      }
    }
    return targets.length > 0;
  }
  visit(document.body, true);
  new MutationObserver(records => {
    let changed = false;
    for (const record of records) {
      for (const node of record.removedNodes) changed = visit(node, false) || changed;
      for (const node of record.addedNodes) changed = visit(node, true) || changed;
    }
    if (changed) onChange();
  }).observe(document.body, {childList:true, subtree:true});
  return {cards,titles};
}

