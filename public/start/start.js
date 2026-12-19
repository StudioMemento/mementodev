import { t } from '../js/lang.mjs';
import { mountChapterTitles } from '../js/chapter-titles.mjs';
import { fitInk, fitOnResize } from '../js/fit-ink.mjs';

// Keep the enquiry associated with the experience or service that led here.
const params = new URLSearchParams(location.search);
const contact = document.getElementById('mm-email-studio');
const idea = (params.get('idea') || '').trim().slice(0, 2000);
const service = params.get('servizio');
if (service) contact.href += '?subject=' + encodeURIComponent(t('Informazioni') + ' · ' + service.slice(0,100));
else if (params.get('from') === 'levelup' && idea) contact.href += '?body=' + encodeURIComponent(idea);

for (const panel of document.querySelectorAll('.faq-panel')) {
  const questions = panel.querySelectorAll('.faq-item');
  const photos = new Map(Array.from(panel.querySelectorAll('.faq-photo'), image => [image.dataset.question,image]));
  for (const question of questions) {
    question.querySelector('summary').addEventListener('click', event => {
      if (question.open) event.preventDefault();
    });
    question.addEventListener('toggle', () => {
      if (!question.open) return;
      for (const other of questions) if (other !== question && other.open) other.open = false;
      const next = photos.get(question.id.slice(4));
      const reveal = () => {
        if (!question.open) return;
        for (const image of photos.values()) image.classList.toggle('is-active',image === next);
      };
      if (next.complete && next.naturalWidth) reveal();
      else next.addEventListener('load',reveal,{once:true});
    });
  }
  
}

mountChapterTitles();
fitOnResize(document.querySelectorAll('.hero-title,.explore-words'), (parent, width) => {
  for (const line of parent.querySelectorAll('.hero-line,.explore-line')) fitInk(line,width);
});

// Keep one type size on all four lines; distribute only the missing width
// between characters, using the loaded font and its real optical sizing.
fitOnResize(document.querySelectorAll('.location-details'), details => {
  const lines = [...details.querySelectorAll('.location-fact > *')];
  const range = document.createRange();
  for (const line of lines) line.style.removeProperty('--fact-tracking');
  const widths = lines.map(line => {
    range.selectNodeContents(line);
    return range.getBoundingClientRect().width;
  });
  const target = Math.min(details.firstElementChild.clientWidth, Math.max(...widths));
  lines.forEach((line, index) => {
    const gaps = Math.max(1, [...line.textContent].length - 1);
    line.style.setProperty('--fact-tracking', ((target - widths[index]) / gaps).toFixed(3) + 'px');
  });
});

// Keep the address usable as an ordinary Maps link even if scripts or a
// satellite image fail. Loading a new scale never unloads the current one.
const tour = document.querySelector('.location-tour');
if (tour) {
  const card = tour.querySelector('.location-card');
  const scenes = [...card.querySelectorAll('.location-scene')];
  const levels = [...tour.querySelectorAll('.location-levels button')];
  const live = tour.querySelector('.location-status');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let shown = 0, target = 0, ticket = 0, pointer = null, suppressUntil = 0;
  let movement;
  function load(index) {
    const image = scenes[index].querySelector('img[data-src]');
    if (!image) return;
    if (!image.hasAttribute('src')) image.src = image.dataset.src;
    return image;
  }
  async function go(index) {
    const request = ++ticket;
    target = (index + scenes.length) % scenes.length;
    const image = load(target);
    if (image) {
      card.setAttribute('aria-busy','true');
      try { await image.decode(); }
      catch {
        if (request !== ticket) return;
        image.removeAttribute('src');
        target = shown;
        card.removeAttribute('aria-busy');
        live.textContent = document.documentElement.lang === 'en' ? 'Image unavailable. Try again.' : 'Immagine non disponibile. Riprova.';
        return;
      }
    }
    if (request !== ticket) return;
    card.removeAttribute('aria-busy');
    if (target === shown) return;
    const farther = target > shown;
    const old = scenes[shown], current = scenes[target];
    movement?.cancel();
    old.classList.remove('is-current');
    old.setAttribute('aria-hidden','true');
    levels[shown].setAttribute('aria-pressed','false');
    current.classList.add('is-current');
    current.removeAttribute('aria-hidden');
    levels[target].setAttribute('aria-pressed','true');
    if (!reduce.matches && current.animate) {
      const art = current.querySelector('.atlas,.location-photo');
      movement = art.animate([{transform:farther ? 'scale(1.48)' : 'scale(.87)'},{transform:'scale(1)'}],
        {duration:680,easing:'cubic-bezier(.16,.76,.22,1)'});
    }
    shown = target;
    live.textContent = levels[shown].title;
    if (!navigator.connection?.saveData && shown < scenes.length-1) load(shown+1);
  }
  for (const arrow of tour.querySelectorAll('[data-step]')) {
    arrow.hidden = false;
    arrow.addEventListener('click',()=>go(target + Number(arrow.dataset.step)));
  }
  tour.querySelector('.location-levels').hidden = false;
  levels.forEach((key,i)=>key.addEventListener('click',()=>go(i)));
  tour.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const next = {ArrowLeft:target-1, ArrowRight:target+1, Home:0, End:scenes.length-1}[e.key];
    if (next === undefined) return;
    e.preventDefault();
    go(next);
    if (levels.includes(e.target)) levels[target].focus({preventScroll:true});
  });
  card.addEventListener('dragstart',e=>e.preventDefault());
  card.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0) return;
    suppressUntil = 0;
    pointer = {id:e.pointerId,x:e.clientX,y:e.clientY};
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove',e=>{
    if (!pointer || pointer.id !== e.pointerId || pointer.axis) return;
    const x = Math.abs(e.clientX-pointer.x), y = Math.abs(e.clientY-pointer.y);
    if (Math.max(x,y)>7) pointer.axis = x>1.18*y ? 'x' : 'y';
  });
  card.addEventListener('pointerup',e=>{
    if (!pointer || pointer.id !== e.pointerId) return;
    const x=e.clientX-pointer.x, y=e.clientY-pointer.y;
    if (Math.max(Math.abs(x),Math.abs(y))>8) suppressUntil = performance.now()+460;
    if (pointer.axis !== 'y' && Math.abs(x)>Math.max(28,Math.abs(y)*1.18)) go(target+(x<0 ? 1 : -1));
    pointer = null;
  });
  for (const name of ['pointercancel','lostpointercapture']) card.addEventListener(name,()=>{pointer=null;});
  card.addEventListener('click',e=>{ if (e.detail && performance.now()<suppressUntil) e.preventDefault(); });
  if (!navigator.connection?.saveData && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) { load(1); observer.disconnect(); }
    },{rootMargin:'280px'});
    observer.observe(card);
  }
}
