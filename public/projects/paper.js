import { t, isEnglish } from '../js/lang.mjs';
import { icon } from '../js/interface-icons.mjs';

// Physical page numbers are one-based. A null side is empty table space,
// never a blank paper texture. Odd documents need a blank inside back cover.
export function spreadsFor(count) {
  if (!count) return [];
  const spreads=[[null,1]];
  for(let n=2;n<count;n+=2) spreads.push([n,n+1<count ? n+1 : null]);
  if(count>1) spreads.push([count,null]);
  return spreads;
}

export function documentReader(media) {
  const count=media.pages.length, spreads=spreadsFor(count);
  const reader=document.createElement('div');
  reader.className='paper-reader';
  reader.setAttribute('role','group');
  reader.setAttribute('aria-label',media.label);
  reader.innerHTML=`
    <div class="paper-viewport" tabindex="0" role="group" aria-label="${t('Pagina del documento')}" aria-keyshortcuts="ArrowLeft ArrowRight Home End">
      <div class="paper-table"><div class="paper-book"></div></div>
    </div>
    <div class="paper-controls" role="group" aria-label="${t('Pagine del documento')}">
      <button type="button" data-prev aria-label="${t('Pagina precedente')}">${icon('left')}</button>
      <output aria-live="polite" aria-atomic="true"></output>
      <button type="button" data-next aria-label="${t('Pagina successiva')}">${icon('right')}</button>
      <button type="button" data-zoom aria-label="${t('Ingrandisci la pagina')}" aria-pressed="false">＋</button>
    </div>`;
  const viewport=reader.querySelector('.paper-viewport'), book=reader.querySelector('.paper-book');
  const previous=reader.querySelector('[data-prev]'), next=reader.querySelector('[data-next]');
  const zoom=reader.querySelector('[data-zoom]'), output=reader.querySelector('output');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, enlarged=false, busy=false, disposed=false, animation, start;
  const last=spreads.length-1;
  const label=n=>media.label+' · '+t('Pagina')+' '+n+(isEnglish?' of ':' di ')+count;
  // Only keep the current and neighbouring spreads decoded.
  const cache=new Map();
  function face(n,side) {
    if(!n) return null;
    const sheet=document.createElement('div'), page=media.pages[n-1];
    sheet.className='paper-page '+side;
    sheet.dataset.page=String(n);
    const img=new Image();
    img.alt=label(n);
    img.width=page.width;
    img.height=page.height;
    img.draggable=false;
    img.decoding='async';
    if(page.small && !enlarged) {
      img.sizes='(max-width:767px) 48vw, 46vw';
      img.srcset=page.small+' '+page.smallWidth+'w, '+page.src+' '+page.width+'w';
    }
    img.src=page.src;
    sheet.append(img);
    return sheet;
  }
  function sheets(at) {
    if(!cache.has(at)){
      const [l,r]=spreads[at];
      cache.set(at,[face(l,'left'),face(r,'right')]);
    }
    return cache.get(at);
  }
  function preload(at) {
    return Promise.all(sheets(at).filter(Boolean).map(async sheet=>{
      const img=sheet.firstChild;
      try { await img.decode(); }
      catch {
        if (!img.naturalWidth) throw new Error('page unavailable');
      }
    }));
  }
  const visible=sides=>sides.filter(Boolean);
  function show() {
    book.replaceChildren(...visible(sheets(index)));
    const numbers=visible(spreads[index]);
    output.textContent=numbers.join('–')+' / '+count;
    output.setAttribute('aria-label',numbers.map(label).join(', '));
    if((!index && previous===document.activeElement)||(index===last && next===document.activeElement)) {
      viewport.focus({preventScroll:true});
    }
    previous.disabled=!index;
    next.disabled=index===last;
    reader.dataset.spread=String(index);
    reader.toggleAttribute('data-turning',false);
    for(const key of cache.keys()) if(Math.abs(key-index)>1) cache.delete(key);
    if(!enlarged) for(const key of [index-1,index+1]) {
      if(key>=0 && key<=last) preload(key).catch(()=>cache.delete(key));
    }
    viewport.scrollTo(enlarged && !spreads[index][0] ? viewport.scrollWidth/2 : 0,0);
    reader.dispatchEvent(new Event('load'));
  }
  async function turn(to) {
    if(disposed || busy || to<0 || to>last || to===index) return;
    busy=true;
    try {
      await preload(to);
      if(disposed) return;
      const forward=to>index;
      if(!enlarged && !motion.matches && Math.abs(index-to)===1 && book.animate) {
        const [l,r]=sheets(index), [nl,nr]=sheets(to);
        const leaf=document.createElement('div');
        leaf.className='paper-turn';
        leaf.setAttribute('aria-hidden','true');
        // A sheet has two different printed sides. Both share the same hinge.
        leaf.append(...visible(forward?[r,nl]:[nr,l]));
        book.replaceChildren(...visible(forward?[l,nr]:[nl,r]),leaf);
        reader.toggleAttribute('data-turning',true);
        animation=leaf.animate([
          {transform:'rotateY(0deg)'},
          {transform:'rotateY(-46deg) skewY(-2deg)',offset:.33},
          {transform:'rotateY(-132deg) skewY(1.7deg)',offset:.69},
          {transform:'rotateY(-180deg)'}
        ],{direction:forward?'normal':'reverse',duration:595,fill:'both',easing:'cubic-bezier(.36,.03,.24,1)'});
        await animation.finished;
        animation.cancel();
        animation=null;
      }
      if(disposed) return;
      index=to;
      show();
    } catch {
      if(!disposed) {
        cache.delete(to);
        show();
        reader.dispatchEvent(new Event('error'));
      }
    } finally {busy=false;}
  }
  previous.onclick=()=>turn(index-1);
  next.onclick=()=>turn(index+1);
  zoom.onclick=()=>{
    if(busy) return;
    enlarged=!enlarged;
    reader.classList.toggle('zoomed',enlarged);
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.setAttribute('aria-label',enlarged?t('Adatta la pagina'):t('Ingrandisci la pagina'));
    zoom.textContent=enlarged?'−':'＋';
    cache.clear();
    show();
    if(enlarged && reader.getBoundingClientRect().bottom>innerHeight-65) {
      reader.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
    }
  };
  reader.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||enlarged && event.target===viewport) return;
    const target={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:last}[event.key];
    if(target==null) return;
    event.preventDefault();
    turn(target);
  });
  viewport.onpointerdown=e=>{
    if(enlarged || !e.isPrimary || e.button!==0) return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    viewport.setPointerCapture(e.pointerId);
  };
  viewport.onpointercancel=()=>{start=null;};
  viewport.onpointerup=e=>{
    if(!start || e.pointerId!==start.id) return;
    const x=e.clientX-start.x, y=e.clientY-start.y;
    start=null;
    const dragged=Math.hypot(x,y)>8;
    if(Math.abs(x)>32 && Math.abs(x)>1.3*Math.abs(y)) turn(index+(x<0?1:-1));
    else if(!dragged) turn(index+(e.clientX<viewport.getBoundingClientRect().left+viewport.clientWidth/2?-1:1));
  };
  reader.dispose=()=>{disposed=true;animation?.cancel();cache.clear();};
  preload(0).then(()=>{if(!disposed) show();},()=>{if(!disposed)reader.dispatchEvent(new Event('error'));});
  return reader;
}
