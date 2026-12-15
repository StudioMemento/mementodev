import { experienceArt } from './content.js';
import { chevronMark } from '../../js/interface-icons.mjs';
import { MEDIA } from '../../js/media.mjs';

function appTile(item,index,copy) {
  const tile = document.createElement(copy ? 'span' : 'button');
  tile.className = 'experience-app';
  tile.dataset.appIndex = index;
  tile.dataset.experience = item.id;
  if (copy) {
    tile.setAttribute('aria-hidden','true');
  } else {
    tile.type = 'button';
    tile.setAttribute('aria-controls','demo-viewport');
  }
  const symbol = document.createElement('span');
  symbol.className = 'app-symbol';
  const image = document.createElement('img');
  image.src = experienceArt(item.id).icon;
  image.alt = '';
  image.width = image.height = 256;
  image.decoding = 'async';
  image.draggable = false;
  symbol.append(image);
  const name = document.createElement('span');
  name.className = 'app-name';
  name.textContent = item.title;
  tile.append(symbol, name);
  return tile;
}

export function mountExperienceStrip(bar, items, onSelect, onPlay) {
  const rail = bar.querySelector('.demo-app-slider');
  const buttons = items.map((item, index) => appTile(item, index, false));
  const count = buttons.length;
  if (!count) return;
  const copies = () => items.map((item, index) => appTile(item, index, true));
  rail.replaceChildren(...copies(), ...buttons, ...copies());

  const tiles = Array.from(rail.children);
  const reduced = matchMedia(MEDIA.reducedMotion);
  const wrap = slot => (slot % count + count) % count;
  const stride = () => buttons[0].getBoundingClientRect().width;
  const center = () => (rail.scrollLeft + rail.clientWidth / 2) / stride() - .5;
  let selected = 0, pending = null, settleTimer = 0, drag = null, suppressClick = false;
  let measuredWidth = 0, measuredStride = 0;
  function paint() {
    for (const tile of tiles) {
      const index = Number(tile.dataset.appIndex);
      const active = selected === index;
      tile.toggleAttribute('data-selected', active);
      if (tile.tagName === 'BUTTON') {
        tile.tabIndex = active ? 0 : -1;
        tile.setAttribute('aria-pressed', String(active));
      }
    }
  }
  function select(index) {
    if (selected === index) return;
    selected = index;
    paint();
    onSelect(index);
  }
  function scrollToSlot(slot, animate) {
    const left = (slot + .5) * stride() - rail.clientWidth / 2;
    rail.scrollTo({left, behavior:animate && !reduced.matches ? 'smooth' : 'instant'});
  }
  function settle() {
    clearTimeout(settleTimer);
    // Resizing or entering fullscreen can emit a native scrollend before
    // ResizeObserver runs. Keep the same app while the slots change width.
    if (drag || fit() || !measuredStride) return;
    const position = center();
    const slot = Math.round(position);
    if (Math.abs(position - slot) * measuredStride > 1.25) return;
    if (pending !== null && slot !== pending) return;
    pending = null;
    select(wrap(slot));
    // Both ends have an identical bank. Reset only after the tick is centred.
    if (slot < count || slot >= 2 * count) {
      pending = count + selected;
      scrollToSlot(pending, false);
    }
  }
  function go(index, focus = false) {
    const next = wrap(index);
    const slot = next + Math.round((center() - next) / count) * count;
    pending = slot;
    select(next);
    if (focus) buttons[next].focus({preventScroll:true});
    scrollToSlot(slot, true);
  }
  function fit() {
    const width = rail.clientWidth, step = stride();
    if (!step || (width === measuredWidth && step === measuredStride)) return false;
    measuredWidth = width;
    measuredStride = step;
    pending = count + selected;
    scrollToSlot(pending, false);
    return true;
  }
  paint();
  fit();
  new ResizeObserver(fit).observe(rail);
  rail.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 160);
  }, {passive:true});
  rail.addEventListener('scrollend', settle);
  rail.addEventListener('wheel', () => { pending = null; }, {passive:true});
  rail.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pending = null;
    suppressClick = false;
    if (event.pointerType === 'mouse') drag = {id:event.pointerId, x:event.clientX, left:rail.scrollLeft};
  });
  rail.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!suppressClick && Math.abs(dx) < 5) return;
    suppressClick = true;
    rail.classList.add('is-dragging');
    rail.setPointerCapture(event.pointerId);
    rail.scrollLeft = drag.left - dx;
  });
  function release(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const slot = Math.round(center());
    drag = null;
    if (suppressClick) {
      rail.classList.remove('is-dragging');
      go(slot);
    }
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  rail.addEventListener('click', event => {
    const tile = event.target.closest('[data-app-index]');
    if (!tile || (suppressClick && event.detail)) return;
    const index = Number(tile.dataset.appIndex);
    if (index === selected) onPlay(event.detail === 0);
    else go(index, true);
  });
  rail.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = {ArrowLeft:selected - 1, ArrowRight:selected + 1, Home:0, End:count - 1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    go(next, true);
  });
  for (const arrow of bar.querySelectorAll('[data-demo-step]')) {
    const step = Number(arrow.dataset.demoStep);
    arrow.innerHTML = chevronMark(step < 0 ? 'left' : 'right', 'picker-chevron');
    arrow.addEventListener('click', () => go(selected + step));
  }
  return index=>{if(index<0||index>=count)return;pending=count+index;select(index);scrollToSlot(pending,false);};
}
