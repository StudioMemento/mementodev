import { fitInk, fitOnResize } from '../../js/fit-ink.mjs';
import { escape, lines, image, benefitMarkup, PHONE } from './benefit-markup.js';
import { benefits, experiences, visions, steps, contactUrl, serviceUrl } from './content.js';
import { Slider, bindDots } from '/js/slider.mjs';
import { DemoPlayer } from './player.js';
import { icon } from '../../js/interface-icons.mjs';

const $ = selector => document.querySelector(selector);
const initialBenefits = $('#benefits .carousel-stage');
if (!initialBenefits.firstElementChild) initialBenefits.innerHTML = benefitMarkup();
$('#portfolio .carousel-stage').innerHTML = experiences.map((item, i) => {
  const title = escape(item.title);
  return `<article class="showcase-card cut-frame mm-tab" data-slide="${i}" role="group" aria-roledescription="slide" aria-label="${i+1} di ${experiences.length}">
    <div class="mm-slide-face">${image(item)}<span class="mm-slide-blur" aria-hidden="true"></span>
      <button type="button" class="thumb-select" data-slide-primary aria-controls="demo-panel" aria-pressed="${i === 0}" aria-label="${title}"></button>
      <div class="thumb-caption"><span class="project-name mm-type">${title}</span>
        <button type="button" class="thumb-expand" data-expand-demo data-slide-control aria-controls="demo-panel" aria-haspopup="dialog" aria-label="Espandi ${title} a schermo intero">${icon('expand')}</button>
      </div>
    </div></article>`;
}).join('');
$('#vision-grid').innerHTML = visions.map(item => `
  <article class="vision-card cut-frame vision-${item.id} mm-tab" aria-labelledby="vision-${item.id}-title">
    <div class="vision-copy"><h3 class="gradient-text mm-type" id="vision-${item.id}-title">${lines(item.title)}</h3><p>${escape(item.copy)}</p></div>
    <div class="vision-art"><div class="comparison" id="comparison-${item.id}">
      <img src="${item.after}" srcset="${item.after.replace('.webp','-672.webp')} 672w, ${item.after.replace('.webp','-1344.webp')} 1344w, ${item.after} 1680w" sizes="(max-width:767px) 80vw, (max-width:1279px) 70vw, 60vw" alt="${escape(item.alt)}" width="1680" height="720" loading="lazy" decoding="async" draggable="false">
      <div class="comparison-before"><img src="${item.before}" srcset="${item.before.replace('.webp','-672.webp')} 672w, ${item.before.replace('.webp','-1344.webp')} 1344w, ${item.before} 1680w" sizes="(max-width:767px) 80vw, (max-width:1279px) 70vw, 60vw" alt="Lo stesso soggetto come modello di base" width="1680" height="720" loading="lazy" decoding="async" draggable="false"></div>
      <div class="comparison-divider" aria-hidden="true"><span><img src="assets/icons/caret-left.svg" alt=""><img src="assets/icons/caret-right.svg" alt=""></span></div>
      <label class="sr-only" for="range-${item.id}">Confronta ${escape(item.title.join(' '))} Trascina per cambiare materiali e finiture.</label>
      <input id="range-${item.id}" type="range" min="0" max="100" value="50" aria-valuetext="50% modello di base, 50% materiali e finiture">
    </div></div>
  </article>`).join('');
$('#steps-grid').innerHTML = steps.map(item => `
  <li class="step-card cut-frame mm-tab"><img class="step-art" src="${item.asset}?v=45" srcset="${item.asset.replace('.webp','-768.webp')}?v=45 768w, ${item.asset}?v=45 1056w" sizes="(max-width:900px) 80vw, 23vw" alt="" width="1056" height="942" loading="lazy" decoding="async"><div class="step-copy"><h3 class="gradient-text mm-type">${escape(item.title.join(' '))}</h3><p>${escape(item.copy)}</p></div></li>`).join('');

function pagination(root, items, label, slider) {
  root.innerHTML = items.map((item,i) => `<button type="button" aria-label="${escape(label(item))}" aria-current="${i===0}" data-index="${i}"><span></span></button>`).join('');
  return bindDots(root,slider,{attribute:'index',state:'aria-current'});
}
const openTop = url => { location.assign(url); };
const benefitsCarousel = new Slider($('#benefits'),{
  onOpen:index => openTop(serviceUrl(benefits[index])),
  onSettle:index => {
    markBenefit(index);
    $('#announcement').textContent=benefits[index].title.join(' ');
  }
});
const markBenefit = pagination($('#benefit-dots'),benefits,item=>item.title.join(' '),benefitsCarousel);
const panel = $('#demo-panel'), dialog = $('#demo-dialog');
const player = new DemoPlayer({mount:$('#frame-mount'),loading:$('#demo-loading'),fallback:$('#demo-fallback'),poster:$('#demo-poster'),link:$('#fallback-link'),play:$('#play-demo'),panel});
let selected = 0, engaged = null, userSelected = false;
const selectedExperience = () => experiences[selected];
function commitSelection(index) {
  selected = index;
  const item = selectedExperience();
  if (userSelected) {
    engaged = item;
    $('#announcement').textContent = item.title + '. Esperienza selezionata nel player.';
    $('#contact-link').href = contactUrl(item);
  }
  if (userSelected || player.frame) player.load(item);
  userSelected = false;
}
function reachDemo() {
  userSelected = true;
  portfolio.finish();
  panel.focus({preventScroll:true});
}
const portfolio = new Slider($('#portfolio'), {
  onSelect:() => { userSelected = true; }, onCommit:commitSelection, onOpen:reachDemo
});
const consolePanel = $('.experience-console');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    document.documentElement.toggleAttribute('data-experiences-in-view', entry.intersectionRatio >= .85);
    if (entry.intersectionRatio >= .18 && !player.frame && !portfolio.motion && !portfolio.pointer && !portfolio.saveData) {
      player.load(selectedExperience());
    }
  }, {threshold:[0,.18,.85]}).observe(consolePanel);
}
$('#play-demo').addEventListener('click', reachDemo);
$('#retry-demo').addEventListener('click',()=>player.load(selectedExperience(),true));

