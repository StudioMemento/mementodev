import { fitInk, fitOnResize } from '../js/fit-ink.mjs';
const preferenceKey = 'memento.maps.enabled';
const checkbox = document.getElementById('map-enabled');
const outlet = document.getElementById('mm-map-area');
const loadMap = document.getElementById('mm-load-map');

function setMap(enabled) {
  checkbox.checked = enabled;
  document.querySelector("#map-intro").hidden = enabled;
  if (enabled && !outlet.firstElementChild) {
    outlet.append(document.getElementById('map-template').content.cloneNode(true));
  } else if (!enabled) {
    outlet.textContent = '';
  }
}

function chooseMap(enabled) {
  setMap(enabled);
  try { sessionStorage.setItem(preferenceKey, String(enabled)); } catch {}
}

let enabled = true;
try { enabled = sessionStorage.getItem(preferenceKey) !== 'false'; } catch {}
setMap(enabled);
checkbox.closest('label').hidden = false;
checkbox.addEventListener('change', () => chooseMap(checkbox.checked));
loadMap.addEventListener('click', () => chooseMap(true));

// Keep the selected LevelUp experience in the draft opened by the project contact.
const params = new URLSearchParams(location.search);
const idea = (params.get('idea') || '').trim().slice(0, 2000);
if (params.get('from') === 'levelup' && idea) {
  const contact = document.getElementById('mm-email-project');
  contact.href += '?body=' + encodeURIComponent(idea);
}
const dialog = document.querySelector('#mm-dialog');
let opener;
for (const button of document.querySelectorAll('[data-policy]')) {
  button.addEventListener('click', () => {
    opener = button;
    const target = document.getElementById('policy-'+button.dataset.policy);
    for (const section of dialog.querySelectorAll('section')) section.hidden = section!==target;
    const heading=target.querySelector('h2');
    dialog.setAttribute('aria-label',heading.textContent);
    dialog.showModal();
    document.body.classList.add('modal-open');
    heading.focus();
  });
}
document.querySelector('#mm-dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');opener?.focus({preventScroll:true});});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
for (const question of document.querySelectorAll('.faq-item')) {
  question.addEventListener('toggle',()=>{
    if(!question.open)return;
    for(const item of document.querySelectorAll('.faq-item')) if(item!==question)item.open=false;
    for(const img of document.querySelectorAll('.faq-photo')) img.classList.toggle('is-active',question.id==='faq-'+img.dataset.question);
  });
}
fitOnResize(document.querySelectorAll('.hero-title,.explore-words,.location-section'),(parent,width)=>{
  const lines=parent.querySelectorAll('.hero-line,.explore-line,.fit-heading');
  for (const line of lines)fitInk(line,width);
});
