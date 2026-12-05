// Recessed or moving slides do not receive foreground highlights.
const SLIDE = '.home-card,.gallery-slide,.showcase-card[data-slide]';
export const MOVING = '[data-mm-slider].is-moving';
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
  if (!available(element) || element.closest(MOVING)) return false;
  const slide = slideOf(element);
  return !slide || (slide.dataset.active === 'true' && slide.getAttribute('aria-hidden') !== 'true');
}

const faceSelector = ':scope > :is(.mm-slide-face,.flow-face,.tile-frame,.answer-face,.mm-ready-face)';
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

// A tilted card is a trapezoid on screen. Keep the homogeneous coordinate
// so a point on a screen-space segment can be mapped back to the bevel.
export function projectedOutline(card, face=faceOf(card)) {
  const box=face.getBoundingClientRect(), w=face.offsetWidth, h=face.offsetHeight;
  if (!w || !h || !box.width || !box.height) return [];
  const css=getComputedStyle(card), [ox,oy]=css.transformOrigin.split(' ').map(parseFloat);
  const matrix=new DOMMatrixReadOnly(css.transform==='none' ? undefined : css.transform);
  const project=(x,y)=>{
    const p=matrix.transformPoint({x:x-ox,y:y-oy,z:0,w:1});
    return {x:p.x/p.w,y:p.y/p.w,w:p.w,lx:x,ly:y};
  };
  const corners=[project(0,0),project(w,0),project(w,h),project(0,h)];
  const xs=corners.map(v=>v.x), ys=corners.map(v=>v.y);
  const left=Math.min(...xs), top=Math.min(...ys);
  const sx=box.width/(Math.max(...xs)-left), sy=box.height/(Math.max(...ys)-top);
  return outlinePoints(getComputedStyle(face).clipPath,w,h).map(pt=>{
    const v=project(pt.x,pt.y);
    v.x=box.left+(v.x-left)*sx; v.y=box.top+(v.y-top)*sy;
    return v;
  });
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
    const targets = [...node.querySelectorAll('.mm-tab,.mm-type')];
    if (node.matches('.mm-tab,.mm-type')) targets.push(node);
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

