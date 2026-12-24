import { mountGlyphField } from './effects/glyph-field.mjs';
import { playIntro } from './effects/surface-intro.mjs';
import { MEDIA } from './media.mjs';
import { observeJourney } from './funnel.mjs';
observeJourney();
// sessionStorage has no expiry. Remove only an expired brief on a new visit.
try {
  const key='memento.brief.v1';
  const draft=JSON.parse(sessionStorage.getItem(key));
  if (draft && draft.expires<=Date.now())sessionStorage.removeItem(key);
}catch {}

const root=document.documentElement;
const layer = document.querySelector('.mm-glyph-field');
// Keep the static glyph print on touch LevelUp. The page already has two 3D
// viewers and an editor. The navigation and scroll cue stay native.
const levelupLight=root.dataset.mementoNative==='levelup'&&(matchMedia(MEDIA.coarse+', '+MEDIA.phone).matches||navigator.connection?.saveData)
export const field = layer && !levelupLight ? mountGlyphField(layer) : null;
if (field && root.dataset.mementoNative!=='home') import('./effects/neon-depth.mjs').then(({mountNeonDepth}) => mountNeonDepth(field, layer));

// The optional light module never blocks navigation, language selection or the reveal.
if(levelupLight)root.setAttribute('data-mm-intro','done');
else if (root.getAttribute('data-mm-intro')==='') playIntro(field);
if(!levelupLight && root.dataset.mementoNative!=='home')import('./effects/surfaces.mjs').then(({mountSurfaces}) => mountSurfaces(field));
const nativeBackdrop=CSS.supports('backdrop-filter','blur(1px)') || CSS.supports('-webkit-backdrop-filter','blur(1px)');
let foreground=null,lastDialog=null;
function frostBehind(dialog) {
  if (nativeBackdrop || foreground===dialog) return;
  for (const el of document.querySelectorAll('[data-mm-modal-behind]')) el.removeAttribute('data-mm-modal-behind');
  foreground=dialog;
  // Blur sibling subtrees only. A modal may be nested inside the page content.
  for (let node=dialog; node && node!==document.body; node=node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling!==node && !sibling.matches('script,style,link,template,dialog,.mm-blur'))
        sibling.setAttribute('data-mm-modal-behind','');
    }
  }
}
// Fixed elements outside a native modal cannot paint over the top layer.
// Move one pair of masks, and a non-interactive copy of the seven glyphs,
// to the frontmost dialog. Never make navigation focusable inside a popup.
const chrome=document.querySelector('.mm-site-chrome');
const bands=[...document.querySelectorAll('.mm-site-chrome > .mm-blur')];
const signature=chrome?.querySelector('.mm-letter-row')?.cloneNode(true);
signature?.classList.add('mm-popup-brand');
signature?.setAttribute('aria-hidden','true');
function placeSignature(host) {
  if (!chrome || !signature || bands[0]?.parentElement===(host || chrome)) return;
  if (!host) { signature.remove(); chrome.prepend(...bands); return; }
  host.prepend(...bands,signature);
  const x=host.querySelector(':scope > .project-close,:scope > .dialog-close,:scope > .detail-close,#tv-close,.facade-mast button,:scope > .mm-dismiss');
  if (x) {
    const focused=document.activeElement===x;
    if (x.parentElement!==host) host.append(x);
    x.classList.add('mm-dismiss');
    x.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14m0-14L5 19"/></svg>';
    if (focused && document.activeElement!==x) x.focus({preventScroll:true});
  }
}
function syncModal() {
  const dialogs=document.querySelectorAll('dialog[open]:not(.lu-shop-dialog)');
  const dialog=dialogs[dialogs.length-1] || null;
  const fullscreen=document.fullscreenElement || document.webkitFullscreenElement;
  const front=fullscreen?.matches('.experience-board') ? fullscreen :
    dialog?.matches('.experience-dialog') ? dialog.querySelector('.experience-board') : dialog;
  placeSignature(front);
  frostBehind(dialog);
  const open=!!dialog || !!document.fullscreenElement || !!document.webkitFullscreenElement || root.dataset.demoExpanded==='true' || root.dataset.overlayOpen==='true';
  if (root.hasAttribute('data-mm-modal')===open && lastDialog===dialog) return;
  lastDialog=dialog;
  root.toggleAttribute('data-mm-modal',open);
  document.dispatchEvent(new Event('memento:modal-visibility'));
}
const modalObserver=new MutationObserver(syncModal);
modalObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
modalObserver.observe(root,{attributes:true,attributeFilter:['data-demo-expanded','data-overlay-open']});
for (const name of ['fullscreenchange','webkitfullscreenchange','memento:overlay-change']) document.addEventListener(name,syncModal);
syncModal();
const dock=document.querySelector('.mm-dock');
if(dock){
  // Leave the vector in place until the corresponding plate is actually available.
  // An unavailable or filtered PNG for one state must not hide the other state.
  const folder=dock.querySelector('.mm-folder')
  if(folder) for(const key of ['ice','amber']){
    const plate=new Image()
    plate.onload=()=>folder.setAttribute('data-'+key+'-ready','')
    plate.src=folder.dataset[key]
  }
  const prepared=new Set()
  let restore=()=>{}
  const hint=event=>{
    const link=event.target.closest('a[href]')
    if(root.hasAttribute('data-seta-preview')||!link||link.href===location.href||prepared.has(link.href)||navigator.connection?.saveData)return
    const hint=document.createElement('link')
    hint.rel='prefetch';hint.as='document';hint.href=link.href
    document.head.append(hint)
    prepared.add(link.href)
  }
  dock.addEventListener('pointerover',hint,{passive:true})
  dock.addEventListener('focusin',hint)
  dock.addEventListener('click',event=>{
    const link=event.target.closest('a[href]')
    if(!link||event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
    restore()
    const old=dock.querySelector('[aria-current]'),state=old?.getAttribute('aria-current')
    if(link===old)return
    old?.removeAttribute('aria-current')
    link.setAttribute('data-arriving','')
    const timer=setTimeout(()=>restore(),3500)
    restore=()=>{
      clearTimeout(timer)
      link.removeAttribute('data-arriving')
      if(old&&!dock.querySelector('[aria-current]'))old.setAttribute('aria-current',state)
      restore=()=>{}
    }
  })
  window.addEventListener('pageshow',()=>restore())
}
dock?.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey)return;
  const links=[...dock.querySelectorAll('a')],index=links.indexOf(event.target.closest('a'));
  if(index<0)return;
  const next={ArrowLeft:(index+links.length-1)%links.length,ArrowRight:(index+1)%links.length,Home:0,End:links.length-1}[event.key];
  if(next!==undefined){event.preventDefault();links[next].focus();}
});

