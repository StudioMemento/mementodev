// Opening a page: one front of grey glyphs leaves the logotype and every surface on screen appears as it is reached.
// The document holds the surfaces back with a CSS gate that releases on its own, so nothing stays hidden.
import { MEDIA } from '../media.mjs';
const FRONT = 1700, FADE = 290, WAIT = 80;

export function playIntro(field) {
  const root = document.documentElement;
  const open = () => root.setAttribute('data-mm-intro', 'done');
  if (matchMedia(MEDIA.reducedMotion).matches || !('animate' in Element.prototype)) {open(); return;}
  const started = performance.now(), reveals = [];
  const input = new AbortController();
  const skip = () => {
    input.abort();
    open();
    for (const effect of reveals) effect.cancel();
  };
  for (const name of ['pointerdown','wheel','keydown']) {
    window.addEventListener(name, skip, {passive:true,capture:true,signal:input.signal});
  }
  function run() {
    if (input.signal.aborted) return;
    const brand = document.querySelector('.mm-brand')?.getBoundingClientRect();
    const x = brand ? brand.left + brand.width / 2 : innerWidth / 2, y = brand ? brand.bottom : 0;
    for (const tab of document.querySelectorAll('.mm-tab')) {
      if (tab.closest('dialog,[hidden],.mm-dock,.mm-header')) continue;
      const b = tab.getBoundingClientRect();
      if (!b.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
      const dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - y, 0, y - b.bottom);
      reveals.push(tab.animate([{opacity:.01, offset:0}], {duration:FADE, delay:Math.min(295,Math.hypot(dx, dy) / FRONT * 1000) + 25, easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'}));
    }
    open();
    Promise.allSettled(reveals.map(effect=>effect.finished)).then(()=>input.abort());
    if (field?.ready) field.impulse(x, y, {intro:true, warm:false, surface:true, feed:false, speed:FRONT, reach:2400});
  }
  // Wait for the field (a small atlas) at most a moment; the surfaces never wait for it.
  (function wait() {
    if (input.signal.aborted) return;
    if (field?.ready || performance.now() - started > WAIT) requestAnimationFrame(run);
    else setTimeout(wait, 40);
  })();
}
