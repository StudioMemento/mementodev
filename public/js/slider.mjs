import { clamp, EDGE, deckGeometry, deckPose, deckTransform, projectedFold } from './effects/deck-pose.mjs';
import { setDeckMoving, setDeckFrame } from './effects/surface-targets.mjs';
import { MEDIA } from './media.mjs';

const wrap = (value, length) => ((value % length) + length) % length;
const shortest = (value, length) => wrap(value + length / 2, length) - length / 2;
const SPRING = .019; // critically damped, in inverse milliseconds
const fields = 'input,textarea,select,[contenteditable=true],[data-no-swipe]';

function inputTime(event) {
  const stamp = event.timeStamp;
  if (!Number.isFinite(stamp) || stamp <= 0) return performance.now();
  return stamp > 1e12 ? stamp - (performance.timeOrigin || Date.now() - performance.now()) : stamp;
}

function hydrateImages(item, full) {
  if (!item.loaded && item.blur) {
    const art = item.card.querySelector('[data-slider-art]');
    const source = art?.dataset.preview || art?.dataset.src || art?.currentSrc || art?.getAttribute('src');
    if (source) item.blur.style.setProperty('--mm-blur-image', 'url(' + JSON.stringify(new URL(source, document.baseURI).href) + ')');
  }
  for (const source of item.card.querySelectorAll('picture source[data-srcset]')) {
    source.srcset = source.dataset.srcset;
    delete source.dataset.srcset;
  }
  for (const image of item.images) {
    image.loading = 'eager';
    if (!full && image.dataset.preview) {
      if (!image.hasAttribute('src')) image.src = image.dataset.preview;
      continue;
    }
    if (image.dataset.srcset) {
      image.srcset = image.dataset.srcset;
      delete image.dataset.srcset;
    }
    if (image.dataset.src) {
      image.src = image.dataset.src;
      delete image.dataset.src;
    }
  }
}

// Only the front slide competes with the first paint; neighbours load once the page has
// finished loading and the main thread is idle (Home fetched all five photos at once).
let pageSettled = document.readyState === 'complete';
const waitingSliders = new Set();
if (!pageSettled) addEventListener('load', () => {
  const settle = () => { pageSettled = true; for (const slider of waitingSliders) slider.render(); waitingSliders.clear(); };
  // Two more portraits are needed as soon as the first swipe crosses
  // its midpoint. Start once the visible images finish, even on a busy GPU.
  if ([...waitingSliders].some(slider => slider.vertical && !slider.saveData)) settle();
  else if (typeof requestIdleCallback === 'function') requestIdleCallback(settle, {timeout:1200});
  else setTimeout(settle, 200);
}, {once:true});

