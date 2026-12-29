import { mountBrief } from '../js/brief.mjs';
import { mountJourney } from './atlas/journey.mjs';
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

for (const panel of document.querySelectorAll('.faq-section')) {
  const tabs = [...panel.querySelectorAll('[role=tab]')];
  const photos = panel.querySelectorAll('.faq-photo');
  function select(index) {
    for (const [i, tab] of tabs.entries()) {
      const current = i === index;
      tab.setAttribute('aria-selected', String(current));
      tab.tabIndex = current ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !current;
      photos[i].classList.toggle('is-active', current);
    }
  }
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const n = tabs.length;
      const next = {ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus({preventScroll:true});
    });
  }
  // Also support browsers without native grouping of details[name].
  for (const list of panel.querySelectorAll('.faq-list')) {
    list.addEventListener('toggle', ({target}) => {
      if (!target.matches('details[open]')) return;
      for (const item of list.querySelectorAll('details[open]')) if (item !== target) item.open = false;
    }, true);
  }
}

// The native controls work immediately. Only activate the same three
// backgrounds as LevelUP when the user approaches them.
const list = document.getElementById('memento-percorso');
mountBrief(list, {
  initialText: params.get('from') === 'levelup' ? idea : '',
  service: (service || '').trim().slice(0,100)
});
if ('IntersectionObserver' in window && !navigator.connection?.saveData) {
  const surface = list.parentElement;
  const approach = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    approach.disconnect();
    if (matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) return;
    import('../levelup/lab/brief-fx.js').then(mod => mod.mountBriefEffects(surface)).catch(() => {
      // The three local illustrations are the non-WebGL version.
    });
  }, {rootMargin:'540px 0px'});
  approach.observe(surface);
}

mountJourney(document.getElementById('atlante'));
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
