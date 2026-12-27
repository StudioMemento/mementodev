(() => {
  'use strict';
  const root = document.documentElement;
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

  // Keyboard focus cue.
  let keyboard = false, cue = null, frame = 0;
  function paintCue() {
    frame = 0;
    const target = document.activeElement;
    if (!keyboard || !target || target.tabIndex < 0 || target.matches('html,body,iframe,[data-no-key-cue]') || !target.matches(':focus-visible')) {
      if (cue) cue.hidden = true;
      return;
    }
    const box = target.getBoundingClientRect();
    if (!box.width || !box.height || box.bottom <= 0 || box.top >= innerHeight) {
      if (cue) cue.hidden = true;
      return;
    }
    if (!cue) {
      cue = document.createElement('span');
      cue.className = 'mm-key-cue';
      cue.setAttribute('aria-hidden','true');
    }
    const scope = target.closest('dialog[open]') || document.fullscreenElement || document.body;
    if (cue.parentElement !== scope) scope.append(cue);
    // Keep the indicator near the left edge, away from title baselines and focus rectangles.
    const x = Math.max(2,Math.min(innerWidth-12,box.left-12));
    const y = Math.max(3,Math.min(innerHeight-12,box.top+Math.min(22,box.height*.5)-4.5));
    cue.style.transform = 'translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
    cue.hidden = false;
  }
  function queueCue() {
    if (keyboard && !frame) frame = requestAnimationFrame(paintCue);
  }
  function clearCue() {
    keyboard = false;
    if (cue) cue.hidden = true;
  }
  document.addEventListener('pointerdown',clearCue,true);
  document.addEventListener('wheel',clearCue,{passive:true,capture:true});
  window.addEventListener('blur',clearCue);
  window.addEventListener('pagehide',clearCue);
  document.addEventListener('focusin',queueCue);
  document.addEventListener('focusout',queueCue);
  document.addEventListener('scroll',queueCue,{passive:true,capture:true});
  window.addEventListener('resize',queueCue,{passive:true});
  document.addEventListener('keydown',event=>{
    if (!event.metaKey && !event.ctrlKey && !event.altKey && /^(Tab|Arrow(Up|Down|Left|Right)|Home|End|Enter|Escape| )$/.test(event.key)) {
      keyboard = true;
      queueCue();
    }
  },true);
})();
