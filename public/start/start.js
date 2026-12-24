import { isEnglish } from '../js/lang.mjs';
import { addresses, context, readDraft } from '../js/enquiry.mjs';
import { mountChapterTitles } from '../js/chapter-titles.mjs';
import { fitInk, fitOnResize } from '../js/fit-ink.mjs';

const params = new URLSearchParams(location.search);
const contact = document.getElementById('mm-email-studio');
const whatsapp = document.getElementById('mm-whatsapp-link');
const email=contact.href.slice('mailto:'.length);
const phone=new URL(whatsapp.href).pathname;
const summary=document.getElementById('enquiry');
const names=JSON.parse(summary.dataset.names);
let timer;
function renderContact(){
  clearTimeout(timer);
  const draft=readDraft(params.get('draft'));
  const message=context(location.search,names,isEnglish,draft);
  // A bookmark from an older release can still open the saved draft.
  const legacy=params.get('from')==='levelup' && params.get('idea')?.trim();
  if (legacy && !message.label) {
    message.body=legacy.slice(0,2000);
    message.label='LevelUp';
  }
  const links=addresses({email,phone,...message});
  contact.href=links.email;
  whatsapp.href=links.whatsapp;
  summary.hidden=!message.label;
  summary.querySelector('summary').textContent=message.label ? (isEnglish?'Message':'Messaggio')+' · '+message.label : '';
  summary.querySelector('p').textContent=message.label ? message.body : '';
  if (message.expires) timer=setTimeout(renderContact,Math.max(1,message.expires-Date.now()+1));
}
renderContact();
if (params.has('idea')) {
  const clean=new URL(location.href);
  clean.searchParams.delete('idea');
  history.replaceState(history.state,'',clean);
  for(const anchor of document.querySelectorAll('[data-lang-switch]')){
    const next=new URL(anchor.href);
    next.searchParams.delete('idea');
    anchor.href=next.href;
  }
}
window.addEventListener('pageshow',e=>{if(e.persisted)renderContact()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden && params.has('draft'))renderContact()});

for (const panel of document.querySelectorAll('.faq-panel')) {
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
