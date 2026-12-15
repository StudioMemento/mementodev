// A document, a modal and an embedded page reader share the same progress indicator.
import { MEDIA } from './media.mjs';
export function bindScrollCue(rail, {viewport=rail.closest('dialog') || window, content, signal}={}) {
  const root=document.documentElement, page=viewport===window;
  const dialog=viewport instanceof HTMLDialogElement ? viewport : null;
  const thumb=rail.firstElementChild, forced=matchMedia(MEDIA.forcedColors);
  const top=()=>page ? window.scrollY : viewport.scrollTop;
  let frame=0,dirty=true,range=0,height=0,grip=null,previousProgress=-1,previousPercent=-1;
  function paint() {
    frame=0;
    if (dirty) {
      dirty=false;
      const area=page ? (document.scrollingElement || root) : viewport;
      height=page ? root.clientHeight : viewport.clientHeight;
      range=Math.max(0,area.scrollHeight-height);
      rail.hidden=forced.matches || !height || range<2 || (dialog && !dialog.open) || (page && root.hasAttribute('data-mm-modal'));
      if (page) {
        const main=[...document.querySelectorAll('main[id]')].find(el=>!el.closest('[hidden]'));
        if(main) rail.setAttribute('aria-controls',main.id);
      }
    }
    if(rail.hidden)return;
    const position=Math.max(0,Math.min(range,top())),percent=Math.round(position/range*100);
    const progress=page ? position/range : (position+height)/(range+height);
    if(progress!==previousProgress){thumb.style.transform='scaleY('+progress.toFixed(5)+')';previousProgress=progress;}
    if(percent!==previousPercent){rail.setAttribute('aria-valuenow',String(percent));previousPercent=percent;}
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(paint);}
  function measure(){dirty=true;schedule();}
  function jump(y){viewport.scrollTo({top:Math.max(0,Math.min(range,y)),behavior:'instant'});}
  function atPointer(event){if(grip)jump((event.clientY-grip.top)*range/grip.height);}
  function stop(){
    if(!grip)return;
    const id=grip.id;grip=null;
    if(rail.hasPointerCapture?.(id))rail.releasePointerCapture(id);
    rail.classList.remove('is-dragging');
  }
  rail.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.pointerType==='touch'||rail.hidden)return;
    const box=rail.getBoundingClientRect();grip={id:event.pointerId,top:box.top,height:Math.max(1,box.height)};
    rail.setPointerCapture(event.pointerId);rail.classList.add('is-dragging');atPointer(event);event.preventDefault();
  },{signal});
  rail.addEventListener('pointermove',event=>{if(grip?.id===event.pointerId){atPointer(event);event.preventDefault();}},{signal});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(name,stop,{signal});
  rail.addEventListener('keydown',event=>{
    const y={ArrowUp:top()-48,ArrowDown:top()+48,PageUp:top()-height*.85,PageDown:top()+height*.85,Home:0,End:range}[event.key];
    if(y!==undefined){event.preventDefault();event.stopPropagation();jump(y);}
  },{signal});
  window.addEventListener('blur',stop,{signal});
  viewport.addEventListener('scroll',schedule,{passive:true,signal});
  window.addEventListener('resize',measure,{passive:true,signal});
  window.addEventListener('pageshow',measure,{signal});
  window.visualViewport?.addEventListener('resize',measure,{passive:true,signal});
  for(const name of ['memento:overlay-change','memento:view-change','fullscreenchange','memento:modal-visibility'])document.addEventListener(name,measure,{signal});
  forced.addEventListener?.('change',measure,{signal});
  const observer=new ResizeObserver(measure);
  observer.observe(page ? document.body : viewport);
  if(content)observer.observe(content);
  else if(dialog?.querySelector('.detail-stack'))observer.observe(dialog.querySelector('.detail-stack'));
  else if(page)for(const main of document.querySelectorAll('main'))observer.observe(main);
  signal?.addEventListener('abort',()=>{cancelAnimationFrame(frame);observer.disconnect();stop();},{once:true});
  paint();
  return measure;
}
for(const rail of document.querySelectorAll('.mm-scrollbar:not([data-paper-cue])'))bindScrollCue(rail);
