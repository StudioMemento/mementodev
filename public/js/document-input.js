(() => {
  'use strict';
  // Keep native clicks, scrolling, text entry and clipboard buttons independent of page selection.
  for (const name of ['contextmenu','selectstart','dragstart']) document.addEventListener(name,event=>event.preventDefault(),true);
  const textFields='textarea,input:not([type]),input[type=text],input[type=email],input[type=tel],input[type=search],input[type=url],input[type=password],[contenteditable=true]';
  document.addEventListener('mousedown',event=>{
    if (event.button===0 && (event.detail>1 || event.shiftKey) && event.target.matches?.(textFields)) event.preventDefault();
  },true);
  let keyboard = false, cue = null, frame = 0;
  function paintCue() {
    frame = 0;
    const target = document.activeElement;
    if (!keyboard || !target || target.tabIndex < 0 || target.matches('html,body,iframe') || !target.matches(':focus-visible')) {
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
    if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase()==='a') event.preventDefault();
    if (event.shiftKey && event.target.matches?.(textFields) &&
        ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(event.key)) event.preventDefault();
  },true);
  function collapseSelection() {
    const field=document.activeElement;
    if (field && (field.tagName==='TEXTAREA' || field.tagName==='INPUT') && field.selectionStart!=null && field.selectionStart!==field.selectionEnd) {
      const caret=field.selectionDirection==='backward'?field.selectionStart:field.selectionEnd;
      field.setSelectionRange(caret,caret);
    }
    const selection=window.getSelection();
    if (selection && !selection.isCollapsed) selection.collapseToEnd();
  }
  document.addEventListener('selectionchange',collapseSelection);
  document.addEventListener('select',collapseSelection,true);
})();
