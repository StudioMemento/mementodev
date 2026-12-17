import { mountGlyphField } from './effects/glyph-field.mjs';
import { fitInk } from './fit-ink.mjs';
import { playIntro } from './effects/surface-intro.mjs';
import { MEDIA } from './media.mjs';

const root=document.documentElement;
const readyWidths=new Map();
function fitReady(action) {
  if (matchMedia(MEDIA.phone).matches) {
    const mobileLabel=action.querySelector('.mm-type');
    for (const prop of ['font-size','letter-spacing','margin-inline-start','transform','width','text-indent']) mobileLabel.style.removeProperty(prop);
    readyWidths.delete(action);
    return;
  }
  const label=action.querySelector('.mm-type'), width=label.clientWidth;
  if(width<2 || readyWidths.get(action)===width)return;
  readyWidths.set(action,width);
  fitInk(label,width);
  action.style.setProperty('--ready-size',label.style.fontSize);
}
const pendingReady=new Set();
let readyFrame=0;
const readyObserver=new ResizeObserver(entries=>{
  for(const {target} of entries) pendingReady.add(target);
  if(!readyFrame) readyFrame=requestAnimationFrame(()=>{
    readyFrame=0;
    for(const action of pendingReady) if(action.isConnected) fitReady(action);
    pendingReady.clear();
  });
});
function watchReady() {
  for(const action of readyWidths.keys()) if(!action.isConnected){readyObserver.unobserve(action);readyWidths.delete(action);}
  for(const action of document.querySelectorAll('.mm-ready-action')) {
    readyObserver.observe(action);
    fitReady(action);
  }
}
watchReady();
document.addEventListener('memento:view-change',watchReady);
document.fonts?.ready.then(()=>{for(const action of readyWidths.keys())readyWidths.set(action,0);watchReady();});
const layer = document.querySelector('.mm-glyph-field');
// Keep the static glyph print on touch LevelUp. The page already has two 3D
// viewers and an editor. The navigation and scroll cue stay native.
const levelupLight=root.dataset.mementoNative==='levelup'&&(matchMedia(MEDIA.coarse+', '+MEDIA.phone).matches||navigator.connection?.saveData)
export const field = layer && !levelupLight ? mountGlyphField(layer) : null;
if (field) import('./effects/neon-depth.mjs').then(({mountNeonDepth}) => mountNeonDepth(field, layer));

// The optional light module never blocks navigation, language selection or the reveal.
if(levelupLight)root.setAttribute('data-mm-intro','done');
else if (root.getAttribute('data-mm-intro')==='') playIntro(field);
if(!levelupLight)import('./effects/surfaces.mjs').then(({mountSurfaces}) => mountSurfaces(field));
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
function syncModal() {
  const dialogs=document.querySelectorAll('dialog[open]:not(.lu-shop-dialog)');
  const dialog=dialogs[dialogs.length-1] || null;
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
if(languageLinks.length){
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
