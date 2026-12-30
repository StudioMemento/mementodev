import { t } from '../js/lang.mjs';
import { icon } from '../js/interface-icons.mjs';

// Leave the empty half of a printed spread empty, even at the covers.
// Landscape guides and narrow displays keep one centred page.
export function spreadsFor(count, single=false) {
  if (single) return Array.from({length:count},(_,i)=>[i+1]);
  if (!count) return [];
  const spreads=[[null,1]];
  for(let n=2;n<count;n+=2) spreads.push([n,n+1<count ? n+1 : null]);
  if(count>1) spreads.push([count,null]);
  return spreads;
}

export function documentReader(media) {
  const count=media.pages.length, first=media.pages[0];
  const digital=!!media.single || first.width/first.height>1.3;
  const reader=document.createElement('div');
  reader.className='paper-reader';
  reader.classList.toggle('paper-digital',digital);
  reader.setAttribute('role','group');
  reader.setAttribute('aria-label',media.label);
  reader.innerHTML=`
    <div class="paper-viewport" tabindex="0" role="group" aria-label="${t('Pagina del documento')}" aria-keyshortcuts="ArrowLeft ArrowRight Home End">
      <div class="paper-book"></div>
    </div>
    <div class="paper-controls" role="group" aria-label="${t('Pagine del documento')}">
      <button type="button" data-prev aria-label="${t('Pagina precedente')}">${icon('left')}</button>
      <output aria-live="polite" aria-atomic="true"></output>
      <button type="button" data-next aria-label="${t('Pagina successiva')}">${icon('right')}</button>
    </div>`;
  const viewport=reader.querySelector('.paper-viewport'), book=reader.querySelector('.paper-book');
  const previous=reader.querySelector('[data-prev]'), next=reader.querySelector('[data-next]');
  const output=reader.querySelector('output');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, busy=false, disposed=false, animation, start, single, spreads, generation=0;
  const label=n=>media.label+' · '+t('Pagina')+' '+n;
  const cache=new Map();
  function face(n,side) {
    if(!n) return null;
    const sheet=document.createElement('div'), page=media.pages[n-1];
    sheet.className='paper-page '+side;
    sheet.dataset.page=String(n);
    // The cover keeps its finish as it moves between the stack and the leaf.
    // A guide can also change aspect ratio from one page to the next.
    if(digital)sheet.style.setProperty('--page-ratio',String(page.width/page.height));
    else if(n===1 || n===count)sheet.dataset.cover='';
    const img=new Image();
    img.className='mm-true-colour';
    img.alt=label(n);
    img.width=page.width;
    img.height=page.height;
    img.draggable=false;
    img.decoding='async';
    if(page.small) {
      img.sizes=single?'(max-width:767px) 90vw, 75vw':'48vw';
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
  async function preload(at) {
    await Promise.all(sheets(at).filter(Boolean).map(async sheet=>{
      const img=sheet.firstChild;
      try { await img.decode(); }
      catch {if (!img.naturalWidth) throw new Error('page unavailable');}
    }));
  }
  function show() {
    book.replaceChildren(...sheets(index).filter(Boolean));
    const numbers=spreads[index].filter(Boolean);
    output.textContent=numbers.join(' - ');
    output.setAttribute('aria-label',numbers.map(label).join(', '));
    if((!index && previous===document.activeElement)||(index===spreads.length-1 && next===document.activeElement)) {
      viewport.focus({preventScroll:true});
    }
    previous.disabled=!index;
    next.disabled=index===spreads.length-1;
    reader.dataset.spread=String(index);
    for(const key of cache.keys()) if(Math.abs(key-index)>1) cache.delete(key);
    reader.dispatchEvent(new Event('load'));
  }
  function near() {
    const current=generation;
    for(const key of [index-1,index+1]) {
      if(key>=0 && key<spreads.length) preload(key).catch(()=>{if(generation===current)cache.delete(key);});
    }
  }
  async function layout(width) {
    if (!width || disposed) return;
    const useSingle=digital || width<540;
    if(single===useSingle)return;
    const page=spreads?.[index]?.find(Boolean) || 1;
    const current=++generation;
    animation?.cancel();
    busy=true;
    single=useSingle;
    reader.classList.toggle('paper-single',single);
    cache.clear();
    spreads=spreadsFor(count,single);
    index=spreads.findIndex(pair=>pair.includes(page));
    try {
      await preload(index);
      if(disposed || generation!==current)return;
      show();
      busy=false;
    } catch {
      if(!disposed && generation===current)reader.dispatchEvent(new Event('error'));
    }
  }
  const observer=new ResizeObserver(([entry])=>layout(entry.contentRect.width));
  observer.observe(viewport);
  // Avoid decoding the rest of a document until it approaches the viewport.
  const approach=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting) && spreads && !busy)near();
  },{rootMargin:'220px'});
  approach.observe(reader);
  async function turn(to) {
    if(disposed || !spreads || busy || to<0 || to>=spreads.length || to===index) return;
    const current=generation;
    busy=true;
    try {
      await preload(to);
      if(disposed || generation!==current) return;
      const forward=to>index;
      if(!motion.matches && book.animate) {
        const [l,r]=sheets(index), [nl,nr]=sheets(to);
        if(!single && (forward ? r && nl : l && nr) && Math.abs(index-to)===1){
          const leaf=document.createElement('div');
          leaf.className='paper-turn';
          leaf.classList.toggle('over-left',!!(forward?l:nl));
          leaf.classList.toggle('over-right',!!(forward?nr:r));
          leaf.setAttribute('aria-hidden','true');
          leaf.append(...(forward?[r,nl]:[nr,l]));
          book.replaceChildren(...(forward?[l,nr]:[nl,r]).filter(Boolean),leaf);
          // One clock drives the hinge, the sheet's thickness and the light.
          // Reversing the turn reverses the complete lighting curve as well.
          animation=leaf.animate([
            {transform:'rotateY(0deg)','--paper-lift':'0'},
            {transform:'rotateY(-90deg) skewY(-1.25deg)','--paper-lift':'1',offset:.5},
            {transform:'rotateY(-180deg)','--paper-lift':'0'}
          ],{direction:forward?'normal':'reverse',duration:580,fill:'both',easing:'cubic-bezier(.4,0,.26,1)'});
        }else{
          book.replaceChildren(...[nl,nr].filter(Boolean));
          animation=book.animate([{opacity:.35},{opacity:1}],
            {duration:255,easing:'cubic-bezier(.2,.8,.2,1)'});
        }
        await animation.finished;
        animation.cancel();
        animation=null;
      }
      if(disposed || generation!==current) return;
      index=to;
      show();near();
    } catch {
      if(!disposed && generation===current) {
        cache.delete(to);show();reader.dispatchEvent(new Event('error'));
      }
    } finally {if(generation===current)busy=false;}
  }
  previous.onclick=()=>turn(index-1);
  next.onclick=()=>turn(index+1);
  reader.addEventListener('keydown',event=>{
    if(!spreads || event.ctrlKey||event.metaKey||event.altKey) return;
    const target={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:spreads.length-1}[event.key];
    if(target==null) return;
    event.preventDefault();
    turn(target);
  });
  viewport.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
    viewport.setPointerCapture(e.pointerId);
  };
  viewport.onpointercancel=()=>{start=null;};
  viewport.onpointerup=e=>{
    if(!start || e.pointerId!==start.id) return;
    const x=e.clientX-start.x, y=e.clientY-start.y;
    start=null;
    if(Math.abs(x)>32 && Math.abs(x)>1.3*Math.abs(y)) turn(index+(x<0?1:-1));
    else if(Math.hypot(x,y)<=8) turn(index+(index && e.clientX<viewport.getBoundingClientRect().left+viewport.clientWidth/2?-1:1));
  };
  reader.dispose=()=>{disposed=true;observer.disconnect();approach.disconnect();animation?.cancel();cache.clear();};
  return reader;
}
