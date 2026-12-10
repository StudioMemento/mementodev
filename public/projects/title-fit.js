// Prefer the common type size. Only unusually long names need a smaller size.
export function titleLayout(value, width, maximum, measure) {
  const text = String(value || '').trim(), words = text.split(/\s+/);
  const sizeFor = line => Math.min(maximum, width / Math.max(.001, measure(line)));
  let best = {lines:[text],size:sizeFor(text)};
  if (best.size === maximum) return best;
  for (let at=1; at<words.length; at++) {
    const lines = [words.slice(0,at).join(' '),words.slice(at).join(' ')];
    const size = Math.min(...lines.map(sizeFor));
    if (size > best.size) best = {lines,size};
  }
  return best;
}

export function fitProjectTitle(title, value) {
  if (!title || !title.clientWidth) return;
  const text = String(value || '').trim();
  if (title.textContent !== text || title.firstElementChild) title.textContent = text;
  title.style.removeProperty('font-size');
  const range = document.createRange();
  range.selectNodeContents(title);
  const box = title.getBoundingClientRect(), lines = [...range.getClientRects()];
  if (lines.length <= 2 && lines.every(line => line.left >= box.left-1 && line.right <= box.right+1)) return;

  const style = getComputedStyle(title), size = parseFloat(style.fontSize);
  const pen = document.createElement('canvas').getContext('2d');
  if (!pen) return;
  pen.font = style.fontWeight+' '+size+'px '+style.fontFamily;
  const tracking = parseFloat(style.letterSpacing) || 0;
  const measure = line => (pen.measureText(line).width + [...line].length * tracking) / size;
  const result = titleLayout(text, title.clientWidth-3, size, measure);
  title.style.fontSize = Math.max(1, result.size * .99)+'px';
  title.replaceChildren(...result.lines.map(line => {
    const span = document.createElement('span');
    span.className = 'title-line'; span.textContent = line; return span;
  }));
}
