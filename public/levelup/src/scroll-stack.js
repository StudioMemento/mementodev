import { MEDIA } from '../../js/media.mjs';
// Lay out an opaque card one scroll interval below the previous one. At its
// pin it stops moving, then gently recedes as the next card slides over it.
export function mountScrollStack(list) {
  const section = list.closest('.steps-section');
  const stage = section.querySelector('.steps-sticky');
  const heading = stage.querySelector('.section-heading');
  const cards = [...list.children];
  if (cards.length < 2 || !CSS.supports('position','sticky') || !window.ResizeObserver || !window.IntersectionObserver) return;
  const natural=matchMedia('(pointer:coarse), (max-width:767px)');
  const still = matchMedia(MEDIA.still);
  const compact = matchMedia('(max-height:560px), (max-width:359px) and (max-height:700px)');
  const last = cards.length - 1;
  const hold = .42;
  section.style.setProperty('--transitions', last);
  section.style.setProperty('--hold', hold);
  let travel = 1, position = 0, target = 0, frame = 0, previousTime = 0, visible = false;

  function scrollPosition() {
    return Math.max(0, Math.min(last, -section.getBoundingClientRect().top / travel));
  }
  function draw() {
    cards.forEach((card, index) => {
      const covered = Math.min(last-index, Math.max(0, position-index));
      const whole = Math.floor(covered);
      const fraction = Math.max(0, (covered-whole-.16)/.84);
      const depth = whole + fraction*fraction*(3-2*fraction);
      card.style.setProperty('--approach', (Math.max(0, index-position)*travel).toFixed(2)+'px');
      card.style.setProperty('--scale', (1-.052*depth).toFixed(4));
      card.style.setProperty('--shade', (.16*depth).toFixed(4));
      card.style.setProperty('--copy-opacity', Math.max(0,1-1.6*depth).toFixed(4));
    });
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = previousTime = 0;
  }
  function settle() {
    stop();
    position = target = scrollPosition();
    draw();
  }
  function tick(now) {
    frame = 0;
    const dt = previousTime ? Math.min(64,now-previousTime) : 16;
    previousTime = now;
    position += (target-position)*(1-Math.exp(-dt/65));
    if (Math.abs(target-position)*travel < .25) position = target;
    draw();
    if (position !== target) frame = requestAnimationFrame(tick);
    else previousTime = 0;
  }
  function onScroll() {
    if (!visible || !section.hasAttribute('data-stack')) return;
    target = scrollPosition();
    if (!frame && position !== target) frame = requestAnimationFrame(tick);
  }
  function measure() {
    if(natural.matches){
      stop();
      section.removeAttribute('data-stack');
      section.style.removeProperty('--brief-height');
      return;
    }
    const required=Math.ceil(Math.max(...cards.map(card=>{
      const copy=card.querySelector('.step-copy')
      return copy.offsetHeight+copy.offsetTop*2
    })))
    section.style.setProperty('--brief-height',required+'px')
    const enough=required+heading.offsetHeight+Math.max(145,innerHeight*.23)<innerHeight
    const wanted=!still.matches&&!compact.matches&&enough
    if(section.hasAttribute('data-stack')!==wanted)section.toggleAttribute('data-stack',wanted)
    if (!wanted) return;
    section.style.setProperty('--heading-height',heading.offsetHeight+'px');
    travel = Math.max(1,(section.offsetHeight-stage.offsetHeight)/(last+hold));
    settle();
  }
  function syncMotion() {
    stop();
    measure();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && section.hasAttribute('data-stack')) settle();
    else stop();
  }, {rootMargin:'12% 0px'}).observe(section);
  const sizes = new ResizeObserver(measure);
  for (const element of [stage,heading,...list.querySelectorAll('.step-copy')]) sizes.observe(element);
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('pageshow',syncMotion);
  window.addEventListener('resize',measure,{passive:true});
  still.addEventListener('change',syncMotion);
  natural.addEventListener('change',syncMotion);
  compact.addEventListener('change',syncMotion);
  list.addEventListener('focusin',event=>{
    if(!section.hasAttribute('data-stack')||!event.target.matches(':focus-visible'))return
    const index=cards.indexOf(event.target.closest('.step-slot'))
    if(index>=0&&Math.abs(position-index)>.18){
      window.scrollTo({top:scrollY+section.getBoundingClientRect().top+travel*index,behavior:'instant'})
      settle()
    }
  });
  syncMotion();
}
