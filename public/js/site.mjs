import { fitInk } from './fit-ink.mjs';
import { mountGlyphField } from './effects/glyph-field.mjs';
import { mountSurfaces } from './effects/surfaces.mjs';
import { playIntro } from './effects/surface-intro.mjs';

const root=document.documentElement;
const readyWidths=new Map();
function fitReady(action) {
  if (matchMedia('(max-width:767px)').matches) {
    const mobileLabel=action.querySelector('.mm-type');
    for (const prop of ['font-size','letter-spacing','margin-inline-start','transform','width']) mobileLabel.style.removeProperty(prop);
    readyWidths.delete(action);
    return;
  }
  const label=action.querySelector('.mm-type'), width=label.clientWidth;
  if(width<2 || readyWidths.get(action)===width)return;
  readyWidths.set(action,width);
  fitInk(label,width);
  action.style.setProperty('--ready-size',label.style.fontSize);
}
const readyObserver=new ResizeObserver(entries=>entries.forEach(({target})=>fitReady(target)));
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
const layer=document.querySelector('.mm-glyph-field');
// The page margins and interactive surfaces share one field of glyphs.
export const field=layer ? mountGlyphField(layer) : null;
mountSurfaces(field);
if (root.getAttribute('data-mm-intro')==='') playIntro(field);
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
  const dialogs=document.querySelectorAll('dialog[open]');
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

for (const rail of document.querySelectorAll('.mm-scrollbar')) bindScrollCue(rail);
function bindScrollCue(rail) {
  const dialog=rail.closest('dialog');
  const viewport=dialog || window, top=()=>dialog ? dialog.scrollTop : window.scrollY;
  const thumb=rail.firstElementChild,forced=matchMedia('(forced-colors:active)');
  let frame=0,geometryChanged=true,range=0,grip=null,viewHeight=0,previousProgress=-1,previousPercent=-1;
  function paint() {
    frame=0;
    if(geometryChanged) {
      geometryChanged=false;
      const page=dialog || document.scrollingElement || root;
      viewHeight=dialog ? dialog.clientHeight : root.clientHeight;
      range=Math.max(0,page.scrollHeight-viewHeight);
      const visible=!forced.matches && range>=2 && (dialog ? dialog.open : !root.hasAttribute('data-mm-modal'));
      rail.hidden=!visible;
      (dialog || root).toggleAttribute('data-mm-scroll-cue',!forced.matches && range>=2);
      if(!dialog) {
        const main=[...document.querySelectorAll('main[id]')].find(el=>!el.closest('[hidden]'));
        if(main) rail.setAttribute('aria-controls',main.id);
      }
    }
    if(rail.hidden)return;
    const position=Math.max(0,Math.min(range,top())), percent=Math.round(position/range*100);
    // The portion already visible counts towards the detail's reading indicator.
    const progress=dialog ? (position+viewHeight)/(range+viewHeight) : position/range;
    if(progress!==previousProgress){thumb.style.transform='scaleY('+progress.toFixed(5)+')';previousProgress=progress;}
    if(percent!==previousPercent){rail.setAttribute('aria-valuenow',String(percent));previousPercent=percent;}
  }
  function schedule(geometry=false) {
    geometryChanged=geometryChanged||geometry;
    if(!frame)frame=requestAnimationFrame(paint);
  }
  // The modal owns its scroll position and may change height when a different detail opens.
  function measure() {
    if (dialog) {geometryChanged=true;paint();}
    else schedule(true);
  }
  const scroll=dialog ? measure : ()=>schedule();
  function jump(y){viewport.scrollTo({top:Math.max(0,Math.min(range,y)),behavior:'instant'});}
  function atPointer(event){
    if(!grip)return;
    jump((event.clientY-grip.top)*range/grip.height);
  }
  rail.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.pointerType==='touch'||rail.hidden)return;
    const box=rail.getBoundingClientRect();
    grip={id:event.pointerId,top:box.top,height:Math.max(1,box.height)};
    rail.setPointerCapture(event.pointerId);rail.classList.add('is-dragging');atPointer(event);event.preventDefault();
  });
  rail.addEventListener('pointermove',event=>{if(grip?.id===event.pointerId){atPointer(event);event.preventDefault();}});
  function stop(){
    if(!grip)return;const id=grip.id;grip=null;
    if(rail.hasPointerCapture?.(id))rail.releasePointerCapture(id);
    rail.classList.remove('is-dragging');
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(type,stop);
  rail.addEventListener('keydown',event=>{
    const jumpTo={ArrowUp:top()-48,ArrowDown:top()+48,PageUp:top()-viewHeight*.85,PageDown:top()+viewHeight*.85,Home:0,End:range}[event.key];
    if(jumpTo!==undefined){event.preventDefault();jump(jumpTo);}
  });
  window.addEventListener('blur',stop);
  viewport.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('pageshow',measure);
  window.visualViewport?.addEventListener('resize',measure,{passive:true});
  document.addEventListener('memento:overlay-change',measure);
  document.addEventListener('memento:view-change',measure);
  document.addEventListener('fullscreenchange',measure);
  document.addEventListener('memento:modal-visibility',measure);
  forced.addEventListener?.('change',measure);
  if('ResizeObserver' in window) {
    const observer=new ResizeObserver(measure);
    if(dialog) {
      observer.observe(dialog);
      observer.observe(dialog.querySelector('.detail-stack'));
    } else {
      observer.observe(document.body);
      for(const main of document.querySelectorAll('main')) observer.observe(main);
    }
  }
  measure();
}
