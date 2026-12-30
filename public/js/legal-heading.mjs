import { fitOnResize } from './fit-ink.mjs';

// The template marks actual sentence ends, including those after inline links.
// Measure each full stop on its current line, after applying any earlier break.
function fitSentences(paragraph, width) {
  const halfway = paragraph.getBoundingClientRect().left + width / 2;
  const range = document.createRange();
  range.setStart(paragraph, 0);
  for (const mark of paragraph.querySelectorAll('.sentence-break')) {
    range.setEndBefore(mark);
    const lines = range.getClientRects();
    const last = lines[lines.length - 1];
    if (last) mark.hidden = last.right <= halfway;
  }
}
const prose = [...document.querySelectorAll('.legal-block p')].filter(p => p.querySelector('.sentence-break'));
fitOnResize(prose, fitSentences);
