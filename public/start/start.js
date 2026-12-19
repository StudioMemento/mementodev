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
