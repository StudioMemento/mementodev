import { t, isEnglish } from '../../js/lang.mjs';
import { experienceArt } from './content.js';
import { icon } from '../../js/interface-icons.mjs';
import { mountExperienceStrip } from './experience-strip.js';

export function mountExperiencePlayer(root, items, onChoose) {
  const find = id => root.querySelector('#' + id);
  const slot = find('demo-slot'), panel = find('demo-panel'), dialog = find('demo-dialog');
  const mount = find('frame-mount'), poster = find('demo-poster'), title = find('demo-title');
  const play = find('play-demo'), stop = find('stop-demo'), expand = find('expand-demo');
  const open = find('open-demo'), loading = find('demo-loading'), fallback = find('demo-fallback');
  const retry = find('retry-demo'), reveal = find('show-demo');
  let selected = items[0], frame = null, loadTimer = 0, releaseTimer = 0;
  let expanding = false, expanded = false;

  function setMode(mode) {
    panel.dataset.mode = mode;
    slot.toggleAttribute('data-running',mode !== 'preview');
    play.hidden = mode !== 'preview';
    loading.hidden = mode !== 'loading';
    fallback.hidden = mode !== 'slow';
    stop.hidden = mode === 'preview';
    mount.inert = mode !== 'live';
    mount.setAttribute('aria-busy',String(mode === 'loading'));
  }

  function showPoster() {
    clearTimeout(loadTimer);
    frame?.remove();
    frame = null;
    setMode('preview');
  }

  function start(focusWhenReady = false) {
    if (frame) {
      if (focusWhenReady && !mount.inert) frame.focus({preventScroll:true});
      return;
    }
    const next = document.createElement('iframe');
    frame = next;
    next.title = selected.title + (isEnglish?' — interactive experience':' — esperienza interattiva');
    next.dataset.experience = selected.id;
    next.referrerPolicy = 'strict-origin-when-cross-origin';
    next.allow = 'fullscreen; autoplay; xr-spatial-tracking';
    next.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-pointer-lock allow-downloads');
    loading.textContent = t('Caricamento') + ' ' + selected.title + '…';
    setMode('loading');

    const delayed = () => {
      if (frame !== next) return;
      clearTimeout(loadTimer);
      setMode('slow');
    };
    next.addEventListener('error',delayed,{once:true});
    next.addEventListener('load',() => {
      if (frame !== next) return;
      clearTimeout(loadTimer);
      setTimeout(() => requestAnimationFrame(() => {
        if (frame !== next) return;
        setMode('live');
        if (focusWhenReady && document.activeElement === stop) next.focus({preventScroll:true});
      }), 440);
    },{once:true});
    loadTimer = setTimeout(delayed,12000);
    // Initial navigation on a new context avoids adding a parent Back step for each selection.
    next.src = selected.url;
    mount.append(next);
    if (focusWhenReady) stop.focus({preventScroll:true});
  }

  const media=poster.closest('picture').querySelector('source');
  function fitCover() {
    const rect = find('demo-viewport').getBoundingClientRect();
    const art = experienceArt(selected.id);
    if (!rect.width || !rect.height) return;
    const ratio = rect.width / rect.height;
    // Compare proportional differences, not fixed media-query breakpoints.
    // These are the pixel dimensions of the five real website captures.
    const options=[[art.phone,512/982],[art.srcset,564/843],[art.mid,722/672],[art.desk,950/708],[art.source,1060/640]]
    const distance=item=>Math.abs(Math.log(ratio/item[1]))
    const best=options.reduce((a,b)=>distance(a)<=distance(b)?a:b)[0]
    if(poster.getAttribute('src')===best&&!media.hasAttribute('srcset'))return
    poster.src=best
    media.removeAttribute('srcset')
    poster.decoding='async'
    poster.dataset.variant=['phone','tall','mid','desk','wide'][options.findIndex(x=>x[0]===best)]

  }
  new ResizeObserver(fitCover).observe(find('demo-viewport'));
  fitCover();
  function select(index) {
    const item = items[index];
    if (item === selected) return;
    const wasPlaying = !!frame;
    showPoster();
    selected = item;
    title.textContent = item.title;
    play.setAttribute('aria-label',t('Avvia') + ' ' + item.title);
    fitCover();
    open.href = item.url;
    open.setAttribute('aria-label',isEnglish ? 'Open ' + item.title + ' in a new tab' : 'Apri ' + item.title + ' in una nuova scheda');
    if (wasPlaying) {onChoose(item);start();}
  }

  mountExperienceStrip(root.querySelector('.demo-picker'),items,select,fromKeyboard => {
    onChoose(selected);
    start(fromKeyboard);
  });
  play.firstElementChild.innerHTML = icon('play');
  stop.innerHTML = icon('close');
  open.innerHTML = '<span class="demo-launch mm-ink-mark" aria-hidden="true"></span>';
  open.addEventListener('click',() => onChoose(selected));
  play.addEventListener('click',event => { onChoose(selected); start(event.detail === 0); });
  stop.addEventListener('click',() => { showPoster(); play.focus({preventScroll:true}); });
  reveal.addEventListener('click',() => {
    // A cross-origin app can already be interactive while its remaining media load.
    setMode('live');
    frame?.focus({preventScroll:true});
  });
  retry.addEventListener('click',event => { showPoster(); start(event.detail === 0); });

  function syncExpansion() {
    const next = dialog.open || document.fullscreenElement === panel;
    expand.innerHTML = icon(next ? 'collapse' : 'expand');
    expand.title = next ? t('Riduci esperienza') : t('Espandi esperienza');
    expand.setAttribute('aria-label',expand.title);
    expand.setAttribute('aria-expanded',String(next));
    if (next === expanded) return;
    expanded = next;
    dialog.setAttribute('role',dialog.open ? 'dialog' : 'group');
    document.documentElement.dataset.demoExpanded = String(next);
    document.dispatchEvent(new Event('memento:overlay-change'));
    expand.focus({preventScroll:true});
  }
  expand.addEventListener('click',async () => {
    if (expanding) return;
    expanding = true;
    try {
      if (dialog.open) { dialog.close(); return; }
      if (document.fullscreenElement === panel) { await document.exitFullscreen(); return; }
      onChoose(selected);
      start();
      if (document.fullscreenEnabled && panel.requestFullscreen) {
        try { await panel.requestFullscreen(); return; }
        catch { /* Continue in the browser's modal top layer. */ }
      }
      dialog.setAttribute('role','dialog');
      dialog.showModal();
    } finally {
      expanding = false;
      syncExpansion();
    }
  });
  document.addEventListener('fullscreenchange',syncExpansion);
  dialog.addEventListener('close',syncExpansion);
  syncExpansion();

  // Release a WebGL app well outside the viewport. A small scroll keeps its session alive.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      clearTimeout(releaseTimer);
      if (!entry.isIntersecting && frame && !expanded) {
        releaseTimer = setTimeout(() => { if (!expanded) showPoster(); },750);
      }
    },{rootMargin:'100% 0px'}).observe(slot);
  }
  window.addEventListener('pagehide',() => {
    clearTimeout(releaseTimer);
    showPoster();
  });
}