let savedScroll=0, opener=null, nativeFull=false, expanding=false;
function surface(open) {
  document.documentElement.dataset.demoExpanded=String(open);
  document.dispatchEvent(new CustomEvent('memento:overlay-change'));
}
async function expand(button) {
  if(expanding || nativeFull || dialog.open)return;
  expanding=true; opener=button; savedScroll=window.scrollY;
  // A control belongs to its own thumbnail even if a preceding snap was interrupted.
  const index=Number(button.closest('[data-slide]').dataset.slide);
  portfolio.select(index); portfolio.finish(); player.load(selectedExperience());
  engaged=selectedExperience(); $('#contact-link').href=contactUrl(engaged);
  $('#close-demo').hidden=false;
  if(panel.requestFullscreen && document.fullscreenEnabled) {
    try { await panel.requestFullscreen(); nativeFull=true; surface(true); $('#close-demo').focus(); expanding=false; return; }
    catch { /* The permanent dialog is the in-place fallback for embedded browsers. */ }
  }
  dialog.setAttribute('role','dialog');
  dialog.showModal(); surface(true); $('#close-demo').focus(); expanding=false;
}
function restore() {
  nativeFull=false; $('#close-demo').hidden=true; dialog.setAttribute('role','group'); surface(false);
  window.scrollTo({top:savedScroll,behavior:'instant'}); opener?.focus({preventScroll:true});
}
$('#portfolio').addEventListener('click',event=>{
  const button=event.target.closest('[data-expand-demo]');
  if(button)expand(button);
});
$('#close-demo').addEventListener('click',()=>{
  if(document.fullscreenElement)document.exitFullscreen(); else if(dialog.open)dialog.close();
});
document.addEventListener('fullscreenchange',()=>{if(nativeFull&&!document.fullscreenElement)restore();});
dialog.addEventListener('close',restore);
let backdropDown=null;
dialog.addEventListener('pointerdown',event=>{backdropDown=event.target===dialog?{x:event.clientX,y:event.clientY}:null;});
dialog.addEventListener('click',event=>{
  if(dialog.open && event.target===dialog&&backdropDown&&Math.hypot(event.clientX-backdropDown.x,event.clientY-backdropDown.y)<8)dialog.close();
  backdropDown=null;
});

// Each range owns its corresponding comparison, including keyboard and touch input.
for(const comparison of document.querySelectorAll('.comparison')) {
  const range=comparison.querySelector('input');
  const photo=comparison.querySelector('img');
  const fitArt=()=>comparison.toggleAttribute('data-square-art',photo.naturalWidth>0 && photo.naturalWidth/photo.naturalHeight<1.4);
  photo.addEventListener('load',fitArt);
  fitArt();
  const update=()=>{
    const value=Number(range.value);
    comparison.style.setProperty('--reveal',value / 100);
    range.setAttribute('aria-valuetext',`${value}% modello di base, ${100-value}% materiali e finiture`);
  };
  range.addEventListener('input',update); new ResizeObserver(update).observe(comparison); update();
}

const headlines=[...document.querySelectorAll('[data-fit]')];
const headingText=new Map(headlines.map(h=>[h,h.textContent.trim()]));
const mobileHeading=matchMedia('(max-width:767px)');
function fitHeading(wrapper,width) {
  const heading=wrapper.querySelector('[data-fit]');
  const copy=mobileHeading.matches && heading.dataset.mobileLines ? heading.dataset.mobileLines.split('|') : [headingText.get(heading)];
  if(heading.dataset.variant!==copy.join('|')) {
    heading.replaceChildren(...copy.flatMap((text,index)=>{
      const span=document.createElement('span');span.className='fit-line';span.textContent=text;
      return index ? [document.createTextNode(' '),span] : [span];
    }));
    heading.dataset.variant=copy.join('|');
  }
  for(const line of heading.children)fitInk(line,width);
}
fitOnResize(headlines.map(h=>h.parentElement),fitHeading);
mobileHeading.addEventListener('change',()=>headlines.forEach(h=>fitHeading(h.parentElement,h.parentElement.getBoundingClientRect().width)));
$('#contact-link').addEventListener('click',()=>{if(engaged)$('#contact-link').href=contactUrl(engaged);});