// The IT/EN switch keeps the open view (a project, a service) when changing language.
const languageLinks=[...document.querySelectorAll('[data-lang-switch]')];
function syncLanguageLinks(){
  for(const link of languageLinks){
    const url=new URL(link.getAttribute('href'),location.href);
    url.search=location.search;
    url.hash=location.hash;
    link.href=url.pathname+url.search+url.hash;
  }
}
if(languageLinks.length&&!root.hasAttribute('data-seta-preview')){
  syncLanguageLinks();
  addEventListener('hashchange',syncLanguageLinks);
  // pushState/replaceState do not fire hashchange: refresh right before leaving.
  for(const link of languageLinks) link.addEventListener('pointerdown',syncLanguageLinks);
  for(const link of languageLinks) link.addEventListener('focus',syncLanguageLinks);
}

// The language plate belongs to the top of the page: the first scroll of the page lifts it away.
const languagePlate=document.querySelector('.mm-lang');
if (languagePlate) {
  const place=scroller=>{
    const y=Math.max(0,scroller.scrollTop);
    languagePlate.style.setProperty('--lang-shift',-Math.min(y,48)+'px');
    languagePlate.style.setProperty('--lang-fade',String(Math.max(0,1-y/40)));
    languagePlate.toggleAttribute('data-away',y>40);
  };
  // The Portfolio viewer reuses the site chrome inside its own scrollport.
  // Restoring a page or closing a viewer must also restore the correct plate position.
  const owner=()=>document.querySelector('#project-view[open]') || document.scrollingElement;
  const sync=()=>place(owner());
  document.addEventListener('scroll',event=>{
    const scroller=event.target===document ? document.scrollingElement : event.target;
    if(scroller===owner()) place(scroller);
  },{capture:true,passive:true});
  document.addEventListener('memento:overlay-change',sync);
  document.addEventListener('memento:view-change',sync);
  window.addEventListener('pageshow',sync);
  sync();
}
