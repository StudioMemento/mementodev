import { fitInk, fitOnResize } from './fit-ink.mjs';
import { MEDIA } from './media.mjs';

const head = document.querySelector('.legal-page-head');
const phone = matchMedia(MEDIA.smallPhone);
function fitTitle() {
  const width = head.getBoundingClientRect().width;
  for (const line of head.querySelectorAll(phone.matches ? '.legal-phone' : '.legal-wide')) fitInk(line,width);
}
fitOnResize([head],fitTitle);
phone.addEventListener('change',fitTitle);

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
