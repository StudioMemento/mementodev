import { t, isEnglish } from '../../js/lang.mjs';
import { experienceArt } from './content.js';
import { icon, playerMark } from '../../js/interface-icons.mjs';
import { mountExperienceStrip } from './experience-strip.js';

export function mountExperiencePlayer(root, items, onChoose) {
  const find = id => root.querySelector('#' + id);
  const slot = find('demo-slot'), panel = find('demo-panel');
  const mount = find('frame-mount'), poster = find('demo-poster'), title = find('demo-title');
  const play = find('play-demo'), stop = find('stop-demo');
  const dialog = find('demo-dialog'), expand = find('expand-demo'), link = find('link-demo');
  const loading = find('demo-loading'), fallback = find('demo-fallback');
  const retry = find('retry-demo'), reveal = find('show-demo');
  let selected = items[0], frame = null, loadTimer = 0, releaseTimer = 0;


  // The dialog already owns the iframe. Never reparent the browsing
  // context on expand/collapse, even on WebKit without element fullscreen.
  let expanded=false, native=false, change=0;
  const fullElement=()=>document.fullscreenElement || document.webkitFullscreenElement;
  function setLink() {
    link.href=selected.url;
    link.title=t('Apri in una nuova scheda')+' · '+selected.title;
    link.setAttribute('aria-label',t('Apri il sito')+' · '+selected.title);
  }
  function displayMode(value) {
    expanded=value;
    if (value) document.documentElement.dataset.demoExpanded='true';
    else delete document.documentElement.dataset.demoExpanded;
    panel.toggleAttribute('data-expanded',value);
    expand.innerHTML=icon(value ? 'collapse' : 'expand');
    expand.title=t(value ? 'Esci da schermo intero' : 'Schermo intero');
    expand.setAttribute('aria-label',expand.title);
    expand.setAttribute('aria-expanded',String(value));
  }
  function exitNative() {
    if(fullElement()!==panel) return;
    const exit=document.exitFullscreen || document.webkitExitFullscreen;
    try { exit?.call(document)?.catch?.(()=>{}); } catch { /* Already leaving fullscreen. */ }
  }
  function collapse(restore=true) {
    if (!expanded) return;
    change++;
    native=false;
    displayMode(false);
    exitNative();
    if (dialog.open) dialog.close();
    dialog.setAttribute('role','group');
    if (restore) expand.focus({preventScroll:true});
  }
  async function enlarge() {
    if (!frame) {onChoose(selected);start();}
    clearTimeout(releaseTimer);
    const token=++change;
    displayMode(true);
    const request=panel.requestFullscreen || panel.webkitRequestFullscreen;
    if (request && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
      try { await request.call(panel); } catch { /* Fall back to the same dialog. */ }
    }
    if (token!==change) {if(!expanded) exitNative();return;}
    native=fullElement()===panel;
    if (!native) {
      dialog.setAttribute('role','dialog');
      dialog.showModal();
    }
    expand.focus({preventScroll:true});
  }
  for(const name of ['fullscreenchange','webkitfullscreenchange']){
    document.addEventListener(name,()=>{
      if (expanded && native && !fullElement()) collapse();
    });
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();collapse();});
  expand.addEventListener('click',()=>expanded ? collapse() : enlarge());
  displayMode(false);
  setLink();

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

  let requested='', generation=0, outgoing=null
  const picture=poster.closest('picture'), media=picture.querySelector('source')
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  function cover(id,ratio) {
    const art = experienceArt(id);
    // Compare proportional differences, not fixed media-query breakpoints.
    // These are the pixel dimensions of the five real website captures.
    const options=[[art.phone,512/982],[art.srcset,564/843],[art.mid,722/672],[art.desk,950/708],[art.source,1060/640]]
    const distance=item=>Math.abs(Math.log(ratio/item[1]))
    const best=options.reduce((a,b)=>distance(a)<=distance(b)?a:b)[0]
    return {best,variant:['phone','tall','mid','desk','wide'][options.findIndex(x=>x[0]===best)]}
  }
  // Match each poster to the current player aspect. External sites remain
  // unloaded until play. The scheduler and this bundle start independently.
  const offer=()=>{
    const {width,height}=find('demo-viewport').getBoundingClientRect()
    if(width&&height)document.dispatchEvent(new CustomEvent('levelup:posters',{
      detail:items.map(item=>cover(item.id,width/height).best)
    }))
  }
  document.addEventListener('levelup:request-posters',offer,{once:true})
  offer()
  function fitCover() {
    const {width,height}=find('demo-viewport').getBoundingClientRect()
    if(!width||!height)return
    const {best,variant}=cover(selected.id,width/height)
    if(best===requested)return
    requested=best
    const token=++generation
    // Decode offscreen. A second swipe can invalidate an outstanding decode.
    const next=new Image()
    next.decoding='async'
    const ready=next.decode ? null : new Promise((resolve,reject)=>{next.onload=resolve;next.onerror=reject})
    next.src=best
    ;(ready || next.decode()).then(()=>{
      if(token!==generation)return
      const old=poster.currentSrc
      outgoing?.remove()
      if(old&&old!==next.src&&poster.naturalWidth&&!reduced.matches&&typeof poster.animate==='function'){
        const layer=new Image()
        layer.className='demo-previous'
        layer.alt=''
        layer.src=old
        picture.after(layer)
        outgoing=layer
        const fade=layer.animate([{opacity:1},{opacity:0}],{duration:235,easing:'ease-out',fill:'forwards'})
        fade.onfinish=()=>{layer.remove();if(outgoing===layer)outgoing=null}
      }
      poster.src=best
      media.removeAttribute('srcset')
      poster.dataset.variant=variant
    }).catch(()=>{if(token===generation)requested=''})
  }
  new ResizeObserver(fitCover).observe(find('demo-viewport'));
  fitCover();
  function select(index) {
    const item = items[index];
    if (item === selected) return;
    const wasPlaying = !!frame;
    showPoster();
    selected = item;
    setLink();
    title.textContent = item.title;
    play.setAttribute('aria-label',t('Avvia') + ' ' + item.title);
    fitCover();


    if (wasPlaying) {onChoose(item);start();}
  }

  mountExperienceStrip(root.querySelector('.demo-picker'),items,select,fromKeyboard => {
    onChoose(selected);
    start(fromKeyboard);
  });
  play.firstElementChild.innerHTML = playerMark('video');
  stop.innerHTML = icon('close');
  link.innerHTML = icon('link');


  play.addEventListener('click',event => { onChoose(selected); start(event.detail === 0); });
  function closeExperience() {
    collapse(false);
    showPoster();
    play.focus({preventScroll:true});
  }
  stop.addEventListener('click',closeExperience);
  panel.addEventListener('keydown',event=>{
    if(event.key!=='Escape' || event.defaultPrevented) return;
    event.preventDefault();
    if(expanded) collapse();
    else if(frame) closeExperience();
  });
  reveal.addEventListener('click',() => {
    // A cross-origin app can already be interactive while its remaining media load.
    setMode('live');
    frame?.focus({preventScroll:true});
  });
  retry.addEventListener('click',event => { showPoster(); start(event.detail === 0); });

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
    collapse(false);
    showPoster();
  });
}