// Slides own content and activation. The rail owns input, continuous position,
// momentum, projection and focus. A step is one original item, including in short loops.
export class Slider {
  constructor(element, {
    cards = ':scope > .carousel-stage > *', axis = 'x', active = 0, loop = true,
    threeVisible = false, linear = false, wheel = true, fit, paintCard, onSelect, onSettle, onCommit, onOpen
  } = {}) {
    this.element = element;
    this.cards = [...element.querySelectorAll(cards)];
    this.count = this.cards.length;
    this.vertical = axis === 'y';
    this.touch = matchMedia(MEDIA.touchAny).matches;
    // A horizontal touch deck is a set of fixed-width layers. The video,
    // picture, text and click target always travel together.
    this.strip = !this.vertical && (linear || this.touch || matchMedia(MEDIA.phone).matches);
    this.opening = element.hasAttribute('data-opening-deck');
    this.gallery = element.classList.contains('gallery-carousel');
    this.planar = !this.vertical && !this.strip && !paintCard;
    if (this.strip) element.dataset.mmStrip = '';
    this.threeVisible = threeVisible;
    this.loop = loop && this.count > 1;
    this.fit = fit;
    Object.assign(this, {paintCard, onSelect, onSettle, onCommit, onOpen});
    this.active = this.count ? wrap(active, this.count) : 0;
    this.current = this.target = this.active;
    this.velocity = this.raf = this.wheelTimer = 0;
    this.suppressClick = false;
    this.motion = this.pointer = this.wheelInput = null;
    this.suspended = this.focusAfterSettle = false;
    this.reduced = matchMedia(MEDIA.reducedMotion);
    this.saveData = !!navigator.connection?.saveData;
    this.controller = new AbortController();
    this.visible = new Set();
    this.byNode = new WeakMap();

    const nodes = [...this.cards];
    // Preserve real pagination and URLs. Extra DOM slots exist only for a collection
    // of 2–5 items, when one face must enter before its opposite copy leaves.
    while (this.loop && nodes.length < (this.strip ? 5 : threeVisible ? 3 : 2 * EDGE)) {
      for (const original of this.cards) {
        const copy = original.cloneNode(true);
        copy.querySelectorAll('.mm-edge').forEach(edge=>edge.remove());
        copy.removeAttribute('data-mm-hover');
        copy.removeAttribute('id');
        for (const child of copy.querySelectorAll('[id]')) child.removeAttribute('id');
        original.parentElement.append(copy);
        nodes.push(copy);
      }
    }
    this.items = nodes.map((card, slot) => {
      card.hidden = false;
      card.dataset.sliderCard = '';
      card.dataset.active = 'false';
      card.removeAttribute('aria-current');
      if (card.hasAttribute('aria-pressed')) card.setAttribute('aria-pressed', 'false');
      const primary = card.querySelector('[data-slide-primary]') || card;
      card.tabIndex = primary.tabIndex = -1;
      card.setAttribute('aria-hidden', 'true');
      card.style.visibility = 'hidden';
      const controls = [...card.querySelectorAll('[data-slide-control]')];
      for (const control of controls) { control.inert = true; control.tabIndex = -1; }
      const item = {card, primary, slot, index:slot % this.count, controls, loaded:0, active:false,
        images:[...card.querySelectorAll('img')], blur:card.querySelector('.mm-slide-blur')};
      if (primary.hasAttribute('aria-pressed')) primary.setAttribute('aria-pressed', 'false');
      this.byNode.set(card, item);
      return item;
    });
    element.dataset.mmSlider = axis;
    // Keep a stable set of compositing layers near the viewport. Changing
    // will-change at pointer-up can discard the WebKit tile backing mid-frame.
    if (typeof IntersectionObserver !== 'undefined') {
      this.proximity = new IntersectionObserver(([entry])=>{
        this.near = entry.isIntersecting;
        element.toggleAttribute('data-mm-near',this.near);
        if(this.near) this.render();
      },{rootMargin:'240px 0px'});
      this.proximity.observe(element);
    }
    this.measure();
    element.querySelector('.carousel-stage')?.setAttribute('data-positioned', '');
    this.resizeFrame = 0;
    this.observer = new ResizeObserver(() => this.scheduleMeasure());
    this.observer.observe(element);
    if (this.cards[0]) this.observer.observe(this.cards[0]);
    this.listen(window, 'resize', () => this.scheduleMeasure(), {passive:true});
    this.listen(element, 'dragstart', event => event.preventDefault());
    this.installInput();
    if (wheel) this.listen(element, 'wheel', event => this.wheel(event), {passive:false});
    this.listen(element, 'click', event => this.click(event), {capture:true});
    this.listen(element, 'keydown', event => this.key(event));
    this.listen(window, 'blur', () => this.cancelInput());
    this.listen(document, 'visibilitychange', () => { if (document.hidden) this.cancelInput(); });
    this.listen(document, 'memento:overlay-change', () => {
      const modal = [...document.querySelectorAll('dialog[open]')].at(-1);
      this.suspended = !!modal && !modal.contains(element);
      if (this.suspended) {
        this.cancelInput();
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      } else if (this.motion) this.requestFrame();
    });
    this.listen(this.reduced, 'change', () => { if (this.reduced.matches && this.motion === 'settle') this.finish(); });
  }

