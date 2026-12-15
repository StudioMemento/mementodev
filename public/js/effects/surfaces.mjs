import { edgeLight } from './edge-light.mjs';
import { typeLight, phoneLightBand } from './type-light.mjs';
import { glyphSurfaces } from './glyph-surfaces.mjs';
import { acceptsLight, surfaceGroups, surfaceIndex } from './surface-targets.mjs';
import { MEDIA } from '../media.mjs';

export function mountSurfaces(field) {
  const forced = matchMedia(MEDIA.forcedColors);
  const reduced = matchMedia(MEDIA.reducedMotion);
  const touch = matchMedia(MEDIA.touch);
  const {cards,titles} = surfaceIndex(changed);
  const edges = edgeLight(cards), ink = typeLight(titles);
  const glyphs = field && glyphSurfaces(field,{cards,feed:edges.feed});
  let frame = 0, pointer = null, keyboard = null, press = null, trail = null;
  let hovered = new Set(), tinted = new Set();
  let contact=null,contactTimer=0,usingKeys=false,touchInput=touch.matches;
  function forgetContact() {clearTimeout(contactTimer);contact=null;}

  function hover(next) {
    for (const el of hovered) if (!next.has(el)) el.removeAttribute('data-mm-hover');
    for (const el of next) if (!hovered.has(el)) el.setAttribute('data-mm-hover','');
    hovered = next;
  }
  function releaseTint() {
    for(const owner of tinted)owner.style.removeProperty('--mm-focus-saturation');
    tinted.clear();
  }
  function clear() {
    releaseTint();
    hover(new Set());
    edges.clear(); ink.clear(); glyphs?.release();
  }
  function phoneFocus(scope) {
    const {point,half}=phoneLightBand(),cy=point.y,matches=[],exposures=[];
    // All layout reads precede the colour and light writes. Work once per
    // slider, even on a long project with dozens of photographs.
    const gaps=new Map();
    for(const group of surfaceGroups(cards,scope)) {
      const {box,owner}=group;
      if(box.right<=0 || box.left>=innerWidth)continue;
      // Measure in rows. One row away from the centre retains a third of
      // the exposure. Very tall panels stay lit while the centre is inside.
      const distance=Math.abs(box.top+box.height/2-cy);
      const parent=owner.parentElement;
      if (!gaps.has(parent)) gaps.set(parent,parseFloat(getComputedStyle(parent).rowGap) || 14);
      const pitch=Math.max(102,Math.min(box.height+gaps.get(parent),innerHeight*.5));
      const inset=Math.max(0,(box.height-pitch)*.5);
      const t=Math.max(0,Math.min(1,1-((distance-inset)/pitch-.12)/1.44));
      const exposure=t*t*(3-2*t);
      exposures.push([owner,exposure.toFixed(3)]);
      if(exposure>.012)matches.push({...group,y:Math.max(box.top,Math.min(box.bottom,cy)),strength:.78*exposure});
    }
    const visible=new Set(exposures.map(([owner])=>owner));
    for(const owner of tinted)if(!visible.has(owner))owner.style.removeProperty('--mm-focus-saturation');
    tinted=visible;
    for(const [owner,value] of exposures) {
      if(owner.style.getPropertyValue('--mm-focus-saturation')!==value)
        owner.style.setProperty('--mm-focus-saturation',value);
    }
    hover(new Set(matches.map(m=>m.card)));
    edges.band(matches);
    ink.target(point,{scope,band:half,contact:press && !press.drag ? press : contact});
  }
  function paint() {
    frame = 0;
    if (document.hidden || forced.matches) {clear();return;}
    const modal = document.documentElement.hasAttribute('data-mm-modal');
    const scope = modal ? (document.fullscreenElement || document.webkitFullscreenElement || [...document.querySelectorAll('dialog[open]')].at(-1)) : null;
    if (modal && !scope) {clear();return;}
    if (touchInput && !keyboard) {phoneFocus(scope);return;}
    if(tinted.size)releaseTint();
    const held = press?.drag && press.deck?.classList.contains('is-moving') ? press.deck : null;
    const target = keyboard || held || (pointer && document.elementFromPoint(pointer.x,pointer.y));
    if (!target || (press?.drag && !held) || target.closest('.mm-header,.mm-lang,.mm-dock,.mm-scrollbar') || (scope && !scope.contains(target))) {
      hover(new Set()); edges.target(null); ink.target(null); trail = null;
      return;
    }
    const moving = held || target.closest('[data-mm-slider].is-moving');
    const card = moving?.querySelector('[data-active=true]') || target.closest('.mm-tab');
    const primary = card && acceptsLight(card) ? card : null;
    hover(new Set(primary ? [primary] : []));
    let point = held ? press : pointer;
    if (keyboard) {
      const box = target.getBoundingClientRect();
      point = {x:box.left+box.width*.4,y:box.bottom-1};
    }
    edges.target(point,{primary,hints:!keyboard && !held,scope});
    const focus = keyboard && (target.closest('.mm-ink-mark,.mm-type') || target.querySelector('.mm-ink-mark,.mm-type') || primary?.querySelector('.mm-type'));
    ink.target(keyboard ? null : pointer,{focus,scope});
    if (!moving && glyphs && pointer && !keyboard && !scope && !reduced.matches && trail) {
      glyphs.move(primary,pointer.x,pointer.y,trail.distance);
    }
    trail = null;
  }
  const quietScroll=document.documentElement.dataset.mementoNative==='levelup'
  let settleTimer=0
  function schedule() {
    if(settleTimer)return
    if (!frame && !document.hidden && !forced.matches) frame = requestAnimationFrame(paint);
  }
  function changed() {
    ink.invalidate();
    schedule();
  }
  function reset() {
    cancelAnimationFrame(frame); frame = 0;
    pointer = keyboard = press = trail = null;usingKeys=false;forgetContact();
    clear();
  }
  function move(event) {
    if (event.isPrimary === false) return;
    const x = event.clientX, y = event.clientY;
    if (press?.id === event.pointerId && Math.hypot(x-press.x,y-press.y)>7) press.drag = true;
    if (event.pointerType === 'touch' || (event.pointerType === 'pen' && touch.matches)) return;
    touchInput=false;
    const distance = pointer ? Math.hypot(x-pointer.x,y-pointer.y) : 0;
    if (distance) trail = {distance:Math.min(240,(trail?.distance || 0)+distance)};
    pointer = {x,y}; keyboard = null;
    schedule();
  }
  document.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerdown',event => {
    if (event.isPrimary === false) {
      if (press && event.pointerType === 'touch') press.drag = true;
      return;
    }
    if (event.button !== 0) return;
    keyboard = null;usingKeys=false;forgetContact();
    press = {id:event.pointerId,x:event.clientX,y:event.clientY,target:event.target,deck:event.target.closest('[data-mm-slider]'),drag:false};
    touchInput=event.pointerType==='touch' || (event.pointerType==='pen' && touch.matches);
    if (touchInput) {
      pointer = null;
      schedule();
    } else move(event);
  },{capture:true,passive:true});
  document.addEventListener('pointerup',event => {
    if (press?.id !== event.pointerId) return;
    const {x,y,target,drag} = press;
    const tap = !drag && Math.hypot(event.clientX-x,event.clientY-y) <= 7;
    if(tap && !reduced.matches && !forced.matches && !target.closest('.mm-scrollbar')) {
      const finger=event.pointerType==='touch' || (event.pointerType==='pen' && touch.matches);
      const card=target.closest('.mm-tab');
      if(card && acceptsLight(card)) edges.flash(card,{x,y},finger ? .54 : .62,finger);
      if(finger) {
        contact={x,y};
        contactTimer=setTimeout(()=>{contact=null;schedule();},270);
      }
      field?.impulse(x,y,{input:true});
    }
    press = null;
    if (event.pointerType === 'mouse') move(event); else schedule();
  },{capture:true,passive:true});
  document.addEventListener('pointercancel',() => {press = pointer = trail = null;schedule();},{passive:true});
  document.addEventListener('pointerout',event => {
    if (!event.relatedTarget) {pointer = trail = null;glyphs?.move(null);schedule();}
  },{passive:true});
  document.addEventListener('keydown',event => {
    if (['Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
      pointer = trail = null;usingKeys=true;keyboard = document.activeElement; schedule();
    }
  },true);
  document.addEventListener('focusin',event => {
    if (!pointer && (!touchInput || usingKeys) && event.target.matches(':focus-visible')) {keyboard = event.target; schedule();}
  });
  document.addEventListener('focusout',() => {keyboard = null;schedule();});
  document.addEventListener('memento:slide-active',schedule);
  document.addEventListener('memento:deck-motion',event => {
    if (event.detail.moving) {glyphs?.release();trail = null;}
    else if (field && field.cells.time < field.cells.viewportUntil) glyphs?.realign();
    changed();
  });
  document.addEventListener('scroll',event => {
    if(quietScroll&&(touchInput||innerWidth<=767)){
      if(!settleTimer)glyphs?.release()
      clearTimeout(settleTimer)
      settleTimer=setTimeout(()=>{settleTimer=0;schedule()},155)
      return
    }
    glyphs?.release();
    schedule();
  },{capture:true,passive:true});
  document.addEventListener('memento:view-change',()=>{
    clear();forgetContact();
    if(!usingKeys) keyboard=null;
    changed();
  });
  document.addEventListener('toggle',changed,true);
  document.addEventListener('memento:modal-visibility',() => {clear();changed();});
  window.addEventListener('resize',() => {glyphs?.release();edges.invalidate();changed();},{passive:true});
  window.visualViewport?.addEventListener('resize',schedule,{passive:true});
  window.visualViewport?.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('blur',reset);
  window.addEventListener('pagehide',reset);
  window.addEventListener('pageshow',changed);
  document.addEventListener('visibilitychange',() => {if (document.hidden) reset(); else changed();});
  document.fonts?.addEventListener('loadingdone',changed);
  for (const query of [forced,reduced,touch]) query.addEventListener('change',() => {touchInput=touch.matches;reset();changed();});
  schedule();
}

