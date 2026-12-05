import { layout } from './home-model.mjs';
import { Slider } from './slider.mjs';
import { bindHomeWheel } from './home-wheel.mjs';

const hub = document.querySelector('#hub');
const cards = [...hub.querySelectorAll('.home-card')];
const dock = [...document.querySelectorAll('.mm-dock a')];
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const status = document.querySelector('#home-status');
const titles = cards.map(card => card.querySelector('h2'));

const words=titles.map(title=>{
  const svg=title.querySelector('.home-type-art');
  const letters=[...svg.querySelectorAll('[data-ink-letter]')];
  const ink=letters.reduce((total,letter)=>total+Number(letter.dataset.width),0);
  return {svg,letters,ink};
});
const bearing=60, minimumSpacing=22;
const widest=Math.max(...words.map(w=>2*bearing+w.ink+(w.letters.length-1)*minimumSpacing));
let lastWidth=0, lastHeight=0;

function fitTitles(frame) {
  const width=frame.width-2*frame.padding;
  if (width===lastWidth && frame.height===lastHeight) return;
  lastWidth=width;lastHeight=frame.height;
  const em=Math.min(frame.height*.32,width*1000/widest);
  const units=width*1000/em;
  hub.style.setProperty('--home-type-size',em.toFixed(3)+'px');
  for (const {svg,letters,ink} of words) {
    svg.setAttribute('viewBox','0 -54 '+units.toFixed(3)+' 838');
    const space=(units-2*bearing-ink)/(letters.length-1);
    let at=bearing;
    for (const letter of letters) {
      letter.setAttribute('x',at.toFixed(3));
      at+=Number(letter.dataset.width)+space;
    }
  }
}
const brand=document.querySelector('.mm-brand');
const brandGlyphs=[...brand.querySelectorAll('.mm-glyph')];
function clearBrandLight() {
  for (const glyph of brandGlyphs) glyph.style.removeProperty('--mark-light');
}
function lightBrand(event) {
  for (const glyph of brandGlyphs) {
    const r=glyph.getBoundingClientRect();
    const distance=Math.hypot(Math.max(r.left-event.clientX,0,event.clientX-r.right),Math.max(r.top-event.clientY,0,event.clientY-r.bottom));
    const t=Math.max(0,1-distance/18);
    glyph.style.setProperty('--mark-light',(t*t*(3-2*t)).toFixed(3));
  }
}
brand.addEventListener('pointermove',lightBrand,{passive:true});
brand.addEventListener('pointerdown',lightBrand,{passive:true});
brand.addEventListener('pointerleave',clearBrandLight);
brand.addEventListener('pointercancel',clearBrandLight);

function hashIndex() {
  const slug = location.hash.slice(1).toLowerCase();
  return cards.findIndex(card => card.dataset.page === (slug === 'memento' ? 'studio' : slug === 'projects' ? 'portfolio' : slug));
}
function sizeHome() {
  const viewport = window.visualViewport;
  const height = viewport?.scale === 1 ? Math.min(innerHeight, viewport.height) : innerHeight;
  const frame = layout(document.documentElement.clientWidth, height, {
    logoBottom:document.querySelector('.mm-brand').getBoundingClientRect().bottom,
    dockTop:document.querySelector('.mm-dock').getBoundingClientRect().top
  });
  const sizes = {'--view-height':height, '--card-w':frame.width, '--card-h':frame.height,
    '--card-pad':frame.padding, '--cut':frame.cut, '--previous-y':frame.previousY,
    '--next-y':frame.nextY, '--arrow-h':frame.arrowHeight};
  for (const [name, value] of Object.entries(sizes)) hub.style.setProperty(name, value + 'px');
  fitTitles(frame);
  for (const card of cards) {
    card.querySelector('img').sizes = Math.ceil(frame.width) + 'px';
  }
}
function markSection(index) {
  dock.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
const initial = Math.max(0, hashIndex());
const slider = new Slider(hub, {
  cards:'.home-card', axis:'y', threeVisible:true, wheel:false, active:initial, fit:sizeHome,
  onSettle:markSection,
  onCommit(index) {
    const card = cards[index];
    status.textContent = card.getAttribute('aria-label');
    history.replaceState(history.state, '', '#' + card.dataset.page);
  }
});
bindHomeWheel(slider);
markSection(initial);
previous.hidden = next.hidden = false;
previous.addEventListener('click', () => slider.step(-1));
next.addEventListener('click', () => slider.step(1));
for (const arrow of [previous,next]) {
  let timer=0;
  arrow.addEventListener('pointerdown',()=>{
    clearTimeout(timer);
    arrow.setAttribute('data-flash','');
    timer=setTimeout(()=>arrow.removeAttribute('data-flash'),380);
  },{passive:true});
}
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
  if (document.activeElement !== document.body && document.activeElement !== hub) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    hub.querySelector('.home-card[data-active=true]')?.click();
  } else slider.key(event);
});
window.addEventListener('hashchange', () => {
  const index = hashIndex();
  if (index >= 0) slider.select(index);
});
window.visualViewport?.addEventListener('resize', () => slider.scheduleMeasure(), {passive:true});
window.addEventListener('pageshow', () => slider.measure());
