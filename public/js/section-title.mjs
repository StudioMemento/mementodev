// Section titles: thin capitals spread across the content width (Servizi, LevelUp,
// Contatti). The page ships the heading as plain text (translated by the build);
// here it becomes one or two rows of letters. The letters still read as the same
// words in the document; screen readers get the sentence from aria-label.
// (A hidden copy of the text inside the heading would show through the gradient,
// which is clipped to every glyph of the element.)
import { measureInk, fitOnResize } from './fit-ink.mjs';

const MAX_SIZE = 190, MAX_RATIO = .145;

function row(text) {
  const line = document.createElement('span');
  line.className = 'mm-spread-line';
  line.setAttribute('aria-hidden', 'true');
  for (const letter of text) {
    const glyph = document.createElement('span');
    glyph.textContent = letter === ' ' ? ' ' : letter;
    line.append(glyph);
  }
  return line;
}

function prepare(title) {
  if (title.dataset.spread) return;
  const text = title.textContent.replace(/\s+/g, ' ').trim();
  title.dataset.spread = text;
  title.setAttribute('aria-label', text);
}

// One line when the letters stay large enough, otherwise two lines split near the middle.
function layout(title, width) {
  if (width < 2) return;
  const css = getComputedStyle(title);
  const text = title.dataset.spread.toLocaleUpperCase(document.documentElement.lang || 'it');
  const ratio = parseFloat(css.getPropertyValue('--spread-ratio')) || 1.16;
  const minimum = parseFloat(css.getPropertyValue('--spread-min')) || 0;
  const twoRows = css.getPropertyValue('--spread-rows').trim() === '2';
  const units = line => (measureInk(line, 100, css.fontWeight, css.fontFamily)?.advance || line.length * 60) / 100 * ratio;
  const sizeOf = lines => Math.min(width * MAX_RATIO, MAX_SIZE, ...lines.map(line => width / units(line)));
  let lines = [text], size = sizeOf(lines);
  if ((twoRows || size < minimum) && text.includes(' ')) {
    const spaces = [...text.matchAll(/ /g)].map(match => match.index);
    const best = spaces.map(index => [text.slice(0, index), text.slice(index + 1)])
      .map(pair => ({pair, size: sizeOf(pair)})).sort((a, b) => b.size - a.size)[0];
    if (twoRows || best.size > size) ({pair: lines, size} = best);
  }
  const key = lines.join('\n');
  if (title.dataset.spreadLines !== key) {
    title.dataset.spreadLines = key;
    title.replaceChildren(...lines.map(row));
  }
  title.style.fontSize = size.toFixed(3) + 'px';
  // Align the visible ink, not the side bearings, with the content edges.
  for (const line of title.querySelectorAll('.mm-spread-line')) {
    const first = line.firstElementChild, last = line.lastElementChild;
    const a = measureInk(first.textContent, size, css.fontWeight, css.fontFamily);
    const b = measureInk(last.textContent, size, css.fontWeight, css.fontFamily);
    const guard = Math.max(1.5, size * .022);
    if (a) first.style.marginInlineStart = (Math.max(-size*.1, a.left) + guard).toFixed(2) + 'px';
    if (b) last.style.marginInlineEnd = (Math.max(-size*.1, b.right - b.advance) + guard).toFixed(2) + 'px';
  }
}

export function mountSectionTitles(root = document) {
  const titles = [...root.querySelectorAll('.mm-section-title')];
  for (const title of titles) prepare(title);
  fitOnResize(titles.map(title => title.parentElement), (box, width) => {
    for (const title of box.querySelectorAll(':scope > .mm-section-title')) layout(title, width);
  });
  // A phone can move in or out of a short landscape layout without
  // changing the width of the catalogue (browser chrome or split view).
  const landscape=matchMedia('(orientation:landscape) and (max-height:520px) and (pointer:coarse)');
  landscape.addEventListener('change',()=>{
    for(const title of titles) if(title.closest('.catalogue-group')) layout(title,title.parentElement.getBoundingClientRect().width);
  });
  return titles;
}
