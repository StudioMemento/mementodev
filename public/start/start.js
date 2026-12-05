import { fitInk, fitOnResize } from '../js/fit-ink.mjs';
const map = document.querySelector('.location-map');
const zoom = map.querySelector('.map-zoom');
zoom.addEventListener('click', () => {
  const focused = zoom.getAttribute('aria-pressed') !== 'true';
  zoom.setAttribute('aria-pressed', String(focused));
  map.toggleAttribute('data-close-view', focused);
});

// Keep the selected LevelUp experience in the draft opened by the project contact.
const params = new URLSearchParams(location.search);
const idea = (params.get('idea') || '').trim().slice(0, 2000);
if (params.get('from') === 'levelup' && idea) {
  const contact = document.getElementById('mm-email-studio');
  contact.href += '?body=' + encodeURIComponent(idea);
}
const service = params.get('servizio');
if (service) document.getElementById('mm-email-studio').href = 'mailto:info@mementostudio.it?subject=' + encodeURIComponent('Informazioni · ' + service.slice(0,100));
for (const question of document.querySelectorAll('.faq-item')) {
  question.querySelector('summary').addEventListener('click',event=>{
    if(question.open) event.preventDefault();
  });
  question.addEventListener('toggle',()=>{
    if(!question.open)return;
    for(const item of document.querySelectorAll('.faq-item')) if(item!==question)item.open=false;
    for(const img of document.querySelectorAll('.faq-photo')) img.classList.toggle('is-active',question.id==='faq-'+img.dataset.question);
  });
}
fitOnResize(document.querySelectorAll('.explore-words,.location-section'),(parent,width)=>{
  const lines=parent.querySelectorAll('.explore-line,.fit-heading');
  for (const line of lines)fitInk(line,width);
});
