import { layout } from './home-model.mjs';
import { measureInk } from './fit-ink.mjs';
import { Slider } from './slider.mjs';
import { bindHomeWheel } from './home-wheel.mjs';

const hub = document.querySelector('#hub');
const cards = [...hub.querySelectorAll('.home-card')];
const dock = [...document.querySelectorAll('.mm-dock a')];
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const status = document.querySelector('#home-status');
const titles = cards.map(card => card.querySelector('h2'));

const characterSamples = new Map();
for (const title of titles) for (const span of title.children) characterSamples.set(span.textContent, span);
let lastFit = '';

function fitTitles(frame) {
  const type = getComputedStyle(titles[0]);
  const key = [frame.width,frame.height,frame.padding,type.fontWeight,document.fonts?.check('360 100px Inter')].join('/');
  if (key === lastFit) return;
  lastFit = key;
  const available = frame.width - 2 * frame.padding;
  let size = Math.min(frame.height * .32, available * .20);
  // DOM advances include the actual variable font axis chosen by the browser.
  // Canvas supplies only the edge of the painted ink inside the first/last span.
  for (let pass = 0; pass < 3; pass++) {
    hub.style.setProperty('--home-type-size',size.toFixed(3)+'px');
    const metrics = new Map();
    for (const [letter, span] of characterSamples) {
      const advance = parseFloat(getComputedStyle(span).width);
      const ink = measureInk(letter,size,type.fontWeight,type.fontFamily);
      metrics.set(letter,{advance,left:ink?.left ?? 0,right:ink ? ink.right-advance : 0});
    }
    let widest = 0;
    for (const title of titles) {
      const letters = Array.from(title.textContent,letter => metrics.get(letter));
      const first = letters[0].left, last = letters.at(-1).right;
      const inkWidth = letters.reduce((sum,letter) => sum + letter.advance,first + last);
      widest = Math.max(widest,inkWidth + (letters.length-1) * size * .014);
      title.style.setProperty('--first-bearing',first.toFixed(3)+'px');
      title.style.setProperty('--last-bearing',last.toFixed(3)+'px');
    }
    if (widest <= available || pass === 2) break;
    size *= (available-.75)/widest;
  }
}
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
    card.querySelector('img').sizes = Math.ceil(Math.max(frame.width, frame.height * 2)) + 'px';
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
document.fonts?.ready.then(() => slider.scheduleMeasure());
markSection(initial);
previous.hidden = next.hidden = false;
previous.addEventListener('click', () => slider.step(-1));
next.addEventListener('click', () => slider.step(1));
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