  listen(target, type, handler, options = {}) {
    target.addEventListener(type, handler, {...options, signal:this.controller.signal});
  }
  mod(value) { return this.count ? wrap(value, this.count) : 0; }
  scheduleMeasure() {
    if (this.resizeFrame) return;
    this.resizeFrame = requestAnimationFrame(() => { this.resizeFrame = 0; this.measure(); });
  }
  measure() {
    if (!this.count) return;
    this.fit?.();
    const first = this.cards[0], box = getComputedStyle(first);
    const width = box.boxSizing === 'border-box' ? parseFloat(box.width) || first.offsetWidth : first.offsetWidth;
    const height = box.boxSizing === 'border-box' ? parseFloat(box.height) || first.offsetHeight : first.offsetHeight;
    const room = this.vertical ? this.element.clientHeight : this.element.clientWidth;
    const compact = this.threeVisible || box.getPropertyValue('--mm-visible-cards').trim() === '3';
    if (!width || !height || !room || (width === this.width && height === this.height && room === this.room && compact === this.geometry?.compact)) return;
    Object.assign(this, {width, height, room});
    const size = this.vertical ? height : width;
    this.geometry = deckGeometry(size, room, compact);
    if (this.strip) {
      this.geometry.edge = Math.min(2.5, Math.max(2, (room / size + 1) / 2 + .35));
      this.stride = width + clamp(Math.round(width * .025), 6, 12);
    } else this.stride = Math.max(40, this.geometry.stride);
    // The fade follows the rail and its available room, even mid-swipe.
    const flank = this.geometry.gutter * size;
    this.element.style.setProperty('--mm-fan-width', flank + 'px');
    this.element.style.setProperty('--mm-fan-inset', Math.max(0, (room - size) / 2 - flank) + 'px');
    // Keep the content under the finger through a change of orientation or browser chrome.
    const held = this.pointer;
    if (held?.lock === 'rail') held.along = this.coordinate(held.last) - (held.start - this.target) * this.stride;
    this.render();
  }
  render() {
    if (!this.geometry) return;
    const nearest = Math.round(this.current);
    // During a touch the continuous pose alone controls the visible focus.
    // Commit the ARIA state, announcement and effects once, at rest.
    const holding = (this.strip || this.touch) && (this.motion !== null || this.pointer !== null);
    const active = this.loop ? this.mod(nearest) : clamp(nearest, 0, this.count - 1);
    const next = new Set(), length = this.items.length;
    if (!holding && active !== this.active && this.element.contains(document.activeElement) && document.activeElement.closest('[data-slider-card]')) {
      this.focusAfterSettle = true;
      if (!this.element.hasAttribute('tabindex')) this.element.tabIndex = -1;
      this.element.focus({preventScroll:true});
    }
    const edge = this.geometry.edge;
    for (let slot = Math.floor(this.current - edge); slot <= Math.ceil(this.current + edge); slot++) {
      const distance = slot - this.current, amount = Math.abs(distance);
      if (!this.loop && (slot < 0 || slot >= length)) continue;
      const item = this.items[this.loop ? wrap(slot, length) : slot];
      const front = slot === nearest;
      const warm = this.near && (this.strip || this.touch) && amount <= 2.5;
      const quality = front || (!this.saveData && (warm || this.vertical || amount < (this.near ? 2.45 : 1.65))) ? 2 : 1;
      if (item.loaded < quality && (amount < edge || (!this.saveData && amount <= edge + .5))) {
        // On Home the two folded photographs are visible on first paint.
        // Fetch them at low priority while leaving hidden images for idle time.
        const firstWing=!this.saveData && (this.opening ? amount < edge : (this.vertical || warm) && amount<=1);
        if (!front && !firstWing && !pageSettled && !this.pointer) waitingSliders.add(this);
        else {
          if (this.vertical && !front) {
            for(const image of item.images) image.fetchPriority='low';
          }
          hydrateImages(item, quality === 2);
          item.loaded = quality;
          if ((this.vertical || this.near) && quality===2) {
            for (const image of item.images) image.decode?.().catch(()=>{});
          }
        }
      }
      if (amount >= edge || (this.threeVisible && !this.strip && !this.touch && Math.abs(slot - nearest) > 1)) continue;
      next.add(item);
      if (!this.visible.has(item)) {
        item.card.style.visibility = 'visible';
        item.card.setAttribute('data-slide-visible', '');
      }
      if (!holding && item.active !== front) this.mark(item, front);
      // A projected gallery lies on a single plane. Sort the *whole* card
      // (including the rim outside its photo) by distance, even at the seam.
      if (this.gallery) {
        const layer = front ? 5 : amount < 1.5 ? 4 : amount < 2.5 ? 3 : 2;
        if (layer !== item.layer) { item.layer=layer; item.card.style.zIndex=String(layer); }
      }
      if (this.strip) {
        const style = item.card.style;
        const x = distance * this.stride;
        const k = Math.min(1, amount);
        const focus = 1 - k * k * (3 - 2 * k);
        // Keep the content layer intact even through the loop seam.
        // Only a fully offstage card can change sides.
        if (x !== item.x) {
          item.x = x;
          style.transform = 'translate3d(calc(-50% + ' + x.toFixed(3) + 'px),-50%,0)';
        }
        if (item.focus !== focus) {
          item.focus = focus;
          style.setProperty('--slide-focus', focus.toFixed(3));
          style.setProperty('--mm-depth-alpha', (1 - focus).toFixed(3));
        }
        continue;
      }
      const pose = deckPose(distance, this.geometry), style = item.card.style;
      // The outside face is transparent at the instant its slot changes sides.
      const fadeEnd = this.threeVisible ? 1.5 : edge;
      const t = clamp((fadeEnd - amount) * 2, 0, 1);
      const alpha = t * t * (3 - 2 * t);
      if (alpha !== item.alpha) { item.alpha=alpha; style.opacity=String(alpha); }
      if (!this.touch && !this.planar) style.zIndex = String(front ? 4 : amount < 1.5 ? 3 : 2);
      const side = pose.sign < 0 ? 'before' : 'after';
      if (item.card.dataset.depthSide !== side) item.card.dataset.depthSide = side;
      // The photograph, contact shadow and illuminated path use this exact pose.
      if (item.focus!==pose.focus) {
        item.focus=pose.focus;
        style.setProperty('--slide-focus',pose.focus.toFixed(3));
        if(!this.vertical) style.setProperty('--mm-depth-alpha',pose.shadow.toFixed(3));
      }
      style.transform = this.planar
        ? projectedFold(pose, this.geometry)
        : this.paintCard?.(item.card, pose, this.geometry) ?? deckTransform(pose, this.geometry, this.vertical);

    }
    for (const item of this.visible) {
      if (next.has(item)) continue;
      item.card.style.visibility = 'hidden';
      item.card.removeAttribute('data-slide-visible');
      if (item.active && !holding) this.mark(item, false);
    }
    this.visible = next;
    // Keep both neighbours ready to turn. Projected outer wings participate
    // in desktop proximity only while the deck is at rest.
    const center = this.loop ? wrap(nearest,length) : active;
    const adjacent = [center,center-1,center+1].map(i=>this.items[this.loop ? wrap(i,length) : i])
      .filter(item=>next.has(item)).map(item=>item.card);
    setDeckFrame(this.element,this.width,this.height,adjacent,next);
    // A long fling may have taken the original slot out of the paint set.
    if (!holding && this.committed && !next.has(this.committed) && this.committed.active)
      this.mark(this.committed,false);
    if (!holding) this.committed=this.items[center];
    if (!holding && active !== this.active) {
      this.active = active;
      this.onSettle?.(active);
      this.element.dispatchEvent(new CustomEvent('memento:slide-active', {bubbles:true}));
    }
  }
  mark(item, active) {
    item.active = active;
    const {card, primary} = item;
    card.dataset.active = String(active);
    primary.tabIndex = active ? 0 : -1;
    card.setAttribute('aria-hidden', String(!active));
    if (active) card.setAttribute('aria-current', 'true'); else card.removeAttribute('aria-current');
    if (primary.hasAttribute('aria-pressed')) primary.setAttribute('aria-pressed', String(active));
    for (const control of item.controls) { control.inert = !active; control.tabIndex = active ? 0 : -1; }
  }
  requestFrame() {
    if (this.raf || this.suspended) return;
    this.previous = performance.now();
    setDeckMoving(this.element, true);
    this.raf = requestAnimationFrame(time => this.frame(time));
  }
  frame(time) {
    this.raf = 0;
    // Coalesce input to one paint. Late frames (image decode, background
    // tabs) must pass through the same intermediate poses as normal frames.
    const elapsed = Math.max(0, time - this.previous);
    const dt = clamp(elapsed, 1, this.touch ? 64 : 30);
    this.previous = time;
    const gap = this.target - this.current;
    if (this.motion === 'drag' || this.motion === 'wheel') {
      const travel = this.motion === 'wheel' ? gap * (1-Math.exp(-dt/36)) : gap;
      const delta = this.strip && this.motion === 'drag' ? travel : clamp(travel, -.18, .18);
      this.current += delta;
      this.velocity = delta / dt;
      this.render();
      if (Math.abs(this.target-this.current) * this.geometry.size > .12)
        this.raf=requestAnimationFrame(stamp=>this.frame(stamp));
      return;
    }
    if (this.motion !== 'settle') return;
    // The critically damped spring is analytic. Integrate actual elapsed
    // time for a single horizontal step, even when a frame is late. Only
    // bound the angular speed on longer jumps and the vertical home deck.
    const step = !this.vertical && Math.abs(gap) <= 1.001
      ? Math.min(elapsed, 850)
      : Math.min(dt, .2 / Math.max(.001, Math.abs(this.velocity), Math.abs(gap)*SPRING*.45));
    const offset = this.current - this.target;
    const blend = this.velocity + SPRING * offset, decay = Math.exp(-SPRING * step);
    this.current = this.target + (offset + blend * step) * decay;
    this.velocity = (this.velocity - SPRING * blend * step) * decay;
    if (Math.abs(this.current - this.target) * this.geometry.size < .35 && Math.abs(this.velocity) * this.geometry.size < .006) {
      this.finish();
      return;
    }
    this.render();
    this.raf = requestAnimationFrame(stamp => this.frame(stamp));
  }
  stopFrame() {
    cancelAnimationFrame(this.raf);
    this.motion = null;
    this.raf = 0;
  }
  finish() {
    if (!this.count) return;
    this.stopFrame();
    const rounded = Math.round(this.target);
    this.target = this.current = this.loop ? wrap(rounded, this.items.length) : clamp(rounded, 0, this.count - 1);
    this.velocity = 0;
    this.render();
    setDeckMoving(this.element, false);
    this.onCommit?.(this.active);
    if (this.focusAfterSettle) {
      this.items[this.current].primary.focus({preventScroll:true});
      this.focusAfterSettle = false;
    }
  }
  settle(to, speed = 0, silent = false) {
    if (!this.count) return;
    this.clearWheel();
    this.target = this.loop ? Math.round(to) : clamp(Math.round(to), 0, this.count - 1);
    if (!silent) this.onSelect?.(this.mod(this.target));
    const gap = this.target - this.current;
    // This bound makes the final approach monotone while carrying release velocity.
    this.velocity = Math.sign(gap) * clamp(Math.sign(gap) * speed, 0, Math.abs(gap) * SPRING);
    this.motion = 'settle';
    // A queued drag frame may predate the final pointer sample.
    if (!this.vertical) this.previous = performance.now();
    if (this.reduced.matches || Math.abs(gap) < .00005) this.finish();
    else this.requestFrame();
  }
  select(index, {silent = false} = {}) {
    if (!this.count) return;
    const to = this.loop ? this.current + shortest(index - this.current, this.count) : index;
    this.settle(to, this.velocity, silent);
  }
  step(direction) {
    if (this.count > 1) this.settle(Math.round(this.target) + Math.sign(direction), this.velocity);
  }
  click(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.detail && this.suppressClick) {
      this.suppressClick = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.target.closest('[data-no-swipe]')) return;
    const item = this.byNode.get(event.target.closest('[data-slider-card]'));
    if (!item) return;
    const centered = item.active && Math.abs(this.current - Math.round(this.current)) < .06;
    if (centered && (event.target.closest('[data-slide-control],[data-domain-link],[data-slide-link]') || (!this.onOpen && item.card.matches('a[href]')))) return;
    event.preventDefault();
    event.stopPropagation();
    if (centered) this.onOpen?.(item.index);
    else this.settle(this.loop ? this.current + shortest(item.slot - this.current, this.items.length) : item.slot, this.velocity);
  }
  key(event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.target.closest(fields)) return;
    const prev = this.vertical ? 'ArrowUp' : 'ArrowLeft', next = this.vertical ? 'ArrowDown' : 'ArrowRight';
    if (![prev, next, 'Home', 'End'].includes(event.key)) {
      const item = this.byNode.get(event.target.closest('[data-slider-card]'));
      const spaceOnLinkButton = event.key === ' ' && event.target.matches('a[role=button]');
      if (item?.active && (spaceOnLinkButton || (!event.target.matches('a,button') && ['Enter', ' '].includes(event.key)))) {
        event.preventDefault();
        this.onOpen?.(item.index);
      }
      return;
    }
    event.preventDefault();
    this.focusAfterSettle = !!event.target.closest('[data-slider-card]');
    if (event.key === 'Home') this.select(0);
    else if (event.key === 'End') this.select(this.count - 1);
    else this.step(event.key === next ? 1 : -1);
  }
  coordinate(point) { return this.vertical ? point.clientY : point.clientX; }
  cross(point) { return this.vertical ? point.clientX : point.clientY; }

  installInput() {
    const root = this.element;
    const usePointers='PointerEvent' in window && CSS.supports('touch-action',this.vertical?'pan-x':'pan-y');
    const touchEvents = !usePointers && 'ontouchstart' in window;
    this.listen(root, 'pointerdown', event => {
      if (event.pointerType === 'touch' && touchEvents) return;
      if (event.isPrimary === false) { this.cancelInput(); return; }
      if (event.button !== 0 || this.pointer) return;
      this.begin(event, event.pointerId, 'pointer', event.target, inputTime(event));
    }, {passive:true});
    this.listen(root, 'pointermove', event => {
      if (!this.owns('pointer', event.pointerId)) return;
      if (this.move(event, inputTime(event)) && !root.hasPointerCapture?.(event.pointerId)) {
        try { root.setPointerCapture(event.pointerId); } catch { /* native gesture ended */ }
      }
    }, {passive:true});
    this.listen(window, 'pointerup', event => {
      if (this.owns('pointer', event.pointerId)) this.end(event, false, inputTime(event));
    }, {passive:true});
    this.listen(window, 'pointercancel', event => {
      if (this.owns('pointer', event.pointerId)) this.end(this.pointer.last, true);
    }, {passive:true});
    this.listen(root, 'lostpointercapture', event => {
      if (event.target === root && this.owns('pointer', event.pointerId)) this.end(this.pointer.last, true);
    });

    if(usePointers)return;
    // Keep the original touch target while the projected faces cross on iOS.
    this.listen(root, 'touchstart', event => {
      if (event.touches.length !== 1) { this.cancelInput(); return; }
      const touch = event.changedTouches[0];
      if (!this.pointer) {
        this.begin(touch, touch.identifier, 'touch', event.target, inputTime(event));
      }
    }, {passive:true});
    this.listen(root, 'touchmove', event => {
      if (this.pointer?.source !== 'touch') return;
      if (event.touches.length !== 1) { this.cancelInput(); return; }
      const touch = event.touches[0];
      if (touch.identifier !== this.pointer.id) return;
      if (this.move(touch, inputTime(event)) && event.cancelable) event.preventDefault();
    }, {passive:false});
    const endTouch = (event, cancelled) => {
      if (this.pointer?.source !== 'touch') return;
      const touch = Array.from(event.changedTouches).find(point => point.identifier === this.pointer.id);
      if (touch) this.end(touch, cancelled, inputTime(event));
    };
    this.listen(root, 'touchend', event => endTouch(event, false), {passive:true});
    this.listen(root, 'touchcancel', event => endTouch(event, true), {passive:true});
  }
  owns(source, id) { return this.pointer?.source === source && this.pointer.id === id; }
  begin(point, id, source, target, time) {
    this.suppressClick = false;
    if (this.suspended || this.count < 2 || !this.geometry || target.closest(fields) || (window.visualViewport?.scale || 1) > 1.01) return;
    const resume = Math.round(this.target);
    this.clearWheel();
    this.stopFrame();
    this.target = this.current;
    this.velocity = 0;
    this.pointer = {id, source, start:this.current, resume, origin:Math.round(this.current),
      along:this.coordinate(point), across:this.cross(point), last:{clientX:point.clientX, clientY:point.clientY},
      time, speed:0, lock:null};
  }
  move(point, time) {
    const p = this.pointer, along = this.coordinate(point), travel = along - p.along;
    if (p.lock === 'page') return false;
    if (!p.lock) {
      const cross = Math.abs(this.cross(point) - p.across);
      if (Math.max(Math.abs(travel), cross) < 4) return false;
      if (cross > Math.abs(travel) * 1.08) { p.lock = 'page'; return false; }
      if (Math.abs(travel) < cross * 1.08) return false;
      p.lock = 'rail';
      this.element.classList.add('is-dragging');
    }
    const dt = Math.max(4, time - p.time);
    const speed = (this.coordinate(p.last) - along) / (dt * this.stride);
    p.speed += (clamp(speed, -.025, .025) - p.speed) * (1 - Math.exp(-dt / 34));
    p.last = {clientX:point.clientX, clientY:point.clientY};
    p.time = time;
    const position = p.start - travel / this.stride;
    this.target = this.limitDrag(clamp(position, p.origin - 1, p.origin + 1));
    this.motion = 'drag';
    this.requestFrame();
    return true;
  }
  limitDrag(value) {
    if (this.loop) return value;
    const limit = clamp(value, 0, this.count - 1);
    return limit + clamp((value - limit) * .24, -.28, .28);
  }
  end(point, cancelled = false, time = performance.now()) {
    const p = this.pointer;
    if (!p) return;
    if (!cancelled && p.lock === 'rail' && this.coordinate(point) !== this.coordinate(p.last)) this.move(point, time);
    const travel = this.coordinate(point) - p.along;
    const cross = Math.abs(this.cross(point) - p.across);
    // A quick flick may arrive with its final sample only.
    const dragged = p.lock === 'rail' || (!p.lock && !cancelled && Math.abs(travel) >= 16 && Math.abs(travel) > cross * 1.15);
    this.pointer = null;
    this.element.classList.remove('is-dragging');
    if (p.source === 'pointer' && this.element.hasPointerCapture?.(p.id)) this.element.releasePointerCapture(p.id);
    // A delayed compatibility click belongs to this drag until another real contact starts.
    if (dragged) this.suppressClick = true;
    if (!dragged || cancelled) {
      if (this.motion || Math.abs(this.current - p.resume) > .00005 || this.element.classList.contains('is-moving')) this.settle(p.resume, 0, true);
      return;
    }
    const idle = time - p.time;
    const speed = clamp(p.speed * Math.exp(-Math.max(0, idle - 22) / 48), -.016, .016);
    // A flick may finish before its last sample is displayed. The gesture
    // chooses a destination, while the spring starts at the last painted pose.
    const deliberate = Math.abs(travel) >= clamp(this.stride * .17, 23, 52);
    const flick = Math.abs(travel) >= 16 && (Math.abs(speed) > .0011 || !p.lock);
    const choice = deliberate || flick ? p.origin - Math.sign(travel) : p.origin;
    this.settle(choice, clamp(speed,-.006,.006));
  }
  cancelInput() {
    if (this.pointer) this.end(this.pointer.last, true);
    if (this.wheelInput) this.settle(Math.round(this.current), 0, true);
  }
  clearWheel() {
    clearTimeout(this.wheelTimer);
    this.wheelInput = null;
  }
  wheel(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || this.pointer || this.suspended || this.count < 2 || event.target.closest(fields)) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.room : 1;
    const shifted = !this.vertical && event.shiftKey && !event.deltaX;
    const along = (this.vertical || shifted ? event.deltaY : event.deltaX) * unit;
    const cross = (shifted ? 0 : this.vertical ? event.deltaX : event.deltaY) * unit;
    if (!Number.isFinite(along) || Math.abs(along) < .1 || Math.abs(along) <= Math.abs(cross) * 1.08) return;
    if (event.cancelable) event.preventDefault();
    if (!this.wheelInput) {
      this.stopFrame();
      this.wheelInput = {origin:Math.round(this.current),pixels:0,lastSign:0};
      this.target = this.current;
    }
    const wheel = this.wheelInput, sign = Math.sign(along);
    if (wheel.lastSign && wheel.lastSign !== sign) {
      wheel.origin = Math.round(this.current);
      wheel.pixels = 0;
      this.target = this.current;
    }
    wheel.lastSign = sign;
    wheel.pixels += along;
    const gain = event.deltaMode === 1 ? 1/74 : event.deltaMode === 2 ? 1/this.room : 1/Math.max(150,this.stride*.66);
    this.target = this.limitDrag(this.target + clamp(along*gain,-1,1));
    this.motion = 'wheel';
    this.requestFrame();
    clearTimeout(this.wheelTimer);
    this.wheelTimer = setTimeout(() => {
      let to = Math.round(this.target);
      if (to === wheel.origin && Math.abs(wheel.pixels) >= 24) to += sign;
      this.settle(to,this.velocity);
    }, 112);
  }
  destroy() {
    this.controller.abort();
    waitingSliders.delete(this);
    this.proximity?.disconnect();
    this.element.removeAttribute('data-mm-near');
    this.observer.disconnect();
    cancelAnimationFrame(this.resizeFrame);
    this.stopFrame();
    this.clearWheel();
    const p = this.pointer;
    this.pointer = null;
    if (p?.source === 'pointer' && this.element.hasPointerCapture?.(p.id)) this.element.releasePointerCapture(p.id);
    for (const item of this.items.slice(this.count)) item.card.remove();
    this.element.classList.remove('is-dragging');
    setDeckMoving(this.element, false);
    delete this.element.dataset.mmSlider;
    delete this.element.dataset.mmStrip;
    this.element.style.removeProperty('--mm-fan-width');
    this.element.style.removeProperty('--mm-fan-inset');
  }
}

// Dots under a slider: a click selects, the arrow keys move the focus and the selection together.
export function bindDots(element, slider, {attribute = 'dot', state = 'aria-pressed', signal} = {}) {
  const buttons = [...element.querySelectorAll(`[data-${attribute}]`)];
  let current = buttons.findIndex(button => button.getAttribute(state) === 'true');
  const update = index => {
    if (index === current) return;
    buttons[current]?.setAttribute(state, 'false');
    buttons[index]?.setAttribute(state, 'true');
    current = index;
  };
  element.addEventListener('click', event => {
    const button = event.target.closest(`[data-${attribute}]`);
    if (button) slider.select(Number(button.getAttribute(`data-${attribute}`)));
  }, {signal});
  element.addEventListener('keydown', event => {
    if (!buttons.includes(event.target) || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = buttons.indexOf(event.target);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : slider.mod(current + (event.key === 'ArrowRight' ? 1 : -1));
    buttons[next].focus({preventScroll:true});
    slider.select(next);
  }, {signal});
  return update;
}
