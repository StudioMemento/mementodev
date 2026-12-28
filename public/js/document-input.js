(() => {
  'use strict';
  window.addEventListener('pageswap', event => {
    if (!document.querySelector('#hub.is-entering')) event.viewTransition?.skipTransition();
  });
  // The intro flag (first page of a visit) is set by a small inline script in <head>;
  // this file loads with defer and only handles input.
  // Readable copy, links and fields keep the browser's own menu and selection.
  // Drag surfaces (sliders, dock, 3D canvas, decorative art) keep the gesture to themselves.
  const readable = 'p,li,h1,h2,h3,h4,h5,h6,address,dd,dt,small,time,td,th,blockquote,label,figcaption,.mm-selectable';
  const gesture = 'a,button,[data-slider-card],.mm-dock,.mm-header';
  const textFields='textarea,input:not([type]),input[type=text],input[type=email],input[type=tel],input[type=search],input[type=url],input[type=password],[contenteditable=true]';
  const element = target => target instanceof Element ? target : target?.parentElement;
  const selectable = target => {
    const el = element(target);
    if (!el) return false;
    if (el.closest(textFields)) return true;
    const text = el.closest(readable);
    return !!text && !text.closest(gesture);
  };
  document.addEventListener('contextmenu', event => {
    const el = element(event.target);
    if (el && (el.closest('a[href]') || selectable(el))) return;
    event.preventDefault();
  }, true);
  document.addEventListener('selectstart', event => {
    if (!selectable(event.target)) event.preventDefault();
  }, true);
  document.addEventListener('dragstart', event => {
    if (!selectable(event.target)) event.preventDefault();
  }, true);
})();
